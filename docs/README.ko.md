<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <b>🇰🇷 한국어</b> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">당신이 만든 것을 이미 찾고 있는 사람들을 발견하세요.</h1>

<p align="center">
  <strong>개발자를 위한 배포, 터미널에서.</strong><br>
  Getuser는 관련 질문을 찾고, 검토할 답변 초안을 작성하며, 어떤 대화가 제품 사용으로 이어지는지 보여줍니다.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">웹사이트</a> · <a href="#빠른-시작">문서</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#첫-번째-대화">데모</a> · <a href="channels/README.md">채널</a> · <a href="#명령어">명령어</a> · <a href="#활성화-측정">측정</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="최신 npm 버전" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#빠른-시작"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI 상태" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="MIT 라이선스" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="활성화 측정용 웹 SDK" src="https://img.shields.io/badge/Web_SDK-활성화_측정-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="YouTube에서 getuser-cli 검색" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Reddit에 Getuser 공유" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Product Hunt에서 Getuser 검색" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · 프로젝트 안에서 실행하세요. [비공개 저장소? 이것부터 읽으세요.](#빠른-시작)

한 번 로그인하면 수요를 탐색할 수 있습니다. 시작하는 데 게시 계정, 추적 SDK, 광고 예산은 필요 없습니다.

## Distribution as Code

**기능과 그 첫 사용자를 찾는 실험을 같은 pull request로 배포하세요.**

Getuser는 프로젝트에 `getuser.yaml`을 만듭니다. 생성된 ID와 SDK 설정은 유지하세요. 규칙은 코드처럼 리뷰합니다:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # 먼저 검토
  budget:
    monthly: 0        # EUR 0
  test: true          # 채널 비교
```

`test: true`로 수동 검토와 **0유로 예산**을 유지하면서 가능한 채널을 비교할 수 있습니다. [활성화 추적](#활성화-측정)이 있으면 "어느 게시물이 좋아요를 더 받았나?"보다 더 나은 질문에 답할 수 있습니다. **어느 쪽이 기능을 실제로 사용한 사람을 데려왔나?**

| 지금 상황 | 여기서 시작 | 유용한 결과 |
| --- | --- | --- |
| 아이디어 검증 | `getuser discover` | 사람들이 문제를 표현하는 언어. |
| 오픈소스 프로젝트 출시 | `getuser threads` | 답할 수 있는 구체적인 질문과 검토용 초안. |
| SaaS 운영 | `getuser insights` | [측정](#활성화-측정)이 갖춰지면 어떤 유입 경로가 활성화로 이어지는지에 대한 근거. |
| 여러 프로젝트에 시간 배분 | `getuser portfolio` | 각 추천이 얼마나 많은 데이터에 기반하는지 보여주는 비교. |

<details>
<summary><strong>규칙 검증·동기화·변경 방법</strong></summary>

로컬에서 `getuser validate`를 실행한 뒤 `git diff -- getuser.yaml`을 확인하세요. 검증은 파일을 확인할 뿐 계정 권한은 확인하지 않습니다. git push만으로는 설정이 동기화되지 않습니다. 출시된 버전을 기록할 때 `getuser release <version>`은 `sdk` 블록을 뺀 설정을 Git remote와 함께 전송합니다.

| 설정 | 바뀌는 것 |
| --- | --- |
| `distribution.approval` | 검토가 기본값. `auto`는 적격 무료 액션을 추가 확인 없이 게시할 수 있습니다. |
| `distribution.budget.monthly` | EUR 지출 상한. 올려도 지갑에 충전되지 않습니다. |
| `distribution.test` | `true`는 비교를 요청. 실제 대상은 채널 기능과 접근 권한에 따라 달라집니다. |
| `distribution.schedule.at` | ISO 8601 형식으로 게시 시각을 요청. 결과 실행은 `getuser live`로 확인. |
| `distribution.history` | 이전 게시물의 맥락을 제공. URL은 계정을 승인하지 않습니다. |
| `users.known` | 확인된 역할과 문제를 기록. 개인 정보는 넣지 마세요. |

로그인 토큰과 프로바이더 키는 Git에 넣지 마세요. 채널 접근은 `getuser connect <provider>`를 사용합니다. SDK 토큰은 공개 가능한 이벤트 키이며 로그인 정보가 아닙니다.

</details>

## 첫 번째 대화

방금 **"양방향 캘린더 동기화"**를 출시했습니다. 저녁을 출시 글 작성에 쓸 수도 있습니다. 아니면 이 질문을 찾을 수도 있습니다:

> 고객들이 같은 시간에 저를 예약합니다. 어느 고객에게도 제가 누구와 일하는지 보여주지 않으면서 두 캘린더 모두에서 시간을 막을 수 있을까요?

그 프리랜서는 *양방향 동기화*를 찾는 게 아닙니다. 고객 관계를 지키려는 것입니다.

가상의 스레드와 초안으로 본 CLI(명확하게 하기 위해 축약):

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

초안에는 링크조차 필요 없습니다. 원본 스레드를 읽고, 커뮤니티 규칙을 확인하고, 그 조언이 해당 캘린더에 맞는지 확인하세요. 도구를 언급한다면 직접 만들었다고 밝히세요.

이어지는 질문을 상상해 보세요: *"일정이 변경되면 미팅 링크도 숨겨주나요?"*

그것은 회귀 테스트이고, 문서의 한 줄이며, 출시할 때 그 사람에게 돌아갈 이유입니다. 동작을 검증하고 나면 홈페이지 첫 문장까지 바뀔 수 있습니다:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**하나의 대화가 테스트 케이스와 더 나은 피치, 팔로업할 사람을 안겨주었습니다.**

## 빠른 시작

### 1. Getuser가 무엇을 이해했는지 확인

**설정 전에 Git remote를 확인하세요.** Getuser는 프로젝트 이름과 URL을 서비스로 보냅니다. 동기화 시 다른 `--url`을 쓰더라도 Git remote가 전송될 수 있습니다. 공개 제품 페이지만 공유하려면 Git remote가 없는 폴더에서 시작하고 `getuser onboard --url https://example.com`을 본인 URL로 사용하세요.

`getuser`를 실행하고 브라우저로 로그인하세요. Getuser는 로컬 프로젝트 메타데이터를 읽고, `getuser.yaml`로 폴더를 연결하며, 제품에 대한 이해를 보여줍니다.

프로필 확인에서 **`y`는 확정, `e`는 수정을 위한 일시정지, Enter는 중단**입니다. 다시 `getuser`를 실행하면 이어집니다. 채널 설정은 지금 건너뛰어도 됩니다.

```sh
getuser product       # 기능, 한계, 검증되지 않은 주장
getuser discover      # 최근 스캔과 신호
getuser inbox --unread
```

캘린더 도구의 핵심 구분은 미팅 상세를 복사하는지, 시간을 '바쁨'으로만 표시하는지입니다. 초안을 신뢰하기 전에 확인하세요.

### 2. 실제로 있는 시간만 주기

```sh
getuser today --minutes 15
```

`today`는 시간에 맞는 작업을 이유와 함께 순서대로 고릅니다. 기본값은 30분. 한산한 날에는 이것도 충분히 좋은 결과입니다:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

터미널을 닫으세요. 탐색은 세션 사이에도 서비스에서 계속됩니다. 내일 `getuser`가 브리프를 엽니다: 준비된 작업, 초안, 읽지 않은 항목, 진행 중인 실행. 연결된 GitHub PR 같은 의존성을 기다리는 작업까지 전체 보드는 `getuser tasks`로.

### 3. 무엇에 답할지 결정

```sh
getuser threads          # 대화 목록과 초안 미리보기
getuser threads --json   # 긴 초안을 포함한 전체 대기 액션
getuser connections      # 연결된 계정 확인
```

터미널 미리보기는 초안당 최대 12줄입니다. 승인 전에 전체 텍스트, 대상, 계정을 확인하세요. [채널 가이드](channels/README.md)는 [Reddit](channels/reddit.md), [GitHub Discussions](channels/github-discussions.md), [DEV](channels/devto.md), [Bluesky](channels/bluesky.md) 등의 권한과 로컬 규칙을 다룹니다. 탐색·게시·리포팅 지원은 프로바이더마다 다릅니다.

| 당신의 결정 | 명령어 |
| --- | --- |
| 나중에 | `getuser inbox`로 검토하거나 미루기 |
| 초안 폐기 | `getuser threads --cancel <action-id>` |
| 실제 액션 승인 | `getuser threads --approve <action-id>` |
| 게시됐는지 확인 | `getuser live --watch` |

`<action-id>`는 초안의 ID로 바꾸세요. **승인은 실행을 큐에 넣을 뿐이고, 전달은 별개의 결과입니다.** Ctrl+C는 감시를 멈출 뿐 액션을 취소하지 않습니다.

## 활성화 측정

캘린더 도구의 첫 승리는 **비공개 상세를 드러내지 않고 Busy 블록이 동기화되는 것**입니다. 게시물 반응으로는 그게 일어났는지 알 수 없습니다. [Getuser 웹 SDK](https://github.com/polymerix-labs/getuser-web#readme)로 그 순간을 기록할 수 있습니다.

```sh
getuser instrument       # 이 프로젝트의 설정을 출력하고 이벤트 수신 확인
getuser insights         # 측정된 발견과 가설을 구분
getuser insights --json  # 소스별 어트리뷰션 포함
```

| 질문 | 어디를 볼지 | 답을 어떻게 쓸지 |
| --- | --- | --- |
| 누가 응답했나? | `getuser report --run <run-id>` | 프로바이더가 보고한 반응·댓글·비용을 스레드와 함께 읽기. |
| 기능을 사용했나? | `getuser instrument` → `getuser insights` | 활성화 부재를 해석하기 전에 이벤트가 오는지 확인. |
| 채택을 막는 것은? | `getuser inbox` → `getuser insights` | 반복되는 반론 찾기. 질문 하나는 단서이지 추세가 아닙니다. |
| 다음 한 시간을 어느 프로젝트에? | `getuser portfolio` | 활성화를 세션·신호 수·데이터 품질과 함께 비교. |

<details>
<summary><strong>웹 앱을 원하는 결과에 연결하기</strong></summary>

[브라우저 SDK](https://www.npmjs.com/package/getuser-web)를 웹 앱에 설치하세요. `getuser instrument`는 코드를 수정하지 않습니다.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// 필요한 동의를 얻은 뒤에만 초기화하세요.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Busy 블록이 확인된 뒤에만 앱이 이 이벤트를 보냅니다.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

이벤트를 추적하는 것과 활성화로 세는 것은 별개 단계입니다. 이 예시에서 프로젝트의 활성화 정의는 `{"kind":"action","name":"private_conflict_blocked"}`이며 `PUT /v1/projects/{project_id}/activation`으로 설정합니다.

고객 이름, 미팅 링크, 이벤트 상세는 분석에서 제외하세요. URL과 오류도 확인하세요. 브라우저 코드에 로그인 토큰을 쓰지 마세요.

태그된 링크는 사용과 특정 액션을 연결할 수 있습니다. 링크 없는 유용한 답변도 피드백을 만들 수 있지만, 근거 없이 나중의 가입을 그 결과로 세지 마세요.

</details>

### 출시할 때 루프 닫기

일정 변경을 테스트하고 미팅 상세 유출을 고쳤다고 가정해 봅시다. 수정이 배포되면 버전을 기록하고 무엇이 바뀌었는지 확인하세요:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release`는 기존 릴리스를 기록할 뿐 코드를 배포하지 않습니다. 검증된 동작과 한계를 가지고 원래 질문으로 돌아가세요. **그것은 이미 도울 방법을 아는 출시 청중입니다.**

## 명령어

`getuser help`로 짧은 투어. **자주 혼동되는 세 가지 뷰:**

| 명령어 | 보이는 것 |
| --- | --- |
| `getuser discover` | 스캔한 소스 전체에서 사람들이 묻는 것. |
| `getuser inbox` | 답변과 후속 조치 등 주의가 필요한 것. |
| `getuser threads` | 개별로 승인·취소할 수 있는 대화와 대기 초안. |

<details>
<summary><strong>전체 명령어 색인 · getuser-cli 0.10.1의 등록 명령어 31개</strong></summary>

`getuser` 단독 실행으로 설정·재개·브리프 확인. 꺾쇠 안의 값은 본인 것으로 바꾸세요. 짧은 도움말에 없는 명령어도 포함합니다.

| 목표 | 명령어 |
| --- | --- |
| 로그인/로컬 세션 삭제 | `getuser login` · `getuser logout` |
| 폴더 설정/연결 | `getuser onboard` · `getuser init` |
| 프로젝트 파일 로컬 검증 | `getuser validate` |
| 제품과 주장 확인 | `getuser product` · `getuser evidence` |
| 이미 출시한 버전 기록 | `getuser release <version>` |
| 질문 찾기와 분류 | `getuser discover` · `getuser inbox` |
| 오늘 할 일 선택/전체 보기 | `getuser today` · `getuser tasks` |
| 프로바이더 승인/접근 확인 | `getuser connect <provider>` · `getuser connections` |
| 초안 검토와 전달 확인 | `getuser threads` · `getuser live` |
| 결과와 비용 | `getuser report` · `getuser credits` |
| 측정과 사용 현황 | `getuser instrument` · `getuser users` · `getuser insights` |
| 프로젝트 비교 | `getuser portfolio` |
| 진행 상황과 공개 링크 | `getuser progress` · `getuser share` |
| 다이제스트 관리 | `getuser notifications` |
| 추천 네트워크 참여 확인 | `getuser network` |
| 일시정지/재개 | `getuser pause` · `getuser resume` |
| 샌드박스 전용 · 0.10.1에서 알려진 라우팅 문제 | `getuser placements` |
| 폐기됨 · 구형 프로젝트 전용 | `getuser plan` · `getuser launch` |

**버전 참고:** npm `0.10.1`에서 일부 위치 인자 하위 명령이 변경을 수행하지 않고 목록 뷰로 돌아갑니다: 작업 생성·전환, 개별 evidence 작업, insight 액션, 네트워크 변경. placements 명령도 요청을 잘못 라우팅합니다. 이 버전에서는 이 작업들에 의존하지 마세요.

</details>

<details>
<summary><strong>수요를 찾고 근거 확인하기</strong></summary>

| 명령어 | 용도 |
| --- | --- |
| `getuser discover --live` | 신호 도착 관찰. 조용한 스캔은 확인한 소스만 설명합니다. |
| `getuser inbox --channel reddit` | 한 채널의 대화에 집중. |
| `getuser evidence` | 프로젝트의 근거 라이브러리 검토. |
| `getuser users` | 사용량과 추론된 프로필 확인. 세션은 고유한 사람이 아닙니다. |
| `getuser users --pin <id>` | 독립적으로 확인한 프로필을 `users.known`에 저장. |
| `getuser insights` | 누가 제품을 필요로 하는지, 왜 채택하지 않는지, 무엇이 사용으로 이어졌는지, 다음에 무엇을 테스트할지. |

</details>

<details>
<summary><strong>습관 만들기, 다이제스트 받기, 진행 공유하기</strong></summary>

`getuser progress`는 10주 캘린더와 28일 Distribution Score를 설명합니다. 성과는 별도로 보고됩니다. 높은 점수는 한 작업에 대한 것이지 얻은 고객 수가 아닙니다.

```sh
getuser notifications                         # 환경설정과 최신 다이제스트
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # 다이제스트 끄기
```

공유하려면 먼저 콘솔에서 프로젝트의 공개 공간을 활성화하세요. `getuser share`는 진행 페이지, 소셜 카드, README 배지 링크를 출력합니다. 공개 범위는 설정 가능: `getuser share --on calendar --off score,outcomes`로 캘린더는 공개하고 점수와 성과는 비공개로.

</details>

<details>
<summary><strong>유료 도달을 고려하기 전 비용 이해하기</strong></summary>

`getuser credits`는 사용 가능 및 예약된 자금을 보여줍니다. 지갑 잔액과 YAML의 EUR 예산은 별개의 통제입니다. 크레딧 추가는 체크아웃을 열 수 있으며 잔액 조회가 아닙니다.

**유료 플레이스먼트는 현재 샌드박스**이며 실제 인벤토리나 보장된 도달을 제공하지 않습니다. 실제 플레이스먼트는 계약된 파트너와 최대 금액의 별도 승인이 필요합니다. 예약은 자금을 묶고, 초안은 전달 증명이 아닙니다. 불확실한 주문은 재시도 전 대조가 필요합니다.

</details>

<details>
<summary><strong>제품 간 옵트인 추천 살펴보기</strong></summary>

`getuser network`는 참여, 추천, 측정된 수치를 보여줍니다. 호스트는 추천이 나타날 위치(빈 상태 등)를 선언합니다. 두 제품 모두 동의해야 활성화됩니다. 표시를 위해 호스트는 [웹 SDK](https://github.com/polymerix-labs/getuser-web)도 연동해야 합니다.

매칭은 제안일 뿐입니다. 어느 쪽이든 추천을 거절하거나 중단할 수 있습니다. 스폰서 플레이스먼트는 표시되고, 어트리뷰션은 제품 간 사용자 신원을 넘기는 대신 불투명한 리퍼럴 키를 사용합니다.

</details>

<details>
<summary><strong>스크립트나 기존 프로젝트에서 CLI 사용</strong></summary>

```sh
getuser validate              # 로컬 검사; 잘못된 설정은 2로 종료
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

지원되는 명령어에서 `--json`은 데이터를 stdout에 씁니다. **드라이 런이 아닙니다.** `getuser validate --json`은 반환된 `errors` 배열을 확인하세요. 평문 로그에는 `NO_COLOR=1`.

`getuser pause --run <run-id>`는 하나의 실행을 대상으로 합니다. `getuser resume`은 프로젝트를 재개합니다. 일시정지는 게시된 글을 내리지 않고 요금도 되돌리지 않습니다.

</details>

## 도움말

| 보이는 것 | 시도할 것 |
| --- | --- |
| `threads`가 없거나 도움말이 `plan`으로 시작 | `npm ls -g getuser-cli --depth=0` 확인 후 `npm install -g getuser-cli@latest`로 업데이트. `0.10.1` 패키지는 `--version`에서 이전 번호를 보고합니다. |
| `getuser`가 `serve`와 `migrate`만 제공 | 셸이 Python 서버를 찾았습니다. `npx getuser-cli@latest --help` 실행 또는 Python 환경 비활성화. |
| Git remote 없음 | 설정 시 `getuser onboard --url https://example.com`을 공개 프로젝트 URL로. |
| 아직 대화 없음 | `getuser product` 확인 후 `getuser discover`로 최근 스캔 확인. 소스 접근은 `getuser connections`로. |
| `Could not reach Getuser` | 도움말과 검증은 로컬에서 동작. 로그인·탐색·리포팅은 서비스가 필요. `GETUSER_API` 기본값은 `https://api.getuser.io`; 토큰을 맡길 수 있는 엔드포인트만 사용하세요. |

## 방금 출시한 기능으로 시도해 보세요

기능이 답할 수 있는 질문 하나를 고르세요. 프로젝트에서 `getuser`를 실행한 뒤 `getuser discover`. 사람들이 쓰는 단어가 README의 단어보다 낫다면, 거기서 시작하세요.

[CLI 받기](https://www.npmjs.com/package/getuser-cli) · [채널 가이드](channels/README.md) · [웹 SDK](https://github.com/polymerix-labs/getuser-web#readme) · [기여하기](../CONTRIBUTING.md) · [이슈 신고](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
