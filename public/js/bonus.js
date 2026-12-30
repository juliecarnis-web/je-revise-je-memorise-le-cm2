// ═══════════════════════════════════════════════════════════════════════════
//  BONUS : tes liens (chant de chorale, vidéo, jeu en ligne, autre site…)
//  Une ligne par lien. Ils s'ouvrent dans un nouvel onglet.
//   id    : un mot court, sans espace, différent pour chaque lien
//   titre : ce que voit l'élève
//   url   : l'adresse complète (https://…)
//   min   : le temps à prévoir dans la session, en minutes
//   ico   : un émoji
//   info  : une phrase d'explication (facultatif)
//   niveaux : les classes qui voient ce lien (facultatif ; sans cette ligne, toutes les classes)
//
//  Exemple (enlève les // au début de la ligne pour l'activer) :
//  { id: 'chorale', titre: 'Chant de la chorale', url: 'https://…', min: 4, ico: '🎵', info: 'J’écoute et je chante le refrain.' },
// ═══════════════════════════════════════════════════════════════════════════
export const BONUS = [
  { id: 'chants', titre: 'Les chants de la classe', url: 'https://sites.google.com/view/fini-de-bouder/cycle-3/cm1-cm2/musique-et-chants-c3', min: 5, ico: '🎵', info: 'Je retrouve nos chants et je m’entraîne à chanter.', niveaux: ['cm1', 'cm2'] },
];
