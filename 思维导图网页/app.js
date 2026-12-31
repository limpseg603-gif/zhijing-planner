/* 课程思维导图交互：章节切换、思维导图连线、详情面板、搜索、复习进度（本地存储） */
(function () {
  "use strict";

  const C = window.COURSE;
  const $ = (s) => document.querySelector(s);
  const STORE = "zhijing-mindmap-reviewed-v1";
  const S = {
    ch: 0,
    sel: null,            // { ch, no }
    reviewed: new Set(),
    flat: [],             // 全部条目扁平索引
    wireRaf: 0,
  };

  /* ---------------- 工具 ---------------- */
  function loadReviewed() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORE) || "[]");
      S.reviewed = new Set(Array.isArray(arr) ? arr : []);
    } catch (e) { S.reviewed = new Set(); }
  }
  function saveReviewed() {
    try { localStorage.setItem(STORE, JSON.stringify([...S.reviewed])); } catch (e) { /* ignore */ }
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
  function mark(text, q) {
    if (!q) return esc(text);
    const i = text.toLowerCase().indexOf(q.toLowerCase());
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }
  function chItems(ch) {
    const out = [];
    ch.sections.forEach((sec) => sec.items.forEach((it) => out.push({ sec, item: it })));
    return out;
  }
  function chapterDone(ch) {
    return chItems(ch).every((x) => S.reviewed.has(x.item.no));
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    loadReviewed();
    C.chapters.forEach((ch, ci) => {
      ch.sections.forEach((sec) => {
        sec.items.forEach((it) => {
          S.flat.push({ ch: ci, chNo: ch.no, chTitle: ch.title, secNo: sec.no, secTitle: sec.title,
            no: it.no, title: it.title, content: it.content });
        });
      });
    });
    $("#topMeta").textContent = `教材《人工智能概论》· ${C.meta.chapters} 章 ${C.meta.sections} 节 ${C.meta.items} 条知识点`;
    buildStats();
    buildTabs();
    bind();
    renderChapter(0, false);
    updateProgress();
  }

  function buildStats() {
    const m = C.meta;
    $("#heroStats").innerHTML =
      `<div class="hs"><b>${m.chapters}</b><span>章</span></div>` +
      `<div class="hs"><b>${m.sections}</b><span>节</span></div>` +
      `<div class="hs"><b>${m.items}</b><span>条知识点</span></div>` +
      `<div class="hs"><b>${m.learnedChapters} / ${m.chapters}</b><span>章已学</span></div>`;
  }

  function buildTabs() {
    const box = $("#chapterTabs");
    box.innerHTML = "";
    C.chapters.forEach((ch, i) => {
      const b = document.createElement("button");
      b.className = "tab" + (i === 0 ? " on" : "") + (ch.learned ? "" : " extra") + (chapterDone(ch) ? " done" : "");
      b.dataset.i = i;
      const count = ch.sections.reduce((n, s) => n + s.items.length, 0);
      b.innerHTML = `<span class="no">${String(ch.no).padStart(2, "0")}</span>` +
        `<span class="nm">${esc(ch.title)}</span>` +
        `<span class="ct">${count} 条</span>` +
        (ch.learned ? "" : '<span class="tag">拓展</span>');
      b.addEventListener("click", () => goChapter(i));
      box.appendChild(b);
    });
  }

  function bind() {
    const inp = $("#search");
    inp.addEventListener("input", () => renderResults(inp.value.trim()));
    inp.addEventListener("focus", () => { if (inp.value.trim()) renderResults(inp.value.trim()); });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const first = $("#searchResults .res");
        if (first) first.click();
      } else if (e.key === "Escape") {
        inp.value = ""; hideResults(); inp.blur();
      }
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap")) hideResults();
    });
    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight") { goChapter(Math.min(C.chapters.length - 1, S.ch + 1)); }
      if (e.key === "ArrowLeft") { goChapter(Math.max(0, S.ch - 1)); }
      if (e.key === "Escape") { S.sel = null; renderChapter(S.ch, false); }
    });
    window.addEventListener("resize", () => scheduleWires());
  }

  /* ---------------- 章节渲染 ---------------- */
  function goChapter(i, keepSel) {
    if (i < 0 || i >= C.chapters.length) return;
    if (!keepSel) S.sel = null;
    S.ch = i;
    document.querySelectorAll(".tab").forEach((t, ti) => t.classList.toggle("on", ti === i));
    renderChapter(i, true);
    window.scrollTo({ top: $("#chapterTabs").offsetTop - 12, behavior: "smooth" });
  }

  function renderChapter(i, animate) {
    const ch = C.chapters[i];
    $("#chNo").textContent = `第 ${ch.no} 章`;
    $("#chTitle").textContent = ch.title;
    $("#chIntro").textContent = ch.intro;
    const tag = $("#chTag");
    tag.textContent = ch.learned ? "已学 · 重点" : "未学 · 拓展阅读";
    tag.className = "ch-tag" + (ch.learned ? "" : " extra");
    const nItems = chItems(ch).length;
    const doneN = chItems(ch).filter((x) => S.reviewed.has(x.item.no)).length;
    $("#chCount").textContent = `${ch.sections.length} 节 · ${nItems} 条知识点 · 已复习 ${doneN}`;

    const grid = $("#grid");
    grid.innerHTML = "";
    const frag = document.createDocumentFragment();

    // 根节点
    const root = document.createElement("div");
    root.className = "root";
    root.dataset.root = "1";
    root.innerHTML = `<span class="r-no">Chapter ${String(ch.no).padStart(2, "0")}</span>` +
      `<span class="r-title">${esc(ch.title)}</span>` +
      `<span class="r-meta">${ch.sections.length} 节 · ${nItems} 条</span>`;
    frag.appendChild(root);

    // 计算行号
    let row = 1;
    ch.sections.forEach((sec) => {
      const n = sec.items.length;
      const secEl = document.createElement("div");
      secEl.className = "sec";
      secEl.dataset.sec = sec.no;
      secEl.style.gridColumn = "2";
      secEl.style.gridRow = `${row} / span ${n}`;
      secEl.style.alignSelf = "center";
      secEl.innerHTML = `<div class="s-no">${esc(sec.no)}</div>` +
        `<div class="s-title">${esc(sec.title)}</div>` +
        `<div class="s-lead">${esc(sec.lead)}</div>`;
      frag.appendChild(secEl);

      sec.items.forEach((it, k) => {
        const card = document.createElement("div");
        card.className = "sub" + (it.leaf ? " leaf" : "") + (S.reviewed.has(it.no) ? " reviewed" : "");
        card.dataset.no = it.no;
        card.dataset.sec = sec.no;
        card.style.gridColumn = "3";
        card.style.gridRow = `${row + k}`;
        const tags = (it.concepts || []).map((c) => `<span>${esc(c)}</span>`).join("");
        card.innerHTML =
          `<div class="u-top"><span class="u-no">${esc(it.no)}</span><span class="u-title">${esc(it.title)}</span></div>` +
          `<div class="u-content">${esc(it.content)}</div>` +
          (tags ? `<div class="u-tags">${tags}</div>` : "");
        card.addEventListener("click", () => selectItem(it.no, true));
        frag.appendChild(card);
      });
      row += n;
    });
    root.style.gridRow = `1 / span ${row - 1}`;
    grid.appendChild(frag);

    // 选中态
    if (S.sel && S.sel.ch === i) {
      const el = grid.querySelector(`.sub[data-no="${CSS.escape(S.sel.no)}"]`);
      if (el) el.classList.add("selected");
    }

    renderDetail();
    requestAnimationFrame(() => {
      drawWires();
      if (animate) animateIn();
    });
  }

  function animateIn() {
    if (!window.gsap || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from("#grid .sec, #grid .sub", { opacity: 0, y: 8, duration: 0.32, stagger: 0.012, ease: "power2.out" });
    gsap.from("#grid .root", { opacity: 0, x: -8, duration: 0.35, ease: "power2.out" });
    const paths = document.querySelectorAll("#wires path");
    paths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      gsap.to(p, { strokeDashoffset: 0, duration: 0.4, delay: 0.1, ease: "power2.out" });
    });
  }

  /* ---------------- 连线 ---------------- */
  function scheduleWires() {
    cancelAnimationFrame(S.wireRaf);
    S.wireRaf = requestAnimationFrame(drawWires);
  }

  function drawWires() {
    const grid = $("#grid");
    const svg = $("#wires");
    const root = grid.querySelector(".root");
    if (!root) return;
    const gr = grid.getBoundingClientRect();
    svg.style.width = grid.scrollWidth + "px";
    svg.style.height = grid.scrollHeight + "px";
    svg.setAttribute("viewBox", `0 0 ${grid.scrollWidth} ${grid.scrollHeight}`);
    const rr = root.getBoundingClientRect();
    const rx = rr.right - gr.left, ry = rr.top - gr.top + rr.height / 2;
    const selNo = S.sel && S.sel.ch === S.ch ? S.sel.no : null;
    let html = "";
    grid.querySelectorAll(".sec").forEach((sec) => {
      const sr = sec.getBoundingClientRect();
      const sx = sr.left - gr.left, sy = sr.top - gr.top + sr.height / 2;
      const selSec = selNo && grid.querySelector(`.sub.selected[data-sec="${CSS.escape(sec.dataset.sec)}"]`);
      const dx = sx - rx;
      html += `<path class="${selSec ? "on" : ""}" d="M${rx} ${ry} C${rx + dx * 0.45} ${ry} ${sx - dx * 0.45} ${sy} ${sx} ${sy}"/>`;
      const ex = sr.right - gr.left;
      grid.querySelectorAll(`.sub[data-sec="${CSS.escape(sec.dataset.sec)}"]`).forEach((sub) => {
        const ur = sub.getBoundingClientRect();
        const ux = ur.left - gr.left, uy = ur.top - gr.top + ur.height / 2;
        const d2 = ux - ex;
        const on = selNo && sub.dataset.no === selNo;
        html += `<path class="${on ? "on" : ""}" d="M${ex} ${sy} C${ex + d2 * 0.45} ${sy} ${ux - d2 * 0.45} ${uy} ${ux} ${uy}"/>`;
      });
    });
    svg.innerHTML = html;
  }

  /* ---------------- 选中与详情 ---------------- */
  function selectItem(no, scroll) {
    const ch = C.chapters[S.ch];
    const exists = chItems(ch).some((x) => x.item.no === no);
    if (!exists) return;
    S.sel = { ch: S.ch, no };
    document.querySelectorAll("#grid .sub").forEach((el) => el.classList.toggle("selected", el.dataset.no === no));
    drawWires();
    renderDetail();
    if (scroll) {
      const el = document.querySelector(`#grid .sub[data-no="${CSS.escape(no)}"]`);
      if (el) {
        el.classList.remove("flash");
        void el.offsetWidth;
        el.classList.add("flash");
        el.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    }
  }

  function renderDetail() {
    const box = $("#detail");
    const ch = C.chapters[S.ch];
    if (!S.sel || S.sel.ch !== S.ch) {
      const items = chItems(ch);
      const done = items.filter((x) => S.reviewed.has(x.item.no)).length;
      box.innerHTML =
        `<p class="d-eyebrow">第 ${ch.no} 章 · 本章概览</p>` +
        `<h3 class="d-title">${esc(ch.title)}</h3>` +
        `<p class="d-body">${esc(ch.intro)}</p>` +
        `<p class="d-note">本章 ${ch.sections.length} 节、${items.length} 条知识点，已复习 ${done} 条。${ch.learned ? "这是课程已学内容，建议按节顺序过一遍。" : "本课程未学到这一章，作为拓展了解即可。"}</p>` +
        `<ul class="d-secs">` +
        ch.sections.map((sec) => {
          const first = sec.items[0].no;
          const cnt = sec.items.length;
          return `<li data-first="${esc(first)}"><span class="ds-no">${esc(sec.no)}</span>` +
            `<span><span class="ds-t">${esc(sec.title)}</span><span class="ds-l">${esc(sec.lead)}（${cnt} 条）</span></span></li>`;
        }).join("") +
        `</ul>`;
      box.querySelectorAll(".d-secs li").forEach((li) => {
        li.addEventListener("click", () => selectItem(li.dataset.first, true));
      });
      return;
    }

    const items = chItems(ch);
    const idx = items.findIndex((x) => x.item.no === S.sel.no);
    const cur = items[idx];
    const sec = cur.sec, it = cur.item;
    const concepts = [...new Set([...(sec.concepts || []), ...(it.concepts || [])])];
    const isDone = S.reviewed.has(it.no);
    const prev = idx > 0 ? items[idx - 1].item.no : null;
    const next = idx < items.length - 1 ? items[idx + 1].item.no : null;

    box.innerHTML =
      `<p class="d-eyebrow">${esc(it.no)}</p>` +
      `<h3 class="d-title">${esc(it.title)}</h3>` +
      `<p class="d-crumb">第 ${ch.no} 章 ${esc(ch.title)} / ${esc(sec.no)} ${esc(sec.title)}</p>` +
      `<p class="d-body">${esc(it.content)}</p>` +
      (concepts.length
        ? `<div class="d-concepts"><em>课程图谱关联</em>${concepts.map((c) => `<span>${esc(c)}</span>`).join("")}</div>`
        : "") +
      `<p class="d-note">内容为课堂要点提炼，完整表述见教材 ${esc(it.no)} 小节。按 ← → 换章，Esc 取消选中。</p>` +
      `<div class="d-actions">` +
        `<button class="btn" id="btnPrev" ${prev ? "" : "disabled style='opacity:.4;cursor:default'"}>← 上一条</button>` +
        `<button class="btn" id="btnNext" ${next ? "" : "disabled style='opacity:.4;cursor:default'"}>下一条 →</button>` +
        `<button class="btn primary ${isDone ? "on" : ""}" id="btnReview">${isDone ? "✓ 已复习" : "标记已复习"}</button>` +
      `</div>`;
    if (prev) $("#btnPrev").addEventListener("click", () => selectItem(prev, true));
    if (next) $("#btnNext").addEventListener("click", () => selectItem(next, true));
    $("#btnReview").addEventListener("click", () => {
      if (S.reviewed.has(it.no)) S.reviewed.delete(it.no); else S.reviewed.add(it.no);
      saveReviewed();
      const card = document.querySelector(`#grid .sub[data-no="${CSS.escape(it.no)}"]`);
      if (card) card.classList.toggle("reviewed", S.reviewed.has(it.no));
      updateProgress();
      renderDetail();
    });
  }

  /* ---------------- 进度 ---------------- */
  function updateProgress() {
    const total = S.flat.length;
    const done = S.flat.filter((x) => S.reviewed.has(x.no)).length;
    $("#progressText").textContent = `${done} / ${total}`;
    $("#progressBar").style.width = total ? (done / total * 100).toFixed(2) + "%" : "0";
    const ch = C.chapters[S.ch];
    const nItems = chItems(ch).length;
    const doneN = chItems(ch).filter((x) => S.reviewed.has(x.item.no)).length;
    $("#chCount").textContent = `${ch.sections.length} 节 · ${nItems} 条知识点 · 已复习 ${doneN}`;
    document.querySelectorAll(".tab").forEach((t, i) => t.classList.toggle("done", chapterDone(C.chapters[i])));
  }

  /* ---------------- 搜索 ---------------- */
  function renderResults(q) {
    const box = $("#searchResults");
    if (!q) { hideResults(); return; }
    const ql = q.toLowerCase();
    const hits = S.flat.filter((x) =>
      x.title.toLowerCase().includes(ql) || x.content.toLowerCase().includes(ql) || x.no.includes(ql) || x.secTitle.toLowerCase().includes(ql)
    ).slice(0, 9);
    if (!hits.length) {
      box.innerHTML = `<div class="empty">没有找到“${esc(q)}”相关的知识点</div>`;
      box.hidden = false;
      return;
    }
    box.innerHTML = hits.map((h) =>
      `<button class="res" data-ch="${h.ch}" data-no="${esc(h.no)}">` +
        `<span class="r-ch">第 ${h.chNo} 章 ${esc(h.chTitle)}</span>` +
        `<span class="r-no">${esc(h.no)}</span><span class="r-title">${mark(h.title, q)}</span>` +
        `<span class="r-snip">${mark(h.content, q)}</span>` +
      `</button>`).join("");
    box.hidden = false;
    box.querySelectorAll(".res").forEach((b) => {
      b.addEventListener("click", () => {
        const ci = Number(b.dataset.ch);
        hideResults();
        $("#search").value = "";
        if (ci !== S.ch) { S.ch = ci; document.querySelectorAll(".tab").forEach((t, ti) => t.classList.toggle("on", ti === ci)); renderChapter(ci, true); }
        selectItem(b.dataset.no, true);
      });
    });
  }
  function hideResults() { $("#searchResults").hidden = true; }

  window.addEventListener("DOMContentLoaded", init);
})();
