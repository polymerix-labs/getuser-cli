#!/usr/bin/env python3
# Shared PTY recette machinery — drive the real CLI entrypoint inside a
# genuine pseudo-terminal (os.openpty + TIOCSWINSZ) against the stub API,
# with a fake `open` shim on PATH recording every browser launch.
# Used by pty-onboarding-proof.py (SWE-92) and pty-identity-proof.py
# (SWE-71). Never use the developer's real HOME or credentials.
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
import time
import urllib.request

ANSI = re.compile(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\][^\x07]*\x07")
CREDS = os.path.join(".config", "getuser", "credentials.json")


def scan_posts(reqs):
    return [r for r in reqs
            if r["method"] == "POST" and r["url"].endswith("/discovery/scan")]


def advance_bodies(reqs):
    return [r["body"] for r in reqs
            if r["method"] == "POST" and r["url"].endswith("/onboarding/advance")]


def resolve_posts(reqs):
    return [r for r in reqs
            if r["method"] == "POST" and r["url"].endswith("/projects/resolve")]


def writes_token(home):
    creds = os.path.join(home, CREDS)
    os.makedirs(os.path.dirname(creds), exist_ok=True)
    with open(creds, "w") as f:
        f.write('{"access_token":"test"}')


class Proof:
    """Boots the stub API + browser shim + an isolated HOME, then runs the
    real entrypoint in a pty or a pipe and collects pass/fail checks."""

    def __init__(self, entry, label="pty-proof"):
        self.label = label
        self.results = []
        root = os.getcwd()
        entry = os.path.abspath(entry)
        if entry.endswith(".ts"):
            self.command = [os.path.join(root, "node_modules", ".bin", "tsx"), entry]
        else:
            self.command = ["node", entry]

        self.control_file = tempfile.NamedTemporaryFile(
            mode="w", suffix=".json", prefix="gu-pty-control-", delete=False)
        self.stub = subprocess.Popen(
            ["node", os.path.join(root, "tests", "fixtures", "stub-api.mjs")],
            env=dict(os.environ, STUB_CONTROL=self.control_file.name),
            stdout=subprocess.PIPE, text=True)
        m = re.search(r"ready (\d+)", self.stub.stdout.readline() or "")
        if not m:
            print(f"{label} · stub API did not start", file=sys.stderr)
            sys.exit(64)
        self.api = f"http://127.0.0.1:{m.group(1)}"

        shim_dir = tempfile.mkdtemp(prefix="gu-pty-open-")
        self.open_log = os.path.join(shim_dir, "opened.txt")
        with open(os.path.join(shim_dir, "open"), "w") as f:
            f.write(f'#!/bin/sh\necho "$@" >> "{self.open_log}"\n')
        os.chmod(os.path.join(shim_dir, "open"), 0o755)

        self.home = tempfile.mkdtemp(prefix="gu-pty-home-")
        writes_token(self.home)
        self.base_env = dict(
            os.environ, HOME=self.home, GETUSER_API=self.api,
            TERM="xterm-256color",
            PATH=f"{shim_dir}:{os.environ['PATH']}")
        for k in ("GETUSER_NO_BROWSER", "GETUSER_ANSWERS"):
            self.base_env.pop(k, None)

    def check(self, name, cond, extra=""):
        self.results.append((name, bool(cond)))
        (print if cond else sys.stderr.write)(
            f"{self.label}{' · ' if cond else ' FAIL · '}{name} {extra}\n")

    def set_control(self, cfg):
        self.control_file.seek(0)
        self.control_file.truncate()
        self.control_file.write(json.dumps(cfg))
        self.control_file.flush()

    def seen(self):
        with urllib.request.urlopen(f"{self.api}/__seen") as r:
            return json.loads(r.read())

    def streams(self):
        with urllib.request.urlopen(f"{self.api}/__streams") as r:
            return json.loads(r.read())

    def opened_urls(self):
        try:
            return open(self.open_log).read().splitlines()
        except FileNotFoundError:
            return []

    def reset_open_log(self):
        if os.path.exists(self.open_log):
            os.remove(self.open_log)

    def pty_run(self, name, keys, cwd, argv=None, extra_env=None, timeout=30.0):
        """`getuser [argv]` inside a real pty (80 cols); feed keys, capture all."""
        master, slave = os.openpty()
        fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 24, 80, 0, 0))
        env = dict(self.base_env)
        if extra_env:
            env.update(extra_env)
        proc = subprocess.Popen(
            self.command + (argv or []), stdin=slave, stdout=slave,
            stderr=slave, env=env, cwd=cwd, close_fds=True)
        os.close(slave)
        out = b""
        start = time.time()
        sent = set()
        rc = None
        while time.time() - start < timeout:
            ready, _, _ = select.select([master], [], [], 0.1)
            if ready:
                try:
                    chunk = os.read(master, 65536)
                    if not chunk:
                        break
                    out += chunk
                except OSError:
                    break
            now = time.time() - start
            for delay, key in keys:
                if now >= delay and delay not in sent:
                    sent.add(delay)
                    try:
                        os.write(master, key.encode())
                    except OSError:
                        pass
            rc = proc.poll()
            if rc is not None and not any(now < d for d, _ in keys):
                break
        if proc.poll() is None:
            proc.kill()
            proc.wait()
        os.close(master)
        text = out.decode("utf-8", "replace")
        return {"name": name, "rc": proc.returncode, "out": ANSI.sub("", text),
                "elapsed": time.time() - start}

    def pipe_run(self, name, answers="", cwd=None, argv=None,
                 extra_env=None, timeout=20.0):
        """The same entry with stdin a pipe — the pipeline case."""
        env = dict(self.base_env, GETUSER_ANSWERS=answers)
        if extra_env:
            env.update(extra_env)
        proc = subprocess.run(
            self.command + (argv or []), stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
            env=env, cwd=cwd, timeout=timeout)
        return {"name": name, "rc": proc.returncode,
                "out": ANSI.sub("", proc.stdout.decode("utf-8", "replace"))}

    def finish(self):
        print()
        failed = [n for n, ok in self.results if not ok]
        self.stub.terminate()
        if failed:
            print(f"{self.label} · {len(failed)} FAILED: {failed}", file=sys.stderr)
            sys.exit(1)
        print(f"{self.label} · {len(self.results)} checks green")
