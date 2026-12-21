#!/usr/bin/env python3
# SWE-89 — replay malformed write-capable invocations through the real
# entrypoint in both pipe mode and a genuine PTY. A tiny HTTP server keeps
# a journal: rejection must happen before authentication, project
# resolution or any request.
# Usage: python3 scripts/pty-grammar-proof.py [entry]
import fcntl
import json
import os
import re
import select
import struct
import subprocess
import sys
import tempfile
import termios
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

entry = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "src/index.ts")
root = os.getcwd()
journal = []
journal_lock = threading.Lock()


class Handler(BaseHTTPRequestHandler):
    def _record(self):
        length = int(self.headers.get("content-length") or 0)
        body = self.rfile.read(length).decode("utf-8", "replace") if length else ""
        with journal_lock:
            journal.append(f"{self.command} {self.path} {body}")
        payload = json.dumps({}).encode()
        self.send_response(200)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = lambda self: self._record()

    def log_message(self, *_args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
api = f"http://127.0.0.1:{server.server_port}"

home_dir = tempfile.TemporaryDirectory(prefix="gu-pty-grammar-home-")
home = home_dir.name
os.makedirs(os.path.join(home, ".config", "getuser"), exist_ok=True)
with open(os.path.join(home, ".config", "getuser", "credentials.json"), "w") as f:
    f.write('{"access_token":"test"}')
project_dir = tempfile.TemporaryDirectory(prefix="gu-pty-grammar-proj-")
project = project_dir.name
with open(os.path.join(project, "getuser.yaml"), "w") as f:
    f.write("project: prj_smoke\n")

if entry.endswith(".ts"):
    command = [os.path.join(root, "node_modules", ".bin", "tsx"), entry]
else:
    command = [entry]

base_env = dict(os.environ, HOME=home, GETUSER_API=api,
                GETUSER_NO_BROWSER="1", TERM="xterm-256color")

CASES = [
    ["tasks", "--unknown", "foo", "done"],
    ["network", "--slots", "join", "--json"],
    ["placements", "--provider", "cancel", "--order", "o1", "--json"],
    ["inbox", "approve", "act_1", "--yes", "extra"],
    ["notifications", "--daily", "--hour", "25"],
    ["share", "--on", ","],
    ["learn", "reject", "--reason", "missing target"],
]

ERROR = re.compile(r'no "[^"]+" command|usage|unknown option|unexpected argument|requires|mutually exclusive|comma-separated|between', re.I)


def run_pipe(args):
    before = len(journal)
    result = subprocess.run(command + args, cwd=project, env=base_env,
                            capture_output=True, text=True, timeout=15)
    time.sleep(0.05)
    with journal_lock:
        requests = list(journal[before:])
    return {
        "status": result.returncode, "stdout": result.stdout,
        "stderr": result.stderr, "requests": requests,
    }


def run_pty(args):
    before = len(journal)
    master, slave = os.openpty()
    fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 24, 80, 0, 0))
    proc = subprocess.Popen(command + args, cwd=project, env=base_env,
                            stdin=slave, stdout=slave, stderr=slave,
                            close_fds=True)
    os.close(slave)
    output = b""
    deadline = time.time() + 15
    while time.time() < deadline:
        ready, _, _ = select.select([master], [], [], 0.1)
        if ready:
            try:
                chunk = os.read(master, 65536)
                if chunk:
                    output += chunk
            except OSError:
                break
        if proc.poll() is not None:
            while True:
                ready, _, _ = select.select([master], [], [], 0.05)
                if not ready:
                    break
                try:
                    chunk = os.read(master, 65536)
                    if not chunk:
                        break
                    output += chunk
                except OSError:
                    break
            break
    try:
        proc.wait(timeout=max(0, deadline - time.time()))
    except subprocess.TimeoutExpired:
        proc.kill()
    status = proc.wait()
    os.close(master)
    time.sleep(0.05)
    with journal_lock:
        requests = list(journal[before:])
    return {"status": status, "output": output.decode("utf-8", "replace"),
            "requests": requests}


proof = []
failures = []
for args in CASES:
    pipe = run_pipe(args)
    pty = run_pty(args)
    label = " ".join(args)
    for mode, result in (("pipe", pipe), ("pty", pty)):
        output = result["stderr"] if mode == "pipe" else result["output"]
        ok = (result["status"] == 2 and ERROR.search(output or "")
              and not result["requests"]
              and (mode != "pipe" or result["stdout"] == ""))
        proof.append({
            "args": label, "mode": mode, "status": result["status"],
            "zero_http": not result["requests"], "rejected": bool(ok),
        })
        if not ok:
            failures.append({"args": label, "mode": mode, "result": result})

server.shutdown()
server.server_close()
home_dir.cleanup()
project_dir.cleanup()
print(json.dumps({"entry": entry, "cases": proof}, indent=2))
if failures:
    print(json.dumps({"failures": failures}, indent=2), file=sys.stderr)
    sys.exit(1)
