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

<h1 align="center">Pendant que tu construis, Getuser trouve tes utilisateurs.</h1>

<p align="center">
  <strong>Continuous Distribution for Builders.</strong><br>
  La commande qui manquait après le déploiement.
</p>

<p align="center">
  Tu as livré. Quelque part, quelqu'un veut exactement ce que tu as construit.<br>
  Getuser le trouve, vérifie que ton produit résout vraiment son problème,<br>
  t'aide à apporter la preuve — et te dit si ça a vraiment servi.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="version npm" src="https://img.shields.io/npm/v/getuser-cli?style=flat-square&color=1c3cf5&label=npm&logo=npm&logoColor=white"></a>
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="téléchargements npm" src="https://img.shields.io/npm/dm/getuser-cli?style=flat-square&color=1c3cf5&label=downloads"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/polymerix-labs/getuser-cli/ci.yml?branch=main&style=flat-square&label=CI&color=0b0f18"></a>
  <a href="#ta-ci-est-verte-et-ta-distribution"><img alt="Continuous Distribution avec Getuser" src="https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18"></a>
  <a href="#installation"><img alt="Node.js 20+" src="https://img.shields.io/badge/node-%E2%89%A520-0b0f18?style=flat-square&logo=nodedotjs&logoColor=white"></a>
  <a href="LICENSE"><img alt="licence MIT" src="https://img.shields.io/badge/license-MIT-0b0f18?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://www.producthunt.com/products/getuser"><img alt="Getuser sur Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Getuser-da552f?style=for-the-badge&logo=producthunt&logoColor=white"></a>
  <a href="https://www.youtube.com/@getuser"><img alt="Getuser sur YouTube" src="https://img.shields.io/badge/YouTube-@getuser-ff0000?style=for-the-badge&logo=youtube&logoColor=white"></a>
  <a href="https://getuser.io"><img alt="getuser.io" src="https://img.shields.io/badge/getuser.io-Website-1c3cf5?style=for-the-badge&labelColor=0b0f18"></a>
</p>

<p align="center">
  <a href="https://getuser.io"><strong>Site</strong></a> ·
  <a href="https://getuser.io/manifesto"><strong>Manifeste</strong></a> ·
  <a href="#installation"><strong>Installation</strong></a> ·
  <a href="#les-commandes"><strong>Commandes</strong></a> ·
  <a href="#la-distribution-comme-code"><strong>getuser.yaml</strong></a> ·
  <a href="https://www.youtube.com/@getuser"><strong>Regarder</strong></a>
</p>

<p align="center">
  <sub>
    <a href="../README.md">English</a> ·
    <strong><a href="README.fr.md">Français</a></strong> ·
    <a href="README.es.md">Español</a> ·
    <a href="README.de.md">Deutsch</a> ·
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
$ getuser             ← l'étape qui manquait
```

<br>

## Installation

```sh
npm install -g getuser-cli && getuser
```

**Node.js 20+.** Lance-le dans le dossier de ton projet. Pas de budget pub, rien à rédiger à l'avance, rien n'est envoyé sans toi.

C'est toute la configuration. Une connexion avec GitHub, confirme le produit à suivre, et la même commande devient ton point de retour quotidien.

### Ta CI est verte. Et ta distribution ?

Tu intègres en continu. Tu déploies en continu. **Désormais, tu distribues en continu.**

[![Continuous Distribution avec Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)

Montre que ton travail va au-delà du déploiement. Mets ce badge à côté de la CI dans ton README :

```md
[![Continuous Distribution with Getuser](https://img.shields.io/badge/continuous_distribution-getuser-1c3cf5?style=flat-square&labelColor=0b0f18)](https://getuser.io)
```

<br>

---

## La création de logiciels accélère. L'attention humaine, non.

L'IA permet à n'importe qui de transformer une idée en logiciel fonctionnel en un après-midi. Développeurs, fondateurs, indie hackers, designers, étudiants avec une idée — le monde produit plus de logiciels que jamais.

Trouver les gens qui en veulent toujours demande un autre métier.

De superbes produits disparaissent — **non pas parce qu'ils ne marchent pas, mais parce que les bonnes personnes n'en entendent jamais parler.** Construire prend un après-midi. Être trouvé reste un jour de lancement, un post chanceux ou une audience que tu n'as pas.

La distribution est devenue l'un des plus grands goulots d'étranglement du logiciel. **Getuser existe pour l'éliminer.**

<br>

## Deux personnes, le même problème. Elles ne se rencontrent jamais.

> **Dimanche, 23h47.** Maya publie **Pinefind**, un CLI de recherche de code local.
> Lundi, elle fixe la page npm de son projet. `212 téléchargements · 0 conversations`. Elle ne sait pas si quelqu'un en avait besoin.
>
> **La même semaine.** Une équipe ouvre le fil GitHub `#128` : *"On a besoin d'une recherche de code qui ne quitte jamais notre réseau."*
> 14 commentaires. Aucune réponse. Ils n'ont jamais entendu parler de Pinefind.

L'une a construit la solution. L'autre la cherche — avec des mots que la première ne chercherait jamais.

Maya appelle Pinefind un *moteur d'indexation sémantique*. L'équipe ne dit jamais « indexation ». Elle dit *leur code ne peut pas quitter le bureau*. Les outils à mots-clés cherchent « Pinefind » ou « indexation sémantique » et ne trouvent rien. **Getuser comprend ce dont la personne a besoin, et vérifie que ton produit le fait vraiment :**

| Leurs mots | Ton produit |
| --- | --- |
| *"Notre code source ne peut pas quitter le bureau."* | Indexation et inférence 100 % locales |
| *"Je ne sais pas comment la fonction s'appelle."* | Recherche par ce que fait le code, pas par son nom |
| *"On a 40 dépôts."* | Une seule requête sur tous les dépôts |

**Vous auriez dû vous rencontrer. Maintenant, c'est fait.** Getuser trouve la personne, explique pourquoi elle correspond, rédige une première réponse honnête — et n'envoie rien sans toi.

<br>

## Le déploiement est devenu de l'infrastructure. La distribution vient ensuite.

Tu peux construire, livrer dans le monde entier, encaisser des paiements et surveiller la production sans quitter ton workflow. Puis trouver des utilisateurs devient un deuxième métier, fait ailleurs, par une autre sorte de personne.

Chaque étape de la livraison du logiciel a eu son infrastructure. Sauf une.

```text
✓ Source control          git push
✓ Continuous integration  ci: test & build
✓ Deployment              vercel deploy
✓ Authentication          auth: sessions
✓ Payments                checkout: live
✓ Observability           logs · traces · alerts
▸ Distribution            getuser
```

Nous pensons que la distribution devrait être une **propriété native du logiciel** — programmable, continue, mesurable, versionnable, et partie intégrante du cycle de vie du développement. Aussi naturelle qu'un `package.json`, un `Dockerfile` ou un fichier CI.

**Tu construis. Tu fais tourner. Tu distribues.**

<br>

---

## Pas un lancement. Une boucle qui tourne à chaque release.

Un lancement est une journée unique. Getuser est une boucle. Chaque release peut débloquer une audience. Chaque objection peut devenir une opportunité future. Chaque apprentissage façonne ce que tu construis ensuite.

```text
  Build ─▶ Release ─▶ Understand ─▶ Discover ─▶ Match ─▶ Demonstrate ─▶ Distribute ─▶ Learn ─▶ Build better
   you       you        getuser       getuser    getuser     getuser          you        getuser       you
```

| Étape | Qui | Ce qui se passe |
| --- | --- | --- |
| **Understand** | Getuser | Lit ton code, ton README et tes notes de version. Construit un profil vivant de ce que le produit fait vraiment — et de ce qu'il ne fait pas encore. |
| **Discover** | Getuser | Écoute les conversations publiques sur GitHub, Reddit, Hacker News, Stack Overflow, Discord, X et plus. Trouve les gens qui décrivent le problème — même quand ils ne nomment jamais ton produit. |
| **Match** | Getuser | Compare le besoin aux capacités réelles. Le dit quand ce n'est pas une correspondance — et garde l'objection. |
| **Demonstrate** | Getuser | Propose la preuve qui tranche le doute précis : un benchmark, un exemple minimal, une vérification réseau. |
| **Distribute** | **Toi** | Tu relis, modifies, approuves ou refuses. Rien n'est envoyé sans ta décision. |
| **Learn** | Getuser | Suit quelles conversations ont mené à un usage réel, quelles sources convertissent et lesquelles produisent du bruit. Le réinjecte dans ta prochaine release. |

### Le « pas encore » d'hier devient la réponse d'aujourd'hui

> **Lundi.** Getuser trouve GitHub `#128` : *"Je peux l'utiliser avec Ollama ? Notre code source ne peut pas quitter le bureau."*
> **Verdict :** correspondance partielle — **bloquée** par l'inférence distante en v1.7. **Conservée, pas envoyée.** L'objection est enregistrée.
>
> **Deux semaines plus tard.** Maya publie `feat: local inference with Ollama` en v1.8.
>
> **Getuser se reconnecte.** L'ancienne objection est résolue par la nouvelle release. La correspondance est désormais **forte**. Une réponse est rédigée avec la preuve. Maya l'approuve.

Une ligne de changelog retrouve la personne pour qui elle a été écrite. C'est la Continuous Distribution.

<br>

## Sept façons de répondre. Une seule est un pitch.

Un générateur de messages écrit toujours un message. **Getuser décide d'abord — et ne rien dire est un résultat normal.**

| Décision | Ce que fait Getuser |
| --- | --- |
| **Aider** | Donne une commande de diagnostic sans mentionner ton produit. |
| **Demander** | Clarifie le besoin — « hors ligne » veut-il dire pas d'internet, ou pas de données qui sortent ? |
| **Montrer** | Partage un petit exemple reproductible qui tranche la question. |
| **Recommander** | Suggère le produit — **uniquement** quand une capacité disponible répond au besoin. *Le seul pitch.* |
| **Revenir plus tard** | Garde une objection liée à une limite qui pourrait disparaître dans une release future. |
| **Apprendre** | Retient quelque chose d'utile sans intervenir dans le fil. |
| **Ignorer** | Écarte une correspondance de surface ou une intervention déplacée. |

## La bonne preuve dépend du doute.

Suggérer un test, l'exécuter et connaître son résultat sont trois choses différentes. Getuser les tient séparées.

| Le doute | La preuve |
| --- | --- |
| *"Est-ce plus rapide ?"* | Un benchmark, avec méthode et conditions. |
| *"Ça marche dans mon setup ?"* | Un exemple minimal dans cet environnement. |
| *"Mes données sortent-elles ?"* | Une vérification du comportement réseau réel. |
| *"Combien de travail ça fait gagner ?"* | Un avant / après sur une tâche réelle. |

<br>

---

## Les commandes

| Commande | Ce qu'elle fait |
| --- | --- |
| `getuser` | Ce qui s'est passé pendant que tu construisais, et ce qui compte aujourd'hui. |
| **Explorer** | |
| `getuser discover` | Trouve les gens qui ont besoin de ton produit — des gens qui décrivent des problèmes qu'il résout. |
| `getuser inbox` | Relis les conversations et agis. Lire ne publie rien. |
| `getuser product` | Vois ce que Getuser sait de ton produit, et d'où vient chaque affirmation. |
| `getuser learn` | Vois ce que le marché t'apprend — observations, hypothèses et prochain test, tenus séparés. |
| `getuser progress` | Vois ta progression en distribution — du travail significatif dans le temps, pas le volume de messages. |
| **Configuration** | |
| `getuser sdk` | Optionnel : mesure l'usage réel du produit — ce qui se passe après le clic. |
| `getuser validate` | Vérifie `getuser.yaml` en local — règles de distribution relues dans une pull request. |
| **Préférences** | |
| `getuser notifications` | Configure ton digest quotidien ou hebdomadaire. |
| `getuser share` | Partage ta progression sur une page publique — révocable à tout moment. |
| `getuser logout` | Déconnexion. |

`getuser --help` et `getuser <commande> --help` fonctionnent entièrement hors ligne : demander de l'aide ne déclenche jamais d'authentification, n'ouvre jamais de navigateur et ne lit pas l'état du projet.

<details>
<summary><strong><code>getuser discover</code></strong> — la demande, qualifiée par rapport à ton produit</summary>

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

Le mode live reprend exactement là où il s'était arrêté — pas de trous, pas de doublons, même après une reconnexion. Fermer le terminal, `q` ou `Ctrl+C` n'arrête jamais un scan en cours côté serveur.

</details>

<details>
<summary><strong><code>getuser inbox</code></strong> — l'espace de décision</summary>

<br>

L'inbox est l'endroit où les décisions de distribution se prennent : les conversations qui ont besoin de toi, les réponses rédigées pour ta relecture, les suivis des fils devenus silencieux.

Parcours les éléments, ouvre-en un, **approuve** le brouillon, **modifie**-le d'abord ou **annule**-le. Modifier invalide l'approbation précédente — ce qui part est ce que tu as vu en dernier. Chaque mutation demande une confirmation. Un simple `getuser inbox` n'écrit jamais rien.

```sh
getuser inbox          # interactive review
getuser inbox --json   # inspect drafts and conversations from a script
```

> Les décisions scriptées d'un seul élément (`review`, `approve`, `edit`, `cancel`) sont **indisponibles dans cette version** tant qu'une approbation ne peut pas être liée à la révision exacte que tu as relue. Utilise l'inbox interactive.

</details>

<details>
<summary><strong><code>getuser product</code></strong> — un profil vivant et corrigeable</summary>

<br>

Vois les affirmations que Getuser utilise pour faire correspondre la demande, les preuves derrière chaque affirmation, les limites qu'il a apprises — et quelles conversations sont actuellement bloquées par quelle limite.

```sh
getuser product
getuser product --changes
getuser product correct <capability> --status <status> --reason "<why>"
```

Une correction affiche d'abord l'aperçu du diff et est envoyée contre la révision que tu as réellement vue. Un conflit de version signifie une relecture, jamais un écrasement silencieux.

</details>

<details>
<summary><strong><code>getuser learn</code></strong> — ce que le marché enseigne</summary>

<br>

Quelles réponses sont devenues des conversations, quelles conversations sont devenues de l'activation, quelles sources produisent une demande qui convertit — et lesquelles produisent du bruit. Observations, hypothèses et prochain test sont tenus séparés.

```sh
getuser learn
getuser learn act <learning>
getuser learn reject <learning> --reason "<why>"
```

</details>

<details>
<summary><strong><code>getuser progress</code> &amp; <code>getuser share</code></strong> — le score qui bouge</summary>

<br>

`getuser progress` montre ton score de distribution, son delta par rapport à la fenêtre précédente et la tendance. `getuser share` le publie sur une page publique — révocable à tout moment, sans cache pour que la révocation soit réelle.

```sh
getuser share --on calendar,score
getuser share --off outcomes
```

</details>

<details>
<summary><strong><code>getuser notifications</code></strong> — le digest</summary>

<br>

```sh
getuser notifications --daily --hour 9 --tz Europe/London
getuser notifications --weekly
getuser notifications --off
```

</details>

<br>

## La distribution comme code

Tes règles de distribution vivent dans le dépôt, dans `getuser.yaml`. Ton équipe les discute dans une pull request, comme le reste du logiciel.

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

`getuser validate` s'exécute entièrement hors ligne, applique les mêmes règles que le service et sort en code non nul en cas d'erreur — il se glisse donc directement dans la CI. Il repère aussi les fichiers bien typés mais sans signification : `approval: auto` avec un budget nul est rejeté, car il se contredit lui-même.

La configuration se synchronise explicitement. Un pull sur une deuxième machine n'écrase jamais silencieusement les modifications locales — les conflits remontent, ils ne se résolvent pas tout seuls.

<br>

## Où il écoute. Où il peut répondre.

Getuser écoute les conversations publiques là où les builders et les utilisateurs parlent vraiment — **GitHub, Reddit, Hacker News, Stack Overflow, Discord, X** et plus.

Les réponses vont là où elles appartiennent : une réponse dans une conversation, un walkthrough dans une publication, un avertissement de migration là où les utilisateurs existants lisent déjà les mises à jour. Les adaptateurs couvrent les communautés de développeurs (GitHub Discussions, DEV, Hashnode, Lemmy, Reddit), les réseaux sociaux et fédérés, la messagerie et les espaces d'équipe, les forums et les blogs.

**Lire les guides par canal → [`docs/channels`](docs/channels/README.md)**

Les politiques des fournisseurs, les modérateurs locaux et les permissions de compte priment toujours. Un guide décrit un adaptateur — pas une promesse que chaque fournisseur est activé ou que chaque compte peut publier.

<br>

## Conçu pour les machines, aussi

Rien de décoratif n'atteint jamais `stdout`. L'histoire humaine vit sur `stderr` ; `stdout` est pour tes scripts.

- `--json` sur chaque commande qui produit des données — exactement un document JSON.
- `--live --json` diffuse du NDJSON typé : `snapshot`, `stream_cursor`, `event`, `resync`, `revoked`, `error`.
- Des codes de sortie honnêtes : `0` succès · `2` entrée invalide ou erreurs de validation · non nul signifie toujours échec.
- Les combinaisons de flags invalides sont rejetées **avant tout accès réseau**.
- Lire ne mute jamais. Écrire demande toujours confirmation.
- `GETUSER_API` cible un autre serveur.

Chaque vue distingue trois états : **pas encore de données**, **données en cours de récupération** et **service injoignable**. Une inbox vide n'est pas une inbox cassée. Jamais un spinner infini, jamais un chiffre fabriqué.

**Contrat complet → [`docs/exit-codes.md`](docs/exit-codes.md)**

<br>

---

### Où nous allons

La distribution intégrée aux endroits où le logiciel se crée — environnements de développement, dépôts, plateformes de création et agents IA — aussi naturelle que le déploiement aujourd'hui.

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

*C'est une direction, pas une fonctionnalité.*

<br>

---

## Dix principes pour la Continuous Distribution

1. **Le logiciel devrait atteindre les gens qui en veulent.** Pas les gens les plus faciles à atteindre. Les gens dont la journée s'améliore.
2. **La distribution devrait être continue, pas un événement de lancement.** Chaque release est une nouvelle chance d'être trouvé — ou retrouvé.
3. **Comprendre les vrais utilisateurs devrait guider le développement produit.** Ce que les gens demandent, et ce qui les arrête, est une donnée produit.
4. **La pertinence compte plus que la portée.** Une bonne conversation vaut mille impressions.
5. **La démonstration est plus puissante que la promotion.** Montre quelque chose de vérifiable. Laisse les gens contrôler l'affirmation.
6. **Les résultats significatifs comptent plus que les métriques de vanité.** Quelqu'un l'a-t-il vraiment utilisé ? Tout le reste est du bruit.
7. **Les builders devraient rester maîtres.** Rien n'est envoyé, publié ou acheté sans ta décision.
8. **Chaque release est une opportunité d'apprendre et de se reconnecter.** Le « pas encore » d'hier peut devenir la réponse d'aujourd'hui.
9. **Le développement produit et la distribution devraient évoluer ensemble.** Une boucle de feedback, pas deux départements.
10. **La distribution devrait être native à la création de logiciel.** Aussi naturelle qu'un `package.json`, un `Dockerfile` ou un fichier CI.

Avant chaque correspondance, chaque brouillon et chaque recommandation, Getuser pose une question : ***à qui la vie s'améliore-t-elle si ça marche ?*** Parfois, la réponse honnête est « pas encore » — et alors nous attendons la release qui la change.

**Lire le manifeste → [getuser.io/manifesto](https://getuser.io/manifesto)**

<br>

## Pourquoi Getuser existe

> *"La distribution devrait être une propriété du logiciel, pas un privilège de ceux qui ont déjà une audience."*

Le travail ne s'arrête pas quand le logiciel tourne en production. La vraie question est de savoir s'il atteint les gens qui en veulent — et améliore quelque chose pour eux.

> *"Nous entrons dans un monde où n'importe qui peut construire du logiciel. Je veux m'assurer que n'importe qui peut trouver des utilisateurs, aussi."*
>
> — **Daryl Eyinga**, Fondateur de Getuser · Senior DevOps Engineer

<br>

---

## FAQ

<details>
<summary><strong>C'est un bot de spam ?</strong></summary>

<br>

Non. Getuser décide avant d'écrire, et ne rien dire est un résultat normal. Pas de prospection de masse, rien n'est envoyé sans ton approbation, l'approbation est `required` par défaut dans `getuser.yaml`, et les règles des communautés et les politiques des fournisseurs priment toujours.

</details>

<details>
<summary><strong>Ai-je besoin d'une audience, d'un budget pub ou d'un background marketing ?</strong></summary>

<br>

Non. C'est tout l'intérêt. Getuser part de ce que tu as déjà — ton code, ton README, tes notes de version — et trouve les gens qui décrivent déjà le problème que tu as résolu.

</details>

<details>
<summary><strong>Dois-je installer un SDK ?</strong></summary>

<br>

Non. Le SDK est optionnel. Sans lui, Getuser comprend toujours ton produit, trouve la demande et rédige des réponses. Avec lui (`getuser sdk`), la boucle se referme sur des preuves : cette réponse a mené à cet utilisateur qui a fait cette chose.

</details>

<details>
<summary><strong>Que se passe-t-il quand je ferme mon terminal ?</strong></summary>

<br>

Le travail continue côté serveur, dans les limites et le budget que tu as fixés. La prochaine fois que tu lances `getuser`, le brief te montre ce qui s'est passé pendant que tu construisais.

</details>

<details>
<summary><strong>Je paie pour chaque personne trouvée ?</strong></summary>

<br>

Non. Il n'y a pas de facturation par contact et aucune promesse d'utilisateurs, de conversions ou de revenus. Une recherche peut ne rien trouver, ou conclure que ton produit ne convient pas encore — c'est quand même du travail, et un résultat honnête.

</details>

<details>
<summary><strong>Puis-je contrôler l'usage en arrière-plan ?</strong></summary>

<br>

Oui : un plafond de travail quotidien en crédits, un suivi de la consommation par projet, un interrupteur de pause et des alertes. Le rechargement automatique est une permission séparée que tu accordes explicitement, avec un plafond de dépense mensuel.

</details>

<br>

## Communauté &amp; support

- **Regarde-le en action** — [YouTube · @getuser](https://www.youtube.com/@getuser)
- **Soutiens le lancement** — [Product Hunt](https://www.producthunt.com/products/getuser)
- **Bugs et demandes de fonctionnalités** — [GitHub Issues](https://github.com/polymerix-labs/getuser-cli/issues)
- **La visite guidée courte, hors ligne** — `getuser --help`
- **Un doute sur ta configuration** — `getuser validate`
- **Contribuer** — [CONTRIBUTING.md](CONTRIBUTING.md) · **Releases** — [CHANGELOG.md](CHANGELOG.md)
- **Assets de marque** — [getuser.io/brand](https://getuser.io/brand)

Si Getuser a aidé une de tes releases à trouver la personne pour qui elle a été écrite, **[mets une étoile au dépôt](https://github.com/polymerix-labs/getuser-cli)** — c'est comme ça que les autres builders le trouvent aussi.

<br>

## Licence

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
  <strong>Tu construis. Tu fais tourner. Tu distribues.</strong><br>
  <sub>Chaque grand produit mérite une chance de trouver ses utilisateurs.</sub>
</p>

<p align="center">
  <code>npm install -g getuser-cli && getuser</code>
</p>
