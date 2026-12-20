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
| 发布开源项目 | `getuser threads` | 一个你能回答的具体问题，附带待审草稿。 |
| 运营 SaaS | `getuser insights` | 在[度量](#衡量激活)就绪后，关于哪些来源带来激活的证据。 |
| 在多个项目间分配时间 | `getuser portfolio` | 显示每条建议基于多少数据的对比。 |

<details>
<summary><strong>如何验证、同步和修改规则</strong></summary>

先在本地运行 `getuser validate`，再查看 `git diff -- getuser.yaml`。验证检查的是文件，不是账号权限。仅 git push 不会同步设置。记录已交付版本时，`getuser release <version>` 会发送不含 `sdk` 块的配置，以及 Git remote。

| 设置 | 改变什么 |
| --- | --- |
| `distribution.approval` | 审核是默认。`auto` 可不经再次确认发布符合条件的免费动作。 |
| `distribution.budget.monthly` | EUR 支出上限。提高它不会给钱包充值。 |
| `distribution.test` | `true` 请求对比。实际目标取决于渠道能力和访问权限。 |
| `distribution.schedule.at` | 以 ISO 8601 格式请求发布时间。用 `getuser live` 查看运行结果。 |
| `distribution.history` | 提供过往帖子的上下文。URL 不等于授权账号。 |
| `users.known` | 记录已确认的角色和问题。不要写入个人信息。 |

登录令牌和提供商密钥不要进 Git。渠道访问用 `getuser connect <provider>`。SDK 令牌是可公开的事件密钥，不是你的登录凭证。

</details>

## 第一次对话

你刚发布了**"双向日历同步"**。你可以花一个晚上写发布帖。或者，找到这个问题：

> 客户总在同一时间段约我。能不能在两个日历上都占住时间，又不让任何一方看到我还在为谁工作？

这位自由职业者要找的不是*双向同步*。他/她想保护一段客户关系。

这是 CLI 中一个虚构的会话和草稿（为清晰起见已缩短）：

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

**安装前先检查你的 Git remote。** Getuser 会把项目名称和 URL 发给服务。同步时也可能发送 Git remote，即使你用了不同的 `--url`。只想分享一个公开产品页的话，在没有 Git remote 的目录里开始，并用 `getuser onboard --url https://example.com`（换成你自己的 URL）。

运行 `getuser` 并在浏览器中登录。Getuser 读取本地项目元数据，通过 `getuser.yaml` 关联目录，并展示它对你产品的理解。

在档案确认时，**`y` 确认，`e` 暂停以便修正，回车停止**。再运行 `getuser` 即可继续。渠道设置暂时可以跳过。

```sh
getuser product       # 能力、限制与未经验证的声明
getuser discover      # 最近一次扫描与最新信号
getuser inbox --unread
```

对我们的日历工具来说，关键区别在于它是复制会议详情，还是只把时间标记为忙碌。相信草稿之前先确认这一点。

### 2. 给它你真正拥有的时间

```sh
getuser today --minutes 15
```

`today` 按顺序选出适合你时间的任务，每条都给出理由。默认 30 分钟。在平静的一天，这是完全合理的结果：

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

关掉终端。发现工作在会话之间由服务持续运行。明天 `getuser` 会打开你的简报：就绪任务、草稿、未读项和进行中的运行。`getuser tasks` 查看整个面板，包括等待依赖项（如关联的 GitHub PR）的工作。

### 3. 决定什么值得回复

```sh
getuser threads          # 会话列表与草稿预览
getuser threads --json   # 完整的待处理动作（含长草稿）
getuser connections      # 查看已连接的账号
```

终端预览每个草稿最多 12 行。批准前请检查完整文本、目标和账号。[渠道指南](channels/README.md)涵盖 [Reddit](channels/reddit.md)、[GitHub Discussions](channels/github-discussions.md)、[DEV](channels/devto.md)、[Bluesky](channels/bluesky.md) 等的权限和本地规则。发现、发布和报告的支持程度因提供商而异。

| 你的决定 | 命令 |
| --- | --- |
| 稍后再说 | `getuser inbox` 审阅或暂缓 |
| 丢弃草稿 | `getuser threads --cancel <action-id>` |
| 批准一个真实动作 | `getuser threads --approve <action-id>` |
| 确认是否已发布 | `getuser live --watch` |

把 `<action-id>` 换成草稿上的 ID。**批准是把执行排入队列。送达是另一个结果。** Ctrl+C 停止观察，不会取消动作。

## 衡量激活

对日历工具来说，第一个胜利是**在不泄露私密细节的情况下同步了一个忙碌块**。帖子上的反应无法告诉你它是否发生了。[Getuser Web SDK](https://github.com/polymerix-labs/getuser-web#readme) 让你记录这一刻。

```sh
getuser instrument       # 打印本项目的接入方式并检查事件上报
getuser insights         # 区分已测量的发现与假设
getuser insights --json  # 包含按来源的归因
```

| 问题 | 看哪里 | 怎么用答案 |
| --- | --- | --- |
| 有人回应了吗？ | `getuser report --run <run-id>` | 结合会话查看提供商报告的反应、评论和成本。 |
| 有人用了功能吗？ | `getuser instrument` → `getuser insights` | 在解读激活缺失之前，先确认事件在到达。 |
| 什么在阻碍采用？ | `getuser inbox` → `getuser insights` | 找反复出现的异议。一个问题是线索，不是趋势。 |
| 哪个项目值得我下一个小时？ | `getuser portfolio` | 把激活与会话数、信号数和数据质量放在一起对比。 |

<details>
<summary><strong>把 Web 应用接到你关心的结果上</strong></summary>

在 Web 应用中安装[浏览器 SDK](https://www.npmjs.com/package/getuser-web)。`getuser instrument` 不会改你的代码。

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

假设你测试了改期并修复了会议详情泄露。修复上线后，记录版本并查看变化：

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` 记录已有版本，不部署代码。带着已验证的行为和限制回到最初的问题。**那就是一群你已经知道如何帮助的发布受众。**

## 命令

`getuser help` 查看简短导览。**常被混淆的三个视图：**

| 命令 | 你看到什么 |
| --- | --- |
| `getuser discover` | 已扫描来源中人们在问什么。 |
| `getuser inbox` | 需要你注意的事：回复和跟进。 |
| `getuser threads` | 可逐个批准或取消的会话与待处理草稿。 |

<details>
<summary><strong>完整索引 · getuser-cli 0.10.1 已注册的 31 个命令</strong></summary>

单独运行 `getuser` 用于安装、继续或查看简报。尖括号里的值换成你自己的。索引包含短帮助里没有的命令。

| 目标 | 命令 |
| --- | --- |
| 登录或清除本地会话 | `getuser login` · `getuser logout` |
| 安装或关联目录 | `getuser onboard` · `getuser init` |
| 本地检查项目文件 | `getuser validate` |
| 查看产品及其声明 | `getuser product` · `getuser evidence` |
| 记录已发布的版本 | `getuser release <version>` |
| 发现问题并分类 | `getuser discover` · `getuser inbox` |
| 选择今日工作或看全板 | `getuser today` · `getuser tasks` |
| 授权提供商或检查权限 | `getuser connect <provider>` · `getuser connections` |
| 审阅草稿并确认送达 | `getuser threads` · `getuser live` |
| 结果与成本 | `getuser report` · `getuser credits` |
| 度量与使用情况 | `getuser instrument` · `getuser users` · `getuser insights` |
| 项目对比 | `getuser portfolio` |
| 进度与公开链接 | `getuser progress` · `getuser share` |
| 管理摘要推送 | `getuser notifications` |
| 查看推荐网络成员资格 | `getuser network` |
| 暂停或恢复项目 | `getuser pause` · `getuser resume` |
| 仅沙盒 · 0.10.1 存在已知路由问题 | `getuser placements` |
| 已废弃 · 仅旧项目 | `getuser plan` · `getuser launch` |

**版本说明：** 在 npm `0.10.1` 中，部分位置参数子命令会退回列表视图而不执行变更：任务创建与流转、单条 evidence 操作、insight 动作和网络变更。placements 命令也会错误路由请求。此版本请勿依赖这些操作。

</details>

<details>
<summary><strong>发现需求并核对证据</strong></summary>

| 命令 | 用途 |
| --- | --- |
| `getuser discover --live` | 观察信号到达。安静的扫描只说明检查了哪些来源。 |
| `getuser inbox --channel reddit` | 聚焦单一渠道的会话。 |
| `getuser evidence` | 查看项目的证据库。 |
| `getuser users` | 查看使用情况与推断档案。会话不是唯一的人。 |
| `getuser users --pin <id>` | 把你独立确认的档案存入 YAML 的 `users.known`。 |
| `getuser insights` | 谁需要产品、为什么有人不采用、什么带来了使用、下一步测什么。 |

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

`getuser credits` 显示可用和已预留资金。钱包余额与 YAML 中的 EUR 预算是两个独立控制项。充值可能打开结账页；它不是余额查询。

**付费 placements 目前是沙盒**，不是真实库存或保证触达的报价。真实 placement 需要已签约的合作伙伴，并对最高金额单独批准。预留会冻结资金；草稿不是交付证明。状态不确定的订单必须先核对再重试。

</details>

<details>
<summary><strong>探索产品间的选择性推荐</strong></summary>

`getuser network` 显示参与情况、推荐和已测量的计数。宿主声明推荐可能出现的位置（如空状态）。两个产品都同意后才上线。宿主还需集成 [Web SDK](https://github.com/polymerix-labs/getuser-web) 来展示。

匹配只是提议。任一方都可拒绝或暂停推荐。赞助 placements 会有标注，归因使用不透明的引荐密钥，而不是在产品之间传递用户身份。

</details>

<details>
<summary><strong>在脚本或现有项目中使用 CLI</strong></summary>

```sh
getuser validate              # 本地检查；配置无效时以 2 退出
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

在支持的命令上，`--json` 把数据写到 stdout。它**不是** dry run。`getuser validate --json` 请检查返回的 `errors` 数组。纯文本日志用 `NO_COLOR=1`。

`getuser pause --run <run-id>` 针对单个运行；`getuser resume` 恢复整个项目。暂停不会撤下已发布内容，也不回滚扣费。

</details>

## 帮助

| 你看到什么 | 试试 |
| --- | --- |
| 没有 `threads`，或帮助仍以 `plan` 开头 | 运行 `npm ls -g getuser-cli --depth=0` 检查，然后 `npm install -g getuser-cli@latest` 更新。`0.10.1` 包的 `--version` 会报旧版本号。 |
| `getuser` 只有 `serve` 和 `migrate` | shell 找到的是 Python 服务端。运行 `npx getuser-cli@latest --help`，或停用 Python 环境。 |
| 没有 Git remote | 安装时用 `getuser onboard --url https://example.com`（你的公开项目 URL）。 |
| 还没有会话 | 先看 `getuser product`，再用 `getuser discover` 看最近扫描。来源访问用 `getuser connections` 检查。 |
| `Could not reach Getuser` | 帮助和验证在本地可用。登录、发现和报告需要服务。`GETUSER_API` 默认为 `https://api.getuser.io`；只把你信任的端点用于令牌。 |

## 在你刚交付的功能上试试

选一个你的功能能回答的问题。在项目里运行 `getuser`，然后 `getuser discover`。如果人们的措辞比你 README 里的更好，就从那里开始。

[获取 CLI](https://www.npmjs.com/package/getuser-cli) · [渠道指南](channels/README.md) · [Web SDK](https://github.com/polymerix-labs/getuser-web#readme) · [参与贡献](../CONTRIBUTING.md) · [报告问题](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
