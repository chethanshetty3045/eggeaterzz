# -*- coding: utf-8 -*-
import http.server
from socketserver import ThreadingTCPServer
import os
import json
import datetime
import random
import string
import urllib.parse

import catalog
import notify

PORT = 8080
DIRECTORY = "public"

class EggEaterzzzzHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Specifying directory is supported in Python 3.7+
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        # Expose admin fallbacks or standard api endpoints
        if self.path == "/api/orders" or self.path == "/orders.json":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            
            orders_path = os.path.join(os.path.dirname(__file__), "data", "orders.json")
            if os.path.exists(orders_path):
                with open(orders_path, "r", encoding="utf-8") as f:
                    self.wfile.write(f.read().encode("utf-8"))
            else:
                self.wfile.write(json.dumps({"orders": []}).encode("utf-8"))
        else:
            # Standard static assets
            super().do_GET()

    def do_POST(self):
        if self.path == "/api/orders":
            content_length = int(self.headers.get("Content-Length", 0))
            post_data = self.rfile.read(content_length).decode("utf-8")
            
            try:
                payload = json.loads(post_data)
            except Exception as e:
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": "Invalid JSON format."}).encode("utf-8"))
                return

            success, validated = catalog.validate_order_payload(payload)
            if not success:
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": validated}).encode("utf-8"))
                return

            # Generate unique ID: SF-YYYYMMDD-HHMMSS-xxxx
            now = datetime.datetime.now()
            date_str = now.strftime("%Y%m%d")
            time_str = now.strftime("%H%M%S")
            rand_str = "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
            order_id = f"SF-{date_str}-{time_str}-{rand_str}"
            
            validated["id"] = order_id
            validated["createdAt"] = now.isoformat() + "Z"

            # Load orders, append, and save
            orders_dir = os.path.join(os.path.dirname(__file__), "data")
            if not os.path.exists(orders_dir):
                os.makedirs(orders_dir, exist_ok=True)
            
            orders_file = os.path.join(orders_dir, "orders.json")
            orders_list = []
            if os.path.exists(orders_file):
                try:
                    with open(orders_file, "r", encoding="utf-8") as f:
                        data = json.load(f)
                        orders_list = data.get("orders", [])
                except Exception:
                    orders_list = []

            orders_list.append(validated)
            
            # Save
            try:
                with open(orders_file, "w", encoding="utf-8") as f:
                    json.dump({"orders": orders_list}, f, indent=4, ensure_ascii=False)
            except Exception as e:
                print(f"Error saving orders: {e}")

            # Sync public directory orders.json
            self.sync_public_orders(orders_list)

            # Fire notify
            notify.notify_order(validated)

            self.send_response(201)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(json.dumps(validated).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

    def sync_public_orders(self, orders):
        # Sync orders down to path
        public_dir = os.path.join(os.path.dirname(__file__), "public")
        if not os.path.exists(public_dir):
            os.makedirs(public_dir, exist_ok=True)
        public_file = os.path.join(public_dir, "orders.json")
        try:
            with open(public_file, "w", encoding="utf-8") as f:
                json.dump({"orders": orders}, f, indent=4, ensure_ascii=False)
        except Exception as e:
            print(f"Error syncing orders.json to public: {e}")

class ThreadingHTTPServer(ThreadingTCPServer):
    allow_reuse_address = True

if __name__ == "__main__":
    # Ensure public folder exists
    os.makedirs(DIRECTORY, exist_ok=True)
    server_address = ("127.0.0.1", PORT)
    print(f"Starting ThreadingHTTPServer on http://127.0.0.1:{PORT} serving '{DIRECTORY}'...")
    httpd = ThreadingHTTPServer(server_address, EggEaterzzzzHandler)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
