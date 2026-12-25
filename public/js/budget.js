// Logique du « budget temps » : aucune dépendance à la page (testée par tests/run.mjs).
import { ORDRE_TYPES } from './catalogue.js';

export const DUREES = [5, 10, 15, 20];   // choix proposés à l'élève (minutes)
export const SEUIL_ALERTE = 15;          // au-delà : alerte temps d'écran
export const PAUSE_HEURES = 3;           // durée sans écran demandée après une longue session

export const total = (menu) => menu.reduce((t, a) => t + a.min, 0);
export const reste = (menu, budget) => budget - total(menu);
export const tient = (menu, budget, act) => total(menu) + act.min <= budget;
export const alerte = (budget) => budget > SEUIL_ALERTE;

/** Le menu dans l'ordre de la session : apprendre → réviser → s'entraîner → bonus (ordre d'ajout conservé à l'intérieur). */
export const ordonner = (menu) => menu
  .map((a, i) => ({ a, i }))
  .sort((x, y) => ORDRE_TYPES.indexOf(x.a.type) - ORDRE_TYPES.indexOf(y.a.type) || x.i - y.i)
  .map((x) => x.a);

/** Ajoute ou retire une activité ; refuse l'ajout si elle ne tient pas. */
export function basculer(menu, budget, act) {
  if (menu.some((a) => a.cle === act.cle)) return menu.filter((a) => a.cle !== act.cle);
  return tient(menu, budget, act) ? [...menu, act] : menu;
}

/** Quand l'élève réduit son temps : on garde les premières activités choisies qui tiennent encore. */
export function ajuster(menu, budget) {
  const out = [];
  for (const a of menu) if (tient(out, budget, a)) out.push(a);
  return out;
}

/**
 * « Compose mon menu pour moi » : une notion travaillée en entier (leçon → QCM → exercices) si le temps le permet,
 * puis des QCM d'autres matières pour remplir. Les activités faites récemment passent après les autres.
 *  activites : liste à plat (toutesActivites), recentes : Set de clés déjà faites récemment.
 */
export function suggerer(activites, budget, { rng = Math.random, recentes = new Set() } = {}) {
  const melange = (t) => { const b = [...t]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const parChapitre = new Map();
  for (const a of activites.filter((x) => x.type !== 'lien')) {
    const k = `${a.appli}|${a.chapitre}`;
    if (!parChapitre.has(k)) parChapitre.set(k, []);
    parChapitre.get(k).push(a);
  }
  const fraicheur = (k) => parChapitre.get(k).filter((a) => recentes.has(a.cle)).length;
  const chapitres = melange([...parChapitre.keys()]).sort((x, y) => fraicheur(x) - fraicheur(y));
  let menu = [];
  // 1. Une notion complète : on essaie les 3 étapes, sinon 2, sinon 1.
  for (const k of chapitres) {
    const acts = ORDRE_TYPES.map((t) => parChapitre.get(k).find((a) => a.type === t)).filter(Boolean);
    for (let n = acts.length; n >= 1 && !menu.length; n--) {
      const essai = n === acts.length ? acts : n === 2 ? acts.filter((a) => a.type !== 'apprendre') : [acts.find((a) => a.type === 'reviser') || acts[0]];
      if (total(essai) <= budget) menu = essai;
    }
    if (menu.length) break;
  }
  // 2. Compléter avec des QCM (puis des exercices) d'une autre matière d'abord.
  const pris = new Set(menu.map((a) => `${a.appli}|${a.chapitre}`));
  const matieres = new Set(menu.map((a) => a.matiere));
  const complements = melange(activites.filter((a) => (a.type === 'reviser' || a.type === 'entrainer') && !pris.has(`${a.appli}|${a.chapitre}`)))
    .sort((x, y) => (matieres.has(x.matiere) - matieres.has(y.matiere)) || (recentes.has(x.cle) - recentes.has(y.cle)) || ((x.type === 'reviser' ? 0 : 1) - (y.type === 'reviser' ? 0 : 1)));
  for (const a of complements) {
    if (tient(menu, budget, a) && !pris.has(`${a.appli}|${a.chapitre}`)) { menu.push(a); pris.add(`${a.appli}|${a.chapitre}`); matieres.add(a.matiere); }
  }
  return ordonner(menu);
}

/** Heure jusqu'à laquelle l'élève s'engage à rester sans écran (fin prévue + 3 h), au format « 21 h 45 ». */
export function heureSansEcran(fin, heures = PAUSE_HEURES) {
  const d = new Date(fin.getTime() + heures * 3600e3);
  return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Temps restant au format « 4:05 » (négatif : « 0:00 »). */
export function chrono(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Adresse de l'activité dans son appli (mode accueil : ?hub=1, démarrage direct : auto=1). */
export function adresseActivite(appli, act) {
  const base = appli.url;
  const sep = base.includes('?') ? '&' : '?';
  if (act.type === 'bonusapp') return `${base}${sep}hub=1#${encodeURIComponent(act.chapitre)}`;
  const d = appli.activites[act.type] || {};
  const q = d.q ? `&q=${d.q}` : '';
  return `${base}${sep}hub=1#${act.type}?n=${encodeURIComponent(act.chapitre)}&auto=1${q}`;
}
