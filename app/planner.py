"""状态空间搜索层：把“学习路径规划”建模为状态空间搜索问题（第 4 章 4.1/4.4）。

状态 s = (mask, last)：
    mask —— 必修知识点集合 R 中已学完的子集（位掩码）；
    last —— 上一个学习的知识点，用于计算跃迁代价与切换代价；初始为 ∅。

算符：学习任一“先修已满足”且尚未学习的知识点 v，代价
    c(s, v) = hours(v)
            + λj * max(0, difficulty(v) - difficulty(last))      难度上升惩罚
            + λs * [chapter(v) ≠ chapter(last)]                  章节切换惩罚（last=∅ 时不罚）

启发函数（可采纳且一致，证明见报告 2.1 节）：
    h(s) = 剩余学时之和
         + λj * max(0, 剩余最高难度 - 当前难度)
         + λs * 剩余章节切换次数的下界

提供：BFS、UCS（代价一致/Dijkstra）、贪心最优优先、A*、加权 A*、消融用 A*(h=学时)、无搜索基线。
"""
from __future__ import annotations

import heapq
import itertools
import time
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple

from .kb import KnowledgeGraph


@dataclass
class SearchResult:
    algorithm: str
    path: List[str] = field(default_factory=list)
    cost: float = 0.0
    expanded: int = 0
    generated: int = 0
    time_ms: float = 0.0
    found: bool = False
    legend: str = ""


class Problem:
    """由（图谱, 必修闭包, 初始难度）构造的不变部分，供各搜索算法复用。"""

    def __init__(self, kg: KnowledgeGraph, required: List[str], start_difficulty: int,
                 lam_jump: Optional[float] = None, lam_switch: Optional[float] = None):
        self.kg = kg
        self.R = list(required)
        self.k = len(self.R)
        self.index = {cid: i for i, cid in enumerate(self.R)}
        self.hours = [kg.nodes[c].hours for c in self.R]
        self.diff = [kg.nodes[c].difficulty for c in self.R]
        self.chap = [kg.nodes[c].chapter for c in self.R]
        self.lam_jump = kg.lam_jump if lam_jump is None else lam_jump
        self.lam_switch = kg.lam_switch if lam_switch is None else lam_switch
        self.start_diff = start_difficulty
        self.total_hours = sum(self.hours)
        self.prereq_mask = []
        for cid in self.R:
            m = 0
            for p in kg.nodes[cid].prereqs:
                if p in self.index:
                    m |= 1 << self.index[p]
            self.prereq_mask.append(m)
        self.full = (1 << self.k) - 1
        self.chap_masks: Dict[int, int] = {}
        for i, ch in enumerate(self.chap):
            self.chap_masks[ch] = self.chap_masks.get(ch, 0) | (1 << i)
        self._build_tables()

    def _build_tables(self) -> None:
        k, size = self.k, 1 << self.k
        hours_sum = [0.0] * size
        max_diff = [0] * size
        for mask in range(1, size):
            low = mask & -mask
            i = low.bit_length() - 1
            hours_sum[mask] = hours_sum[mask ^ low] + self.hours[i]
            max_diff[mask] = max(max_diff[mask ^ low], self.diff[i])
        self._hours_sum = hours_sum
        self._rest_max = [max_diff[self.full ^ mask] for mask in range(size)]

    def cur_diff(self, last: int) -> int:
        return self.start_diff if last < 0 else self.diff[last]

    def step_cost(self, mask: int, last: int, i: int) -> float:
        c = self.hours[i] + self.lam_jump * max(0, self.diff[i] - self.cur_diff(last))
        if last >= 0 and self.chap[i] != self.chap[last]:
            c += self.lam_switch
        return c

    def switch_lb(self, mask: int, last: int) -> int:
        """剩余必修章节所需的最少切换次数（下界）。"""
        rem = self.full ^ mask
        if rem == 0:
            return 0
        chapters = sum(1 for cm in self.chap_masks.values() if cm & rem)
        if last < 0:
            return chapters - 1
        cur = self.chap[last]
        return chapters - 1 + (0 if (self.chap_masks[cur] & rem) else 1)

    def h(self, mask: int, last: int) -> float:
        remaining_hours = self.total_hours - self._hours_sum[mask]
        return (remaining_hours
                + self.lam_jump * max(0, self._rest_max[mask] - self.cur_diff(last))
                + self.lam_switch * self.switch_lb(mask, last))

    def h_hours_only(self, mask: int, last: int) -> float:
        return self.total_hours - self._hours_sum[mask]

    def successors(self, state: Tuple[int, int]):
        mask, last = state
        for i in range(self.k):
            if mask >> i & 1:
                continue
            if self.prereq_mask[i] & ~mask:
                continue
            yield i, (mask | (1 << i), i), self.step_cost(mask, last, i)


def _search(prob: Problem, key_fn, algorithm: str, legend: str, h_fn=None) -> SearchResult:
    """通用最佳优先搜索框架；key_fn(g, h, depth) 决定弹出优先级，同优先级按入队先后（FIFO）。"""
    h_fn = h_fn or prob.h
    t0 = time.perf_counter()
    start = (0, -1)
    best_g: Dict[Tuple[int, int], float] = {start: 0.0}
    parent: Dict[Tuple[int, int], Tuple[Tuple[int, int], int]] = {}
    counter = itertools.count()
    heap = [(key_fn(0.0, h_fn(0, -1), 0), next(counter), 0.0, 0, start)]
    closed = set()
    expanded = generated = 0
    found, goal_state = False, None

    while heap:
        _, _, g, depth, state = heapq.heappop(heap)
        if state in closed:
            continue
        closed.add(state)
        expanded += 1
        mask, last = state
        if mask == prob.full:
            found, goal_state = True, state
            break
        for i, nxt, cost in prob.successors(state):
            if nxt in closed:
                continue
            ng = g + cost
            old = best_g.get(nxt)
            if old is not None and ng >= old - 1e-12:
                continue
            best_g[nxt] = ng
            parent[nxt] = (state, i)
            generated += 1
            heapq.heappush(heap, (key_fn(ng, h_fn(nxt[0], nxt[1]), depth + 1), next(counter), ng, depth + 1, nxt))

    res = SearchResult(algorithm=algorithm, expanded=expanded, generated=generated,
                       time_ms=(time.perf_counter() - t0) * 1000.0, found=found, legend=legend)
    if found:
        path, state = [], goal_state
        while state in parent:
            prev, i = parent[state]
            path.append(prob.R[i])
            state = prev
        path.reverse()
        res.path = path
        res.cost = round(best_g[goal_state], 4)
    return res


def bfs(prob: Problem) -> SearchResult:
    """广度优先：按已学知识点个数逐层扩展，保证步数最少（不看代价）。"""
    return _search(prob, lambda g, h, d: d, "BFS", "队列按层扩展，只看步数，不看代价与启发值")


def ucs(prob: Problem) -> SearchResult:
    """代价一致搜索（Dijkstra）：按累计代价 g 扩展，h≡0。"""
    return _search(prob, lambda g, h, d: g, "UCS", "仅按累计代价 g 扩展，h=0")


def greedy(prob: Problem) -> SearchResult:
    """贪心最优优先：只看启发值 h，不看已付代价。"""
    return _search(prob, lambda g, h, d: h, "Greedy", "仅按启发值 h 扩展，贪心但可能绕远")


def astar(prob: Problem, w: float = 1.0) -> SearchResult:
    """A*（w=1 为最优 A*，w>1 为加权 A*）。"""
    name = "A*" if abs(w - 1.0) < 1e-9 else f"WA*({w:g})"
    return _search(prob, lambda g, h, d: g + w * h, name, "f = g + w·h，w=1 且 h 可采纳时保证最优")


def astar_no_switch(prob: Problem) -> SearchResult:
    """消融用：h 只计剩余学时 + 难度下界，不含章节切换下界。"""
    def h0(mask: int, last: int) -> float:
        return (prob.total_hours - prob._hours_sum[mask]
                + prob.lam_jump * max(0, prob._rest_max[mask] - prob.cur_diff(last)))

    return _search(prob, lambda g, h, d: g + h, "A*(h无切换下界)", "启发式只统计剩余学时与难度下界", h_fn=h0)


def astar_hours_only(prob: Problem) -> SearchResult:
    """消融用：h 只计剩余学时。"""
    return _search(prob, lambda g, h, d: g + h, "A*(h=学时)", "启发式只统计剩余学时",
                   h_fn=prob.h_hours_only)


def naive_topo(prob: Problem) -> SearchResult:
    """非搜索基线：每次在“先修已满足”的节点里选难度最低的（确定性 O(k²)）。"""
    t0 = time.perf_counter()
    mask, last, cost, path = 0, -1, 0.0, []
    for _ in range(prob.k):
        cand = [i for i in range(prob.k) if not (mask >> i & 1) and not (prob.prereq_mask[i] & ~mask)]
        i = min(cand, key=lambda x: (prob.diff[x], prob.hours[x], x))
        cost += prob.step_cost(mask, last, i)
        mask |= 1 << i
        last = i
        path.append(prob.R[i])
    return SearchResult(algorithm="最短难度优先", path=path, cost=round(cost, 4),
                        expanded=prob.k, generated=prob.k,
                        time_ms=(time.perf_counter() - t0) * 1000.0, found=True,
                        legend="不做搜索，按先修约束贪心排序")


ALGORITHMS = {"bfs": bfs, "ucs": ucs, "greedy": greedy, "astar": astar, "naive": naive_topo}


def path_metrics(kg: KnowledgeGraph, path: List[str], start_difficulty: int,
                 lam_jump: float, lam_switch: float) -> dict:
    """对给定学习序列复算学时、代价、难度跃迁与章节切换次数（用于结果核验）。"""
    total_hours, cost, jumps, switches, prev, prev_ch = 0, 0.0, 0, 0, start_difficulty, None
    for cid in path:
        c = kg.nodes[cid]
        total_hours += c.hours
        jump = max(0, c.difficulty - prev)
        cost += c.hours + lam_jump * jump
        jumps += jump
        if prev_ch is not None and c.chapter != prev_ch:
            switches += 1
            cost += lam_switch
        prev, prev_ch = c.difficulty, c.chapter
    return {"total_hours": total_hours, "cost": round(cost, 4),
            "difficulty_jumps": jumps, "chapter_switches": switches}


def verify_path(kg: KnowledgeGraph, path: List[str], mastered: List[str], target) -> bool:
    """核验一条序列是否满足全部先修约束并最终覆盖目标（target 可为 id 或 id 列表）。"""
    targets = [target] if isinstance(target, str) else list(target)
    done = set(mastered)
    for m in list(done):
        if m in kg.nodes:
            done |= kg.ancestors(m)
    for cid in path:
        if cid in done:
            return False
        if not set(kg.nodes[cid].prereqs) <= done:
            return False
        done.add(cid)
    return all(t in done for t in targets)
