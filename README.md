<!--
  README for github.com/polymerix-labs/getuser-cli
  Logos are served from https://getuser.io/brand — the official brand kit. Never retype the triangle as a character.
-->

<p align="center">
  <a href="https://getuser.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://getuser.io/brand/getuser-logo-dark.svg">
      <img alt="getuser" src="https://getuser.io/brand/getuser-logo-light.svg" height="56">
    </picture>
  </a>
</p>

<h1 align="center">While you build, Getuser finds your users.</h1>

<p align="center">
  <strong>Continuous Distribution for Builders.</strong><br>
  The missing command after deployment.
</p>

<p align="center">
  You shipped. Somewhere, someone wants exactly what you built.<br>
  Getuser finds them, checks your product really solves their problem,<br>
  helps you bring proof — and tells you whether it actually helped.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm version" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm downloads" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#your-ci-is-green-what-about-your-distribution"><img alt="Continuous Distribution with Getuser" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#install"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Getuser on Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="Getuser on YouTube" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>Website</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>Manifesto</strong></a> ·
  <a href="#install"><strong>Install</strong></a> ·
  <a href="#the-commands"><strong>Commands</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>Watch</strong></a>
</p>

<p align="center">
  <sub>
    <a href="docs/README.fr.md">Français</a> ·
    <a href="docs/README.es.md">Español</a> ·
    <a href="docs/README.de.md">Deutsch</a> ·
    <a href="docs/README.pt.md">Português</a> ·
    <a href="docs/README.ja.md">日本語</a> ·
    <a href="docs/README.ko.md">한국어</a> ·
    <a href="docs/README.zh.md">中文</a> ·
    <a href="docs/README.hi.md">हिन्दी</a> ·
    <a href="docs/README.ar.md">العربية</a>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← the step that was missing
```

<br>

## Install

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** Run it inside your project folder. No ad budget, nothing to write up front, nothing sent without you.

That's the whole setup. One sign-in with GitHub, confirm the product to follow, and the same command becomes your daily return point.

### Your CI is green. What about your distribution?

You integrate continuously. You deploy continuously. **Now you distribute continuously.**

[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

Show that your work goes beyond deployment. Put this badge next to CI in your README:

```md
[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## Software creation is accelerating. Human attention is not.

AI lets anyone turn an idea into working software in an afternoon. Developers, founders, indie hackers, designers, students with an idea — the world is producing more software than ever.

Finding the people who want it still takes a different profession.

Great products keep disappearing — **not because they don't work, but because the right people never hear about them.** Building got an afternoon. Being found is still a launch day, a lucky post, or an audience you don't have.

Distribution has become one of the biggest bottlenecks in software. **Getuser exists to remove it.**

<br>

## Two people with the same problem. They never meet.

> **Sunday, 23:47.** Maya ships **Pinefind**, a local code search CLI.
> Monday, she stares at her npm page. `212 downloads · 0 conversations`. She can't tell if anyone needed it.
>
> **Same week.** A team opens GitHub thread `#128`: *"We need code search that never leaves our network."*
> 14 comments. No answer. They've never heard of Pinefind.

One built the fix. The other is looking for it — in words the first one would never search for.

Maya calls Pinefind a *semantic indexing engine*. The team never says "indexing". They say *their code can't leave the office*. Keyword tools look for "Pinefind" or "semantic indexing" and find nothing. **Getuser understands what the person needs, and checks your product really does it:**

| Their words | Your product |
| --- | --- |
| *"Our source code can't leave the office."* | Indexing and inference run 100% locally |
| *"I don't know what the function is called."* | Search by what code does, not its name |
| *"We have 40 repositories."* | One query across every repo |

**You should have met. Now you do.** Getuser finds the person, explains why they fit, drafts an honest first reply — and sends nothing without you.

<br>

## Deployment became infrastructure. Distribution is next.

You can build, ship worldwide, take payments and watch production without leaving your workflow. Then finding users turns into a second job, done somewhere else, by a different kind of person.

Every step of shipping software got its infrastructure. Except one.

```text
✓ Source control          git push
✓ Continuous integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

We think distribution should be a **native property of software** — programmable, continuous, measurable, versionable, and part of the development lifecycle. As natural as a `package.json`, a `Dockerfile` or a CI file.

**You build it. You run it. You distribute it.**

<br>

---

## Not a launch. A loop that runs with every release.

A launch is a single day. Getuser is a loop. Every release can unlock an audience. Every objection can become a future opportunity. Every learning shapes what you build next.

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   you       you        getuser       getuser    getuser     getuser          you        getuser       you
```

| Step | Who | What happens |
| --- | --- | --- |
| **Understand** | Getuser | Reads your code, README and release notes. Builds a living profile of what the product actually does — and what it doesn't yet. |
| **Discover** | Getuser | Listens to public conversations on GitHub, Reddit, Hacker News, Stack Overflow, Discord, X and more. Finds people describing the problem — even when they never name your product. |
| **Match** | Getuser | Compares the need with real capabilities. Says so when it isn't a fit — and keeps the objection. |
| **Demonstrate** | Getuser | Proposes the proof that settles the specific doubt: a benchmark, a minimal example, a network check. |
| **Distribute** | **You** | You review, edit, approve or refuse. Nothing is sent without your decision. |
| **Learn** | Getuser | Tracks which conversations led to real usage, which sources convert and which produce noise. Feeds it back into your next release. |

### Yesterday's "not yet" becomes today's answer

> **Monday.** Getuser finds GitHub `#128`: *"Can I use this with Ollama? Our source code can't leave the office."*
> **Verdict:** partial match — **blocked** by remote inference in v1.7. **Held, not sent.** The objection is saved.
>
> **Two weeks later.** Maya ships `feat: local inference with Ollama` in v1.8.
>
> **Getuser reconnects.** The old objection is resolved by the new release. The match is now **strong**. A reply is drafted with the proof. Maya approves it.

A changelog line finds the person it was written for. That's Continuous Distribution.

<br>

## Seven ways to answer. Only one is a pitch.

A message generator always writes a message. **Getuser decides first — and saying nothing is a normal outcome.**

| Decision | What Getuser does |
| --- | --- |
| **Help** | Gives a diagnostic command without mentioning your product. |
| **Ask** | Clarifies the need — does "offline" mean no internet, or no data leaving? |
| **Show** | Shares a small reproducible example that settles the question. |
| **Recommend** | Suggests the product — **only** when an available capability meets the need. *The only pitch.* |
| **Come back later** | Keeps an objection tied to a limit that might go away in a future release. |
| **Learn** | Remembers something useful without stepping into the thread. |
| **Ignore** | Drops a surface-level match or an out-of-place intervention. |

## The right proof depends on the doubt.

Suggesting a test, running it, and knowing its result are three different things. Getuser keeps them apart.

| The doubt | The proof |
| --- | --- |
| *"Is it faster?"* | A benchmark, with method and conditions. |
| *"Does it work in my setup?"* | A minimal example in that environment. |
| *"Does my data leave?"* | A check of actual network behaviour. |
| *"How much work does it save?"* | A before / after on a real task. |

<br>

---

## The commands

| Command | What it does |
| --- | --- |
| `getuser` | What happened while you were building, and what matters today. |
| **Explore** | |
| `getuser discover` | Find people who need your product — people describing problems it solves. |
| `getuser inbox` | Review conversations and take action. Reading publishes nothing. |
| `getuser product` | See what Getuser knows about your product, and where each claim comes from. |
| `getuser learn` | See what the market is teaching you — observations, hypotheses and the next test, kept separate. |
| `getuser progress` | See your distribution progress — meaningful work over time, not message volume. |
| **Setup** | |
| `getuser sdk` | Optional: measure real product usage — what happens after the click. |
| `getuser validate` | Check `getuser.yaml` locally — distribution rules reviewed in a pull request. |
| **Preferences** | |
| `getuser notifications` | Configure your daily or weekly digest. |
| `getuser share` | Share your progress on a public page — revocable at any time. |
| `getuser logout` | Sign out. |

`getuser --help` and `getuser <command> --help` work fully offline: asking for help never authenticates, opens a browser or reads project state.

<details>
<summary><strong><code>getuser discover</code></strong> — demand, qualified against your product</summary>

<br>

```text
$ getuser discover
Discover · Pinefind                                        ● Listening
84 relevant signals · 8 worth reviewing · 4 blocked
──────────────────────────────────────────────────────────────────────
● Strong match      GitHub · #104 · 8m
  "I know what the function does. I have no idea what it's called.
   How do I find it in 40 repos?"
  Why it fits       Pinefind searches by intent.

◐ Partial match     GitHub · #128 · 12m
  "Can I use this with Ollama? Our source code can't leave the office."
  Blocked by        Remote inference in v1.7
  Saved for         A release that supports local inference
```

```sh
getuser discover            # in a TTY: follows live — persisted view first, then new events
getuser discover --once     # finite render from persisted data
getuser discover --live     # explicit follow, even when piped
getuser discover --json     # exactly one JSON document on stdout
getuser discover --live --json   # a snapshot line, then typed NDJSON events
```

Live mode resumes exactly where it left off — no gaps, no duplicates, even across a reconnect. Closing the terminal, `q` or `Ctrl+C` never stops a scan running on the server.

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — the decision space</summary>

<br>

The inbox is where distribution decisions happen: conversations that need you, replies drafted for your review, follow-ups on threads that went quiet.

Move through items, open one, **approve** the draft, **edit** it first, or **cancel** it. Editing invalidates the previous approval — what ships is what you last saw. Every mutation asks for confirmation. A bare `getuser inbox` never writes anything.

```sh
getuser inbox          # interactive review
getuser inbox --json   # inspect drafts and conversations from a script
```

> Scripted one-item decisions (`review`, `approve`, `edit`, `cancel`) are **unavailable in this version** until an approval can be bound to the exact revision you reviewed. Use the interactive inbox.

</details>

<details>
<summary><strong><code>getuser product</code></strong> — a living, correctable profile</summary>

<br>

See the claims Getuser uses to match demand, the evidence behind each claim, the limits it has learned — and which conversations are currently blocked by which limit.

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

A correction previews the diff first and is sent against the revision you actually saw. A version conflict means a re-read, never a silent overwrite.

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — what the market teaches</summary>

<br>

Which replies became conversations, which conversations became activation, which sources produce demand that converts — and which produce noise. Observations, hypotheses and the next test are kept separate.

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — the score that moves</summary>

<br>

`getuser progress` shows your distribution score, its delta against the previous window and the trend. `getuser share` publishes it on a public page — revocable at any time, uncached so revocation is real.

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — the digest</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## Distribution as Code

Your distribution rules live in the repository, in `getuser.yaml`. Your team argues about them in a pull request, like the rest of the software.

```yaml
# getuser.yaml
project: prj_8xk2
url: https://github.com/maya/pinefind

distribution:
  trigger: release        # release | manual — when distribution work starts
  approval: required      # required | auto — nothing is sent without you by default
  budget:
    monthly: 0            # free-only distribution; third-party fees can still apply

privacy:
  mode: anonymous         # anonymous | consented — for usage measured with the SDK
```

```sh
$ getuser validate
✓ getuser.yaml is valid locally
```

`getuser validate` runs entirely offline, applies the same rules as the service, and exits nonzero on errors — so it drops straight into CI. It also catches files that are well-typed but mean nothing: `approval: auto` with a zero budget is rejected, because it contradicts itself.

Configuration syncs explicitly. A pull on a second machine never silently overwrites local edits — conflicts surface, they don't resolve themselves.

<br>

## Where it listens. Where it can answer.

Getuser listens to public conversations where builders and users actually talk — **GitHub, Reddit, Hacker News, Stack Overflow, Discord, X** and more.

Answers go where they belong: an answer in a conversation, a walkthrough in a publication, a migration warning where existing users already read updates. Adapters cover developer communities (GitHub Discussions, DEV, Hashnode, Lemmy, Reddit), social and federated networks, messaging and team spaces, forums and blogs.

**Read the per-channel guides → [`docs/channels`](docs/channels/README.md)**

Provider policies, local moderators and account permissions always take precedence. A guide describes an adapter — not a promise that every provider is enabled or every account can publish.

<br>

## Built for machines, too

Nothing decorative ever reaches `stdout`. The human story lives on `stderr`; `stdout` is for your scripts.

- `--json` on every command that produces data — exactly one JSON document.
- `--live --json` streams typed NDJSON: `snapshot`, `stream_cursor`, `event`, `resync`, `revoked`, `error`.
- Honest exit codes: `0` success · `2` invalid input or validation errors · nonzero always means failure.
- Invalid flag combinations are rejected **before any network access**.
- Reading never mutates. Writing always confirms.
- `GETUSER_API` targets another server.

Every view distinguishes three states: **no data yet**, **data being fetched**, and **service unreachable**. An empty inbox is not a broken inbox. Never a spinner forever, never a fabricated number.

**Full contract → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### Where we're going

Distribution built into the places software gets made — development environments, repositories, creation platforms and AI agents — as natural as deployment is today.

```text
✓ Application created
✓ Database configured
✓ Authentication connected
✓ Payments integrated
✓ Application deployed

? Would you like me to find your first users?
  › Yes, with my permission
    Not now
```

*This is a direction, not a feature.*

<br>

---

## Ten principles for Continuous Distribution

1. **Software should reach the people who want it.** Not the people easiest to reach. The people whose day gets better.
2. **Distribution should be continuous, not a launch event.** Every release is a new chance to be found — or to be found again.
3. **Understanding real users should guide product development.** What people ask for, and what stops them, is product input.
4. **Relevance matters more than reach.** One right conversation beats a thousand impressions.
5. **Demonstration is more powerful than promotion.** Show something verifiable. Let people check the claim.
6. **Meaningful outcomes matter more than vanity metrics.** Did someone actually use it? Everything else is noise.
7. **Builders should remain in control.** Nothing is sent, published or bought without your decision.
8. **Every release is an opportunity to learn and reconnect.** Yesterday's "not yet" can become today's answer.
9. **Product development and distribution should evolve together.** One feedback loop, not two departments.
10. **Distribution should be native to software creation.** As natural as a `package.json`, a `Dockerfile` or a CI file.

Before every match, every draft and every recommendation, Getuser asks one question: ***whose life gets better if this works?*** Sometimes the honest answer is "not yet" — and then we wait for the release that changes it.

**Read the manifesto → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Why Getuser exists

> *"Distribution should be a property of software, not a privilege of those who already have an audience."*

The job doesn't end when the software works in production. The real question is whether it reaches the people who want it — and improves something for them.

> *"We're entering a world where anyone can build software. I want to make sure anyone can find users, too."*
>
> — **Daryl Eyinga**, Founder of Getuser · Senior DevOps Engineer

<br>

---

## FAQ

<details>
<summary><strong>Is this a spam bot?</strong></summary>

<br>

No. Getuser decides before it writes, and saying nothing is a normal outcome. There's no mass outreach, nothing is sent without your approval, approval is `required` by default in `getuser.yaml`, and community rules and provider policies always take precedence.

</details>

<details>
<summary><strong>Do I need an audience, an ad budget or a marketing background?</strong></summary>

<br>

No. That's the point. Getuser starts from what you already have — your code, your README, your release notes — and finds the people already describing the problem you solved.

</details>

<details>
<summary><strong>Do I have to install an SDK?</strong></summary>

<br>

No. The SDK is optional. Without it, Getuser still understands your product, finds demand and drafts replies. With it (`getuser sdk`), the loop closes on evidence: this reply led to this user who did this thing.

</details>

<details>
<summary><strong>What happens when I close my terminal?</strong></summary>

<br>

The work continues server-side, within the limits and budget you set. Next time you run `getuser`, the brief shows you what happened while you were building.

</details>

<details>
<summary><strong>Do I pay for each person found?</strong></summary>

<br>

No. There's no charge per contact and no promise of users, conversions or revenue. A search can find nothing, or conclude your product isn't a fit yet — that is still work, and an honest result.

</details>

<details>
<summary><strong>Can I control background usage?</strong></summary>

<br>

Yes: a daily work cap in credits, consumption tracking per project, a pause switch and alerts. Automatic top-up is a separate permission you grant explicitly, with a monthly spending cap.

</details>

<br>

## Community &amp; support

- **Watch it in action** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **Support the launch** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **Bugs and feature requests** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **The short tour, offline** — `getuser --help`
- **In doubt about your setup** — `getuser validate`
- **Contributing** — [CONTRIBUTING.md](CONTRIBUTING.md) · **Releases** — [CHANGELOG.md](CHANGELOG.md)
- **Brand assets** — [getuser.io/brand](https://getuser.io/brand)

If Getuser helped one of your releases find the person it was written for, **[star the repo](https://github.com/polymerix-labs/getuser-cli)** — it's how other builders find it too.

<br>

## License

[MIT](LICENSE) © Polymerix Labs Ltd

<br>

<p align="center">
  <a href="https://getuser.io">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://getuser.io/brand/getuser-logo-dark.svg">
      <img alt="getuser" src="https://getuser.io/brand/getuser-logo-light.svg" height="28">
    </picture>
  </a>
</p>

<p align="center">
  <strong>You build it. You run it. You distribute it.</strong><br>
  <sub>Every great product deserves a chance to find its users.</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
