<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <b>🇮🇳 हिन्दी</b> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">उन लोगों को खोजें जो पहले से ही वही मांग रहे हैं जो आपने बनाया है।</h1>

<p align="center">
  <strong>डेवलपर्स के लिए डिस्ट्रीब्यूशन, सीधे टर्मिनल से।</strong><br>
  Getuser प्रासंगिक सवाल ढूंढता है, समीक्षा के लिए जवाब के ड्राफ़्ट बनाता है और दिखाता है कि कौन-सी बातचीत प्रोडक्ट के इस्तेमाल तक पहुंचती है।
</p>

<p align="center">
  <strong><a href="https://getuser.io/">वेबसाइट</a> · <a href="#त्वरित-शुरुआत">दस्तावेज़</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#पहली-बातचीत">डेमो</a> · <a href="channels/README.md">चैनल</a> · <a href="#कमांड">कमांड</a> · <a href="#एक्टिवेशन-मापें">माप</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="नवीनतम npm संस्करण" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#त्वरित-शुरुआत"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI स्थिति" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="MIT लाइसेंस" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="एक्टिवेशन मापने के लिए वेब SDK" src="https://img.shields.io/badge/Web_SDK-एक्टिवेशन_माप-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="YouTube पर getuser-cli खोजें" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Reddit पर Getuser साझा करें" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Product Hunt पर Getuser खोजें" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · अपने प्रोजेक्ट के अंदर चलाएं। [प्राइवेट रेपो? पहले यह पढ़ें।](#त्वरित-शुरुआत)

मांग देखने के लिए एक बार साइन इन करें। शुरू करने के लिए ना पब्लिशिंग अकाउंट, ना ट्रैकिंग SDK, ना विज्ञापन बजट चाहिए।

## Distribution as Code

**एक ही pull request में फ़ीचर और उसके पहले यूज़र खोजने का प्रयोग शिप करें।**

Getuser आपके प्रोजेक्ट में `getuser.yaml` बनाता है। अपनी जनरेट हुई ID और SDK सेटिंग्स रखें। नियमों को कोड की तरह रिव्यू करें:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # पहले समीक्षा
  budget:
    monthly: 0        # EUR 0
  test: true          # चैनलों की तुलना
```

`test: true` से आप मैन्युअल समीक्षा और **€0 बजट** बनाए रखते हुए योग्य चैनलों की तुलना कर सकते हैं। [एक्टिवेशन ट्रैकिंग](#एक्टिवेशन-मापें) के साथ आप "किस पोस्ट को ज़्यादा लाइक मिले?" से बेहतर सवाल का जवाब दे सकते हैं: **किसने ऐसे लोग लाए जिन्होंने फ़ीचर इस्तेमाल किया?**

| आप कहां हैं | यहां से शुरू करें | उपयोगी परिणाम |
| --- | --- | --- |
| आइडिया वैलिडेट करना | `getuser discover` | लोग समस्या बताने के लिए जो शब्द इस्तेमाल करते हैं। |
| ओपन सोर्स प्रोजेक्ट लॉन्च | `getuser threads` | एक ठोस सवाल जिसका आप जवाब दे सकते हैं, समीक्षा के लिए ड्राफ़्ट के साथ। |
| SaaS चलाना | `getuser insights` | [माप](#एक्टिवेशन-मापें) लगने के बाद कौन-से स्रोत एक्टिवेशन तक ले जाते हैं, इसका सबूत। |
| कई प्रोजेक्ट में समय बांटना | `getuser portfolio` | तुलना जो दिखाती है कि हर सिफ़ारिश कितने डेटा पर टिकी है। |

<details>
<summary><strong>नियम वैलिडेट, सिंक और बदलने का तरीका</strong></summary>

`getuser validate` लोकल चलाएं, फिर `git diff -- getuser.yaml` देखें। वैलिडेशन फ़ाइल जांचती है, अकाउंट अनुमतियां नहीं। अकेला git push सेटिंग्स सिंक नहीं करता। शिप हुआ वर्ज़न रिकॉर्ड करते समय `getuser release <version>` `sdk` ब्लॉक के बिना कॉन्फ़िगरेशन और Git remote भेजता है।

| सेटिंग | क्या बदलता है |
| --- | --- |
| `distribution.approval` | समीक्षा डिफ़ॉल्ट है। `auto` योग्य मुफ़्त एक्शन बिना पूछे प्रकाशित कर सकता है। |
| `distribution.budget.monthly` | EUR खर्च की अधिकतम सीमा। इसे बढ़ाने से वॉलेट में पैसा नहीं आता। |
| `distribution.test` | `true` तुलना का अनुरोध है। असली गंतव्य चैनल क्षमताओं और एक्सेस पर निर्भर। |
| `distribution.schedule.at` | ISO 8601 फ़ॉर्मैट में प्रकाशन समय। रन `getuser live` से देखें। |
| `distribution.history` | पिछली पोस्टों का संदर्भ। URL किसी अकाउंट को अधिकृत नहीं करती। |
| `users.known` | पुष्टि की गई भूमिकाएं और समस्याएं दर्ज करें। निजी जानकारी न डालें। |

लॉगिन टोकन और प्रोवाइडर कीज़ Git से बाहर रखें। चैनल एक्सेस के लिए `getuser connect <provider>` इस्तेमाल करें। SDK टोकन एक पब्लिशेबल इवेंट कुंजी है, आपका लॉगिन नहीं।

</details>

## पहली बातचीत

आपने अभी **"दो-तरफ़ा कैलेंडर सिंक"** शिप किया है। आप शाम लॉन्च पोस्ट लिखने में बिता सकते हैं। या यह सवाल पा सकते हैं:

> मेरे क्लाइंट मुझे एक ही समय पर बुक कर लेते हैं। क्या मैं दोनों कैलेंडर पर समय ब्लॉक कर सकता हूं बिना यह बताए कि मैं और किसके लिए काम करता हूं?

फ़्रीलांसर *दो-तरफ़ा सिंक* नहीं खोज रहा। वह क्लाइंट रिश्ता बचाने की कोशिश कर रहा है।

काल्पनिक थ्रेड और ड्राफ़्ट के साथ CLI (स्पष्टता के लिए छोटा किया गया):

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

ड्राफ़्ट को लिंक की भी ज़रूरत नहीं। मूल थ्रेड पढ़ें, कम्युनिटी नियम जांचें और सुनिश्चित करें कि सलाह उन कैलेंडर पर लागू हो। अपना टूल बताएं तो कहें कि आपने बनाया है।

अब आगे का सवाल सोचें: *"क्या रीशेड्यूल होने पर मीटिंग लिंक भी छिप जाता है?"*

यह एक रिग्रेशन टेस्ट है, आपके डॉक्स की एक पंक्ति, और शिप करते समय उस व्यक्ति के पास लौटने की वजह। व्यवहार सत्यापित होने पर यह आपके होमपेज की पहली पंक्ति भी बदल सकता है:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**एक बातचीत ने आपको टेस्ट केस, बेहतर पिच और फ़ॉलो-अप करने को कोई दे दिया।**

## त्वरित शुरुआत

### 1. जांचें कि Getuser ने क्या समझा

**सेटअप से पहले अपना Git remote जांचें।** Getuser प्रोजेक्ट का नाम और URL सर्विस को भेजता है। सिंक अलग `--url` होने पर भी Git remote भेज सकता है। सिर्फ़ सार्वजनिक प्रोडक्ट पेज साझा करने के लिए बिना Git remote के फ़ोल्डर में शुरू करें और `getuser onboard --url https://example.com` अपने URL के साथ इस्तेमाल करें।

`getuser` चलाएं और ब्राउज़र से साइन इन करें। Getuser लोकल प्रोजेक्ट मेटाडेटा पढ़ता है, `getuser.yaml` से फ़ोल्डर लिंक करता है और आपके प्रोडक्ट की अपनी समझ दिखाता है।

प्रोफ़ाइल पर पूछे जाने पर **`y` पुष्टि करता है, `e` सुधार के लिए रोकता है, Enter बंद करता है**। फिर से `getuser` चलाकर जारी रखें। चैनल सेटअप अभी छोड़ सकते हैं।

```sh
getuser product       # क्षमताएं, सीमाएं और असत्यापित दावे
getuser discover      # पिछला स्कैन और हाल के सिग्नल
getuser inbox --unread
```

हमारे कैलेंडर टूल के लिए मुख्य अंतर यह है कि वह मीटिंग विवरण कॉपी करता है या सिर्फ़ समय को busy दर्शाता है। ड्राफ़्ट पर भरोसा करने से पहले यह जांच लें।

### 2. उसे वही समय दें जो सच में है

```sh
getuser today --minutes 15
```

`today` आपके समय में बैठने वाले काम चुनता है, क्रम से, हर एक की वजह के साथ। डिफ़ॉल्ट 30 मिनट है। शांत दिन में यह भी एक बिल्कुल अच्छा परिणाम है:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

टर्मिनल बंद करें। खोज सेशन के बीच सर्विस पर चलती रहती है। कल `getuser` आपका ब्रीफ खोलेगा: तैयार कार्य, ड्राफ़्ट, अनदेखी चीज़ें और सक्रिय रन। पूरा बोर्ड `getuser tasks` से — जिसमें लिंक किए GitHub pull request जैसी डिपेंडेंसी का इंतज़ार करता काम भी है।

### 3. तय करें कि किसका जवाब देना चाहिए

```sh
getuser threads          # बातचीत की सूची और ड्राफ़्ट प्रीव्यू
getuser threads --json   # लंबे ड्राफ़्ट समेत पूरे लंबित एक्शन
getuser connections      # कौन-से अकाउंट जुड़े हैं
```

टर्मिनल प्रीव्यू हर ड्राफ़्ट की 12 पंक्तियां तक दिखाता है। स्वीकृत करने से पहले पूरा टेक्स्ट, लक्ष्य और अकाउंट जांचें। [चैनल गाइड](channels/README.md) [Reddit](channels/reddit.md), [GitHub Discussions](channels/github-discussions.md), [DEV](channels/devto.md), [Bluesky](channels/bluesky.md) आदि की अनुमतियां और स्थानीय नियम बताती हैं। खोज, प्रकाशन और रिपोर्टिंग प्रोवाइडर के अनुसार अलग हैं।

| आपका फ़ैसला | कमांड |
| --- | --- |
| बाद के लिए छोड़ें | `getuser inbox` समीक्षा या स्नूज़ के लिए |
| ड्राफ़्ट हटाएं | `getuser threads --cancel <action-id>` |
| एक असली एक्शन मंज़ूर करें | `getuser threads --approve <action-id>` |
| लाइव हुआ या नहीं | `getuser live --watch` |

`<action-id>` को ड्राफ़्ट की ID से बदलें। **स्वीकृति निष्पादन को कतार में डालती है। डिलीवरी अलग परिणाम है।** Ctrl+C निगरानी रोकता है, एक्शन रद्द नहीं करता।

## एक्टिवेशन मापें

कैलेंडर टूल की पहली जीत है **निजी विवरण खोले बिना एक busy ब्लॉक का सिंक होना**। पोस्ट पर रिएक्शन नहीं बता सकती कि यह हुआ। [Getuser वेब SDK](https://github.com/polymerix-labs/getuser-web#readme) उस पल को रिकॉर्ड कर सकता है।

```sh
getuser instrument       # इस प्रोजेक्ट का सेटअप दिखाएं और इवेंट जांचें
getuser insights         # मापे गए निष्कर्ष बनाम परिकल्पनाएं अलग करें
getuser insights --json  # स्रोत अनुसार एट्रिब्यूशन शामिल
```

| सवाल | कहां देखें | जवाब से क्या करें |
| --- | --- | --- |
| किसी ने जवाब दिया? | `getuser report --run <run-id>` | थ्रेड के साथ प्रोवाइडर-रिपोर्टेड रिएक्शन, कमेंट और लागत पढ़ें। |
| किसी ने फ़ीचर इस्तेमाल किया? | `getuser instrument` → `getuser insights` | एक्टिवेशन न होने का अर्थ निकालने से पहले जांचें कि इवेंट आ रहे हैं। |
| अपनाने में क्या रुकावट है? | `getuser inbox` → `getuser insights` | दोहराई गई आपत्तियां खोजें। एक सवाल सुराग है, रुझान नहीं। |
| अगला घंटा किस प्रोजेक्ट को? | `getuser portfolio` | सेशन, सिग्नल गिनती और डेटा गुणवत्ता के साथ एक्टिवेशन तुलना करें। |

<details>
<summary><strong>वेब ऐप को उस नतीजे से जोड़ें जो मायने रखता है</strong></summary>

अपने वेब ऐप में [ब्राउज़र SDK](https://www.npmjs.com/package/getuser-web) इंस्टॉल करें। `getuser instrument` आपका कोड नहीं बदलता।

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// आवश्यक सहमति मिलने के बाद ही इनिशियलाइज़ करें।
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// busy ब्लॉक कन्फ़र्म होने के बाद ही ऐप यह इवेंट भेजे।
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

इवेंट ट्रैक करना और उसे एक्टिवेशन गिनना अलग चरण हैं। इस उदाहरण में प्रोजेक्ट की एक्टिवेशन परिभाषा `{"kind":"action","name":"private_conflict_blocked"}` है, `PUT /v1/projects/{project_id}/activation` से।

क्लाइंट नाम, मीटिंग लिंक और इवेंट विवरण एनालिटिक्स से बाहर रखें। URL और एरर भी देखें। ब्राउज़र कोड में लॉगिन टोकन न डालें।

टैग किए लिंक इस्तेमाल को किसी खास एक्शन से जोड़ सकते हैं। बिना लिंक का मददगार जवाब भी फ़ीडबैक दे सकता है, लेकिन सबूत के बिना बाद के साइनअप को उसका परिणाम न गिनें।

</details>

### शिप करते समय लूप बंद करें

मान लें आपने रीशेड्यूलिंग टेस्ट की और मीटिंग विवरण का लीक ठीक किया। फ़िक्स डिप्लॉय होने पर वर्ज़न रिकॉर्ड करें और बदलाव देखें:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` मौजूदा रिलीज़ दर्ज करता है। कोड डिप्लॉय नहीं करता। परीक्षित व्यवहार और सीमाओं के साथ मूल सवाल पर लौटें। **यह लॉन्च ऑडियंस है जिसकी मदद करना आप जानते हैं।**

## कमांड

छोटा टूर `getuser help` से। **तीन व्यू जो अक्सर गड़बड़ होते हैं:**

| कमांड | आपको क्या दिखता है |
| --- | --- |
| `getuser discover` | स्कैन किए स्रोतों में लोग क्या पूछ रहे हैं। |
| `getuser inbox` | आपका ध्यान चाहने वाली चीज़ें: जवाब और फ़ॉलो-अप। |
| `getuser threads` | बातचीत और लंबित ड्राफ़्ट जिन्हें अलग-अलग मंज़ूर या रद्द करें। |

<details>
<summary><strong>पूरा इंडेक्स · getuser-cli 0.10.1 के 31 रजिस्टर्ड कमांड</strong></summary>

`getuser` अकेले सेटअप, फिर से शुरू या ब्रीफ के लिए। एंगल ब्रैकेट की वैल्यू अपनी डालें। इंडेक्स में छोटी हेल्प स्क्रीन से गायब कमांड भी हैं।

| लक्ष्य | कमांड |
| --- | --- |
| साइन इन या लोकल सेशन साफ़ | `getuser login` · `getuser logout` |
| फ़ोल्डर सेटअप या लिंक | `getuser onboard` · `getuser init` |
| प्रोजेक्ट फ़ाइल लोकल जांच | `getuser validate` |
| प्रोडक्ट और दावे देखें | `getuser product` · `getuser evidence` |
| शिप किया वर्ज़न दर्ज करें | `getuser release <version>` |
| सवाल खोजें और छांटें | `getuser discover` · `getuser inbox` |
| आज का काम चुनें या पूरा बोर्ड | `getuser today` · `getuser tasks` |
| प्रोवाइडर अधिकृत या एक्सेस देखें | `getuser connect <provider>` · `getuser connections` |
| ड्राफ़्ट देखें और डिलीवरी पुष्टि | `getuser threads` · `getuser live` |
| परिणाम और लागत | `getuser report` · `getuser credits` |
| माप और इस्तेमाल | `getuser instrument` · `getuser users` · `getuser insights` |
| प्रोजेक्ट तुलना | `getuser portfolio` |
| प्रगति और सार्वजनिक लिंक | `getuser progress` · `getuser share` |
| डाइजेस्ट प्रबंधन | `getuser notifications` |
| सिफ़ारिश सदस्यता देखें | `getuser network` |
| रोकें या फिर शुरू | `getuser pause` · `getuser resume` |
| सिर्फ़ सैंडबॉक्स · 0.10.1 में ज्ञात रूटिंग समस्या | `getuser placements` |
| अप्रचलित · पुराने प्रोजेक्ट | `getuser plan` · `getuser launch` |

**वर्ज़न नोट:** npm `0.10.1` में कुछ पोज़ीशनल सबकमांड बदलाव करने के बजाय लिस्ट व्यू पर लौट जाते हैं: टास्क बनाना-बदलना, अलग evidence ऑपरेशन, insight एक्शन और नेटवर्क बदलाव। placements कमांड भी रिक्वेस्ट गलत रूट करता है। इस वर्ज़न में इन पर भरोसा न करें।

</details>

<details>
<summary><strong>मांग खोजें और सबूत जांचें</strong></summary>

| कमांड | उपयोग |
| --- | --- |
| `getuser discover --live` | सिग्नल आते देखें। शांत स्कैन सिर्फ़ जांचे गए स्रोत बताता है। |
| `getuser inbox --channel reddit` | एक चैनल की बातचीत पर ध्यान। |
| `getuser evidence` | प्रोजेक्ट की सबूत लाइब्रेरी देखें। |
| `getuser users` | इस्तेमाल और अनुमानित प्रोफ़ाइल देखें। सेशन अलग-अलग लोग नहीं हैं। |
| `getuser users --pin <id>` | स्वतंत्र रूप से पुष्टि की प्रोफ़ाइल `users.known` में सहेजें। |
| `getuser insights` | किसे प्रोडक्ट चाहिए, कुछ क्यों नहीं अपनाते, इस्तेमाल किससे हुआ, आगे क्या टेस्ट। |

</details>

<details>
<summary><strong>आदत बनाएं, डाइजेस्ट पाएं, प्रगति साझा करें</strong></summary>

`getuser progress` दस हफ़्ते का कैलेंडर दिखाता है और 28-दिन का Distribution Score समझाता है। नतीजे अलग रिपोर्ट होते हैं। ऊंचा स्कोर आपके किए काम के बारे में बताता है, जीते ग्राहकों के बारे में नहीं।

```sh
getuser notifications                         # प्राथमिकताएं और ताज़ा डाइजेस्ट
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # डाइजेस्ट बंद
```

अपना काम साझा करने से पहले कंसोल में प्रोजेक्ट की पब्लिक स्पेस चालू करें। `getuser share` प्रोग्रेस पेज, सोशल कार्ड और README बैज लिंक देता है। दृश्यता कॉन्फ़िगरेबल: `getuser share --on calendar --off score,outcomes` कैलेंडर सार्वजनिक करता है, स्कोर और नतीजे छिपे रहते हैं।

</details>

<details>
<summary><strong>पेड रीच से पहले लागत समझें</strong></summary>

`getuser credits` उपलब्ध और आरक्षित फ़ंड दिखाता है। वॉलेट बैलेंस और YAML का EUR बजट अलग नियंत्रण हैं। क्रेडिट जोड़ना चेकआउट खोल सकता है; यह बैलेंस जांच नहीं है।

**पेड प्लेसमेंट अभी सैंडबॉक्स है**, असली इन्वेंटरी या गारंटीड रीच की पेशकश नहीं। असली प्लेसमेंट के लिए अनुबंधित पार्टनर और अधिकतम राशि की अलग मंज़ूरी चाहिए। आरक्षण फ़ंड रोकता है; ड्राफ़्ट डिलीवरी प्रमाण नहीं है। अनिश्चित ऑर्डर को दोबारा कोशिश से पहले मिलान चाहिए।

</details>

<details>
<summary><strong>प्रोडक्टों के बीच ऑप्ट-इन सिफ़ारिशें देखें</strong></summary>

`getuser network` भागीदारी, सिफ़ारिशें और मापे गए काउंटर दिखाता है। होस्ट बताता है कि सिफ़ारिश कहां आ सकती है, जैसे खाली स्थिति। लाइव होने से पहले दोनों प्रोडक्ट की सहमति ज़रूरी। दिखाने के लिए होस्ट को [वेब SDK](https://github.com/polymerix-labs/getuser-web) जोड़ना होगा।

मैच प्रस्ताव हैं। कोई भी पक्ष सिफ़ारिश मना या निलंबित कर सकता है। स्पॉन्सर्ड प्लेसमेंट लेबल होते हैं, और एट्रिब्यूशन प्रोडक्टों के बीच यूज़र पहचान बांटने के बजाय अपारदर्शी रेफ़रल कीज़ इस्तेमाल करता है।

</details>

<details>
<summary><strong>स्क्रिप्ट या मौजूदा प्रोजेक्ट में CLI</strong></summary>

```sh
getuser validate              # लोकल जांच; अमान्य कॉन्फ़िग 2 से बाहर निकलता है
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

समर्थित कमांड पर `--json` stdout पर डेटा लिखता है। यह **dry run नहीं** है। `getuser validate --json` के लिए लौटा `errors` ऐरे देखें। सादे लॉग के लिए `NO_COLOR=1`।

`getuser pause --run <run-id>` एक रन को लक्ष्य करता है; `getuser resume` प्रोजेक्ट फिर शुरू करता है। रोकने से लाइव पोस्ट वापस नहीं आते और शुल्क उलटते नहीं।

</details>

## सहायता

| आपको क्या दिखे | क्या करें |
| --- | --- |
| `threads` गायब या हेल्प `plan` से शुरू | `npm ls -g getuser-cli --depth=0` जांचें, फिर `npm install -g getuser-cli@latest` से अपडेट। `0.10.1` पैकेज `--version` से पुराना नंबर बताता है। |
| `getuser` सिर्फ़ `serve` और `migrate` देता है | आपका शेल Python सर्वर ढूंढ रहा है। `npx getuser-cli@latest --help` चलाएं या Python एनवायरनमेंट बंद करें। |
| Git remote नहीं | सेटअप में `getuser onboard --url https://example.com` अपने सार्वजनिक URL से। |
| अभी कोई बातचीत नहीं | `getuser product` देखें, फिर `getuser discover` पिछले स्कैन के लिए। स्रोत एक्सेस `getuser connections` से जांचें। |
| `Could not reach Getuser` | हेल्प और वैलिडेशन लोकल चलते हैं। साइन-इन, खोज, रिपोर्टिंग को सर्विस चाहिए। `GETUSER_API` डिफ़ॉल्ट `https://api.getuser.io`; सिर्फ़ ऐसा एंडपॉइंट इस्तेमाल करें जिसे आप अपना टोकन सौंप सकें। |

## अभी शिप किए फ़ीचर पर आज़माएं

कोई एक सवाल चुनें जिसका जवाब आपका फ़ीचर देता है। प्रोजेक्ट में `getuser` चलाएं, फिर `getuser discover`। अगर लोगों के शब्द आपके README से बेहतर हैं, वहीं से शुरुआत करें।

[CLI पाएं](https://www.npmjs.com/package/getuser-cli) · [चैनल गाइड](channels/README.md) · [वेब SDK](https://github.com/polymerix-labs/getuser-web#readme) · [योगदान](../CONTRIBUTING.md) · [इश्यू रिपोर्ट](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
