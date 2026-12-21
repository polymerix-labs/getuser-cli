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
import os
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pty_harness import Proof, scan_posts, advance_bodies

p = Proof(sys.argv[1] if len(sys.argv) > 1 else "dist/index.js")
check, set_control, seen, streams = p.check, p.set_control, p.seen, p.streams
opened_urls = p.opened_urls

project = tempfile.mkdtemp(prefix="gu-pty-onb-proj-")
with open(os.path.join(project, "getuser.yaml"), "w") as f:
    f.write("project: prj_smoke\n")

FLOW = {
    "flow": {"step": "discovery_explained", "next": "channels_done",
             "done": False,
             "context": {"project_id": "prj_smoke", "org_id": "org_test"},
             "console_url": f"{p.api}/console", "flow_id": "flw_test",
             "org_id": "org_test"},
    "project_onboarding": {"state": "connected"},
    "stream": {"events": 3, "close_after": 3},
}

# ── scenario 1: Enter opens the right project's integrations ──────────
set_control(FLOW)
seen()
r = p.pty_run("enter-opens", keys=[(4.0, "\r"), (12.0, "q")], cwd=project)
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
p.reset_open_log()
set_control(FLOW)
seen()
r = p.pty_run("skip", keys=[(4.0, "s\r"), (12.0, "q")], cwd=project)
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
r = p.pty_run("no-browser", keys=[(4.0, "\r"), (12.0, "q")], cwd=project,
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
r = p.pipe_run("pipe", cwd=project)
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
                      "console_url": f"{p.api}/console",
                      "org_id": "org_test"}})
seen()
r = p.pipe_run("resume", cwd=project)
reqs = seen()
check("resume: no scan POSTed again", not scan_posts(reqs), reqs[:3])
check("resume: no onboarding advance", not advance_bodies(reqs))
check("resume: no browser opened", not opened_urls())
check("resume: daily view rendered",
      any(k in r["out"] for k in ("listening", "today", "inbox", "brief")),
      r["out"][-300:])

p.finish()
