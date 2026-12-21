#!/usr/bin/env python3
"""Run auth tests (or a dev server) against disposable real Redis via an Upstash REST bridge.

Test-only dependency: pip install redislite
Example: python scripts/test-auth-redis.py -- node --import tsx --test src/lib/account-flow.test.ts
Browser testing: python scripts/test-auth-redis.py --port 8079 -- npm run dev
Never use this bridge in a deployment. It binds only to loopback and uses a random token.
"""
import argparse
import base64
import json
import os
import secrets
import subprocess
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=0)
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    import redislite

    with tempfile.TemporaryDirectory(prefix="alpha-auth-redis-") as directory:
        database = redislite.Redis(os.path.join(directory, "test.rdb"))
        token = secrets.token_hex(32)

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *_):
                pass

            def do_POST(self):
                if self.headers.get("Authorization") != "Bearer " + token:
                    self.send_error(401)
                    return
                data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                use_base64 = self.headers.get("Upstash-Encoding") == "base64"

                def encode(value):
                    if isinstance(value, bytes):
                        return base64.b64encode(value).decode() if use_base64 else value.decode()
                    if isinstance(value, list):
                        return [encode(item) for item in value]
                    return value

                def execute(command):
                    try:
                        return {"result": encode(database.execute_command(*command))}
                    except Exception as error:
                        return {"error": str(error)}

                result = [execute(command) for command in data] if self.path == "/pipeline" else execute(data)
                payload = json.dumps(result).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)

        server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        env = dict(os.environ, AUTH_REDIS_INTEGRATION="1", UPSTASH_REDIS_REST_URL=f"http://127.0.0.1:{server.server_port}", UPSTASH_REDIS_REST_TOKEN=token)
        command = args.command
        if command and command[0] == "--":
            command = command[1:]
        if not command:
            command = ["node", "--import", "tsx", "--test", "src/lib/account-flow.test.ts"]
        try:
            result = subprocess.run(command, env=env)
        finally:
            server.shutdown()
            database.shutdown()
        raise SystemExit(result.returncode)


if __name__ == "__main__":
    main()
