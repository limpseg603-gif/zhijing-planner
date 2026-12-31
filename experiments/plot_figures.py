"""实验作图（所有图均由实际运行结果生成，不含示意数据）。"""
from __future__ import annotations

import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch
from matplotlib.lines import Line2D
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIG = os.path.join(ROOT, "results", "figures")
INK = "#1B133C"
GOLD = "#B8651A"
GRAY = "#6B6478"
LIGHT = "#E8C9A0"
PAPER = "#FFFFFF"

plt.rcParams.update({
    "font.sans-serif": ["Microsoft YaHei", "SimHei"],
    "font.family": "sans-serif",
    "axes.unicode_minus": False,
    "axes.edgecolor": "#B9B3C6",
    "axes.labelcolor": INK,
    "text.color": INK,
    "xtick.color": GRAY,
    "ytick.color": GRAY,
    "figure.facecolor": PAPER,
    "axes.facecolor": PAPER,
    "savefig.facecolor": PAPER,
})


def _clean(ax):
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.grid(axis="y", color="#E6E1EE", lw=0.8)
    ax.set_axisbelow(True)


def plot_kg(kg):
    st = kg.stats()
    depth = st["depth"]
    layers: dict = {}
    for cid in kg.nodes:
        layers.setdefault(depth[cid], []).append(cid)
    pos = {}
    for d, layer in layers.items():
        layer.sort(key=lambda c: (kg.nodes[c].chapter, kg.nodes[c].section))
        n = len(layer)
        for i, cid in enumerate(layer):
            pos[cid] = (d * 3.0, (n - 1) / 2 - i)

    chapters = sorted({c.chapter for c in kg.nodes.values()})
    cmap = plt.get_cmap("tab20")
    cidx = {ch: i for i, ch in enumerate(chapters)}

    fig, ax = plt.subplots(figsize=(13.5, 9.2))
    for cid, c in kg.nodes.items():
        for p in c.prereqs:
            x1, y1 = pos[p]
            x2, y2 = pos[cid]
            ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>",
                                         mutation_scale=6, lw=0.55, color="#B9B3C6",
                                         alpha=0.75, shrinkA=5, shrinkB=5,
                                         connectionstyle="arc3,rad=0.0", zorder=1))
    for cid, c in kg.nodes.items():
        x, y = pos[cid]
        ax.scatter([x], [y], s=46 + c.hours * 12, color=cmap(cidx[c.chapter]),
                   edgecolor="white", linewidth=1.0, zorder=3)
        ax.text(x + 0.14, y, c.name, fontsize=7.4, va="center", ha="left", color=INK, zorder=4)

    handles = [Line2D([0], [0], marker="o", color="w", markerfacecolor=cmap(cidx[ch]),
                      markersize=7, label=f"第{ch}章") for ch in chapters]
    ax.legend(handles=handles, loc="upper left", bbox_to_anchor=(0.0, 1.0), ncol=5,
              frameon=False, fontsize=8, handletextpad=0.3, columnspacing=0.9)
    ax.set_xlim(-0.6, max(depth.values()) * 3.0 + 2.6)
    ys = [v[1] for v in pos.values()]
    ax.set_ylim(min(ys) - 0.9, max(ys) + 1.9)
    ax.set_ylabel("同一层内按章节排序 →", fontsize=8)
    ax.set_xlabel("先修链深度（拓扑层级）→", fontsize=8)
    ax.set_yticks([])
    ax.set_xticks(range(0, max(depth.values()) * 3 + 1, 3))
    ax.set_xticklabels([str(i) for i in range(max(depth.values()) + 1)])
    for s in ("top", "right", "left"):
        ax.spines[s].set_visible(False)
    ax.set_title(f"课程知识图谱：{st['nodes']} 个知识点、{st['edges']} 条先修关系、最大链长 {st['max_depth']}",
                 fontsize=11.5, loc="left")
    fig.text(0.01, 0.015, "注：节点大小对应建议学时；颜色表示所属章节；箭头由先修指向后继。",
             fontsize=8, color=GRAY)
    fig.tight_layout(rect=(0, 0.03, 1, 1))
    fig.savefig(os.path.join(FIG, "fig3-1_kg.png"), dpi=220)
    plt.close(fig)


def plot_compare(summary, n_inst=100):
    labels = ["BFS", "UCS\n(Dijkstra)", "贪心最优\n优先", "最短难度\n优先", "A*\n(w=1)"]
    keys = ["bfs", "ucs", "greedy", "naive", "astar"]
    by = {s["key"]: s for s in summary}
    exp = [by[k]["avg_expanded"] for k in keys]
    base = by["ucs"]["avg_cost"]
    ratio = [by[k]["avg_cost"] / base for k in keys]
    opt = [by[k]["optimal_rate"] for k in keys]

    fig, axes = plt.subplots(1, 2, figsize=(11.2, 4.0))
    ax = axes[0]
    colors = [LIGHT, LIGHT, LIGHT, LIGHT, GOLD]
    bars = ax.bar(labels, exp, color=colors, edgecolor=INK, linewidth=0.5, width=0.62)
    for b, v in zip(bars, exp):
        ax.text(b.get_x() + b.get_width() / 2, v + max(exp) * 0.015, f"{v:.1f}", ha="center", fontsize=8.5, color=INK)
    ax.set_ylabel("平均扩展节点数")
    ax.set_title("(a) 搜索开销", fontsize=10.5, loc="left")
    _clean(ax)
    ax.set_ylim(0, max(exp) * 1.18)

    ax = axes[1]
    bars = ax.bar(labels, ratio, color=colors, edgecolor=INK, linewidth=0.5, width=0.62)
    for b, v, o in zip(bars, ratio, opt):
        ax.text(b.get_x() + b.get_width() / 2, v + 0.004, f"×{v:.3f}\n最优率{o:.0f}%", ha="center", fontsize=8.0, color=INK)
    ax.set_ylabel("平均代价 / UCS 平均代价")
    ax.set_title("(b) 解的质量", fontsize=10.5, loc="left")
    _clean(ax)
    ax.set_ylim(0.94, max(ratio) * 1.09)
    ax.axhline(1.0, color=GRAY, lw=0.8, ls="--")
    fig.text(0.01, 0.01, f"注：{n_inst} 个随机实例；代价 = 学时 + 0.5×难度上升 + 0.6×章节切换；耗时取 5 次运行中位数。", fontsize=8, color=GRAY)
    fig.tight_layout(rect=(0, 0.04, 1, 1))
    fig.savefig(os.path.join(FIG, "fig4-1_compare.png"), dpi=220)
    plt.close(fig)


def plot_large(large_rows):
    keys = ["bfs", "ucs", "greedy", "naive", "astar"]
    names = {"bfs": "BFS", "ucs": "UCS", "greedy": "贪心", "naive": "最短难度优先", "astar": "A*"}
    labels = [f"{r['instance']}\n(闭包 {r['closure_size']} 个知识点)" for r in large_rows]
    x = np.arange(len(large_rows))
    w = 0.16
    colors = ["#EFE4D2", "#D9B48A", "#E9D3B4", "#8A7FA6", GOLD]
    fig, ax = plt.subplots(figsize=(9.6, 4.0))
    for j, k in enumerate(keys):
        vals = [r[f"{k}_expanded"] for r in large_rows]
        bars = ax.bar(x + (j - 2) * w, vals, width=w, label=names[k], color=colors[j], edgecolor=INK, linewidth=0.4)
        for b, v in zip(bars, vals):
            ax.text(b.get_x() + b.get_width() / 2, v * 1.04, f"{v}", ha="center", fontsize=6.6, rotation=90, va="bottom")
    ax.set_yscale("log")
    ax.set_xticks(x)
    ax.set_xticklabels(labels, fontsize=8.5)
    ax.set_ylabel("扩展节点数（对数刻度）")
    ax.set_title("大闭包实例上的搜索开销对比", fontsize=10.5, loc="left")
    ax.legend(frameon=False, fontsize=8, ncol=5, loc="upper left")
    ax.grid(axis="y", color="#E6E1EE", lw=0.8, which="both")
    ax.set_axisbelow(True)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.set_ylim(5, max(r["ucs_expanded"] for r in large_rows) * 4.5)
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "fig4-5_large.png"), dpi=220)
    plt.close(fig)


def plot_weighted(wrows):
    w = [r["w"] for r in wrows]
    exp = [r["avg_expanded"] for r in wrows]
    ratio = [r["avg_cost_ratio"] for r in wrows]
    fig, axes = plt.subplots(1, 2, figsize=(10.4, 3.8))
    ax = axes[0]
    ax.plot(w, exp, "-o", color=GOLD, lw=2, ms=6)
    for x, y in zip(w, exp):
        ax.annotate(f"{y:.1f}", (x, y), textcoords="offset points", xytext=(0, 8), ha="center", fontsize=8, color=GOLD)
    ax.set_xlabel("权重 w（f = g + w·h）")
    ax.set_ylabel("平均扩展节点数")
    ax.set_ylim(0, max(exp) * 1.25)
    ax.set_title("(a) 搜索开销随 w 增大而下降", fontsize=10, loc="left")
    ax.set_xticks(w)
    ax.set_xticklabels([f"{x:g}" for x in w])
    _clean(ax)

    ax = axes[1]
    ax.plot(w, ratio, "-s", color=INK, lw=1.8, ms=5)
    for x, y in zip(w, ratio):
        ax.annotate(f"{y:.3f}", (x, y), textcoords="offset points", xytext=(0, 8), ha="center", fontsize=8, color=INK)
    ax.axhline(1.0, color=GRAY, lw=0.8, ls="--")
    ax.set_xlabel("权重 w（f = g + w·h）")
    ax.set_ylabel("平均代价 / 最优代价")
    ax.set_ylim(0.995, max(ratio) + 0.015)
    ax.set_title("(b) 路径代价随之抬升", fontsize=10, loc="left")
    ax.set_xticks(w)
    ax.set_xticklabels([f"{x:g}" for x in w])
    _clean(ax)
    fig.text(0.01, 0.01, "注：100 个随机实例；w=1 为标准 A*，w>1 为加权 A*（h 被放大，可能不再最优）。", fontsize=8, color=GRAY)
    fig.tight_layout(rect=(0, 0.04, 1, 1))
    fig.savefig(os.path.join(FIG, "fig4-2_weighted.png"), dpi=220)
    plt.close(fig)


def plot_ablation(arows):
    labels = ["UCS\n(h≡0)", "A*\n(h=学时)", "A*\n(学时+难度)", "A*\n(学时+难度+切换)"]
    vals = [r["avg_expanded"] for r in arows]
    fig, ax = plt.subplots(figsize=(7.4, 3.9))
    bars = ax.bar(labels, vals, color=[LIGHT, "#E9D3B4", "#D9B48A", GOLD], edgecolor=INK, linewidth=0.5, width=0.55)
    for b, v in zip(bars, vals):
        ax.text(b.get_x() + b.get_width() / 2, v + max(vals) * 0.02, f"{v:.0f}", ha="center", fontsize=9)
    ax.set_ylabel("平均扩展节点数")
    ax.set_title("启发式信息对扩展节点数的影响", fontsize=10.5, loc="left")
    _clean(ax)
    ax.set_ylim(0, max(vals) * 1.2)
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "fig4-3_ablation.png"), dpi=220)
    plt.close(fig)


def plot_plan(case, kg):
    days = case["days"]
    fig, ax = plt.subplots(figsize=(9.6, 0.75 * len(days) + 1.7))
    cmapd = {1: "#EFE4D2", 2: "#E3C9A4", 3: "#D4A56B", 4: GOLD, 5: "#8E4A0F"}
    for i, d in enumerate(days):
        start = 0
        for cid, name in zip(d["ids"], d["nodes"]):
            c = kg.nodes[cid]
            ax.barh(i, c.hours, left=start, height=0.56, color=cmapd[c.difficulty],
                    edgecolor="white", linewidth=1.2)
            ax.text(start + c.hours / 2, i, f"{name}\n{c.hours}h·难度{c.difficulty}", ha="center", va="center",
                    fontsize=7.6, color=("white" if c.difficulty >= 4 else INK))
            start += c.hours
        ax.text(start + 0.12, i, f"当日 {d['hours']}h", va="center", fontsize=8, color=GRAY)
    ax.set_yticks(range(len(days)))
    ax.set_yticklabels([f"第{d['day']}天" for d in days])
    ax.invert_yaxis()
    ax.set_xlabel("累计学时")
    ax.set_xlim(0, 5 + 1.9)
    ax.set_title(f"案例 T1 的学习计划：目标「{case['target_name']}」，每日 5 学时，共 {case['total_hours']} 学时 / {len(days)} 天",
                 fontsize=10.5, loc="left")
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.grid(axis="x", color="#E6E1EE", lw=0.8)
    ax.set_axisbelow(True)
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "fig4-4_plan.png"), dpi=220)
    plt.close(fig)


def _box(ax, x, y, w, h, text, fc="#FFFFFF", ec=INK, fs=8.8, color=INK, bold=False):
    ax.add_patch(FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle="round,pad=0.012,rounding_size=0.012",
                                linewidth=1.0, edgecolor=ec, facecolor=fc, zorder=2))
    ax.text(x, y, text, ha="center", va="center", fontsize=fs, color=color, zorder=3,
            fontweight=("bold" if bold else "normal"))


def _arrow(ax, p1, p2, text="", color=INK, rad=0.0):
    ax.add_patch(FancyArrowPatch(p1, p2, arrowstyle="-|>", mutation_scale=11, lw=1.0,
                                 color=color, connectionstyle=f"arc3,rad={rad}", zorder=1))
    if text:
        mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2
        ax.text(mx, my + 0.035, text, ha="center", fontsize=8, color=GRAY)


def plot_flow():
    fig, ax = plt.subplots(figsize=(10.2, 6.0))
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")

    LX, LW = 0.17, 0.28
    _box(ax, LX, 0.905, LW, 0.085, "输入\n目标知识点 + 已掌握集合 + 学时预算", fc="#F6F1E8")
    _box(ax, LX, 0.745, LW, 0.085, "知识表示层\n知识图谱 G=(V,E)，先修闭包计算", fc="#F6F1E8")
    _box(ax, LX, 0.565, LW, 0.10, "产生式规则层 P0—P5\n目标存在？已掌握？有环？预算足？", fc="#F6F1E8")
    _box(ax, LX, 0.385, LW, 0.10, "状态空间搜索\n状态=(已学集合, 上一知识点)\n算符=学习先修已满足的知识点", fc="#F6F1E8")
    _box(ax, LX, 0.235, LW, 0.075, "合法性核验：先修约束 + 目标覆盖", fc="#F6F1E8")
    _box(ax, LX, 0.075, LW, 0.085, "策略对比\nA* / 加权A* / UCS / BFS / 贪心", fc="#F6F1E8")

    _box(ax, 0.50, 0.745, 0.17, 0.075, "拒绝\n输出原因", fc="#FBEAE5", ec="#A6412B", color="#A6412B")

    RX, RW = 0.795, 0.33
    _box(ax, RX, 0.565, RW, 0.08, "输出一：推理轨迹\n每条规则的匹配与结论", fc="#FFFFFF")
    _box(ax, RX, 0.385, RW, 0.10, "输出二：最优学习序列\n知识点顺序 / 学时 / 代价 / 扩展节点数", fc="#FFFFFF")
    _box(ax, RX, 0.235, RW, 0.085, "输出三：按天学习计划\n（每日学时上限约束）", fc="#FFFFFF")
    _box(ax, RX, 0.075, RW, 0.085, "输出四：算法对比表\n扩展节点数 / 代价 / 耗时", fc="#FFFFFF")

    _arrow(ax, (LX, 0.8625), (LX, 0.7875))
    _arrow(ax, (LX, 0.7025), (LX, 0.615))
    _arrow(ax, (LX, 0.515), (LX, 0.435), "通过")
    _arrow(ax, (LX, 0.335), (LX, 0.2725))
    _arrow(ax, (LX, 0.1975), (LX, 0.1175))
    # 规则层 -> 拒绝
    _arrow(ax, (LX + LW / 2, 0.585), (0.415, 0.725), "不通过", rad=-0.1)
    # 各层 -> 对应输出
    _arrow(ax, (LX + LW / 2, 0.565), (RX - RW / 2, 0.565))
    _arrow(ax, (LX + LW / 2, 0.385), (RX - RW / 2, 0.385))
    _arrow(ax, (LX + LW / 2, 0.235), (RX - RW / 2, 0.235))
    _arrow(ax, (LX + LW / 2, 0.075), (RX - RW / 2, 0.075))

    ax.set_title("系统总体流程：知识表示 → 规则判定 → 状态空间搜索 → 结果输出", fontsize=11, loc="left")
    fig.tight_layout()
    fig.savefig(os.path.join(FIG, "fig2-1_flow.png"), dpi=220)
    plt.close(fig)


if __name__ == "__main__":
    from app.kb import KnowledgeGraph
    kg = KnowledgeGraph.load()
    plot_kg(kg)
    plot_flow()
    print("done")
