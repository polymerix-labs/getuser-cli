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

<h1 align="center">जब आप बनाते हैं, Getuser आपके यूज़र्स ढूंढता है।</h1>

<p align="center">
  <strong>बिल्डरों के लिए Continuous Distribution।</strong><br>
  डिप्लॉयमेंट के बाद वाली वह कमांड जो गायब थी।
</p>

<p align="center">
  आपने शिप कर दिया। कहीं कोई और ठीक वही चाह रहा है जो आपने बनाया।<br>
  Getuser उन्हें ढूंढता है, जाँचता है कि आपका प्रोडक्ट सच में उनकी समस्या सुलझाता है,<br>
  और आपको सबूत लाने में मदद करता है — और बताता है कि उसने सच में मदद की या नहीं।
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm version" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm downloads" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#your-ci-is-green-what-about-your-distribution"><img alt="Continuous Distribution with Getuser" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#install"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Getuser on Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="Getuser on YouTube" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>Website</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>Manifesto</strong></a> ·
  <a href="#install"><strong>Install</strong></a> ·
  <a href="#the-commands"><strong>Commands</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>Watch</strong></a>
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
    <strong><a href="README.hi.md">हिन्दी</a></strong> ·
    <a href="README.ar.md">العربية</a>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← the step that was missing
```

<br>

## Install

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** इसे अपने प्रोजेक्ट फ़ोल्डर के अंदर चलाएं। न विज्ञापन बजट, न पहले से लिखने के लिए कुछ, और न ही आपके बिना कुछ भेजा जाता है।

यही पूरा सेटअप है। GitHub से एक साइन-इन, जिस प्रोडक्ट को फ़ॉलो करना है उसकी पुष्टि — और वही कमांड आपका रोज़ का रिटर्न पॉइंट बन जाती है।

### आपकी CI हरी है। आपकी डिस्ट्रीब्यूशन का क्या हाल?

आप लगातार इंटीग्रेट करते हैं। लगातार डिप्लॉय करते हैं। **अब लगातार डिस्ट्रीब्यूट करते हैं।**

[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

दिखाएं कि आपका काम डिप्लॉयमेंट से आगे जाता है। अपने README में CI के बगल में यह बैज लगाएं:

```md
[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## सॉफ़्टवेयर बनाना तेज़ हो रहा है। इंसानी ध्यान नहीं।

AI किसी को भी एक दोपहर में आइडिया को काम करने वाला सॉफ़्टवेयर बनाने देता है। डेवलपर्स, फ़ाउंडर्स, इंडी हैकर, डिज़ाइनर, आइडिया रखने वाले स्टूडेंट्स — दुनिया अब पहले से ज़्यादा सॉफ़्टवेयर बना रही है।

इसे चाहने वाले लोगों तक पहुंचने में अभी भी एक अलग पेशा लगता है।

बढ़िया प्रोडक्ट गायब होते रहते हैं — **न कि इसलिए कि वे काम नहीं करते, बल्कि इसलिए कि सही लोग उनके बारे में कभी सुनते ही नहीं।** बनाना अब एक दोपहर का काम है। पर उन्हें दिखना अभी भी एक लॉन्च डे, एक लकी पोस्ट, या ऐसा ऑडियंस माँगता है जो आपके पास नहीं है।

डिस्ट्रीब्यूशन सॉफ़्टवेयर की सबसे बड़ी बाधाओं में से एक बन गई है। **इसे दूर करने के लिए ही Getuser मौजूद है।**

<br>

## एक ही समस्या वाले दो लोग। कभी मिलते नहीं।

> **रविवार, 23:47।** Maya ने **Pinefind** शिप किया — लोकल कोड सर्च के लिए एक CLI।
> सोमवार को वह अपनी npm पेज पर घूरती है। `212 downloads · 0 conversations`। वह नहीं बता सकती कि किसी को इसकी ज़रूरत थी या नहीं।
>
> **उसी हफ़्ते।** एक टीम GitHub थ्रेड `#128` खोलती है: *"हमें ऐसा कोड सर्च चाहिए जो हमारी नेटवर्क से बाहर कभी न जाए।"*
> 14 कमेंट। कोई जवाब नहीं। उन्होंने Pinefind का नाम कभी सुना नहीं।

एक ने फ़िक्स बना दिया। दूसरा उसे ढूंढ रहा है — ऐसे शब्दों में जो पहले वाले कभी search नहीं करता।

Maya Pinefind को एक *semantic indexing engine* कहती है। टीम कभी "indexing" नहीं कहती। वे कहते हैं *उनका कोड ऑफ़िस से बाहर नहीं जा सकता*। कीवर्ड टूल "Pinefind" या "semantic indexing" खोजते हैं और कुछ नहीं मिलता। **Getuser उस समझता है जिसकी व्यक्ति को ज़रूरत है, और जांचता है कि आपका प्रोडक्ट सच में वह करता है:**

| उनके शब्द | आपका प्रोडक्ट |
| --- | --- |
| *"हमारा सोर्स कोड ऑफ़िस से बाहर नहीं जा सकता।"* | Indexing और inference 100% लोकल चलते हैं |
| *"मुझे फ़ंक्शन का नाम नहीं पता।"* | कोड क्या करता है, उससे सर्च करें — नाम से नहीं |
| *"हमारे पास 40 repos हैं।"* | हर repo में एक ही क्वेरी |

**आपको मिलना चाहिए था। अब मिल गए।** Getuser व्यक्ति को ढूंढता है, समझाता है कि वे क्यों फ़िट हैं, ईमानदार पहला जवाब ड्राफ़्ट करता है — और आपके बिना कुछ नहीं भेजता।

<br>

## डिप्लॉयमेंट इन्फ्रास्ट्रक्चर बन गया। डिस्ट्रीब्यूशन अगला है।

आप बना सकते हैं, दुनिया भर में शिप कर सकते हैं, पेमेंट ले सकते हैं और प्रोडक्शन देख सकते हैं — अपने वर्कफ़्लो से बाहर निकले बिना। फिर यूज़र्स ढूंढना एक दूसरा काम बन जाता है, जो कहीं और, किसी और तरह के व्यक्ति द्वारा होता है।

शिपिंग सॉफ़्टवेयर का हर क़दम अपना इन्फ्रास्ट्रक्चर पा गया। सिर्फ़ एक के सिवा।

```text
✓ Source control          git push
✓ Continuous integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

हम मानते हैं कि डिस्ट्रीब्यूशन सॉफ़्टवेयर की एक **native property** होना चाहिए — प्रोग्रामेबल, कंटीन्यूअस, मेज़रेबल, वर्शनबल, और डेवलपमेंट लाइफ़साइकल का हिस्सा। `package.json`, `Dockerfile` या CI फ़ाइल की तरह स्वाभाविक।

**आप बनाते हैं। आप चलाते हैं। आप डिस्ट्रीब्यूट करते हैं।**

<br>

---

## कोई लॉन्च नहीं। हर रिलीज़ के साथ चलने वाला एक लूप।

लॉन्च एक एकल दिन है। Getuser एक लूप है। हर रिलीज़ एक ऑडियंस अनलॉक कर सकती है। हर आपत्ति एक भविष्य का अवसर बन सकती है। हर सीख इस तय करती है कि आप आगे क्या बनाते हैं।

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   you       you        getuser       getuser    getuser     getuser          you        getuser       you
```

| चरण | कौन | क्या होता है |
| --- | --- | --- |
| **Understand** | Getuser | आपका कोड, README और रिलीज़ नोट्स पढ़ता है। प्रोडक्ट वास्तव में क्या करता है — और अभी क्या नहीं करता — इसकी एक living profile बनाता है। |
| **Discover** | Getuser | GitHub, Reddit, Hacker News, Stack Overflow, Discord, X और अन्य पर सार्वजनिक बातचीत सुनता है। ऐसी लोग ढूंढता है जो समस्या बताते हैं — भले ही वे आपका प्रोडक्ट कभी नाम न लें। |
| **Match** | Getuser | ज़रूरत की तुलना असली क्षमताओं से करता है। फ़िट न होने पर कह देता है — और आपत्ति को संभालकर रखता है। |
| **Demonstrate** | Getuser | उस ख़ास संदेह को सुलझाने वाला सबूत प्रस्तावित करता है: एक benchmark, एक minimal example, एक नेटवर्क चेक। |
| **Distribute** | **आप** | आप रिव्यू करते हैं, एडिट करते हैं, अप्रूव या अस्वीकार करते हैं। आपकी फ़ैसले के बिना कुछ नहीं भेजा जाता। |
| **Learn** | Getuser | ट्रैक करता है कि कौन-सी बातचीत असली इस्तेमाल तक पहुंची, कौन-से स्रोत कन्वर्ट होते हैं और कौन-से शोर पैदा करते हैं। इसे आपकी अगली रिलीज़ में वापस फ़ीड करता है। |

### कल की "अभी नहीं" आज का जवाब बन जाती है

> **सोमवार।** Getuser GitHub `#128` ढूंढता है: *"क्या मैं इसे Ollama के साथ इस्तेमाल कर सकता हूं? हमारा सोर्स कोड ऑफ़िस से बाहर नहीं जा सकता।"*
> **Verdict:** partial match — **v1.7 में remote inference से ब्लॉक** है। **रोककर रखा, भेजा नहीं।** आपत्ति सहेज ली गई।
>
> **दो हफ़्ते बाद।** Maya v1.8 में `feat: local inference with Ollama` शिप करती है।
>
> **Getuser फिर से जुड़ता है।** पुरानी आपत्ति नई रिलीज़ से सुलझ जाती है। अब match **strong** है। सबूत के साथ एक जवाब ड्राफ़्ट होता है। Maya उसे अप्रूव करती है।

एक changelog की पंक्ति उसे वह व्यक्ति ढूंढ देती है जिसके लिए वह लिखी गई थी। यही है Continuous Distribution।

<br>

## जवाब देने के सात तरीके। सिर्फ़ एक पिच है।

मैसेज जनरेटर हमेशा मैसेज लिखता है। **Getuser पहले फ़ैसला करता है — और कुछ न कहना एक सामान्य नतीजा है।**

| Decision | Getuser क्या करता है |
| --- | --- |
| **Help** | बिना अपना प्रोडक्ट बताए एक डायग्नोस्टिक कमांड देता है। |
| **Ask** | ज़रूरत स्पष्ट करता है — "ऑफ़लाइन" का मतलब बिना इंटरनेट है, या डेटा का बाहर न जाना? |
| **Show** | सवाल सुलझाने वाला एक छोटा दोहराया जा सकने वाला example साझा करता है। |
| **Recommend** | प्रोडक्ट सुझाता है — **सिर्फ़** तब जब कोई उपलब्ध क्षमता ज़रूरत पूरी करे। *इसी एक पिच है।* |
| **Come back later** | किसी ऐसी सीमा से बंधी आपत्ति संभालकर रखता है जो भविष्य की रिलीज़ में खत्म हो सकती है। |
| **Learn** | थ्रेड में हस्तक्षेप किए बिना कुछ उपयोगी याद रखता है। |
| **Ignore** | सतही match या बेमौके हस्तक्षेप को छोड़ देता है। |

## सही सबूत संदेह पर निर्भर करता है।

टेस्ट सुझाना, चलाना, और उसका नतीजा जानना — तीन अलग चीज़ें हैं। Getuser उन्हें अलग रखता है।

| संदेह | सबूत |
| --- | --- |
| *"क्या यह तेज़ है?"* | एक benchmark — विधि और शर्तों के साथ। |
| *"क्या यह मेरी सेटअप में चलेगा?"* | उस वातावरण में एक minimal example। |
| *"क्या मेरा डेटा बाहर जाता है?"* | असली नेटवर्क व्यवहार की जांच। |
| *"यह कितना काम बचाता है?"* | एक असली कार्य पर before / after। |

<br>

---

## कमांड

| कमांड | क्या करता है |
| --- | --- |
| `getuser` | जब आप बन रहे थे तब क्या हुआ, और आज क्या मायने रखता है। |
| **Explore** | |
| `getuser discover` | ऐसे लोग ढूंढें जिन्हें आपका प्रोडक्ट चाहिए — जो वह समस्या बताते हैं जिसे वह सुलझाता है। |
| `getuser inbox` | बातचीत देखें और कार्रवाई करें। पढ़ने से कुछ पब्लिश नहीं होता। |
| `getuser product` | देखें Getuser आपके प्रोडक्ट के बारे में क्या जानता है, और हर दावा कहाँ से आया है। |
| `getuser learn` | देखें मार्केट आपको क्या सिखा रहा है — observations, hypotheses और अगला टेस्ट, अलग-अलग रखे गए। |
| `getuser progress` | अपनी डिस्ट्रीब्यूशन प्रोग्रेस देखें — समय के साथ सार्थक काम, मैसेज की मात्रा नहीं। |
| **Setup** | |
| `getuser sdk` | ऑप्शनल: असली प्रोडक्ट इस्तेमाल मापें — क्लिक के बाद क्या होता है। |
| `getuser validate` | `getuser.yaml` की लोकल जांच — pull request में रिव्यू होने वाले डिस्ट्रीब्यूशन नियम। |
| **Preferences** | |
| `getuser notifications` | अपना दैनिक या साप्ताहिक डाइजेस्ट कॉन्फ़िगर करें। |
| `getuser share` | अपनी प्रोग्रेस एक पब्लिक पेज पर साझा करें — कभी भी वापस ली जा सकती है। |
| `getuser logout` | साइन आउट। |

`getuser --help` और `getuser <command> --help` पूरी तरह ऑफ़लाइन काम करते हैं: मदद माँगने से कभी authenticate नहीं होता, ब्राउज़र नहीं खुलता और प्रोजेक्ट स्टेट नहीं पढ़ा जाता।

<details>
<summary><strong><code>getuser discover</code></strong> — demand, आपके प्रोडक्ट के विरुद्ध qualified</summary>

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

Live मोड ठीक वहीं से शुरू होता है जहाँ से छूटा था — कोई छूटा हुआ नहीं, कोई दोहराव नहीं, reconnect के बाद भी। टर्मिनल बंद करना, `q` या `Ctrl+C` कभी भी सर्वर पर चल रहे स्कैन को नहीं रोकते।

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — decision space</summary>

<br>

इनबॉक्स वह जगह है जहाँ डिस्ट्रीब्यूशन के फ़ैसले होते हैं: ऐसी बातचीत जिन पर आपकी ज़रूरत है, आपकी रिव्यू के लिए ड्राफ़्ट किए गए जवाब, शांत हो चुके थ्रेडों पर फ़ॉलो-अप।

आइटम पर जाएं, एक खोलें, ड्राफ़्ट को **approve** करें, पहले **edit** करें, या **cancel** करें। एडिट करने से पिछली अप्रूवल अमान्य हो जाती है — जो भेजा जाता है वही है जो आपने आख़िर में देखा। हर mutation confirmation माँगती है। सादा `getuser inbox` कभी कुछ नहीं लिखता।

```sh
getuser inbox          # interactive review
getuser inbox --json   # inspect drafts and conversations from a script
```

> स्क्रिप्टेड एक-आइटम फ़ैसले (`review`, `approve`, `edit`, `cancel`) इस वर्ज़न में **उपलब्ध नहीं हैं** — जब तक कि अप्रूवल आपकी रिव्यू की गई असली revision से बंध नहीं जाती। इंटरैक्टिव इनबॉक्स इस्तेमाल करें।

</details>

<details>
<summary><strong><code>getuser product</code></strong> — living, correctable profile</summary>

<br>

वे दावे देखें जिनसे Getuser demand को match करता है, हर दावे के पीछे का सबूत, जो सीमाएं उसने सीख ली हैं — और कौन-सी बातचीत अभी किस सीमा से ब्लॉक है।

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

Correction पहले diff का preview दिखाता है और उस revision के विरुद्ध भेजा जाता है जो आपने वास्तव में देखा। Version conflict का मतलब है दोबारा पढ़ना — कभी silent overwrite नहीं।

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — मार्केट क्या सिखाता है</summary>

<br>

कौन-से जवाब बातचीत बने, कौन-सी बातचीत एक्टिवेशन बनी, कौन-से स्रोत कन्वर्ट होने वाला demand देते हैं — और कौन-से शोर। Observations, hypotheses और अगला टेस्ट अलग रखे जाते हैं।

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — 움직ने वाला स्कोर</summary>

<br>

`getuser progress` आपका डिस्ट्रीब्यूशन स्कोर दिखाता है, पिछले विंडो की तुलना में उसका अंतर और रुझान। `getuser share` इसे एक पब्लिक पेज पर पब्लिश करता है — कभी भी वापस ली जा सकती है, uncached ताकि revocation असली हो।

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — डाइजेस्ट</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## Distribution as Code

आपके डिस्ट्रीब्यूशन नियम repository में रहते हैं, `getuser.yaml` में। आपकी टीम उनके बारे में pull request में बहस करती है — बाकी सॉफ़्टवेयर की तरह।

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

`getuser validate` पूरी तरह ऑफ़लाइन चलता है, सर्विस के वही नियम लागू करता है, और errors पर nonzero exit देता है — इसलिए सीधे CI में घुस जाता है। यह उन फ़ाइलों को भी पकड़ता है जो सही टाइप की तो हैं पर कुछ नहीं कहतीं: शून्य बजट के साथ `approval: auto` अस्वीकार हो जाता है, क्योंकि वह अपने आप में विरोधाभासी है।

कॉन्फ़िगरेशन explicit रूप से सिंक होता है। दूसरे मशीन पर pull कभी लोकल एडिट को चुपचाप overwrite नहीं करता — conflicts सामने आते हैं, खुद सुलझते नहीं।

<br>

## यह कहाँ सुनता है। कहाँ जवाब दे सकता है।

Getuser उन सार्वजनिक बातचीत को सुनता है जहाँ बिल्डर और यूज़र्स सच में बात करते हैं — **GitHub, Reddit, Hacker News, Stack Overflow, Discord, X** और अन्य।

जवाब वहीं जाते हैं जहाँ वे belong करते हैं: एक बातचीत में जवाब, एक publication में वॉकथ्रू, मौजूदा यूज़र्स द्वारा पढ़ी जाने वाली जगह पर migration चेतावनी। Adapters डेवलपर कम्युनिटीज़ (GitHub Discussions, DEV, Hashnode, Lemmy, Reddit), social और federated नेटवर्क, मैसेजिंग और टीम स्पेस, फ़ोरम और blogs को कवर करते हैं।

**प्रति-चैनल गाइड पढ़ें → [`docs/channels`](docs/channels/README.md)**

Provider policies, local moderators और account permissions हमेशा प्राथमिकता पाते हैं। एक गाइड adapter का वर्णन करती है — यह वादा नहीं कि हर provider चालू है या हर account पब्लिश कर सकता है।

<br>

## मशीनों के लिए भी बना है

`stdout` पर कभी कुछ सजावटी नहीं जाता। Human story `stderr` पर रहती है; `stdout` आपके स्क्रिप्ट के लिए है।

- डेटा देने वाले हर कमांड पर `--json` — ठीक एक JSON document।
- `--live --json` typed NDJSON stream करता है: `snapshot`, `stream_cursor`, `event`, `resync`, `revoked`, `error`।
- ईमानदार exit codes: `0` success · `2` invalid input या validation errors · nonzero का अर्थ हमेशा failure।
- Invalid flag combinations **किसी भी नेटवर्क एक्सेस से पहले** reject हो जाते हैं।
- पढ़ना कभी डेटा नहीं बदलता। लिखना हमेशा पुष्टि माँगता है।
- `GETUSER_API` किसी दूसरे सर्वर की ओर point करता है।

हर view तीन स्थितियों में अंतर करता है: **अभी कोई डेटा नहीं**, **डेटा लाई जा रही है**, और **service तक पहुँचा नहीं जा सकता**। खाली इनबॉक्स कोई टूटा हुआ इनबॉक्स नहीं है। कभी हमेशा का spinner नहीं, कभी बना-बनाया number नहीं।

**पूरा contract → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### हम कहाँ जा रहे हैं

डिस्ट्रीब्यूशन उसी जगह बन गया है जहाँ सॉफ़्टवेयर बनाया जाता है — डेवलपमेंट एनवायरनमेंट, repositories, creation platforms और AI agents में — आज डिप्लॉय जैसे स्वाभाविक।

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

*यह एक दिशा है, फ़ीचर नहीं।*

<br>

---

## Continuous Distribution के दस सिद्धांत

1. **सॉफ़्टवेयर उन लोगों तक पहुँचना चाहिए जिन्हें वह चाहिए।** सबसे आसानी से पहुँचने योग्य लोगों तक नहीं। उन लोगों तक जिनका दिन बेहतर हो जाए।
2. **डिस्ट्रीब्यूशन कंटीन्यूअस होना चाहिए, लॉन्च इवेंट नहीं।** हर रिलीज़ फिर से मिलने का एक नया मौका है — या दोबारा मिलने का।
3. **असली यूज़र्स को समझना प्रोडक्ट डेवलपमेंट को दिशा दे।** लोग क्या माँगते हैं, और क्या उन्हें रोकता है — यह प्रोडक्ट का इनपुट है।
4. **Relevance reach से ज़्यादा मायने रखती है।** एक सही बातचीत हज़ार impressions से बेहतर है।
5. **Demonstration promotion से ज़्यादा powerful है।** कुछ verifiable दिखाएं। लोगों को दावा चेक करने दें।
6. **सार्थक नतीजे vanity metrics से ज़्यादा मायने रखते हैं।** क्या किसी ने सच में इस्तेमाल किया? बाकी सब शोर है।
7. **बिल्डरों के पास नियंत्रण रहना चाहिए।** आपकी फ़ैसले के बिना कुछ नहीं भेजा, पब्लिश या खरीदा जाता।
8. **हर रिलीज़ सीखने और दोबारा जुड़ने का अवसर है।** कल की "अभी नहीं" आज का जवाब बन सकती है।
9. **प्रोडक्ट डेवलपमेंट और डिस्ट्रीब्यूशन साथ-साथ evolve होने चाहिए।** एक feedback loop, दो विभाग नहीं।
10. **डिस्ट्रीब्यूशन सॉफ़्टवेयर creation का native हिस्सा होना चाहिए।** `package.json`, `Dockerfile` या CI फ़ाइल की तरह स्वाभाविक।

हर match, हर ड्राफ़्ट और हर recommendation से पहले, Getuser एक सवाल पूछता है: ***अगर यह काम करे तो किसकी ज़िंदगी बेहतर होगी?*** कभी-कभी ईमानदार जवाब "अभी नहीं" होता है — और तब हम उस रिलीज़ का इंतज़ार करते हैं जो इसे बदल दे।

**मैनिफेस्टो पढ़ें → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Getuser क्यों मौजूद है

> *"डिस्ट्रीब्यूशन सॉफ़्टवेयर की property होनी चाहिए, उन लोगों की privilege नहीं जिनके पास पहले से ऑडियंस है।"*

काम तब ख़त्म नहीं होता जब सॉफ़्टवेयर प्रोडक्शन में काम करता है। असली सवाल यह है कि क्या वह उन लोगों तक पहुँचता है जिन्हें वह चाहिए — और उनके लिए कुछ बेहतर करता है।

> *"हम ऐसी दुनिया में प्रवेश कर रहे हैं जहाँ कोई भी सॉफ़्टवेयर बना सकता है। मैं यह सुनिश्चित करना चाहता हूं कि कोई भी यूज़र्स ढूंढ भी सके।"*
>
> — **Daryl Eyinga**, Getuser के संस्थापक · Senior DevOps Engineer

<br>

---

## FAQ

<details>
<summary><strong>क्या यह एक स्पैम बॉट है?</strong></summary>

<br>

नहीं। Getuser लिखने से पहले फ़ैसला करता है, और कुछ न कहना एक सामान्य नतीजा है। कोई mass outreach नहीं, आपकी अप्रूवल के बिना कुछ नहीं भेजा जाता, `getuser.yaml` में approval डिफ़ॉल्ट रूप से `required` है, और कम्युनिटी नियम व provider policies हमेशा प्राथमिकता पाते हैं।

</details>

<details>
<summary><strong>क्या मुझे ऑडियंस, विज्ञापन बजट या मार्केटिंग बैकग्राउंड चाहिए?</strong></summary>

<br>

नहीं। यही बात है। Getuser आपके पास पहले से मौजूद चीज़ों से शुरू करता है — आपका कोड, आपका README, आपके रिलीज़ नोट्स — और वे लोग ढूंढता है जो वह समस्या पहले से बता रहे हैं जिसे आपने सुलझाया।

</details>

<details>
<summary><strong>क्या मुझे SDK इंस्टॉल करना होगा?</strong></summary>

<br>

नहीं। SDK ऑप्शनल है। इसके बिना भी Getuser आपका प्रोडक्ट समझता है, demand ढूंढता है और जवाब ड्राफ़्ट करता है। इसके साथ (`getuser sdk`), लूप सबूत पर बंद होता है: इस जवाब से यह यूज़र आया जिसने यह काम किया।

</details>

<details>
<summary><strong>जब मैं अपना टर्मिनल बंद कर दूं तो क्या होगा?</strong></summary>

<br>

काम सर्वर-साइड जारी रहता है — आप जो सीमाएं और बजट सेट करते हैं उनके भीतर। अगली बार जब आप `getuser` चलाते हैं, ब्रीफ़ आपको दिखाता है कि जब आप बन रहे थे तब क्या हुआ।

</details>

<details>
<summary><strong>क्या हर मिले व्यक्ति के लिए मुझे भुगतान करना होता है?</strong></summary>

<br>

नहीं। प्रति contact कोई चार्ज नहीं और यूज़र्स, conversions या revenue का कोई वादा नहीं। एक खोज कुछ नहीं भी पा सकती, या यह निष्कर्ष निकाल सकती है कि आपका प्रोडक्ट अभी फ़िट नहीं है — यह भी काम है, और एक ईमानदार नतीजा।

</details>

<details>
<summary><strong>क्या मैं बैकग्राउंड इस्तेमाल को नियंत्रित कर सकता हूं?</strong></summary>

<br>

हाँ: credits में एक दैनिक काम की सीमा, प्रति प्रोजेक्ट consumption tracking, एक pause switch और alerts। ऑटोमैटिक top-up एक अलग अनुमति है जिसे आप स्पष्ट रूप से देते हैं — monthly spending cap के साथ।

</details>

<br>

## कम्युनिटी &amp; सपोर्ट

- **इसे एक्शन में देखें** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **लॉन्च को सपोर्ट करें** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **बग और फ़ीचर रिक्वेस्ट्स** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **शॉर्ट टूर, ऑफ़लाइन** — `getuser --help`
- **अपनी सेटअप पर संदेह हो** — `getuser validate`
- **योगदान** — [CONTRIBUTING.md](CONTRIBUTING.md) · **Releases** — [CHANGELOG.md](CHANGELOG.md)
- **ब्रांड एसेट्स** — [getuser.io/brand](https://getuser.io/brand)

अगर Getuser ने आपकी किसी रिलीज़ को वह व्यक्ति ढूंढने में मदद की जिसके लिए वह लिखी गई थी, तो **[repo को star करें](https://github.com/polymerix-labs/getuser-cli)** — यही तरीका है जिससे अन्य बिल्डर भी इसे पाते हैं।

<br>

## License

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
  <strong>आप बनाते हैं। आप चलाते हैं। आप डिस्ट्रीब्यूट करते हैं।</strong><br>
  <sub>हर बढ़िया प्रोडक्ट अपने यूज़र्स तक पहुँचने का मौका चाहता है।</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
