# -*- coding: utf-8 -*-
"""把教材目录（course_toc.json）、知识点内容（content.py）与课程图谱（kg.json）合并为 data.js。

用法：python build_data.py
输出：data.js  ——  window.COURSE = {...}
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from content import CHAPTER_INTRO, SECTION_LEAD, CONTENT  # noqa: E402

PROJ = os.path.join(HERE, "..")
TOC = os.path.join(PROJ, "data", "course_toc.json")
KG = os.path.join(PROJ, "data", "kg.json")

LEARNED = 8


def clean(s: str) -> str:
    return s.replace("  ", " ").strip()


def main():
    toc = json.load(open(TOC, encoding="utf-8"))
    kg = json.load(open(KG, encoding="utf-8"))["nodes"]

    # 图谱知识点：按节号 / 小节号归档
    by_sec, by_sub = {}, {}
    for n in kg:
        sec = n["section"]
        if "-" in sec:  # 如 "2.1-2.5"，挂到 2.1
            sec = sec.split("-")[0]
        parts = sec.split(".")
        if len(parts) >= 3:
            by_sub.setdefault(sec, []).append(n["name"])
        else:
            by_sec.setdefault(sec, []).append(n["name"])

    chapters = []
    total_sections = total_items = 0
    for idx, ch in enumerate(toc["chapters"], 1):
        raw = clean(ch["title"])
        num, _, name = raw.partition(" ")
        sections = []
        for s in ch["sections"]:
            st = clean(s["title"])
            if st in ("习题", "参考文献"):
                continue
            sec_no, _, sec_name = st.partition(" ")
            subs = [clean(x) for x in s["subs"]]
            items = []
            if subs:
                for sub in subs:
                    sub_no, _, sub_name = sub.partition(" ")
                    items.append({
                        "no": sub_no,
                        "title": sub_name,
                        "content": CONTENT[sub_no],
                        "concepts": by_sub.get(sub_no, []),
                        "leaf": False,
                    })
            else:
                items.append({
                    "no": sec_no,
                    "title": sec_name,
                    "content": CONTENT[sec_no],
                    "concepts": by_sub.get(sec_no, []),
                    "leaf": True,
                })
            sections.append({
                "no": sec_no,
                "title": sec_name,
                "lead": SECTION_LEAD[sec_no],
                "concepts": by_sec.get(sec_no, []),
                "hasSubs": bool(subs),
                "items": items,
            })
            total_items += len(items)
        total_sections += len(sections)
        chapters.append({
            "no": idx,
            "title": name,
            "learned": idx <= LEARNED,
            "intro": CHAPTER_INTRO[idx],
            "sections": sections,
        })

    data = {
        "meta": {
            "course": "《人工智能》",
            "book": "人工智能概论（刘鹏 主编，清华大学出版社，2021）",
            "learnedChapters": LEARNED,
            "chapters": len(chapters),
            "sections": total_sections,
            "items": total_items,
        },
        "chapters": chapters,
    }
    out = os.path.join(HERE, "data.js")
    with open(out, "w", encoding="utf-8") as f:
        f.write("/* 由 build_data.py 生成：教材目录 + 知识点内容 + 课程图谱关联 */\n")
        f.write("window.COURSE = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    print("chapters", len(chapters), "sections", total_sections, "items", total_items, "->", out)


if __name__ == "__main__":
    main()
