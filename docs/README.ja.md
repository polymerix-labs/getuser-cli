<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <b>🇯🇵 日本語</b> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="../LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="../README.md#commands"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/dreynxt/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/dreynxt/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

# 自分で作る。自分で運用する。必要な人に、自分で届ける。

**ターミナルを離れずに、最初のユーザーを見つけよう。**

**新機能をどう届けるかも、同じプルリクエストで決めよう。** [getuser.yaml](../README.md#distribution-as-code) で無料のチャネルを比較し、公開前に計画を一つずつ承認できる。

```yaml
# getuser.yaml
project: prj_example
distribution:
  test: true
  budget:
    monthly: 0
  approval: required
```

```sh
npm install -g getuser-cli
```

AI があれば週末だけでプロダクトを作れる。でも月曜の朝から、今度はマーケティングまで一から覚えるのだろうか。`getuser` はリポジトリを手がかりに、すでにその問題で困っている人を探し、どこでどう役に立てるかを提案する。

## 「バックアップは毎日成功しています。復元には何分かかるんでしょう？」

あなたが作ったのは、バックアップを検証するツール。質問した人はまだその存在を知らない。まずは本番から隔離した環境で、ダウンロード開始から最初のデータを読み出すまでを計る方法を伝えよう。リンクがなくても役に立つ。

**Continuous Distribution** — 「データベースへのアクセス権を渡す必要はありますか？」という一言で、説明書の冒頭が変わる。次に作るべき機能も、オフラインモードだと気づくかもしれない。

## インストール

Node.js 20 以上と npm が必要。ヘルプと設定の検証はローカルで動作する。エージェントには稼働中の Getuser API が必要。

> ターミナルの実行例 · 模擬 API

### 1. `getuser init`

プロジェクト内で `getuser` を実行すると次の手順がわかる。`init` はリポジトリを検出し、ブラウザでのログイン後に `getuser.yaml` を作成する。リモートがなければ `getuser init --url https://example.org` に公開 URL を指定する。

```console
$ getuser
  ▲ getuser
  You build it. You run it. You distribute it.

  Find your first users without leaving your terminal. Start in your project
  to see who might need it, where they're asking for help, and what to do
  next.

    getuser init   run it inside your project — about 30 seconds

$ getuser init
  ▲ getuser
  You build it. You run it. You distribute it.

  Let me look around  this stays on your machine
  You're shipping backup-check — a command-line tool.
  example.org/backup-check and README.md — that is everything I need to work
  out who this is for. You never fill a form.

  Done. You are prj_demo — registered with an empty wallet, so I can spend
  nothing without you.
  I wrote getuser.yaml. Open it: every line explains itself. The three choices
  I made for you:
  …
```

### 2. [配信チャネル](channels/README.md) · `getuser plan`

`demo` は架空のチャネルです。利用するチャネルのガイドにある接続コマンドを実行してください。

```console
$ getuser connect "$CHANNEL"
  Authorize demo
  Review the requested permissions in your browser before connecting demo.
  https://example.org/authorize

$ getuser connections
  ▲ getuser
  Where I'm allowed to publish.

  ● demo  oauth

$ getuser plan
  ▲ getuser
  Let me think.

  Reading your product…
  I read README.md. You're building for developers; their first win is a
  verified restore. 3 channels reach them. One is connected, and demo gets
  this launch — for free.
  Here's the draft for review.

  There's an open question about recovery time. Answer it without a link.

  What goes out  the moment you approve
  ╭─ demo · free ────────────────────────────────────────────────────────────╮
  │ Start the timer before the download. Restore in isolation and stop       │
  │ when your app can read a known record.                                   │
  ╰──────────────────────────────────────────────────────────────────────────╯

  Say the word  nothing has been published
    getuser launch pl_demo   approve and publish · costs nothing
```

### 3. Distribution as Code

```yaml
project: prj_example
sdk:
  token: gu_pub_example

distribution:
  approval: required
  budget:
    monthly: 0
  test: false
```

生成された ID はそのまま使う。`monthly: 0` は無料のチャネル限定。`required` は承認制。`test: true` で複数チャネルの比較を依頼できる。日時は `distribution.schedule.at` に ISO 8601 形式で指定する。

```console
$ getuser validate
  ✓ getuser.yaml is valid — I'll follow it as written.
```

### 4. `getuser launch`

内容、投稿先、費用を確認する。対話モードでは Enter で中止、`y` で承認。`--yes` を付けた場合や標準入力が非対話の場合は確認が省略される。

```console
$ getuser launch pl_demo
  ▲ getuser
  One last look before the world sees it.

  ╭─ demo ───────────────────────────────────────────────────────────────────╮
  │ Start the timer before the download. Restore in isolation and stop       │
  │ when your app can read a known record.                                   │
  ╰──────────────────────────────────────────────────────────────────────────╯
  Cost: nothing.

  Publish this to demo? [y/N] y

  Publishing to demo…
  ✓ demo        it's live

  Publication confirmed. Check the channel's response with getuser report.

    getuser live     watch it
    getuser report   what it brought

  You can close this terminal. I keep working.

$ getuser live --watch
  ▲ getuser
  What is out there right now.

  ● demo  active  EUR 0.00 reserved · run_demo

  Your wallet: EUR 0.00 available · EUR 0.00 held for running launches.
  ● I can see — real usage is flowing in.

$ getuser report --run run_demo
  ▲ getuser
  What each launch brought.

  demo  active · run_demo
  5 reactions   2 comments
  EUR 0.00 reserved · nothing spent
```

### 5. `getuser insights`

`report` は投稿先の反応を表示する。Web SDK を使えばクリックと復元成功を区別できる。ユーザー像と観察結果を確認し、新バージョンを登録して次の計画を依頼しよう。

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

$ getuser users
  ▲ getuser
  Who actually uses what you built.

  Last 30 days: 12 sessions, 1 error.

  What I've learned about them
  ● ops  learned from usage
    On-call engineer

  Recognise one? getuser users --pin <id> makes it official.

$ getuser insights
  ▲ getuser
  What your users taught me.

  ◆ One error was reported during a restore. · web

$ getuser release 1.1.0
  ▲ getuser
  1.1.0 is out. Now it gets an audience.

  Noted — 1.1.0 is on record (rel_demo). I'm reading example.org/backup-check
  to understand what you shipped and who it was built for.

    getuser plan   see what I decided — and what I wrote
```

[コマンド一覧 (EN)](../README.md#commands) · [YAML (EN)](../README.md#distribution-as-code) · [getuser-web](https://github.com/dreynxt/getuser-web/blob/main/docs/README.ja.md) · [MIT](../LICENSE)
