# Je révise, je mémorise

Page d’accueil des révisions, pour les devoirs ou le travail en autonomie. Elle regroupe les applis de la classe (Calcul mental, Calcul posé, EMC…), toutes réunies sur le **site unique** `https://ecosysteme-adaptatif-c3.vercel.app/`, sans les modifier.

0. **L’élève choisit sa classe** (« En quelle classe es-tu ? ») : CP, CE1, CE2, CM1 ou CM2. Seules les classes qui ont des applis en ligne sont ouvertes ; les autres sont grisées (« Bientôt »). Le choix est retenu, et « Changer de classe » reste visible sur l’accueil. Un élève qui utilisait déjà l’accueil arrive directement en CM2, sans rien perdre. Ensuite, l’élève ne voit que les applis de sa classe.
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

## Le site unique et les classes

Les applis ne sont plus écrites dans l’accueil : c’est le site unique qui publie la liste de ses classes, de ses matières et de ses applis (`catalogue.json`). L’accueil la lit à chaque ouverture.
- **`public/js/sites.js`** : une ligne par site. Aujourd’hui, une seule : le site du cycle 3 (CM1-CM2). Le jour où le site du cycle 2 (CE1-CE2) puis celui du CP seront en ligne, ajoute leur adresse, une ligne chacun : leurs classes apparaîtront toutes seules. Si deux sites publient la même classe, c’est le premier de la liste qui compte.
- Une appli de CM2 s’ouvre à l’adresse `…/cm2/<appli>/` du site (par exemple `https://ecosysteme-adaptatif-c3.vercel.app/cm2/histoire/`). Une appli ou une classe ajoutée sur le site apparaît ici sans rien changer.
- Le catalogue n’est accepté que s’il a exactement la forme attendue, et seulement avec des adresses du site lui-même (`catalogueOk`, `niveaux.js`). S’il ne répond pas, l’accueil garde la dernière version reçue ; la toute première fois, le CM2 garde ses 13 applis à leur adresse habituelle.
- Les applis « Bientôt » du catalogue (Dictées, Littérature, Sciences, Anglais, Musique, Histoire des arts) s’affichent grisées, avec « Bientôt ! », comme sur l’écosystème : on ne peut pas encore les choisir. Musique et Histoire des arts sont rangées dans une matière « Arts ».
- Les logos des applis sont ceux publiés par le site (les mêmes que sur l’écosystème) ; l’accueil garde les siens seulement si le catalogue n’a jamais pu être lu. Une appli nouvelle prend sa place dans sa matière, avec les durées par défaut (leçon 4 min, QCM 4 min, exercices 5 min) tant qu’elle n’a pas les siennes dans `catalogue.js`. Une appli de CM1 prend les durées de l’appli de CM2 de même nom.

**Les « déjà fait » sont protégés.** Une activité de CM2 garde son code d’avant (`histoire|03|reviser`) : les « ✓ déjà fait », le menu et la session en cours des élèves restent valables. Une activité d’une autre classe porte le nom de sa classe (`numeration@cm1|04|reviser`), comme dans « Dans ma classe ! » : les deux ne se mélangent jamais. Chaque classe garde son menu (`menu` pour le CM2, comme avant ; `menu@cm1`…).

**Sécurité.**
- L’accueil n’écoute un message que s’il vient du cadre qu’il a ouvert **et** de l’adresse exacte du site de l’appli (`messageOk`, `chapitres.js`).
- Le cadre d’une activité ne peut pas changer la page de l’accueil (`sandbox`, sans « allow-top-navigation »). S’il change lui-même de page, il est refermé : « Oups, cette page n’est pas prévue ici », et la session continue. Dans le cadre, l’en-tête et le pied de page de l’appli (🏠 vers l’accueil du site, 🔒 espace enseignant) sont masqués.
- Si le site ne répond pas, l’accueil garde les derniers chapitres reçus et affiche : « Les révisions ne répondent pas pour le moment. Vérifie que tu es bien connecté à Internet, puis recharge la page… ». Un domaine jamais reçu affiche « Pas disponible pour le moment ».

**Niveaux adaptés.** Les niveaux 1, 2, 3 de « S’entraîner », les « Leçon vue » et la mémoire des questions déjà posées sont gardés par chaque appli, pour une adresse donnée. Au passage au site unique, ils repartent du début (rien n’est effacé dans les anciennes applis).

Durées des exercices (décision du 16 décembre) : 2 exercices en 5 min pour la compréhension, l’histoire, la géographie et l’EMC, ce qui les rend possibles dès une séance de 5 min (sans tâche « J’écris », qui n’arrive qu’au 5e exercice). Orthographe et étude de la langue : 8 exercices en 5 min. Calcul posé : 3 opérations en 6 min. Résolution de problèmes : 2 problèmes en 6 min (4 étapes chacun : schéma, schéma complété, calcul, phrase réponse).

## Les bonus des applis

La tuile **Bonus** regroupe les outils « hors progression » de tes applis (tables de multiplication, dictée de mots…), classés par matière puis par domaine, puis tes liens personnels (« Mes liens », fichier `public/js/bonus.js`).
- Chaque appli annonce elle-même ses bonus à l'accueil, en même temps que ses chapitres (fonction `hubCatalogue(chapitres, bonus)` de `js/hub.js`, version 2). Un bonus s'ouvre dans le cadre à l'adresse `#id` de l'appli.
- Pour ajouter un bonus : dans l'appli, ajoute-le à la liste passée à `hubCatalogue` (en Calcul mental : `BONUS_ACCUEIL` dans `app.js` ; en Vocabulaire : la liste `BONUS` des bonus). Il apparaît dans l'accueil au déploiement suivant.
- Un bonus compte 5 minutes dans le menu (`BONUS_MIN` dans `catalogue.js` ; une appli peut avoir sa propre durée avec `bonusMin`). C'est un temps libre : l'élève passe à la suite avec « J'ai fini », ou la fin du temps l'arrête.
- Une appli dont le `hub.js` est encore en version 1 fonctionne comme avant, simplement sans bonus.

## Toujours à jour avec tes applis en ligne

L’accueil ne contient **aucune copie** de tes applis : c’est une vitrine filtrée et mise en page de tes applis réellement en ligne.
- Les activités (leçons, QCM, exercices) s’ouvrent dans ton appli en ligne, sur le site unique. Une nouvelle version de l’appli est visible aussitôt depuis l’accueil.
- Les **chapitres** viennent aussi de l’appli. À l’ouverture de l’accueil, chaque appli est interrogée en arrière-plan (adresse `…?hub=1#catalogue`). Elle répond avec la liste tirée de son fichier `content/notions.js`. Un chapitre ajouté, renommé ou retiré dans une appli apparaît donc dans l’accueil au déploiement suivant, sans rien modifier d’autre.
- La dernière liste reçue est gardée dans le navigateur : l’accueil s’affiche tout de suite. Si une appli est momentanément injoignable, ses chapitres restent proposés. La première fois, si l’appli ne répond pas, le domaine affiche « Appli injoignable pour le moment ».

Le catalogue de l’accueil ne garde que tes choix pédagogiques : quelle appli va dans quelle matière, les durées, le nombre de questions et ce qu’il faut préparer.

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
| `public/js/sites.js` | ajouter un site (cycle 2, CP) : une ligne avec son adresse |
| `public/js/catalogue.js` | changer une durée, la place, la couleur ou le logo d’une appli ou d’une matière (les applis et les chapitres, eux, viennent du site) |
| `public/js/bonus.js` | ajouter tes liens Bonus (chant de chorale, vidéo…) : titre, adresse, durée, émoji, et les classes qui le voient |

### Ajouter une appli plus tard
Rien à faire ici : ajoute-la sur le site unique, avec son `js/hub.js`. Elle apparaît dans l’accueil avec ses chapitres. Pour lui donner ses propres durées ou son logo, ajoute un bloc dans `catalogue.js`.

## Tester sur ton ordinateur

`npm start`, puis http://localhost:8080 : l’accueil y interroge le site unique en ligne.

## Tests

- `node tests/run.mjs` : 25 tests. Logique du temps (dont 2 000 menus proposés vérifiés), listes de chapitres et de bonus reçues, catalogue du site (le vrai accepté, les douteux refusés), les 13 applis de CM2 identiques avec ou sans catalogue, codes des activités par classe, liens bonus par classe, messages acceptés seulement du bon cadre et de la bonne adresse, aucune trace des anciennes adresses.
- `python3 tests/e2e.py URL` : parcours complet dans un navigateur, avec 80 contrôles, sur un faux site unique placé à une autre adresse que l’accueil (comme en ligne) :
  - choix de la classe (1re visite, classe retenue, « Changer de classe »), élève d’avant arrivé en CM2 avec ses « déjà fait » et son menu ;
  - faux CM1 publié par le site : bouton CM1 ouvert tout seul, activités et menu à part ;
  - applis « Bientôt » du site affichées avec leur logo, sans activité ;
  - chapitres reçus des 13 applis, alerte et engagement à 20 min, activités grisées ;
  - leçon puis QCM, passage automatique d’une activité à l’autre, démarrage direct dans chaque appli, écran « Prépare-toi », bonus ;
  - reprise d’une session, temps écoulé, écran de fin ;
  - cadre qui veut changer la page de l’accueil (refusé) ou changer de page (refermé, la session continue) ;
  - site injoignable (message, derniers chapitres gardés) ;
  - téléphone sans débordement, 0 erreur JavaScript.
- **Essai avec les vraies applis du site unique** (30 décembre 2026, dans un vrai navigateur) : les 133 chapitres des 13 applis, soit 399 activités (leçon : 3 étapes ; QCM et exercices : démarrage direct avec le bon nombre de questions), sans en-tête ni pied de page de l’appli ; les 15 bonus des applis ouverts, et leur lien « ← Accueil » ou « ← Bonus » fait passer à la suite ; « Terminer » fait passer à la suite dans les 13 applis ; menu, session et « ✓ déjà fait » ; téléphone et tablette sans débordement ; depuis l’adresse de « Je révise », messages du site unique reçus et vérifiés (catalogue, fini), contenu du cadre illisible pour l’accueil. Seuls liens vers l’extérieur trouvés : les « Pour aller plus loin » des applis (vidéos, jeux), qui s’ouvrent dans un nouvel onglet, comme avant.
