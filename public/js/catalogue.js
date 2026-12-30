// ═══════════════════════════════════════════════════════════════════════════
//  CATALOGUE : les matières, leurs applis (domaines) et la durée estimée
//  de chaque activité.
//
//  Les CHAPITRES ne sont pas écrits ici : chaque appli en ligne envoie
//  elle-même sa liste (tirée de son fichier content/notions.js). Ajouter
//  ou renommer un chapitre dans une appli suffit : l'accueil suit tout seul.
//
//  Les APPLIS et leurs adresses ne sont pas écrites ici non plus : chaque site
//  publie sa liste (catalogue.json, voir sites.js). Ce fichier donne seulement,
//  pour chaque appli connue, sa place à l'écran, son logo et ses durées.
//  Une appli publiée par un site mais absente d'ici s'affiche quand même, dans
//  la matière de son catalogue, avec les durées par défaut (PROFIL_DEFAUT).
//  Ces réglages valent pour tous les niveaux (une appli de CM1 prend ceux de
//  l'appli de même nom).
//
//  Durées (en minutes) : estimations pour un élève de CM2, reprises pour les autres niveaux, à ajuster.
//   - apprendre : relire la leçon, la méthode et l'exemple guidé ;
//   - reviser   : un QCM de q questions ;
//   - entrainer : une série de q exercices (support = ce qu'il faut préparer).
// ═══════════════════════════════════════════════════════════════════════════
import { SITES } from './sites.js';
import { NIVEAUX, REF, cleAppli } from './niveaux.js';

export const MODELE = [
  {
    id: 'francais', nom: 'Français', couleur: '#1f5fbf', fond: '#e8f0fc', icone: 'francais',
    applis: [
      {
        id: 'orthographe', nom: 'Orthographe', logo: 'assets/applis/orthographe.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier pour écrire les mots' },
        },
      },
      {
        id: 'edl', nom: 'Étude de la langue', logo: 'assets/applis/edl.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier' },
        },
      },
      {
        id: 'vocabulaire', nom: 'Vocabulaire', logo: 'assets/applis/vocabulaire.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier pour écrire les mots' },
        },
      },
      {
        id: 'comprehension', nom: 'Compréhension de lecture', logo: 'assets/applis/comprehension.png',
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
        id: 'calcul-mental', nom: 'Calcul mental', logo: 'assets/applis/calcul-mental.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 3, q: 8, detail: '8 calculs', support: 'ton ardoise (ou une feuille de brouillon) pour chercher' },
        },
      },
      // « bientot » : domaine affiché mais pas encore conçu.
      {
        id: 'numeration', nom: 'Numération', logo: 'assets/applis/numeration.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 5, detail: '5 exercices', support: 'ton ardoise ou ton cahier pour écrire tes nombres' },
        },
      },
      {
        id: 'calcul-pose', nom: 'Calcul posé', logo: 'assets/applis/calcul-pose.png',
        activites: {
          apprendre: { min: 5 },
          reviser: { min: 4, q: 6 },
          entrainer: { min: 6, q: 3, detail: '3 opérations à poser', support: 'ton ardoise ou ton cahier de brouillon, si tu as besoin de faire un calcul à côté' },
        },
      },
      {
        id: 'problemes', nom: 'Résolution de problèmes', logo: 'assets/applis/problemes.png',
        activites: {
          apprendre: { min: 5 },
          reviser: { min: 4, q: 6 },
          entrainer: { min: 6, q: 2, detail: '2 problèmes à résoudre', support: 'ton cahier de brouillon pour chercher et écrire ta solution' },
        },
      },
      {
        id: 'geometrie', nom: 'Géométrie', logo: 'assets/applis/geometrie.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 6, q: 3, detail: '3 exercices, dont des tracés', support: 'ton cahier, ta règle, ton équerre et ton compas' },
        },
      },
      {
        id: 'grandeurs', nom: 'Grandeurs et mesures', logo: 'assets/applis/grandeurs.png',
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
        id: 'histoire', nom: 'Histoire', logo: 'assets/applis/hge.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 2, detail: '2 exercices sur des documents', support: 'ton cahier ou ton ardoise pour noter ce que tu repères' },
        },
      },
      {
        id: 'geographie', nom: 'Géographie', logo: 'assets/applis/hge.png',
        activites: {
          apprendre: { min: 4 },
          reviser: { min: 4, q: 8 },
          entrainer: { min: 5, q: 2, detail: '2 exercices sur des cartes et documents', support: 'ton cahier ou ton ardoise pour noter ce que tu repères' },
        },
      },
      {
        id: 'emc', nom: 'EMC', logo: 'assets/applis/hge.png',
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
export function toutesActivites(matieres = MATIERES, bonus = [], niveau = REF) {
  const out = [];
  for (const m of matieres) for (const a of m.applis.filter((x) => !x.bientot && x.chapitres)) for (const [id, titre] of a.chapitres) {
    for (const type of ['apprendre', 'reviser', 'entrainer']) {
      const d = a.activites[type];
      if (d) out.push({ cle: `${a.id}|${id}|${type}`, niveau: a.niveau ?? niveau, matiere: m.id, appli: a.id, chapitre: id, titre, type, min: d.min });
    }
  }
  // Bonus des applis (envoyés par chaque appli, comme ses chapitres) : ouverts à l'adresse #id dans l'appli.
  for (const m of matieres) for (const a of m.applis.filter((x) => !x.bientot && x.bonus)) for (const [id, titre, texte] of a.bonus) {
    out.push({ cle: `${a.id}|${id}|bonusapp`, niveau: a.niveau ?? niveau, matiere: m.id, appli: a.id, chapitre: id, titre, texte, type: 'bonusapp', min: a.bonusMin || BONUS_MIN });
  }
  for (const b of bonus.filter((x) => !x.niveaux || x.niveaux.includes(niveau))) out.push({ cle: `bonus|${b.id}|lien`, niveau, matiere: 'bonus', appli: 'bonus', chapitre: b.id, titre: b.titre, type: 'lien', min: b.min });
  return out;
}

// ───────────── Les applis de chaque niveau, d'après les catalogues des sites ─────────────
/** Durées d'une appli que ce fichier ne connaît pas encore. */
export const PROFIL_DEFAUT = {
  apprendre: { min: 4 },
  reviser: { min: 4, q: 8 },
  entrainer: { min: 5, q: 8, detail: '8 exercices', support: 'ton ardoise ou ton cahier' },
};
// Matière d'une appli inconnue d'ici : d'abord par son nom, sinon d'après le nom de sa matière dans le catalogue.
const GROUPE_APPLI = { dictees: 'francais', litterature: 'francais', sciences: 'sciences', anglais: 'anglais', musique: 'arts', 'histoire-des-arts': 'arts' };
const GROUPES_EN_PLUS = { arts: { id: 'arts', nom: 'Arts', couleur: '#a3336b', fond: '#fbeaf2', icone: 'arts' } };
const groupeParNom = (nom) => (/fran/i.test(nom) ? 'francais' : /math/i.test(nom) ? 'maths' : /scien/i.test(nom) ? 'sciences' : /angl/i.test(nom) ? 'anglais' : null);
const pale = (h) => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) + (255 - parseInt(h.slice(i, i + 2), 16)) * 0.9).toString(16).padStart(2, '0')).join('')}`;
const slug = (s) => s.normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase().replace(/^-|-$/g, '').slice(0, 30) || 'autres';

const MODELE_APPLI = new Map(MODELE.flatMap((m, gi) => m.applis.map((a, i) => [a.id, { a, groupe: m.id, rang: gi * 100 + i }])));
const OBJETS = new Map(); // une appli = un seul objet, d'une reconstruction à l'autre (ses chapitres reçus y restent)
export const appliParId = (id) => OBJETS.get(id);

/** Le niveau tel qu'un site le publie : le premier site de la liste qui le publie. */
function publie(niveau, catalogues) {
  for (const s of SITES) { const c = catalogues[s.id]; const n = c?.niveaux.find((x) => x.id === niveau); if (n) return { site: s, n }; }
  return null;
}

/**
 * Les matières d'un niveau, chacune avec ses applis en ligne (même forme que MODELE).
 *  catalogues : { idSite: catalogue } déjà contrôlés (catalogueOk). Sans catalogue, le CM2 garde ses 13 applis
 *  à leur adresse habituelle sur le premier site : l'accueil marche même si catalogue.json ne répond pas.
 */
export function matieresDu(niveau, catalogues = {}) {
  const p = publie(niveau, catalogues);
  let liste = [];
  if (p) {
    // Toutes les applis publiées : celles qui ont une adresse s'ouvrent, les autres s'affichent « Bientôt », comme sur le site.
    for (const m of p.n.matieres) for (const a of m.applis) liste.push({ base: a.id, nom: a.nom, logo: a.logo ? new URL(a.logo, p.site.url).href : null, url: a.url ? new URL(a.url, p.site.url).href : null, mnom: m.nom, mcoul: m.couleur });
  } else if (niveau === REF && SITES.length) {
    liste = [...MODELE_APPLI.keys()].map((base) => ({ base, url: new URL(`${REF}/${base}/`, SITES[0].url).href }));
  }
  const groupes = MODELE.map((m) => ({ ...m, applis: [] }));
  const vus = new Set();
  liste.forEach((x, ordre) => {
    if (vus.has(x.base)) return; vus.add(x.base);
    const mod = MODELE_APPLI.get(x.base);
    let gid = mod?.groupe ?? GROUPE_APPLI[x.base] ?? groupeParNom(x.mnom || '');
    let g = groupes.find((y) => y.id === gid);
    if (!g) {
      const extra = GROUPES_EN_PLUS[gid] ?? { id: `m-${slug(x.mnom || '')}`, nom: x.mnom || 'Autres', couleur: x.mcoul || '#434b63', fond: pale(x.mcoul || '#434b63'), icone: '' };
      g = groupes.find((y) => y.id === extra.id);
      if (!g) { g = { ...extra, applis: [] }; groupes.push(g); }
    }
    const id = cleAppli(x.base, niveau);
    if (!OBJETS.has(id)) OBJETS.set(id, { id });
    const o = Object.assign(OBJETS.get(id), {
      base: x.base, niveau, url: x.url, origine: x.url ? new URL(x.url).origin : null, bientot: !x.url,
      // le logo publié par le site (le même que sur l'écosystème) ; sinon celui de l'accueil
      nom: mod?.a.nom ?? x.nom, logo: x.logo ?? mod?.a.logo ?? null,
      activites: mod?.a.activites ?? PROFIL_DEFAUT, rang: mod ? mod.rang : 10000 + ordre,
    });
    g.applis.push(o);
  });
  for (const g of groupes) g.applis.sort((a, b) => a.rang - b.rang);
  // Les matières ajoutées pour une appli nouvelle n'apparaissent que si elles ont une appli.
  return groupes.filter((g) => MODELE.some((m) => m.id === g.id) || g.applis.length);
}

/** Les niveaux qui ont au moins une appli en ligne (pas seulement « Bientôt »), et leur nom (« CM2 »). */
export function niveauxOuverts(catalogues = {}) {
  return NIVEAUX.filter((n) => matieresDu(n, catalogues).some((m) => m.applis.some((a) => !a.bientot)));
}
export function nomNiveau(n, catalogues = {}) {
  return publie(n, catalogues)?.n.nom ?? n.toUpperCase();
}

/** Le CM2 tel qu'il s'affiche sans catalogue (pour les tests). */
export const MATIERES = matieresDu(REF);
