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

<h1 align="center">Während du baust, findet Getuser deine Nutzer.</h1>

<p align="center">
  <strong>Continuous Distribution for Builders.</strong><br>
  Der fehlende Befehl nach dem Deployment.
</p>

<p align="center">
  Du hast ausgeliefert. Irgendwo da draußen will jemand genau das, was du gebaut hast.<br>
  Getuser findet diese Person, prüft, ob dein Produkt ihr Problem wirklich löst,<br>
  hilft dir, den Beweis zu liefern — und sagt dir, ob es tatsächlich geholfen hat.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm-Version" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="npm-Downloads" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#deine-ci-ist-grün-was-ist-mit-deiner-distribution"><img alt="Continuous Distribution mit Getuser" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#installation"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="MIT-Lizenz" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Getuser auf Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="Getuser auf YouTube" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>Website</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>Manifest</strong></a> ·
  <a href="#installation"><strong>Installation</strong></a> ·
  <a href="#die-befehle"><strong>Befehle</strong></a> ·
  <a href="#distribution-as-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>Ansehen</strong></a>
</p>

<p align="center">
  <sub>
    <a href="../README.md">English</a> ·
    <a href="README.fr.md">Français</a> ·
    <a href="README.es.md">Español</a> ·
    <strong><a href="README.de.md">Deutsch</a></strong> ·
    <a href="README.pt.md">Português</a> ·
    <a href="README.ja.md">日本語</a> ·
    <a href="README.ko.md">한국어</a> ·
    <a href="README.zh.md">中文</a> ·
    <a href="README.hi.md">हिन्दी</a> ·
    <a href="README.ar.md">العربية</a>
  </sub>
</p>

<br>

```sh
$ git push            ✓
$ vercel deploy       ✓
$ getuser             ← der Schritt, der gefehlt hat
```

<br>

## Installation

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** Führe es in deinem Projektordner aus. Kein Werbebudget, nichts, was du vorab schreiben musst, nichts wird ohne dich gesendet.

Das ist die gesamte Einrichtung. Einmal mit GitHub anmelden, das Produkt bestätigen, dem gefolgt werden soll — und derselbe Befehl wird zu deinem täglichen Rückkehrpunkt.

### Deine CI ist grün. Was ist mit deiner Distribution?

Du integrierst kontinuierlich. Du deployst kontinuierlich. **Jetzt distribuierst du kontinuierlich.**

[![Continuous Distribution mit Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

Zeig, dass deine Arbeit über das Deployment hinausgeht. Setz dieses Badge neben die CI in deinem README:

```md
[![Continuous Distribution mit Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## Die Softwareerstellung beschleunigt sich. Die menschliche Aufmerksamkeit nicht.

KI lässt jeden aus einer Idee an einem Nachmittag funktionierende Software machen. Entwickler, Gründer, Indie Hacker, Designer, Studierende mit einer Idee — die Welt produziert mehr Software als je zuvor.

Die Menschen zu finden, die sie wollen, erfordert immer noch einen anderen Beruf.

Großartige Produkte verschwinden weiterhin — **nicht weil sie nicht funktionieren, sondern weil die richtigen Menschen nie davon erfahren.** Bauen hat einen Nachmittag bekommen. Gefunden zu werden ist immer noch ein Launch-Tag, ein glücklicher Post oder ein Publikum, das du nicht hast.

Distribution ist zu einem der größten Engpässe in der Software geworden. **Getuser existiert, um ihn zu beseitigen.**

<br>

## Zwei Menschen mit demselben Problem. Sie treffen sich nie.

> **Sonntag, 23:47.** Maya shippt **Pinefind**, eine lokale CLI für Code-Suche.
> Montag starrt sie auf ihre npm-Seite. `212 Downloads · 0 Gespräche`. Sie kann nicht sagen, ob überhaupt jemand es gebraucht hat.
>
> **In derselben Woche.** Ein Team öffnet GitHub-Thread `#128`: *"Wir brauchen eine Code-Suche, die nie unser Netzwerk verlässt."*
> 14 Kommentare. Keine Antwort. Sie haben noch nie von Pinefind gehört.

Eine hat den Fix gebaut. Das andere sucht danach — in Worten, nach denen die erste niemals suchen würde.

Maya nennt Pinefind eine *semantische Indexierungs-Engine*. Das Team sagt nie "Indexierung". Es sagt *unser Code darf das Büro nicht verlassen*. Keyword-Tools suchen nach "Pinefind" oder "semantischer Indexierung" und finden nichts. **Getuser versteht, was die Person braucht, und prüft, ob dein Produkt es wirklich tut:**

| Ihre Worte | Dein Produkt |
| --- | --- |
| *"Unser Quellcode darf das Büro nicht verlassen."* | Indexierung und Inferenz laufen zu 100 % lokal |
| *"Ich weiß nicht, wie die Funktion heißt."* | Suche nach dem, was der Code tut, nicht nach seinem Namen |
| *"Wir haben 40 Repositories."* | Eine Abfrage über jedes Repo hinweg |

**Ihr hättet euch begegnen sollen. Jetzt tut ihr es.** Getuser findet die Person, erklärt, warum sie passt, entwirft eine ehrliche erste Antwort — und sendet nichts ohne dich.

<br>

## Deployment wurde Infrastruktur. Distribution ist der nächste Schritt.

Du kannst bauen, weltweit ausliefern, Zahlungen annehmen und die Produktion beobachten, ohne deinen Workflow zu verlassen. Dann wird das Finden von Nutzern zu einem zweiten Job — erledigt irgendwo anders, von einer anderen Art von Menschen.

Jeder Schritt im Shippen von Software hat seine Infrastruktur bekommen. Nur einer nicht.

```text
✓ Source Control          git push
✓ Continuous Integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

Wir halten Distribution für eine **natürliche Eigenschaft von Software** — programmierbar, kontinuierlich, messbar, versionierbar und Teil des Development-Lifecycles. So natürlich wie eine `package.json`, ein `Dockerfile` oder eine CI-Datei.

**Du baust es. Du betreibst es. Du distribuierst es.**

<br>

---

## Kein Launch. Eine Schleife, die mit jedem Release läuft.

Ein Launch ist ein einziger Tag. Getuser ist eine Schleife. Jedes Release kann ein Publikum freischalten. Jeder Einwand kann zu einer künftigen Gelegenheit werden. Jedes Wissen prägt, was du als Nächstes baust.

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   du         du        getuser       getuser    getuser     getuser          du        getuser       du
```

| Schritt | Wer | Was passiert |
| --- | --- | --- |
| **Understand** | Getuser | Liest deinen Code, dein README und deine Release Notes. Baut ein lebendiges Profil dessen, was das Produkt wirklich tut — und was es noch nicht tut. |
| **Discover** | Getuser | Hört auf öffentliche Gespräche auf GitHub, Reddit, Hacker News, Stack Overflow, Discord, X und mehr. Findet Menschen, die das Problem beschreiben — auch wenn sie dein Produkt nie nennen. |
| **Match** | Getuser | Vergleicht das Bedürfnis mit echten Fähigkeiten. Sagt es, wenn es nicht passt — und behält den Einwand. |
| **Demonstrate** | Getuser | Schlägt den Beweis vor, der den konkreten Zweifel ausräumt: ein Benchmark, ein minimales Beispiel, eine Netzwerkprüfung. |
| **Distribute** | **Du** | Du prüfst, bearbeitest, genehmigst oder lehnst ab. Nichts wird ohne deine Entscheidung gesendet. |
| **Learn** | Getuser | Verfolgt, welche Gespräche zu echter Nutzung führten, welche Quellen konvertieren und welche Rauschen erzeugen. Speist es in dein nächstes Release ein. |

### Das "noch nicht" von gestern wird zur heutigen Antwort

> **Montag.** Getuser findet GitHub `#128`: *"Kann ich das mit Ollama nutzen? Unser Quellcode darf das Büro nicht verlassen."*
> **Urteil:** partielles Match — **blockiert** durch Remote-Inferenz in v1.7. **Zurückgehalten, nicht gesendet.** Der Einwand wird gespeichert.
>
> **Zwei Wochen später.** Maya shippt `feat: local inference with Ollama` in v1.8.
>
> **Getuser reconnectet.** Der alte Einwand wird durch das neue Release gelöst. Das Match ist jetzt **stark**. Eine Antwort wird mit dem Beweis entworfen. Maya genehmigt sie.

Eine Zeile im Changelog findet die Person, für die sie geschrieben wurde. Das ist Continuous Distribution.

<br>

## Sieben Arten zu antworten. Nur eine ist ein Pitch.

Ein Message-Generator schreibt immer eine Nachricht. **Getuser entscheidet zuerst — und Schweigen ist ein normales Ergebnis.**

| Entscheidung | Was Getuser tut |
| --- | --- |
| **Help** | Gibt einen Diagnosebefehl, ohne dein Produkt zu erwähnen. |
| **Ask** | Klärt das Bedürfnis — heißt "offline" kein Internet, oder keine Daten, die das Gerät verlassen? |
| **Show** | Teilt ein kleines reproduzierbares Beispiel, das die Frage klärt. |
| **Recommend** | Schlägt das Produkt vor — **nur** wenn eine verfügbare Fähigkeit das Bedürfnis erfüllt. *Der einzige Pitch.* |
| **Come back later** | Hält einen Einwand an einer Grenze fest, die in einem künftigen Release verschwinden könnte. |
| **Learn** | Merkt sich etwas Nützliches, ohne in den Thread einzutreten. |
| **Ignore** | Lässt ein oberflächliches Match oder einen fehl am Platz liegenden Eingriff fallen. |

## Der richtige Beweis hängt vom Zweifel ab.

Einen Test vorzuschlagen, ihn auszuführen und sein Ergebnis zu kennen sind drei verschiedene Dinge. Getuser hält sie auseinander.

| Der Zweifel | Der Beweis |
| --- | --- |
| *"Ist es schneller?"* | Ein Benchmark, mit Methode und Bedingungen. |
| *"Funktioniert es in meinem Setup?"* | Ein minimales Beispiel in dieser Umgebung. |
| *"Verlassen meine Daten das Gerät?"* | Eine Prüfung des tatsächlichen Netzwerkverhaltens. |
| *"Wie viel Arbeit spart es?"* | Ein Vorher / Nachher an einer echten Aufgabe. |

<br>

---

## Die Befehle

| Befehl | Was er tut |
| --- | --- |
| `getuser` | Was passiert ist, während du gebaut hast, und was heute zählt. |
| **Explore** | |
| `getuser discover` | Finde Menschen, die dein Produkt brauchen — Menschen, die Probleme beschreiben, die es löst. |
| `getuser inbox` | Prüfe Gespräche und ergreif Maßnahmen. Lesen veröffentlicht nichts. |
| `getuser product` | Sieh, was Getuser über dein Produkt weiß und woher jede Behauptung stammt. |
| `getuser learn` | Sieh, was dir der Markt beibringt — Beobachtungen, Hypothesen und der nächste Test, sauber getrennt. |
| `getuser progress` | Sieh deinen Distribution-Fortschritt — sinnvolle Arbeit über die Zeit, nicht Nachrichtenvolumen. |
| **Setup** | |
| `getuser sdk` | Optional: messe echte Produktnutzung — was nach dem Klick passiert. |
| `getuser validate` | Prüfe `getuser.yaml` lokal — Distributionsregeln, die in einem Pull Request reviewed werden. |
| **Einstellungen** | |
| `getuser notifications` | Konfiguriere dein tägliches oder wöchentliches Digest. |
| `getuser share` | Teile deinen Fortschritt auf einer öffentlichen Seite — jederzeit widerrufbar. |
| `getuser logout` | Abmelden. |

`getuser --help` und `getuser <command> --help` funktionieren vollständig offline: Hilfe zu fragen authentifiziert nie, öffnet keinen Browser und liest keinen Projektstatus.

<details>
<summary><strong><code>getuser discover</code></strong> — Nachfrage, qualifiziert gegen dein Produkt</summary>

<br>

```text
$ getuser discover
Discover · Pinefind                                        ● Listening
84 relevante Signale · 8 prüfenswert · 4 blockiert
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
getuser discover            # in einem TTY: folgt live — persistierte Ansicht zuerst, dann neue Events
getuser discover --once     # endliche Darstellung aus persistierten Daten
getuser discover --live     # explizites Folgen, auch wenn gepiped
getuser discover --json     # genau ein JSON-Dokument auf stdout
getuser discover --live --json   # eine Snapshot-Zeile, dann typisierte NDJSON-Events
```

Der Live-Modus setzt genau dort fort, wo er aufgehört hat — keine Lücken, keine Duplikate, selbst über eine Neuverbindung hinweg. Das Schließen des Terminals, `q` oder `Ctrl+C` stoppt nie einen Scan, der auf dem Server läuft.

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — der Entscheidungsraum</summary>

<br>

Der Posteingang ist der Ort, an dem Distributionsentscheidungen fallen: Gespräche, die dich brauchen, Antworten, die zu deiner Prüfung entworfen wurden, Follow-ups zu Threads, die still geworden sind.

Bewege dich durch die Einträge, öffne einen, **genehmige** den Entwurf, **bearbeite** ihn vorher oder **storniere** ihn. Bearbeiten invalidiert die vorherige Genehmigung — was verschickt wird, ist das, was du zuletzt gesehen hast. Jede Mutation fragt nach einer Bestätigung. Ein nacktes `getuser inbox` schreibt nie etwas.

```sh
getuser inbox          # interaktive Prüfung
getuser inbox --json   # Entwürfe und Gespräche aus einem Skript inspizieren
```

> Skriptgesteuerte Ein-Element-Entscheidungen (`review`, `approve`, `edit`, `cancel`) sind **in dieser Version nicht verfügbar**, bis eine Genehmigung an die exakte Revision gebunden werden kann, die du geprüft hast. Nutze den interaktiven Posteingang.

</details>

<details>
<summary><strong><code>getuser product</code></strong> — ein lebendiges, korrigierbares Profil</summary>

<br>

Sieh die Behauptungen, die Getuser nutzt, um Nachfrage zu matchen, die Belege hinter jeder Behauptung, die Grenzen, die es gelernt hat — und welche Gespräche aktuell durch welche Grenze blockiert sind.

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

Eine Korrektur zeigt zuerst den Diff und wird gegen die Revision gesendet, die du tatsächlich gesehen hast. Ein Versionskonflikt bedeutet ein erneutes Lesen, nie ein stilles Überschreiben.

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — was der Markt lehrt</summary>

<br>

Welche Antworten zu Gesprächen wurden, welche Gespräche zu Aktivierung, welche Quellen Nachfrage produzieren, die konvertiert — und welche Rauschen. Beobachtungen, Hypothesen und der nächste Test werden sauber getrennt.

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — der Score, der sich bewegt</summary>

<br>

`getuser progress` zeigt deinen Distribution-Score, sein Delta gegenüber dem vorherigen Fenster und den Trend. `getuser share` veröffentlicht ihn auf einer öffentlichen Seite — jederzeit widerrufbar, uncached, sodass der Widerruf echt ist.

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — das Digest</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## Distribution as Code

Deine Distributionsregeln leben im Repository, in `getuser.yaml`. Dein Team diskutiert sie in einem Pull Request — wie den Rest der Software.

```yaml
# getuser.yaml
project: prj_8xk2
url: https://github.com/maya/pinefind

distribution:
  trigger: release        # release | manual — wann Distributionsarbeit beginnt
  approval: required      # required | auto — standardmäßig wird nichts ohne dich gesendet
  budget:
    monthly: 0            # nur kostenlose Distribution; Drittgebühren können weiterhin anfallen

privacy:
  mode: anonymous         # anonymous | consented — für Nutzung, die mit dem SDK gemessen wird
```

```sh
$ getuser validate
✓ getuser.yaml is valid locally
```

`getuser validate` läuft vollständig offline, wendet dieselben Regeln wie der Dienst an und beendet sich bei Fehlern mit einem nicht-nullen Exit-Code — sodass es direkt in die CI fällt. Es fängt auch Dateien ab, die wohltypisiert sind, aber nichts bedeuten: `approval: auto` mit einem Null-Budget wird abgelehnt, weil es sich selbst widerspricht.

Die Konfiguration synchronisiert explizit. Ein Pull auf einer zweiten Maschine überschreibt lokale Änderungen nie still — Konflikte tauchen auf, sie lösen sich nicht von selbst.

<br>

## Wo es zuhört. Wo es antworten kann.

Getuser hört auf öffentliche Gespräche, in denen Builder und Nutzer tatsächlich sprechen — **GitHub, Reddit, Hacker News, Stack Overflow, Discord, X** und mehr.

Antworten gehen dorthin, wo sie hingehören: eine Antwort in einem Gespräch, ein Walkthrough in einer Publikation, eine Migrationswarnung dort, wo bestehende Nutzer bereits Updates lesen. Adapter decken Developer-Communities ab (GitHub Discussions, DEV, Hashnode, Lemmy, Reddit), soziale und föderierte Netzwerke, Messaging und Team-Spaces, Foren und Blogs.

**Lies die Channel-Guides → [`docs/channels`](docs/channels/README.md)**

Provider-Richtlinien, lokale Moderatoren und Konto-Berechtigungen haben immer Vorrang. Ein Guide beschreibt einen Adapter — kein Versprechen, dass jeder Provider aktiviert ist oder jedes Konto veröffentlichen kann.

<br>

## Für Maschinen gebaut, auch

Nichts Dekoratives erreicht je `stdout`. Die menschliche Geschichte lebt auf `stderr`; `stdout` ist für deine Skripte.

- `--json` auf jedem Befehl, der Daten produziert — genau ein JSON-Dokument.
- `--live --json` streamt typisiertes NDJSON: `snapshot`, `stream_cursor`, `event`, `resync`, `revoked`, `error`.
- Ehrliche Exit-Codes: `0` Erfolg · `2` ungültige Eingabe oder Validierungsfehler · nicht-null bedeutet immer Fehler.
- Ungültige Flag-Kombinationen werden **vor jedem Netzwerkzugriff** abgelehnt.
- Lesen mutiert nie. Schreiben bestätigt immer.
- `GETUSER_API` zielt auf einen anderen Server.

Jede Ansicht unterscheidet drei Zustände: **noch keine Daten**, **Daten werden abgerufen** und **Dienst nicht erreichbar**. Ein leerer Posteingang ist kein kaputter Posteingang. Niemals ein Spinner für immer, niemals eine erfundene Zahl.

**Vollständiger Vertrag → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### Wohin wir gehen

Distribution, eingebaut in die Orte, an denen Software entsteht — Entwicklungsumgebungen, Repositories, Creation-Plattformen und KI-Agenten — so natürlich wie Deployment heute.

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

*Das ist eine Richtung, kein Feature.*

<br>

---

## Zehn Prinzipien für Continuous Distribution

1. **Software sollte die Menschen erreichen, die sie wollen.** Nicht die am leichtesten erreichbaren. Die, deren Tag besser wird.
2. **Distribution sollte kontinuierlich sein, kein Launch-Event.** Jedes Release ist eine neue Chance, gefunden zu werden — oder erneut gefunden.
3. **Das Verstehen echter Nutzer sollte die Produktentwicklung leiten.** Was Menschen anfragen und was sie aufhält, ist Produkteingabe.
4. **Relevanz zählt mehr als Reichweite.** Ein richtiges Gespräch schlägt tausend Impressionen.
5. **Demonstration ist mächtiger als Promotion.** Zeig etwas Überprüfbares. Lass die Leute die Behauptung prüfen.
6. **Sinnvolle Ergebnisse zählen mehr als Vanity-Metriken.** Hat jemand es tatsächlich genutzt? Alles andere ist Rauschen.
7. **Builder sollten die Kontrolle behalten.** Nichts wird ohne deine Entscheidung gesendet, veröffentlicht oder gekauft.
8. **Jedes Release ist eine Gelegenheit zu lernen und wieder zu verbinden.** Das "noch nicht" von gestern kann die heutige Antwort werden.
9. **Produktentwicklung und Distribution sollten gemeinsam evolvieren.** Eine Feedback-Schleife, nicht zwei Abteilungen.
10. **Distribution sollte nativ in der Softwareerstellung sein.** So natürlich wie eine `package.json`, ein `Dockerfile` oder eine CI-Datei.

Vor jedem Match, jedem Entwurf und jeder Empfehlung stellt sich Getuser eine Frage: ***wessen Leben wird besser, wenn das funktioniert?*** Manchmal ist die ehrliche Antwort "noch nicht" — und dann warten wir auf das Release, das es ändert.

**Lies das Manifest → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Warum Getuser existiert

> *"Distribution sollte eine Eigenschaft von Software sein, kein Privileg derer, die bereits ein Publikum haben."*

Der Job endet nicht, wenn die Software in Produktion funktioniert. Die echte Frage ist, ob sie die Menschen erreicht, die sie wollen — und etwas für sie verbessert.

> *"Wir treten in eine Welt ein, in der jeder Software bauen kann. Ich möchte sicherstellen, dass jeder auch Nutzer finden kann."*
>
> — **Daryl Eyinga**, Gründer von Getuser · Senior DevOps Engineer

<br>

---

## FAQ

<details>
<summary><strong>Ist das ein Spam-Bot?</strong></summary>

<br>

Nein. Getuser entscheidet, bevor es schreibt, und Schweigen ist ein normales Ergebnis. Es gibt keine Massenansprache, nichts wird ohne deine Genehmigung gesendet, `approval` ist standardmäßig `required` in `getuser.yaml`, und Community-Regeln und Provider-Richtlinien haben immer Vorrang.

</details>

<details>
<summary><strong>Brauche ich ein Publikum, ein Werbebudget oder einen Marketing-Hintergrund?</strong></summary>

<br>

Nein. Genau das ist der Punkt. Getuser startet von dem, was du bereits hast — deinen Code, dein README, deine Release Notes — und findet die Menschen, die das Problem bereits beschreiben, das du gelöst hast.

</details>

<details>
<summary><strong>Muss ich ein SDK installieren?</strong></summary>

<br>

Nein. Das SDK ist optional. Ohne es versteht Getuser dein Produkt weiterhin, findet Nachfrage und entwirft Antworten. Mit ihm (`getuser sdk`) schließt sich die Schleife mit Belegen: diese Antwort führte zu diesem Nutzer, der das hier getan hat.

</details>

<details>
<summary><strong>Was passiert, wenn ich mein Terminal schließe?</strong></summary>

<br>

Die Arbeit geht serverseitig weiter, innerhalb der Grenzen und des Budgets, die du gesetzt hast. Das nächste Mal, wenn du `getuser` ausführst, zeigt dir das Briefing, was passiert ist, während du gebaut hast.

</details>

<details>
<summary><strong>Zahle ich für jede gefundene Person?</strong></summary>

<br>

Nein. Es gibt keine Gebühr pro Kontakt und kein Versprechen von Nutzern, Konversionen oder Umsatz. Eine Suche kann nichts finden oder zu dem Schluss kommen, dass dein Produkt noch nicht passt — das ist trotzdem Arbeit und ein ehrliches Ergebnis.

</details>

<details>
<summary><strong>Kann ich die Hintergrundnutzung kontrollieren?</strong></summary>

<br>

Ja: eine tägliche Arbeitsobergrenze in Credits, Verbrauchsverfolgung pro Projekt, ein Pause-Schalter und Alerts. Automatisches Aufladen ist eine separate Berechtigung, die du explizit erteilst, mit einer monatlichen Ausgabenobergrenze.

</details>

<br>

## Community &amp; Support

- **Sieh es in Aktion** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **Unterstütze den Launch** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **Bugs und Feature-Anfragen** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **Die kurze Tour, offline** — `getuser --help`
- **Unsicher bei deinem Setup** — `getuser validate`
- **Mitmachen** — [CONTRIBUTING.md](CONTRIBUTING.md) · **Releases** — [CHANGELOG.md](CHANGELOG.md)
- **Brand-Assets** — [getuser.io/brand](https://getuser.io/brand)

Wenn Getuser einem deiner Releases geholfen hat, die Person zu finden, für die es geschrieben wurde, **[starre das Repo](https://github.com/polymerix-labs/getuser-cli)** — so finden andere Builder es ebenfalls.

<br>

## Lizenz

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
  <strong>Du baust es. Du betreibst es. Du distribuierst es.</strong><br>
  <sub>Jedes großartige Produkt verdient eine Chance, seine Nutzer zu finden.</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
