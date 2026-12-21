#!/usr/bin/env python3
# SWE-71 — PTY proof of the folder-identity contract on the real
# entrypoint: A→B→A, monorepo scopes, folder without Git, private-remote
# refusal then corrected URL, existing file preserved, Éditer/Entrée/s/
# retour console/Inbox, and session expiry + non-interactive resume.
# Every assertion reads the stub request journal, the written YAML bytes
# and the recorded browser launches — never just the exit code.
#
# Usage: python3 scripts/pty-identity-proof.py [entry]
import hashlib
import json
import os
import subprocess
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pty_harness import Proof, scan_posts, advance_bodies, resolve_posts, CREDS

p = Proof(sys.argv[1] if len(sys.argv) > 1 else "dist/index.js", label="pty-identity")
check, set_control, seen = p.check, p.set_control, p.seen
opened_urls = p.opened_urls

GH = "https://github.com/acme"


def gitrepo(remote, *subdirs):
    root = tempfile.mkdtemp(prefix="gu-pty-id-repo-")
    subprocess.run(["git", "init", "-q", root], check=True)
    subprocess.run(["git", "-C", root, "remote", "add", "origin", remote],
                   check=True)
    for sub in subdirs:
        os.makedirs(os.path.join(root, sub), exist_ok=True)
    return root


def plain_dir():
    return tempfile.mkdtemp(prefix="gu-pty-id-dir-")


def yaml_at(d):
    f = os.path.join(d, "getuser.yaml")
    return open(f).read() if os.path.exists(f) else None


def sha_of(d):
    f = os.path.join(d, "getuser.yaml")
    return hashlib.sha256(open(f, "rb").read()).hexdigest() if os.path.exists(f) else None


dir_a = gitrepo(f"{GH}/app-a")
dir_b = gitrepo(f"{GH}/tool-b")
mono = gitrepo(f"{GH}/mono", "pkg/api", "pkg/web")
nogit = plain_dir()
priv = gitrepo(f"https://user:s3cr3t@github.com/acme/priv")
kept = plain_dir()
with open(os.path.join(kept, "getuser.yaml"), "w") as f:
    f.write("# hand-tuned rules — must survive untouched\n"
            "sdk:\n  token: sdk_keep_me\ndistribution:\n  budget: {}\n")
project = plain_dir()
with open(os.path.join(project, "getuser.yaml"), "w") as f:
    f.write("project: prj_smoke\n")

RESOLVE_MAP = {
    f"{GH}/app-a": {"project_id": "prj_a", "resolved": False,
                    "sdk": {"token": "sdk_a"}},
    f"{GH}/tool-b": {"project_id": "prj_b", "resolved": False,
                     "sdk": {"token": "sdk_b"}},
    f"{GH}/mono\npkg/api": {"project_id": "prj_mono_api", "resolved": False,
                            "sdk": {"token": "sdk_ma"}},
    f"{GH}/mono\n": {"project_id": "prj_mono_root", "resolved": False,
                     "sdk": {"token": "sdk_mr"}},
    f"{GH}/public": {"project_id": "prj_pub", "resolved": False,
                     "sdk": {"token": "sdk_pub"}},
    f"{GH}/site": {"project_id": "prj_site", "resolved": False,
                   "sdk": {"token": "sdk_site"}},
}
DONE = {"flow": {"step": "done", "done": True, "context": {},
                 "console_url": f"{p.api}/console", "org_id": "org_test"},
        "resolve_by_url": RESOLVE_MAP}

# ── A → B → A : one distinct resolution per consented identity ────────
set_control(DONE)
seen()
r = p.pty_run("link-A", keys=[(3.0, "\r")], cwd=dir_a, timeout=30)
reqs = seen()
res = resolve_posts(reqs)
check("A: resolved this folder's repo, once",
      len(res) == 1 and res[0]["body"].get("url") == f"{GH}/app-a"
      and res[0]["body"].get("subpath") == "", res[:1])
check("A: no inherited link sent",
      res and "linked_project_id" not in res[0]["body"])
y = yaml_at(dir_a) or ""
check("A: yaml written with prj_a + its sdk token",
      "project: prj_a" in y and "sdk_a" in y, y[:80])
check("A: daily view rendered, clean exit",
      r["rc"] == 0 and any(k in r["out"] for k in ("listening", "today", "inbox")),
      f"rc={r['rc']} " + r["out"][-200:])

r = p.pty_run("link-B", keys=[(3.0, "\r")], cwd=dir_b, timeout=30)
reqs = seen()
res = resolve_posts(reqs)
check("B: resolved B's own repo — zero inherited link",
      len(res) == 1 and res[0]["body"].get("url") == f"{GH}/tool-b"
      and "linked_project_id" not in res[0]["body"], res[:1])
check("B: A's repo never mentioned in any request",
      "app-a" not in json.dumps(reqs))
check("B: yaml written with prj_b",
      "project: prj_b" in (yaml_at(dir_b) or ""))

r = p.pty_run("back-to-A", keys=[], cwd=dir_a, timeout=20)
reqs = seen()
check("A again: linked folder — no second resolve",
      not resolve_posts(reqs), reqs[:4])
check("A again: daily view for prj_a",
      r["rc"] == 0 and "prj_a" in r["out"], r["out"][-200:])

# ── monorepo : sub-project and whole-repo scopes ─────────────────────
set_control(DONE)
seen()
r = p.pty_run("mono-sub", keys=[(3.0, "\r"), (7.0, "\r")],
              cwd=os.path.join(mono, "pkg", "api"), timeout=30)
res = resolve_posts(seen())
check("mono: Enter keeps this sub-project's scope",
      len(res) == 1 and res[0]["body"].get("url") == f"{GH}/mono"
      and res[0]["body"].get("subpath") == "pkg/api", res[:1])
check("mono: sub-project yaml written in the subdir",
      "project: prj_mono_api" in (yaml_at(os.path.join(mono, "pkg", "api")) or ""))

r = p.pty_run("mono-root", keys=[(3.0, "\r"), (7.0, "r\r")],
              cwd=os.path.join(mono, "pkg", "web"), timeout=30)
res = resolve_posts(seen())
check("mono: r links the whole repo",
      len(res) == 1 and res[0]["body"].get("url") == f"{GH}/mono"
      and res[0]["body"].get("subpath") == "", res[:1])

# ── folder without Git : stop without writes, then a public URL ───────
set_control(DONE)
seen()
r = p.pty_run("nogit-stop", keys=[(3.0, "\r")], cwd=nogit, timeout=20)
reqs = seen()
check("nogit: Enter stops — zero writes, no yaml, rc 0",
      r["rc"] == 0 and not resolve_posts(reqs) and yaml_at(nogit) is None,
      f"rc={r['rc']}")
check("nogit: no POST at all on refusal",
      not [q for q in reqs if q["method"] == "POST"], reqs[:4])

r = p.pty_run("nogit-url", keys=[(3.0, f"{GH}/site\r")], cwd=nogit, timeout=30)
res = resolve_posts(seen())
check("nogit: pasted public URL resolves with no subpath",
      len(res) == 1 and res[0]["body"].get("url") == f"{GH}/site"
      and res[0]["body"].get("subpath") == "", res[:1])
check("nogit: yaml written with prj_site",
      "project: prj_site" in (yaml_at(nogit) or ""))

# ── private remote : refusal writes nothing, corrected URL only ──────
set_control(DONE)
seen()
r = p.pty_run("priv-refuse", keys=[(3.0, "s\r")], cwd=priv, timeout=20)
reqs = seen()
blob = json.dumps(reqs) + r["out"] + "".join(opened_urls())
check("priv: s stops — zero resolve, no yaml, rc 0",
      r["rc"] == 0 and not resolve_posts(reqs) and yaml_at(priv) is None)
check("priv: credentials never leave the machine", "s3cr3t" not in blob)
check("priv: refused remote never transmitted", "acme/priv" not in json.dumps(reqs))

r = p.pty_run("priv-corrected", keys=[(3.0, f"{GH}/public\r")], cwd=priv, timeout=30)
reqs = seen()
res = resolve_posts(reqs)
check("priv: only the corrected URL is resolved",
      len(res) == 1 and res[0]["body"].get("url") == f"{GH}/public", res[:1])
check("priv: refused remote still absent from every request",
      "acme/priv" not in json.dumps(reqs) and "s3cr3t" not in json.dumps(reqs))
check("priv: yaml written with prj_pub",
      "project: prj_pub" in (yaml_at(priv) or ""))

# ── existing file : untouched on the refusal path ────────────────────
before = sha_of(kept)
set_control(DONE)
seen()
r = p.pty_run("kept-file", keys=[], cwd=kept, timeout=15)
reqs = seen()
check("kept: file without project link stops the run",
      r["rc"] == 4 and "untouched" in r["out"], f"rc={r['rc']} " + r["out"][-200:])
check("kept: bytes unchanged, zero writes",
      sha_of(kept) == before and not [q for q in reqs if q["method"] == "POST"])

# ── Éditer / Entrée / s / retour console / Inbox in a real PTY ────────
PROFILE = {"flow": {"step": "profile_ready", "done": False,
                    "context": {"project_id": "prj_smoke"},
                    "console_url": f"{p.api}/console",
                    "flow_id": "flw_test", "org_id": "org_test"},
           "project_onboarding": {"state": "skipped"},
           "stream": {"events": 2, "close_after": 2}}
set_control(PROFILE)
seen()
p.reset_open_log()
r = p.pty_run("edit", keys=[(3.0, "e\r")], cwd=project, timeout=15)
reqs = seen()
urls = opened_urls()
check("edit: e opens the product page of THIS project",
      any("/app/projects/prj_smoke/product" in u for u in urls), urls)
check("edit: the flow is NOT advanced on edit",
      not advance_bodies(reqs) and r["rc"] == 0)

r = p.pty_run("console-return", keys=[(3.0, "y\r"), (8.0, "s\r"), (15.0, "q")],
              cwd=project, timeout=40)
reqs = seen()
steps = [b.get("step") for b in advance_bodies(reqs)]
check("return: resume asks the same question again",
      "Looks right?" in r["out"], r["out"][-300:])
check("return: y completes every remaining step to done",
      steps == ["profile_verified", "discovery_explained", "channels_done",
                "first_discovery", "done"], steps)
check("return: exactly one scan for the whole run",
      len(scan_posts(reqs)) == 1)
check("return: done points at the inbox",
      "getuser inbox" in r["out"], r["out"][-200:])

set_control({"flow": {"step": "done", "done": True, "context": {},
                      "console_url": f"{p.api}/console", "org_id": "org_test"},
             "inbox": {"items": [{"kind": "reply", "title": "Jane answered on HN"}],
                       "count": 1, "empty": False}})
seen()
r = p.pty_run("inbox", keys=[(4.0, "q")], cwd=project, argv=["inbox"], timeout=15)
check("inbox: renders the real items in a TTY",
      r["rc"] == 0 and "Jane answered on HN" in r["out"], r["out"][-200:])

# ── expiry, then a non-interactive resume ────────────────────────────
set_control({"forced_status": 401})
seen()
r = p.pty_run("expired", keys=[], cwd=project, timeout=15)
check("expired: 401 exits 3, token dropped, message distinct",
      r["rc"] == 3 and "expired" in r["out"]
      and not os.path.exists(os.path.join(p.home, CREDS)),
      f"rc={r['rc']} " + r["out"][-200:])

set_control({"flow": {"step": "first_discovery", "done": False,
                      "context": {"project_id": "prj_smoke",
                                  "run_id": "run_9",
                                  "scan_intent": "flw_test:prj_smoke:first_discovery"},
                      "console_url": f"{p.api}/console",
                      "flow_id": "flw_test", "org_id": "org_test"},
             "stream": {"events": 2, "close_after": 2}})
seen()
p.reset_open_log()
r = p.pipe_run("resume-noninteractive", cwd=project,
               extra_env={"GETUSER_NO_BROWSER": "1"})
reqs = seen()
order = [(q["method"], q["url"]) for q in reqs]
check("resume: re-auth then resume at the interrupted step",
      r["rc"] == 0 and order[0] == ("POST", "/v1/sessions/device")
      and order.count(("POST", "/v1/sessions/exchange")) >= 1,
      order[:6])
check("resume: the recorded scan is never replayed",
      not scan_posts(reqs))
check("resume: flow closed non-interactively",
      [b.get("step") for b in advance_bodies(reqs)] == ["done"],
      advance_bodies(reqs))
check("resume: a new token landed, no browser needed",
      '"tok_new"' in (open(os.path.join(p.home, CREDS)).read()
                      if os.path.exists(os.path.join(p.home, CREDS)) else "")
      and not opened_urls())

p.finish()
