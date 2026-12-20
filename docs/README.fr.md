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
| Tu lances un projet open source | `getuser threads` | Une question précise à laquelle répondre, avec un brouillon à relire. |
| Tu fais tourner un SaaS | `getuser insights` | Des preuves sur les sources qui mènent à l'activation, une fois la [mesure](#mesurer-lactivation) en place. |
| Tu répartis ton temps entre projets | `getuser portfolio` | Une comparaison qui montre sur combien de données repose chaque recommandation. |

<details>
<summary><strong>Valider, synchroniser et modifier tes règles</strong></summary>

Lance `getuser validate` en local, puis relis `git diff -- getuser.yaml`. La validation vérifie le fichier, pas les permissions des comptes. Un push Git seul ne synchronise rien. Quand tu enregistres une version livrée, `getuser release <version>` envoie la configuration sans le bloc `sdk`, avec le remote Git.

| Réglage | Ce qui change |
| --- | --- |
| `distribution.approval` | La relecture est le défaut. `auto` peut publier les actions gratuites éligibles sans confirmation. |
| `distribution.budget.monthly` | Le plafond de dépense en EUR. L'augmenter ne crédite pas ton portefeuille. |
| `distribution.test` | `true` demande une comparaison. Les destinations réelles dépendent des capacités des canaux et de l'accès. |
| `distribution.schedule.at` | Demande une heure de publication au format ISO 8601. Vérifie le run avec `getuser live`. |
| `distribution.history` | Donne du contexte sur tes posts passés. Une URL n'autorise pas un compte. |
| `users.known` | Enregistre des rôles et problèmes confirmés. Pas de données personnelles. |

Garde les tokens de session et clés des providers hors de Git. Utilise `getuser connect <provider>` pour l'accès aux canaux. Le token SDK est une clé d'événements publiable, pas ta session.

</details>

## La première conversation

Tu viens de livrer une **« synchronisation de calendriers bidirectionnelle »**. Tu pourrais passer ta soirée à écrire un post de lancement. Ou trouver cette question :

> Mes clients me réservent aux mêmes créneaux. Comment bloquer le temps sur les deux calendriers sans qu'aucun ne voie pour qui je travaille d'autre ?

Le freelance ne cherche pas la *synchronisation bidirectionnelle*. Il veut protéger une relation client.

Voici la CLI avec un fil et un brouillon fictifs, raccourcis pour la clarté :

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

**Vérifie ton remote Git avant l'installation.** Getuser envoie le nom et l'URL du projet au service. La synchro peut aussi envoyer le remote Git, même avec un `--url` différent. Pour ne partager qu'une page produit publique, démarre dans un dossier sans remote Git et utilise `getuser onboard --url https://example.com` avec ta propre URL.

Lance `getuser` et connecte-toi dans le navigateur. Getuser lit les métadonnées locales du projet, lie le dossier via `getuser.yaml` et montre sa compréhension de ton produit.

À la question sur le profil, **`y` confirme, `e` met en pause pour corriger, Entrée arrête**. Relance `getuser` pour reprendre. Tu peux passer la connexion des canaux pour l'instant.

```sh
getuser product       # Capacités, limites et affirmations non vérifiées
getuser discover      # Dernier scan et signaux récents
getuser inbox --unread
```

Pour notre outil calendrier, la distinction clé : il copie les détails des réunions ou il marque juste le temps comme occupé ? Vérifie-la avant de faire confiance à un brouillon.

### 2. Donne-lui le temps que tu as vraiment

```sh
getuser today --minutes 15
```

`today` choisit des tâches qui tiennent dans ton temps, dans l'ordre, chacune avec sa raison. Le défaut est 30 minutes. Un jour calme, c'est un résultat parfaitement acceptable :

```text
Nothing worth doing today — that's a real answer. Every task needs a reason,
and I won't invent filler for your 15 minutes.
```

Ferme le terminal. La découverte tourne sur le service entre tes sessions. Demain, `getuser` ouvre ton brief : tâches prêtes, brouillons, éléments non lus et runs actifs. `getuser tasks` pour tout le tableau, y compris le travail en attente d'une dépendance comme une pull request GitHub liée.

### 3. Décide ce qui mérite une réponse

```sh
getuser threads          # Liste des conversations et aperçu des brouillons
getuser threads --json   # Actions en attente complètes, longs brouillons inclus
getuser connections      # Comptes connectés
```

L'aperçu terminal montre jusqu'à 12 lignes par brouillon. Avant d'approuver, vérifie le texte complet, la cible et le compte. Les [guides par canal](channels/README.md) couvrent permissions et règles locales pour [Reddit](channels/reddit.md), [GitHub Discussions](channels/github-discussions.md), [DEV](channels/devto.md), [Bluesky](channels/bluesky.md) et plus. Découverte, publication et reporting varient selon le provider.

| Ta décision | Commande |
| --- | --- |
| Garder pour plus tard | `getuser inbox` pour lire ou reporter |
| Abandonner le brouillon | `getuser threads --cancel <action-id>` |
| Approuver une vraie action | `getuser threads --approve <action-id>` |
| Vérifier que c'est parti | `getuser live --watch` |

Remplace `<action-id>` par l'ID du brouillon. **L'approbation met en file l'exécution. La livraison est un résultat séparé.** Ctrl+C arrête la veille, ça n'annule pas l'action.

## Mesurer l'activation

Pour l'outil calendrier, la première victoire est **un bloc occupé synchronisé sans révéler de détails privés**. Une réaction sur un post ne peut pas te dire si c'est arrivé. Le [SDK web Getuser](https://github.com/polymerix-labs/getuser-web#readme) permet d'enregistrer ce moment.

```sh
getuser instrument       # Affiche la config du projet et vérifie les événements
getuser insights         # Sépare les faits mesurés des hypothèses
getuser insights --json  # Inclut l'attribution par source
```

| Question | Où regarder | Qu'en faire |
| --- | --- | --- |
| Quelqu'un a répondu ? | `getuser report --run <run-id>` | Lis réactions, commentaires et coût rapportés par le provider, avec le fil. |
| Quelqu'un a utilisé la fonctionnalité ? | `getuser instrument` → `getuser insights` | Vérifie que les événements arrivent avant d'interpréter un manque d'activations. |
| Qu'est-ce qui bloque l'adoption ? | `getuser inbox` → `getuser insights` | Cherche les objections répétées. Une question est une piste, pas une tendance. |
| Quel projet mérite ma prochaine heure ? | `getuser portfolio` | Compare les activations avec sessions, signaux et qualité des données. |

<details>
<summary><strong>Connecter une app web au résultat qui compte</strong></summary>

Installe le [SDK navigateur](https://www.npmjs.com/package/getuser-web) dans ton app web. `getuser instrument` ne modifie pas ton code.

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

Suppose que tu as testé le report de réunion et corrigé une fuite de détails. Une fois le fix déployé, enregistre la version et vérifie ce qui a changé :

```sh
getuser release 1.4.0
getuser product --changes
getuser inbox
```

`release` enregistre une version existante. Ça ne déploie pas le code. Retourne à la question d'origine avec le comportement testé et les limites. **C'est une audience de lancement que tu sais déjà aider.**

## Commandes

`getuser help` pour le tour court. **Les trois vues souvent confondues :**

| Commande | Ce que tu vois |
| --- | --- |
| `getuser discover` | Ce que les gens demandent dans les sources scannées. |
| `getuser inbox` | Ce qui demande ton attention : réponses, relances, objections. |
| `getuser threads` | Conversations et brouillons en attente, à approuver ou annuler un par un. |

<details>
<summary><strong>Index complet · 31 commandes enregistrées dans getuser-cli 0.10.1</strong></summary>

`getuser` seul sert à installer, reprendre ou voir ton brief. Remplace les valeurs entre chevrons par les tiennes. L'index inclut les commandes absentes de l'écran d'aide court.

| Objectif | Commandes |
| --- | --- |
| Se connecter ou effacer la session locale | `getuser login` · `getuser logout` |
| Installer ou lier un dossier | `getuser onboard` · `getuser init` |
| Vérifier le fichier projet en local | `getuser validate` |
| Inspecter le produit et ses affirmations | `getuser product` · `getuser evidence` |
| Enregistrer une version déjà livrée | `getuser release <version>` |
| Trouver des questions et trier | `getuser discover` · `getuser inbox` |
| Choisir le travail du jour ou tout voir | `getuser today` · `getuser tasks` |
| Autoriser un provider ou vérifier l'accès | `getuser connect <provider>` · `getuser connections` |
| Relire les brouillons et confirmer | `getuser threads` · `getuser live` |
| Résultats et coûts | `getuser report` · `getuser credits` |
| Mesure et usage | `getuser instrument` · `getuser users` · `getuser insights` |
| Comparer des projets | `getuser portfolio` |
| Progression et liens publics | `getuser progress` · `getuser share` |
| Digests | `getuser notifications` |
| Appartenance au réseau | `getuser network` |
| Pause ou reprise | `getuser pause` · `getuser resume` |
| Sandbox uniquement · routage défectueux en 0.10.1 | `getuser placements` |
| Déprécié · anciens projets | `getuser plan` · `getuser launch` |

**Note de version :** dans npm `0.10.1`, certaines sous-commandes positionnelles retombent sur la vue liste au lieu d'exécuter l'action : création et transitions de tâches, opérations d'evidence individuelles, actions d'insights et changements réseau. La commande placements route aussi mal ses requêtes. Ne compte pas sur ces opérations dans cette version.

</details>

<details>
<summary><strong>Trouver la demande et vérifier les preuves</strong></summary>

| Commande | Pour |
| --- | --- |
| `getuser discover --live` | Voir les signaux arriver. Un scan calme décrit seulement les sources vérifiées. |
| `getuser inbox --channel reddit` | Se concentrer sur les conversations d'un canal. |
| `getuser evidence` | Parcourir la bibliothèque de preuves du projet. |
| `getuser users` | Inspecter usage et profils inférés. Des sessions ne sont pas des personnes. |
| `getuser users --pin <id>` | Enregistrer dans `users.known` un profil confirmé indépendamment. |
| `getuser insights` | Qui a besoin du produit, pourquoi certains n'adoptent pas, ce qui a produit l'usage, quoi tester ensuite. |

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

`getuser credits` montre les fonds disponibles et réservés. Le solde du portefeuille et le budget EUR du YAML sont deux contrôles distincts. Ajouter des crédits peut ouvrir un checkout ; ce n'est pas une lecture de solde.

**Les placements payants sont actuellement un sandbox**, pas une offre d'inventaire réel ni de portée garantie. Un vrai placement exige un partenaire sous contrat et l'approbation séparée d'un montant maximum. Une réservation bloque des fonds ; un brouillon n'est pas une preuve de livraison. Une commande incertaine doit être réconciliée avant tout nouvel essai.

</details>

<details>
<summary><strong>Explorer les recommandations opt-in entre produits</strong></summary>

`getuser network` montre participation, recommandations et compteurs mesurés. Un hôte déclare où une recommandation pourrait apparaître, par exemple un état vide. Les deux produits doivent consentir avant le passage en ligne. L'hôte doit aussi intégrer le [SDK web](https://github.com/polymerix-labs/getuser-web) pour l'afficher.

Les matchs sont des propositions. Chaque côté peut refuser ou suspendre une recommandation. Les placements sponsorisés sont étiquetés, et l'attribution utilise des clés de référence opaques plutôt que de faire circuler des identités utilisateurs entre produits.

</details>

<details>
<summary><strong>Utiliser la CLI dans des scripts ou un projet existant</strong></summary>

```sh
getuser validate              # Vérification locale ; config invalide sort avec 2
getuser today --minutes 15 --json
getuser threads --json
getuser portfolio --json
```

Sur les commandes compatibles, `--json` écrit les données sur stdout. Ce n'est **pas** un dry run. Pour `getuser validate --json`, vérifie le tableau `errors` retourné. `NO_COLOR=1` pour des logs simples.

`getuser pause --run <run-id>` cible un run ; `getuser resume` reprend le projet. La pause ne retire pas les posts publiés ni n'annule les dépenses.

</details>

## Aide

| Ce que tu vois | Quoi essayer |
| --- | --- |
| `threads` absent ou l'aide commence par `plan` | Vérifie `npm ls -g getuser-cli --depth=0`, puis `npm install -g getuser-cli@latest`. Le paquet `0.10.1` rapporte un numéro plus ancien avec `--version`. |
| `getuser` ne propose que `serve` et `migrate` | Ton shell a trouvé le serveur Python. Lance `npx getuser-cli@latest --help` ou désactive l'environnement Python. |
| Pas de remote Git | `getuser onboard --url https://example.com` avec l'URL publique de ton projet. |
| Pas encore de conversations | Vérifie `getuser product`, puis `getuser discover` pour le dernier scan. Vérifie l'accès aux sources avec `getuser connections`. |
| `Could not reach Getuser` | Aide et validation marchent en local. Connexion, découverte et reporting exigent le service. `GETUSER_API` vaut `https://api.getuser.io` par défaut ; n'utilise qu'un endpoint auquel tu confies ton token. |

## Essaie-le sur la fonctionnalité que tu viens de livrer

Choisis une question à laquelle ta fonctionnalité répond. Lance `getuser` dans le projet, puis `getuser discover`. Si les mots que les gens utilisent sont meilleurs que ceux de ton README, commence par là.

[Obtenir la CLI](https://www.npmjs.com/package/getuser-cli) · [Guides par canal](channels/README.md) · [SDK web](https://github.com/polymerix-labs/getuser-web#readme) · [Contribuer](../CONTRIBUTING.md) · [Signaler un bug](https://github.com/polymerix-labs/getuser-cli/issues) · [MIT](../LICENSE)
