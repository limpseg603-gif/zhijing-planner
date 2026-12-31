"""业务编排层：规则判定 -> 状态空间搜索 -> 计划输出（含按天切分与解释）。"""
from __future__ import annotations

from typing import Dict, List, Optional

from . import planner, rules
from .kb import KnowledgeGraph
from .planner import Problem


def start_difficulty(kg: KnowledgeGraph, mastered: List[str]) -> int:
    """把“已掌握集合”折算成当前认知水平：取其中最高难度，空集为 0。"""
    return max((kg.nodes[m].difficulty for m in mastered if m in kg.nodes), default=0)


def split_by_day(path: List[str], kg: KnowledgeGraph, daily: float) -> List[dict]:
    days: List[dict] = []
    cur, used = [], 0
    for cid in path:
        h = kg.nodes[cid].hours
        if cur and used + h > daily + 1e-9:
            days.append({"nodes": cur, "hours": used})
            cur, used = [], 0
        cur.append(cid)
        used += h
    if cur:
        days.append({"nodes": cur, "hours": used})
    return days


def plan(
    kg: KnowledgeGraph,
    target: str,
    mastered: Optional[List[str]] = None,
    budget: Optional[float] = None,
    algorithm: str = "astar",
    daily: Optional[float] = None,
    w: float = 1.0,
) -> Dict:
    targets = [target] if isinstance(target, str) else list(target)
    inf = rules.infer(kg, targets, list(mastered or []), budget)
    base: Dict = {
        "target": target if isinstance(target, str) else "、".join(targets),
        "targets": targets,
        "target_name": "、".join(kg.nodes[t].name if t in kg.nodes else t for t in targets),
        "mastered": inf["mastered"],
        "decision": inf["decision"],
        "feasible": False,
        "trace": inf["trace"],
        "warnings": inf["warnings"],
        "closure": inf["closure"],
        "closure_names": [kg.name(c) for c in inf["closure"]],
        "need_hours": inf["need_hours"],
        "gap": inf.get("gap", 0),
        "candidates": inf["candidates"],
        "cycle": inf["cycle"],
        "algorithm": algorithm,
        "path": [],
        "path_detail": [],
        "total_hours": 0,
        "cost": 0.0,
        "difficulty_jumps": 0,
        "chapter_switches": 0,
        "expanded": 0,
        "generated": 0,
        "time_ms": 0.0,
        "days": [],
        "verified": False,
    }
    if inf["decision"] != rules.SEARCH:
        if inf["decision"] == "already_mastered":
            base["feasible"] = True
            base["verified"] = True
        return base

    sd = start_difficulty(kg, inf["mastered"])
    prob = Problem(kg, inf["closure"], sd)
    fn = planner.ALGORITHMS.get(algorithm, planner.astar)
    res = fn(prob) if algorithm != "astar" else planner.astar(prob, w)
    if not res.found:
        base["decision"] = "no_solution"
        return base
    m = planner.path_metrics(kg, res.path, sd, prob.lam_jump, prob.lam_switch)
    base.update(
        feasible=True,
        path=res.path,
        path_detail=[
            {
                "id": cid,
                "name": kg.name(cid),
                "chapter": kg.nodes[cid].chapter,
                "section": kg.nodes[cid].section,
                "hours": kg.nodes[cid].hours,
                "difficulty": kg.nodes[cid].difficulty,
                "summary": kg.nodes[cid].summary,
                "prereqs": [kg.name(p) for p in kg.nodes[cid].prereqs],
            }
            for cid in res.path
        ],
        total_hours=m["total_hours"],
        cost=m["cost"],
        difficulty_jumps=m["difficulty_jumps"],
        chapter_switches=m["chapter_switches"],
        expanded=res.expanded,
        generated=res.generated,
        time_ms=round(res.time_ms, 3),
        verified=planner.verify_path(kg, res.path, base["mastered"], targets),
        start_difficulty=sd,
    )
    if daily:
        days = split_by_day(res.path, kg, float(daily))
        base["days"] = [
            {"day": i + 1, "hours": d["hours"], "nodes": [kg.name(c) for c in d["nodes"]], "ids": d["nodes"]}
            for i, d in enumerate(days)
        ]
    return base


def compare(kg: KnowledgeGraph, target: str, mastered: Optional[List[str]] = None,
            budget: Optional[float] = None, w: float = 1.0) -> List[dict]:
    """在同一实例上运行全部策略，供界面与实验对比。"""
    out = []
    for name in ["bfs", "ucs", "greedy", "naive", "astar"]:
        r = plan(kg, target, mastered, budget, algorithm=name, w=w)
        out.append({
            "algorithm": name,
            "feasible": r["feasible"],
            "cost": r["cost"],
            "expanded": r["expanded"],
            "generated": r["generated"],
            "time_ms": r["time_ms"],
            "total_hours": r["total_hours"],
            "chapter_switches": r["chapter_switches"],
            "path_names": [d["name"] for d in r["path_detail"]],
        })
    return out


if __name__ == "__main__":
    kg = KnowledgeGraph.load()
    r = plan(kg, "cnn", ["ai_def", "state_space"], budget=30, daily=6)
    print("决策:", r["decision"], "| 可行:", r["feasible"], "| 总学时:", r["total_hours"],
          "| 代价:", r["cost"], "| 扩展:", r["expanded"], "| 核验:", r["verified"])
    for i, d in enumerate(r["path_detail"], 1):
        print(f"  {i}. {d['name']}（第{d['chapter']}章 {d['section']}，{d['hours']}学时，难度{d['difficulty']}）")
    for d in r["days"]:
        print("  第%d天 %.0f学时:" % (d["day"], d["hours"]), " → ".join(d["nodes"]))
