# -*- coding: utf-8 -*-
"""导出打印版思维导图为 PNG（每章一页 A4），输出到 ../mindmaps/ 目录。

用法：python export_print.py
依赖：playwright（Chrome）、pymupdf
"""
import json
import os
import tempfile

import pymupdf
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, "..")
OUT = os.path.join(PROJ, "mindmaps")
TOC = os.path.join(PROJ, "data", "course_toc.json")


def main():
    toc = json.load(open(TOC, encoding="utf-8"))
    names = []
    for ch in toc["chapters"]:
        raw = ch["title"].replace("  ", " ").strip()
        names.append(raw.split(" ", 1)[1])
    assert len(names) == 10, names

    url = "file:///" + os.path.join(HERE, "print.html").replace("\\", "/")
    tmp_pdf = os.path.join(tempfile.gettempdir(), "mindmap_print.pdf")
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", headless=True)
        pg = b.new_page()
        pg.goto(url, wait_until="load")
        pg.wait_for_function("window.__PRINT_READY__ === true")
        pg.wait_for_timeout(400)
        pg.pdf(path=tmp_pdf, format="A4", print_background=True, prefer_css_page_size=True)
        b.close()

    doc = pymupdf.open(tmp_pdf)
    print("pages:", len(doc))
    os.makedirs(OUT, exist_ok=True)
    for i, page in enumerate(doc):
        name = names[i] if i < len(names) else f"第{i + 1}章"
        fp = os.path.join(OUT, f"思维导图_第{i + 1:02d}章_{name}.png")
        page.get_pixmap(dpi=200).save(fp)
        print(os.path.basename(fp), page.rect)
    doc.close()


if __name__ == "__main__":
    main()
