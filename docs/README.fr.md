<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <b>🇫🇷 Français</b> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center"><img src="getuser.svg" width="580" alt="getuser — Distribution as Code"></p>

<p align="center">
  <a href="../LICENSE"><img alt="MIT" src="https://img.shields.io/badge/License-MIT-167e68"></a>
  <a href="../README.md#commands"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/dreynxt/getuser-web"><img alt="Web SDK" src="https://img.shields.io/badge/Getuser-Web_SDK-126f82"></a>
  <a href="https://github.com/dreynxt/getuser-cli/issues"><img alt="GitHub Issues" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
</p>

# Tu le développes. Tu le fais tourner. Tu le distribues.

**Trouve tes premiers utilisateurs sans quitter ton terminal.**

**Et si la pull request qui livre une fonctionnalité disait aussi comment la faire connaître ?** Avec `getuser.yaml`, tu peux demander de comparer plusieurs canaux sans dépenser un euro et garder la main sur chaque lancement.

```yaml
# getuser.yaml
project: prj_example
distribution:
  test: true             # Comparer les canaux éligibles
  budget:
    monthly: 0           # Canaux gratuits uniquement
  approval: required     # Je valide chaque plan
```

C’est la [Distribution as Code](../README.md#distribution-as-code). Tu définis les règles dans Git. Getuser cherche où intervenir et quand une réponse serait plus utile qu’une annonce.

```sh
npm install -g getuser-cli
```

L’IA t’a permis de construire un produit en un week-end. Le lundi matin, te voilà censé maîtriser un deuxième métier. `getuser` part de ton dépôt, cherche qui rencontre déjà le problème et te propose où intervenir, quand et comment.

## « Nos sauvegardes passent au vert. Combien de temps pour tout restaurer ? »

Imagine que tu viennes de créer un outil de vérification des sauvegardes. La personne qui pose cette question ignore que ton outil existe. Toi, tu ignores qu’elle a besoin d’aide. La première chose utile à lui proposer ? Chronométrer une restauration isolée, du début du téléchargement à la première lecture réussie. Pas besoin d’un lien.

**Continuous Distribution** — Si elle te demande ensuite « Je dois vous donner accès à ma base ? », tu viens peut-être de trouver la prochaine fonctionnalité : un mode hors ligne. La conversation change à la fois ta façon de présenter le produit et ce que tu construis.

## Installation

Node.js 20+ et npm. L’aide et la validation fonctionnent en local. L’agent nécessite une API Getuser accessible.

> Exemples de terminal · API simulée

### 1. `getuser init`

Place-toi dans ton projet. `getuser` indique la prochaine étape. `init` détecte le dépôt, te connecte via le navigateur et crée `getuser.yaml`. Sans dépôt distant, utilise `getuser init --url https://example.org` avec l’adresse publique du projet.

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

### 2. [Réseaux de distribution](channels/README.md) · `getuser plan`

`demo` représente un réseau fictif. Choisis un réseau dans le guide et utilise sa commande de connexion.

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

Garde les identifiants générés. Avec `monthly: 0`, seuls les canaux gratuits sont éligibles. `required` garde la validation manuelle. `test: true` permet de comparer plusieurs canaux. Ajoute `schedule.at` sous `distribution` pour demander un horaire ISO 8601. Vérifie les changements avant le prochain plan.

```console
$ getuser validate
  ✓ getuser.yaml is valid — I'll follow it as written.
```

### 4. `getuser launch`

Vérifie le texte, le canal et le coût. Dans un terminal interactif, Entrée refuse, `y` confirme. Avec `--yes` ou une entrée non interactive, la commande saute cette question.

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

`report` montre les réactions du canal. Le SDK web permet de distinguer un clic d’une restauration réussie. Consulte les profils et les observations, puis enregistre la prochaine version et demande un nouveau plan.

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

[Toutes les commandes (EN)](../README.md#commands) · [YAML (EN)](../README.md#distribution-as-code) · [getuser-web](https://github.com/dreynxt/getuser-web/blob/main/docs/README.fr.md) · [MIT](../LICENSE)
