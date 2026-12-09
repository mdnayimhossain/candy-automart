#!/usr/bin/env python3
"""
Candy AutoMart — Full-Stack Backend & Static Frontend Server
Powered by Python standard library (ThreadingHTTPServer + SQLite).
"""
import json
import mimetypes
import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from backend import db  # noqa: E402

PORT = int(os.environ.get("PORT", 8123))


class CandyRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", 0))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            return self._send_json({"ok": True, "service": "Candy AutoMart Backend (SQLite)"})

        if path == "/api/config":
            return self._send_json({"ok": True, "settings": db.get_store_settings()})

        if path == "/api/catalog":
            catalog = db.get_all_products()
            return self._send_json({"ok": True, **catalog})

        if path == "/api/orders":
            qs = parse_qs(parsed.query)
            q = qs.get("query", [""])[0]
            orders = db.list_orders(q)
            return self._send_json({"ok": True, "orders": orders})

        if path == "/api/inquiries":
            return self._send_json({"ok": True, "inquiries": db.list_inquiries()})

        if path == "/api/stats":
            return self._send_json({"ok": True, "stats": db.get_dashboard_stats()})

        if path.startswith("/api/"):
            return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

        # Serve static frontend files
        if path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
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
            try:
                product = db.create_product(data)
                return self._send_json({"ok": True, "product": product}, 201)
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 500)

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
        parsed = urlparse(self.path)
        if parsed.path == "/api/config":
            try:
                data = self._read_json_body()
                settings = db.update_store_settings(data)
                return self._send_json({"ok": True, "settings": settings})
            except Exception as e:
                return self._send_json({"ok": False, "error": str(e)}, 400)
        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/orders/"):
            order_id = parsed.path.split("/api/orders/")[-1].strip("/")
            try:
                data = self._read_json_body()
                status = data.get("status", "").strip()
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
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/products/"):
            prod_id = parsed.path.split("/api/products/")[-1].strip("/")
            ok = db.delete_product(prod_id)
            if not ok:
                return self._send_json({"ok": False, "error": "Product not found"}, 404)
            return self._send_json({"ok": True})
        return self._send_json({"ok": False, "error": "Endpoint not found"}, 404)

    def guess_type(self, path):
        if path.endswith(".svg"):
            return "image/svg+xml"
        return mimetypes.guess_type(path)[0] or "application/octet-stream"


def main():
    db.init_db()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), CandyRequestHandler)
    print(f"Candy AutoMart Full-Stack Server running at http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
