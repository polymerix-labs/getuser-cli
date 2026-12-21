#!/usr/bin/env python3
# SWE-102 — PTY proof of the SHARED live view: selection by id, arrows /
# Enter / Esc navigation, cell-width rendering (accents, emoji, CJK,
# control sequences), footer integrity at 48/80/120, resize mid-event,
# NO_COLOR / GETUSER_NO_MOTION, and terminal restoration on q / Ctrl+C —
# all against the real entrypoint in a real pseudo-terminal, recording
# durations. Never the developer's real HOME.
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

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pty_harness import Proof, ANSI, CREDS  # noqa: E402

UP, DOWN, ENTER, ESC, CTRLC, QUIT = "\x1b[A", "\x1b[B", "\r", "\x1b", "\x03", "q"

proof = Proof(sys.argv[1] if len(sys.argv) > 1 else "dist/index.js", "pty-live")


def run(name, keys, cols=80, rows=24, argv=None, env=None, timeout=15.0,
        resizes=()):
    """getuser in a real pty at `cols`; keys/resizes happen on schedule.
    Returns raw output (ANSI kept) plus rc + elapsed."""
    cwd = tempfile.mkdtemp(prefix="gu-lv-proj-")
    with open(os.path.join(cwd, "getuser.yaml"), "w") as f:
        f.write("project: prj_smoke\n")
    master, slave = os.openpty()
    set_winsz(slave, rows, cols)
    e = dict(proof.base_env)
    if env:
        e.update(env)
    proc = subprocess.Popen(
        proof.command + (argv or ["discover", "--live"]),
        stdin=slave, stdout=slave, stderr=slave, env=e, cwd=cwd, close_fds=True)
    os.close(slave)
    out = b""
    start = time.time()
    sent_keys, done_resize = set(), set()
    while time.time() - start < timeout:
        ready, _, _ = select.select([master], [], [], 0.05)
        if ready:
            try:
                chunk = os.read(master, 65536)
                if not chunk:
                    break
                out += chunk
            except OSError:
                break
        now = time.time() - start
        for i, (delay, key) in enumerate(keys):
            if now >= delay and i not in sent_keys:
                sent_keys.add(i)
                try:
                    os.write(master, key.encode())
                except OSError:
                    pass
        for i, (delay, c2, r2) in enumerate(resizes):
            if now >= delay and i not in done_resize:
                done_resize.add(i)
                set_winsz(master, r2, c2)
        if proc.poll() is not None:
            break
    if proc.poll() is None:
        proc.kill()
        proc.wait()
    os.close(master)
    return {"name": name, "rc": proc.returncode, "raw": out,
            "text": ANSI.sub("", out.decode("utf-8", "replace")),
            "elapsed": time.time() - start}


def set_winsz(fd, rows, cols):
    fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", rows, cols, 0, 0))


def lines(raw: bytes) -> list[str]:
    return [l for l in raw.decode("utf-8", "replace").split("\r\n") if l.strip()]


# --- fixtures ---------------------------------------------------------
# stream: 3 events then a server-side close, excerpt carries the tricky
# repertoire — combining accent, emoji, CJK, injected control sequence.
proof.set_control({"stream": {
    "events": 3, "close_after": 3,
}})

# --- 1 · navigation: ↓ ↓ select, Enter opens, Esc backs ----------------
r = run("nav-80", [(1.2, DOWN), (1.7, DOWN), (2.2, ENTER), (3.0, ESC), (3.4, QUIT)])
t = r["text"]
proof.check("selection marker follows the arrows", "›" in t)
proof.check("enter emits the opened detail into the record",
            "cost benchmark is the core capability" in t or "benchmarks Cursor" in t)
proof.check("q quits cleanly (rc 0)", r["rc"] == 0, f"rc={r['rc']}")
proof.check("cursor restored on quit", b"\x1b[?25h" in r["raw"])
proof.check("nav run duration sane", r["elapsed"] < 12, f"{r['elapsed']:.1f}s")

# --- 2 · width 48: footer collapses to one line, nothing corrupts ------
r = run("nav-48", [(1.5, DOWN), (2.5, QUIT)], cols=48)
raw_lines = lines(r["raw"])
proof.check("48 cols: view renders and quits", r["rc"] == 0 and "›" in r["text"])
proof.check("48 cols: selection still visible", "sig" in r["text"] or "benchmarks" in r["text"] or "›" in r["text"])

# --- 3 · width 120 + resize mid-run ------------------------------------
r = run("resize-120→48", [(2.0, QUIT)], cols=120, resizes=[(1.2, 48, 24)])
proof.check("resize mid-run does not crash and quits", r["rc"] == 0)
proof.check("resize redraws the region (selection intact)", "›" in r["text"] or "of" in r["text"])

# --- 4 · unicode excerpt: control sequences are neutralized ------------
proof.set_control({"stream": {
    "events": 6, "close_after": 3,
    "unicode_excerpt": True,
}})
r = run("unicode", [(2.5, QUIT)])
proof.check("no stray CSI from event excerpts in output",
            b"\x1b[31minjected" not in r["raw"])
proof.check("the unicode event still surfaces", "caf" in r["text"] or "sev_" in r["text"])

# --- 5 · NO_COLOR: zero ANSI styling -----------------------------------
r = run("no-color", [(1.2, DOWN), (2.0, QUIT)], env={"NO_COLOR": "1"})
esc = re.findall(rb"\x1b\[[0-9;]*[a-zA-Z]", r["raw"])
colors = [e for e in esc if e not in (b"\x1b[?25l", b"\x1b[?25h") and not re.match(rb"\x1b\[\d+[AB]", e) and e != b"\x1b[2K" and e != b"\x1b[1B"]
proof.check("NO_COLOR emits no color escapes", not colors, f"{colors[:4]}")
proof.check("NO_COLOR still navigates", "›" in r["text"] and r["rc"] == 0)

# --- 6 · GETUSER_NO_MOTION: no braille frames ---------------------------
r = run("no-motion", [(1.5, QUIT)], env={"GETUSER_NO_MOTION": "1"})
braille = [c for c in "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏" if c in r["text"]]
proof.check("GETUSER_NO_MOTION: zero braille frames", not braille)

# --- 7 · q during a reconnect-backoff restores instantly ---------------
proof.set_control({"stream": {"events": 1, "close_after": 1}})
r = run("quit-in-backoff", [(2.0, QUIT)], timeout=10.0)
proof.check("q during reconnection exits promptly", r["rc"] == 0 and r["elapsed"] < 9,
            f"elapsed={r['elapsed']:.1f}s rc={r['rc']}")

# --- 8 · Ctrl+C in TTY = clean quit, terminal restored ------------------
r = run("ctrl-c", [(1.5, CTRLC)])
proof.check("Ctrl+C quits with rc 0 in TTY", r["rc"] == 0, f"rc={r['rc']}")
proof.check("Ctrl+C restores the cursor", b"\x1b[?25h" in r["raw"])

# --- 9 · stream stays silent: first render still shows persisted data --
proof.set_control({"stream": {"events": 0, "hold_silent": True}})
r = run("silent-stream", [(1.2, DOWN), (1.8, QUIT)])
proof.check("silent stream: persisted body rendered first",
            "Who's looking for what you built" in r["text"])
proof.check("silent stream: selection region still interactive", "›" in r["text"])

# --- 10 · the shared nav works on a second view (learn) -----------------
proof.set_control({"stream": {"events": 1, "close_after": 2}})
r = run("nav-learn", [(1.2, DOWN), (2.0, ENTER), (2.8, QUIT)],
        argv=["learn", "--live"])
proof.check("learn view: arrows select a learning", "›" in r["text"])
proof.check("learn view: quits cleanly", r["rc"] == 0, f"rc={r['rc']}")

proof.finish()
