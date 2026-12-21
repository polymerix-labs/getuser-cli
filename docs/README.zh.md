<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <b>🇨🇳 简体中文</b> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">找到那些已经在寻找你所构建之物的人。</h1>

<p align="center">
  <strong>面向开发者的分发，就在终端里。</strong><br>
  Getuser 找到相关问题，为你草拟待审回复，并展示哪些对话带来了产品使用。
</p>

<p align="center">
  <strong><a href="https://getuser.io/">官网</a> · <a href="#快速开始">文档</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#第一次对话">演示</a> · <a href="channels/README.md">渠道</a> · <a href="#命令">命令</a> · <a href="#衡量激活">度量</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="最新 npm 版本" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#快速开始"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI 状态" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="用于衡量激活的 Web SDK" src="https://img.shields.io/badge/Web_SDK-衡量激活-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="在 YouTube 搜索 getuser-cli" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="在 Reddit 分享 Getuser" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="在 Product Hunt 搜索 Getuser" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · 在你的项目中运行。[私有仓库？先读这里。](#快速开始)

登录一次即可探索需求。开始不需要发布账号、追踪 SDK 或广告预算。

## Distribution as Code

**在同一个 pull request 里，交付一个功能和寻找它第一批用户的实验。**

Getuser 在你的项目中创建 `getuser.yaml`。保留生成的 ID 和 SDK 设置。像审查代码一样审查规则：

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # 先审核
  budget:
    monthly: 0        # EUR 0
  test: true          # 对比渠道
```

`test: true` 让你在保留人工审核和 **€0 预算**的前提下对比符合条件的渠道。有了[激活追踪](#衡量激活)，你能回答一个比"哪条帖子点赞更多？"更好的问题：**哪条带来了真正用过功能的人？**

| 你所处的阶段 | 从这里开始 | 有用的结果 |
| --- | --- | --- |
| 验证一个想法 | `getuser discover` | 人们用来描述问题的措辞。 |
| 发布开源项目 | `getuser inbox` | 一个你能回答的具体问题，附带待审草稿。 |
| 运营 SaaS | `getuser learn` | 在[度量](#衡量激活)就绪后，关于哪些来源带来激活的证据。 |

<details>
<summary><strong>如何验证、同步和修改规则</strong></summary>

使用 `getuser validate` 和 `git diff -- getuser.yaml` 检查配置。

| 设置 | 改变什么 |
| --- | --- |
| `distribution.approval` | 审核是默认。`auto` 可不经再次确认发布符合条件的免费动作。 |
| `distribution.budget.monthly` | EUR 支出上限。提高它不会给钱包充值。 |
| `distribution.test` | `true` 请求对比。实际目标取决于渠道能力和访问权限。 |
| `distribution.history` | 提供过往帖子的上下文。URL 不等于授权账号。 |
| `users.known` | 记录已确认的角色和问题。不要写入个人信息。 |

不要把密钥提交到 Git。请在控制台管理连接。

</details>

## 第一次对话

你刚发布了**"双向日历同步"**。你可以花一个晚上写发布帖。或者，找到这个问题：

> 客户总在同一时间段约我。能不能在两个日历上都占住时间，又不让任何一方看到我还在为谁工作？

这位自由职业者要找的不是*双向同步*。他/她想保护一段客户关系。

`getuser inbox`

> Try sharing availability only. Create an event called “Private test” and check the second calendar as a guest. Can you see the title or the meeting link, or just “Busy”?

草稿甚至不需要链接。读原帖，确认社区规则，并确保建议对那些日历确实成立。如果提到你的工具，说明是你做的。

现在想象后续追问：*"有人改期时，它也会隐藏会议链接吗？"*

这就是一个回归测试、文档里的一行字、以及交付后回访那个人的理由。验证过行为之后，它甚至可能改变你主页的第一句话：

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**一次对话刚刚给了你：一个测试用例、一个更好的卖点、一个值得回访的人。**

## 快速开始

### 1. 确认 Getuser 理解了什么

`getuser --url https://example.com`

运行 `getuser` 并在浏览器中登录。Getuser 读取本地项目元数据，通过 `getuser.yaml` 关联目录，并展示它对你产品的理解。

在档案确认时，**`y` 确认，`e` 暂停以便修正，回车停止**。再运行 `getuser` 即可继续。渠道设置暂时可以跳过。

```sh
getuser product       # 能力、限制与未经验证的声明
getuser discover      # 最近一次扫描与最新信号
getuser inbox --unread
```

对我们的日历工具来说，关键区别在于它是复制会议详情，还是只把时间标记为忙碌。相信草稿之前先确认这一点。

### 2. 给它你真正拥有的时间

用 `getuser` 查看每日简报。

### 3. 决定什么值得回复

```sh
getuser inbox
getuser inbox --json
```

在交互式收件箱中核对目标、账号和内容。批准不代表已送达。

## 衡量激活

对日历工具来说，第一个胜利是**在不泄露私密细节的情况下同步了一个忙碌块**。帖子上的反应无法告诉你它是否发生了。[Getuser Web SDK](https://github.com/polymerix-labs/getuser-web#readme) 让你记录这一刻。

```sh
getuser sdk       # 打印本项目的接入方式并检查事件上报
getuser learn         # 区分已测量的发现与假设
getuser learn --json  # 包含按来源的归因
```

| 问题 | 看哪里 | 怎么用答案 |
| --- | --- | --- |
| 有人用了功能吗？ | `getuser sdk` → `getuser learn` | 在解读激活缺失之前，先确认事件在到达。 |
| 什么在阻碍采用？ | `getuser inbox` → `getuser learn` | 找反复出现的异议。一个问题是线索，不是趋势。 |

<details>
<summary><strong>把 Web 应用接到你关心的结果上</strong></summary>

在 Web 应用中安装[浏览器 SDK](https://www.npmjs.com/package/getuser-web)。`getuser sdk` 不会改你的代码。

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// 只在获得必要同意之后初始化。
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// 只在忙碌块确认后由你的应用发出。
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

记录事件和把它计为激活是两步。本例中项目的激活定义是 `{"kind":"action","name":"private_conflict_blocked"}`，通过 `PUT /v1/projects/{project_id}/activation` 设置。

客户名、会议链接和事件细节不要进分析。URL 和报错也要检查。浏览器代码里不要用登录令牌。

带标记的链接可以把使用归因到具体动作。没有链接的有用回复仍可能带来反馈，但没有证据就不要把之后的注册算作它的成果。

</details>

### 交付时闭环

```sh
getuser product --changes
getuser inbox
```

## 命令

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
<summary><strong>发现需求并核对证据</strong></summary>

| 命令 | 用途 |
| --- | --- |
| `getuser discover --live` | 观察信号到达。安静的扫描只说明检查了哪些来源。 |
| `getuser inbox --channel reddit` | 聚焦单一渠道的会话。 |
| `getuser learn` | 谁需要产品、为什么有人不采用、什么带来了使用、下一步测什么。 |

</details>

<details>
<summary><strong>养成习惯、收取摘要、分享进度</strong></summary>

`getuser progress` 展示十周日历并解释 28 天 Distribution Score。成果单独报告。更高的分数说明的是你做过的工作，不是赢来的客户数。

```sh
getuser notifications                         # 偏好与最新摘要
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # 关闭摘要
```

要分享成果，先在控制台启用项目的公开空间。`getuser share` 输出进度页、社交卡片和 README 徽章链接。可见性可配置：`getuser share --on calendar --off score,outcomes` 公开日历但隐藏分数和成果。

</details>

<details>
<summary><strong>在考虑付费触达之前先弄清成本</strong></summary>

**付费 placements 目前是沙盒**，不是真实库存或保证触达的报价。真实 placement 需要已签约的合作伙伴，并对最高金额单独批准。预留会冻结资金；草稿不是交付证明。状态不确定的订单必须先核对再重试。

</details>

<details>
<summary><strong>探索产品间的选择性推荐</strong></summary>

匹配只是提议。任一方都可拒绝或暂停推荐。赞助 placements 会有标注，归因使用不透明的引荐密钥，而不是在产品之间传递用户身份。

</details>

<details>
<summary><strong>在脚本或现有项目中使用 CLI</strong></summary>

```sh
getuser validate              # 本地检查；配置无效时以 2 退出
getuser --json
getuser inbox --json
```

在支持的命令上，`--json` 把数据写到 stdout。它**不是** dry run。`getuser validate --json` 请检查返回的 `errors` 数组。纯文本日志用 `NO_COLOR=1`。

</details>

## 帮助

| 你看到什么 | 试试 |
| --- | --- |
| `getuser` 只有 `serve` 和 `migrate` | shell 找到的是 Python 服务端。运行 `npx getuser-cli@latest --help`，或停用 Python 环境。 |
| 没有 Git remote | 安装时用 `getuser --url https://example.com`（你的公开项目 URL）。 |
| `Could not reach Getuser` | 帮助和验证在本地可用。登录、发现和报告需要服务。`GETUSER_API` 默认为 `https://api.getuser.io`；只把你信任的端点用于令牌。 |

## 在你刚交付的功能上试试

选一个你的功能能回答的问题。在项目里运行 `getuser`，然后 `getuser discover`。如果人们的措辞比你 README 里的更好，就从那里开始。

[获取 CLI](https://www.npmjs.com/package/getuser-cli) · [渠道指南](channels/README.md) · [Web SDK](https://github.com/polymerix-labs/getuser-web#readme) · [参与贡献](../CONTRIBUTING.md) · [报告问题](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
