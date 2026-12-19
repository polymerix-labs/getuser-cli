<p align="center">
  <b>🇬🇧 English</b> · <a href="docs/README.fr.md">🇫🇷 Français</a> · <a href="docs/README.es.md">🇪🇸 Español</a> · <a href="docs/README.pt.md">🇧🇷 Português</a> · <a href="docs/README.de.md">🇩🇪 Deutsch</a><br>
  <a href="docs/README.ja.md">🇯🇵 日本語</a> · <a href="docs/README.zh.md">🇨🇳 简体中文</a> · <a href="docs/README.ko.md">🇰🇷 한국어</a> · <a href="docs/README.hi.md">🇮🇳 हिन्दी</a> · <a href="docs/README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="docs/getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="#commands"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/dreynxt/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/dreynxt/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

<p align="center">
  <strong>You build it. You run it. You distribute it.</strong><br>
  Find your first users without leaving your terminal.
</p>

**Getuser is a distribution tool for developers.** It looks for people already asking for what you built, plans how to reach them and learns from what they do next.

**What if the pull request that ships a feature also said how to get it into people's hands?**

```yaml
# getuser.yaml
project: prj_example
distribution:
  test: true             # Compare eligible channels
  budget:
    monthly: 0           # Stay on free channels
  approval: required     # Let me review each plan
```

That's [**Distribution as Code**](#distribution-as-code). You set the rules in Git. Getuser works out where to participate, whether a reply would help more than a new post, and what to try next.

```sh
npm install -g getuser-cli
```

Requires Node.js 20+ and npm. Run `getuser` inside your project to start.

<p align="center">
  <a href="#quickstart"><b>Quickstart</b></a> · <a href="#channels">Channels</a> · <a href="#walkthrough">Walkthrough</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#measurement">Measurement</a><br>
  <a href="#controls">Controls</a> · <a href="#commands">Commands</a> · <a href="#automation">Automation</a> · <a href="#troubleshooting">Troubleshooting</a>
</p>

## Quickstart

AI made it possible to build a product in a weekend. **Your first user might have spent that same weekend asking for it** in a thread you'll never see. You shouldn't need a second profession to find that thread.

```console
$ getuser
  ▲ getuser
  You build it. You run it. You distribute it.

  Find your first users without leaving your terminal. Start in your project
  to see who might need it, where they're asking for help, and what to do
  next.

    getuser init   run it inside your project — about 30 seconds
```

Start with `getuser init`. It signs you in, registers this project and creates `getuser.yaml`. Then ask for a plan. No new release, ad budget or tracking code required to get started with an AI-enabled service.

**Already set up?** Run `getuser` again for the current project status and next step. It won't publish anything.

> **What runs where:** The CLI, help and YAML validation work locally. Sign-in, planning, measurement and delivery require a running Getuser service. Terminal examples are adapted from CLI runs with simulated API responses and a fictional channel named `demo`. IDs, URLs and results are illustrative. Some output is shortened.

## Two terminals, one problem

Imagine you just shipped a tool that tests database backups.

**Your terminal, Sunday night**

```console
$ backup-check latest
✓ Restored into a disposable database
✓ All 38 tables readable
```

**In a community you haven’t joined, three hours earlier**

> Our backups have been green for six months. My manager just asked how long a restore would take. I have no idea. How do you test this without touching production?

Neither of you knows the other exists. **That's the part of shipping we forgot to automate.**

Here's how a distribution plan could play out:

| What the agent notices | What to do about it |
| --- | --- |
| Your README says “automated backup validation.” The person says “how long would a restore take?” | Look for people rehearsing a recovery, not people shopping for backup software. |
| There's an active thread and your account is new to the community. | Help in the thread. Skip the launch announcement. |
| Someone asks whether the test needs production credentials. | Answer that before looking for another audience. |
| People try the web demo but keep hitting errors. | Hold the next launch. Fix the demo. |

**A useful first reply might not even contain a link.**

> Restore yesterday's backup into an isolated database with no route to production. Start the clock before you download it. Stop when your app can read a record you know should be there. If you only time the import, you'll miss the wait for the backup to arrive.

If you recommend your tool, say you built it. A good reply should still be useful if the reader never clicks.

Now imagine the follow-up: *“Can I run this on a copy without giving you access to my database?”* That might be the opening line of your docs. It might also be the reason you build an offline mode.

**That's Continuous Distribution.** The same conversation changes how you reach the next user and what you ship for them.

<details>
<summary><strong>Why this belongs in the terminal</strong></summary>

When you build an internal tool, your first user might sit one desk away. You can watch them get stuck, change the tool, and walk back over to see whether it helped.

Ship the same tool as an open source project and you lose that desk. You still have the code, the tests and the deployment pipeline. What's missing is the short walk back to the person you built it for.

That's the distance `getuser` is here to close.

</details>
## Channels

Choose a destination to see **what Getuser can do there**, how to connect it, which rules to check and what to measure. Not every channel supports discovery, replies or engagement metrics.

| Destination | Channels |
| --- | --- |
| Developer communities | [DEV Community](docs/channels/devto.md) · [GitHub Discussions](docs/channels/github-discussions.md) · [Hashnode](docs/channels/hashnode.md) · [Lemmy](docs/channels/lemmy.md) · [Reddit](docs/channels/reddit.md) |
| Social networks | [Bluesky](docs/channels/bluesky.md) · [Facebook Pages](docs/channels/facebook.md) · [Instagram](docs/channels/instagram.md) · [LinkedIn](docs/channels/linkedin.md) · [Pinterest](docs/channels/pinterest.md) · [Stocktwits](docs/channels/stocktwits.md) · [Threads](docs/channels/threads.md) · [TikTok](docs/channels/tiktok.md) · [VK](docs/channels/vk.md) · [X](docs/channels/x.md) |
| Federated networks | [Mastodon](docs/channels/mastodon.md) · [Misskey](docs/channels/misskey.md) · [Pixelfed](docs/channels/pixelfed.md) · [Friendica](docs/channels/friendica.md) · [diaspora*](docs/channels/diaspora.md) |
| Messaging and team spaces | [Discord](docs/channels/discord.md) · [Slack](docs/channels/slack-community.md) · [Telegram](docs/channels/telegram.md) · [WhatsApp Business](docs/channels/whatsapp.md) · [LINE](docs/channels/line.md) · [Matrix](docs/channels/matrix.md) · [Zulip](docs/channels/zulip.md) · [Mattermost](docs/channels/mattermost.md) · [Rocket.Chat](docs/channels/rocketchat.md) |
| Forums | [Discourse](docs/channels/discourse.md) · [XenForo](docs/channels/xenforo.md) · [NodeBB](docs/channels/nodebb.md) · [Flarum](docs/channels/flarum.md) · [Vanilla Forums](docs/channels/vanilla-forums.md) · [Invision Community](docs/channels/invision.md) |
| Blogs and publications | [WordPress](docs/channels/wordpress.md) · [WriteFreely](docs/channels/writefreely.md) · [Tumblr](docs/channels/tumblr.md) · [Blogger](docs/channels/blogger.md) |
| Commerce and automation | [Etsy](docs/channels/etsy-api.md) · [IFTTT](docs/channels/ifttt.md) |
| Retired | [Guilded](docs/channels/guilded.md) |

[Browse all channel guides](docs/channels/README.md) · Names reflect adapters in the service, not verified live access.

## Walkthrough

### 1. Connect your project

Run this from the project root. Getuser detects the manifest and Git remote locally, then sends the project name and URL to the service. Check that the remote URL is safe to share.

```console
$ getuser init
  ▲ getuser
  You build it. You run it. You distribute it.

  Let me look around  this stays on your machine
  You're shipping backup-check — a command-line tool.
  example.org/backup-check and README.md — that is everything I need to work
  out who this is for. You never fill a form.

  ✓ getuser.yaml written — your distribution rules, in Git with your code.

    budget    EUR 0     free places only, until you raise it
    approval  required  nothing goes out without your yes
    test      off       one place at a time

  Before I plan — tell me what already happened
  Have you already distributed yourself — posts, listings, communities? [y/N]

  Then we start from zero: the plan earns presence first, launches second.

    getuser plan   your distribution plan
```

The one question matters: a project nobody has heard of gets a different plan from one that was already shared somewhere. Answer `y` and Getuser records where under `distribution.history`. Press Enter to skip it. A second `init` leaves the existing file alone.

<details>
<summary><strong>Sign in and sign out</strong></summary>

```console
$ getuser login
  Sign in
  Your browser is opening https://example.org/device
  Confirm this code there:  DEMO-1234
  Waiting for you in the browser…
  ✓ Signed in   token stored in ~/.config/getuser, readable only by you

$ getuser logout
  ✓ Signed out — the local token is gone. Your projects and runs are untouched.
```

</details>

| Situation | What to do |
| --- | --- |
| No Git remote | Use `getuser init --url https://example.org` with your public project page instead of plain `init`. |
| Skip the interview | Use `getuser init --non-interactive` or `--yes`. Sign-in can still require a browser. |
| Browser didn't open | Visit the printed URL and confirm the code there. Don't share the code. |
| Switch accounts | `getuser logout` removes the local token, not your projects, runs or provider connections. Then sign in again. |

### 2. Get your distribution plan

`plan` needs no connected account. It syncs `getuser.yaml`, reads the product, looks for people who have the problem right now, and writes a plan: who needs this, where they are, what to do each week, and what to keep doing afterwards. Nothing is published.

```console
$ getuser plan
  ▲ getuser
  You build it. You run it. You distribute it.

  ⠹ Looking for people asking for it 12s

  backup-check
  Restores your latest backup in isolation and tells you if the data is readable.

  Where you stand  new project
  Nobody knows this exists and your accounts have no standing yet. The plan
  earns presence first, teaches second, and launches third.

  Who needs it
  The engineer on call who has backups but has never timed a restore.

    Reddit · r/selfhosted   People who run their own databases ask here
    Hacker News · Show HN   Builders who try tools the day they appear
    DEV                     Where a reproducible walkthrough gets read

  House rules  what gets a newcomer removed or ignored
    Reddit        Each subreddit has its own rules; most remove promotion
                  from accounts with no history there.
    Hacker News   Show HN is for things people can try. Plain title, no
                  superlatives, and stay to answer every comment.
    DEV           Teach something reproducible; bare announcements sink.
                  Disclose AI-assisted writing.

  Asking for it right now  60 discussions read
    1  Ask HN: How do you know your backups actually restore?
       Hacker News · 5h ago · 14 comments

    A reply is drafted: getuser threads

  The plan  3 phases · free

  Week 1  Earn presence
  Three answers that help, no link.
    ○ Hacker News  ·  1 reply this week
      Answer the thread I bring you from Hacker News
    ◇ Reddit · r/selfhosted  ·  2 replies this week
      Answer the threads I bring you from r/selfhosted

  Week 2  Teach
  Publish the restore drill where you own the space.
    ◇ DEV  ·  1 post this week
      Write "Time your restore, not your backup" with the commands and the
      expected output

  Week 3  Launch
  One launch, in the format the place expects.
    ○ Hacker News · Show HN  ·  1 post this week
      Submit Show HN: backup-check, with what it cannot verify yet

    ◇ connect the account and I publish    ○ you post, I write it

  Habits  what keeps it alive after the launch
    every Monday    Run getuser plan: new threads, replies drafted, plan
                    updated
    every 2 weeks   Read getuser report and drop the place that brings
                    nobody

  How you'll know it works
  People who run a restore to the end, seen in getuser report.

  Before we start
    getuser connect reddit   so I can find threads there and post the
                             replies you approve
    getuser instrument       so I can see which place brings users who stay

  Accept this plan? [y/N] y

  ✓ Plan accepted. Nothing was published.

    getuser threads          1 reply ready to post
    getuser connect reddit   so I can find threads there and post the replies you approve
    getuser plan             next week — I pick up where we are
```

How to read it:

| Part | What it tells you |
| --- | --- |
| **Where you stand** | The stage decides the plan. A new project earns presence before it launches. A project already shared (`distribution.history`) builds on those places. Once the SDK measures usage, the plan follows the places that brought users. |
| **Who needs it** | The person, and the places they already use. Places depend on the audience: a consumer product is not sent to developer forums. |
| **House rules** | The rule that matters in each place. These come from Getuser's own notes per network, not from the model. See [Channels](#channels). |
| **Asking for it right now** | Discussions found during this run where someone has the problem. Getuser searches Hacker News without an account, and Reddit once you connect it. Finding none is common and is reported as such. |
| **The plan** | Each step names its place and who acts. `●` Getuser publishes after your yes. `◇` Getuser publishes once you connect the account. `○` The place has no publishing API: you post, Getuser writes. |
| **Habits** | What you repeat. Getuser does not run these on a timer: running `getuser plan` again is what finds new threads and moves the plan forward. |

Accepting stores the plan. It doesn't publish, spend or connect anything. The next `getuser plan` continues the accepted plan ("week 2 of your plan") instead of starting over. Answer `n` and nothing changes. `--yes` accepts without the prompt, and `--json` prints the full plan.

### 3. Answer the people asking

`threads` shows each discussion found by the last plan, with the reply written for it. You never search.

```console
$ getuser threads
  ▲ getuser
  You build it. You run it. You distribute it.

  1  Ask HN: How do you know your backups actually restore?
     Hacker News · 5h ago · 14 comments
     https://news.ycombinator.com/item?id=00000000
     They have nightly backups and have never restored one.

  ╭─ paste it there, as yourself ────────────────────────────────────────────╮
  │ Start the timer before the download, not at the import. Restore into an  │
  │ isolated instance and stop when the application can read a known record. │
  │ I built backup-check, which runs that drill and reports the time.        │
  ╰──────────────────────────────────────────────────────────────────────────╯

  Found 2h ago. Edit anything that doesn't sound like you — getuser plan
  looks for new ones.
```

A discussion is kept only when someone describes the problem or asks how to solve it. Launch posts by other builders are never used. Read the thread before you post: it may have been answered or closed since. Replies answer the question first and mention your product in one sentence that says you built it.

### 4. Connect the accounts the plan needs

Connect only what **Before we start** lists. The [guide for each channel](#channels) gives the provider ID, the fields and the limits. For key-based channels, use the guide's `--key` or `--set` fields.

```console
$ getuser connect reddit
  Authorize reddit
  Review the requested permissions in your browser before connecting reddit.
  https://example.org/authorize

$ getuser connections
  ▲ getuser
  Where I'm allowed to publish.

  ● reddit  oauth
```

Keep credentials out of YAML and shell history. Command arguments may be visible to other processes. Run `getuser plan` again after connecting: steps on that account move from `◇` to `●`, and Reddit is searched for threads.

### 5. Approve what goes out

When a step is Getuser's to publish, `launch` shows the exact text and asks. It sends one reply or post per account per launch. If nothing in the plan is Getuser's to publish yet, it says so and publishes nothing.

```console
$ getuser launch
  ▲ getuser
  One last look before the world sees it.

  ╭─ reddit ─────────────────────────────────────────────────────────────────╮
  │ Start the timer before the download. Restore in isolation and stop       │
  │ when your app can read a known record.                                   │
  ╰──────────────────────────────────────────────────────────────────────────╯
  Cost: nothing.

  Publish this to reddit? [y/N] y

  Publishing to reddit…
  ✓ reddit      it's live

  Publication confirmed. Check the channel's response with getuser report.

    getuser live     watch it
    getuser report   what it brought

  You can close this terminal. I keep working.
```

The preview can shorten long Markdown bodies. Use `getuser plan --json` to inspect the full `contents` and `content_hash`. `launch --plan <id> --approve <hash>` supplies the reviewed hash instead of using the one fetched at launch.

> **Confirmation matters:** `--yes` or non-interactive stdin bypasses the prompt. `--json` hides the preview but does not turn a launch into a dry run.

### 6. Follow delivery

```console
$ getuser live --watch
  ▲ getuser
  What is out there right now.

  ● demo  active  EUR 0.00 reserved · run_demo

  Your wallet: EUR 0.00 available · EUR 0.00 held for running launches.
  ● I can see — real usage is flowing in.
```

`live --watch` refreshes every five seconds. Press Ctrl+C to stop watching; it doesn't cancel a run. Omit `--watch` for one snapshot.

| State | Meaning |
| --- | --- |
| `ready` | A plan is available for review. |
| `reserved` / `queued` | Work is in progress. Publication isn't confirmed. |
| `scheduled` | Held for a future time. |
| `active` / `delivered` | The service reports the run as live or delivered. |
| `failed` | Check the run before trying another launch. |

## Distribution as Code

**Your distribution strategy has a Git history.** Six months from now, `git log -p -- getuser.yaml` can tell the next maintainer when you started testing channels, who changed the budget and which pull request introduced automatic publishing.

Imagine the backup tool now works offline. Until today, you answered questions in one community. For this release, you want to find out whether a technical walkthrough elsewhere helps more people complete a restore. Your pull request changes one line:

```diff
 distribution:
   budget:
     monthly: 0
-  test: false
+  test: true
```

The reviewer can see exactly what changes: **try more channels, keep spending at zero**. The plan still depends on connected accounts and eligible destinations. This is a request to compare channels, not a promise of three placements.

| In your repository | On the service |
| --- | --- |
| `getuser init` creates `getuser.yaml`. | Registers the project and starts reading its public context. |
| Edit the file and run `getuser validate`. | Nothing changes remotely. You can review the diff before sharing it. |
| Run `getuser plan` or `getuser release <version>`. | Receives the settings, excluding `sdk`. A Git push alone doesn't sync them. |
| Keep `approval: required` while experimenting. | A ready plan waits for an explicit launch. |

### A complete example

Here’s the offline release in one file. It records **who** you're building for, **where** you've already participated, **when** you'd like to launch, **what** you're willing to spend and **who approves** the decision.

```yaml
project: prj_example
sdk:
  token: gu_pub_example

users:
  known:
    - id: on_call
      role: On-call engineer
      problem: Needs to test recovery without sharing production access

distribution:
  history:
    - name: Local engineering meetup
      url: https://example.org/restore-drill
  test: true
  schedule:
    at: "2030-01-15T09:00:00Z"
  budget:
    monthly: 0
  approval: required
```

Use the IDs from `getuser init`, replace the example links and choose a future time. Remove `schedule` to request immediate publication on approval. `history` provides context, not permission to post or a list of mandatory destinations. Connect accounts separately.

**Before committing:** the SDK token is publishable. Keep login tokens and provider credentials out of this file. Describe a role and a problem, not an identifiable person. Avoid links to private discussions.

### Field reference

| Key | What it controls |
| --- | --- |
| `project` | Project ID on the API. Required. |
| `sdk.token` | Publishable event token, not your login or a provider secret. Optional for planning. |
| `distribution.approval` | `required` for review. `auto` allows eligible zero-cost plans to launch automatically. |
| `distribution.budget.monthly` | Budget in EUR used to cap a plan. Set `0` explicitly for free channels only. Omitting it removes this cap. Raising it does not fund the wallet. |
| `distribution.test` | Request a comparison across up to three eligible channels. Availability and planner mode can limit the number. |
| `distribution.schedule.at` | Request an ISO 8601 publication time. Verify the scheduled state in `live`. |
| `distribution.history` | Prior channels or pages from the setup interview. Recording a URL doesn't authorize an account. |
| `users.known` | Profiles you declare or pin, distinct from those inferred from sessions. |

### Validate before syncing

```console
$ getuser validate
  ✓ getuser.yaml is valid — I'll follow it as written.
```

`validate` checks local structure, not account access, credentials or destination rules. Review `git diff -- getuser.yaml` and commit the project file only after checking it for private information. `plan` and `release` sync the file without `sdk`. A Git revert won't undo a post.

### Manual review or automatic distribution

| Policy | When to use it | Effect |
| --- | --- | --- |
| `approval: required` | First run, new community, sensitive topics | Request a plan, inspect it, then explicitly launch. |
| `approval: auto` | Trusted, zero-cost distribution | The service can periodically plan and launch eligible free actions without another prompt. Paid plans are excluded from automatic launch. |

To opt in, change `approval` under the existing `distribution` key. Keep `budget.monthly: 0` if you only want free channels. **Syncing an automatic policy can cause a real publication.** To return to manual review, pause the project, restore `required`, sync with `getuser release <version>` for your actual release, and resume. Check existing runs separately.

## Measurement

### What happened in the community?

```console
$ getuser report --run run_demo
  ▲ getuser
  What each launch brought.

  demo  active · run_demo
  5 reactions   2 comments
  EUR 0.00 reserved · nothing spent
```

Omit `--run` for all runs. A provider may report views, reactions or comments, or nothing yet. A reservation isn't a final charge. Reactions aren't proof that anyone restored a database.

### What happened in the product?

```console
$ getuser instrument
  ▲ getuser
  Measure what happens after the click.

  Add this snippet once to your web app to connect visits with product usage.

  ╭─ add to your app's entry point ──────────────────────────────────────────╮
  │ import { init } from "https://api.getuser.io/sdk.js";                    │
  │ init({ id: "prj_demo", token: "gu_pub_demo" });                          │
  ╰──────────────────────────────────────────────────────────────────────────╯
  The SDK collects sessions, screens, clicks and errors. Review URLs and error
  messages for sensitive data and obtain any required consent before
  initialization. The key above is publishable; it can only send events.

  ● I can see — events are flowing and I'm learning from real usage.
```

`instrument` prints instructions; it doesn't edit your app. For a browser app, use the generated values and module URL. This example expects your app to dispatch `restore:verified` **only after a successful check**.

```html
<script type="module">
  import { init, track } from "https://api.getuser.io/sdk.js";
  init({ id: "prj_demo", token: "gu_pub_demo" });
  document.addEventListener("restore:verified", () => {
    track("action", { name: "restore_verified" });
  });
</script>
```

The SDK captures visits, UTM parameters, navigation, clicks and errors. `consent: true` changes ID storage from session to persistent; **it is not an on/off switch for collection**. Obtain necessary permissions before calling `init`. Keep sensitive data out of URLs, errors and custom events. See the [web SDK reference](https://github.com/dreynxt/getuser-web) for purchases, custom endpoints and batching.

Run `instrument` again after a visit. `waiting` means no signal yet, `receiving` means recent activity and `silent` means no signal in the last ten minutes. If needed, check the status of `POST /v1/events` in your browser.

### Who used it, and what should change?

```console
$ getuser users
  ▲ getuser
  Who actually uses what you built.

  Last 30 days: 12 sessions, 1 error.

  What I've learned about them
  ● ops  learned from usage
    On-call engineer

  Recognise one? getuser users --pin <id> makes it official.

$ getuser users --pin ops
  ✓ ops is now a declared user in getuser.yaml — I'll treat it as confirmed, not guessed.

$ getuser insights
  ▲ getuser
  What your users taught me.

  ◆ One error was reported during a restore. · web
```

Sessions aren't unique people. A learned profile is a hypothesis. Pin it only if your own conversations support it. Pinning writes `users.known` locally; the next plan or release syncs it.

### Bring the next release back to the conversation

Suppose you added offline restores after someone raised a question about database access. Register the version you actually shipped. This doesn't deploy your code.

```console
$ getuser release 1.1.0
  ▲ getuser
  1.1.0 is out. Now it gets an audience.

  Noted — 1.1.0 is on record (rel_demo). I'm reading example.org/backup-check
  to understand what you shipped and who it was built for.

    getuser plan   see what I decided — and what I wrote
```

## Controls

### Budget and credits

```console
$ getuser credits
  ▲ getuser
  Your wallet — the most I can ever spend.

  Available  EUR 0.00
  Reserved   EUR 0.00 held for running launches, released if they fail

  Empty: I use free channels only. getuser credits add 20 opens paid reach.
```

`getuser credits add 20` requests a EUR 20 top-up and can open checkout. It's a financial action, not a balance check. A funded wallet and a nonzero budget are separate decisions. Keep a zero ceiling for free-only plans.

### Pause and resume

```console
$ getuser pause
  ✓ Pausing the whole project — I plan nothing new until getuser resume.

$ getuser resume
  ✓ Resumed — I'm allowed to plan again.
```

`getuser pause --run <id>` targets one run instead. `resume` is project-wide. Pausing doesn't retract a public reply, delete data or reverse spend.

## Commands

| Task | Command | Result |
| --- | --- | --- |
| Orient | `getuser` | Project status and next action |
| Set up | `getuser init [--url <url>]` | Register a project and write YAML |
| Sign in or out | `getuser login` · `getuser logout` | Manage the local session |
| Check config | `getuser validate` | Local validation; exit code 2 for invalid config |
| Connect | `getuser connect <provider>` | Browser authorization or credential instructions |
| Inspect access | `getuser connections` | Connected accounts by provider |
| Record a version | `getuser release <version>` | Sync config and register a release |
| Plan | `getuser plan [--yes]` | Write the distribution plan, then accept or decline it |
| Reply | `getuser threads` | Discussions found by the last plan, each with a drafted reply |
| Approve | `getuser launch [plan-id]` | Publish what the plan lets Getuser publish, after your yes |
| Monitor | `getuser live [--watch]` | Runs, ready plans, wallet and SDK status |
| Measure | `getuser report [--run <id>]` | Results and costs by run |
| Integrate | `getuser instrument` | Display SDK setup and signal status |
| Learn | `getuser users [--pin <id>]` | Inspect profiles or save one to YAML |
| Investigate | `getuser insights` | Usage observations and sources |
| Budget | `getuser credits` · `getuser credits add <EUR>` | Inspect balance or start a top-up |
| Control | `getuser pause` · `getuser resume` | Pause or resume project activity |
| Help | `getuser --help` · `getuser --version` | Local usage and version |
## Automation

JSON goes to stdout; human-readable status goes to stderr. For example:

```console
$ getuser connections --json
{
  "connections": [
    {
      "provider": "demo",
      "kind": "oauth"
    }
  ]
}
```

| Need | Interface |
| --- | --- |
| Validate in CI | Use plain `getuser validate` for an exit-code gate. With `--json`, inspect the `errors` array yourself. |
| Read state | `connections`, `live`, `report`, `users` and `insights` support `--json`. Use `getuser live --json` for a single project status snapshot. |
| Record changes | `release`, `plan`, `launch`, `pause` and `resume` support `--json`. Their side effects still apply. Check the plan's `state`, not just the exit code. |
| Configure the service | `GETUSER_API` overrides `https://api.getuser.io`. Use only a trusted endpoint: authenticated requests include your local token. |
| Script setup | `GETUSER_INTERVIEW=1` enables the interview on piped input. Use `--non-interactive` to skip it. |
| Plain logs | `NO_COLOR=1` disables color and animations. `GETUSER_NO_MOTION=1` or `CI=1` disables animations. |

## Troubleshooting

| Symptom | Next step |
| --- | --- |
| `getuser` not found | Check Node.js 20+, Git and npm's global executable directory on `PATH`. Use the full Git install command above, not `npm install -g getuser`, which names a different package. |
| `Could not reach Getuser` | Check connectivity and `GETUSER_API`. A successful CLI install doesn't provision a backend. |
| `no_connected_channel` | Inspect `connections`, authorize a matching provider and replan. |
| `product_understanding_pending` | Check that the URL is reachable, wait for analysis and retry. |
| `no_usage_signal_yet` | Without an AI model the fallback needs usage data. Verify the SDK. |
| `high_error_rate` | Inspect `insights` and fix the product before sending more people. |
| `over_budget` / `insufficient_balance` | Check the cap and available credits separately. Don't raise either unless you intend to spend. |
| No ready plan | Check `live`. A plan may be blocked, already launched or waiting for analysis. |

**Exit codes:** `0` completed command (not necessarily a ready plan), `2` usage or validation error, `3` authentication or permissions, `4` conflict or unmet precondition, `5` service, network or unexpected error.

<details>
<summary><strong>Check the installed version and offline help</strong></summary>

```console
$ getuser --version
getuser 0.1.0

$ getuser --help
  ▲ getuser
  You build it. You run it. You distribute it.

  Start
    getuser        where things stand and what to do next
    getuser init   set up this project (once)
  …
```

</details>

To update, repeat the installation command. To remove the CLI, run `npm uninstall -g getuser-cli`. This doesn't delete remote projects. For local development, run `npm ci` in a checkout and use `npm run dev -- --help`.

## Contributing

Bring a distribution decision the agent got wrong. Include the CLI version, a redacted project description, what it suggested and what a useful next step would have been. Leave out tokens, private threads and personal information.

[CLI source](src/index.ts) · [Web SDK](https://github.com/dreynxt/getuser-web) · [MIT license](LICENSE)
