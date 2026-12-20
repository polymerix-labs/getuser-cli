<p align="center">
  <b>🇬🇧 English</b> · <a href="docs/README.fr.md">🇫🇷 Français</a> · <a href="docs/README.es.md">🇪🇸 Español</a> · <a href="docs/README.pt.md">🇧🇷 Português</a> · <a href="docs/README.de.md">🇩🇪 Deutsch</a><br>
  <a href="docs/README.ja.md">🇯🇵 日本語</a> · <a href="docs/README.zh.md">🇨🇳 简体中文</a> · <a href="docs/README.ko.md">🇰🇷 한국어</a> · <a href="docs/README.hi.md">🇮🇳 हिन्दी</a> · <a href="docs/README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="docs/getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm" src="https://img.shields.io/npm/v/getuser-cli?color=317243&logo=npm"></a>
  <a href="https://github.com/polymerix-labs/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

<p align="center">
  <strong>You build it. You run it. You distribute it.</strong><br>
  Thirty minutes a day, from your terminal. Your yes before anything goes out.
</p>

```sh
npm install -g getuser-cli && getuser
```

Requires Node.js 20+. Run it inside your project. The first run sets you up — the next ones brief you.

<p align="center">
  <a href="#quickstart"><b>Quickstart</b></a> · <a href="#the-daily-loop">The daily loop</a> · <a href="#what-it-learns">Learning</a> · <a href="#when-youre-ready-to-pay">Paid reach</a> · <a href="#the-network">Network</a><br>
  <a href="#distribution-as-code">getuser.yaml</a> · <a href="#channels">Channels</a> · <a href="#measurement">Measurement</a> · <a href="#commands">Commands</a> · <a href="#troubleshooting">Troubleshooting</a>
</p>

## Two terminals, one problem

Imagine you just shipped a tool that tests database backups.

**Your terminal, Sunday night**

```console
$ backup-check latest
✓ Restored into a disposable database
✓ All 38 tables readable
```

**In a community you haven't joined, three hours earlier**

> Our backups have been green for six months. My manager just asked how long a restore would take. I have no idea. How do you test this without touching production?

Neither of you knows the other exists. **That's the part of shipping we forgot to automate.**

Getuser finds the people already asking for what you built, drafts how to reach them, and learns from what they do next — so the same conversation tells you how to reach the next user *and* what to ship for them.

That's **Continuous Distribution**.

## Quickstart

```console
$ getuser
  ▲ getuser
  You build it. You run it. You distribute it.

  Let me look around  this stays on your machine
  You're shipping backup-check — a command-line tool.
  example.org/backup-check and README.md — that is everything I need to
  work out who this is for. You never fill a form.

  Here's what I understood — verify it:
  ● Restores a backup in isolation and times it
  ● Reports which tables are unreadable
    for on-call engineers

  Right? [Enter / edit in console]
```

One command. It signs you in, resolves the project (or creates it — never a duplicate), shows what it understood so you can correct it, connects a channel if you want, and explains how it will find users. **Interrupted? Run `getuser` again — it resumes at the exact step you left.** The state lives server-side, not in your shell history.

Already set up? The same command becomes your morning brief:

```console
$ getuser
  ▲ getuser · backup-check

  3 ready tasks today — each one says why.
    getuser today    your ~30 minutes of distribution

  2 replies are drafted — your yes sends them.
    getuser threads  read and approve

  Out there now: reddit (active) — getuser live.
```

Nothing is published, spent or shared without your explicit yes.

> **What runs where:** The CLI, help and YAML validation work locally. Sign-in, discovery, measurement and delivery require a running Getuser service. Terminal examples are adapted from CLI runs with simulated API responses and a fictional channel named `demo`. IDs, URLs and results are illustrative.

## The daily loop

Distribution works when it repeats — and fails when it eats your day. `getuser today` picks a bounded set of tasks for the time you have, each with the reason it matters:

```console
$ getuser today --minutes 30
  ▲ getuser · backup-check

  Today's 30 minutes — 3 tasks, each justified.

  ● Answer the Ask HN restore thread        ~12 min
    Why: 14 comments, fits your product, you're cited nowhere yet
  ● Publish the DEV walkthrough I drafted   ~10 min
    Why: week 2 of earning presence; teaching outranks announcing
  ◐ Wait: "Ship offline restores" tracks a GitHub PR
    It completes itself when the PR merges.

    getuser tasks          the whole board
    getuser tasks <id> done  mark one finished
```

Tasks can depend on each other — or on the outside world. A task tracking a GitHub PR or a release **resolves itself when it actually happens**. `getuser tasks new` adds your own; `start`, `done`, `dismiss` keep the board honest.

`getuser inbox` is what deserves your attention between sessions — replies, objections, opportunities — keyboard-driven, triageable in seconds.

`getuser threads` shows each discussion found for you, with the reply written for it. A thread is kept only when someone describes the problem — launch posts by other builders are never used. Read before you approve: replies help first and mention your product in one honest sentence.

## What it learns

Every yes, refusal, delivery and outcome feeds back.

```console
$ getuser progress
  ▲ getuser · backup-check

  Distribution Score · 62 / 100

  consistency   18/25  6 days of work in the last 10
  evidence      14/25  2 confirmed outcomes attached
  coverage      12/25  replies + posts, no channel variety yet
  momentum      18/25  results accelerating

  The score is computed, explained per dimension — never a vanity counter.
```

- `getuser insights` — what usage taught it, with the evidence behind each learning. Reject a learning, act on it, or convert it to a task.
- `getuser users [--pin id]` — who actually uses the product; pin the profiles your own conversations confirm.
- `getuser evidence show <id>` — the receipts behind any claim. Nothing is asserted without a source or labeled hypothesis.
- `getuser notifications` — a daily or weekly digest instead of a feed to check. Configure frequency, hour, categories — or turn it off.
- `getuser share` — a public progress page, badge and OG card, with per-field visibility toggles. Show momentum without showing more than you want.
- `getuser portfolio` — when you ship more than one thing: demand and activation compared across your projects, **with the data-quality label always visible**. A 10-signal project is never ranked against a 500-signal one as if they were equal.

## When you're ready to pay

Free channels first — a funded wallet and a nonzero budget are separate decisions. When the product earns it, `getuser placements` runs a **verified** paid loop, not a blind spend:

```console
$ getuser placements quote --provider partner_demo --budget 5000
  ▲ getuser · backup-check

  partner_demo · newsletter slot · est. 420 clicks
  Max cost: EUR 50.00 · quote expires in 15 min
  Labeled: sponsored — always.

  getuser placements approve ord_demo --amount 5000
```

The contract, in order: **inventory → quote → preview → your explicit approved amount → wallet reservation → partner order → delivery proof → cost reconciliation → attributed activations.**

- No order without your explicit approval — ever.
- The approved amount is an absolute ceiling; retried orders never double-debit.
- Drafts don't count as delivery proof; sponsored placements are always labeled.
- Uncertain outcomes get reconciled before any resubmission.

`getuser credits` shows the wallet — the most the agent can ever spend. `getuser pause` stops everything instantly.

## The network

The last step of the flywheel: opt-in product-to-product recommendations. You declare which placement slots exist on your product; Getuser proposes contextual matches — and **both sides must consent before anything shows**.

```console
$ getuser network join --slots sidebar,empty-state
$ getuser network                          # proposals, live recs, counts
$ getuser network consent <rec_id>         # or refuse / suspend / end
```

- No product is ever auto-enrolled; you can refuse, suspend or leave at any point.
- Recommendations are attributed with opaque referral keys — **zero personal identity crosses between products**.
- Sponsored recommendations are labeled, and reach claims only ever cite measured counts.
- The host controls what shows, end to end. `getuser network leave` tears it down.

## Distribution as Code

**Your distribution strategy has a Git history.** Six months from now, `git log -p -- getuser.yaml` tells the next maintainer when you started testing channels, who changed the budget and which PR enabled automatic publishing.

```yaml
# getuser.yaml
project: prj_example
distribution:
  test: true             # Compare eligible channels
  budget:
    monthly: 0           # Stay on free channels
  approval: required     # Let me review each plan
```

A pull request that changes `test: false → true` is a reviewer-readable statement: **try more channels, keep spending at zero**. It's a request to compare — never a promise of placements.

### Field reference

| Key | What it controls |
| --- | --- |
| `project` | Project ID on the API. Required. |
| `sdk.token` | Publishable event token, not your login or a provider secret. |
| `distribution.approval` | `required` for review. `auto` lets eligible zero-cost actions launch without another prompt — paid actions always need you. |
| `distribution.budget.monthly` | EUR ceiling for planning. `0` = free channels only. Raising it does not fund the wallet. |
| `distribution.test` | Request a comparison across eligible channels. |
| `distribution.schedule.at` | Request an ISO 8601 publication time. |
| `distribution.history` | Where you already participated — context, not permission. |
| `users.known` | Profiles you declare or pin. |

`getuser validate` checks the file locally. Keep `approval: required` while experimenting — **syncing an `auto` policy can cause a real publication.**

## Channels

| Destination | Channels |
| --- | --- |
| Developer communities | [DEV Community](docs/channels/devto.md) · [GitHub Discussions](docs/channels/github-discussions.md) · [Hashnode](docs/channels/hashnode.md) · [Lemmy](docs/channels/lemmy.md) · [Reddit](docs/channels/reddit.md) |
| Social networks | [Bluesky](docs/channels/bluesky.md) · [Facebook Pages](docs/channels/facebook.md) · [Instagram](docs/channels/instagram.md) · [LinkedIn](docs/channels/linkedin.md) · [Pinterest](docs/channels/pinterest.md) · [Stocktwits](docs/channels/stocktwits.md) · [Threads](docs/channels/threads.md) · [TikTok](docs/channels/tiktok.md) · [VK](docs/channels/vk.md) · [X](docs/channels/x.md) |
| Federated networks | [Mastodon](docs/channels/mastodon.md) · [Misskey](docs/channels/misskey.md) · [Pixelfed](docs/channels/pixelfed.md) · [Friendica](docs/channels/friendica.md) · [diaspora*](docs/channels/diaspora.md) |
| Messaging and team spaces | [Discord](docs/channels/discord.md) · [Slack](docs/channels/slack-community.md) · [Telegram](docs/channels/telegram.md) · [WhatsApp Business](docs/channels/whatsapp.md) · [LINE](docs/channels/line.md) · [Matrix](docs/channels/matrix.md) · [Zulip](docs/channels/zulip.md) · [Mattermost](docs/channels/mattermost.md) · [Rocket.Chat](docs/channels/rocketchat.md) |
| Forums | [Discourse](docs/channels/discourse.md) · [XenForo](docs/channels/xenforo.md) · [NodeBB](docs/channels/nodebb.md) · [Flarum](docs/channels/flarum.md) · [Vanilla Forums](docs/channels/vanilla-forums.md) · [Invision Community](docs/channels/invision.md) |
| Blogs and publications | [WordPress](docs/channels/wordpress.md) · [WriteFreely](docs/channels/writefreely.md) · [Tumblr](docs/channels/tumblr.md) · [Blogger](docs/channels/blogger.md) |
| Commerce and automation | [Etsy](docs/channels/etsy-api.md) · [IFTTT](docs/channels/ifttt.md) |
| Integrations | GitHub · GitLab · Vercel · Bitrise · generic webhooks |

[Browse all channel guides](docs/channels/README.md) · Names reflect adapters in the service, not verified live access.

```console
$ getuser connect reddit
$ getuser connections     # where I'm allowed to publish
```

Keep credentials out of YAML and shell history — use each guide's `--key` / `--set` fields.

## Measurement

`getuser instrument` prints the snippet — it doesn't edit your app:

```html
<script type="module">
  import { init, track } from "https://api.getuser.io/sdk.js";
  init({ id: "prj_demo", token: "gu_pub_demo" });
  document.addEventListener("restore:verified", () => {
    track("action", { name: "restore_verified" });
  });
</script>
```

The SDK captures visits, UTM and `gu_act` parameters, navigation, clicks and errors — so every attributed activation traces back to the specific action that caused it. `consent: true` switches ID storage from session to persistent; **it is not an on/off switch for collection**. Keep sensitive data out of URLs, errors and custom events. See the [web SDK](https://github.com/polymerix-labs/getuser-web).

| Command | What it answers |
| --- | --- |
| `getuser live [--watch]` | What's out there right now — runs, wallet, SDK status |
| `getuser report [--run id]` | What each run brought — reactions, comments, cost |
| `getuser product` | The living profile of what you shipped |
| `getuser discover [--live]` | Signals of people looking for what you built |

## Commands

| Task | Command | Result |
| --- | --- | --- |
| Brief | `getuser` | Entrypoint — onboards or briefs, resumes where you stopped |
| Set up | `getuser init [--url <url>]` · `getuser onboard` | Link this folder / resume the flow |
| Sign in or out | `getuser login` · `getuser logout` | Manage the local session |
| Daily habit | `getuser today [--minutes n]` | Bounded, justified task pick |
| Task board | `getuser tasks` · `tasks new "t" --reason "w"` · `tasks <id> start\|done\|dismiss` | Full board; external deps self-resolve |
| Triage | `getuser inbox [--unread]` | Replies, objections, opportunities |
| Approve | `getuser threads [--approve <id>]` | Drafted replies, one yes each |
| Monitor | `getuser live [--watch]` | Runs, wallet and SDK status |
| Report | `getuser report [--run <id>]` | Results and costs by run |
| Record a version | `getuser release <version>` | Sync config; study what you shipped |
| Score | `getuser progress` | Calendar + explained score |
| Learn | `getuser insights` · `getuser evidence show <id>` | Learnings and their receipts |
| Digest | `getuser notifications [--daily|--weekly|--off]` | Configure or read the latest |
| Public proof | `getuser share [--on|--off <fields>]` | Public page, badge, OG card |
| Compare | `getuser portfolio` | Cross-project demand, quality-labeled |
| Paid reach | `getuser placements [quote/approve/cancel]` | Verified placements, hard caps |
| Network | `getuser network [join/propose/consent/refuse/suspend/end/leave]` | Opt-in recommendations |
| Users | `getuser users [--pin <id>]` | Inspect or declare profiles |
| Integrate | `getuser instrument` | SDK snippet and signal status |
| Connect | `getuser connect <provider>` | Authorize a channel |
| Inspect access | `getuser connections` | Connected accounts |
| Understand | `getuser product` · `getuser discover` | Product profile · demand signals |
| Budget | `getuser credits [add n]` | The wallet the agent can't exceed |
| Control | `getuser pause` · `getuser resume` | Stop or restart everything |
| Check config | `getuser validate` | Local validation; exit code 2 if invalid |
| Help | `getuser --help` · `getuser --version` | Usage and version |
| Legacy | `getuser plan` · `getuser launch` | Deprecated — kept for plan-era projects |

## Automation

JSON goes to stdout; human-readable status goes to stderr.

| Need | Interface |
| --- | --- |
| Validate in CI | `getuser validate` — exit-code gate; `--json` exposes the `errors` array |
| Read state | `connections`, `live`, `report`, `users`, `insights`, `tasks`, `portfolio`, `network` support `--json` |
| Configure the service | `GETUSER_API` overrides `https://api.getuser.io` — use only a trusted endpoint; it receives your token |
| Non-interactive | `--yes` and `GETUSER_ANSWERS` drive prompts; `GETUSER_INTERVIEW=1` enables the interview on piped input |
| Plain logs | `NO_COLOR=1`, `GETUSER_NO_MOTION=1` or `CI=1` disable color and animations |

**Exit codes:** `0` completed, `2` usage or validation error, `3` auth or permissions, `4` conflict or unmet precondition, `5` service, network or unexpected.

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| `getuser` not found | Check Node.js 20+ and npm's global `bin` on `PATH`. Install `getuser-cli`, not `getuser` — a different package owns that name. |
| `Could not reach Getuser` | Check connectivity and `GETUSER_API`. Installing the CLI doesn't provision a backend. |
| Onboarding feels stuck | Run `getuser` again — it resumes at the exact step. `getuser onboard` jumps straight there. |
| `no_connected_channel` | `getuser connections`, authorize a matching provider, then continue. |
| `product_understanding_pending` | Check the URL is reachable, wait for analysis, retry. |
| `high_error_rate` | Check `insights` and fix the product before sending more people. |
| `over_budget` / `insufficient_balance` | Check the cap and credits separately — don't raise either unless you mean to spend. |
| Order `uncertain` | Wait for reconciliation; the engine resolves it before any retry. Never re-approve blindly. |

To update: `npm install -g getuser-cli`. To remove: `npm uninstall -g getuser-cli` — remote projects stay. For local development: `npm ci` in a checkout, then `npm run dev -- --help`.

## Contributing

Bring a distribution decision the agent got wrong: CLI version, a redacted project description, what it suggested, and what a useful next step would have been. Leave out tokens, private threads and personal information.

[CLI source](src/index.ts) · [Web SDK](https://github.com/polymerix-labs/getuser-web) · [MIT license](LICENSE)
