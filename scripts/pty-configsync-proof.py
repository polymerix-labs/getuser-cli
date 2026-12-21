#!/usr/bin/env python3
# SWE-96 — PTY proof of the three-version config reconciliation in the
# PUBLIC journey. A done flow + a linked folder: bare `getuser` compares
# the cleaned file, the last accepted base and the remote revision —
# divergence is presented as a redacted diff with keep/reconcile/cancel,
# never an implicit push, never a blind overwrite.
#
# Proofs produced (real pty, stub API, isolated HOME):
#   divergent remote + no accepted base → diff shown, prompt offered
#   "r" reconciles: one POST with base_revision = the shown revision,
#     remote becomes the local rules, local base advances
#   a second run in the same state is a clean sync — zero writes
#   "k" keeps the remote: the file is rewritten, the sdk token survives
#   a pipeline (no answers) shows the diff and writes NOTHING
#   a 403 is "denied", not a push and not a crash
#
# Usage: python3 scripts/pty-configsync-proof.py [entry]
import json
import os
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pty_harness import Proof

p = Proof(sys.argv[1] if len(sys.argv) > 1 else "dist/index.js")
check, set_control, seen = p.check, p.set_control, p.seen

FLOW_DONE = {"step": "done", "done": True, "context": {},
             "console_url": f"{p.api}/console", "org_id": "org_test"}


def project_dir(pid, rules):
    d = tempfile.mkdtemp(prefix="gu-pty-cfg-")
    with open(os.path.join(d, "getuser.yaml"), "w") as f:
        f.write(f"project: {pid}\n{rules}\n")
    return d


def remote(pid):
    with urllib.request.urlopen(f"{p.api}/v1/projects/{pid}/config") as r:
        return json.loads(r.read())


def config_posts(reqs, pid):
    return [r for r in reqs if r["method"] == "POST"
            and r["url"].endswith(f"/{pid}/config")]


# ── scenario 1: divergence surfaces, "r" reconciles on the shown base ─
set_control({
    "flow": FLOW_DONE,
    "config_seed": {"prj_smoke": {
        "config": {"scan_budget": 50, "requires_approval": True},
        "revision": 5}},
})
workdir = project_dir("prj_smoke", "scan_budget: 10")
seen()
r = p.pty_run("conflict-reconcile", keys=[(6.0, "r\r")], cwd=workdir, timeout=25)
reqs = seen()
check("diff presented in the public journey",
      "diverged" in r["out"] and "scan_budget" in r["out"], r["out"][-400:])
check("resolution choices offered",
      "k]eep remote" in r["out"] and "r]econcile" in r["out"])
posts = config_posts(reqs, "prj_smoke")
check("exactly one conditional push", len(posts) == 1,
      [r2["method"] + " " + r2["url"] for r2 in reqs])
check("consent is on the shown revision",
      posts and (posts[0]["body"] or {}).get("base_revision") == 5,
      posts[0]["body"] if posts else None)
after = remote("prj_smoke")
check("remote accepted the reconciled rules",
      after["config"].get("scan_budget") == 10 and after["revision"] == 6,
      after)

# ── scenario 2: same state re-run — synced, zero writes ───────────────
seen()
r = p.pty_run("synced-rerun", keys=[], cwd=workdir, timeout=20)
reqs = seen()
check("re-run shows no divergence", "diverged" not in r["out"])
check("re-run writes nothing (no second effect)",
      not config_posts(reqs, "prj_smoke"),
      [r2["method"] + " " + r2["url"] for r2 in reqs])

# ── scenario 3: "k" adopts the remote — file rewritten, sdk survives ──
set_control({
    "flow": FLOW_DONE,
    "config_seed": {"prj_adopt": {
        "config": {"scan_budget": 25, "requires_approval": False},
        "revision": 3}},
})
workdir2 = project_dir("prj_adopt",
                       "sdk:\n  token: keep_me\nscan_budget: 7")
r = p.pty_run("conflict-keep", keys=[(6.0, "k\r")], cwd=workdir2, timeout=25)
check("keep: adoption reported", "kept the remote rules" in r["out"],
      r["out"][-300:])
local = open(os.path.join(workdir2, "getuser.yaml")).read()
check("keep: file rewritten to remote rules",
      "scan_budget: 25" in local and "requires_approval: false" in local, local)
check("keep: local sdk token preserved", "keep_me" in local)
check("keep: remote untouched",
      remote("prj_adopt")["config"].get("scan_budget") == 25)

# ── scenario 4: a pipeline shows the diff and writes NOTHING ──────────
set_control({
    "flow": FLOW_DONE,
    "config_seed": {"prj_pipe": {
        "config": {"scan_budget": 90},
        "revision": 2}},
})
workdir3 = project_dir("prj_pipe", "scan_budget: 5")
seen()
r = p.pipe_run("pipe-conflict", cwd=workdir3)
reqs = seen()
check("pipe: diff still presented", "diverged" in r["out"] and "scan_budget" in r["out"])
check("pipe: no implicit push", not config_posts(reqs, "prj_pipe"))
check("pipe: remote still holds its rules",
      remote("prj_pipe")["config"].get("scan_budget") == 90)

# ── scenario 5: denied is denied — not a push, not a crash ────────────
set_control({"flow": FLOW_DONE, "forced_status": 403,
             "forced_routes": ["/config"]})
workdir4 = project_dir("prj_smoke", "scan_budget: 33")
seen()
r = p.pipe_run("denied", cwd=workdir4)
reqs = seen()
check("denied: explicit refusal surfaced",
      "denied" in r["out"] or "access denied" in r["out"], r["out"][-300:])
check("denied: process stayed upright", r["rc"] == 0, f"rc={r['rc']}")
check("denied: nothing was pushed",
      not config_posts(reqs, "prj_smoke"))
set_control({"flow": FLOW_DONE})

p.finish()
