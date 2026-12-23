<p align="center">
  <a href="https://getuser.io/"><img src="docs/getuser.svg" width="460" alt="Getuser"></a>
</p>

<h1 align="center">While you build, Getuser finds your users.</h1>

<p align="center">
  <strong>Continuous distribution for developers.</strong><br>
  You ship code. Getuser follows the product, searches for demand, matches the two,<br>
  proposes a proof, listens to the answers and learns from usage.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">Website</a> · <a href="#quickstart">Quickstart</a> · <a href="#getuseryaml">getuser.yaml</a> · <a href="#commands">Commands</a> · <a href="#measuring-what-matters">Measurement</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Latest npm version" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#quickstart"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

```sh
npm install -g getuser-cli
getuser
```

**Node.js 20+** · Works from any folder — a project folder, an empty directory, your home. One sign-in, no publishing account, no tracking SDK, no ad budget needed to start.

The memory belongs to the project, not to your terminal session. Close every window — the search continues, and the next time you open a terminal, Getuser shows you what happened while you were building.

## Quickstart

Two commands to understand what this is:

```sh
npm install -g getuser-cli
getuser
```

The first run walks you through setup: sign in with the device flow, confirm the repository or product URL (or correct it — Getuser never guesses), and let the first scan read your product. Nothing is published, nothing is written to strangers, ever, without your explicit approval.

`getuser.yaml` is written only when it makes sense: inside a real project folder, and only with your consent. From a generic folder — your home, `~/projects`, an empty directory — Getuser keeps the active project in your private account config (`~/.config/getuser`) instead, and every command (`discover`, `inbox`, `learn`, `product`, …) targets that same project from anywhere. An existing `getuser.yaml` that points somewhere you can't go — an old project, another account — is diagnosed and offered choices, never an error you have to fix by hand; your file's bytes stay untouched unless you explicitly choose a repair (which always backs up first).

Then, the daily habit:

```sh
getuser inbox
```

Your inbox is where distribution decisions happen: conversations that need you, replies drafted for your review, follow-ups on threads that went quiet. Approve, edit or cancel — every action is yours.

## The brief — what happened while you were building

Run bare `getuser` any time. You get the brief: novelties since your last visit — new demand found, replies that landed, objections raised, usage measured — plus what's in flight and what deserves your attention next. The brief window moves only when it has actually been shown to you; a crashed render loses nothing.

```
  ▲ getuser — acme/merge-parser

  While you were building — since Tuesday 09:14

  Demand      3 new threads match "merge requests from anywhere"
  Answers     2 replies landed, 1 objection: "does it handle monorepos?"
  Usage       14 activations this week, up from 9

  In flight   1 scan running · 2 drafts waiting in your inbox

  Next        getuser inbox — act on the objection
```

`--json` gives the same document to your scripts — and never consumes the window.

## Discover — demand, qualified

`getuser discover` shows what people are asking across the sources scanned, qualified against your product: who is asking, how strong the intent is, why this thread matches. Live mode (`--live`) streams the scan as it happens — snapshot first, then new events as they land, no gaps, no duplicates, even across a reconnect.

## Inbox — the decision space

`getuser inbox` is interactive: move through items, open one, approve the draft, edit it first, or cancel it. Editing invalidates the previous approval — what ships is what you last saw. Every mutation asks for confirmation; a bare `getuser inbox` never writes anything.

Non-interactive decision commands (`review`, `approve`, `edit`, `cancel`) are part of the target contract, but they are **unavailable in this version** until approval can be tied to the reviewed revision. Use the interactive inbox.

## Product — a living profile

`getuser product` shows what Getuser actually knows about your product: the claims it uses to match demand, the evidence behind each claim, the limits it has learned — and which conversations are currently blocked by which limit. Correct a claim with `getuser product correct <capability> --status <s> --reason <why>`: the diff is previewed first, the correction is sent against the revision you actually saw, and a version conflict is a re-read, never a silent overwrite.

## Learn — what the market teaches

`getuser learn` is the continuous view of attribution: which replies became conversations, which conversations became activation, which sources produce demand that converts — and which produce noise. The recommendation engine reads this too: distribution adjust itself based on what actually worked, not on what was posted.

## Progress — the score that moves

`getuser progress` shows the distribution score, its delta against the previous window with the comparison date, and the trend. Share it with `getuser share` — a public page, revocable at any time, uncached so revocation is real.

## Measuring what matters

`getuser sdk` wires usage measurement into your product: real activation events, so the loop closes on evidence — this reply led to this user who did this thing. `getuser validate` checks your `getuser.yaml` locally and exits nonzero on errors, before anything syncs.

## getuser.yaml

The project file lives in your repository — distribution as code, reviewable in pull requests:

```yaml
project: prj_8xk2
url: https://github.com/acme/merge-parser

distribution:
  languages: [en]
  channels:
    github_discussions: true
    reddit: false
  limits:
    daily_actions: 4
```

`getuser validate` checks the file without touching the network. Configuration syncs explicitly, and a pull on a second machine never silently overwrites local edits — conflicts surface, they don't resolve themselves.

Not every folder gets this file. Your **active project** — the one `getuser`, `discover`, `inbox` and friends target — lives in `~/.config/getuser/workspace.json`, keyed to your account, organization and API origin; it is a preference, never proof of access (every target is re-verified before use). To change project, run `getuser` and pick another one, or run it inside the other project's folder. To come back to a folder's own `getuser.yaml` link after choosing to ignore it, edit the file — the exception was scoped to its exact bytes — or pick "keep the link" when asked. Repairs keep a private byte-exact backup under `~/.config/getuser/backups/`; rules, comments and unknown fields survive a same-product repair, while keys and budgets never travel to a different product.

## Honest states, everywhere

Every view distinguishes three things: **no data yet**, **data being fetched**, and **the service unreachable**. An empty inbox is not a broken inbox. A scan that hasn't run says so, with the honest empty state — never a spinner forever, never a fabricated number.

## Commands

```
getuser                  the brief — what happened while you were building
getuser discover         demand, qualified against your product
getuser inbox            conversations, drafts, decisions
getuser learn            what the market is teaching you
getuser product          the living profile of your product
getuser progress         the distribution score and its delta
getuser sdk              measure real product usage
getuser validate         check the project configuration
getuser notifications    configure the daily digest
getuser share            share your progress — revocable
getuser logout           sign out
```

Every command supports `--json` where it produces data. `GETUSER_API` targets another server. Exit codes are honest: `0` success, `2` invalid input or validation errors, nonzero always for failure — reading never mutates, writing always confirms.

## Help

- [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues) — bugs and feature requests
- `getuser help` — the short tour, offline
- `getuser validate` — when in doubt about your setup

## License

MIT — see [LICENSE](LICENSE).
