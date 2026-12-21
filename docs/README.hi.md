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
| ओपन सोर्स प्रोजेक्ट लॉन्च | `getuser inbox` | एक ठोस सवाल जिसका आप जवाब दे सकते हैं, समीक्षा के लिए ड्राफ़्ट के साथ। |
| SaaS चलाना | `getuser learn` | [माप](#एक्टिवेशन-मापें) लगने के बाद कौन-से स्रोत एक्टिवेशन तक ले जाते हैं, इसका सबूत। |

<details>
<summary><strong>नियम वैलिडेट, सिंक और बदलने का तरीका</strong></summary>

`getuser validate` और `git diff -- getuser.yaml` से फ़ाइल जाँचें।

| सेटिंग | क्या बदलता है |
| --- | --- |
| `distribution.approval` | समीक्षा डिफ़ॉल्ट है। `auto` योग्य मुफ़्त एक्शन बिना पूछे प्रकाशित कर सकता है। |
| `distribution.budget.monthly` | EUR खर्च की अधिकतम सीमा। इसे बढ़ाने से वॉलेट में पैसा नहीं आता। |
| `distribution.test` | `true` तुलना का अनुरोध है। असली गंतव्य चैनल क्षमताओं और एक्सेस पर निर्भर। |
| `distribution.history` | पिछली पोस्टों का संदर्भ। URL किसी अकाउंट को अधिकृत नहीं करती। |
| `users.known` | पुष्टि की गई भूमिकाएं और समस्याएं दर्ज करें। निजी जानकारी न डालें। |

निजी कुंजियाँ Git में न रखें। कनेक्शन कंसोल में प्रबंधित करें।

</details>

## पहली बातचीत

आपने अभी **"दो-तरफ़ा कैलेंडर सिंक"** शिप किया है। आप शाम लॉन्च पोस्ट लिखने में बिता सकते हैं। या यह सवाल पा सकते हैं:

> मेरे क्लाइंट मुझे एक ही समय पर बुक कर लेते हैं। क्या मैं दोनों कैलेंडर पर समय ब्लॉक कर सकता हूं बिना यह बताए कि मैं और किसके लिए काम करता हूं?

फ़्रीलांसर *दो-तरफ़ा सिंक* नहीं खोज रहा। वह क्लाइंट रिश्ता बचाने की कोशिश कर रहा है।

`getuser inbox`

> Try sharing availability only. Create an event called “Private test” and check the second calendar as a guest. Can you see the title or the meeting link, or just “Busy”?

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

`getuser --url https://example.com`

`getuser` चलाएं और ब्राउज़र से साइन इन करें। Getuser लोकल प्रोजेक्ट मेटाडेटा पढ़ता है, `getuser.yaml` से फ़ोल्डर लिंक करता है और आपके प्रोडक्ट की अपनी समझ दिखाता है।

प्रोफ़ाइल पर पूछे जाने पर **`y` पुष्टि करता है, `e` सुधार के लिए रोकता है, Enter बंद करता है**। फिर से `getuser` चलाकर जारी रखें। चैनल सेटअप अभी छोड़ सकते हैं।

```sh
getuser product       # क्षमताएं, सीमाएं और असत्यापित दावे
getuser discover      # पिछला स्कैन और हाल के सिग्नल
getuser inbox --unread
```

हमारे कैलेंडर टूल के लिए मुख्य अंतर यह है कि वह मीटिंग विवरण कॉपी करता है या सिर्फ़ समय को busy दर्शाता है। ड्राफ़्ट पर भरोसा करने से पहले यह जांच लें।

### 2. उसे वही समय दें जो सच में है

`getuser` से दैनिक सारांश खोलें।

### 3. तय करें कि किसका जवाब देना चाहिए

```sh
getuser inbox
getuser inbox --json
```

इंटरैक्टिव इनबॉक्स में गंतव्य, खाता और सामग्री जाँचें। मंज़ूरी डिलीवरी का प्रमाण नहीं है।

## एक्टिवेशन मापें

कैलेंडर टूल की पहली जीत है **निजी विवरण खोले बिना एक busy ब्लॉक का सिंक होना**। पोस्ट पर रिएक्शन नहीं बता सकती कि यह हुआ। [Getuser वेब SDK](https://github.com/polymerix-labs/getuser-web#readme) उस पल को रिकॉर्ड कर सकता है।

```sh
getuser sdk       # इस प्रोजेक्ट का सेटअप दिखाएं और इवेंट जांचें
getuser learn         # मापे गए निष्कर्ष बनाम परिकल्पनाएं अलग करें
getuser learn --json  # स्रोत अनुसार एट्रिब्यूशन शामिल
```

| सवाल | कहां देखें | जवाब से क्या करें |
| --- | --- | --- |
| किसी ने फ़ीचर इस्तेमाल किया? | `getuser sdk` → `getuser learn` | एक्टिवेशन न होने का अर्थ निकालने से पहले जांचें कि इवेंट आ रहे हैं। |
| अपनाने में क्या रुकावट है? | `getuser inbox` → `getuser learn` | दोहराई गई आपत्तियां खोजें। एक सवाल सुराग है, रुझान नहीं। |

<details>
<summary><strong>वेब ऐप को उस नतीजे से जोड़ें जो मायने रखता है</strong></summary>

अपने वेब ऐप में [ब्राउज़र SDK](https://www.npmjs.com/package/getuser-web) इंस्टॉल करें। `getuser sdk` आपका कोड नहीं बदलता।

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

```sh
getuser product --changes
getuser inbox
```

## कमांड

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
<summary><strong>मांग खोजें और सबूत जांचें</strong></summary>

| कमांड | उपयोग |
| --- | --- |
| `getuser discover --live` | सिग्नल आते देखें। शांत स्कैन सिर्फ़ जांचे गए स्रोत बताता है। |
| `getuser inbox --channel reddit` | एक चैनल की बातचीत पर ध्यान। |
| `getuser learn` | किसे प्रोडक्ट चाहिए, कुछ क्यों नहीं अपनाते, इस्तेमाल किससे हुआ, आगे क्या टेस्ट। |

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

**पेड प्लेसमेंट अभी सैंडबॉक्स है**, असली इन्वेंटरी या गारंटीड रीच की पेशकश नहीं। असली प्लेसमेंट के लिए अनुबंधित पार्टनर और अधिकतम राशि की अलग मंज़ूरी चाहिए। आरक्षण फ़ंड रोकता है; ड्राफ़्ट डिलीवरी प्रमाण नहीं है। अनिश्चित ऑर्डर को दोबारा कोशिश से पहले मिलान चाहिए।

</details>

<details>
<summary><strong>प्रोडक्टों के बीच ऑप्ट-इन सिफ़ारिशें देखें</strong></summary>

मैच प्रस्ताव हैं। कोई भी पक्ष सिफ़ारिश मना या निलंबित कर सकता है। स्पॉन्सर्ड प्लेसमेंट लेबल होते हैं, और एट्रिब्यूशन प्रोडक्टों के बीच यूज़र पहचान बांटने के बजाय अपारदर्शी रेफ़रल कीज़ इस्तेमाल करता है।

</details>

<details>
<summary><strong>स्क्रिप्ट या मौजूदा प्रोजेक्ट में CLI</strong></summary>

```sh
getuser validate              # लोकल जांच; अमान्य कॉन्फ़िग 2 से बाहर निकलता है
getuser --json
getuser inbox --json
```

समर्थित कमांड पर `--json` stdout पर डेटा लिखता है। यह **dry run नहीं** है। `getuser validate --json` के लिए लौटा `errors` ऐरे देखें। सादे लॉग के लिए `NO_COLOR=1`।

</details>

## सहायता

| आपको क्या दिखे | क्या करें |
| --- | --- |
| `getuser` सिर्फ़ `serve` और `migrate` देता है | आपका शेल Python सर्वर ढूंढ रहा है। `npx getuser-cli@latest --help` चलाएं या Python एनवायरनमेंट बंद करें। |
| Git remote नहीं | सेटअप में `getuser --url https://example.com` अपने सार्वजनिक URL से। |
| `Could not reach Getuser` | हेल्प और वैलिडेशन लोकल चलते हैं। साइन-इन, खोज, रिपोर्टिंग को सर्विस चाहिए। `GETUSER_API` डिफ़ॉल्ट `https://api.getuser.io`; सिर्फ़ ऐसा एंडपॉइंट इस्तेमाल करें जिसे आप अपना टोकन सौंप सकें। |

## अभी शिप किए फ़ीचर पर आज़माएं

कोई एक सवाल चुनें जिसका जवाब आपका फ़ीचर देता है। प्रोजेक्ट में `getuser` चलाएं, फिर `getuser discover`। अगर लोगों के शब्द आपके README से बेहतर हैं, वहीं से शुरुआत करें।

[CLI पाएं](https://www.npmjs.com/package/getuser-cli) · [चैनल गाइड](channels/README.md) · [वेब SDK](https://github.com/polymerix-labs/getuser-web#readme) · [योगदान](../CONTRIBUTING.md) · [इश्यू रिपोर्ट](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
