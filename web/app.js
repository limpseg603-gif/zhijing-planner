/* 智径 · 前端交互（原生 JS + 本地 GSAP，无外部依赖） */
(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  const S = {
    nodes: [], byId: {}, width: 1120, height: 650,
    target: ["cnn"], mastered: ["ai_def", "state_space"],
    budget: null, daily: 5, mode: "target",
    injectCycle: false, plan: null, compare: [], hasAnimated: false,
  };

  const DECISION_TEXT = {
    target_not_found: "目标不在知识图谱中",
    budget_insufficient: "学时预算不足，未生成路径",
    cycle: "先修关系存在环，无法确定学习顺序",
    no_solution: "搜索未找到可行序列",
    search: "已生成学习路径",
  };
  const ALGO_NAME = {
    bfs: "BFS 广度优先", ucs: "UCS 代价一致", greedy: "贪心最优优先",
    naive: "最短难度优先", astar: "A*（w=1）",
  };

  /* ---------------- 初始化 ---------------- */
  async function init() {
    const res = await fetch("/api/graph");
    const g = await res.json();
    S.nodes = g.nodes;
    S.width = g.width; S.height = g.height;
    g.nodes.forEach((n) => (S.byId[n.id] = n));
    $("#graph").setAttribute("viewBox", `0 0 ${g.width} ${g.height}`);
    $("#statNodes").textContent = g.stats.nodes;
    $("#statEdges").textContent = g.stats.edges;
    $("#topMeta").textContent = `《人工智能》课程知识图谱 · ${g.stats.nodes} 个知识点 · ${g.stats.edges} 条先修关系 · ${g.stats.chapters} 章`;
    buildSelect();
    bind();
    introMotion();
    await run();
  }

  function buildSelect() {
    const sel = $("#selTarget");
    sel.innerHTML = "";
    const groups = {};
    S.nodes.forEach((n) => {
      (groups[n.chapter] = groups[n.chapter] || []).push(n);
    });
    Object.keys(groups).sort((a, b) => a - b).forEach((ch) => {
      const og = document.createElement("optgroup");
      og.label = `第 ${ch} 章`;
      groups[ch].forEach((n) => {
        const o = document.createElement("option");
        o.value = n.id;
        o.textContent = `${n.name}（${n.hours} 学时 · 难度 ${n.difficulty}）`;
        og.appendChild(o);
      });
      sel.appendChild(og);
    });
    syncControls();
  }

  function syncControls() {
    const sel = $("#selTarget");
    if (S.target.length === 1) {
      const id = S.target[0];
      if (S.byId[id]) {
        sel.value = id;
      } else {
        let extra = sel.querySelector('option[data-extra="1"]');
        if (!extra) {
          extra = document.createElement("option");
          extra.dataset.extra = "1";
          sel.appendChild(extra);
        }
        extra.value = id;
        extra.textContent = `${id}（不在图谱中）`;
        sel.value = id;
      }
    }
    $("#inpBudget").value = S.budget === null ? "" : S.budget;
    $("#inpDaily").value = S.daily;
    // 已掌握 chips
    const box = $("#masteredChips");
    box.innerHTML = "";
    $("#masteredCount").textContent = S.mastered.length ? `· ${S.mastered.length}` : "";
    if (!S.mastered.length) {
      box.innerHTML = '<span class="empty">点击图谱节点，或切换“标已掌握”后选择</span>';
    } else {
      S.mastered.forEach((id) => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.innerHTML = `<span>${S.byId[id] ? S.byId[id].name : id}</span>`;
        const b = document.createElement("button");
        b.type = "button"; b.textContent = "×"; b.title = "移除";
        b.onclick = () => {
          S.mastered = S.mastered.filter((x) => x !== id);
          syncControls();
          run();
        };
        chip.appendChild(b);
        box.appendChild(chip);
      });
    }
  }

  /* ---------------- 事件 ---------------- */
  function bind() {
    $("#selTarget").addEventListener("change", (e) => {
      S.target = [e.target.value];
      S.injectCycle = false;
      run();
    });
    $("#inpBudget").addEventListener("change", (e) => {
      const v = e.target.value.trim();
      S.budget = v === "" ? null : Math.max(0, Number(v));
      run();
    });
    $("#inpDaily").addEventListener("change", (e) => {
      const v = Math.max(1, Number(e.target.value) || 5);
      S.daily = v; e.target.value = v;
      run();
    });
    $("#btnPlan").addEventListener("click", run);
    $("#modeTarget").addEventListener("click", () => setMode("target"));
    $("#modeMastered").addEventListener("click", () => setMode("mastered"));
    $("#btnClearMastered").addEventListener("click", () => {
      S.mastered = [];
      syncControls();
      run();
    });
    $("#btnReplay").addEventListener("click", () => drawGraph(true));
    document.querySelectorAll(".chip-btn").forEach((b) => {
      b.addEventListener("click", () => applyPreset(b.dataset.preset));
    });
  }

  function setMode(m) {
    S.mode = m;
    $("#modeTarget").classList.toggle("is-on", m === "target");
    $("#modeMastered").classList.toggle("is-on", m === "mastered");
  }

  function applyPreset(key) {
    const map = {
      t1: { target: ["cnn"], mastered: ["ai_def", "state_space"], budget: null, daily: 5, inject: false },
      t2: { target: ["量子计算导论"], mastered: [], budget: null, daily: 5, inject: false },
      t3: { target: ["cnn"], mastered: [], budget: 10, daily: 5, inject: false },
      t4: { target: ["cnn"], mastered: [], budget: null, daily: 5, inject: true },
      big: { target: ["nn_basic", "perceptron", "bp", "dl_framework", "cnn", "rl"], mastered: [], budget: null, daily: 6, inject: false },
    }[key];
    if (!map) return;
    S.target = map.target.slice();
    S.mastered = map.mastered.slice();
    S.budget = map.budget;
    S.daily = map.daily;
    S.injectCycle = map.inject;
    S.hasAnimated = false;
    syncControls();
    run();
  }

  /* ---------------- 请求与渲染 ---------------- */
  async function run() {
    const body = {
      target: S.target.length === 1 ? S.target[0] : S.target.slice(),
      mastered: S.mastered,
      budget: S.budget,
      daily: S.daily,
      inject_cycle: S.injectCycle,
    };
    let data;
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      data = await res.json();
    } catch (err) {
      renderError("无法连接本地服务：" + err.message);
      return;
    }
    if (data.error) { renderError(data.error); return; }
    S.plan = data.plan;
    S.compare = data.compare || [];
    renderAll();
  }

  function renderError(msg) {
    $("#verdict").className = "verdict bad";
    $("#verdict").innerHTML = `<span class="vk">出错</span><span class="vt">${msg}</span>`;
  }

  function renderAll() {
    drawGraph(true);
    renderVerdict();
    renderStats();
    renderSteps();
    renderDays();
    renderTrace();
    renderCompare();
  }

  /* ---------------- 图谱 ---------------- */
  function drawGraph(animate) {
    const svg = $("#graph");
    const plan = S.plan;
    const path = plan && plan.feasible ? plan.path : [];
    const closure = new Set(plan ? plan.closure : []);
    const mastered = new Set(S.mastered);
    const target = S.target[0];
    const edgeOn = new Set();
    for (let i = 1; i < path.length; i++) edgeOn.add(path[i - 1] + ">" + path[i]);

    svg.innerHTML = "";

    const gEdges = el("g", { class: "edges" });
    const gNodes = el("g", { class: "nodes" });
    svg.appendChild(gEdges);
    svg.appendChild(gNodes);

    S.nodes.forEach((dst) => {
      dst.prereqs.forEach((pid) => {
        const src = S.byId[pid];
        if (!src) return;
        const rs = 5 + src.hours * 1.2, rd = 5 + dst.hours * 1.2;
        const x1 = src.x + rs + 2, y1 = src.y, x2 = dst.x - rd - 2, y2 = dst.y;
        const mx = (x1 + x2) / 2;
        const p = el("path", {
          d: `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`,
          class: edgeOn.has(pid + ">" + dst.id) ? "edge-on" : "edge",
        });
        gEdges.appendChild(p);
      });
    });

    S.nodes.forEach((n) => {
      const g = el("g", { class: "node", "data-id": n.id });
      const r = 5 + n.hours * 1.2;
      const isTarget = target === n.id;
      const isMastered = mastered.has(n.id);
      const isPath = path.indexOf(n.id) >= 0;
      let cls = "node";
      if (isPath) cls += " path";
      if (isMastered && !isPath) cls += " mastered";
      if (isTarget) cls += " target";
      const dim = path.length > 0 || closure.size > 0;
      if (!isPath && !isMastered && !isTarget && dim) cls += " idle";
      g.setAttribute("class", cls);
      g.appendChild(el("circle", { class: "dot", cx: n.x, cy: n.y, r }));
      const t = el("text", { x: n.x + r + 6, y: n.y + 4.2 });
      t.textContent = n.name;
      g.appendChild(t);
      g.appendChild(el("title", {})).textContent =
        `${n.name}｜第 ${n.chapter} 章 ${n.section}｜${n.hours} 学时｜难度 ${n.difficulty}｜先修：${n.prereqs.length ? n.prereqs.map((p) => S.byId[p].name).join("、") : "无"}\n${n.summary}`;
      if (isPath) {
        const idx = path.indexOf(n.id) + 1;
        const bt = el("text", { x: n.x, y: n.y + 4, "text-anchor": "middle", class: "num" });
        bt.textContent = String(idx);
        g.appendChild(bt);
      }
      g.addEventListener("click", () => onNodeClick(n.id));
      gNodes.appendChild(g);
    });

    if (animate) animateGraph();
  }

  function onNodeClick(id) {
    if (S.mode === "target") {
      if (S.byId[id]) {
        S.target = [id];
        S.injectCycle = false;
        syncControls();
        run();
      }
    } else {
      const i = S.mastered.indexOf(id);
      if (i >= 0) S.mastered.splice(i, 1);
      else if (S.target[0] !== id) S.mastered.push(id);
      else return;
      syncControls();
      run();
    }
  }

  function animateGraph() {
    if (!window.gsap) return;
    const edges = document.querySelectorAll("#graph .edge-on");
    edges.forEach((p, i) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      gsap.to(p, { strokeDashoffset: 0, duration: 0.4, delay: 0.12 + i * 0.055, ease: "power2.inOut" });
    });
    const steps = document.querySelectorAll("#graph .node.path, #graph .node.target, #graph .node.mastered");
    steps.forEach((g, i) => {
      gsap.from(g, { scale: 0.35, opacity: 0, transformOrigin: "center center", duration: 0.34, delay: 0.12 + i * 0.055, ease: "back.out(1.6)" });
    });
  }

  /* ---------------- 结果面板 ---------------- */
  function renderVerdict() {
    const p = S.plan;
    const v = $("#verdict");
    let html = "";
    if (p.feasible) {
      const sub = p.decision === "already_mastered"
        ? "目标已在已掌握集合中，无需再规划"
        : `共 ${p.path.length} 步 · 必修闭包 ${p.closure.length} 个知识点 · ${p.total_hours} 学时 · ${p.days.length || Math.ceil(p.total_hours / S.daily)} 天`;
      v.className = "verdict ok";
      html = `<span class="vk">可行</span><span class="vt">${sub}</span>`;
    } else {
      const fired = (p.trace || []).filter((t) => t.fired);
      const last = fired.length ? fired[fired.length - 1] : null;
      v.className = "verdict bad";
      const label = DECISION_TEXT[p.decision] || p.decision;
      let extra = "";
      if (p.decision === "target_not_found") {
        extra = `目标「${p.target_name}」不在图谱中`;
      } else if (p.decision === "budget_insufficient") {
        extra = `需 ${p.need_hours} 学时，预算 ${S.budget} 学时，缺口 ${p.gap} 学时`;
      } else if (p.decision === "cycle") {
        extra = "环路：" + (p.cycle || []).map((id) => (S.byId[id] ? S.byId[id].name : id)).join(" → ");
      } else if (last) {
        extra = last.detail;
      }
      html = `<span class="vk">不可行</span><span class="vt">${label}${extra ? "：" + extra : ""}</span>`;
      if (p.candidates && p.candidates.length) {
        html += `<span class="cand">相近知识点：${p.candidates.map((c) => {
          const hit = S.nodes.find((n) => n.name === c);
          return hit ? `<button data-cand="${hit.id}">${c}</button>` : `<span>${c}</span>`;
        }).join("")}</span>`;
      }
    }
    v.innerHTML = html;
    v.querySelectorAll("[data-cand]").forEach((b) => {
      b.addEventListener("click", () => {
        S.target = [b.dataset.cand];
        S.injectCycle = false;
        syncControls();
        run();
      });
    });
  }

  function renderStats() {
    const p = S.plan;
    const box = $("#stats");
    const item = (val, label) => `<div class="stat"><b>${val}</b><span>${label}</span></div>`;
    if (p.feasible) {
      box.innerHTML =
        item(p.total_hours || "0", "总学时") +
        item(p.cost ? p.cost.toFixed(1) : "0", "路径代价") +
        item(p.expanded || "0", "扩展节点") +
        item(p.chapter_switches || "0", "章节切换");
    } else {
      const need = p.need_hours || p.closure.length;
      box.innerHTML =
        item(need || "—", "必修学时 / 个") +
        item(p.gap || "—", "学时缺口") +
        item(S.mastered.length, "已掌握") +
        item(p.closure.length || "—", "必修闭包");
    }
  }

  function renderSteps() {
    const p = S.plan;
    const ol = $("#steps");
    ol.innerHTML = "";
    if (p.decision === "already_mastered") {
      ol.innerHTML = '<li class="step"><span class="idx">·</span><div><div class="nm">目标已掌握</div><div class="mt">没有需要新学的知识点，可直接进入后续章节。</div></div><span></span></li>';
      return;
    }
    if (!p.feasible) {
      ol.innerHTML = '<li class="step"><span class="idx">·</span><div><div class="nm">未生成学习序列</div><div class="mt">前置规则未通过，因此不进入搜索。请看下方推理轨迹。</div></div><span></span></li>';
      return;
    }
    p.path_detail.forEach((d, i) => {
      const on = "●".repeat(d.difficulty), off = "○".repeat(5 - d.difficulty);
      const li = document.createElement("li");
      li.className = "step";
      li.title = `${d.summary}\n先修：${d.prereqs.length ? d.prereqs.join("、") : "无"}`;
      li.innerHTML =
        `<span class="idx">${i + 1}</span>` +
        `<div><div class="nm">${d.name}</div><div class="mt">第 ${d.chapter} 章 · ${d.section} · ${d.hours} 学时 · 先修 ${d.prereqs.length ? d.prereqs.join("、") : "无"}</div></div>` +
        `<span class="dif"><span class="on">${on}</span><span class="off">${off}</span></span>`;
      ol.appendChild(li);
    });
  }

  function renderDays() {
    const p = S.plan;
    const box = $("#days");
    const sec = $("#daysSec");
    box.innerHTML = "";
    if (!p.days || !p.days.length) {
      sec.style.display = "none";
      return;
    }
    sec.style.display = "";
    p.days.forEach((d) => {
      const div = document.createElement("div");
      div.className = "day";
      div.innerHTML = `<span class="d">第 ${d.day} 天</span><span class="ns">${d.nodes.join(" → ")}</span><span class="h">${d.hours} 学时</span>`;
      box.appendChild(div);
    });
  }

  /* ---------------- 推理轨迹 ---------------- */
  function renderTrace() {
    const p = S.plan;
    const box = $("#trace");
    box.innerHTML = "";
    (p.trace || []).forEach((t) => {
      const row = document.createElement("div");
      let stat = "跳过", cls = "skip";
      if (t.fired) {
        if (t.ok) { stat = "通过"; cls = "pass"; } else { stat = "拒绝"; cls = "reject"; }
      }
      row.className = "trow " + (t.fired ? "" : "skip");
      row.innerHTML =
        `<span class="rid">${t.id}</span>` +
        `<span class="rname">${t.name}</span>` +
        `<span class="rstat ${cls}">${stat}</span>` +
        `<span class="rdetail"><b>IF</b> ${t.condition} → ${t.fired ? t.detail : "条件不成立，未触发"}</span>`;
      box.appendChild(row);
    });
  }

  /* ---------------- 算法对比 ---------------- */
  function renderCompare() {
    const body = $("#cmpBody");
    body.innerHTML = "";
    const ok = S.compare.filter((r) => r.feasible && r.cost > 0);
    const best = ok.length ? Math.min(...ok.map((r) => r.cost)) : null;
    const maxExp = Math.max(1, ...S.compare.map((r) => r.expanded || 0));
    S.compare.forEach((r) => {
      const tr = document.createElement("tr");
      if (r.algorithm === "astar") tr.className = "is-current";
      const isOpt = r.feasible && best !== null && Math.abs(r.cost - best) < 1e-6;
      const pct = Math.round(((r.expanded || 0) / maxExp) * 100);
      tr.innerHTML =
        `<td>${ALGO_NAME[r.algorithm] || r.algorithm}</td>` +
        `<td class="num">${r.expanded || 0}<div class="barcell"><div class="bar"><i style="width:${pct}%"></i></div></div></td>` +
        `<td class="num">${r.feasible ? Number(r.cost).toFixed(1) : "—"}</td>` +
        `<td class="num">${r.time_ms != null ? Number(r.time_ms).toFixed(3) + " ms" : "—"}</td>` +
        `<td>${isOpt ? '<span class="yes">✓</span>' : '<span class="no">—</span>'}</td>`;
      body.appendChild(tr);
    });
  }

  /* ---------------- 入场动效 ---------------- */
  function introMotion() {
    if (!window.gsap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".hero-main > *", { y: 16, opacity: 0, duration: 0.55, stagger: 0.07, ease: "power2.out" });
    gsap.from(".hero-stats .hs", { y: 12, opacity: 0, duration: 0.45, stagger: 0.05, delay: 0.15, ease: "power2.out" });
    gsap.from(".panel", { y: 14, opacity: 0, duration: 0.5, stagger: 0.06, delay: 0.2, ease: "power2.out" });
  }

  window.addEventListener("DOMContentLoaded", init);
})();
