<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <b>🇯🇵 日本語</b> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">あなたが作ったものを、すでに求めている人を見つけよう。</h1>

<p align="center">
  <strong>開発者のためのディストリビューション。ターミナルから。</strong><br>
  Getuser は関連する質問を見つけ、レビュー用の返信ドラフトを作成し、どの会話がプロダクトの利用につながったかを示します。
</p>

<p align="center">
  <strong><a href="https://getuser.io/">ウェブサイト</a> · <a href="#クイックスタート">ドキュメント</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#最初の会話">デモ</a> · <a href="channels/README.md">チャネル</a> · <a href="#コマンド">コマンド</a> · <a href="#アクティベーションを測る">計測</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="最新 npm バージョン" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#クイックスタート"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI ステータス" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="MIT ライセンス" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="アクティベーション計測用 Web SDK" src="https://img.shields.io/badge/Web_SDK-アクティベーション計測-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="YouTube で getuser-cli を検索" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Reddit で Getuser を共有" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Product Hunt で Getuser を検索" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · プロジェクト内で実行。[プライベートリポジトリ？ まずこれを読んでください。](#クイックスタート)

ログインは一度だけ。投稿アカウント、トラッキング SDK、広告予算なしで始められます。

## Distribution as Code

**機能と、その最初のユーザーを見つける実験を、同じプルリクエストでリリースする。**

Getuser はプロジェクトに `getuser.yaml` を作成します。生成された ID と SDK 設定はそのままに。ルールはコードと同じようにレビューします：

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # まずレビュー
  budget:
    monthly: 0        # EUR 0
  test: true          # チャネルを比較
```

`test: true` で、手動レビューと **0 ユーロの予算**を保ちながら対象チャネルを比較できます。[アクティベーション計測](#アクティベーションを測る)があれば、「どの投稿がいいねを多く集めたか？」より良い問いに答えられます。**どれが、機能を実際に使った人を連れてきたか？**

| いまの状況 | まずここから | 得られるもの |
| --- | --- | --- |
| アイデアを検証したい | `getuser discover` | 人々が問題を表現する言葉。 |
| OSS プロジェクトをローンチ | `getuser inbox` | 答えられる具体的な質問と、レビュー用ドラフト。 |
| SaaS を運営中 | `getuser learn` | [計測](#アクティベーションを測る)が整った後、どの流入元がアクティベーションにつながるかの証拠。 |

<details>
<summary><strong>ルールの検証・同期・変更方法</strong></summary>

`getuser validate` と `git diff -- getuser.yaml` で設定を確認します。

| 設定 | 変わること |
| --- | --- |
| `distribution.approval` | レビューがデフォルト。`auto` は対象となる無料アクションを確認なしで公開できます。 |
| `distribution.budget.monthly` | EUR の支出上限。引き上げてもウォレットには入金されません。 |
| `distribution.test` | `true` は比較を要求。実際の宛先はチャネルの機能とアクセス次第。 |
| `distribution.history` | 過去の投稿のコンテキストを提供。URL はアカウントを認可しません。 |
| `users.known` | 確認済みの役割と課題を記録。個人情報は入れない。 |

秘密鍵は Git に保存せず、接続はコンソールで管理します。

</details>

## 最初の会話

**「双方向カレンダー同期」**をリリースしたばかり。今夜をローンチ投稿の執筆に使ってもいい。あるいは、この質問を見つけてもいい：

> クライアントからの予約が重なってしまいます。相手に他のクライアントが見えないように、2 つのカレンダー両方で時間をブロックできますか？

そのフリーランサーは*双方向同期*を探しているわけではない。クライアントとの関係を守ろうとしている。

`getuser inbox`

> Try sharing availability only. Create an event called “Private test” and check the second calendar as a guest. Can you see the title or the meeting link, or just “Busy”?

ドラフトにリンクすら必要ありません。元のスレッドを読み、コミュニティのルールを確認し、そのカレンダーにアドバイスが当てはまるか確かめましょう。ツールに言及するなら、自分が作ったと明記します。

返信を想像してみてください：*「リスケされたとき、ミーティングリンクも隠れますか？」*

それは回帰テストであり、ドキュメントの一文であり、リリース時にその人へ戻る理由です。動作を検証できれば、トップページの最初の一文すら変わるかもしれません：

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**一つの会話が、テストケースと、より良いピッチと、フォローアップすべき相手をくれました。**

## クイックスタート

### 1. Getuser が何を理解したか確認する

`getuser --url https://example.com`

`getuser` を実行し、ブラウザでログイン。Getuser はローカルのプロジェクトメタデータを読み、`getuser.yaml` でフォルダを紐付け、プロダクトの理解を表示します。

プロファイルの確認では、**`y` で確定、`e` で修正のため一時停止、Enter で終了**。再開は `getuser` を再度実行。チャネル設定はいまはスキップできます。

```sh
getuser product       # できること・制約・未検証の主張
getuser discover      # 直近のスキャンとシグナル
getuser inbox --unread
```

カレンダーツールの場合、重要な区別は「ミーティングの詳細をコピーするか、時間を Busy とだけ記すか」。ドラフトを信用する前に確認しましょう。

### 2. 実際にある時間だけ渡す

`getuser` で今日の概要を開きます。

### 3. 返信に値するか決める

```sh
getuser inbox
getuser inbox --json
```

対話型の受信トレイで宛先、アカウント、内容を確認します。承認は配信の証明ではありません。

## アクティベーションを測る

カレンダーツールの最初の勝利は、**プライベートな詳細を見せずに Busy ブロックが同期されること**。投稿へのリアクションではそれは分かりません。[Getuser Web SDK](https://github.com/polymerix-labs/getuser-web#readme) でその瞬間を記録できます。

```sh
getuser sdk       # このプロジェクトの設定を表示しイベント受信を確認
getuser learn         # 計測済みの知見と仮説を分ける
getuser learn --json  # 流入元別アトリビューションを含む
```

| 疑問 | どこを見る | 答えをどう使う |
| --- | --- | --- |
| 機能は使われた？ | `getuser sdk` → `getuser learn` | アクティベーションがないと解釈する前に、イベントが届いているか確認。 |
| 導入を妨げているのは？ | `getuser inbox` → `getuser learn` | 繰り返される反論を探す。一件の質問は兆候であって傾向ではない。 |

<details>
<summary><strong>Web アプリを気にする成果に接続する</strong></summary>

[ブラウザ SDK](https://www.npmjs.com/package/getuser-web) を Web アプリに導入。`getuser sdk` はコードを編集しません。

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// 必要な同意を得てから初期化する。
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Busy ブロックが確認されてからのみアプリが発行する。
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

イベントを記録することとアクティベーションとして数えることは別のステップです。この例のプロジェクトのアクティベーション定義は `{"kind":"action","name":"private_conflict_blocked"}` で、`PUT /v1/projects/{project_id}/activation` で設定します。

クライアント名・ミーティングリンク・イベント詳細はアナリティクスに入れないこと。URL とエラーも確認。ブラウザコードにログイントークンを使わないこと。

タグ付きリンクは利用と特定アクションを結びつけられます。リンクのない有用な返信もフィードバックを生み得ますが、証拠なしに後の登録をその成果に数えないこと。

</details>

### リリース時にループを閉じる

```sh
getuser product --changes
getuser inbox
```

## コマンド

```sh
getuser
getuser discover
getuser inbox
getuser learn
getuser product
getuser progress
getuser sdk
getuser validate
getuser notifications
getuser share
getuser logout
```

<details>
<summary><strong>需要を見つけ、証拠を確かめる</strong></summary>

| コマンド | 用途 |
| --- | --- |
| `getuser discover --live` | シグナル到着を観察。静かなスキャンは確認済みソースの説明のみ。 |
| `getuser inbox --channel reddit` | 1 チャネルの会話に集中。 |
| `getuser learn` | 誰が必要とし、なぜ定着しないか、何が利用を生んだか、次に試すこと。 |

</details>

<details>
<summary><strong>習慣化・ダイジェスト・進捗共有</strong></summary>

`getuser progress` は 10 週間カレンダーと 28 日の Distribution Score を説明します。成果は別途レポート。スコアが高いのはやった作業の話であり、獲得顧客数ではありません。

```sh
getuser notifications                         # 設定と最新ダイジェスト
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # ダイジェスト無効化
```

共有にはまずコンソールでプロジェクトの公開スペースを有効化。`getuser share` は進捗ページ・ソーシャルカード・README バッジのリンクを出力。可視性は設定可能：`getuser share --on calendar --off score,outcomes` でカレンダーを公開しつつスコアと成果は非公開のまま。

</details>

<details>
<summary><strong>有料リーチを考える前にコストを理解する</strong></summary>

**有料プレースメントは現在サンドボックス**であり、実在庫やリーチ保証の提供ではありません。実プレースメントには契約済みパートナーと、上限額の個別承認が必要です。予約は資金を拘束し、ドラフトは配信証明ではありません。不確かな注文は再試行前に突合が必要です。

</details>

<details>
<summary><strong>プロダクト間のオプトイン・レコメンドを探る</strong></summary>

マッチは提案です。どちら側もレコメンドを拒否・停止できます。スポンサー付きプレースメントはラベル表示され、アトリビューションはプロダクト間でユーザー ID を渡さず不透明なリファラルキーを使います。

</details>

<details>
<summary><strong>スクリプトや既存プロジェクトで CLI を使う</strong></summary>

```sh
getuser validate              # ローカル検証；不正な設定は終了コード 2
getuser --json
getuser inbox --json
```

対応コマンドでは `--json` がデータを stdout に出力。**ドライランではありません。** `getuser validate --json` では返却の `errors` 配列を確認。プレーンなログには `NO_COLOR=1`。

</details>

## ヘルプ

| 見えているもの | 試すこと |
| --- | --- |
| `getuser` に `serve` と `migrate` しかない | シェルが Python サーバーを見つけています。`npx getuser-cli@latest --help` 実行か Python 環境を無効化。 |
| Git remote がない | セットアップ時に `getuser --url https://example.com` を公開プロジェクト URL で。 |
| `Could not reach Getuser` | ヘルプと検証はローカルで動作。ログイン・探索・レポートはサービスが必要。`GETUSER_API` の既定は `https://api.getuser.io`。トークンを預けられるエンドポイントのみ使用。 |

## さっきリリースした機能で試してみる

機能が答えられる質問を一つ選ぶ。プロジェクトで `getuser`、次に `getuser discover`。人々が使う言葉が README の言葉より良ければ、そこから始めよう。

[CLI を入手](https://www.npmjs.com/package/getuser-cli) · [チャネルガイド](channels/README.md) · [Web SDK](https://github.com/polymerix-labs/getuser-web#readme) · [貢献](../CONTRIBUTING.md) · [Issue を報告](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
