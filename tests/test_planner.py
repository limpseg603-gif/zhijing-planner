"""单元测试：知识图谱、规则引擎与搜索算法的正确性 / 最优性 / 边界行为。"""
import copy
import random
import unittest

from app import planner, rules, service
from app.kb import Concept, KnowledgeGraph
from app.planner import Problem


class TestKnowledgeGraph(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.kg = KnowledgeGraph.load()

    def test_graph_is_dag(self):
        self.assertEqual(len(self.kg.nodes), 49)
        self.assertEqual(sum(len(c.prereqs) for c in self.kg.nodes.values()), 58)
        self.assertEqual(self.kg.cycle, [])
        self.assertEqual(len(self.kg.topo_order), 49)

    def test_closure_respects_mastered(self):
        c = self.kg.closure("cnn", set())
        self.assertIn("cnn", c)
        self.assertIn("bp", c)
        self.assertNotIn("astar", c)
        c2 = self.kg.closure("cnn", {"bp"})
        self.assertNotIn("bp", c2)
        self.assertNotIn("perceptron", c2)  # bp 已掌握则其先修也不必再学

    def test_ancestors_are_prerequisites(self):
        anc = self.kg.ancestors("cnn")
        for cid in anc:
            for p in self.kg.nodes[cid].prereqs:
                self.assertIn(p, anc)


class TestSearch(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.kg = KnowledgeGraph.load()

    def test_astar_matches_ucs_cost_and_is_legal(self):
        for target in self.kg.nodes:
            r1 = service.plan(self.kg, target, [], None, algorithm="astar")
            r2 = service.plan(self.kg, target, [], None, algorithm="ucs")
            self.assertTrue(r1["verified"], target)
            self.assertAlmostEqual(r1["cost"], r2["cost"], places=6, msg=target)
            self.assertEqual(len(r1["path"]), len(r1["closure"]))

    def test_astar_with_random_mastered_sets(self):
        rng = random.Random(7)
        ids = list(self.kg.nodes)
        for _ in range(25):
            target = rng.choice(ids)
            mastered = rng.sample([x for x in ids if x != target], rng.randint(0, 6))
            r = service.plan(self.kg, target, mastered, None, algorithm="astar")
            u = service.plan(self.kg, target, mastered, None, algorithm="ucs")
            if not r["feasible"]:
                continue
            self.assertTrue(r["verified"])
            self.assertAlmostEqual(r["cost"], u["cost"], places=6)

    def test_heuristic_admissible_and_consistent(self):
        prob = Problem(self.kg, self.kg.closure("cnn", set()), 0)
        self.assertEqual(prob.h(prob.full, 0), 0.0)
        for mask in range(1 << min(prob.k, 10)):
            for last in range(-1, prob.k):
                if last >= 0 and not (mask >> last & 1):
                    continue
                hs = prob.h(mask, last)
                for i, nxt, cost in prob.successors((mask, last)):
                    self.assertLessEqual(hs, cost + prob.h(nxt[0], nxt[1]) + 1e-9)

    def test_bfs_gives_minimum_steps(self):
        r = service.plan(self.kg, "cnn", [], None, algorithm="bfs")
        self.assertEqual(len(r["path"]), len(r["closure"]))

    def test_greedy_is_suboptimal_somewhere(self):
        diff = [service.plan(self.kg, t, [], None, algorithm="greedy")["cost"]
                - service.plan(self.kg, t, [], None, algorithm="ucs")["cost"]
                for t in self.kg.nodes]
        self.assertTrue(any(d > 1e-6 for d in diff))

    def test_naive_baseline_is_feasible(self):
        r = service.plan(self.kg, "cnn", [], None, algorithm="naive")
        self.assertTrue(r["verified"])

    def test_expansions_astar_less_than_ucs(self):
        a = service.plan(self.kg, "cnn", [], None, algorithm="astar")
        u = service.plan(self.kg, "cnn", [], None, algorithm="ucs")
        self.assertLess(a["expanded"], u["expanded"])


class TestRules(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.kg = KnowledgeGraph.load()

    def test_target_not_found(self):
        r = service.plan(self.kg, "量子计算导论", [], None)
        self.assertEqual(r["decision"], "target_not_found")
        self.assertFalse(r["feasible"])
        self.assertTrue(r["candidates"])
        self.assertTrue(any(t["id"] == "P1" and t["fired"] for t in r["trace"]))

    def test_already_mastered(self):
        r = service.plan(self.kg, "cnn", ["cnn"], None)
        self.assertEqual(r["decision"], "already_mastered")
        self.assertEqual(r["path"], [])

    def test_budget_insufficient(self):
        need = sum(self.kg.nodes[c].hours for c in self.kg.closure("cnn", set()))
        r = service.plan(self.kg, "cnn", [], need - 2)
        self.assertEqual(r["decision"], "budget_insufficient")
        self.assertAlmostEqual(r["gap"], 2)

    def test_unknown_mastered_ignored(self):
        r = service.plan(self.kg, "cnn", ["不存在的知识点"], None)
        self.assertEqual(r["decision"], "search")
        self.assertTrue(r["warnings"])

    def test_cycle_detected(self):
        concepts = []
        raw = self.kg.to_dict()["nodes"]
        for n in raw:
            prereqs = list(n["prereqs"])
            if n["id"] == "bp":
                prereqs.append("cnn")  # 注入环：bp <-> cnn
            concepts.append(Concept(n["id"], n["name"], n["chapter"], n["section"],
                                    n["hours"], n["difficulty"], prereqs, n["summary"]))
        bad = KnowledgeGraph(concepts, strict=False)
        r = service.plan(bad, "cnn", [], None)
        self.assertEqual(r["decision"], "cycle")
        self.assertTrue(r["cycle"])

    def test_split_by_day_keeps_order_and_budget(self):
        r = service.plan(self.kg, "cnn", [], None, daily=5)
        flat = [n for d in r["days"] for n in d["ids"]]
        self.assertEqual(flat, r["path"])
        self.assertEqual(sum(d["hours"] for d in r["days"]), r["total_hours"])
        for d in r["days"]:
            self.assertTrue(d["hours"] <= 5 or len(d["nodes"]) == 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)
