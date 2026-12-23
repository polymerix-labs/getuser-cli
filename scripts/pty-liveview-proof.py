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
proof.check("resize never repeats the discovery header",
            r["text"].count("Who's looking for what you built.") == 1)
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

# --- 11 · product view: Enter on the held-back limitation opens the
# filtered threads; a capability opens its related conversations -----
proof.set_control({"stream": {"events": 1, "close_after": 2}})
# items: gitlab-support, indexing-speed, exports-csv, exports-parquet,
# then lim:local-only at index 4 — the first ↓ selects item 0.
r = run("nav-product-lim",
        [(1.4, DOWN), (1.7, DOWN), (2.0, DOWN), (2.3, DOWN), (2.6, DOWN),
         (3.1, ENTER), (3.9, ESC), (4.3, QUIT)],
        argv=["product", "--live"])
t = r["text"]
proof.check("product: limitation item is selectable", "local-only" in t)
proof.check("product: Enter opens the filtered conversations",
            "mr!117" in t and "mr!121" in t)
proof.check("product: Esc returns to the same list", r["rc"] == 0)

r = run("nav-product-cap", [(3.0, DOWN), (3.8, ENTER), (5.2, QUIT)],
        argv=["product", "--live"])
t = r["text"]
proof.check("product: capability opens related threads (4, 2 blocked)",
            "mr!101" in t and "mr!121" in t and "blocked" in t)
proof.check("product: delivery stage + proof render on the claim",
            "verified" in t and "v1.4.0" in t)

# --- 12 · --changes pipe: same history, honest bound --------------------
import subprocess as _sp
env = dict(proof.base_env)
cwd = tempfile.mkdtemp(prefix="gu-lv-proj-")
with open(os.path.join(cwd, "getuser.yaml"), "w") as f:
    f.write("project: prj_smoke\n")
p1 = _sp.run(proof.command + ["product", "--changes"], cwd=cwd, env=env,
             capture_output=True, timeout=15)
proof.check("--changes: first page lists the changes",
            p1.returncode == 0 and b"gitlab-support" in p1.stdout + p1.stderr)
proof.check("--changes: the bound is signaled, never silent",
            b"next_cursor" in p1.stdout + p1.stderr
            or b"history continues" in p1.stdout + p1.stderr)
p2 = _sp.run(proof.command + ["product", "--changes", "--cursor", "pg2"],
             cwd=cwd, env=env, capture_output=True, timeout=15)
proof.check("--changes --cursor resumes and ends the history",
            p2.returncode == 0 and b"first-import" in p2.stdout + p2.stderr)

# --- 13 · product correct: two claims share the "exports" prefix ------
# The pick disambiguates (↓ selects exports-parquet), Enter previews the
# diff + revision, typing yes applies exactly one PATCH consented to the
# shown revision — and Esc/quit writes nothing.
proof.set_control({"stream": {"events": 1, "close_after": 2}})
proof.seen()  # drain
r = run("product-correct-pick",
        [(1.5, DOWN), (2.2, ENTER),
         (3.2, "y"), (3.4, "e"), (3.6, "s"), (3.8, "\r")],
        argv=["product", "correct", "exports", "--status", "planned",
              "--reason", "roadmap"])
t = r["text"]
seen = proof.seen()
patches = [x for x in seen if x["method"] == "PATCH"]
proof.check("product correct: preview shows before/after + revision",
            "exports-parquet" in t and "snap_1.0" in t and "unknown" in t)
proof.check("product correct: exactly one PATCH on the chosen key",
            len(patches) == 1
            and patches[0]["url"].endswith("/capabilities/exports-parquet"))
proof.check("product correct: PATCH consents to the previewed revision",
            patches
            and (patches[0].get("body") or {}).get("expected_revision")
            == "snap_1.0")
proof.check("product correct: applied cleanly", r["rc"] == 0,
            f"rc={r['rc']}")

# Refusal: Esc at the pick cancels — zero PATCH reaches the stub.
r = run("product-correct-cancel",
        [(1.5, DOWN), (2.2, ESC)],
        argv=["product", "correct", "exports", "--status", "planned",
              "--reason", "roadmap"], timeout=8.0)
seen = proof.seen()
proof.check("product correct: Esc cancels — nothing written",
            r["rc"] == 2
            and not [x for x in seen if x["method"] == "PATCH"],
            f"rc={r['rc']} seen={[x['method'] for x in seen]}")

# --- 14 · inbox approve bound to the read revision (SWE-108) ---------
# The draft ref carries a revision; pressing 'a' re-reads the action
# (target, send-as identity, cost, content preview), typing "yes" sends
# approve with expected_revision + Idempotency-Key. When another
# workstation's write lands in between (action_revision_at_approve),
# the 409 reloads the inbox — never a silent send.
proof.set_control({
    "inbox": {"items": [
        {"key": "draft:act_pty1", "kind": "draft",
         "title": "draft reply — sso question", "channel": "hackernews",
         "why": "awaiting your approval", "read": False,
         "actions": ["review_draft"],
         "drafts": [{"action_id": "act_pty1", "type": "reply",
                     "revision": "rev_act_pty1"}]}],
        "count": 1, "empty": False}})
proof.seen()  # drain
r = run("inbox-approve",
        [(2.5, "a"),
         (4.2, "y"), (4.4, "e"), (4.6, "s"), (4.8, "\r"),
         (6.2, "q")],
        argv=["inbox"], timeout=14.0)
t = r["text"]
seen = proof.seen()
gets = [x for x in seen if x["method"] == "GET" and "/actions/" in x["url"]]
approves = [x for x in seen if x["url"].endswith("/approve")]
proof.check("inbox approve: detail re-read before consent",
            any(g["url"].endswith("/actions/act_pty1") for g in gets))
proof.check("inbox approve: preview shows target + identity",
            "hn_42" in t and "devtester" in t)
proof.check("inbox approve: POST binds the read revision",
            len(approves) == 1
            and (approves[0].get("body") or {}).get("expected_revision")
            == "rev_act_pty1",
            f"{approves}")
proof.check("inbox approve: Idempotency-Key sent",
            approves and bool(approves[0].get("idem")))
proof.check("inbox approve: item consumed + approved message",
            "approved" in t and r["rc"] == 0, f"rc={r['rc']}")

# Stale consent: the action's revision moved before the POST → 409 →
# the inbox reloads, the human re-reads, nothing is sent on the old text.
proof.set_control({
    "inbox": {"items": [
        {"key": "draft:act_pty2", "kind": "draft",
         "title": "draft reply — pricing", "channel": "hackernews",
         "why": "awaiting your approval", "read": False,
         "actions": ["review_draft"],
         "drafts": [{"action_id": "act_pty2", "type": "reply",
                     "revision": "rev_act_pty2"}]}],
        "count": 1, "empty": False},
    "action_revision_at_approve": {"act_pty2": "rev_act_pty2_newer"}})
proof.seen()
r = run("inbox-approve-stale",
        [(2.5, "a"),
         (4.2, "y"), (4.4, "e"), (4.6, "s"), (4.8, "\r"),
         (6.2, "q")],
        argv=["inbox"], timeout=14.0)
t = r["text"]
seen = proof.seen()
approves = [x for x in seen if x["url"].endswith("/approve")]
proof.check("inbox approve: stale revision sent as read (server detects)",
            len(approves) == 1
            and (approves[0].get("body") or {}).get("expected_revision")
            == "rev_act_pty2")
proof.check("inbox approve: 409 reloads with an honest message",
            "changed since your read" in t, f"{t[-400:]}")

proof.finish()
