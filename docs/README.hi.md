<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <b>🇮🇳 हिन्दी</b> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="../LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="../README.md#commands"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/dreynxt/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/dreynxt/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

# आप बनाते हैं। आप चलाते हैं। आप ही इसे लोगों तक पहुँचाते हैं।

**टर्मिनल से ही अपने पहले यूज़र खोजें।**

**नए फ़ीचर को लोगों तक कैसे पहुँचाना है, यह उसी पुल रिक्वेस्ट में तय करें।** [getuser.yaml](../README.md#distribution-as-code) से मुफ़्त चैनलों की तुलना करें और प्रकाशित करने से पहले हर योजना को मंज़ूरी दें।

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

AI की मदद से आप एक वीकेंड में प्रोडक्ट बना सकते हैं। लेकिन सोमवार को उसे लोगों तक पहुँचाने के लिए क्या एक नया पेशा भी सीखना पड़ेगा? `getuser` आपके प्रोजेक्ट को समझकर ऐसे लोगों को खोजता है जो पहले से इस समस्या का हल ढूँढ रहे हैं। फिर वह बताता है कि कहाँ और कैसे मदद की जा सकती है।

## “बैकअप रोज़ सफल होता है। उसे रिस्टोर करने में कितना समय लगेगा?”

मान लें आपने बैकअप जाँचने का टूल बनाया है। सवाल पूछने वाले ने उसका नाम भी नहीं सुना। पहले बताइए कि अलग वातावरण में डाउनलोड शुरू होने से लेकर पहला रिकॉर्ड पढ़ने तक का समय कैसे मापें। यह जवाब बिना लिंक के भी काम आता है।

**Continuous Distribution** — “क्या आपको मेरे डेटाबेस का ऐक्सेस चाहिए?” इस सवाल से आपके दस्तावेज़ की पहली पंक्ति बदल सकती है। शायद अगले संस्करण में ऑफ़लाइन मोड भी चाहिए।

## इंस्टॉलेशन

Node.js 20 या नया संस्करण और npm चाहिए। मदद और कॉन्फ़िगरेशन की जाँच स्थानीय रूप से होती है। एजेंट के लिए चालू Getuser API चाहिए।

> टर्मिनल के उदाहरण · सिम्युलेटेड API

### 1. `getuser init`

प्रोजेक्ट में `getuser` अगला कदम दिखाता है। `init` रिपॉज़िटरी पहचानता है, ब्राउज़र में लॉगिन कराता है और `getuser.yaml` बनाता है। रिमोट न हो तो `getuser init --url https://example.org` में अपने प्रोजेक्ट का सार्वजनिक पता दें।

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

### 2. [वितरण चैनल](channels/README.md) · `getuser plan`

`demo` एक काल्पनिक चैनल है। अपने चुने हुए चैनल की गाइड में दी गई कनेक्शन कमांड इस्तेमाल करें।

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

बनाए गए ID और टोकन रखें। `monthly: 0` केवल मुफ़्त चैनल चुनता है। `required` में मंज़ूरी ज़रूरी है। `test: true` से चैनलों की तुलना का अनुरोध करें। `distribution.schedule.at` में ISO 8601 प्रारूप में समय दें।

```console
$ getuser validate
  ✓ getuser.yaml is valid — I'll follow it as written.
```

### 4. `getuser launch`

सामग्री, चैनल और खर्च जाँचें। इंटरैक्टिव टर्मिनल में Enter रद्द करता है और `y` मंज़ूरी देता है। `--yes` या गैर-इंटरैक्टिव इनपुट पर सवाल नहीं पूछा जाता।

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

`report` चैनल की प्रतिक्रियाएँ दिखाता है। वेब SDK से क्लिक और सफल रिस्टोर में अंतर समझें। प्रोफ़ाइल और निष्कर्ष देखें, नया संस्करण दर्ज करें और अगली योजना माँगें।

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

[सभी कमांड (EN)](../README.md#commands) · [YAML (EN)](../README.md#distribution-as-code) · [getuser-web](https://github.com/dreynxt/getuser-web/blob/main/docs/README.hi.md) · [MIT](../LICENSE)
