"""本地 Web 服务：仅依赖 Python 标准库，离线可用。

启动：python run_web.py [端口]
浏览器打开 http://127.0.0.1:8765
"""
from __future__ import annotations

import json
import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

from app import service
from app.kb import KnowledgeGraph

ROOT = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(ROOT, "web")
KG = KnowledgeGraph.load()
KG_LOCK = threading.Lock()

MIME = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8", ".woff2": "font/woff2",
        ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json; charset=utf-8"}


def layout() -> dict:
    """按先修链深度做分层布局，返回每个知识点的画布坐标。"""
    st = KG.stats()
    depth = st["depth"]
    layers: dict = {}
    for cid in KG.nodes:
        layers.setdefault(depth[cid], []).append(cid)
    W, H = 1120, 650
    pos = {}
    for d, layer in layers.items():
        layer.sort(key=lambda c: (KG.nodes[c].chapter, KG.nodes[c].section))
        n = len(layer)
        for i, cid in enumerate(layer):
            x = 78 + d * 152
            y = 64 + (H - 128) * (i + 0.5) / n
            pos[cid] = (round(x, 1), round(y, 1))
    return {"width": W, "height": H, "pos": pos}


def graph_payload() -> dict:
    lay = layout()
    nodes = []
    for c in KG.nodes.values():
        x, y = lay["pos"][c.id]
        nodes.append({"id": c.id, "name": c.name, "chapter": c.chapter, "section": c.section,
                      "hours": c.hours, "difficulty": c.difficulty, "prereqs": c.prereqs,
                      "summary": c.summary, "x": x, "y": y})
    return {"nodes": nodes, "width": lay["width"], "height": lay["height"],
            "stats": {"nodes": len(KG.nodes), "edges": KG.stats()["edges"],
                      "chapters": KG.stats()["chapters"], "max_depth": KG.stats()["max_depth"]},
            "meta": KG.meta}


class Handler(BaseHTTPRequestHandler):
    server_version = "ZhiJing/1.0"

    def _send(self, code: int, body: bytes, ctype: str):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _json(self, obj, code=200):
        self._send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    def log_message(self, fmt, *args):  # 安静模式，避免刷屏
        pass

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/graph":
            self._json(graph_payload())
            return
        if path == "/api/health":
            self._json({"ok": True})
            return
        if path == "/" or path == "/index.html":
            path = "/index.html"
        fp = os.path.normpath(os.path.join(WEB, path.lstrip("/")))
        if not fp.startswith(WEB) or not os.path.isfile(fp):
            self._send(404, b"not found", "text/plain; charset=utf-8")
            return
        ext = os.path.splitext(fp)[1].lower()
        with open(fp, "rb") as f:
            self._send(200, f.read(), MIME.get(ext, "application/octet-stream"))

    def do_POST(self):
        path = urlparse(self.path).path
        if path not in ("/api/plan", "/api/compare"):
            self._send(404, b"not found", "text/plain")
            return
        length = int(self.headers.get("Content-Length", "0"))
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        except Exception:
            self._json({"error": "请求体不是合法 JSON"}, 400)
            return
        target = body.get("target")
        mastered = body.get("mastered", []) or []
        budget = body.get("budget")
        daily = body.get("daily")
        try:
            with KG_LOCK:
                kg = KG
                if body.get("inject_cycle"):
                    kg = _cycle_graph()
                if target is None or target == "" or target == []:
                    self._json({"error": "缺少 target"}, 400)
                    return
                plan = service.plan(kg, target, mastered, budget, algorithm="astar", daily=daily)
                cmp = service.compare(kg, target, mastered, budget)
            self._json({"plan": plan, "compare": cmp})
        except Exception as exc:  # 把异常转成可读信息，界面不白屏
            self._json({"error": f"{type(exc).__name__}: {exc}"}, 500)


def _cycle_graph() -> KnowledgeGraph:
    """异常演练：在副本中注入 bp↔cnn 的先修环。"""
    from app.kb import Concept
    concepts = []
    for c in KG.nodes.values():
        prereqs = list(c.prereqs)
        if c.id == "bp":
            prereqs.append("cnn")
        concepts.append(Concept(c.id, c.name, c.chapter, c.section, c.hours, c.difficulty, prereqs, c.summary))
    return KnowledgeGraph(concepts, lam_jump=KG.lam_jump, lam_switch=KG.lam_switch, meta=KG.meta, strict=False)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"智径已启动：http://127.0.0.1:{port}")
    print("按 Ctrl+C 停止")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止")


if __name__ == "__main__":
    main()
