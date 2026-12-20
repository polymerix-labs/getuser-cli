<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <a href="README.fr.md">🇫🇷 Français</a> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <b>🇩🇪 Deutsch</b><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">Finde die Menschen, die schon nach dem fragen, was du gebaut hast.</h1>

<p align="center">
  <strong>Distribution für Entwickler, direkt aus dem Terminal.</strong><br>
  Getuser findet relevante Fragen, formuliert Antworten zur Prüfung und zeigt, welche Unterhaltungen zu Produktnutzung führen.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">Website</a> · <a href="#schnellstart">Dokumentation</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#das-erste-gespräch">Demo</a> · <a href="channels/README.md">Kanäle</a> · <a href="#befehle">Befehle</a> · <a href="#aktivierung-messen">Messung</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Neueste npm-Version" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#schnellstart"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI-Status" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="MIT-Lizenz" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="Web-SDK zur Aktivierungsmessung" src="https://img.shields.io/badge/Web_SDK-Aktivierung_messen-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="getuser-cli auf YouTube suchen" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Getuser auf Reddit teilen" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Getuser auf Product Hunt suchen" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · In deinem Projekt ausführen. [Privates Repo? Lies das zuerst.](#schnellstart)

Einmal einloggen, um die Nachfrage zu erkunden. Kein Publishing-Konto, kein Tracking-SDK und kein Werbebudget nötig, um zu starten.

## Distribution as Code

**Liefere ein Feature und das Experiment, um seine ersten Nutzer zu finden, im selben Pull Request.**

Getuser legt `getuser.yaml` in deinem Projekt an. Behalte deine generierte ID und die SDK-Einstellungen. Prüfe die Regeln wie Code:

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # Erst prüfen
  budget:
    monthly: 0        # EUR 0
  test: true          # Kanäle vergleichen
```

Mit `test: true` vergleichst du geeignete Kanäle und behältst manuelle Prüfung und ein **Budget von 0 €**. Mit [Aktivierungs-Tracking](#aktivierung-messen) beantwortest du eine bessere Frage als „Welcher Post bekam mehr Likes?" **Welcher brachte Menschen, die das Feature genutzt haben?**

| Wo du stehst | Fang hier an | Ein nützliches Ergebnis |
| --- | --- | --- |
| Idee validieren | `getuser discover` | Die Worte, mit denen Menschen das Problem beschreiben. |
| Open-Source-Projekt launchen | `getuser threads` | Eine konkrete Frage, die du beantworten kannst, mit Entwurf zur Prüfung. |
| SaaS betreiben | `getuser insights` | Belege, welche Quellen zu Aktivierung führen, sobald die [Messung](#aktivierung-messen) steht. |
| Zeit auf Projekte aufteilen | `getuser portfolio` | Ein Vergleich, der zeigt, auf wie vielen Daten jede Empfehlung ruht. |

<details>
<summary><strong>Regeln validieren, synchronisieren und ändern</strong></summary>

Führe `getuser validate` lokal aus und prüfe `git diff -- getuser.yaml`. Die Validierung prüft die Datei, nicht die Kontoberechtigungen. Ein Git-Push allein synchronisiert nichts. Beim Festhalten einer ausgelieferten Version sendet `getuser release <version>` die Konfiguration ohne den `sdk`-Block, zusammen mit dem Git-Remote.

| Einstellung | Was sich ändert |
| --- | --- |
| `distribution.approval` | Prüfung ist Standard. `auto` kann geeignete kostenlose Aktionen ohne weitere Nachfrage veröffentlichen. |
| `distribution.budget.monthly` | Die Ausgabenobergrenze in EUR. Erhöhen füllt nicht deine Wallet. |
| `distribution.test` | `true` fordert einen Vergleich an. Tatsächliche Ziele hängen von Kanalfähigkeiten und Zugang ab. |
| `distribution.schedule.at` | Veröffentlichungszeit im ISO-8601-Format anfordern. Den Run mit `getuser live` prüfen. |
| `distribution.history` | Kontext zu früheren Posts geben. Eine URL autorisiert kein Konto. |
| `users.known` | Bestätigte Rollen und Probleme festhalten. Keine persönlichen Daten. |

Login-Tokens und Provider-Keys gehören nicht in Git. Nutze `getuser connect <provider>` für Kanalzugang. Der SDK-Token ist ein veröffentlichbarer Event-Schlüssel, kein Login.

</details>

## Das erste Gespräch

Du hast gerade eine **„Zwei-Wege-Kalendersynchronisation"** ausgeliefert. Du könntest den Abend mit einem Launch-Post verbringen. Oder du findest diese Frage:

> Meine Kunden buchen mich zur gleichen Zeit. Kann ich in beiden Kalendern Zeit blockieren, ohne dass ein Kunde sieht, für wen ich sonst arbeite?

Der Freelancer sucht nicht nach *Zwei-Wege-Sync*. Er will eine Kundenbeziehung schützen.

So sieht die CLI mit einem fiktiven Thread und Entwurf aus, zur Klarheit gekürzt:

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

Der Entwurf braucht nicht mal einen Link. Lies den Original-Thread, prüfe die Community-Regeln und vergewissere dich, dass der Rat für diese Kalender stimmt. Erwähnst du dein Tool, sag, dass du es gebaut hast.

Stell dir jetzt die Rückfrage vor: *„Versteckt es auch den Meeting-Link, wenn jemand verschiebt?"*

Das ist ein Regressionstest, eine Zeile für deine Doku und ein Grund, dich bei der Auslieferung bei dieser Person zu melden. Ist das Verhalten verifiziert, könnte es sogar den ersten Satz deiner Startseite ändern:

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**Ein Gespräch hat dir gerade einen Testfall, ein besseres Pitch und jemanden für den Follow-up gebracht.**

## Schnellstart

### 1. Prüfe, was Getuser verstanden hat

**Prüfe dein Git-Remote vor dem Setup.** Getuser sendet Projektnamen und URL an den Dienst. Der Sync kann auch das Git-Remote senden, selbst mit einer anderen `--url`. Um nur eine öffentliche Produktseite zu teilen, starte in einem Ordner ohne Git-Remote und nutze `getuser onboard --url https://example.com` mit deiner eigenen URL.

Führe `getuser` aus und logge dich im Browser ein. Getuser liest lokale Projektmetadaten, verknüpft den Ordner über `getuser.yaml` und zeigt sein Verständnis deines Produkts.

Bei der Profilfrage: **`y` bestätigt, `e` pausiert für Korrekturen, Enter bricht ab**. `getuser` erneut ausführen, um fortzufahren. Die Kanaleinrichtung kannst du vorerst überspringen.

```sh
getuser product       # Fähigkeiten, Grenzen und ungeprüfte Behauptungen
getuser discover      # Letzter Scan und aktuelle Signale
getuser inbox --unread
```

Bei unserem Kalendertool ist die Schlüsselfrage, ob es Meetingdetails kopiert oder die Zeit nur als belegt markiert. Prüfe das, bevor du einem Entwurf vertraust.

### 2. Gib ihm die Zeit, die du wirklich hast

```sh
getuser today --minutes 15
```

`today` wählt Aufgaben, die in deine Zeit passen, der Reihe nach, jede mit Begründung. Standard sind 30 Minuten. An einem ruhigen Tag ist das ein völlig gutes Ergebnis:

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

Terminal zumachen. Die Suche läuft zwischen den Sitzungen im Dienst weiter. Morgen öffnet `getuser` dein Briefing: bereite Aufgaben, Entwürfe, Ungelesenes und aktive Runs. `getuser tasks` zeigt das ganze Board, inklusive Arbeit, die auf eine Abhängigkeit wie einen verknüpften GitHub Pull Request wartet.

### 3. Entscheide, was eine Antwort verdient

```sh
getuser threads          # Unterhaltungsliste und Entwurfsvorschauen
getuser threads --json   # Volle ausstehende Aktionen, auch lange Entwürfe
getuser connections      # Welche Konten verbunden sind
```

Die Terminal-Vorschau zeigt bis zu 12 Zeilen pro Entwurf. Prüfe vor dem Freigeben Volltext, Ziel und Konto. Die [Kanal-Guides](channels/README.md) behandeln Berechtigungen und lokale Regeln für [Reddit](channels/reddit.md), [GitHub Discussions](channels/github-discussions.md), [DEV](channels/devto.md), [Bluesky](channels/bluesky.md) und mehr. Suche, Veröffentlichung und Reporting variieren je nach Anbieter.

| Deine Entscheidung | Befehl |
| --- | --- |
| Für später aufheben | `getuser inbox` zum Prüfen oder Schlummern |
| Entwurf verwerfen | `getuser threads --cancel <action-id>` |
| Eine echte Aktion freigeben | `getuser threads --approve <action-id>` |
| Prüfen, ob sie live ist | `getuser live --watch` |

Ersetze `<action-id>` durch die ID auf dem Entwurf. **Freigabe stellt die Ausführung in die Warteschlange. Zustellung ist ein eigenes Ergebnis.** Ctrl+C stoppt die Beobachtung, bricht die Aktion nicht ab.

## Aktivierung messen

Beim Kalendertool ist der erste Erfolg **ein synchronisierter Besetzt-Block ohne private Details**. Eine Reaktion auf einen Post sagt dir nicht, ob das passiert ist. Das [Getuser Web SDK](https://github.com/polymerix-labs/getuser-web#readme) lässt dich diesen Moment aufzeichnen.

```sh
getuser instrument       # Setup für dieses Projekt ausgeben und Events prüfen
getuser insights         # Gemessene Erkenntnisse von Hypothesen trennen
getuser insights --json  # Inklusive Attribution nach Quelle
```

| Frage | Wo nachsehen | Was mit der Antwort anfangen |
| --- | --- | --- |
| Hat jemand geantwortet? | `getuser report --run <run-id>` | Vom Anbieter gemeldete Reaktionen, Kommentare und Kosten neben dem Thread lesen. |
| Hat jemand das Feature genutzt? | `getuser instrument` → `getuser insights` | Prüfen, ob Events ankommen, bevor fehlende Aktivierungen interpretiert werden. |
| Was bremst die Adoption? | `getuser inbox` → `getuser insights` | Wiederkehrende Einwände suchen. Eine Frage ist ein Hinweis, kein Trend. |
| Welches Projekt verdient meine nächste Stunde? | `getuser portfolio` | Aktivierungen neben Sessions, Signalen und Datenqualität vergleichen. |

<details>
<summary><strong>Eine Web-App an das Ergebnis anschließen, das zählt</strong></summary>

Installiere das [Browser-SDK](https://www.npmjs.com/package/getuser-web) in deiner Web-App. `getuser instrument` ändert deinen Code nicht.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// Erst initialisieren, wenn die nötige Einwilligung vorliegt.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Deine App sendet das erst, wenn der Besetzt-Block bestätigt ist.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

Ein Event zu tracken und es als Aktivierung zu zählen sind zwei Schritte. Hier lautet die Aktivierungsdefinition des Projekts `{"kind":"action","name":"private_conflict_blocked"}` über `PUT /v1/projects/{project_id}/activation`.

Kundennamen, Meeting-Links und Event-Details gehören nicht in Analytics. URLs und Fehler ebenfalls prüfen. Kein Login-Token im Browser-Code.

Getaggte Links können Nutzung mit einer bestimmten Aktion verbinden. Eine hilfreiche Antwort ohne Link kann trotzdem Feedback erzeugen — zähle eine spätere Registrierung aber nicht ohne Beleg als ihr Ergebnis.

</details>

### Den Kreis schließen, wenn du lieferst

Angenommen, du hast das Verschieben getestet und ein Leck bei Meetingdetails behoben. Nach dem Deploy: Version festhalten und prüfen, was sich geändert hat:

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` zeichnet eine bestehende Version auf. Es deployed keinen Code. Geh zur ursprünglichen Frage zurück — mit getestetem Verhalten und Grenzen. **Das ist ein Launch-Publikum, dem du schon helfen kannst.**

## Befehle

`getuser help` für die Kurztour. **Die drei Ansichten, die oft verwechselt werden:**

| Befehl | Was du siehst |
| --- | --- |
| `getuser discover` | Was Menschen in den gescannten Quellen fragen. |
| `getuser inbox` | Was deine Aufmerksamkeit braucht: Antworten und Follow-ups. |
| `getuser threads` | Unterhaltungen und offene Entwürfe, einzeln freigebbar oder abbrechbar. |

<details>
<summary><strong>Vollständiger Index · 31 registrierte Befehle in getuser-cli 0.10.1</strong></summary>

`getuser` allein zum Einrichten, Fortsetzen oder für dein Briefing. Werte in Spitzklammern ersetzen. Der Index enthält auch Befehle, die in der Kurzhilfe fehlen.

| Ziel | Befehle |
| --- | --- |
| Einloggen oder lokale Session löschen | `getuser login` · `getuser logout` |
| Ordner einrichten oder verknüpfen | `getuser onboard` · `getuser init` |
| Projektdatei lokal prüfen | `getuser validate` |
| Produkt und Behauptungen prüfen | `getuser product` · `getuser evidence` |
| Bereits ausgelieferte Version festhalten | `getuser release <version>` |
| Fragen finden und sortieren | `getuser discover` · `getuser inbox` |
| Tagesarbeit wählen oder alles sehen | `getuser today` · `getuser tasks` |
| Anbieter autorisieren oder Zugang prüfen | `getuser connect <provider>` · `getuser connections` |
| Entwürfe prüfen und Zustellung bestätigen | `getuser threads` · `getuser live` |
| Ergebnisse und Kosten | `getuser report` · `getuser credits` |
| Messung und Nutzung | `getuser instrument` · `getuser users` · `getuser insights` |
| Projekte vergleichen | `getuser portfolio` |
| Fortschritt und öffentliche Links | `getuser progress` · `getuser share` |
| Digests verwalten | `getuser notifications` |
| Netzwerk-Mitgliedschaft prüfen | `getuser network` |
| Pausieren oder fortsetzen | `getuser pause` · `getuser resume` |
| Nur Sandbox · Routing-Fehler in 0.10.1 | `getuser placements` |
| Veraltet · nur ältere Projekte | `getuser plan` · `getuser launch` |

**Versionshinweis:** In npm `0.10.1` fallen einige positionale Unterbefehle auf die Listenansicht zurück, statt die Änderung auszuführen: Task-Erstellung und -Übergänge, einzelne Evidence-Operationen, Insight-Aktionen und Netzwerk-Änderungen. Der placements-Befehl routet Anfragen ebenfalls falsch. In dieser Version nicht darauf verlassen.

</details>

<details>
<summary><strong>Nachfrage finden und Belege prüfen</strong></summary>

| Befehl | Wofür |
| --- | --- |
| `getuser discover --live` | Signale live sehen. Ein ruhiger Scan beschreibt nur die geprüften Quellen. |
| `getuser inbox --channel reddit` | Auf die Unterhaltungen eines Kanals fokussieren. |
| `getuser evidence` | Die Evidence-Bibliothek des Projekts durchsehen. |
| `getuser users` | Nutzung und abgeleitete Profile prüfen. Sessions sind keine einzelnen Personen. |
| `getuser users --pin <id>` | Ein unabhängig bestätigtes Profil in `users.known` speichern. |
| `getuser insights` | Wer das Produkt braucht, warum manche nicht adoptieren, was zur Nutzung führte, was als Nächstes testen. |

</details>

<details>
<summary><strong>Gewohnheit aufbauen, Digest erhalten, Fortschritt teilen</strong></summary>

`getuser progress` zeigt einen Zehn-Wochen-Kalender und erklärt den 28-Tage-Distribution-Score. Ergebnisse werden separat ausgewiesen. Ein höherer Score sagt etwas über geleistete Arbeit, nicht über gewonnene Kunden.

```sh
getuser notifications                         # Einstellungen und letzten Digest
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # Digests deaktivieren
```

Zum Teilen aktiviere zuerst den öffentlichen Bereich des Projekts in der Konsole. `getuser share` gibt die Fortschrittsseite, die Social Card und README-Badge-Links aus. Sichtbarkeit ist konfigurierbar: `getuser share --on calendar --off score,outcomes` macht den Kalender öffentlich und hält Score und Ergebnisse verborgen.

</details>

<details>
<summary><strong>Kosten verstehen, bevor bezahlte Reichweite infrage kommt</strong></summary>

`getuser credits` zeigt verfügbare und reservierte Mittel. Wallet-Guthaben und EUR-Budget in der YAML sind getrennte Regler. Credits hinzufügen kann einen Checkout öffnen; es ist keine Saldoabfrage.

**Bezahlte Placements sind derzeit eine Sandbox**, kein Angebot echter Inventarplätze oder garantierter Reichweite. Ein echtes Placement erfordert einen Vertragspartner und die separate Freigabe eines Höchstbetrags. Eine Reservierung sperrt Mittel; ein Entwurf ist kein Zustellnachweis. Eine unsichere Order braucht Abgleich vor einem neuen Versuch.

</details>

<details>
<summary><strong>Opt-in-Empfehlungen zwischen Produkten erkunden</strong></summary>

`getuser network` zeigt Teilnahme, Empfehlungen und gemessene Zähler. Ein Host deklariert, wo eine Empfehlung erscheinen könnte, etwa ein Empty State. Beide Produkte müssen zustimmen, bevor sie live geht. Der Host muss zusätzlich das [Web-SDK](https://github.com/polymerix-labs/getuser-web) integrieren, um sie anzuzeigen.

Matches sind Vorschläge. Jede Seite kann eine Empfehlung ablehnen oder pausieren. Gesponserte Placements sind gekennzeichnet, und die Attribution nutzt opaque Referral-Keys statt Nutzeridentitäten zwischen Produkten auszutauschen.

</details>

<details>
<summary><strong>Die CLI in Skripten oder einem bestehenden Projekt nutzen</strong></summary>

```sh
getuser validate              # Lokale Prüfung; ungültige Konfiguration endet mit 2
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

Auf unterstützten Befehlen schreibt `--json` Daten nach stdout. Es ist **kein** Dry Run. Für `getuser validate --json` das zurückgegebene `errors`-Array prüfen. `NO_COLOR=1` für einfache Logs.

`getuser pause --run <run-id>` zielt auf einen Run; `getuser resume` setzt das Projekt fort. Pausieren zieht keine veröffentlichten Posts zurück und dreht keine Abbuchungen um.

</details>

## Hilfe

| Was du siehst | Was versuchen |
| --- | --- |
| `threads` fehlt oder die Hilfe beginnt mit `plan` | `npm ls -g getuser-cli --depth=0` prüfen, dann `npm install -g getuser-cli@latest`. Das Paket `0.10.1` meldet mit `--version` eine ältere Nummer. |
| `getuser` bietet nur `serve` und `migrate` | Deine Shell hat den Python-Server gefunden. `npx getuser-cli@latest --help` ausführen oder die Python-Umgebung deaktivieren. |
| Kein Git-Remote | `getuser onboard --url https://example.com` mit der öffentlichen Projekt-URL. |
| Noch keine Unterhaltungen | `getuser product` prüfen, dann `getuser discover` für den letzten Scan. Quellenzugang mit `getuser connections` prüfen. |
| `Could not reach Getuser` | Hilfe und Validierung laufen lokal. Login, Suche und Reporting brauchen den Dienst. `GETUSER_API` ist standardmäßig `https://api.getuser.io`; nutze nur einen Endpoint, dem du deinen Token anvertraust. |

## Probier es an dem Feature aus, das du gerade ausgeliefert hast

Wähl eine Frage, die dein Feature beantwortet. Führ `getuser` im Projekt aus, dann `getuser discover`. Wenn die Worte der Menschen besser sind als die in deinem README, fang dort an.

[CLI holen](https://www.npmjs.com/package/getuser-cli) · [Kanal-Guides](channels/README.md) · [Web-SDK](https://github.com/polymerix-labs/getuser-web#readme) · [Mitmachen](../CONTRIBUTING.md) · [Issue melden](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
