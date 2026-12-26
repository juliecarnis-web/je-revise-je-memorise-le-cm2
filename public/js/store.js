// Mémoire de l'accueil : uniquement dans le navigateur (localStorage), aucune donnée personnelle, rien n'est envoyé.
const KEY = 'cm2-je-revise-v1';
let data = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
/** Décembre 2026 : dans Compréhension, les chapitres 01 à 08 sont devenus 0 à 7 (ceux du manuel). Les deux séries ne se recouvrent pas.
 *  Convertit le menu, la session en cours, les « déjà fait » et la dernière liste reçue. Renvoie vrai si quelque chose a changé. */
export function convertir(d) {
  const avant = JSON.stringify(d);
  const cle = (c) => (typeof c === 'string' ? c.replace(/^comprehension\|0([1-8])\|(?=(?:apprendre|reviser|entrainer)$)/, (_, n) => `comprehension|${n - 1}|`) : c);
  if (Array.isArray(d.menu)) d.menu = [...new Set(d.menu.map(cle))];
  if (Array.isArray(d.session?.menu)) d.session.menu = d.session.menu.map(cle); // même longueur : l'élève reprend au même endroit
  if (d.faits && typeof d.faits === 'object') {
    const f = {};
    for (const [c, t] of Object.entries(d.faits)) f[cle(c)] = Math.max(f[cle(c)] ?? 0, t); // la date la plus récente
    d.faits = f;
  }
  const l = d['chap:comprehension']?.chapitres;
  if (Array.isArray(l)) for (const x of l) if (Array.isArray(x) && /^0[1-8]$/.test(x[0])) x[0] = String(Number(x[0]) - 1);
  return JSON.stringify(d) !== avant;
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* navigation privée */ } };

if (convertir(data)) save();

export const get = (k, def) => (k in data ? data[k] : def);
export function set(k, v) { if (v === undefined) delete data[k]; else data[k] = v; save(); }

/** Activités terminées (clé → date), pour « ✓ déjà fait » et pour varier les menus proposés. */
export function marquerFait(cle) {
  data.faits ??= {};
  data.faits[cle] = Date.now();
  const cles = Object.keys(data.faits).sort((a, b) => data.faits[b] - data.faits[a]);
  for (const c of cles.slice(200)) delete data.faits[c];
  save();
}
export function faitLe(cle) { return data.faits?.[cle] || 0; }
export function recentes(jours = 7) {
  const lim = Date.now() - jours * 864e5;
  return new Set(Object.entries(data.faits || {}).filter(([, t]) => t >= lim).map(([c]) => c));
}
