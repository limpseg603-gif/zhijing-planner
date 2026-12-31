"""对比实验：在相同实例与相同代价定义下比较各搜索策略，并输出 CSV 与图。

用法：python -m experiments.run_experiments  （在项目根目录执行）
产物：results/metrics_instances.csv, results/metrics_compare.csv,
      results/metrics_weighted.csv, results/metrics_ablation.csv,
      results/metrics_lambda.csv, results/figures/fig4-*.png
"""
from __future__ import annotations

import csv
import os
import random
import statistics
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

from app import planner, service  # noqa: E402
from app.kb import KnowledgeGraph  # noqa: E402
from app.planner import Problem  # noqa: E402

FIG_DIR = os.path.join(ROOT, "results", "figures")
RES_DIR = os.path.join(ROOT, "results")
N_INSTANCES = 100
REPEAT = 5
LARGE = [
    ("第6章全部知识点", ["nn_basic", "perceptron", "bp", "dl_framework", "cnn", "rl"]),
    ("卷积神经网络+词义消歧", ["cnn", "wsd"]),
    ("卷积神经网络+知识图谱问答", ["cnn", "kg_qa"]),
]


def build_instances(kg: KnowledgeGraph, n: int = N_INSTANCES, seed: int = 42):
    rng = random.Random(seed)
    ids = list(kg.nodes)
    out, seen = [], set()
    while len(out) < n:
        target = rng.choice(ids)
        cands = [x for x in ids if x != target and x not in kg.ancestors(target)]
        mastered = rng.sample(cands, rng.randint(0, 4)) if cands else []
        closure = kg.closure(target, set(mastered))
        if len(closure) < 6:
            continue
        key = (target, tuple(sorted(mastered)))
        if key in seen:
            continue
        seen.add(key)
        out.append((target, mastered))
    return out


def median_time(fn, prob, repeat=REPEAT):
    ts, res = [], None
    for _ in range(repeat):
        res = fn(prob)
        ts.append(res.time_ms)
    res.time_ms = statistics.median(ts)
    return res


def main():
    kg = KnowledgeGraph.load()
    instances = build_instances(kg)
    algos = [("bfs", planner.bfs), ("ucs", planner.ucs), ("greedy", planner.greedy),
             ("naive", planner.naive_topo), ("astar", planner.astar)]

    # ---------- E1 算法对比 ----------
    rows, agg = [], {name: [] for name, _ in algos}
    for i, (target, mastered) in enumerate(instances, 1):
        sd = service.start_difficulty(kg, mastered)
        prob = Problem(kg, kg.closure(target, set(mastered)), sd)
        ucs_cost = None
        row = {"instance": i, "target": kg.name(target), "target_id": target,
               "mastered": "、".join(kg.name(m) for m in mastered) or "（无）",
               "closure_size": prob.k, "closure_hours": prob.total_hours}
        for name, fn in algos:
            r = median_time(fn, prob)
            row[f"{name}_cost"] = r.cost
            row[f"{name}_expanded"] = r.expanded
            row[f"{name}_generated"] = r.generated
            row[f"{name}_ms"] = round(r.time_ms, 4)
            row[f"{name}_ok"] = planner.verify_path(kg, r.path, mastered, target)
            if name == "ucs":
                ucs_cost = r.cost
        for name, _ in algos:
            row[f"{name}_optimal"] = int(abs(row[f"{name}_cost"] - ucs_cost) < 1e-6)
            agg[name].append(row)
        rows.append(row)

    with open(os.path.join(RES_DIR, "metrics_instances.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)

    summary = []
    for name, _ in algos:
        rs = [r for r in rows if r[f"{name}_ok"]]
        summary.append({
            "algorithm": {"bfs": "BFS 广度优先", "ucs": "UCS 代价一致(Dijkstra)", "greedy": "贪心最优优先",
                          "naive": "最短难度优先(无搜索)", "astar": "A*（w=1）"}[name],
            "key": name,
            "avg_expanded": round(statistics.mean(r[f"{name}_expanded"] for r in rs), 1),
            "avg_generated": round(statistics.mean(r[f"{name}_generated"] for r in rs), 1),
            "avg_cost": round(statistics.mean(r[f"{name}_cost"] for r in rs), 3),
            "optimal_rate": round(100 * statistics.mean(r[f"{name}_optimal"] for r in rows), 1),
            "avg_ms": round(statistics.mean(r[f"{name}_ms"] for r in rows), 4),
            "legal_rate": round(100 * len(rs) / len(rows), 1),
        })
    with open(os.path.join(RES_DIR, "metrics_compare.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(summary[0].keys()))
        w.writeheader()
        w.writerows(summary)

    # ---------- E1b 大闭包实例（多目标） ----------
    large_rows = []
    for name, ts in LARGE:
        prob = Problem(kg, kg.closure(ts, set()), 0)
        row = {"instance": name, "closure_size": prob.k, "closure_hours": prob.total_hours}
        ucs_cost = None
        for aname, fn in algos:
            r = median_time(fn, prob, repeat=3)
            row[f"{aname}_cost"] = r.cost
            row[f"{aname}_expanded"] = r.expanded
            row[f"{aname}_ms"] = round(r.time_ms, 4)
            row[f"{aname}_ok"] = planner.verify_path(kg, r.path, [], ts)
            if aname == "ucs":
                ucs_cost = r.cost
        for aname, _ in algos:
            row[f"{aname}_optimal"] = int(abs(row[f"{aname}_cost"] - ucs_cost) < 1e-6)
        large_rows.append(row)
    with open(os.path.join(RES_DIR, "metrics_large.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(large_rows[0].keys()))
        w.writeheader()
        w.writerows(large_rows)
    print("=== E1b 大闭包实例")
    for r in large_rows:
        print(r["instance"], r["closure_size"],
              {a: (r[f"{a}_expanded"], r[f"{a}_cost"]) for a in ["bfs", "ucs", "greedy", "naive", "astar"]})

    # ---------- E2 加权 A*：f = g + w·h ----------
    w_space = [0.0, 0.5, 1.0, 1.5, 2.0, 3.0]
    wrows = []
    for w in w_space:
        exps, costs, times, ratios, opt = [], [], [], [], 0
        for i, (target, mastered) in enumerate(instances, 1):
            sd = service.start_difficulty(kg, mastered)
            prob = Problem(kg, kg.closure(target, set(mastered)), sd)
            base = next(r for r in rows if r["instance"] == i)
            best = base["ucs_cost"]
            r = median_time(lambda p, ww=w: planner.astar(p, ww), prob, repeat=3)
            exps.append(r.expanded)
            costs.append(r.cost)
            times.append(r.time_ms)
            ratios.append(r.cost / best if best else 1.0)
            opt += int(abs(r.cost - best) < 1e-6)
        wrows.append({"w": w, "avg_expanded": round(statistics.mean(exps), 1),
                      "avg_cost": round(statistics.mean(costs), 3),
                      "avg_cost_ratio": round(statistics.mean(ratios), 4),
                      "optimal_rate": round(100 * opt / len(instances), 1),
                      "avg_ms": round(statistics.mean(times), 4)})
    with open(os.path.join(RES_DIR, "metrics_weighted.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(wrows[0].keys()))
        w.writeheader()
        w.writerows(wrows)

    # ---------- E3 启发式消融 ----------
    arows = []
    for label, fn in [("UCS（h≡0）", planner.ucs), ("A*（h=剩余学时）", planner.astar_hours_only),
                      ("A*（h=学时+难度下界）", planner.astar_no_switch), ("A*（h=学时+难度+切换下界）", planner.astar)]:
        exps, times = [], []
        for target, mastered in instances:
            sd = service.start_difficulty(kg, mastered)
            prob = Problem(kg, kg.closure(target, set(mastered)), sd)
            r = median_time(fn, prob, repeat=3)
            exps.append(r.expanded)
            times.append(r.time_ms)
        arows.append({"heuristic": label, "avg_expanded": round(statistics.mean(exps), 1),
                      "avg_ms": round(statistics.mean(times), 4),
                      "min_expanded": min(exps), "max_expanded": max(exps)})
    with open(os.path.join(RES_DIR, "metrics_ablation.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(arows[0].keys()))
        w.writeheader()
        w.writerows(arows)

    # ---------- E4 章节切换惩罚系数 lambda_s 的影响 ----------
    lrows = []
    for lam in [0.0, 0.3, 0.6, 1.2, 2.0]:
        for target in ["cnn", "kg_qa", "ibms"]:
            prob = Problem(kg, kg.closure(target, set()), 0, lam_switch=lam)
            r = planner.astar(prob)
            m = planner.path_metrics(kg, r.path, 0, prob.lam_jump, prob.lam_switch)
            lrows.append({"lambda_switch": lam, "target": kg.name(target), "cost": r.cost,
                          "total_hours": m["total_hours"], "jumps": m["difficulty_jumps"],
                          "switches": m["chapter_switches"], "expanded": r.expanded,
                          "path": " → ".join(kg.name(c) for c in r.path)})
    with open(os.path.join(RES_DIR, "metrics_lambda.csv"), "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(lrows[0].keys()))
        w.writeheader()
        w.writerows(lrows)

    # ---------- 输出摘要 ----------
    print("=== 实例数:", len(instances), "（另有大闭包实例", len(LARGE), "个）")
    print("=== E1 算法对比")
    for s in summary:
        print(s)
    print("=== E2 加权 A*")
    for s in wrows:
        print(s)
    print("=== E3 启发式消融")
    for s in arows:
        print(s)
    print("=== E4 lambda")
    for s in lrows:
        print({k: v for k, v in s.items() if k != "path"})

    # ---------- 作图 ----------
    import experiments.plot_figures as pf
    pf.plot_compare(summary)
    pf.plot_large(large_rows)
    pf.plot_weighted(wrows)
    pf.plot_ablation(arows)
    pf.plot_kg(kg)

    # 案例计划（图 4-x）：目标 cnn，已掌握 ai_def/state_space，每日 5 学时
    case = service.plan(kg, "cnn", ["ai_def", "state_space"], None, algorithm="astar", daily=5)
    pf.plot_plan(case, kg)
    pf.plot_flow()
    with open(os.path.join(RES_DIR, "case_t1.json"), "w", encoding="utf-8") as f:
        import json
        json.dump(case, f, ensure_ascii=False, indent=2)
    print("案例 T1:", case["decision"], case["total_hours"], case["cost"], case["expanded"])


if __name__ == "__main__":
    main()
