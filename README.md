# Je révise, je mémorise le CM2

Page d’accueil des révisions, pour les devoirs ou le travail en autonomie. Elle regroupe les applis de la classe (Calcul mental, Calcul posé, EMC…) sans les modifier en profondeur.

1. **L’élève choisit son temps** : 5, 10, 15 ou 20 minutes.
   À 20 minutes, une **alerte temps d’écran** apparaît. L’élève doit cocher « Je m’engage : pas d’écran jusqu’à … » (heure calculée : fin de la session + 3 heures) avant de pouvoir lancer sa session.
2. **Il compose son menu**, en accordéon : il ouvre une matière (Français, Maths, Histoire-Géo-EMC, Sciences, Anglais, Bonus), puis un domaine (Calcul mental, Calcul posé, EMC…), présenté dans un cartouche clair à l'intérieur du bandeau de la matière. Pour chaque chapitre, il clique sur 📖 Leçon, ❓ QCM ou ✏️ Exercices. Une seule matière et un seul domaine sont ouverts à la fois ; un domaine seul s'ouvre tout de suite. Les domaines pas encore reliés (Histoire, Géographie) sont marqués « Bientôt ».
   Une jauge montre le temps utilisé, et une activité qui ne tient plus dans le temps restant est grisée. Le menu reste toujours visible : à droite sur un grand écran, ou en barre fixe en bas de l'écran (jauge + « Lancer ») sur tablette et téléphone, avec un tiroir pour voir le détail.
   Le bouton **🎲 Compose mon menu pour moi** propose une notion complète (leçon, QCM, exercices) si elle tient dans le temps, puis complète avec une autre matière. Les activités faites ces 7 derniers jours passent après les autres.
3. **Il lance sa session.** Les activités s’enchaînent dans l’ordre apprendre → réviser → s’entraîner. Chacune s’ouvre **directement** dans son appli, avec un chronomètre en haut de l’écran.
   - Avant des exercices, un écran « Prépare-toi ! » indique quoi prendre (ardoise, cahier).
   - Quand l’élève clique sur « Terminer » dans l’appli, l’accueil passe tout seul à l’activité suivante.
   - Quand le temps est écoulé, l’élève finit ce qu’il fait, puis la session s’arrête.
4. **Écran de fin** : ce qui est fait, passé ou gardé pour la prochaine fois. Après 20 minutes, l’écran rappelle l’engagement : « écrans éteints jusqu’à 21 h 45 ».

Les activités faites sont marquées ✓ dans les listes. Une session interrompue (onglet fermé) peut être reprise.

## Les domaines (état au 25 décembre 2026)

| Matière | Domaine | Adresse | État |
|---|---|---|---|
| Français | Orthographe | orthographe-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Français | Étude de la langue | edl-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Français | Vocabulaire | vocabulaire-cm2.vercel.app | mode accueil intégré à l’appli (à déployer) |
| Français | Compréhension de lecture | lecture-comprehension-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Maths | Calcul mental | calcul-mental-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Maths | Numération | numeration-cm2.vercel.app | mode accueil intégré à l’appli |
| Maths | Calcul posé | calculs-poses-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Maths | Résolution de problèmes | reso-pb-cm2.vercel.app | mode accueil intégré à l’appli |
| Maths | Géométrie | geometrie-cm2.vercel.app | mode accueil intégré à l’appli |
| Maths | Grandeurs et mesures | grandeurs-et-mesures-cm2.vercel.app | mode accueil intégré à l’appli (à déployer) |
| Histoire · Géo · EMC | Histoire | histoire-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Histoire · Géo · EMC | Géographie | geographie-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Histoire · Géo · EMC | EMC | emc-cm2.vercel.app | mode accueil prêt (zip fourni) |
| Sciences, Anglais | — | — | bientôt |

Une appli en ligne qui n’a pas encore son mode accueil s’affiche « Bientôt disponible ici ». Elle apparaît d’elle-même, avec ses chapitres, dès que son mode accueil est déployé : rien à changer dans l’accueil.

Durées des exercices (décision du 16 décembre) : 2 exercices en 5 min pour la compréhension, l’histoire, la géographie et l’EMC, ce qui les rend possibles dès une séance de 5 min (sans tâche « J’écris », qui n’arrive qu’au 5e exercice). Orthographe et étude de la langue : 8 exercices en 5 min. Calcul posé : 3 opérations en 6 min. Résolution de problèmes : 2 problèmes en 6 min (4 étapes chacun : schéma, schéma complété, calcul, phrase réponse).

## Les bonus des applis

La tuile **Bonus** regroupe les outils « hors progression » de tes applis (tables de multiplication, dictée de mots…), classés par matière puis par domaine, puis tes liens personnels (« Mes liens », fichier `public/js/bonus.js`).
- Chaque appli annonce elle-même ses bonus à l'accueil, en même temps que ses chapitres (fonction `hubCatalogue(chapitres, bonus)` de `js/hub.js`, version 2). Un bonus s'ouvre dans le cadre à l'adresse `#id` de l'appli.
- Pour ajouter un bonus : dans l'appli, ajoute-le à la liste passée à `hubCatalogue` (en Calcul mental : `BONUS_ACCUEIL` dans `app.js` ; en Vocabulaire : la liste `BONUS` des bonus). Il apparaît dans l'accueil au déploiement suivant.
- Un bonus compte 5 minutes dans le menu (`BONUS_MIN` dans `catalogue.js` ; une appli peut avoir sa propre durée avec `bonusMin`). C'est un temps libre : l'élève passe à la suite avec « J'ai fini », ou la fin du temps l'arrête.
- Une appli dont le `hub.js` est encore en version 1 fonctionne comme avant, simplement sans bonus.

## Toujours à jour avec tes applis en ligne

L’accueil ne contient **aucune copie** de tes applis : c’est une vitrine filtrée et mise en page de tes applis réellement en ligne.
- Les activités (leçons, QCM, exercices) s’ouvrent dans ton appli en ligne, à son adresse Vercel. Une nouvelle version de l’appli est visible aussitôt depuis l’accueil.
- Les **chapitres** viennent aussi de l’appli. À l’ouverture de l’accueil, chaque appli est interrogée en arrière-plan (adresse `…?hub=1#catalogue`). Elle répond avec la liste tirée de son fichier `content/notions.js`. Un chapitre ajouté, renommé ou retiré dans une appli apparaît donc dans l’accueil au déploiement suivant, sans rien modifier d’autre.
- La dernière liste reçue est gardée dans le navigateur : l’accueil s’affiche tout de suite. Si une appli est momentanément injoignable, ses chapitres restent proposés. La première fois, si l’appli ne répond pas, le domaine affiche « Appli injoignable pour le moment ».

Le catalogue de l’accueil ne garde que tes choix pédagogiques : quelle appli va dans quelle matière, son adresse, les durées, le nombre de questions et ce qu’il faut préparer.

Rien n’est envoyé, il n’y a pas de compte et aucune donnée personnelle : tout reste dans le navigateur (`localStorage`, clé `cm2-je-revise-v1`). Les polices sont dans `public/fonts/` (licence OFL) : aucun appel à Google.

Depuis décembre 2026, les chapitres de Compréhension vont de 0 à 7 (au lieu de 01 à 08) : `store.js` convertit une fois le menu, la session et les « déjà fait » enregistrés avant.

## Ce que veut dire chaque activité depuis l’accueil

| Activité | Ce que fait l’élève | Durée prévue |
|---|---|---|
| 📖 Leçon (Apprendre) | Je retiens, Ma méthode, Exemple guidé. « À toi de jouer » est retiré : c’est le rôle de l’activité Exercices. | 4 min (5 en calcul posé et en problèmes) |
| ❓ QCM (Réviser) | 8 questions (6 en calcul posé et en problèmes) | 4 min |
| ✏️ Exercices (S’entraîner) | Calcul mental : 8 calculs, niveau adapté à l’élève | 3 min |
| | Orthographe, étude de la langue, vocabulaire : 8 exercices | 5 min |
| | Grandeurs et mesures : 4 exercices | 5 min |
| | Compréhension, histoire, géographie, EMC : 2 exercices | 5 min |
| | Numération : 5 exercices | 5 min |
| | Calcul posé : 3 opérations ; problèmes : 2 problèmes ; géométrie : 3 exercices, dont des tracés | 6 min |

Conséquences :
- **5 min** : une seule activité. Seuls les exercices de calcul posé, de problèmes et de géométrie ne sont pas proposés.
- **10 min** : par exemple leçon + QCM, QCM + exercices, ou leçon + exercices de compréhension.
- **15 min** : par exemple une notion complète (leçon + QCM + exercices) dans presque tous les domaines.

**À valider** : ces durées sont des estimations. Pour les changer, modifie les nombres `min` (et `q`, le nombre de questions ou d’exercices) dans `public/js/catalogue.js`.

## Les fichiers à modifier toi-même

| Fichier | Pour… |
|---|---|
| `public/js/adresses.js` | indiquer l’adresse en ligne de chaque appli (**à faire avant de mettre en ligne**) |
| `public/js/catalogue.js` | ajouter une appli, changer une durée, la couleur ou le logo d’une matière (les chapitres, eux, viennent des applis) |
| `public/js/bonus.js` | ajouter tes liens Bonus (chant de chorale, vidéo…) : titre, adresse, durée, émoji |

### Ajouter une appli plus tard
1. Dans l’appli : ajouter `public/js/hub.js` (le même fichier pour toutes) et le petit bloc « Démarrage direct depuis l’accueil » dans `app.js` (voir les applis déjà faites). Les prochaines applis que je te ferai l’auront déjà.
2. Dans l’accueil : ajouter un bloc dans `catalogue.js` (nom, logo, durées) et son adresse dans `adresses.js`. Ses chapitres arrivent tout seuls.

## Les 8 applis ont été mises à jour (à redéployer)

Chaque appli a reçu un « mode accueil ». Il permet trois choses : démarrer une activité directement, prévenir l’accueil quand elle est finie, et lui envoyer la liste des chapitres. Ce mode est **inactif** quand l’appli est ouverte normalement (en classe, au TNI, espace enseignant : rien ne change).

| Appli | Fichiers modifiés |
|---|---|
| Calcul mental | `public/js/hub.js` (nouveau), `public/js/app.js` |
| Calcul posé | `public/js/hub.js` (nouveau), `public/js/app.js`, `public/js/pose/apprendre.js` |
| EMC | `public/js/hub.js` (nouveau), `public/js/app.js` |
| Histoire, Géographie, Orthographe, Étude de la langue, Compréhension | `public/js/hub.js` (nouveau), `public/js/app.js` |

Les tests existants de chaque appli passent toujours.

## Mettre en ligne (GitHub + Vercel)

Les adresses des applis se règlent une seule fois, au moment de mettre l’accueil en ligne, dans cet ordre :

1. **Les 8 applis** : remplace les fichiers modifiés dans chaque dépôt, puis `git add . && git commit -m "Mode accueil" && git push`. Vercel redéploie tout seul.
2. **L’accueil** : crée un nouveau dépôt GitHub (par exemple `je-revise-cm2`) avec le contenu de ce dossier.
   ```bash
   git init && git add . && git commit -m "Je révise, je mémorise le CM2"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/je-revise-cm2.git
   git push -u origin main
   ```
   Sur vercel.com : **Add New… → Project**, importe le dépôt, puis **Deploy**. Aucun réglage n’est nécessaire : `vercel.json` indique déjà le dossier `public/`.
3. Les adresses de tes applis sont déjà dans `public/js/adresses.js`. Pour une nouvelle appli, ajoute son adresse Vercel, puis fais un `git push`.

Ensuite, tu n’y touches plus : les adresses Vercel ne changent pas d’un déploiement à l’autre. Chaque `git push` d’une appli met aussi l’accueil à jour, contenus et chapitres compris.

À savoir : quand une appli est ouverte depuis l’accueil, le navigateur peut garder sa progression à part de celle de l’appli ouverte directement. Par exemple, le « niveau adapté » peut repartir de 1 la première fois.

Pour tester sur ton ordinateur : `npm start`, puis http://localhost:8080. L’accueil y interroge tes applis en ligne : seules celles qui ont déjà leur mode accueil déployé affichent leurs chapitres.

## Tests

- `node tests/run.mjs` : logique du temps et contrôle des listes de chapitres reçues, avec 14 tests, dont 2 000 menus proposés vérifiés (toujours dans le temps, jamais vides, sans doublon).
- `python3 tests/e2e.py URL` : parcours complet dans un navigateur, avec 48 contrôles :
  - chapitres reçus des 8 applis et gardés en mémoire ;
  - alerte et engagement à 20 min ;
  - activités grisées ;
  - leçon puis QCM de calcul mental, et passage automatique d’une activité à l’autre ;
  - démarrage direct en calcul posé, EMC, histoire, géographie, orthographe, étude de la langue et compréhension, écran « Prépare-toi » ;
  - reprise d’une session ;
  - temps écoulé et écran de fin ;
  - téléphone sans débordement ;
  - 0 erreur JavaScript.
