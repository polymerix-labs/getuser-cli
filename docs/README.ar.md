<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <b>🇸🇦 العربية</b>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">اعثر على الأشخاص الذين يطلبون أصلًا ما بنيته.</h1>

<p align="center">
  <strong>التوزيع للمطوّرين، من الطرفية.</strong><br>
  يجد Getuser الأسئلة ذات الصلة، ويحرّر ردودًا لمراجعتك، ويوضح أيّ المحادثات تؤدي إلى استخدام المنتج.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">الموقع</a> · <a href="#البداية-السريعة">الوثائق</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#المحادثة-الأولى">عرض توضيحي</a> · <a href="channels/README.md">القنوات</a> · <a href="#الأوامر">الأوامر</a> · <a href="#قياس-التفعيل">القياس</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="أحدث إصدار npm" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#البداية-السريعة"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="حالة CI" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="رخصة MIT" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="مشكلات GitHub" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="SDK الويب لقياس التفعيل" src="https://img.shields.io/badge/Web_SDK-قياس_التفعيل-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="ابحث عن getuser-cli على YouTube" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="شارك Getuser على Reddit" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="ابحث عن Getuser على Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · شغّله داخل مشروعك. [مستودع خاص؟ اقرأ هذا أولًا.](#البداية-السريعة)

سجّل الدخول مرة واحدة لاستكشاف الطلب. لا حاجة لحساب نشر أو SDK تتبّع أو ميزانية إعلانات للبدء.

## Distribution as Code

**سلّم الميزة والتجربة التي تجد مستخدميها الأوائل في نفس طلب الدمج.**

ينشئ Getuser ملف `getuser.yaml` في مشروعك. احتفظ بمعرّفك المُنشأ وإعدادات SDK. راجع القواعد كما تراجع الشيفرة:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # راجع أولًا
  budget:
    monthly: 0        # EUR 0
  test: true          # قارن القنوات
```

مع `test: true` يمكنك مقارنة القنوات المؤهلة مع إبقاء المراجعة اليدوية و**ميزانية 0€**. ومع [تتبّع التفعيل](#قياس-التفعيل) تجيب عن سؤال أفضل من «أي منشور حصد إعجابات أكثر؟» **أيّها جلب أشخاصًا استخدموا الميزة فعلًا؟**

| أين أنت الآن | ابدأ من | نتيجة مفيدة |
| --- | --- | --- |
| التحقق من فكرة | `getuser discover` | الكلمات التي يستخدمها الناس لوصف المشكلة. |
| إطلاق مشروع مفتوح المصدر | `getuser threads` | سؤال محدد يمكنك الإجابة عنه مع مسودة للمراجعة. |
| تشغيل SaaS | `getuser insights` | أدلة عن المصادر التي تؤدي للتفعيل بعد تفعيل [القياس](#قياس-التفعيل). |
| تقسيم الوقت بين مشاريع | `getuser portfolio` | مقارنة تُظهر كم من البيانات تستند إليه كل توصية. |

<details>
<summary><strong>كيفية التحقق من القواعد ومزامنتها وتغييرها</strong></summary>

نفّذ `getuser validate` محليًا ثم راجع `git diff -- getuser.yaml`. التحقق يفحص الملف لا صلاحيات الحسابات. دفع git وحده لا يزامن الإعدادات. عند تسجيل إصدار مسلَّم، يرسل `getuser release <version>` الإعدادات دون كتلة `sdk` مع Git remote.

| الإعداد | ما الذي يتغير |
| --- | --- |
| `distribution.approval` | المراجعة هي الافتراضي. `auto` قد ينشر الإجراءات المجانية المؤهلة دون مطالبة أخرى. |
| `distribution.budget.monthly` | سقف الإنفاق باليورو. رفعه لا يموّل محفظتك. |
| `distribution.test` | `true` يطلب مقارنة. الوجهات الفعلية تعتمد على قدرات القنوات والوصول. |
| `distribution.schedule.at` | اطلب وقت نشر بصيغة ISO 8601. تحقق من التشغيل عبر `getuser live`. |
| `distribution.history` | يعطي سياقًا عن منشورات سابقة. الرابط لا يخوّل حسابًا. |
| `users.known` | يسجل الأدوار والمشكلات المؤكدة. لا تضع بيانات شخصية. |

أبقِ رموز تسجيل الدخول ومفاتيح المزوّدين خارج Git. استخدم `getuser connect <provider>` للوصول إلى القنوات. رمز SDK هو مفتاح أحداث قابل للنشر، ليس بيانات دخولك.

</details>

## المحادثة الأولى

لقد سلّمت للتو **«مزامنة تقويم ثنائية الاتجاه»**. يمكنك قضاء المساء في كتابة منشور إطلاق. أو تجد هذا السؤال:

> عملائي يحجزونني في الوقت نفسه. هل يمكنني حجز الوقت في التقويمين دون أن يرى أي عميل لمن أعمل أيضًا؟

المستقل لا يبحث عن *مزامنة ثنائية*. هو يحاول حماية علاقة بعميل.

إليك CLI مع سلسلة ومسودة افتراضيتين، مختصرتين للوضوح:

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

المسودة لا تحتاج حتى رابطًا. اقرأ السلسلة الأصلية، وتحقق من قواعد المجتمع، وتأكد أن النصيحة تنطبق على تلك التقاويم. إن ذكرت أداتك، قل إنك بنيتها.

تخيّل الآن المتابعة: *«هل يخفي أيضًا رابط الاجتماع عند إعادة الجدولة؟»*

هذا اختبار تراجع، وسطر لتوثيقك، وسبب للعودة إلى ذلك الشخص عند التسليم. وبعد التحقق من السلوك، قد يغيّر حتى الجملة الأولى في صفحتك الرئيسية:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**محادثة واحدة أعطتك للتو حالة اختبار وطرحًا أفضل وشخصًا للمتابعة معه.**

## البداية السريعة

### 1. تحقق مما فهمه Getuser

**تحقق من Git remote قبل الإعداد.** يرسل Getuser اسم المشروع ورابطه إلى الخدمة. وقد ترسل المزامنة Git remote أيضًا حتى مع `--url` مختلف. لمشاركة صفحة منتج عامة فقط، ابدأ في مجلد بلا Git remote واستخدم `getuser onboard --url https://example.com` مع رابطك.

شغّل `getuser` وسجّل الدخول عبر المتصفح. يقرأ Getuser بيانات المشروع المحلية، ويربط المجلد عبر `getuser.yaml`، ويعرض فهمه لمنتجك.

عند سؤال الملف الشخصي: **`y` يؤكد، `e` يوقف للتصحيحات، Enter يتوقف**. شغّل `getuser` مجددًا للمتابعة. يمكنك تخطي إعداد القنوات الآن.

```sh
getuser product       # القدرات والقيود والادعاءات غير المؤكدة
getuser discover      # آخر فحص وإشارات حديثة
getuser inbox --unread
```

لأداة التقويم لدينا، الفرق الجوهري هو هل تنسخ تفاصيل الاجتماع أم تعلّم الوقت كمشغول فقط. تحقق من ذلك قبل الوثوق بمسودة.

### 2. أعطه الوقت الذي تملكه فعلًا

```sh
getuser today --minutes 15
```

يختار `today` مهامًا تناسب وقتك، بالترتيب، لكل منها سبب. الافتراضي 30 دقيقة. في يوم هادئ، هذه نتيجة جيدة تمامًا:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

أغلق الطرفية. الاكتشاف يعمل على الخدمة بين الجلسات. غدًا يفتح `getuser` موجزك: مهام جاهزة ومسودات وعناصر غير مقروءة وتشغيلات نشطة. استخدم `getuser tasks` للوحة كاملة، بما فيها عمل ينتظر اعتمادًا كطلب دمج GitHub مرتبط.

### 3. قرر ما يستحق ردًا

```sh
getuser threads          # قائمة المحادثات ومعاينات المسودات
getuser threads --json   # الإجراءات المعلقة كاملة مع المسودات الطويلة
getuser connections      # أي الحسابات موصولة
```

معاينة الطرفية تُظهر حتى 12 سطرًا لكل مسودة. قبل الموافقة تحقق من النص الكامل والهدف والحساب. تغطي [أدلة القنوات](channels/README.md) الصلاحيات والقواعد المحلية لـ[Reddit](channels/reddit.md) و[GitHub Discussions](channels/github-discussions.md) و[DEV](channels/devto.md) و[Bluesky](channels/bluesky.md) وغيرها. دعم الاكتشاف والنشر والتقارير يختلف حسب المزوّد.

| قرارك | الأمر |
| --- | --- |
| أجّله | `getuser inbox` للمراجعة أو التأجيل |
| احذف المسودة | `getuser threads --cancel <action-id>` |
| وافق على إجراء حقيقي | `getuser threads --approve <action-id>` |
| تحقق من النشر | `getuser live --watch` |

استبدل `<action-id>` بمعرّف المسودة. **الموافقة تُدرج التنفيذ في الطابور. التسليم نتيجة منفصلة.** Ctrl+C يوقف المراقبة ولا يلغي الإجراء.

## قياس التفعيل

لأداة التقويم، أول انتصار هو **كتلة مشغول متزامنة دون كشف تفاصيل خاصة**. تفاعل على منشور لا يخبرك إن حدث ذلك. يتيح [Getuser Web SDK](https://github.com/polymerix-labs/getuser-web#readme) تسجيل تلك اللحظة.

```sh
getuser instrument       # اطبع إعداد هذا المشروع وتحقق من وصول الأحداث
getuser insights         # افصل النتائج المقاسة عن الفرضيات
getuser insights --json  # يشمل الإسناد حسب المصدر
```

| سؤال | أين تنظر | ماذا تفعل بالجواب |
| --- | --- | --- |
| هل ردّ أحد؟ | `getuser report --run <run-id>` | اقرأ التفاعلات والتعليقات والتكلفة المُبلغ عنها مع السلسلة. |
| هل استخدم أحد الميزة؟ | `getuser instrument` → `getuser insights` | تأكد من وصول الأحداث قبل تفسير غياب التفعيلات. |
| ما الذي يوقف التبنّي؟ | `getuser inbox` → `getuser insights` | ابحث عن اعتراضات متكررة. سؤال واحد دليل لا اتجاه. |
| أي مشروع يستحق ساعتي القادمة؟ | `getuser portfolio` | قارن التفعيلات مع الجلسات وأعداد الإشارات وجودة البيانات. |

<details>
<summary><strong>ربط تطبيق ويب بالنتيجة التي تهمك</strong></summary>

ثبّت [SDK المتصفح](https://www.npmjs.com/package/getuser-web) في تطبيق الويب. `getuser instrument` لا يعدّل شيفرتك.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// لا تُهيّئ إلا بعد الحصول على الموافقة المطلوبة.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// لا يرسل تطبيقك هذا إلا بعد تأكيد كتلة المشغول.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

تتبّع حدث وعدّه تفعيلًا خطوتان منفصلتان. في هذا المثال، تعريف التفعيل للمشروع هو `{"kind":"action","name":"private_conflict_blocked"}` عبر `PUT /v1/projects/{project_id}/activation`.

أبقِ أسماء العملاء وروابط الاجتماعات وتفاصيل الأحداث خارج التحليلات. راجع الروابط والأخطاء أيضًا. لا تستخدم رمز دخول في شيفرة المتصفح.

يمكن للروابط المعلَّمة ربط الاستخدام بإجراء محدد. ردّ مفيد بلا رابط قد يولّد ملاحظات، لكن لا تعدّ تسجيلًا لاحقًا نتيجة له دون دليل.

</details>

### أغلق الحلقة عند التسليم

لنفترض أنك اختبرت إعادة الجدولة وأصلحت تسريبًا في تفاصيل الاجتماع. بعد النشر، سجّل الإصدار وراجع ما تغيّر:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

يسجّل `release` إصدارًا موجودًا. لا ينشر شيفرة. عُد إلى السؤال الأصلي بالسلوك المختبر والقيود. **هذا جمهور إطلاق تعرف كيف تساعده.**

## الأوامر

نفّذ `getuser help` للجولة القصيرة. **العروض الثلاثة التي تُخلط غالبًا:**

| الأمر | ما تراه |
| --- | --- |
| `getuser discover` | ما يسأل عنه الناس عبر المصادر المفحوصة. |
| `getuser inbox` | ما يحتاج انتباهك: ردود ومتابعات. |
| `getuser threads` | محادثات ومسودات معلقة يمكنك الموافقة عليها أو إلغاؤها فرديًا. |

<details>
<summary><strong>الفهرس الكامل · 31 أمرًا مسجلًا في getuser-cli 0.10.1</strong></summary>

شغّل `getuser` وحده للإعداد أو المتابعة أو رؤية موجزك. استبدل القيم بين قوسين بقيمك. الفهرس يشمل الأوامر الغائبة عن شاشة المساعدة القصيرة.

| الهدف | الأوامر |
| --- | --- |
| تسجيل الدخول أو مسح الجلسة المحلية | `getuser login` · `getuser logout` |
| إعداد مجلد أو ربطه | `getuser onboard` · `getuser init` |
| فحص ملف المشروع محليًا | `getuser validate` |
| فحص المنتج وادعاءاته | `getuser product` · `getuser evidence` |
| تسجيل إصدار مسلَّم | `getuser release <version>` |
| إيجاد أسئلة وفرز محادثات | `getuser discover` · `getuser inbox` |
| اختيار عمل اليوم أو رؤية اللوحة | `getuser today` · `getuser tasks` |
| تخويل مزوّد أو مراجعة الوصول | `getuser connect <provider>` · `getuser connections` |
| مراجعة مسودات وتأكيد التسليم | `getuser threads` · `getuser live` |
| النتائج والتكاليف | `getuser report` · `getuser credits` |
| القياس والاستخدام | `getuser instrument` · `getuser users` · `getuser insights` |
| مقارنة المشاريع | `getuser portfolio` |
| التقدم والروابط العامة | `getuser progress` · `getuser share` |
| إدارة الملخصات | `getuser notifications` |
| عضوية شبكة التوصيات | `getuser network` |
| إيقاف أو استئناف المشروع | `getuser pause` · `getuser resume` |
| بيئة اختبار فقط · مشكلة توجيه معروفة في 0.10.1 | `getuser placements` |
| مهجور · للمشاريع القديمة | `getuser plan` · `getuser launch` |

**ملاحظة إصدار:** في npm `0.10.1`، بعض الأوامر الفرعية الموضعية تعود إلى عرض القائمة بدل تنفيذ التغيير: إنشاء المهام وانتقالاتها، عمليات evidence الفردية، إجراءات insights وتغييرات الشبكة. أمر placements يوجّه الطلبات بشكل خاطئ أيضًا. لا تعتمد على هذه العمليات في هذا الإصدار.

</details>

<details>
<summary><strong>إيجاد الطلب والتحقق من الأدلة</strong></summary>

| الأمر | استخدمه |
| --- | --- |
| `getuser discover --live` | شاهد الإشارات تصل. الفحص الهادئ يصف فقط المصادر المفحوصة. |
| `getuser inbox --channel reddit` | ركّز على محادثات قناة واحدة. |
| `getuser evidence` | راجع مكتبة أدلة المشروع. |
| `getuser users` | افحص الاستخدام والملفات المستنتجة. الجلسات ليست أشخاصًا فريدين. |
| `getuser users --pin <id>` | احفظ ملفًا أكّدته بنفسك في `users.known`. |
| `getuser insights` | من يحتاج المنتج، لماذا لا يتبنّاه بعضهم، ما الذي أدى للاستخدام، وماذا تختبر تاليًا. |

</details>

<details>
<summary><strong>ابنِ عادة، استلم ملخصًا، شارك التقدم</strong></summary>

يعرض `getuser progress` تقويم عشرة أسابيع ويشرح Distribution Score لـ28 يومًا. النتائج تُبلَّغ منفصلة. الدرجة الأعلى تخبر عن العمل المنجز لا عن العملاء المكتسبين.

```sh
getuser notifications                         # التفضيلات وآخر ملخص
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # تعطيل الملخصات
```

لمشاركة عملك، فعّل أولًا المساحة العامة للمشروع في وحدة التحكم. يطبع `getuser share` صفحة التقدم والبطاقة الاجتماعية وروابط شارات README. الرؤية قابلة للضبط: `getuser share --on calendar --off score,outcomes` يجعل التقويم عامًا مع إخفاء الدرجة والنتائج.

</details>

<details>
<summary><strong>افهم التكاليف قبل التفكير بالوصول المدفوع</strong></summary>

يعرض `getuser credits` الأموال المتاحة والمحجوزة. رصيد المحفظة وميزانية EUR في YAML عنصرا تحكم منفصلان. إضافة أرصدة قد تفتح دفعًا؛ ليست استعلام رصيد.

**الإعلانات المدفوعة حاليًا بيئة اختبار**، لا عرضًا لمخزون حقيقي أو وصول مضمون. الإعلان الحقيقي يتطلب شريكًا متعاقدًا وموافقة منفصلة على مبلغ أقصى. الحجز يجمّد أموالًا؛ المسودة ليست إثبات تسليم. الطلب غير المؤكد يحتاج تسوية قبل محاولة أخرى.

</details>

<details>
<summary><strong>استكشاف توصيات اختيارية بين المنتجات</strong></summary>

يعرض `getuser network` المشاركة والتوصيات والعدادات المقاسة. يعلن المضيف أين يمكن أن تظهر توصية، مثل حالة فارغة. يجب موافقة المنتجين قبل التفعيل. ويحتاج المضيف أيضًا لدمج [SDK الويب](https://github.com/polymerix-labs/getuser-web) لعرضها.

المطابقات مقترحات. يمكن لأي طرف رفض توصية أو إيقافها. الإعلانات المموّلة موسومة، والإسناد يستخدم مفاتيح إحالة معتمة بدل تمرير هويات المستخدمين بين المنتجات.

</details>

<details>
<summary><strong>استخدام CLI في سكربتات أو مشروع قائم</strong></summary>

```sh
getuser validate              # فحص محلي؛ الإعداد غير الصالح يخرج برمز 2
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

في الأوامر المدعومة، `--json` يكتب البيانات إلى stdout. **ليس** تجربة جافة. لـ`getuser validate --json` افحص مصفوفة `errors` المرجعة. استخدم `NO_COLOR=1` لسجلات بسيطة.

`getuser pause --run <run-id>` يستهدف تشغيلًا واحدًا؛ `getuser resume` يستأنف المشروع. الإيقاف لا يسحب المنشورات ولا يعكس الرسوم.

</details>

## مساعدة

| ما تراه | ماذا تجرب |
| --- | --- |
| `threads` مفقود أو المساعدة تبدأ بـ`plan` | تحقق بـ`npm ls -g getuser-cli --depth=0` ثم حدّث بـ`npm install -g getuser-cli@latest`. حزمة `0.10.1` تبلّغ رقمًا أقدم مع `--version`. |
| `getuser` يعرض فقط `serve` و`migrate` | وجدت صدفتك خادم Python. نفّذ `npx getuser-cli@latest --help` أو عطّل بيئة Python. |
| لا Git remote | نفّذ `getuser onboard --url https://example.com` برابط مشروعك العام. |
| لا محادثات بعد | راجع `getuser product` ثم `getuser discover` لآخر فحص. تحقق من وصول المصادر بـ`getuser connections`. |
| `Could not reach Getuser` | المساعدة والتحقق يعملان محليًا. الدخول والاكتشاف والتقارير تتطلب الخدمة. `GETUSER_API` الافتراضي `https://api.getuser.io`؛ استخدم فقط نقطة نهاية تثق بها لرمزك. |

## جرّبه على الميزة التي سلّمتها للتو

اختر سؤالًا تجيب عنه ميزتك. شغّل `getuser` في المشروع ثم `getuser discover`. إن كانت كلمات الناس أفضل من كلمات README لديك، ابدأ من هناك.

[احصل على CLI](https://www.npmjs.com/package/getuser-cli) · [أدلة القنوات](channels/README.md) · [SDK الويب](https://github.com/polymerix-labs/getuser-web#readme) · [ساهم](../CONTRIBUTING.md) · [أبلغ عن مشكلة](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
