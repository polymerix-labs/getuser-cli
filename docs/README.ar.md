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

<h1 align="center">بينما أنت تبني، يجدك Getuser المستخدمين.</h1>

<p align="center">
  <strong>التوزيع المستمر للمطوّرين.</strong><br>
  الأمر المفقود بعد النشر.
</p>

<p align="center">
  لقد سلّمت منتجك. في مكان ما، هناك من يريد بالضبط ما بنيته.<br>
  يجدهم Getuser، ويتحقق أن منتجك يحلّ مشكلتهم حقًا،<br>
  ويساعدك على تقديم الدليل — ويخبرك إن كان ذلك قد أفاد فعلًا.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="إصدار npm" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="تنزيلات npm" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#your-ci-is-green-what-about-your-distribution"><img alt="التوزيع المستمر مع Getuser" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#install"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="رخصة MIT" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Getuser على Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="Getuser على YouTube" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>الموقع</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>البيان</strong></a> ·
  <a href="#install"><strong>التثبيت</strong></a> ·
  <a href="#the-commands"><strong>الأوامر</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>شاهد</strong></a>
</p>

<p align="center">
  <sub>
    <a href="../README.md">English</a> ·
    <a href="README.fr.md">Français</a> ·
    <a href="README.es.md">Español</a> ·
    <a href="README.de.md">Deutsch</a> ·
    <a href="README.pt.md">Português</a> ·
    <a href="README.ja.md">日本語</a> ·
    <a href="README.ko.md">한국어</a> ·
    <a href="README.zh.md">中文</a> ·
    <a href="README.hi.md">हिन्दी</a> ·
    <strong><a href="README.ar.md">العربية</a></strong>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← the step that was missing
```

<br>

<a id="install"></a>

## التثبيت

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** شغّله داخل مجلد مشروعك. لا ميزانية إعلانات، ولا شيء تحتاج كتابته مسبقًا، ولا شيء يُرسَل دونك.

هذا كل الإعداد. تسجيل دخول واحد عبر GitHub، وتأكيد المنتج الذي تريد متابعته، ويصبح الأمر نفسه نقطة عودتك اليومية.

<a id="your-ci-is-green-what-about-your-distribution"></a>

### CI لديك أخضر. ماذا عن توزيعك؟

أنت تدمج باستمرار. تنشر باستمرار. **الآن توزّع باستمرار.**

[![التوزيع المستمر مع Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

أظهر أن عملك يتجاوز النشر. ضع هذا الشارة بجانب CI في ملف README الخاص بك:

```md
[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## إنشاء البرمجيات يتسارع. الانتباه البشري لا يتسارع.

يتيح لك الذكاء الاصطناعي تحويل أي فكرة إلى برمجيات تعمل في ظهيرة واحدة. المطوّرون، وروّاد الأعمال، والمستقلون المبدعون، والمصممون، والطلاب الذين لديهم فكرة — العالم ينتج اليوم برمجيات أكثر من أي وقت مضى.

أما إيجاد الأشخاص الذين يريدونها، فما زال يتطلب مهنة مختلفة.

منتجات عظيمة تختفي باستمرار — **ليس لأنها لا تعمل، بل لأن الأشخاص المناسبين لم يسمعوا عنها قط.** أصبح البناء يحتاج ظهيرة واحدة. أما أن يجدك الناس، فما زال يحتاج يوم إطلاق، ومنشورًا محظوظًا، أو جمهورًا لا تملكه.

أصبح التوزيع أحد أكبر الاختناقات في عالم البرمجيات. **Getuser وُجد لإزالته.**

<br>

## شخصان يعانيان المشكلة نفسها. لا يلتقيان أبدًا.

> **الأحد، الساعة 23:47.** تُسلّم مايا **Pinefind**، أداة بحث برمجية محلية تعمل من الطرفية.
> الاثنين، تحدّق في صفحة npm الخاصة بها. `212 تنزيلًا · 0 محادثات`. لا تستطيع أن تعرف إن كان أحدهم بحاجة إليها.
>
> **في الأسبوع نفسه.** يفتح فريق نقاشًا على GitHub `#128`: *"نحتاج بحثًا برمجيًا لا يغادر شبكتنا أبدًا."*
> 14 تعليقًا. لا إجابة. لم يسمعوا قط عن Pinefind.

أحدهما بنى الحل. والآخر يبحث عنه — بكلمات لن يبحث بها الأول أبدًا.

تسمّي مايا Pinefind *محرك فهرسة دلالية*. أما الفريق فلا يقول "فهرسة" أبدًا. يقول *شيفرتنا لا تستطيع مغادرة المكتب*. أدوات البحث بالكلمات المفتاحية تبحث عن "Pinefind" أو "فهرسة دلالية" ولا تجد شيئًا. **يفهم Getuser ما يحتاجه الشخص، ويتحقق أن منتجك يحققه فعلًا:**

| كلماتهم | منتجك |
| --- | --- |
| *"شيفرتنا المصدرية لا تستطيع مغادرة المكتب."* | الفهرسة والاستدلال يعملان محليًا بنسبة 100% |
| *"لا أعرف ما اسم الدالة."* | البحث بما يفعله الكود، لا باسمه |
| *"لدينا 40 مستودعًا."* | استعلام واحد عبر كل المستودعات |

**كان يجب أن تلتقيا. والآن التقيتما.** يجد Getuser الشخص، ويشرح لماذا يناسبك، ويحرّر أول ردّ صادق — ولا يرسل شيئًا دونك.

<br>

## أصبح النشر بنية تحتية. التوزيع هو التالي.

يمكنك البناء، والنشر في كل أنحاء العالم، وتحصيل المدفوعات، ومراقبة الإنتاج، دون مغادرة سير عملك. ثم يتحول إيجاد المستخدمين إلى وظيفة ثانية، تُنجز في مكان آخر، بواسطة نوع مختلف من الأشخاص.

كل خطوة في إطلاق البرمجيات حصلت على بنيتها التحتية. عدا واحدة.

```text
✓ Source control          git push
✓ Continuous integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

نعتقد أن التوزيع يجب أن يكون **خاصية أصيلة في البرمجيات** — قابلة للبرمجة، ومستمرة، وقابلة للقياس، وقابلة للتحكم بالإصدار، وجزءًا من دورة حياة التطوير. طبيعية كما هي `package.json` أو `Dockerfile` أو ملف CI.

**أنت تبنيها. أنت تشغّلها. أنت توزّعها.**

<br>

---

## ليست إطلاقًا. حلقة تعمل مع كل إصدار.

الإطلاق يوم واحد. Getuser حلقة. كل إصدار قد يفتح جمهورًا. كل اعتراض قد يصبح فرصة مستقبلية. كل درس يوجه ما تبنيه تاليًا.

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   you       you        getuser       getuser    getuser     getuser          you        getuser       you
```

| الخطوة | من | ما يحدث |
| --- | --- | --- |
| **الفهم** | Getuser | يقرأ شيفرتك وREADME وملاحظات الإصدار. يبني ملفًا حيًا لما يفعله المنتج فعلًا — وما لا يفعله بعد. |
| **الاكتشاف** | Getuser | يصغي إلى المحادثات العامة على GitHub وReddit وHacker News وStack Overflow وDiscord وX وغيرها. يجد الأشخاص الذين يصفون المشكلة — حتى لو لم يسمّوا منتجك قط. |
| **المطابقة** | Getuser | يقارن الحاجة بالقدرات الحقيقية. يقول بصدق عندما لا تناسب — ويحتفظ بالاعتراض. |
| **الإثبات** | Getuser | يقترح الدليل الذي يحسم الشك المحدد: معيار قياس، مثال مصغّر، فحص شبكة. |
| **التوزيع** | **أنت** | تراجع وتحرّر وتوافق أو ترفض. لا يُرسَل شيء دون قرارك. |
| **التعلّم** | Getuser | يتتبع أي المحادثات أدت إلى استخدام حقيقي، وأي المصادر تحوّل وأيها يبهّج. يعيد تغذية ذلك في إصدارك التالي. |

### "ليس بعد" في الأمس تصبح إجابة اليوم

> **الاثنين.** يجد Getuser على GitHub `#128`: *"هل يمكنني استخدام هذا مع Ollama؟ شيفرتنا المصدرية لا تستطيع مغادرة المكتب."*
> **الحكم:** تطابق جزئي — **محجوب** بالاستدلال عن بُعد في الإصدار 1.7. **مُحتفَظ به، غير مرسَل.** يُحفَظ الاعتراض.
>
> **بعد أسبوعين.** تُسلّم مايا `feat: local inference with Ollama` في الإصدار 1.8.
>
> **يعود Getuser للتواصل.** حُلّ الاعتراض القديم بالإصدار الجديد. المطابقة الآن **قوية**. تُحرَّر مسودة ردّ بالدليل. توافق مايا عليها.

سطر واحد في سجل التغييرات يجد الشخص الذي كُتب من أجله. هذا هو التوزيع المستمر.

<br>

## سبع طرق للإجابة. واحدة فقط هي العرض الترويجي.

مولّد الرسائل يكتب رسالة دائمًا. **أما Getuser فيقرر أولًا — وعدم قول شيء نتيجة طبيعية.**

| القرار | ما يفعله Getuser |
| --- | --- |
| **المساعدة** | يعطي أمرًا تشخيصيًا دون ذكر منتجك. |
| **السؤال** | يوضّح الحاجة — هل "دون اتصال" تعني بلا إنترنت، أم بلا بيانات تغادر؟ |
| **الإظهار** | يشارك مثالًا صغيرًا قابلًا للتكرار يحسم السؤال. |
| **التوصية** | يقترح المنتج — **فقط** عندما تفي قدرة متاحة بالحاجة. *العرض الوحيد.* |
| **العودة لاحقًا** | يحتفظ باعتراض مرتبط بحدّ قد يزول في إصدار مستقبلي. |
| **التعلّم** | يتذكر شيئًا مفيدًا دون التدخل في النقاش. |
| **التجاهل** | يُسقط تطابقًا سطحيًا أو تدخلًا في غير موضعه. |

## الدليل المناسب يعتمد على الشك.

اقتراح اختبار، وتشغيله، ومعرفة نتيجته — ثلاثة أشياء مختلفة. يبقيها Getuser منفصلة.

| الشك | الدليل |
| --- | --- |
| *"هل هو أسرع؟"* | معيار قياس، مع الطريقة والشروط. |
| *"هل يعمل في بيئتي؟"* | مثال مصغّر في تلك البيئة. |
| *"هل تغادر بياناتي؟"* | فحص لسلوك الشبكة الفعلي. |
| *"كم من العمل يوفّر؟"* | مقارنة قبل / بعد على مهمة حقيقية. |

<br>

---

<a id="the-commands"></a>

## الأوامر

| الأمر | ما يفعله |
| --- | --- |
| `getuser` | ما حدث بينما كنت تبني، وما يهم اليوم. |
| **الاستكشاف** | |
| `getuser discover` | اعثر على أشخاص يحتاجون منتجك — أشخاص يصفون مشكلات يحلّها. |
| `getuser inbox` | راجع المحادثات واتخذ إجراء. القراءة لا تنشر شيئًا. |
| `getuser product` | شاهد ما يعرفه Getuser عن منتجك، ومن أين جاء كل ادعاء. |
| `getuser learn` | شاهد ما يعلّمك إياه السوق — الملاحظات والفرضيات والاختبار التالي، محفوظة بشكل منفصل. |
| `getuser progress` | شاهد تقدّم توزيعك — عمل ذو معنى عبر الزمن، لا حجم الرسائل. |
| **الإعداد** | |
| `getuser sdk` | اختياري: قِس الاستخدام الفعلي للمنتج — ما يحدث بعد النقرة. |
| `getuser validate` | افحص `getuser.yaml` محليًا — قواعد التوزيع تُراجَع في طلب دمج. |
| **التفضيلات** | |
| `getuser notifications` | اضبط ملخصك اليومي أو الأسبوعي. |
| `getuser share` | شارك تقدّمك على صفحة عامة — يمكن سحبه في أي وقت. |
| `getuser logout` | سجّل الخروج. |

`getuser --help` و`getuser <command> --help` يعملان دون اتصال بالكامل: طلب المساعدة لا يستأذن ولا يفتح متصفحًا ولا يقرأ حالة المشروع.

<details>
<summary><strong><code>getuser discover</code></strong> — الطلب، مقيَّمًا مقابل منتجك</summary>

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

الوضع المباشر يستأنف من حيث توقف تمامًا — بلا فجوات وبلا تكرار، حتى عبر إعادة الاتصال. إغلاق الطرفية أو `q` أو `Ctrl+C` لا يوقف أبدًا مسحًا يعمل على الخادم.

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — مساحة القرار</summary>

<br>

صندوق الوارد هو حيث تُتَّخذ قرارات التوزيع: محادثات تحتاجك، وردود محرَّرة لمراجعتك، ومتابعات على نقاشات هدأت.

تنقّل بين العناصر، وافتح واحدًا، **وافق** على المسودة، أو **حرّرها** أولًا، أو **ألغِها**. التحرير يلغي الموافقة السابقة — ما يُرسَل هو ما رأيته آخر مرة. كل تعديل يطلب تأكيدًا. `getuser inbox` مجردًا لا يكتب شيئًا أبدًا.

```sh
getuser inbox          # interactive review
getuser inbox --json   # inspect drafts and conversations from a script
```

> قرارات العنصر الواحد المكتوبة (`review`, `approve`, `edit`, `cancel`) **غير متاحة في هذا الإصدار** حتى يمكن ربط الموافقة بالمراجعة الدقيقة التي راجعتها. استخدم صندوق الوارد التفاعلي.

</details>

<details>
<summary><strong><code>getuser product</code></strong> — ملف حي وقابل للتصحيح</summary>

<br>

شاهد الادعاءات التي يستخدمها Getuser لمطابقة الطلب، والدليل خلف كل ادعاء، والحدود التي تعلّمها — وأي المحادثات محجوبة حاليًا بأي حد.

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

التصحيح يعرض معاينة الفرق أولًا ويُرسَل مقابل المراجعة التي رأيتها فعلًا. تعارض الإصدار يعني إعادة قراءة، لا استبدالًا صامتًا أبدًا.

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — ما يعلّمه السوق</summary>

<br>

أي الردود أصبحت محادثات، وأي المحادثات أصبحت تفعيلًا، وأي المصادر تنتج طلبًا يتحوّل — وأيها يبهّج. الملاحظات والفرضيات والاختبار التالي محفوظة بشكل منفصل.

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — الدرجة التي تتحرك</summary>

<br>

`getuser progress` يعرض درجة توزيعك، وفارقها عن النافذة السابقة، والاتجاه. `getuser share` ينشرها على صفحة عامة — قابلة للسحب في أي وقت، وغير مخزّنة مؤقتًا حتى يكون السحب حقيقيًا.

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — الملخص</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

<a id="distribution-as-code"></a>

## التوزيع ككود

قواعد توزيعك تعيش في المستودع، في `getuser.yaml`. فريقك يجادل حولها في طلب دمج، مثل بقية البرمجيات.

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

`getuser validate` يعمل محليًا بالكامل، ويطبّق قواعد الخدمة نفسها، ويخرج برمز غير صفري عند الأخطاء — فيندمج مباشرة في CI. كما يكشف الملفات المكتوبة بشكل سليم لكنها لا تعني شيئًا: `approval: auto` مع ميزانية صفرية يُرفَض لأنه يناقض نفسه.

المزامنة الإعدادية تحدث صراحةً. السحب على جهاز ثانٍ لا يستبدل التعديلات المحلية صامتًا أبدًا — التعارضات تظهر ولا تحلّ نفسها.

<br>

## أين يصغي. وأين يستطيع أن يجيب.

يصغي Getuser إلى المحادثات العامة حيث يتحدث المطوّرون والمستخدمون فعلًا — **GitHub وReddit وHacker News وStack Overflow وDiscord وX** وغيرها.

تُرسَل الإجابات إلى مكانها الصحيح: إجابة في محادثة، ودليل في منشور، وتحذير ترحيل حيث يقرأ المستخدمون الحاليون التحديثات أصلًا. تغطي المحوّلات مجتمعات المطوّرين (GitHub Discussions وDEV وHashnode وLemmy وReddit)، والشبكات الاجتماعية واللامركزية، ومساحات المراسلة والفرق، والمنتديات والمدونات.

**اقرأ الأدلة لكل قناة → [`docs/channels`](docs/channels/README.md)**

سياسات المزوّدين والمشرفون المحليون وأذونات الحسابات تأخذ دائمًا الأولوية. الدليل يصف محوّلًا — لا وعدًا بأن كل مزوّد مفعّل أو أن كل حساب يستطيع النشر.

<br>

## مبني للآلات أيضًا

لا شيء زخرفي يصل إلى `stdout` أبدًا. القصة البشرية تعيش على `stderr`؛ أما `stdout` ففي سكربتاتك.

- `--json` على كل أمر ينتج بيانات — وثيقة JSON واحدة بالضبط.
- `--live --json` يبثّ أحداث NDJSON مكتوبة: `snapshot` و`stream_cursor` و`event` و`resync` و`revoked` و`error`.
- رموز خروج صادقة: `0` نجاح · `2` إدخال غير صالح أو أخطاء تحقق · غير الصفري يعني فشلًا دائمًا.
- التركيبات غير الصالحة للأعلام تُرفَض **قبل أي وصول إلى الشبكة**.
- القراءة لا تعدّل أبدًا. الكتابة تطلب تأكيدًا دائمًا.
- `GETUSER_API` يستهدف خادمًا آخر.

كل عرض يميّز ثلاث حالات: **لا بيانات بعد**، و**البيانات قيد الجلب**، و**الخدمة غير قابلة للوصول**. صندوق وارد فارغ ليس صندوقًا معطلًا. لا مؤشر تحميل إلى الأبد أبدًا، ولا رقم مُختلَق أبدًا.

**العقد الكامل → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### إلى أين نتجه

توزيع مدمج في الأماكن التي تُصنع فيها البرمجيات — بيئات التطوير والمستودعات ومنصات الإنشاء ووكلاء الذكاء الاصطناعي — طبيعيًا كما هو النشر اليوم.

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

*هذا اتجاه، لا ميزة.*

<br>

---

## عشرة مبادئ للتوزيع المستمر

1. **يجب أن تصل البرمجيات إلى الأشخاص الذين يريدونها.** لا إلى الأسهل وصولًا. إلى من يتحسّن يومهم.
2. **يجب أن يكون التوزيع مستمرًا، لا حدث إطلاق.** كل إصدار فرصة جديدة لتُوجَد — أو لتُوجَد من جديد.
3. **فهم المستخدمين الحقيقيين يجب أن يوجّه تطوير المنتج.** ما يطلبه الناس وما يوقفهم هو مدخل للمنتج.
4. **الصلة أهم من الوصول.** محادثة واحدة صحيحة تتفوق على ألف انطباع.
5. **الإثبات أقوى من الترويج.** أظهر شيئًا قابلًا للتحقق. دع الناس يفحصون الادعاء.
6. **النتائج ذات المعنى أهم من المقاييس الزائفة.** هل استخدمه أحدهم فعلًا؟ كل شيء آخر ضجيج.
7. **يجب أن يبقى المطوّرون مسيطرين.** لا شيء يُرسَل أو يُنشَر أو يُشترى دون قرارك.
8. **كل إصدار فرصة للتعلّم وإعادة التواصل.** "ليس بعد" في الأمس قد تصبح إجابة اليوم.
9. **يجب أن يتطوّر تطوير المنتج والتوزيع معًا.** حلقة تغذية راجعة واحدة، لا قسمان منفصلان.
10. **يجب أن يكون التوزيع أصيلًا في إنشاء البرمجيات.** طبيعيًا كما هي `package.json` أو `Dockerfile` أو ملف CI.

قبل كل مطابقة وكل مسودة وكل توصية، يسأل Getuser سؤالًا واحدًا: ***من تتحسّن حياته إن نجح هذا؟*** أحيانًا تكون الإجابة الصادقة "ليس بعد" — وحينها ننتظر الإصدار الذي يغيّر ذلك.

**اقرأ البيان → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## لماذا وُجد Getuser

> *"يجب أن يكون التوزيع خاصية في البرمجيات، لا امتياز لمن يملكون جمهورًا أصلًا."*

العمل لا ينتهي عندما تعمل البرمجيات في الإنتاج. السؤال الحقيقي هو هل تصل إلى الأشخاص الذين يريدونها — وتحسّن لهم شيئًا.

> *"ندخل عالمًا يستطيع فيه أي شخص بناء برمجيات. أريد أن أتأكد أن أي شخص يستطيع أيضًا إيجاد مستخدمين."*
>
> — **Daryl Eyinga**، مؤسس Getuser · مهندس DevOps أول

<br>

---

## الأسئلة الشائعة

<details>
<summary><strong>هل هذا بوت إرسال مزعج؟</strong></summary>

<br>

لا. يقرر Getuser قبل أن يكتب، وعدم قول شيء نتيجة طبيعية. لا إرسال جماعي، ولا شيء يُرسَل دون موافقتك، والموافقة `required` افتراضيًا في `getuser.yaml`، وقواعد المجتمعات وسياسات المزوّدين تأخذ دائمًا الأولوية.

</details>

<details>
<summary><strong>هل أحتاج جمهورًا أو ميزانية إعلانات أو خلفية تسويق؟</strong></summary>

<br>

لا. هذه هي الفكرة. يبدأ Getuser مما لديك أصلًا — شيفرتك، وREADME الخاص بك، وملاحظات إصدارك — ويجد الأشخاص الذين يصفون أصلًا المشكلة التي حللتها.

</details>

<details>
<summary><strong>هل عليّ تثبيت SDK؟</strong></summary>

<br>

لا. الـSDK اختياري. بدونه، ما زال Getuser يفهم منتجك ويجد الطلب ويحرّر الردود. معه (`getuser sdk`)، تُغلَق الحلقة على الدليل: هذا الردّ قاد إلى هذا المستخدم الذي فعل هذا الشيء.

</details>

<details>
<summary><strong>ماذا يحدث عندما أغلق طرفيتي؟</strong></summary>

<br>

يستمر العمل على الخادم، ضمن الحدود والميزانية التي حدّدتها. في المرة التالية التي تشغّل فيها `getuser`، يُريك الملخص ما حدث بينما كنت تبني.

</details>

<details>
<summary><strong>هل أدفع مقابل كل شخص يُوجَد؟</strong></summary>

<br>

لا. لا رسوم لكل جهة اتصال ولا وعد بمستخدمين أو تحويلات أو إيرادات. قد لا يجد البحث شيئًا، أو يستنتج أن منتجك لا يناسب بعد — وهذا أيضًا عمل، ونتيجة صادقة.

</details>

<details>
<summary><strong>هل يمكنني التحكم بالاستخدام الخلفي؟</strong></summary>

<br>

نعم: حدّ عمل يومي بالرصيد، وتتبع الاستهلاك لكل مشروع، ومفتاح إيقاف مؤقت وتنبيهات. إعادة التعبئة التلقائية إذن منفصل تمنحه صراحةً، مع سقف إنفاق شهري.

</details>

<br>

## المجتمع والدعم

- **شاهده يعمل** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **ادعم الإطلاق** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **الأخطاء وطلبات الميزات** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **الجولة القصيرة، دون اتصال** — `getuser --help`
- **في شكّ من إعدادك** — `getuser validate`
- **المساهمة** — [CONTRIBUTING.md](CONTRIBUTING.md) · **الإصدارات** — [CHANGELOG.md](CHANGELOG.md)
- **أصول العلامة** — [getuser.io/brand](https://getuser.io/brand)

إذا ساعد Getuser أحد إصداراتك على إيجاد الشخص الذي كُتب من أجله، **[امنح المستودع نجمة](https://github.com/polymerix-labs/getuser-cli)** — هكذا يجده المطوّرون الآخرون أيضًا.

<br>

## الرخصة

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
  <strong>أنت تبنيها. أنت تشغّلها. أنت توزّعها.</strong><br>
  <sub>كل منتج عظيم يستحق فرصة لإيجاد مستخدميه.</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
