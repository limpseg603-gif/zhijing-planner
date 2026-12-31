# 智径 ZhiJing · 学习路径规划系统

> 基于知识图谱、产生式规则与启发式搜索 A*，把「想学什么 + 已掌握什么 + 学时预算」转化为一条满足全部先修约束、学时可控、难度平稳上升的最优学习序列。

## 方法

- **知识图谱**：以《人工智能概论》目录为骨架，自建 49 个知识点、58 条先修关系。
- **产生式规则**：6 条拒绝规则（P0–P5）负责目标不存在 / 已掌握 / 先修环 / 预算不足等可行性判定。
- **A***：代价 = 学时 + 0.5 × 难度上升 + 0.6 × 章节切换；启发式 = 剩余学时 + 难度下界 + 章节切换下界（可采纳且一致，单测穷举校验）。

## 实测结果（100 个随机实例）

| 方法 | 平均扩展节点 | 最优率 |
|---|---|---|
| **A*** | **13.9** | **100%** |
| UCS | 29.9 | 100% |
| BFS | 29.9 | 20.0% |
| 贪心 | 8.2 | 2.0% |
| 无搜索基线 | 7.2 | 29.0% |

- 大闭包 k=18：UCS 扩展 1,786 → A* 568（**−68.1%**）。
- 消融：启发式加入章节切换下界后，扩展节点减少 **−53.5%**。
- 加权 A*：w ≤ 1 保持最优；w ≥ 1.5 退化为贪心（代价 +6.5%）。

![对比图](results/figures/fig4-1_compare.png)
![规划结果](results/figures/fig4-4_plan.png)

## 快速开始

```bash
pip install -r requirements.txt
python run_web.py                  # http://127.0.0.1:8765
python -m app.service              # 命令行演示
python -m unittest discover -s tests -v
python -m experiments.run_experiments   # 复跑对比实验并重绘图表
```

## 目录

```
app/                  知识图谱加载、规则引擎、A* 规划、服务封装
web/                  原生 JS + 本地 GSAP / 字体（零外网依赖）
data/                 kg.json（49 节点 / 58 边）、course_toc.json
experiments/          对比实验与作图
tests/                单元测试
results/              指标 CSV 与图表
思维导图网页/          交互式课程思维导图（本地双击 index.html 即可）
run_web.py            本地 Web 服务入口（端口 8765）
```

## 说明

- 核心功能只依赖 Python 标准库，离线可跑；作图与读取目录需要 `matplotlib`、`pymupdf`。
- 路由与规划逻辑不依赖特定教材，替换 `data/kg.json` 即可迁移到其他学科。

## License

[MIT](LICENSE) © 2026 沈屹涵
