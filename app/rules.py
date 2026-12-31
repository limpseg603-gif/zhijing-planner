"""产生式规则层：对学习规划请求做前置判定与解释（第 3 章 3.1.3 产生式系统）。

规则形如 IF <条件> THEN <动作/结论>，规则库按优先级排序，正向推理逐条匹配；
一旦某条规则给出“拒绝”或“进入搜索”的结论即结束推理。每一步匹配都会写入推理轨迹，
使系统的判定过程可解释、可核验。
"""
from __future__ import annotations

import difflib
from dataclasses import dataclass
from typing import Callable, Dict, List, Optional, Set

from .kb import KnowledgeGraph

REJECT = "reject"
SEARCH = "search"


@dataclass
class Rule:
    rid: str
    name: str
    condition: str
    action: str
    when: Callable[[dict], bool]
    then: Callable[[dict], dict]


def _suggest(name: str, kg: KnowledgeGraph, n: int = 3) -> List[str]:
    names = [c.name for c in kg.nodes.values()]
    hits = difflib.get_close_matches(name, names, n=n, cutoff=0.3)
    hits += [x for x in names if (name and (name in x or x in name)) and x not in hits]
    return hits[:n]


def build_rules() -> List[Rule]:
    def r0_when(ctx):
        return any(m not in ctx["kg"].nodes for m in ctx["mastered_raw"])

    def r0_then(ctx):
        kg = ctx["kg"]
        unknown = [m for m in ctx["mastered_raw"] if m not in kg.nodes]
        ctx["mastered"] = [m for m in ctx["mastered_raw"] if m in kg.nodes]
        ctx["warnings"] = [f"已掌握集合中的 {u} 不在知识图谱中，已忽略" for u in unknown]
        return {"ok": True, "detail": f"剔除越界知识点 {len(unknown)} 个", "affects": unknown}

    def r1_when(ctx):
        return any(t not in ctx["kg"].nodes for t in ctx["targets"])

    def r1_then(ctx):
        ctx["decision"] = "target_not_found"
        missing = [t for t in ctx["targets"] if t not in ctx["kg"].nodes]
        cands: List[str] = []
        for m in missing:
            cands += _suggest(m, ctx["kg"])
        ctx["candidates"] = list(dict.fromkeys(cands))[:4]
        return {"ok": False, "detail": "目标「" + "、".join(missing) + "」不在图谱中；候选："
                + ("、".join(ctx["candidates"]) if ctx["candidates"] else "无")}

    def r2_when(ctx):
        return all(t in ctx["mastered"] for t in ctx["targets"])

    def r2_then(ctx):
        ctx["decision"] = "already_mastered"
        names = "、".join(ctx["kg"].name(t) for t in ctx["targets"])
        return {"ok": True, "detail": f"目标「{names}」均已掌握，无需再学习"}

    def r3_when(ctx):
        return ctx.get("decision") is None

    def r3_then(ctx):
        cyc = []
        for t in ctx["targets"]:
            cyc = ctx["kg"].ancestors_subgraph_cycle(t) or cyc
            if cyc:
                break
        if cyc:
            ctx["decision"] = "cycle"
            ctx["cycle"] = cyc
            names = " → ".join(ctx["kg"].name(x) for x in cyc)
            return {"ok": False, "detail": f"先修子图存在环：{names}，无法确定学习顺序"}
        return {"ok": True, "detail": "先修子图无环，存在合法拓扑序"}

    def r4_when(ctx):
        return ctx.get("decision") is None

    def r4_then(ctx):
        need = sum(ctx["kg"].nodes[c].hours for c in ctx["closure"])
        ctx["need_hours"] = need
        budget = ctx.get("budget")
        if budget is not None and need > budget + 1e-9:
            ctx["decision"] = "budget_insufficient"
            ctx["gap"] = round(need - budget, 2)
            return {"ok": False, "detail": f"必修闭包需 {need} 学时，超出预算 {budget} 学时，缺口 {ctx['gap']} 学时"}
        return {"ok": True, "detail": f"必修闭包需 {need} 学时" + ("" if budget is None else f"，预算 {budget} 学时，充足")}

    def r5_when(ctx):
        return ctx.get("decision") is None

    def r5_then(ctx):
        ctx["decision"] = SEARCH
        return {"ok": True, "detail": f"共 {len(ctx['closure'])} 个必修知识点，交由启发式搜索求最优序列"}

    return [
        Rule("P0", "先修知识有效", "已掌握集合中存在图谱之外的条目", "忽略该条目并记录告警", r0_when, r0_then),
        Rule("P1", "目标存在性", "目标知识点 ∉ 图谱节点集合", "拒绝规划，返回相近候选", r1_when, r1_then),
        Rule("P2", "目标已掌握", "目标知识点 ∈ 已掌握集合", "返回空路径", r2_when, r2_then),
        Rule("P3", "无先修环", "目标先修闭包内存在有向环", "拒绝规划，输出环上的知识点", r3_when, r3_then),
        Rule("P4", "学时预算充足", "必修闭包学时 > 预算", "拒绝规划，给出学时缺口与最小预算", r4_when, r4_then),
        Rule("P5", "启动搜索", "以上规则均未拒绝", "转入状态空间搜索", r5_when, r5_then),
    ]


def infer(kg: KnowledgeGraph, target, mastered: List[str], budget: Optional[float]) -> dict:
    """正向推理：返回决策、推理轨迹与闭包等中间结论。target 可为单个 id 或 id 列表。"""
    targets = [target] if isinstance(target, str) else list(target)
    ctx: dict = {
        "kg": kg,
        "targets": targets,
        "mastered_raw": list(mastered or []),
        "mastered": list(mastered or []),
        "budget": budget,
        "decision": None,
        "candidates": [],
        "cycle": [],
        "warnings": [],
        "closure": [],
        "need_hours": 0,
    }
    trace: List[dict] = []
    for rule in build_rules():
        if not rule.when(ctx):
            trace.append({"id": rule.rid, "name": rule.name, "condition": rule.condition,
                          "action": rule.action, "fired": False, "ok": None, "detail": "条件不成立，跳过"})
            continue
        out = rule.then(ctx)
        if rule.rid == "P0" and not out.get("affects"):
            trace.append({"id": rule.rid, "name": rule.name, "condition": rule.condition,
                          "action": rule.action, "fired": False, "ok": None, "detail": "条件不成立，跳过"})
            continue
        if rule.rid == "P3" and out["ok"]:
            need: Set[str] = set()
            for t in ctx["targets"]:
                need.update(ctx["kg"].closure(t, set(ctx["mastered"])))
            ctx["closure"] = [c for c in ctx["kg"].topo_order if c in need]
        trace.append({"id": rule.rid, "name": rule.name, "condition": rule.condition,
                      "action": rule.action, "fired": True, "ok": out["ok"], "detail": out["detail"]})
        if ctx["decision"] is not None and ctx["decision"] != SEARCH:
            break
    return {
        "targets": targets,
        "decision": ctx["decision"] or SEARCH,
        "trace": trace,
        "closure": ctx["closure"],
        "candidates": ctx["candidates"],
        "cycle": ctx["cycle"],
        "warnings": ctx["warnings"],
        "need_hours": ctx["need_hours"],
        "gap": ctx.get("gap", 0),
        "mastered": ctx["mastered"],
    }
