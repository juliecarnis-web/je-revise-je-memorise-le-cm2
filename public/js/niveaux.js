// Les niveaux de classe. Une activité de CM2 garde son code d'avant (« histoire|03|reviser ») :
// les « déjà fait », les menus et les sessions des élèves restent valables. Pour un autre niveau,
// l'appli porte le nom du niveau : « numeration@cm1|04|reviser ». Les deux ne se mélangent jamais.
export const NIVEAUX = ['cp', 'ce1', 'ce2', 'cm1', 'cm2'];
export const REF = 'cm2';
export const cleAppli = (id, niveau) => (niveau === REF ? id : `${id}@${niveau}`);
export const baseDe = (id) => String(id).split('@')[0];
export const niveauDe = (id) => String(id).split('@')[1] ?? REF;
export const niveauOk = (n) => NIVEAUX.includes(n);

const ID = /^[a-z][a-z0-9-]{0,39}$/;
const CHEMIN = /^[a-z0-9][a-z0-9/-]{0,120}\/$/;               // « cm2/histoire/ » : relatif, sans « .. », sans autre site
const IMAGE = /^[a-z0-9][a-z0-9/_-]{0,120}\.(png|jpe?g|webp|svg)$/;
const COULEUR = /^#[0-9a-f]{6}$/i;
const texte = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max;

/** Le catalogue publié par un site n'est accepté que s'il a exactement la forme attendue. */
export function catalogueOk(c, site) {
  try {
    if (!c || typeof c !== 'object' || c.v !== 1 || c.site !== site.id) return false;
    if (!Array.isArray(c.niveaux) || c.niveaux.length > 10) return false;
    for (const n of c.niveaux) {
      if (!n || !niveauOk(n.id) || !texte(n.nom, 20) || !Array.isArray(n.matieres) || n.matieres.length > 20) return false;
      for (const m of n.matieres) {
        if (!m || !texte(m.nom, 60) || !COULEUR.test(m.couleur) || !Array.isArray(m.applis) || m.applis.length > 40) return false;
        for (const a of m.applis) {
          if (!a || !ID.test(a.id) || !texte(a.nom, 60)) return false;
          if (a.url !== null && !(typeof a.url === 'string' && CHEMIN.test(a.url) && !a.url.includes('//'))) return false;
          if (a.logo != null && !(typeof a.logo === 'string' && IMAGE.test(a.logo) && !a.logo.includes('//'))) return false;
          if (a.url && new URL(a.url, site.url).origin !== new URL(site.url).origin) return false;
        }
      }
    }
    return true;
  } catch { return false; }
}

/** Le catalogue en ligne d'un site ; null s'il ne répond pas ou n'a pas la forme attendue. */
export async function chargerCatalogue(site) {
  try {
    const r = await fetch(new URL('catalogue.json', site.url), { cache: 'no-cache', credentials: 'omit', signal: AbortSignal.timeout(12000) });
    const t = r.ok ? await r.text() : '';
    if (!t || t.length > 200000) return null;
    const c = JSON.parse(t);
    return catalogueOk(c, site) ? c : null;
  } catch { return null; }
}
