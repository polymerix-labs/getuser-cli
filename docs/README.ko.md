<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <b>🇰🇷 한국어</b> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="../LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="../README.md#commands"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/dreynxt/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/dreynxt/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

# 직접 만들고, 운영하고, 필요한 사람에게 전달하세요.

**터미널에서 첫 사용자를 찾으세요.**

**새 기능을 어떻게 알릴지도 같은 풀 리퀘스트에서 결정하세요.** [getuser.yaml](../README.md#distribution-as-code)로 무료 채널을 비교하고 게시 전에 각 계획을 승인할 수 있습니다.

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

AI 덕분에 주말이면 제품 하나를 만들 수 있습니다. 그런데 월요일부터는 마케팅까지 새로 배워야 할까요? `getuser`는 저장소를 바탕으로 이미 그 문제를 겪고 있는 사람들을 찾고 어디서 어떻게 도울지 제안합니다.

## “백업은 매일 성공하는데 복구에는 얼마나 걸릴까요?”

백업 검증 도구를 만들었다고 가정해 보세요. 질문한 사람은 아직 이 도구를 모릅니다. 먼저 격리된 환경에서 다운로드 시작부터 첫 데이터 조회까지 시간을 재는 방법을 알려주세요. 링크가 없어도 유용한 답변입니다.

**Continuous Distribution** — “데이터베이스 접근 권한을 줘야 하나요?”라는 질문 하나가 문서의 첫 문장을 바꿀 수 있습니다. 다음 버전에서 오프라인 모드를 먼저 만들 이유가 되기도 합니다.

## 설치

Node.js 20 이상과 npm이 필요합니다. 도움말과 설정 검증은 로컬에서 동작하며 에이전트는 실행 중인 Getuser API에 연결해야 합니다.

> 터미널 예시 · 모의 API

### 1. `getuser init`

프로젝트에서 `getuser`로 다음 단계를 확인하세요. `init`은 저장소를 감지하고 브라우저 로그인을 거쳐 `getuser.yaml`을 만듭니다. 원격 저장소가 없다면 `getuser init --url https://example.org`에 프로젝트 공개 주소를 넣으세요.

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

### 2. [배포 채널](channels/README.md) · `getuser plan`

`demo`는 가상의 채널입니다. 선택한 채널의 안내서에 있는 연결 명령을 사용하세요.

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

생성된 ID와 토큰을 유지하세요. `monthly: 0`은 무료 채널만 허용하고 `required`는 승인을 요구합니다. `test: true`로 채널 비교를 요청하세요. `distribution.schedule.at`은 ISO 8601 형식입니다.

```console
$ getuser validate
  ✓ getuser.yaml is valid — I'll follow it as written.
```

### 4. `getuser launch`

내용, 채널, 비용을 확인하세요. 대화형 터미널에서 Enter는 취소, `y`는 승인입니다. `--yes`를 쓰거나 표준 입력이 비대화형이면 확인을 건너뜁니다.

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

`report`는 채널 반응을 보여줍니다. 웹 SDK로 클릭과 복구 성공을 구분하세요. 사용자 유형과 관찰 결과를 확인하고 새 버전을 등록한 뒤 다음 계획을 요청하세요.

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

[전체 명령어 (EN)](../README.md#commands) · [YAML (EN)](../README.md#distribution-as-code) · [getuser-web](https://github.com/dreynxt/getuser-web/blob/main/docs/README.ko.md) · [MIT](../LICENSE)
