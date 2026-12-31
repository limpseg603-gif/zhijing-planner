/* 打印版渲染：把 data.js 十章内容排成 A4 每章一页 */
(function () {
  const C = window.COURSE;
  const root = document.getElementById("root");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let html = "";
  C.chapters.forEach((ch) => {
    const items = ch.sections.reduce((n, s) => n + s.items.length, 0);
    html += `<section class="pg">
      <header class="ph">
        <div>
          <span class="ph-no">第 ${ch.no} 章　CHAPTER ${String(ch.no).padStart(2, "0")}</span>
          <h1>${esc(ch.title)}</h1>
          <p class="ph-intro">${esc(ch.intro)}</p>
        </div>
        <div class="ph-r">
          <span class="ph-tag ${ch.learned ? "" : "extra"}">${ch.learned ? "已学 · 重点" : "未学 · 拓展"}</span>
          <span class="ph-meta">${ch.sections.length} 节 · ${items} 条知识点</span>
        </div>
      </header>
      <div class="pbody">`;
    ch.sections.forEach((sec) => {
      html += `<div class="psec">
        <div class="psec-head"><span class="pno">${esc(sec.no)}</span><span class="pt">${esc(sec.title)}</span><span class="plead">${esc(sec.lead)}</span></div>
        <div class="pitems">`;
      sec.items.forEach((it) => {
        html += `<div class="pitem ${it.leaf ? "leaf" : ""}">
          <div class="pit"><span class="pino">${esc(it.no)}</span><span class="piname">${esc(it.title)}</span></div>
          <div class="pic">${esc(it.content)}</div>
        </div>`;
      });
      html += `</div></div>`;
    });
    html += `</div>
      <footer class="pf"><span>《人工智能》课程思维导图 · 第 ${ch.no} 章 / 共 ${C.chapters.length} 章</span><span>思维导图与知识点提要由本人依据教材及课堂内容整理总结</span></footer>
    </section>`;
  });
  root.innerHTML = html;
  document.querySelectorAll(".pg").forEach((el) => {
    if (el.scrollHeight > el.clientHeight) el.classList.add("tight");
  });
  window.__PRINT_READY__ = true;
})();
