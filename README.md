<p align="center">
  <a href="https://getuser.io/"><img src="docs/getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">Find the people already asking for what you built.</h1>

<p align="center">
  <strong>Distribution for developers, from the terminal.</strong><br>
  Getuser finds relevant questions, drafts replies for review and shows which conversations lead to product usage.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">Website</a> · <a href="#quickstart">Documentation</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#the-first-conversation">Demo</a> · <a href="docs/channels/README.md">Channels</a> · <a href="#commands">Commands</a> · <a href="#measure-activation">Measurement</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Latest npm version" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#quickstart"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="Web SDK for measuring activation" src="https://img.shields.io/badge/Web_SDK-Measure_activation-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="Search YouTube for getuser-cli" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Share Getuser on Reddit" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Search Product Hunt for Getuser" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · Run inside your project. [Private repo? Read this first.](#quickstart)

Sign in once to explore demand. No publishing account, tracking SDK or ad budget needed to start.

## Distribution as Code

**Ship a feature and the experiment to find its first users in the same pull request.**

Getuser creates `getuser.yaml` in your project. Keep your generated ID and SDK settings. Review the rules just like code:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # Review first
  budget:
    monthly: 0        # EUR 0
  test: true          # Compare channels
```

With `test: true`, you can compare eligible channels while keeping manual review and a **€0 budget**. With [activation tracking](#measure-activation), you can answer a better question than “Which post got more likes?” **Which one brought people who used the feature?**

| Where you are | Start here | A useful result |
| --- | --- | --- |
| Validating an idea | `getuser discover` | The words people use to describe the problem. |
| Launching an open source project | `getuser threads` | A specific question you can answer, with a draft to review. |
| Running a SaaS | `getuser insights` | Evidence about which sources lead to activation, once [measurement](#measure-activation) is in place. |
| Splitting time between projects | `getuser portfolio` | A comparison that shows how much data each recommendation rests on. |

<details>
<summary><strong>How to validate, sync and change your rules</strong></summary>

Run `getuser validate` locally, then review `git diff -- getuser.yaml`. Validation checks the file, not account permissions. A Git push alone doesn't sync settings. When you record a shipped version, `getuser release <version>` sends the configuration without the `sdk` block, along with the Git remote.

| Setting | What changes |
| --- | --- |
| `distribution.approval` | Review is the default. `auto` can publish eligible free actions without another prompt. |
| `distribution.budget.monthly` | The EUR spending ceiling. Raising it doesn't fund your wallet. |
| `distribution.test` | `true` requests a comparison. Actual destinations depend on channel capabilities and access. |
| `distribution.schedule.at` | Request a publication time in ISO 8601 format. Check the resulting run with `getuser live`. |
| `distribution.history` | Give context about previous posts. A URL doesn't authorize an account. |
| `users.known` | Record confirmed roles and problems. Leave out personal details. |

Keep login tokens and provider keys out of Git. Use `getuser connect <provider>` for channel access. The SDK token is a publishable event key, not your login.

</details>

## The first conversation

You just shipped **“two-way calendar sync.”** You could spend the evening writing a launch post. Or you could find this question:

> My clients keep booking me at the same time. Can I block time on both calendars without either client seeing who else I work for?

The freelancer isn't searching for *two-way sync*. They're trying to protect a client relationship.

Here's the CLI with a fictional thread and draft, shortened for clarity:

```console
$ getuser threads

  1 conversation deserves attention:
    · Can I block time across two client calendars privately?
      reddit · 2h ago

  Replies drafted — your yes sends each:

  1  reddit · r/freelance · act_demo
  ╭─ reply ─────────────────────────────────────────────────────────╮
  │ Try sharing availability only. Create an event called “Private  │
  │ test” and check the second calendar as a guest. Can you see the │
  │ title or the meeting link, or just “Busy”?                      │
  ╰─────────────────────────────────────────────────────────────────╯
```

The draft doesn't even need a link. Read the original thread, check the community rules and make sure the advice holds for those calendars. If you mention your tool, say you built it.

Now imagine the follow-up: *“Does it also hide the meeting link when someone reschedules?”*

That's a regression test, a line for your docs and a reason to get back to one person when you ship. Once you've verified the behavior, it might even change the first sentence on your homepage:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**One conversation just gave you a test case, a better pitch and someone to follow up with.**

## Quickstart

### 1. Check what Getuser understood

**Check your Git remote before setup.** Getuser sends the project name and URL to the service. Sync can also send the Git remote, even with a different `--url`. To share only a public product page, start in a folder without a Git remote and use `getuser onboard --url https://example.com` with your own URL.

Run `getuser` and sign in through the browser. Getuser reads local project metadata, links the folder through `getuser.yaml` and shows its understanding of your product.

At the profile prompt, **`y` confirms, `e` pauses for corrections, Enter stops**. Run `getuser` again to resume. You can skip channel setup for now.

```sh
getuser product       # Capabilities, limitations and unverified claims
getuser discover      # Last scan and recent signals
getuser inbox --unread
```

For our calendar tool, the key distinction is whether it copies meeting details or only marks time as busy. Check that before trusting a draft.

### 2. Give it the time you actually have

```sh
getuser today --minutes 15
```

`today` selects tasks that fit your time, in order, with a reason for each. The default is 30 minutes. On a quiet day, this is a perfectly good result:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

Close the terminal. Discovery runs on the service between sessions. Tomorrow, `getuser` opens your brief: ready tasks, drafts, unread items and active runs. Use `getuser tasks` for the whole board, including work waiting on a dependency such as a linked GitHub pull request.

### 3. Decide what deserves a reply

```sh
getuser threads          # Read the conversation list and draft previews
getuser threads --json   # Inspect the full pending actions, including long drafts
getuser connections      # Check which accounts are connected
```

The terminal preview shows up to 12 lines per draft. Before approving, check the full text, target and account. [Channel guides](docs/channels/README.md) cover permissions and local rules for [Reddit](docs/channels/reddit.md), [GitHub Discussions](docs/channels/github-discussions.md), [DEV](docs/channels/devto.md), [Bluesky](docs/channels/bluesky.md) and more. Discovery, publishing and reporting support vary by provider.

| Your decision | Command |
| --- | --- |
| Leave it for later | `getuser inbox` to review or snooze |
| Drop the draft | `getuser threads --cancel <action-id>` |
| Approve one real action | `getuser threads --approve <action-id>` |
| Check whether it went live | `getuser live --watch` |

Replace `<action-id>` with the ID on the draft. **Approval queues execution. Delivery is a separate result.** Stopping the watch with Ctrl+C doesn't cancel the action.

## Measure activation

For the calendar tool, the first win is **one busy block synced without revealing private details**. A reaction on a post can't tell you whether that happened. The [Getuser Web SDK](https://github.com/polymerix-labs/getuser-web#readme) lets you record that moment.

```sh
getuser instrument       # Print the setup for this project and check incoming events
getuser insights         # Separate measured findings from hypotheses
getuser insights --json  # Include attribution by source
```

| Question | Where to look | What to do with the answer |
| --- | --- | --- |
| Did anyone respond? | `getuser report --run <run-id>` | Read provider-reported reactions, comments and cost alongside the thread. |
| Did anyone use the feature? | `getuser instrument` → `getuser insights` | Check that events are arriving before interpreting a lack of activations. |
| What's stopping adoption? | `getuser inbox` → `getuser insights` | Look for repeated objections. One question is a lead, not a trend. |
| Which project deserves my next hour? | `getuser portfolio` | Compare activations alongside sessions, signal counts and data quality. |

<details>
<summary><strong>Connect a web app to the outcome you care about</strong></summary>

Install the [browser SDK](https://www.npmjs.com/package/getuser-web) in your web app. `getuser instrument` doesn't edit your code.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// Initialize only after obtaining any required consent.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Have your app emit this only after the busy block is confirmed.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

Tracking an event and counting it as an activation are separate steps. For this example, the project's activation definition is `{"kind":"action","name":"private_conflict_blocked"}` via `PUT /v1/projects/{project_id}/activation`.

Keep client names, meeting links and event details out of analytics. Review URLs and errors too. Don't use a login token in browser code.

Tagged links can connect usage to a particular action. A helpful reply without a link can still generate feedback, but don't count a later signup as its result without supporting evidence.

</details>

### Close the loop when you ship

Suppose you tested rescheduling and fixed a leak in meeting details. Once the fix is deployed, record the version and review what changed:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` records an existing release. It doesn't deploy code. Go back to the original question with the tested behavior and any limitations. **That's a launch audience you already know how to help.**

## Commands

Run `getuser help` for the short tour. **The three views people often mix up:**

| Command | What you see |
| --- | --- |
| `getuser discover` | What people are asking across the sources scanned. |
| `getuser inbox` | What needs your attention, including replies and follow-ups. |
| `getuser threads` | Conversations and pending drafts you can approve or cancel individually. |

<details>
<summary><strong>Full command index · 31 registered commands in getuser-cli 0.10.1</strong></summary>

Run `getuser` on its own to set up, resume or see your brief. Replace values in angle brackets with your own. The index includes the commands missing from the short help screen.

| Goal | Commands |
| --- | --- |
| Sign in or clear your local session | `getuser login` · `getuser logout` |
| Set up or link a folder | `getuser onboard` · `getuser init` |
| Check the project file locally | `getuser validate` |
| Inspect the product and its claims | `getuser product` · `getuser evidence` |
| Record a version you've already shipped | `getuser release <version>` |
| Find questions and triage conversations | `getuser discover` · `getuser inbox` |
| Choose today's work or see the whole board | `getuser today` · `getuser tasks` |
| Authorize a provider or review access | `getuser connect <provider>` · `getuser connections` |
| Inspect drafts and confirm delivery | `getuser threads` · `getuser live` |
| Review results and costs | `getuser report` · `getuser credits` |
| Set up measurement and inspect usage | `getuser instrument` · `getuser users` · `getuser insights` |
| Compare projects | `getuser portfolio` |
| Review your progress and public links | `getuser progress` · `getuser share` |
| Manage digests | `getuser notifications` |
| Check recommendation membership | `getuser network` |
| Pause or resume project activity | `getuser pause` · `getuser resume` |
| Sandbox only · known routing issue in 0.10.1 | `getuser placements` |
| Deprecated · older projects only | `getuser plan` · `getuser launch` |

**Version note:** In npm `0.10.1`, some positional subcommands fall back to the list view instead of performing the requested change. This affects task creation and transitions, individual evidence operations, insight actions and network changes. The placements command also misroutes requests. Don't rely on these operations in this version.

</details>

<details>
<summary><strong>Find demand and check the evidence</strong></summary>

| Command | Use it to |
| --- | --- |
| `getuser discover --live` | Watch signals arrive. A quiet scan only describes the sources checked. |
| `getuser inbox --channel reddit` | Focus on one channel's conversations. |
| `getuser evidence` | Review the project's evidence library. |
| `getuser users` | Inspect usage and inferred profiles. Sessions aren't unique people. |
| `getuser users --pin <id>` | Save a profile you've independently confirmed to `users.known` in YAML. |
| `getuser insights` | Review who needs the product, why some don't adopt, what led to usage and what to test next. |

</details>

<details>
<summary><strong>Build a habit, get a digest, share progress</strong></summary>

`getuser progress` shows a ten-week calendar and explains the 28-day Distribution Score. Outcomes are reported separately. A higher score tells you about the work you did, not how many customers you won.

```sh
getuser notifications                         # Read preferences and the latest digest
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # Disable digests
```

To share your work, first enable the project's public space in the console. `getuser share` prints the progress page, social card and README badge links. Visibility is configurable: `getuser share --on calendar --off score,outcomes` makes the calendar public while keeping the score and outcomes hidden.

</details>

<details>
<summary><strong>Understand costs before considering paid reach</strong></summary>

`getuser credits` shows available and reserved funds. The wallet balance and the EUR budget in YAML are separate controls. Adding credits can open checkout; it isn't a balance check.

**Paid placements are currently a sandbox**, not an offer of live inventory or guaranteed reach. A real placement requires a contracted partner and separate approval of a maximum amount. A reservation holds funds; a draft is not delivery proof. An uncertain order needs reconciliation before another attempt.

</details>

<details>
<summary><strong>Explore opt-in recommendations between products</strong></summary>

`getuser network` shows participation, recommendations and measured counts. A host declares where a recommendation could appear, such as an empty state. Both products must consent before it goes live. The host also needs to integrate the [web SDK](https://github.com/polymerix-labs/getuser-web) to display it.

Matches are proposals. Either side can refuse or suspend a recommendation. Sponsored placements are labeled, and attribution uses opaque referral keys rather than passing user identities between products.

</details>

<details>
<summary><strong>Use the CLI in scripts or an existing project</strong></summary>

```sh
getuser validate              # Local check; invalid configuration exits with 2
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

On supported commands, `--json` writes data to stdout. It is **not** a dry run. For `getuser validate --json`, check the returned `errors` array. Use `NO_COLOR=1` for plain logs.

`getuser pause --run <run-id>` targets one run; `getuser resume` resumes the project. Pausing doesn't retract live posts or reverse charges.

</details>

## Help

| What you see | What to try |
| --- | --- |
| `threads` is missing or help still starts with `plan` | Check `npm ls -g getuser-cli --depth=0`, then update with `npm install -g getuser-cli@latest`. The `0.10.1` package reports an older number with `--version`. |
| `getuser` offers only `serve` and `migrate` | Your shell found the Python server. Run `npx getuser-cli@latest --help` or deactivate the Python environment. |
| No Git remote | Run `getuser onboard --url https://example.com` with your public project URL during setup. |
| No conversations yet | Check `getuser product`, then `getuser discover` for the last scan. Check source access with `getuser connections`. |
| `Could not reach Getuser` | Help and validation work locally. Sign-in, discovery and reporting require the service. `GETUSER_API` defaults to `https://api.getuser.io`; only use an endpoint you trust with your token. |

## Try it on the feature you just shipped

Pick one question your feature answers. Run `getuser` in the project, then `getuser discover`. If the words people use are better than the ones in your README, start there.

[Get the CLI](https://www.npmjs.com/package/getuser-cli) · [Channel guides](docs/channels/README.md) · [Web SDK](https://github.com/polymerix-labs/getuser-web#readme) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](LICENSE)

<details>
<summary>Other languages · earlier editions</summary>

These translations still describe the older plan-based workflow. Use the English guide for current commands.

[Français](docs/README.fr.md) · [Español](docs/README.es.md) · [Português](docs/README.pt.md) · [Deutsch](docs/README.de.md) · [日本語](docs/README.ja.md) · [简体中文](docs/README.zh.md) · [한국어](docs/README.ko.md) · [हिन्दी](docs/README.hi.md) · [العربية](docs/README.ar.md)

</details>
