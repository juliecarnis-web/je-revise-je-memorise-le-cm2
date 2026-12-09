// Mémoire de l'accueil : uniquement dans le navigateur (localStorage), aucune donnée personnelle, rien n'est envoyé.
const KEY = 'cm2-je-revise-v1';
let data = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* navigation privée */ } };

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
