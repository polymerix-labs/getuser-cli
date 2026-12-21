<p align="center">
  <a href="../README.md">🇬🇧 English</a> · <b>🇫🇷 Français</b> · <a href="README.es.md">🇪🇸 Español</a> · <a href="README.pt.md">🇧🇷 Português</a> · <a href="README.de.md">🇩🇪 Deutsch</a><br>
  <a href="README.ja.md">🇯🇵 日本語</a> · <a href="README.zh.md">🇨🇳 简体中文</a> · <a href="README.ko.md">🇰🇷 한국어</a> · <a href="README.hi.md">🇮🇳 हिन्दी</a> · <a href="README.ar.md">🇸🇦 العربية</a>
</p>

<p align="center">
  <a href="https://getuser.io/"><img src="getuser.svg" width="460" alt="Getuser — Distribution as Code"></a>
</p>

<h1 align="center">Trouve les personnes qui demandent déjà ce que tu as construit.</h1>

<p align="center">
  <strong>La distribution pour les développeurs, depuis le terminal.</strong><br>
  Getuser trouve les questions pertinentes, rédige des réponses à valider et montre quelles conversations mènent à un usage du produit.
</p>

<p align="center">
  <strong><a href="https://getuser.io/">Site</a> · <a href="#démarrage-rapide">Documentation</a> · <a href="#distribution-as-code">getuser.yaml</a> · <a href="#la-première-conversation">Démo</a> · <a href="channels/README.md">Canaux</a> · <a href="#commandes">Commandes</a> · <a href="#mesurer-lactivation">Mesure</a></strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/getuser-cli"><img alt="Dernière version npm" src="https://img.shields.io/npm/v/getuser-cli?color=14765c&amp;logo=npm"></a>
  <a href="#démarrage-rapide"><img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-317243?logo=nodedotjs&amp;logoColor=white"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml"><img alt="Statut CI" src="https://github.com/polymerix-labs/getuser-cli/actions/workflows/ci.yml/badge.svg"></a>
  <a href="../LICENSE"><img alt="Licence MIT" src="https://img.shields.io/badge/license-MIT-14765c"></a>
  <a href="https://github.com/polymerix-labs/getuser-cli/issues"><img alt="Issues GitHub" src="https://img.shields.io/badge/GitHub-Issues-25292e?logo=github"></a>
  <a href="https://github.com/polymerix-labs/getuser-web#readme"><img alt="SDK web pour mesurer l'activation" src="https://img.shields.io/badge/Web_SDK-Mesurer_lactivation-126f82"></a>
</p>

<p align="center">
  <a href="https://www.youtube.com/results?search_query=%22getuser-cli%22"><img alt="Chercher getuser-cli sur YouTube" src="https://img.shields.io/badge/YouTube-Search-c51b1b?logo=youtube&amp;logoColor=white"></a>
  <a href="https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fpolymerix-labs%2Fgetuser-cli&amp;title=Getuser%20%E2%80%94%20Distribution%20as%20Code"><img alt="Partager Getuser sur Reddit" src="https://img.shields.io/badge/Reddit-Share-d83b01?logo=reddit&amp;logoColor=white"></a>
  <a href="https://www.producthunt.com/search?q=getuser"><img alt="Chercher Getuser sur Product Hunt" src="https://img.shields.io/badge/Product_Hunt-Search-da552f?logo=producthunt&amp;logoColor=white"></a>
</p>

```sh
npm install -g getuser-cli@latest
getuser
```

**Node.js 20+** · Lance-le dans ton projet. [Dépôt privé ? Lis d'abord ceci.](#démarrage-rapide)

Une connexion suffit pour explorer la demande. Pas besoin de compte de publication, de SDK de suivi ni de budget pub pour commencer.

## Distribution as Code

**Livre une fonctionnalité et l'expérience pour trouver ses premiers utilisateurs dans la même pull request.**

Getuser crée `getuser.yaml` dans ton projet. Garde ton ID généré et tes paramètres SDK. Relis les règles comme du code :

```yaml
# getuser.yaml
project: prj_example
distribution:
  approval: required  # Relecture d'abord
  budget:
    monthly: 0        # EUR 0
  test: true          # Comparer les canaux
```

Avec `test: true`, tu peux comparer les canaux éligibles tout en gardant la relecture manuelle et un **budget de 0 €**. Avec le [suivi d'activation](#mesurer-lactivation), tu peux répondre à une meilleure question que « Quel post a eu le plus de likes ? » **Lequel a amené des gens qui ont utilisé la fonctionnalité ?**

| Où tu en es | Commence par | Un résultat utile |
| --- | --- | --- |
| Tu valides une idée | `getuser discover` | Les mots que les gens utilisent pour décrire le problème. |
| Tu lances un projet open source | `getuser inbox` | Une question précise à laquelle répondre, avec un brouillon à relire. |
| Tu fais tourner un SaaS | `getuser learn` | Des preuves sur les sources qui mènent à l'activation, une fois la [mesure](#mesurer-lactivation) en place. |

<details>
<summary><strong>Valider, synchroniser et modifier tes règles</strong></summary>

Vérifie le fichier avec `getuser validate` et relis `git diff -- getuser.yaml`.

| Réglage | Ce qui change |
| --- | --- |
| `distribution.approval` | La relecture est le défaut. `auto` peut publier les actions gratuites éligibles sans confirmation. |
| `distribution.budget.monthly` | Le plafond de dépense en EUR. L'augmenter ne crédite pas ton portefeuille. |
| `distribution.test` | `true` demande une comparaison. Les destinations réelles dépendent des capacités des canaux et de l'accès. |
| `distribution.history` | Donne du contexte sur tes posts passés. Une URL n'autorise pas un compte. |
| `users.known` | Enregistre des rôles et problèmes confirmés. Pas de données personnelles. |

Garde les clés privées hors de Git. Gère les connexions dans la console.

</details>

## La première conversation

Tu viens de livrer une **« synchronisation de calendriers bidirectionnelle »**. Tu pourrais passer ta soirée à écrire un post de lancement. Ou trouver cette question :

> Mes clients me réservent aux mêmes créneaux. Comment bloquer le temps sur les deux calendriers sans qu'aucun ne voie pour qui je travaille d'autre ?

Le freelance ne cherche pas la *synchronisation bidirectionnelle*. Il veut protéger une relation client.

`getuser inbox`

> Try sharing availability only. Create an event called “Private test” and check the second calendar as a guest. Can you see the title or the meeting link, or just “Busy”?

Le brouillon n'a même pas besoin de lien. Lis le fil original, vérifie les règles de la communauté et assure-toi que le conseil vaut pour ces calendriers. Si tu mentionnes ton outil, dis que tu l'as construit.

Imagine maintenant la suite : *« Est-ce qu'il masque aussi le lien de la réunion quand on la reporte ? »*

C'est un test de non-régression, une ligne pour ta doc et une raison de revenir vers cette personne à la livraison. Une fois le comportement vérifié, ça peut même changer la première phrase de ta page d'accueil :

```diff
- Two-way calendar sync for professionals.
+ Stop double bookings without telling one client who the other is.
```

**Une conversation vient de te donner un cas de test, un meilleur argumentaire et quelqu'un à recontacter.**

## Démarrage rapide

### 1. Vérifie ce que Getuser a compris

`getuser --url https://example.com`

Lance `getuser` et connecte-toi dans le navigateur. Getuser lit les métadonnées locales du projet, lie le dossier via `getuser.yaml` et montre sa compréhension de ton produit.

À la question sur le profil, **`y` confirme, `e` met en pause pour corriger, Entrée arrête**. Relance `getuser` pour reprendre. Tu peux passer la connexion des canaux pour l'instant.

```sh
getuser product       # Capacités, limites et affirmations non vérifiées
getuser discover      # Dernier scan et signaux récents
getuser inbox --unread
```

Pour notre outil calendrier, la distinction clé : il copie les détails des réunions ou il marque juste le temps comme occupé ? Vérifie-la avant de faire confiance à un brouillon.

### 2. Donne-lui le temps que tu as vraiment

Consulte le brief quotidien avec `getuser`.

### 3. Décide ce qui mérite une réponse

```sh
getuser inbox
getuser inbox --json
```

Relis la cible, le compte et le contenu dans la boîte de réception interactive. Une approbation ne prouve pas la livraison.

## Mesurer l'activation

Pour l'outil calendrier, la première victoire est **un bloc occupé synchronisé sans révéler de détails privés**. Une réaction sur un post ne peut pas te dire si c'est arrivé. Le [SDK web Getuser](https://github.com/polymerix-labs/getuser-web#readme) permet d'enregistrer ce moment.

```sh
getuser sdk       # Affiche la config du projet et vérifie les événements
getuser learn         # Sépare les faits mesurés des hypothèses
getuser learn --json  # Inclut l'attribution par source
```

| Question | Où regarder | Qu'en faire |
| --- | --- | --- |
| Quelqu'un a utilisé la fonctionnalité ? | `getuser sdk` → `getuser learn` | Vérifie que les événements arrivent avant d'interpréter un manque d'activations. |
| Qu'est-ce qui bloque l'adoption ? | `getuser inbox` → `getuser learn` | Cherche les objections répétées. Une question est une piste, pas une tendance. |

<details>
<summary><strong>Connecter une app web au résultat qui compte</strong></summary>

Installe le [SDK navigateur](https://www.npmjs.com/package/getuser-web) dans ton app web. `getuser sdk` ne modifie pas ton code.

```sh
npm install getuser-web
```

```js
import { init, track } from "getuser-web";

// Initialise seulement après avoir obtenu le consentement requis.
init({ id: "YOUR_PROJECT_ID", token: "YOUR_PUBLISHABLE_SDK_TOKEN" });

// Ton app émet ceci seulement quand le bloc occupé est confirmé.
document.addEventListener("calendar:busy-block-confirmed", () => {
  track("action", { name: "private_conflict_blocked" });
});
```

Suivre un événement et le compter comme activation sont deux étapes distinctes. Ici, la définition d'activation du projet est `{"kind":"action","name":"private_conflict_blocked"}` via `PUT /v1/projects/{project_id}/activation`.

Garde les noms de clients, liens de réunion et détails d'événements hors des analytics. Vérifie aussi les URL et erreurs. Pas de token de session dans du code navigateur.

Les liens taggés peuvent relier un usage à une action précise. Une réponse utile sans lien peut quand même générer du feedback — mais ne compte pas une inscription ultérieure comme son résultat sans preuve.

</details>

### Boucler la boucle quand tu livres

```sh
getuser product --changes
getuser inbox
```

## Commandes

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
<summary><strong>Trouver la demande et vérifier les preuves</strong></summary>

| Commande | Pour |
| --- | --- |
| `getuser discover --live` | Voir les signaux arriver. Un scan calme décrit seulement les sources vérifiées. |
| `getuser inbox --channel reddit` | Se concentrer sur les conversations d'un canal. |
| `getuser learn` | Qui a besoin du produit, pourquoi certains n'adoptent pas, ce qui a produit l'usage, quoi tester ensuite. |

</details>

<details>
<summary><strong>Habitude, digest et progression partagée</strong></summary>

`getuser progress` montre un calendrier de dix semaines et explique le Distribution Score sur 28 jours. Les résultats sont rapportés séparément. Un score plus haut parle du travail fait, pas des clients gagnés.

```sh
getuser notifications                         # Préférences et dernier digest
getuser notifications --weekly --hour 9 --tz Europe/Paris
getuser notifications --off                   # Désactiver les digests
```

Pour partager, active d'abord l'espace public du projet dans la console. `getuser share` affiche la page de progression, la carte sociale et les liens de badges README. La visibilité se règle : `getuser share --on calendar --off score,outcomes` rend le calendrier public en gardant score et résultats masqués.

</details>

<details>
<summary><strong>Comprendre les coûts avant la portée payante</strong></summary>

**Les placements payants sont actuellement un sandbox**, pas une offre d'inventaire réel ni de portée garantie. Un vrai placement exige un partenaire sous contrat et l'approbation séparée d'un montant maximum. Une réservation bloque des fonds ; un brouillon n'est pas une preuve de livraison. Une commande incertaine doit être réconciliée avant tout nouvel essai.

</details>

<details>
<summary><strong>Explorer les recommandations opt-in entre produits</strong></summary>

Les matchs sont des propositions. Chaque côté peut refuser ou suspendre une recommandation. Les placements sponsorisés sont étiquetés, et l'attribution utilise des clés de référence opaques plutôt que de faire circuler des identités utilisateurs entre produits.

</details>

<details>
<summary><strong>Utiliser la CLI dans des scripts ou un projet existant</strong></summary>

```sh
getuser validate              # Vérification locale ; config invalide sort avec 2
getuser --json
getuser inbox --json
```

Sur les commandes compatibles, `--json` écrit les données sur stdout. Ce n'est **pas** un dry run. Pour `getuser validate --json`, vérifie le tableau `errors` retourné. `NO_COLOR=1` pour des logs simples.

</details>

## Aide

| Ce que tu vois | Quoi essayer |
| --- | --- |
| `getuser` ne propose que `serve` et `migrate` | Ton shell a trouvé le serveur Python. Lance `npx getuser-cli@latest --help` ou désactive l'environnement Python. |
| Pas de remote Git | `getuser --url https://example.com` avec l'URL publique de ton projet. |
| `Could not reach Getuser` | Aide et validation marchent en local. Connexion, découverte et reporting exigent le service. `GETUSER_API` vaut `https://api.getuser.io` par défaut ; n'utilise qu'un endpoint auquel tu confies ton token. |

## Essaie-le sur la fonctionnalité que tu viens de livrer

Choisis une question à laquelle ta fonctionnalité répond. Lance `getuser` dans le projet, puis `getuser discover`. Si les mots que les gens utilisent sont meilleurs que ceux de ton README, commence par là.

[Obtenir la CLI](https://www.npmjs.com/package/getuser-cli) · [Guides par canal](channels/README.md) · [SDK web](https://github.com/polymerix-labs/getuser-web#readme) · [Contribuer](../CONTRIBUTING.md) · [Signaler un bug](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
