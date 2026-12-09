import json
import mimetypes
import os
import sys
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend import db

_DB_INITIALIZED = False


def _ensure_db():
    global _DB_INITIALIZED
    if not _DB_INITIALIZED or not os.path.exists(db.DB_PATH):
        db.init_db()
        _DB_INITIALIZED = True


class handler(BaseHTTPRequestHandler):
    def _send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _serve_static(self, req_path):
        clean_path = req_path.lstrip("/") or "index.html"
        candidates = [
            os.path.join(ROOT_DIR, clean_path),
            os.path.join(ROOT_DIR, "public", clean_path),
            os.path.join(ROOT_DIR, "frontend", clean_path),
        ]
        target_file = None
        for candidate in candidates:
            real_path = os.path.realpath(candidate)
            if real_path.startswith(os.path.realpath(ROOT_DIR)) and os.path.isfile(real_path):
                target_file = real_path
                break

        if not target_file:
            for fallback in ("index.html", os.path.join("public", "index.html"), os.path.join("frontend", "index.html")):
                fb_path = os.path.join(ROOT_DIR, fallback)
                if os.path.isfile(fb_path):
                    target_file = fb_path
                    break

        if not target_file:
            return self._send_json({"ok": False, "error": "index.html not found"}, 404)

        mime_type, _ = mimetypes.guess_type(target_file)
        if not mime_type:
            mime_type = "application/octet-stream"
        if mime_type.startswith("text/") or mime_type in ("application/javascript", "application/json"):
            mime_type += "; charset=utf-8"

        with open(target_file, "rb") as f:
            content = f.read()

        self.send_response(200)
        self.send_header("Content-Type", mime_type)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", 0))
        if length <= 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if not path.startswith("/api/"):
            return self._serve_static(path)

        _ensure_db()

        if path == "/api/health":
            return self._send_json({"ok": True, "service": "Candy AutoMart Backend (Vercel + SQLite)"})
        if path == "/api/config":
            return self._send_json({"ok": True, "settings": db.get_store_settings()})
        if path == "/api/catalog":
            return self._send_json({"ok": True, **db.get_all_products()})
        if path == "/api/orders":
            q = parse_qs(parsed.query).get("query", [""])[0]
            return self._send_json({"ok": True, "orders": db.list_orders(q)})
        if path == "/api/inquiries":
            return self._send_json({"ok": True, "inquiries": db.list_inquiries()})
        if path == "/api/stats":
            return self._send_json({"ok": True, "stats": db.get_dashboard_stats()})
        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

    def do_POST(self):
        _ensure_db()
        path = urlparse(self.path).path
        try:
            data = self._read_json_body()
        except Exception:
            return self._send_json({"ok": False, "error": "Invalid JSON body"}, 400)

        if path == "/api/orders":
            try:
                order = db.create_order(data)
                return self._send_json({"ok": True, "order": order}, 201)
            except ValueError as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
            except Exception as e:
                return self._send_json({"ok": False, "error": f"Failed to create order: {e}"}, 500)

        if path == "/api/products":
            if not data.get("name") or not data.get("price"):
                return self._send_json({"ok": False, "error": "Product name and price are required"}, 400)
            product = db.create_product(data)
            return self._send_json({"ok": True, "product": product}, 201)

        if path == "/api/inquiries":
            if not data.get("customerName") or not data.get("customerPhone") or not data.get("message"):
                return self._send_json({"ok": False, "error": "Name, phone, and message are required"}, 400)
            inquiry = db.create_inquiry(data)
            return self._send_json({"ok": True, "inquiry": inquiry}, 201)

        if path == "/api/auth/register":
            try:
                user = db.register_user(data)
                return self._send_json({"ok": True, "user": user}, 201)
            except ValueError as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)

        if path == "/api/auth/login":
            try:
                user = db.login_user(data)
                return self._send_json({"ok": True, "user": user}, 200)
            except ValueError as e:
                return self._send_json({"ok": False, "error": str(e)}, 401)

        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

    def do_PUT(self):
        _ensure_db()
        if urlparse(self.path).path == "/api/config":
            try:
                data = self._read_json_body()
                return self._send_json({"ok": True, "settings": db.update_store_settings(data)})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

    def do_PATCH(self):
        _ensure_db()
        path = urlparse(self.path).path
        if path.startswith("/api/orders/"):
            order_id = path.split("/api/orders/")[-1].strip("/")
            try:
                data = self._read_json_body()
                status = (data.get("status") or "").strip()
                if not status:
                    return self._send_json({"ok": False, "error": "Status is required"}, 400)
                updated = db.update_order_status(order_id, status)
                if not updated:
                    return self._send_json({"ok": False, "error": "Order not found"}, 404)
                return self._send_json({"ok": True, "order": updated})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

    def do_DELETE(self):
        _ensure_db()
        path = urlparse(self.path).path
        if path.startswith("/api/products/"):
            prod_id = path.split("/api/products/")[-1].strip("/")
            if not db.delete_product(prod_id):
                return self._send_json({"ok": False, "error": "Product not found"}, 404)
            return self._send_json({"ok": True})
        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)
