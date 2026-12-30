// Les chapitres de chaque appli viennent de l'appli en ligne elle-même.
// À l'ouverture de l'accueil, chaque appli est ouverte dans un cadre invisible à l'adresse …?hub=1#catalogue ;
// elle répond avec la liste de ses chapitres (voir hub.js dans chaque appli), puis le cadre est retiré.
// La dernière liste reçue est gardée dans le navigateur : l'accueil s'affiche tout de suite, même si une appli tarde.
import * as store from './store.js';

const DELAI = 20000; // au-delà, l'appli est considérée comme injoignable pour cette fois

/** Une liste reçue n'est acceptée que si elle a la bonne forme : [[numéro, titre], …]. */
export const valide = (c) => Array.isArray(c) && c.length > 0 && c.length <= 200
  && c.every((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === 'string' && typeof x[1] === 'string'
    && x[0].length > 0 && x[0].length <= 12 && x[1].length <= 300);

/** Liste de bonus reçue : [[id, titre, description], …] (peut être vide). */
export const bonusValides = (b) => Array.isArray(b) && b.length <= 30
  && b.every((x) => Array.isArray(x) && x.length === 3 && x.every((v) => typeof v === 'string')
    && /^[a-z0-9-]{1,40}$/i.test(x[0]) && x[1].length > 0 && x[1].length <= 120 && x[2].length <= 300);

/** Un message n'est écouté que s'il vient du cadre ouvert par l'accueil ET de l'adresse exacte du site de l'appli. */
export const messageOk = (e, fenetre, origine) => !!fenetre && !!origine && e.source === fenetre && e.origin === origine && e.data?.source === 'jrjm';

/** Remet les chapitres gardés lors de la dernière visite. */
export function depuisMemoire(applis) {
  for (const a of applis) {
    const c = store.get(`chap:${a.id}`, null);
    if (valide(c?.chapitres)) a.chapitres = c.chapitres;
    if (bonusValides(c?.bonus)) a.bonus = c.bonus;
  }
}

/** Demande à chaque appli sa liste à jour. onChange(appli) est appelé quand une liste a changé. */
export function actualiser(applis, { onChange, onEchec } = {}) {
  // Toutes les applis en même temps : une appli qui ne répond pas ne doit pas retarder les autres.
  const file = applis.filter((a) => a.url && a.origine && a.demande !== a.url); // une seule demande par visite (et par adresse)
  for (const a of file) { a.demande = a.url; a.injoignable = false; }
  let enCours = 0;
  const suivant = () => { while (enCours < 12 && file.length) { enCours++; demander(file.shift(), () => { enCours--; suivant(); }); } };
  const demander = (a, fini) => {
    const f = document.createElement('iframe');
    f.hidden = true;
    f.tabIndex = -1;
    f.setAttribute('aria-hidden', 'true');
    f.title = `Chapitres de ${a.nom}`;
    let t = 0;
    const fin = () => { clearTimeout(t); window.removeEventListener('message', ecoute); f.remove(); fini(); };
    const ecoute = (e) => {
      // Seulement le cadre ouvert ici, ET l'adresse exacte du site de l'appli.
      if (!messageOk(e, f.contentWindow, a.origine) || e.data.type !== 'catalogue') return;
      fin();
      const c = e.data.chapitres;
      if (!valide(c)) { a.echec = !a.chapitres; onEchec?.(a); return; }
      const avant = JSON.stringify([a.chapitres || null, a.bonus || null]);
      a.chapitres = c.map(([id, titre]) => [id, titre]);
      a.bonus = bonusValides(e.data.bonus) ? e.data.bonus.map((b) => [...b]) : [];
      a.echec = false; a.joint = true;
      store.set(`chap:${a.id}`, { chapitres: a.chapitres, bonus: a.bonus, le: Date.now() });
      if (JSON.stringify([a.chapitres, a.bonus]) !== avant) onChange?.(a);
    };
    window.addEventListener('message', ecoute);
    const echec = () => { fin(); a.echec = !a.chapitres; a.injoignable = true; onEchec?.(a); };
    t = setTimeout(echec, DELAI);
    // Page chargée mais pas de réponse au bout de 4 s : l'appli n'a pas (encore) son mode accueil.
    f.addEventListener('load', () => { clearTimeout(t); t = setTimeout(echec, 4000); });
    f.src = `${a.url}${a.url.includes('?') ? '&' : '?'}hub=1#catalogue`;
    document.body.append(f);
  };
  suivant();
}
