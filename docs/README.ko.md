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

<h1 align="center">당신이 만드는 동안, Getuser가 당신의 사용자를 찾습니다.</h1>

<p align="center">
  <strong>빌더를 위한 지속적 배포(Continuous Distribution).</strong><br>
  배포 후에 필요한 그 한 단계.
</p>

<p align="center">
  배포했습니다. 어딘가에, 당신이 만든 것과 정확히 같은 걸 원하는 사람이 있습니다.<br>
  Getuser가 그들을 찾고, 당신의 제품이 정말 그들의 문제를 해결하는지 확인하고,<br>
  증거를 가져오는 걸 도와주며 — 실제로 도움이 됐는지까지 알려줍니다.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm 버전" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm 다운로드" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#your-ci-is-green-what-about-your-distribution"><img alt="Getuser로 지속적 배포" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#install"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="MIT 라이선스" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Product Hunt의 Getuser" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="YouTube의 Getuser" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>웹사이트</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>매니페스토</strong></a> ·
  <a href="#install"><strong>설치</strong></a> ·
  <a href="#the-commands"><strong>명령어</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>시청</strong></a>
</p>

<p align="center">
  <sub>
    <a href="../README.md">English</a> ·
    <a href="README.fr.md">Français</a> ·
    <a href="README.es.md">Español</a> ·
    <a href="README.de.md">Deutsch</a> ·
    <a href="README.pt.md">Português</a> ·
    <a href="README.ja.md">日本語</a> ·
    <strong><a href="README.ko.md">한국어</a></strong> ·
    <a href="README.zh.md">中文</a> ·
    <a href="README.hi.md">हिन्दी</a> ·
    <a href="README.ar.md">العربية</a>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← 없었던 그 한 단계
```

<br>

## 설치

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** 프로젝트 폴더 안에서 실행하세요. 광고 예산도, 미리 작성할 것도, 당신 없이 전송되는 것도 없습니다.

설정은 이게 전부입니다. GitHub로 한 번 로그인하고, 팔로우할 제품을 확인하면 — 같은 명령이 매일의 복귀 지점이 됩니다.

### CI는 초록인데, 배포는요?

당신은 지속적으로 통합합니다. 지속적으로 배포합니다. **이제 지속적으로 배포(distribute)합니다.**

[![Getuser로 지속적 배포](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

당신의 작업이 배포를 넘어선다는 걸 보여주세요. README에서 CI 옆에 이 배지를 붙이세요:

```md
[![Getuser로 지속적 배포](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## 소프트웨어 제작은 가속화되고 있다. 인간의 주의력은 아니다.

AI 덕분에 누구나 오후 한나절 만에 아이디어를 작동하는 소프트웨어로 바꿀 수 있습니다. 개발자, 창업자, 인디 해커, 디자이너, 아이디어를 가진 학생 — 세상은 그 어느 때보다 많은 소프트웨어를 만들어내고 있습니다.

그걸 원하는 사람들을 찾는 일은 여전히 다른 직업입니다.

훌륭한 제품들이 계속 사라집니다 — **작동하지 않아서가 아니라, 딱 맞는 사람들이 그 존재를 알지 못하기 때문입니다.** 만드는 건 오후 한나절이면 끝나지만, 발견되는 건 여전히 출시의 날, 운 좋은 게시물, 혹은 아직 없는 오디언스에 달려 있습니다.

배포는 소프트웨어의 가장 큰 병목 중 하나가 됐습니다. **Getuser는 그 병목을 없애기 위해 존재합니다.**

<br>

## 같은 문제를 가진 두 사람. 그들은 절대 만나지 않는다.

> **일요일, 23:47.** Maya가 **Pinefind**, 로컬 코드 검색 CLI를 출시한다.
> 월요일, 그녀는 npm 페이지를 응시한다. `다운로드 212회 · 대화 0건`. 누가 필요로 했는지 알 수 없다.
>
> **같은 주.** 한 팀이 GitHub 스레드 `#128`을 연다: *"네트워크 밖으로 나가지 않는 코드 검색이 필요해요."*
> 댓글 14개. 답 없음. 그들은 Pinefind를 들어본 적도 없다.

한쪽은 해법을 만들었다. 다른 한쪽은 그걸 찾고 있다 — 첫 번째 사람이 절대 검색하지 않을 단어로.

Maya는 Pinefind를 *시맨틱 인덱싱 엔진*이라고 부른다. 팀은 "인덱싱"이라는 말을 하지 않는다. *"우리 코드가 사무실 밖으로 나갈 수 없어"*라고 말한다. 키워드 도구는 "Pinefind"나 "시맨틱 인덱싱"을 찾다가 아무것도 발견하지 못한다. **Getuser는 사람이 진짜로 필요한 것을 이해하고, 당신의 제품이 그것을 실제로 하는지 확인합니다:**

| 그들의 말 | 당신의 제품 |
| --- | --- |
| *"소스 코드가 사무실 밖으로 나갈 수 없어."* | 인덱싱과 추론이 100% 로컬에서 실행됨 |
| *"함수가 뭔지 모르겠어요."* | 이름이 아니라 코드가 하는 일로 검색 |
| *"리포지토리가 40개예요."* | 모든 리포에 걸친 하나의 쿼리 |

**만났어야 할 두 사람. 이제 만납니다.** Getuser가 그 사람을 찾고, 왜 잘 맞는지 설명하고, 솔직한 첫 답장을 초안으로 작성합니다 — 당신 없이 보내는 것은 없습니다.

<br>

## 배포는 인프라가 됐다. 배포(distribution)는 다음이다.

워크플로우를 떠나지 않고 만들고, 전 세계에 출시하고, 결제를 받고, 프로덕션을 지켜볼 수 있다. 그런데 사용자를 찾는 일은 다른 종류의 사람이 다른 곳에서 하는 두 번째 직업이 되어버린다.

소프트웨어를 출시하는 모든 단계는 인프라를 얻었다. 딱 하나를 빼고.

```text
✓ 소스 관리          git push
✓ 지속적 통합        ci: test & build
✓ 배포                vercel deploy
✓ 인증                auth: sessions
✓ 결제                checkout: live
✓ 관측                logs · traces · alerts
▸ 배포(distribution) getuser
```

배포는 소프트웨어의 **고유한 속성**이어야 한다고 생각한다 — 프로그래밍 가능하고, 지속적이며, 측정 가능하고, 버전 관리되며, 개발 라이프사이클의 일부인 것. `package.json`, `Dockerfile`, CI 파일만큼 자연스럽게.

**당신이 만들고. 당신이 운영하고. 당신이 배포한다.**

<br>

---

## 출시가 아니라, 매 릴리스와 함께 도는 루프

출시는 하루짜리 이벤트다. Getuser는 루프다. 모든 릴리스가 새로운 오디언스를 열 수 있다. 모든 반론이 미래의 기회가 될 수 있다. 모든 학습이 다음에 만들 것을 형성한다.

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   you       you        getuser       getuser    getuser     getuser          you        getuser       you
```

| 단계 | 누가 | 무슨 일이 일어나는가 |
| --- | --- | --- |
| **Understand** | Getuser | 코드, README, 릴리스 노트를 읽는다. 제품이 실제로 하는 일 — 그리고 아직 하지 못하는 일 — 의 살아있는 프로필을 만든다. |
| **Discover** | Getuser | GitHub, Reddit, Hacker News, Stack Overflow, Discord, X 등에서 공개 대화를 듣는다. 제품 이름을 언급하지 않아도 문제를 설명하는 사람을 찾는다. |
| **Match** | Getuser | 필요와 실제 역량을 비교한다. 맞지 않으면 그렇게 말하고 — 반론을 보관한다. |
| **Demonstrate** | Getuser | 특정한 의심을 해소할 증거를 제안한다: 벤치마크, 최소 재현 예제, 네트워크 확인. |
| **Distribute** | **당신** | 검토하고, 수정하고, 승인하거나 거부한다. 당신의 결정 없이는 아무것도 전송되지 않는다. |
| **Learn** | Getuser | 어떤 대화가 실제 사용으로 이어졌는지, 어떤 소스가 전환되고 어떤 소스가 노이즈인지 추적한다. 다음 릴리스에 피드백한다. |

### 어제의 "아직"이 오늘의 답이 된다

> **월요일.** Getuser가 GitHub `#128`을 찾는다: *"Ollama랑 쓸 수 있나요? 우리 소스 코드가 사무실 밖으로 나갈 수 없어요."*
> **판정:** 부분 일치 — v1.7의 원격 추론 때문에 **차단됨**. **보류, 미전송.** 반론이 저장된다.
>
> **2주 후.** Maya가 v1.8에서 `feat: local inference with Ollama`를 출시한다.
>
> **Getuser가 다시 연결한다.** 옛 반론이 새 릴리스로 해소된다. 이제 매치가 **강함**. 증거가 담긴 답장이 초안으로 작성된다. Maya가 승인한다.

changelog 한 줄이 그 문장을 쓰기 위해 만들어진 사람을 찾는다. 그것이 Continuous Distribution이다.

<br>

## 일곱 가지 답. 그중 하나만 피치다.

메시지 생성기는 항상 메시지를 쓴다. **Getuser는 먼저 결정한다 — 아무 말도 하지 않는 것도 정상적인 결과다.**

| 결정 | Getuser가 하는 일 |
| --- | --- |
| **도움 (Help)** | 제품을 언급하지 않고 진단 명령을 제공한다. |
| **질문 (Ask)** | 필요를 명확히 한다 — "오프라인"이 인터넷 없음인지, 데이터가 나가지 않는 것인지. |
| **보여주기 (Show)** | 질문을 해소하는 작고 재현 가능한 예제를 공유한다. |
| **추천 (Recommend)** | 제품을 제안한다 — 이용 가능한 역량이 필요를 충족할 때 **오직 그때만**. *유일한 피치.* |
| **나중에 다시 (Come back later)** | 미래 릴리스에서 사라질 수 있는 한계에 묶인 반론을 보관한다. |
| **학습 (Learn)** | 스레드에 끼어들지 않고 유용한 것을 기억한다. |
| **무시 (Ignore)** | 겉핥기식 매치나 어울리지 않는 개입을 버린다. |

## 맞는 증거는 의심에 따라 다르다.

테스트를 제안하는 것, 실행하는 것, 결과를 아는 것은 세 가지 다른 일이다. Getuser는 이들을 구분한다.

| 의심 | 증거 |
| --- | --- |
| *"더 빠른가?"* | 방법과 조건이 명시된 벤치마크. |
| *"내 환경에서 되나?"* | 그 환경에서의 최소 예제. |
| *"내 데이터가 나가나?"* | 실제 네트워크 동작 확인. |
| *"얼마나 시간을 아껴주나?"* | 실제 작업에서의 before / after. |

<br>

---

## 명령어

| 명령어 | 하는 일 |
| --- | --- |
| `getuser` | 만드는 동안 무슨 일이 있었고, 오늘 무엇이 중요한지. |
| **탐색 (Explore)** | |
| `getuser discover` | 제품이 필요한 사람 찾기 — 그 제품이 해결하는 문제를 설명하는 사람들. |
| `getuser inbox` | 대화를 검토하고 행동하기. 읽는 것은 아무것도 게시하지 않는다. |
| `getuser product` | Getuser가 당신의 제품에 대해 아는 것, 그리고 각 주장의 출처를 보기. |
| `getuser learn` | 시장이 가르쳐주는 것을 보기 — 관찰, 가설, 다음 테스트가 분리되어 있음. |
| `getuser progress` | 배포 진행 상황 보기 — 메시지 양이 아니라 시간에 걸친 의미 있는 작업. |
| **설정 (Setup)** | |
| `getuser sdk` | 선택 사항: 실제 제품 사용 측정 — 클릭 이후에 무슨 일이 일어나는지. |
| `getuser validate` | `getuser.yaml`을 로컬에서 검사 — pull request에서 리뷰되는 배포 규칙. |
| **환경 설정 (Preferences)** | |
| `getuser notifications` | 일일 또는 주간 다이제스트 설정. |
| `getuser share` | 진행 상황을 공개 페이지에 공유 — 언제든 취소 가능. |
| `getuser logout` | 로그아웃. |

`getuser --help`와 `getuser <command> --help`는 완전히 오프라인에서 동작합니다: 도움말 요청은 인증, 브라우저 열기, 프로젝트 상태 읽기를 하지 않습니다.

<details>
<summary><strong><code>getuser discover</code></strong> — 제품과 대조해 검증된 수요</summary>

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

라이브 모드는 멈췄던 곳에서 정확히 재개됩니다 — 재연결을 거쳐도 누락도 중복도 없습니다. 터미널을 닫거나, `q` 또는 `Ctrl+C`를 눌러도 서버에서 실행 중인 스캔은 멈추지 않습니다.

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — 결정의 공간</summary>

<br>

받은편지함은 배포 결정이 일어나는 곳입니다: 당신이 필요한 대화, 검토용으로 초안된 답장, 조용해진 스레드의 후속 조치.

항목을 이동하고, 하나를 열고, 초안을 **승인**하거나, 먼저 **수정**하거나, **취소**하세요. 수정하면 이전 승인은 무효화됩니다 — 전송되는 것은 마지막으로 본 것입니다. 모든 변경에는 확인이 필요합니다. 맨 `getuser inbox`는 아무것도 쓰지 않습니다.

```sh
getuser inbox          # interactive review
getuser inbox --json   # inspect drafts and conversations from a script
```

> 스크립트화된 단일 항목 결정(`review`, `approve`, `edit`, `cancel`)은 **이 버전에서는 사용할 수 없습니다**. 승인이 검토한 정확한 리비전에 묶일 수 있게 되기 전까지는 대화형 받은편지함을 사용하세요.

</details>

<details>
<summary><strong><code>getuser product</code></strong> — 살아있고 수정 가능한 프로필</summary>

<br>

Getuser가 수요 매칭에 사용하는 주장, 각 주장 뒤의 증거, 학습한 한계 — 그리고 현재 어떤 대화가 어떤 한계에 차단되어 있는지 확인하세요.

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

수정은 먼저 diff 미리보기를 보여주고, 실제로 본 리비전에 대해 전송됩니다. 버전 충돌은 조용한 덮어쓰기가 아니라 재읽기를 의미합니다.

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — 시장이 가르쳐주는 것</summary>

<br>

어떤 답장이 대화가 됐는지, 어떤 대화가 활성화가 됐는지, 어떤 소스가 전환되는 수요를 만드는지 — 그리고 어떤 소스가 노이즈를 만드는지. 관찰, 가설, 다음 테스트는 분리되어 유지됩니다.

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — 움직이는 점수</summary>

<br>

`getuser progress`는 배포 점수, 이전 윈도우 대비 델타, 추세를 보여줍니다. `getuser share`는 이를 공개 페이지에 게시합니다 — 언제든 취소 가능하며, 취소가 실제로 적용되도록 캐시되지 않습니다.

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — 다이제스트</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## 코드로서의 배포 (Distribution as Code)

배포 규칙은 리포지토리에, `getuser.yaml`에 살아있습니다. 당신의 팀은 나머지 소프트웨어와 마찬가지로 pull request에서 그 규칙을 두고 논쟁합니다.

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

`getuser validate`는 완전히 오프라인에서 실행되고, 서비스와 동일한 규칙을 적용하며, 오류 시 0이 아닌 코드로 종료합니다 — 그래서 CI에 바로 넣을 수 있습니다. 또한 잘 형식화됐지만 아무 의미 없는 파일도 잡아냅니다: 예산이 0인데 `approval: auto`인 경우, 모순되므로 거부됩니다.

설정은 명시적으로 동기화됩니다. 두 번째 머신에서의 pull이 로컬 수정을 조용히 덮어쓰지 않습니다 — 충돌은 표면화되고, 저절로 해소되지 않습니다.

<br>

## 어디서 듣는가. 어디서 답할 수 있는가.

Getuser는 빌더와 사용자가 실제로 대화하는 공개 대화에 귀를 기울입니다 — **GitHub, Reddit, Hacker News, Stack Overflow, Discord, X** 등.

답은 제자리에 갑니다: 대화 속의 답, 출판물 속의 워크스루, 기존 사용자가 이미 업데이트를 읽는 곳의 마이그레이션 경고. 어댑터는 개발자 커뮤니티(GitHub Discussions, DEV, Hashnode, Lemmy, Reddit), 소셜 및 연합 네트워크, 메신저와 팀 공간, 포럼과 블로그를 커버합니다.

**채널별 가이드 읽기 → [`docs/channels`](docs/channels/README.md)**

제공자 정책, 로컬 모더레이터, 계정 권한이 항상 우선합니다. 가이드는 어댑터를 설명할 뿐 — 모든 제공자가 활성화되어 있거나 모든 계정이 게시할 수 있다는 약속이 아닙니다.

<br>

## 기계에게도 맞춰진 도구

장식적인 것은 아무것도 `stdout`에 도달하지 않습니다. 사람을 위한 이야기는 `stderr`에 살고, `stdout`은 스크립트를 위한 것입니다.

- 데이터를 생성하는 모든 명령에 `--json` — 정확히 하나의 JSON 문서.
- `--live --json`은 타입이 지정된 NDJSON을 스트리밍합니다: `snapshot`, `stream_cursor`, `event`, `resync`, `revoked`, `error`.
- 정직한 종료 코드: `0` 성공 · `2` 잘못된 입력 또는 검증 오류 · 0이 아닌 값은 항상 실패.
- 잘못된 플래그 조합은 **모든 네트워크 접근 전에** 거부됩니다.
- 읽기는 절대 변경하지 않습니다. 쓰기는 항상 확인을 거칩니다.
- `GETUSER_API`는 다른 서버를 대상으로 합니다.

모든 뷰는 세 가지 상태를 구분합니다: **아직 데이터 없음**, **데이터 가져오는 중**, **서비스 도달 불가**. 빈 받은편지함은 고장 난 받은편지함이 아닙니다. 영원히 도는 스피너도, 지어낸 숫자도 없습니다.

**전체 계약 → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### 우리가 가는 방향

소프트웨어가 만들어지는 곳 — 개발 환경, 리포지토리, 창작 플랫폼, AI 에이전트 — 에 내장된 배포. 오늘날의 배포만큼 자연스럽게.

```text
✓ 애플리케이션 생성됨
✓ 데이터베이스 설정됨
✓ 인증 연결됨
✓ 결제 통합됨
✓ 애플리케이션 배포됨

? 첫 사용자를 찾아드릴까요?
  › 네, 제 허락 하에
    지금은 아니요
```

*이것은 방향이지 기능이 아닙니다.*

<br>

---

## 지속적 배포를 위한 열 가지 원칙

1. **소프트웨어는 그것을 원하는 사람들에게 닿아야 한다.** 가장 접근하기 쉬운 사람들에게가 아니라. 그들의 하루가 더 나아지는 사람들에게.
2. **배포는 출시 이벤트가 아니라 지속적이어야 한다.** 모든 릴리스는 발견될 새로운 기회 — 혹은 다시 발견될 기회다.
3. **실제 사용자를 이해하는 것이 제품 개발을 이끌어야 한다.** 사람들이 요청하는 것과 그들을 막는 것이 제품의 입력이다.
4. **도달보다 관련성이 중요하다.** 올바른 대화 하나가 천 번의 노출보다 낫다.
5. **시연은 홍보보다 강력하다.** 검증 가능한 것을 보여줘라. 사람들이 주장을 직접 확인하게 하라.
6. **의미 있는 결과가 허영 지표보다 중요하다.** 누군가 실제로 사용했는가? 나머지는 전부 노이즈다.
7. **빌더는 통제권을 유지해야 한다.** 당신의 결정 없이는 아무것도 전송되거나, 게시되거나, 구매되지 않는다.
8. **모든 릴리스는 배우고 다시 연결할 기회다.** 어제의 "아직"이 오늘의 답이 될 수 있다.
9. **제품 개발과 배포는 함께 진화해야 한다.** 두 개의 부서가 아니라 하나의 피드백 루프.
10. **배포는 소프트웨어 제작에 내장되어야 한다.** `package.json`, `Dockerfile`, CI 파일만큼 자연스럽게.

모든 매치, 모든 초안, 모든 추천 앞에서 Getuser는 하나의 질문을 던진다: ***이것이 작동하면 누구의 삶이 나아지는가?*** 때로 정직한 답은 "아직"이다 — 그리고 우리는 그 답을 바꾸는 릴리스를 기다린다.

**매니페스토 읽기 → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Getuser가 존재하는 이유

> *"배포는 소프트웨어의 속성이어야지, 이미 오디언스를 가진 자들의 특권이 되어서는 안 된다."*

소프트웨어가 프로덕션에서 작동할 때 일이 끝나는 게 아니다. 진짜 질문은 그것이 원하는 사람들에게 닿아 — 그리고 그들에게 무언가를 개선하는가다.

> *"누구나 소프트웨어를 만들 수 있는 세상에 들어서고 있다. 나도 누구나 사용자를 찾을 수 있게 만들고 싶다."*
>
> — **Daryl Eyinga**, Getuser 창업자 · 시니어 DevOps 엔지니어

<br>

---

## FAQ

<details>
<summary><strong>이거 스팸 봇인가요?</strong></summary>

<br>

아니요. Getuser는 쓰기 전에 결정하고, 아무 말도 하지 않는 것이 정상적인 결과입니다. 대량 발송은 없고, 당신의 승인이 없이는 아무것도 전송되지 않으며, `getuser.yaml`에서 승인은 기본값이 `required`이고, 커뮤니티 규칙과 제공자 정책이 항상 우선합니다.

</details>

<details>
<summary><strong>오디언스, 광고 예산, 마케팅 배경이 필요한가요?</strong></summary>

<br>

아니요. 그게 핵심입니다. Getuser는 이미 가진 것 — 코드, README, 릴리스 노트 — 에서 출발해, 당신이 해결한 문제를 이미 설명하고 있는 사람들을 찾습니다.

</details>

<details>
<summary><strong>SDK를 설치해야 하나요?</strong></summary>

<br>

아니요. SDK는 선택 사항입니다. 없이도 Getuser는 제품을 이해하고, 수요를 찾고, 답장을 초안으로 작성합니다. 있으면(`getuser sdk`), 루프가 증거로 닫힙니다: 이 답장이 이 행동을 한 이 사용자로 이어졌다.

</details>

<details>
<summary><strong>터미널을 닫으면 어떻게 되나요?</strong></summary>

<br>

작업은 당신이 설정한 한계와 예산 안에서 서버 측에서 계속됩니다. 다음에 `getuser`를 실행하면, 만드는 동안 무슨 일이 있었는지 브리핑이 보여줍니다.

</details>

<details>
<summary><strong>찾은 사람 한 명당 돈을 내나요?</strong></summary>

<br>

아니요. 연락처당 요금도 없고, 사용자·전환·매출에 대한 약속도 없습니다. 검색이 아무것도 찾지 못하거나, 당신의 제품이 아직 맞지 않는다고 결론내릴 수 있습니다 — 그것도 여전히 작업이며, 정직한 결과입니다.

</details>

<details>
<summary><strong>백그라운드 사용량을 제어할 수 있나요?</strong></summary>

<br>

네: 크레딧 기반의 일일 작업 상한, 프로젝트별 소비 추적, 일시정지 스위치, 알림이 있습니다. 자동 충전은 별도의 권한으로, 명시적으로 부여하고 월간 지출 상한이 있습니다.

</details>

<br>

## 커뮤니티 &amp; 지원

- **실제 작동 보기** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **출시 지원하기** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **버그와 기능 요청** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **오프라인으로 보는 짧은 투어** — `getuser --help`
- **환경설정이 걱정될 때** — `getuser validate`
- **기여하기** — [CONTRIBUTING.md](CONTRIBUTING.md) · **릴리스** — [CHANGELOG.md](CHANGELOG.md)
- **브랜드 자산** — [getuser.io/brand](https://getuser.io/brand)

Getuser가 당신의 릴리스 중 하나가 쓰여진 사람을 찾는 데 도움을 줬다면, **[레포에 별표를 달아주세요](https://github.com/polymerix-labs/getuser-cli)** — 다른 빌더들도 그렇게 찾습니다.

<br>

## 라이선스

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
  <strong>당신이 만들고. 당신이 운영하고. 당신이 배포한다.</strong><br>
  <sub>모든 위대한 제품은 자신의 사용자를 찾을 기회를 받을 자격이 있다.</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
