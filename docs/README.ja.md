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

<h1 align="center">あなたが作っている間に、Getuser はユーザーを見つけます。</h1>

<p align="center">
  <strong>ビルダーのための継続的ディストリビューション。</strong><br>
  デプロイのあとの、欠けていたコマンド。
</p>

<p align="center">
  リリースしました。どこかで、誰かがあなたの作ったものをちょうど求めています。<br>
  Getuser はその人を見つけ、プロダクトが本当にその問題を解決するかを確かめ、<br>
  証拠を持ってきます — そして、それが実際に役に立ったかを伝えます。
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm バージョン" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm ダウンロード数" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#your-ci-is-green-what-about-your-distribution"><img alt="Getuser による継続的ディストリビューション" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#install"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="MIT ライセンス" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Product Hunt の Getuser" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="YouTube の Getuser" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>ウェブサイト</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>マニフェスト</strong></a> ·
  <a href="#install"><strong>インストール</strong></a> ·
  <a href="#the-commands"><strong>コマンド</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>動画を見る</strong></a>
</p>

<p align="center">
  <sub>
    <a href="../README.md">English</a> ·
    <a href="README.fr.md">Français</a> ·
    <a href="README.es.md">Español</a> ·
    <a href="README.de.md">Deutsch</a> ·
    <a href="README.pt.md">Português</a> ·
    <strong><a href="README.ja.md">日本語</a></strong> ·
    <a href="README.ko.md">한국어</a> ·
    <a href="README.zh.md">中文</a> ·
    <a href="README.hi.md">हिन्दी</a> ·
    <a href="README.ar.md">العربية</a>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← 欠けていたステップ
```

<br>

## インストール

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+。** プロジェクトのフォルダ内で実行します。広告予算は不要。事前に書くものもなく、あなたが許可しない限り何も送信されません。

これがすべてのセットアップです。GitHub で一度サインインし、フォローするプロダクトを確認すれば、同じコマンドが毎日の帰還地点になります。

### CI はグリーン。ディストリビューションは？

あなたは継続的に統合し、継続的にデプロイする。**いまや、継続的にディストリビューションする。**

[![Getuser による継続的ディストリビューション](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

あなたの仕事がデプロイの先にあることを示しましょう。README で CI の隣にこのバッジを置いてください：

```md
[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## ソフトウェアの創造は加速している。人間の注意力は違う。

AI により、誰でも午後ひとつでアイデアを動くソフトウェアに変えられるようになった。開発者、創業者、インディーハッカー、デザイナー、アイデアを持つ学生 — 世界はかつてない量のソフトウェアを生み出している。

それを求める人々を見つけるのは、依然として別の職業を要する。

素晴らしいプロダクトが消えていくのは — **動かないからではなく、正しい人々がそれを聞いたことがないからだ。** 作るのに午後ひとつ。見つけてもらうのは、いまだにローンチの日か、運のいい投稿か、あなたが持たないオーディエンス頼みだ。

ディストリビューションはソフトウェアにおける最大のボトルネックのひとつになった。**Getuser はそれを取り除くためにある。**

<br>

## 同じ問題を持つ二人の人がいる。彼らは出会わない。

> **日曜日、23:47。** Maya は **Pinefind** — ローカルコード検索 CLI — をリリースした。
> 月曜日、彼女は npm のページを見つめる。`212 downloads · 0 conversations`。誰かに必要とされたのか、分からない。
>
> **同じ週。** あるチームが GitHub スレッド `#128` を開く：*「社内ネットワークを出られないコード検索が必要だ。」*
> 14 件のコメント。答えはない。彼らは Pinefind を聞いたこともない。

片方は解決策を作った。もう片方はそれを探している — 前者が決して検索しない言葉で。

Maya は Pinefind を *semantic indexing engine* と呼ぶ。チームは「インデックス」を一言も言わない。彼らは言う：*うちのコードはオフィスから出られない*。キーワードツールは "Pinefind" や "semantic indexing" を探し、何も見つけない。**Getuser は人が必要としていることを理解し、あなたのプロダクトが本当にそれを果たすかを確かめる：**

| 彼らの言葉 | あなたのプロダクト |
| --- | --- |
| *「うちのソースコードはオフィスから出せない。」* | インデックスと推論が 100% ローカルで動く |
| *「関数の名前が分からない。」* | 名前ではなく、コードが何をするかで検索 |
| *「リポジトリが 40 個ある。」* | 全リポジトリを横断する一つのクエリ |

**出会うべきだった二人が、今出会う。** Getuser はその人を見つけ、なぜフィットするかを説明し、正直な最初の返信を下書きする — そしてあなたが許可しない限り何も送らない。

<br>

## デプロイはインフラになった。ディストリビューションが次だ。

あなたはワークフローを離れずに、構築し、世界中に出荷し、支払いを受け取り、本番を見守れる。ところがユーザー探しは第二の仕事になり、別の場所で、別の種類の人によって行われる。

ソフトウェアを出荷するすべてのステップにインフラができた。ひとつを除いて。

```text
✓ Source control          git push
✓ Continuous integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

私たちは、ディストリビューションがソフトウェアの**ネイティブな性質**であるべきだと考える — プログラム可能で、継続的で、測定可能で、バージョン管理でき、開発ライフサイクルの一部であるべきだ。`package.json` や `Dockerfile` や CI ファイルと同じくらい自然に。

**あなたが作る。あなたが動かす。あなたがディストリビューションする。**

<br>

---

## ローンチではない。リリースごとに回るループ。

ローンチは一日の出来事だ。Getuser はループだ。すべてのリリースがオーディエンスを解放しうる。すべての異議が将来の機会になりうる。すべての学びが次に作るものを形作る。

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   you       you        getuser       getuser    getuser     getuser          you        getuser       you
```

| ステップ | 担当 | 何が起こるか |
| --- | --- | --- |
| **Understand** | Getuser | コード、README、リリースノートを読む。プロダクトが実際に何をするか — そしてまだ何をしないか — の生きたプロファイルを構築する。 |
| **Discover** | Getuser | GitHub、Reddit、Hacker News、Stack Overflow、Discord、X などの公開会話に耳を傾ける。問題を説明している人を見つける — プロダクト名を一度も挙げなくても。 |
| **Match** | Getuser | 需要と実際の能力を比較する。フィットしないときはそう言い — その異議を保存する。 |
| **Demonstrate** | Getuser | 具体的な疑問を決着させる証拠を提案する：ベンチマーク、最小限の例、ネットワークチェック。 |
| **Distribute** | **あなた** | レビューし、編集し、承認し、拒否する。あなたの決定なしに何も送られない。 |
| **Learn** | Getuser | どの会話が実際の利用につながり、どのソースがコンバートし、どれがノイズを生むかを追跡する。次のリリースにフィードバックする。 |

### 昨日の「まだ」は、今日の答えになる

> **月曜日。** Getuser が GitHub `#128` を見つける：*「これを Ollama と一緒に使える？うちのソースコードはオフィスから出せない。」*
> **判定：** 部分一致 — v1.7 ではリモート推論により**ブロック**。**送信されず保留。** 異議は保存される。
>
> **二週間後。** Maya が v1.8 で `feat: local inference with Ollama` をリリース。
>
> **Getuser が再接続。** 古い異議が新リリースによって解消される。マッチは今や**強い**。証拠付きの返信が下書きされ、Maya が承認する。

チェンジログの一行が、それを書くために書かれた人を見つける。それが継続的ディストリビューションだ。

<br>

## 七つの答え方。ピッチはひとつだけ。

メッセージ生成器はいつもメッセージを書く。**Getuser はまず決める — そして「何も言わない」は正常な結果だ。**

| 決定 | Getuser がすること |
| --- | --- |
| **Help** | プロダクトに言及せず、診断コマンドを渡す。 |
| **Ask** | 需要を明確にする — 「オフライン」はネット接続なしか、データを外に出さないか。 |
| **Show** | 疑問を決着させる小さく再現可能な例を共有する。 |
| **Recommend** | プロダクトを提案する — 利用可能な能力が需要を満たすとき**のみ**。*唯一のピッチ。* |
| **Come back later** | 将来のリリースで消えうる制限に結びついた異議を保持する。 |
| **Learn** | スレッドに踏み込まずに有用なことを記憶する。 |
| **Ignore** | 表面的な一致や場違いな介入を捨てる。 |

## 正しい証拠は疑問によって違う。

テストを提案すること、実行すること、その結果を知ることは三つの別のことだ。Getuser はそれらを区別する。

| 疑問 | 証拠 |
| --- | --- |
| *「速いの？」* | 手法と条件を明記したベンチマーク。 |
| *「自分の環境で動く？」* | その環境での最小限の例。 |
| *「データは外に出る？」* | 実際のネットワーク挙動のチェック。 |
| *「どれくらい手間が省ける？」* | 実際のタスクでの before / after。 |

<br>

---

## コマンド

| コマンド | 何をするか |
| --- | --- |
| `getuser` | あなたが作っている間に起きたこと、そして今日重要なこと。 |
| **Explore** | |
| `getuser discover` | あなたのプロダクトを必要とする人を見つける — それが解決する問題を説明している人。 |
| `getuser inbox` | 会話をレビューし、アクションを取る。読むだけでは何も公開されない。 |
| `getuser product` | Getuser があなたのプロダクトについて知っていること、そして各主張の出所を確認する。 |
| `getuser learn` | 市場が教えてくれることを見る — 観察、仮説、次のテストが分離されたまま。 |
| `getuser progress` | ディストリビューションの進捗を見る — メッセージ量ではなく、意味のある仕事の経時変化。 |
| **Setup** | |
| `getuser sdk` | 任意：実際のプロダクト利用を測定する — クリックのあとのこと。 |
| `getuser validate` | `getuser.yaml` をローカルでチェック — プルリクエストでレビューされるディストリビューションルール。 |
| **Preferences** | |
| `getuser notifications` | 毎日または毎週のダイジェストを設定する。 |
| `getuser share` | 公開ページで進捗を共有する — いつでも取り消し可能。 |
| `getuser logout` | サインアウト。 |

`getuser --help` と `getuser <command> --help` は完全にオフラインで動作する：ヘルプを求めるだけでは認証もブラウザ起動もプロジェクト状態の読み取りも行わない。

<details>
<summary><strong><code>getuser discover</code></strong> — あなたのプロダクトに照合された需要</summary>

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

ライブモードは中断した場所から正確に再開する — ギャップも重複もなく、再接続をまたいでも。ターミナルを閉じても、`q` や `Ctrl+C` でも、サーバーで実行中のスキャンは止まらない。

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — 決定の場</summary>

<br>

受信トレイはディストリビューションの決定が行われる場所だ：あなたを必要とする会話、レビュー用に下書きされた返信、静かになったスレッドへのフォローアップ。

項目を移動し、一つ開き、下書きを**承認**し、先に**編集**し、または**キャンセル**する。編集すると以前の承認は無効になる — 送られるのはあなたが最後に見たものだ。すべての変更には確認が求められる。裸の `getuser inbox` は何も書き込まない。

```sh
getuser inbox          # interactive review
getuser inbox --json   # inspect drafts and conversations from a script
```

> スクリプトによる一項目の決定（`review`、`approve`、`edit`、`cancel`）は、このバージョンでは**利用できません**。承認をあなたがレビューした正確なリビジョンに紐付けられるようになるまで。対話型の受信トレイを使ってください。

</details>

<details>
<summary><strong><code>getuser product</code></strong> — 生きていて、修正できるプロファイル</summary>

<br>

Getuser が需要のマッチングに使う主張、各主張の背後にある証拠、学んだ制限 — そして現在どの会話がどの制限によってブロックされているかを見る。

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

修正はまず diff をプレビューし、あなたが実際に見たリビジョンに対して送信される。バージョンの競合は再読み込みを意味し、静かな上書きではない。

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — 市場が教えること</summary>

<br>

どの返信が会話になり、どの会話がアクティベーションになり、どのソースがコンバートする需要を生み、どれがノイズを生むか。観察、仮説、次のテストは分離されたまま。

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — 動くスコア</summary>

<br>

`getuser progress` はディストリビューションスコア、前のウィンドウとの差分、トレンドを示す。`getuser share` はそれを公開ページに公開する — いつでも取り消し可能で、キャッシュされないため取り消しは本物だ。

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — ダイジェスト</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## Distribution as Code

ディストリビューションのルールはリポジトリに、`getuser.yaml` に住む。あなたのチームはソフトウェアの残りと同じように、プルリクエストで議論する。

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

`getuser validate` は完全にオフラインで実行され、サービスと同じルールを適用し、エラー時は非ゼロで終了する — そのまま CI に組み込める。また、型は正しいが意味をなさないファイルも検出する：`approval: auto` にゼロ予算は自己矛盾するため拒否される。

設定は明示的に同期される。二台目のマシンでの pull がローカルの編集を静かに上書きすることはない — 競合は表面化し、自分で解決されることはない。

<br>

## 聞く場所。答えられる場所。

Getuser はビルダーとユーザーが実際に話す公開会話に耳を傾ける — **GitHub、Reddit、Hacker News、Stack Overflow、Discord、X** など。

答えは属する場所へ行く：会話の中の答え、公開物の中のウォークスルー、既存ユーザーがすでに更新を読む場所の移行警告。アダプターは開発者コミュニティ（GitHub Discussions、DEV、Hashnode、Lemmy、Reddit）、ソーシャル・フェデレーテッドネットワーク、メッセージング・チームスペース、フォーラム、ブログをカバーする。

**チャネルごとのガイドを読む → [`docs/channels`](docs/channels/README.md)**

プロバイダのポリシー、ローカルモデレーター、アカウント権限は常に優先される。ガイドはアダプターを説明するものであり — すべてのプロバイダが有効で、すべてのアカウントが公開できるという約束ではない。

<br>

## 機械のためにも作られている

装飾的なものは `stdout` に決して届かない。人間向けの物語は `stderr` にあり、`stdout` はあなたのスクリプトのためのものだ。

- データを生成するすべてのコマンドに `--json` — 正確に一つの JSON ドキュメント。
- `--live --json` は型付き NDJSON をストリームする：`snapshot`、`stream_cursor`、`event`、`resync`、`revoked`、`error`。
- 正直な終了コード：`0` 成功 · `2` 無効な入力またはバリデーションエラー · 非ゼロは常に失敗を意味する。
- 無効なフラグの組み合わせは**ネットワークアクセスの前に**拒否される。
- 読み取りは決して変更しない。書き込みは常に確認する。
- `GETUSER_API` で別のサーバーを対象にできる。

すべてのビューは三つの状態を区別する：**まだデータがない**、**データを取得中**、**サービスに到達できない**。空の受信トレイは壊れた受信トレイではない。永遠のスピナーも、捏造された数字もない。

**完全な契約 → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### これからの方向

ソフトウェアが作られる場所 — 開発環境、リポジトリ、創造プラットフォーム、AI エージェント — に組み込まれたディストリビューション。今日のデプロイと同じくらい自然に。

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

*これは方向であって、機能ではない。*

<br>

---

## 継続的ディストリビューションの十の原則

1. **ソフトウェアは、それを求める人々に届くべきだ。** 最も届きやすい人ではなく。彼らの日々が良くなる人々に。
2. **ディストリビューションはローンチイベントではなく、継続的であるべきだ。** すべてのリリースが見つけてもらう — あるいは再び見つけてもらう — 新しいチャンスだ。
3. **実際のユーザーの理解がプロダクト開発を導くべきだ。** 人々が求めるもの、彼らを止めるものは、プロダクトへのインプットだ。
4. **リーチより関連性が重要だ。** ひとつの正しい会話は、千のインプレッションに勝る。
5. **実演は宣伝より強力だ。** 検証可能なものを見せよう。人々にその主張を確かめてもらおう。
6. **意味のある成果は虚栄の指標より重要だ。** 誰かが実際に使ったか？それ以外はすべてノイズだ。
7. **ビルダーは主導権を保つべきだ。** あなたの決定なしに何も送られ、公開され、購入されない。
8. **すべてのリリースは学び、再接続する機会だ。** 昨日の「まだ」は今日の答えになりうる。
9. **プロダクト開発とディストリビューションはともに進化すべきだ。** 二つの部署ではなく、ひとつのフィードバックループ。
10. **ディストリビューションはソフトウェアの創造にネイティブであるべきだ。** `package.json`、`Dockerfile`、CI ファイルと同じくらい自然に。

すべてのマッチ、すべての下書き、すべての推奨の前に、Getuser はひとつの問いを立てる：***これがうまくいけば、誰の生活が良くなるのか？*** 正直な答えが「まだ」のときもある — そのとき私たちは、それを変えるリリースを待つ。

**マニフェストを読む → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Getuser が存在する理由

> *「ディストリビューションはソフトウェアの性質であるべきで、すでにオーディエンスを持つ者の特権ではない。」*

仕事はソフトウェアが本番で動いたときに終わらない。本当の問いは、それがそれを求める人々に届き — 彼らのために何かを良くするかどうかだ。

> *「私たちは誰でもソフトウェアを作れる世界に入ろうとしている。誰でもユーザーを見つけられるようにしたい。」*
>
> — **Daryl Eyinga**、Getuser 創業者 · シニア DevOps エンジニア

<br>

---

## FAQ

<details>
<summary><strong>これはスパムボットですか？</strong></summary>

<br>

いいえ。Getuser は書く前に決め、何も言わないことは正常な結果です。一斉送信はなく、あなたの承認なしに何も送られず、`getuser.yaml` では `approval` はデフォルトで `required`、コミュニティのルールとプロバイダのポリシーは常に優先されます。

</details>

<details>
<summary><strong>オーディエンス、広告予算、マーケティング経験が必要ですか？</strong></summary>

<br>

いいえ。それがこのツールの意味です。Getuser はあなたがすでに持っているもの — コード、README、リリースノート — から始め、あなたが解決した問題をすでに説明している人々を見つけます。

</details>

<details>
<summary><strong>SDK をインストールする必要がありますか？</strong></summary>

<br>

いいえ。SDK は任意です。なくても Getuser はプロダクトを理解し、需要を見つけ、返信を下書きします。あれば（`getuser sdk`）、ループが証拠で閉じます：この返信がこのユーザーを連れてきて、このことをした。

</details>

<details>
<summary><strong>ターミナルを閉じると何が起きますか？</strong></summary>

<br>

作業はサーバー側で、あなたが設定した制限と予算の範囲内で続きます。次に `getuser` を実行したとき、ブリーフがあなたが作っている間に起きたことを見せます。

</details>

<details>
<summary><strong>見つけた人ごとに課金されますか？</strong></summary>

<br>

いいえ。連絡先ごとの課金はなく、ユーザー・コンバージョン・収益の約束もありません。検索が何も見つけないことも、あなたのプロダクトがまだフィットしないという結論に至ることもあります — それも仕事であり、正直な結果です。

</details>

<details>
<summary><strong>バックグラウンドの利用を制御できますか？</strong></summary>

<br>

できます：クレジットの1日あたりの作業上限、プロジェクトごとの消費トラッキング、一時停止スイッチ、アラート。自動チャージは明示的に許可する別の権限で、月額支出上限付きです。

</details>

<br>

## コミュニティ &amp; サポート

- **実際の動作を見る** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **ローンチを応援する** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **バグと機能リクエスト** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **短いツアー、オフラインで** — `getuser --help`
- **セットアップに不安がある** — `getuser validate`
- **貢献する** — [CONTRIBUTING.md](CONTRIBUTING.md) · **リリース** — [CHANGELOG.md](CHANGELOG.md)
- **ブランド素材** — [getuser.io/brand](https://getuser.io/brand)

Getuser があなたのリリースのひとつで、それを書くために書かれた人を見つける手助けをしたなら、**[リポジトリにスターを](https://github.com/polymerix-labs/getuser-cli)** — それが他のビルダーにも見つけてもらう方法です。

<br>

## ライセンス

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
  <strong>あなたが作る。あなたが動かす。あなたがディストリビューションする。</strong><br>
  <sub>すべての素晴らしいプロダクトは、ユーザーを見つけるチャンスに値する。</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
