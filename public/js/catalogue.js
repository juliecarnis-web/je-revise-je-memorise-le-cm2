// ═══════════════════════════════════════════════════════════════════════════
//  CATALOGUE : les matières, leurs applis (domaines) et la durée estimée
//  de chaque activité.
//
//  Les CHAPITRES ne sont pas écrits ici : chaque appli en ligne envoie
//  elle-même sa liste (tirée de son fichier content/notions.js). Ajouter
//  ou renommer un chapitre dans une appli suffit : l'accueil suit tout seul.
//
//  Ajouter une appli = ajouter un bloc dans « applis » de la bonne matière
//  (ou remplacer une ligne « bientot » par le bloc complet), et son adresse
//  dans adresses.js. Rien d'autre à modifier.
//
//  Durées (en minutes) : estimations pour un élève de CM2, à ajuster.
//   - apprendre : relire la leçon, la méthode et l'exemple guidé ;
//   - reviser   : un QCM de q questions ;
//   - entrainer : une série de q exercices (support = ce qu'il faut préparer).
// ═══════════════════════════════════════════════════════════════════════════
import { ADRESSES } from './adresses.js';

export const MATIERES = [
  {
    id: 'francais', nom: 'Français', couleur: '#1f5fbf', fond: '#e8f0fc', icone: 'francais',
    applis: [
      {
        id: 'orthographe', nom: 'Orthographe', logo: 'assets/applis/orthographe.png', url: ADRESSES.orthographe,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier pour écrire les mots' },
        },
      },
      {
        id: 'edl', nom: 'Étude de la langue', logo: 'assets/applis/edl.png', url: ADRESSES.edl,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier' },
        },
      },
      {
        id: 'vocabulaire', nom: 'Vocabulaire', logo: 'assets/applis/vocabulaire.png', url: ADRESSES.vocabulaire,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier pour écrire les mots' },
        },
      },
      {
        id: 'comprehension', nom: 'Compréhension de lecture', logo: 'assets/applis/comprehension.png', url: ADRESSES.comprehension,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 2, detail: '2 exercices sur des textes', support: 'ton cahier ou une feuille pour noter tes réponses' },
        },
      },
    ],
  },
  {
    id: 'maths', nom: 'Maths', couleur: '#c62828', fond: '#fdecec', icone: 'maths',
    applis: [
      {
        id: 'calcul-mental', nom: 'Calcul mental', logo: 'assets/applis/calcul-mental.png', url: ADRESSES['calcul-mental'],
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 3, q: 8, detail: '8 calculs', support: 'ton ardoise (ou une feuille de brouillon) pour chercher' },
        },
      },
      // « bientot » : domaine affiché mais pas encore conçu.
      {
        id: 'numeration', nom: 'Numération', logo: 'assets/applis/numeration.png', url: ADRESSES.numeration,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 5, detail: '5 exercices', support: 'ton ardoise ou ton cahier pour écrire tes nombres' },
        },
      },
      {
        id: 'calcul-pose', nom: 'Calcul posé', logo: 'assets/applis/calcul-pose.png', url: ADRESSES['calcul-pose'],
        activites: {
          apprendre: { min: 5 },
          reviser: { min: 4, q: 6 },
          entrainer: { min: 6, q: 3, detail: '3 opérations à poser', support: 'ton ardoise ou ton cahier de brouillon, si tu as besoin de faire un calcul à côté' },
        },
      },
      {
        id: 'problemes', nom: 'Résolution de problèmes', logo: 'assets/applis/problemes.png', url: ADRESSES.problemes,
        activites: {
          apprendre: { min: 5 },
          reviser: { min: 4, q: 6 },
          entrainer: { min: 6, q: 2, detail: '2 problèmes à résoudre', support: 'ton cahier de brouillon pour chercher et écrire ta solution' },
        },
      },
      {
        id: 'geometrie', nom: 'Géométrie', logo: 'assets/applis/geometrie.png', url: ADRESSES.geometrie,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 6, q: 3, detail: '3 exercices, dont des tracés', support: 'ton cahier, ta règle, ton équerre et ton compas' },
        },
      },
      {
        id: 'grandeurs', nom: 'Grandeurs et mesures', logo: 'assets/applis/grandeurs.png', url: ADRESSES.grandeurs,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 4, detail: '4 exercices', support: 'ton cahier et ta règle' },
        },
      },
    ],
  },
  {
    id: 'hge', nom: 'Histoire · Géo · EMC', couleur: '#22427a', fond: '#e9eef7', icone: 'hge', logo: 'assets/applis/hge.png',
    applis: [
      {
        id: 'histoire', nom: 'Histoire', logo: 'assets/applis/hge.png', url: ADRESSES.histoire,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 2, detail: '2 exercices sur des documents', support: 'ton cahier ou ton ardoise pour noter ce que tu repères' },
        },
      },
      {
        id: 'geographie', nom: 'Géographie', logo: 'assets/applis/hge.png', url: ADRESSES.geographie,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 2, detail: '2 exercices sur des cartes et documents', support: 'ton cahier ou ton ardoise pour noter ce que tu repères' },
        },
      },
      {
        id: 'emc', nom: 'EMC', logo: 'assets/applis/hge.png', url: ADRESSES.emc,
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 2, detail: '2 exercices sur des situations', support: 'ton cahier ou ton ardoise pour noter ce que tu repères' },
        },
      },
    ],
  },
  {
    id: 'sciences', nom: 'Sciences', couleur: '#2e7d32', fond: '#e9f5ea', icone: 'sciences',
    applis: [],
  },
  {
    id: 'anglais', nom: 'Anglais', couleur: '#6a3fb5', fond: '#f1ebfa', icone: 'anglais',
    applis: [],
  },
];

export const TYPES = {
  apprendre: { nom: 'Apprendre', court: 'Leçon', verbe: 'Je relis la leçon', ico: '📖' },
  reviser: { nom: 'Réviser', court: 'QCM', verbe: 'Je réponds au QCM', ico: '❓' },
  entrainer: { nom: 'S’entraîner', court: 'Exercices', verbe: 'Je m’entraîne', ico: '✏️' },
  bonusapp: { nom: 'Bonus', court: 'Bonus', verbe: 'Je manipule librement', ico: '⭐' },
  lien: { nom: 'Lien', court: 'Lien', verbe: 'J’ouvre le lien', ico: '🔗' },
};
export const ORDRE_TYPES = ['apprendre', 'reviser', 'entrainer', 'bonusapp', 'lien'];

// Temps prévu pour un bonus d'appli (mode libre), en minutes. Une appli peut le changer avec « bonusMin ».
export const BONUS_MIN = 5;

/** Toutes les activités possibles, à plat. Les applis dont les chapitres ne sont pas encore connus sont ignorées. */
export function toutesActivites(matieres = MATIERES, bonus = []) {
  const out = [];
  for (const m of matieres) for (const a of m.applis.filter((x) => !x.bientot && x.chapitres)) for (const [id, titre] of a.chapitres) {
    for (const type of ['apprendre', 'reviser', 'entrainer']) {
      const d = a.activites[type];
      if (d) out.push({ cle: `${a.id}|${id}|${type}`, matiere: m.id, appli: a.id, chapitre: id, titre, type, min: d.min });
    }
  }
  // Bonus des applis (envoyés par chaque appli, comme ses chapitres) : ouverts à l'adresse #id dans l'appli.
  for (const m of matieres) for (const a of m.applis.filter((x) => !x.bientot && x.bonus)) for (const [id, titre, texte] of a.bonus) {
    out.push({ cle: `${a.id}|${id}|bonusapp`, matiere: m.id, appli: a.id, chapitre: id, titre, texte, type: 'bonusapp', min: a.bonusMin || BONUS_MIN });
  }
  for (const b of bonus) out.push({ cle: `bonus|${b.id}|lien`, matiere: 'bonus', appli: 'bonus', chapitre: b.id, titre: b.titre, type: 'lien', min: b.min });
  return out;
}
