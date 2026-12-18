<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <b>🇩🇪 Deutsch</b><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="../LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="../README.md#commands"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/dreynxt/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/dreynxt/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

# Du entwickelst es. Du betreibst es. Du bringst es zu den Menschen, die es brauchen.

**Finde deine ersten Nutzer direkt im Terminal.**

**Wie erreicht dein neues Feature die richtigen Leute?** Entscheide das im selben Pull Request wie die Codeänderung. Mit [getuser.yaml](../README.md#distribution-as-code) vergleichst du kostenlose Kanäle und gibst jeden Plan einzeln frei.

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

Mit KI baust du an einem Wochenende ein Produkt. Am Montag sollst du plötzlich einen zweiten Beruf lernen. `getuser` schaut sich dein Projekt an, sucht nach Menschen mit dem passenden Problem und schlägt vor, wo und wie du helfen kannst.

## „Alle Backups sind grün. Wie lange würde eine Wiederherstellung dauern?“

Stell dir vor, du hast gerade ein Werkzeug für Backup-Tests entwickelt. Wer hier fragt, kennt es noch nicht. Erkläre zuerst, wie man einen isolierten Testlauf misst: vom Start des Downloads bis zum ersten erfolgreichen Lesezugriff. Dafür brauchst du keinen Link.

**Continuous Distribution** — „Muss ich euch Zugriff auf meine Datenbank geben?“ Diese Frage kann die erste Zeile deiner Anleitung verändern. Vielleicht ist ein Offline-Modus auch das wichtigste Feature der nächsten Version.

## Installation

Node.js 20+ und npm. Hilfe und Konfigurationsprüfung laufen lokal. Der Agent braucht eine erreichbare Getuser-API.

> Terminalbeispiele · simulierte API

### 1. `getuser init`

Im Projekt zeigt `getuser` den nächsten Schritt. `init` erkennt das Repository, startet die Anmeldung im Browser und erstellt `getuser.yaml`. Ohne Remote nutze `getuser init --url https://example.org` mit deiner Projektadresse.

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

### 2. [Vertriebskanäle](channels/README.md) · `getuser plan`

`demo` ist ein fiktiver Kanal. Verwende den Verbindungsbefehl aus der Anleitung des gewählten Kanals.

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

Behalte die erzeugten IDs. `monthly: 0` lässt nur kostenlose Kanäle zu. `required` verlangt eine Freigabe. `test: true` fordert einen Kanalvergleich an. Unter `distribution.schedule.at` kannst du einen Zeitpunkt im ISO-8601-Format angeben.

```console
$ getuser validate
  ✓ getuser.yaml is valid — I'll follow it as written.
```

### 4. `getuser launch`

Prüfe Text, Kanal und Kosten. Im interaktiven Terminal bricht die Eingabetaste ab, `y` bestätigt. Mit `--yes` oder nicht interaktiver Eingabe entfällt die Rückfrage.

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

`report` zeigt Reaktionen im Kanal. Mit dem Web-SDK unterscheidest du Klicks von geprüften Wiederherstellungen. Sieh dir Profile und Beobachtungen an, registriere die neue Version und fordere einen neuen Plan an.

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

[Alle Befehle (EN)](../README.md#commands) · [YAML (EN)](../README.md#distribution-as-code) · [getuser-web](https://github.com/dreynxt/getuser-web/blob/main/docs/README.de.md) · [MIT](../LICENSE)
