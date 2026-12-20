<p align="center">
  <img src="docs/getuser.svg" width="520" alt="Getuser — Distribution as Code">
</p>

<h1 align="center">Find the people already asking for what you built.</h1>

<p align="center">
  Getuser brings relevant conversations to your terminal, drafts a useful reply,<br>
  and helps you see which conversations turn into product usage.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Latest npm version" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-14765c"></a>
</p>

```sh
npm install -g getuser-cli
getuser
```

Run inside your project with **Node.js 20+**. Start with manual review and a **€0 channel budget**. You can skip connecting a publishing account and try discovery without installing a tracking SDK.

<p align="center">
  <a href="#the-first-conversation">See an example</a> · <a href="#quickstart">Quickstart</a> · <a href="#did-it-work">Measurement</a> · <a href="docs/channels/README.md">Channels</a> · <a href="#field-guide">Commands</a> · <a href="#help">Help</a>
</p>

## The first conversation

You just shipped a calendar tool. Your README says **“two-way calendar sync.”**

Somewhere in a forum, a freelancer writes:

> I have two clients. Both use their own calendars. How do I stop one client booking over the other without either of them seeing who I work for?

They might never search for *two-way calendar sync*. And you might never think to search for *who I work for*.

**That gap is where Getuser looks.** Here's how the conversation could land in your terminal. The project, thread and IDs in this example are fictional.

```console
$ getuser threads

  1 conversation deserves attention:
    · How do I block time across two client calendars privately?
      reddit · 2h ago

  Replies drafted — your yes sends each:

  1  reddit · r/freelance · act_demo
  ╭─ reply ──────────────────────────────────────────────────────────╮
  │ Try sharing availability only. Create a test event called         │
  │ “Private test” and check the second calendar as a guest.          │
  │ You should see “Busy”, with no title, attendees or meeting link.  │
  ╰──────────────────────────────────────────────────────────────────╯
```

The draft doesn't even need a link. Read the original thread, check the community rules and make sure the advice holds for those calendars. If you mention your tool, say you built it.

Now imagine the follow-up: *“Does it also hide the meeting link when someone reschedules?”*

That's a regression test, a line for your docs and a reason to get back to one person when you ship. It might even change the first sentence on your homepage:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

You can learn that before spending anything on ads.

## Quickstart

### 1. Check what Getuser understood

Run `getuser` from the repository you want to work on. Sign in through the browser. The CLI reads local project metadata, sends the project name and URL to the Getuser service, and links the folder through `getuser.yaml`.

**Check your Git remote before setup.** Getuser can send the remote URL when it syncs a new project, even if you supplied a different product URL. To use only a public product page, start in a folder without a Git remote and run `getuser onboard --url https://example.com` with your own URL.

At the profile prompt, **`y` confirms, `e` pauses for corrections, Enter stops**. Run `getuser` again to resume. You can skip channel setup for now.

```sh
getuser product       # Capabilities, limitations and unverified claims
getuser discover      # Last scan and recent signals
getuser inbox --unread
```

Check the profile for the distinction that matters: does the calendar tool copy event details, or only mark time as busy? Fix a mistaken assumption before using a draft based on it.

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

## Did it work?

For the calendar tool, a useful first outcome is **one private conflict blocked**. A reaction on a post can't tell you whether that happened.

| Question | Where to look | What to do with the answer |
| --- | --- | --- |
| Did anyone respond? | `getuser report --run <run-id>` | Read provider-reported reactions, comments and cost alongside the thread. |
| Did anyone use the feature? | `getuser instrument` → `getuser insights` | Check that events are arriving before interpreting a lack of activations. |
| What's stopping adoption? | `getuser inbox` → `getuser insights` | Look for repeated objections. One question is a lead, not a trend. |
| Which project deserves my next hour? | `getuser portfolio` | Compare activations alongside sessions, signal counts and data quality. |

<details>
<summary><strong>Connect a web app to the outcome you care about</strong></summary>

`getuser instrument` prints the project-specific setup and checks for incoming events. It doesn't edit your app. With the [Getuser Web SDK](https://github.com/polymerix-labs/getuser-web) installed, a browser integration could look like this:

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

## Distribution as Code

Keep the rules next to the product. In the generated `getuser.yaml`, keep your project ID and SDK settings and review the existing `distribution` block:

```yaml
distribution:
  approval: required
  budget:
    monthly: 0
  test: false
```

Want to compare channels? The whole proposal can fit in a pull request:

```diff
-  test: false
+  test: true
```

The spending ceiling stays at zero. Review stays manual. The change requests a comparison where eligible channels exist.

- **Validate locally** with `getuser validate`. A Git push alone doesn't sync the file. `getuser release <version>` sends the configuration without the `sdk` block, along with the Git remote.
- **Keep secrets out of Git.** Use `getuser connect <provider>` for account access. Recording a prior channel under `distribution.history` doesn't authorize it.
- **Choose automation deliberately.** `approval: auto` can publish eligible free actions without another prompt. `getuser pause` pauses the project; it doesn't retract live posts or reverse charges.

## Field guide

You can do the daily work with `getuser`, `getuser today` and `getuser inbox`. Open the sections below when you need more.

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

`getuser init` links a project folder. `getuser login` and `getuser logout` manage the local session. `getuser pause --run <run-id>` targets one run; `getuser resume` resumes the project. Older projects may still expose `plan` and `launch`. For continuous projects, start with `inbox` and `threads`.

</details>

## Help

| What you see | What to try |
| --- | --- |
| `getuser` offers only `serve` and `migrate` | Your shell found the Python server. Run `npx getuser-cli@latest --help` or deactivate the Python environment. |
| No Git remote | Run `getuser onboard --url https://example.com` with your public project URL during setup. |
| No conversations yet | Check `getuser product`, then `getuser discover` for the last scan. Check source access with `getuser connections`. |
| `Could not reach Getuser` | Help and validation work locally. Sign-in, discovery and reporting require the service. `GETUSER_API` defaults to `https://api.getuser.io`; only use an endpoint you trust with your token. |

[Install or update on npm](https://www.npmjs.com/package/getuser-cli) · [Channel guides](docs/channels/README.md) · [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](LICENSE)

<details>
<summary>Other languages · earlier editions</summary>

These translations still describe the older plan-based workflow. Use the English guide for current commands.

[Français](docs/README.fr.md) · [Español](docs/README.es.md) · [Português](docs/README.pt.md) · [Deutsch](docs/README.de.md) · [日本語](docs/README.ja.md) · [简体中文](docs/README.zh.md) · [한국어](docs/README.ko.md) · [हिन्दी](docs/README.hi.md) · [العربية](docs/README.ar.md)

</details>
