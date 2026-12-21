#!/usr/bin/env python3
# SWE-92 — PTY proof of the onboarding resume contract. Drives the real
# entrypoint inside a genuine pseudo-terminal (os.openpty + TIOCSWINSZ)
# against the stub API, with a fake `open` shim on PATH recording every
# browser launch.
#
# Proofs produced:
#   Enter at the channels step opens the console integrations for THIS
#     project (recorded URL carries onboarding=<project id>)
#   s skips — no browser, the flow still reaches done
#   GETUSER_NO_BROWSER=1 + Enter — nothing is ever opened
#   a pipeline without consent never opens a browser and never waits
#   a done flow in a linked folder lands on the daily view — no rescan
#   every resume replays the recorded intent: exactly one scan POST
#
# Usage: python3 scripts/pty-onboarding-proof.py [entry]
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

entry = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "dist/index.js")
root = os.getcwd()
results = []


def check(name, cond, extra=""):
    results.append((name, bool(cond)))
    (print if cond else sys.stderr.write)(
        f"{'pty-proof · ' if cond else 'pty-proof FAIL · '}{name} {extra}\n")


# ── stub API ──────────────────────────────────────────────────────────
control_file = tempfile.NamedTemporaryFile(
    mode="w", suffix=".json", prefix="gu-pty-onb-control-", delete=False)
stub = subprocess.Popen(
    ["node", os.path.join(root, "tests", "fixtures", "stub-api.mjs")],
    env=dict(os.environ, STUB_CONTROL=control_file.name),
    stdout=subprocess.PIPE, text=True)
line = stub.stdout.readline()
m = re.search(r"ready (\d+)", line or "")
if not m:
    print("pty-proof · stub API did not start", file=sys.stderr)
    sys.exit(64)
api = f"http://127.0.0.1:{m.group(1)}"


def set_control(cfg):
    control_file.seek(0)
    control_file.truncate()
    control_file.write(json.dumps(cfg))
    control_file.flush()


def seen():
    with urllib.request.urlopen(f"{api}/__seen") as r:
        return json.loads(r.read())


def streams():
    with urllib.request.urlopen(f"{api}/__streams") as r:
        return json.loads(r.read())


# ── fake `open` shim ──────────────────────────────────────────────────
shim_dir = tempfile.mkdtemp(prefix="gu-pty-open-")
open_log = os.path.join(shim_dir, "opened.txt")
with open(os.path.join(shim_dir, "open"), "w") as f:
    f.write(f'#!/bin/sh\necho "$@" >> "{open_log}"\n')
os.chmod(os.path.join(shim_dir, "open"), 0o755)


def opened_urls():
    try:
        return open(open_log).read().splitlines()
    except FileNotFoundError:
        return []


# ── isolated environment ──────────────────────────────────────────────
home = tempfile.mkdtemp(prefix="gu-pty-onb-home-")
os.makedirs(os.path.join(home, ".config", "getuser"), exist_ok=True)
with open(os.path.join(home, ".config", "getuser", "credentials.json"), "w") as f:
    f.write('{"access_token":"test"}')
project = tempfile.mkdtemp(prefix="gu-pty-onb-proj-")
with open(os.path.join(project, "getuser.yaml"), "w") as f:
    f.write("project: prj_smoke\n")

if entry.endswith(".ts"):
    command = [os.path.join(root, "node_modules", ".bin", "tsx"), entry]
else:
    command = ["node", entry]

base_env = dict(
    os.environ, HOME=home, GETUSER_API=api, TERM="xterm-256color",
    PATH=f"{shim_dir}:{os.environ['PATH']}")
base_env.pop("GETUSER_NO_BROWSER", None)
base_env.pop("GETUSER_ANSWERS", None)

FLOW = {
    "flow": {"step": "discovery_explained", "next": "channels_done",
             "done": False,
             "context": {"project_id": "prj_smoke", "org_id": "org_test"},
             "console_url": f"{api}/console", "flow_id": "flw_test",
             "org_id": "org_test"},
    "project_onboarding": {"state": "connected"},
    "stream": {"events": 3, "close_after": 3},
}


def pty_run(name, keys, extra_env=None, timeout=30.0):
    """Bare `getuser` inside a real pty (80 cols); feed keys, capture all."""
    master, slave = os.openpty()
    fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 24, 80, 0, 0))
    env = dict(base_env)
    if extra_env:
        env.update(extra_env)
    proc = subprocess.Popen(
        command, stdin=slave, stdout=slave, stderr=slave,
        env=env, cwd=project, close_fds=True)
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
    # strip ANSI for assertions
    clean = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\][^\x07]*\x07", "", text)
    return {"name": name, "rc": proc.returncode, "out": clean,
            "elapsed": time.time() - start}


def pipe_run(name, answers="", extra_env=None, timeout=20.0):
    """The same entry with stdin a pipe — the pipeline case."""
    env = dict(base_env, GETUSER_ANSWERS=answers)
    if extra_env:
        env.update(extra_env)
    proc = subprocess.run(
        command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT, env=env, cwd=project, timeout=timeout)
    clean = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\][^\x07]*\x07", "",
                   proc.stdout.decode("utf-8", "replace"))
    return {"name": name, "rc": proc.returncode, "out": clean}


def scan_posts(reqs):
    return [r for r in reqs
            if r["method"] == "POST" and r["url"].endswith("/discovery/scan")]


def advance_bodies(reqs):
    return [r["body"] for r in reqs
            if r["method"] == "POST" and r["url"].endswith("/onboarding/advance")]


# ── scenario 1: Enter opens the right project's integrations ──────────
set_control(FLOW)
seen()
r = pty_run("enter-opens", keys=[(4.0, "\r"), (12.0, "q")])
reqs = seen()
urls = opened_urls()
check("enter: console opened for this project",
      any("onboarding=prj_smoke" in u for u in urls), urls[:2])
check("enter: channels_done advanced as connected",
      any((b or {}).get("step") == "channels_done"
          and (b.get("context") or {}).get("channels") == "connected"
          for b in advance_bodies(reqs)))
check("enter: exactly one scan, keyed by the recorded intent",
      len(scan_posts(reqs)) == 1
      and "first_discovery" in (scan_posts(reqs)[0]["body"] or {}).get("intent", ""))
check("enter: live stream attached during first discovery",
      any(s["engine"] == "discover" for s in streams()))
check("enter: flow reached done and points at the inbox",
      any((b or {}).get("step") == "done" for b in advance_bodies(reqs))
      and "getuser inbox" in r["out"], r["out"][-400:])
check("enter: process exited on its own", r["rc"] == 0, f"rc={r['rc']}")

# ── scenario 2: s skips — no browser, flow still completes ───────────
if os.path.exists(open_log):
    os.remove(open_log)
set_control(FLOW)
seen()
r = pty_run("skip", keys=[(4.0, "s\r"), (12.0, "q")])
reqs = seen()
check("skip: no browser opened", not opened_urls(), opened_urls())
check("skip: channels_done advanced as skipped",
      any((b or {}).get("step") == "channels_done"
          and (b.get("context") or {}).get("channels") == "skipped"
          for b in advance_bodies(reqs)))
check("skip: exactly one scan", len(scan_posts(reqs)) == 1)
check("skip: flow reached done",
      any((b or {}).get("step") == "done" for b in advance_bodies(reqs))
      and r["rc"] == 0)

# ── scenario 3: GETUSER_NO_BROWSER keeps Enter silent ─────────────────
set_control(FLOW)
seen()
r = pty_run("no-browser", keys=[(4.0, "\r"), (12.0, "q")],
            extra_env={"GETUSER_NO_BROWSER": "1"})
reqs = seen()
check("no-browser: nothing opened despite Enter", not opened_urls())
check("no-browser: flow still reached done",
      any((b or {}).get("step") == "done" for b in advance_bodies(reqs))
      and r["rc"] == 0)

# ── scenario 4: a pipeline never opens, never waits ───────────────────
set_control(FLOW)
seen()
start = time.time()
r = pipe_run("pipe")
elapsed = time.time() - start
reqs = seen()
check("pipe: no browser opened", not opened_urls())
check("pipe: exited quickly without consent", elapsed < 15 and r["rc"] == 0,
      f"{elapsed:.1f}s rc={r['rc']}")
check("pipe: exactly one scan", len(scan_posts(reqs)) == 1)
check("pipe: channels skipped without an answer",
      any((b or {}).get("step") == "channels_done"
          and (b.get("context") or {}).get("channels") == "skipped"
          for b in advance_bodies(reqs)))

# ── scenario 5: a done flow lands on the daily view — no rescan ───────
set_control({"flow": {"step": "done", "done": True, "context": {},
                      "console_url": f"{api}/console",
                      "org_id": "org_test"}})
seen()
r = pipe_run("resume")
reqs = seen()
check("resume: no scan POSTed again", not scan_posts(reqs), reqs[:3])
check("resume: no onboarding advance", not advance_bodies(reqs))
check("resume: no browser opened", not opened_urls())
check("resume: daily view rendered",
      any(k in r["out"] for k in ("listening", "today", "inbox", "brief")),
      r["out"][-300:])

print()
failed = [n for n, ok in results if not ok]
if failed:
    print(f"pty-proof · {len(failed)} FAILED: {failed}", file=sys.stderr)
    sys.exit(1)
print(f"pty-proof · {len(results)} checks green")
stub.terminate()
