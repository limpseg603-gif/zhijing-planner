"""知识图谱（Knowledge Graph）层：加载、校验、先修闭包与结构分析。

对应课程知识点：第 3 章 3.2/3.3 语义网络与知识图谱。
图谱以 JSON 存储，节点表示知识点，有向边 u -> v 表示 "u 是 v 的直接先修"。
"""
from __future__ import annotations

import json
import os
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Set

DATA_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data", "kg.json")


@dataclass
class Concept:
    id: str
    name: str
    chapter: int
    section: str
    hours: int
    difficulty: int
    prereqs: List[str] = field(default_factory=list)
    summary: str = ""


class KnowledgeGraph:
    """课程知识图谱。所有方法只读，任何异常数据都在构造期暴露。"""

    def __init__(self, concepts: List[Concept], lam_jump: float = 0.5, lam_switch: float = 0.6,
                 meta: Optional[dict] = None, strict: bool = True):
        self.nodes: Dict[str, Concept] = {c.id: c for c in concepts}
        self.lam_jump = lam_jump
        self.lam_switch = lam_switch
        self.meta = meta or {}
        self.children: Dict[str, List[str]] = {cid: [] for cid in self.nodes}
        for c in concepts:
            for p in c.prereqs:
                if p not in self.nodes:
                    raise ValueError(f"知识点 {c.id} 的先修 {p} 不存在")
                self.children[p].append(c.id)
        self.cycle: List[str] = self._find_cycle()
        if self.cycle and strict:
            raise ValueError("知识图谱存在先修环：" + " → ".join(self.cycle))
        self._order: List[str] = [] if self.cycle else self._topo_order()

    # ---------- 构造 ----------
    @classmethod
    def load(cls, path: str = DATA_PATH, strict: bool = True) -> "KnowledgeGraph":
        with open(path, "r", encoding="utf-8") as f:
            raw = json.load(f)
        meta = raw.get("meta", {})
        concepts = [
            Concept(
                id=n["id"],
                name=n["name"],
                chapter=n["chapter"],
                section=n["section"],
                hours=n["hours"],
                difficulty=n["difficulty"],
                prereqs=list(n.get("prereqs", [])),
                summary=n.get("summary", ""),
            )
            for n in raw["nodes"]
        ]
        return cls(concepts, lam_jump=float(meta.get("lambda_jump", 0.5)),
                   lam_switch=float(meta.get("lambda_switch", 0.6)), meta=meta, strict=strict)

    # ---------- 结构分析 ----------
    def _find_cycle(self) -> List[str]:
        color: Dict[str, int] = {}
        path: List[str] = []

        def dfs(u: str) -> List[str]:
            color[u] = 1
            path.append(u)
            for v in self.children[u]:
                if color.get(v, 0) == 1:
                    return path[path.index(v):] + [v]
                if color.get(v, 0) == 0:
                    got = dfs(v)
                    if got:
                        return got
            path.pop()
            color[u] = 2
            return []

        for n in self.nodes:
            if color.get(n, 0) == 0:
                got = dfs(n)
                if got:
                    return got
        return []

    def _topo_order(self) -> List[str]:
        indeg = {cid: len(c.prereqs) for cid, c in self.nodes.items()}
        queue = [cid for cid, d in indeg.items() if d == 0]
        order: List[str] = []
        while queue:
            u = queue.pop(0)
            order.append(u)
            for v in self.children[u]:
                indeg[v] -= 1
                if indeg[v] == 0:
                    queue.append(v)
        if len(order) != len(self.nodes):
            raise ValueError("知识图谱存在先修环，无法建立拓扑序")
        return order

    @property
    def topo_order(self) -> List[str]:
        return list(self._order)

    def ancestors(self, cid: str, include_self: bool = True) -> Set[str]:
        """所有（直接或间接）先修知识点。"""
        seen: Set[str] = set()
        stack = [cid] if include_self else list(self.nodes[cid].prereqs)
        while stack:
            u = stack.pop()
            if u in seen:
                continue
            seen.add(u)
            stack.extend(self.nodes[u].prereqs)
        return seen

    def closure(self, target, mastered: Set[str]) -> List[str]:
        """目标的必修闭包：目标祖先集合去掉“已掌握知识点及其全部先修”（按拓扑序返回）。

        target 可为单个 id 或 id 列表（多目标取并集）。
        已掌握 bp 蕴含其先修 perceptron/nn_basic 也已掌握，因此一并扣除。
        """
        targets = [target] if isinstance(target, str) else list(target)
        known: Set[str] = set()
        for m in mastered:
            if m in self.nodes:
                known |= self.ancestors(m)
        need: Set[str] = set()
        for t in targets:
            need |= self.ancestors(t)
        need -= known
        return [c for c in self._order if c in need]

    def ancestors_subgraph_cycle(self, cid: str) -> Optional[List[str]]:
        """在 cid 的祖先闭包内做环检测，返回一个环（找不到返回 None）。

        正常图谱是 DAG，本方法用于对缺损/被污染的数据给出可解释的拒绝理由。
        """
        nodes = self.ancestors(cid)
        color: Dict[str, int] = {}
        stack_path: List[str] = []

        def dfs(u: str) -> Optional[List[str]]:
            color[u] = 1
            stack_path.append(u)
            for p in self.nodes[u].prereqs:
                if p not in nodes:
                    continue
                if color.get(p, 0) == 0:
                    got = dfs(p)
                    if got:
                        return got
                elif color.get(p, 0) == 1:
                    i = stack_path.index(p)
                    return stack_path[i:] + [p]
            stack_path.pop()
            color[u] = 2
            return None

        for n in self.nodes:  # 按节点定义顺序遍历，保证环的起点确定、输出可复现
            if n in nodes and color.get(n, 0) == 0:
                got = dfs(n)
                if got:
                    return got
        return None

    # ---------- 查询与导出 ----------
    def name(self, cid: str) -> str:
        return self.nodes[cid].name

    def to_dict(self) -> dict:
        return {
            "meta": self.meta,
            "nodes": [
                {
                    "id": c.id,
                    "name": c.name,
                    "chapter": c.chapter,
                    "section": c.section,
                    "hours": c.hours,
                    "difficulty": c.difficulty,
                    "prereqs": c.prereqs,
                    "summary": c.summary,
                    "name_of_prereqs": [self.nodes[p].name for p in c.prereqs],
                }
                for c in self.nodes.values()
            ],
        }

    def stats(self) -> dict:
        edges = sum(len(c.prereqs) for c in self.nodes.values())
        depth: Dict[str, int] = {}
        for cid in self._order:
            p = self.nodes[cid].prereqs
            depth[cid] = 1 + max((depth[x] for x in p), default=-1)
        return {
            "nodes": len(self.nodes),
            "edges": edges,
            "chapters": len({c.chapter for c in self.nodes.values()}),
            "max_depth": max(depth.values()),
            "depth": depth,
        }


if __name__ == "__main__":
    g = KnowledgeGraph.load()
    print(json.dumps(g.stats()["nodes"], ensure_ascii=False), "个知识点")
    print(json.dumps(g.stats()["edges"], ensure_ascii=False), "条先修关系")
    print("最大先修链长度:", g.stats()["max_depth"])
