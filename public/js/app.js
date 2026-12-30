// Je révise, je mémorise — accueil : classe, temps, menu de révisions, session minutée, écran de fin.
import { TYPES, toutesActivites, matieresDu, nomNiveau, appliParId } from './catalogue.js';
import { BONUS } from './bonus.js';
import * as B from './budget.js';
import * as store from './store.js';
import { depuisMemoire, actualiser, messageOk } from './chapitres.js';
import { SITES } from './sites.js';
import { NIVEAUX, REF, niveauOk, catalogueOk, chargerCatalogue } from './niveaux.js';

const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const BONUS_M = { id: 'bonus', nom: 'Bonus', couleur: '#a66a00', fond: '#fff4d6', icone: 'bonus', applis: [] };

// ───────────────────────────── Classe (niveau) ─────────────────────────────
// Un élève qui utilisait déjà l'accueil (avant le choix de la classe) était en CM2 : il y reste, sans rien perdre.
let niveauRetenu = store.get('niveau', null);
if (!niveauOk(niveauRetenu)) {
  const ancien = store.get('budget', 0) || store.get('session', null) || (store.get('menu', []) || []).length || Object.keys(store.get('faits', {}) || {}).length || store.get('chap:orthographe', null);
  niveauRetenu = ancien ? REF : null;
  if (niveauRetenu) store.set('niveau', niveauRetenu);
}
const cleMenu = (n) => (n === REF ? 'menu' : `menu@${n}`); // chaque classe garde son menu ; celui du CM2 garde son nom d'avant

// Catalogues des sites (liste des niveaux et des applis) : la dernière version reçue, puis celle en ligne.
const CATS = {};
for (const s of SITES) { const c = store.get(`site:${s.id}`, null); if (catalogueOk(c, s)) CATS[s.id] = c; }
let PAR_NIVEAU = {}, MAT = [], OUVERTS = [], TOUTES = [], parCle = {};
function construire() {
  PAR_NIVEAU = Object.fromEntries(NIVEAUX.map((n) => [n, matieresDu(n, CATS)]));
  OUVERTS = NIVEAUX.filter((n) => PAR_NIVEAU[n].some((m) => m.applis.some((x) => !x.bientot)));
  for (const n of NIVEAUX) depuisMemoire(PAR_NIVEAU[n].flatMap((m) => m.applis).filter((a) => !a.chapitres)); // chapitres reçus lors d'une visite précédente
  MAT = PAR_NIVEAU[S.niveau] || [];
  TOUTES = NIVEAUX.flatMap((n) => toutesActivites(PAR_NIVEAU[n], BONUS, n));
  parCle = Object.fromEntries(TOUTES.map((a) => [a.cle, a]));
}
const ici = () => TOUTES.filter((a) => a.niveau === S.niveau); // les activités de la classe choisie
const applisIci = () => MAT.flatMap((m) => m.applis);
const matiere = (id) => (id === 'bonus' ? BONUS_M : MAT.find((m) => m.id === id) || NIVEAUX.map((n) => PAR_NIVEAU[n].find((m) => m.id === id)).find(Boolean) || BONUS_M);
const appli = (id) => appliParId(id);
const nomAppli = (a) => (a.type === 'lien' ? 'Mes liens' : appli(a.appli).nom);
const sansNumero = (a) => a.type === 'lien' || a.type === 'bonusapp'; // pas de numéro de chapitre à afficher
const estBonus = (a) => a.type === 'lien' || a.type === 'bonusapp';

// ───────────────────────────── État ─────────────────────────────
const S = {
  niveau: niveauRetenu,                    // classe choisie (null : pas encore choisie)
  choixNiveau: false,                      // écran « En quelle classe es-tu ? » ouvert
  budget: store.get('budget', 0),
  menu: [],
  ouverte: store.get('ouverte', null),   // matière dépliée
  sd: store.get('sd', null),             // sous-domaine déplié dans cette matière
  engage: false,                           // case « je m'engage » (alerte temps d'écran)
};
construire();
const menuRetenu = () => B.ajuster((store.get(cleMenu(S.niveau), []) || []).map((c) => parCle[c]).filter((a) => a && a.niveau === S.niveau), S.budget || 0);
S.menu = menuRetenu();

// Les applis en ligne envoient leurs chapitres à jour : on met l'accueil à jour s'ils ont changé.
const rafraichir = () => {
  construire();
  if (document.body.classList.contains('en-session') || !$('#app .accueil, #app .niveaux')) return;
  if ($('#app .niveaux')) { if (!$('#app .accueil')) accueil(); return; }
  S.menu = menuRetenu();
  panne(); matieres(); menu();
};
const actualiserIci = () => actualiser(applisIci(), { onChange: rafraichir, onEchec: rafraichir });
actualiserIci();
// La liste des niveaux et des applis, à jour : une appli ou un niveau ajouté sur un site apparaît tout seul.
Promise.all(SITES.map(async (s) => { const c = await chargerCatalogue(s); if (c) { CATS[s.id] = c; store.set(`site:${s.id}`, c); } }))
  .then(() => { construire(); rafraichir(); actualiserIci(); });
const memoriser = () => { store.set('budget', S.budget); store.set(cleMenu(S.niveau), S.menu.map((a) => a.cle)); store.set('ouverte', S.ouverte); store.set('sd', S.sd); };

// ───────────────────────────── Icônes ─────────────────────────────
const SVG = {
  francais: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 14c8-3 16-3 24 2 8-5 16-5 24-2v38c-8-3-16-3-24 2-8-5-16-5-24-2z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 16v38" stroke="currentColor" stroke-width="3"/><text x="20" y="40" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Andika, sans-serif">A</text><text x="44" y="40" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Andika, sans-serif">a</text></svg>',
  sciences: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M25 8h14M28 8v16L13 50a5 5 0 0 0 4 7h30a5 5 0 0 0 4-7L36 24V8" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 42h28l4 8a3 3 0 0 1-3 4H17a3 3 0 0 1-3-4z" fill="currentColor" opacity=".35"/><circle cx="29" cy="47" r="2.5" fill="currentColor"/><circle cx="37" cy="44" r="1.8" fill="currentColor"/></svg>',
  anglais: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 12h44a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H30l-12 10v-10h-8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><text x="32" y="35" font-size="16" font-weight="700" text-anchor="middle" fill="currentColor" font-family="Andika, sans-serif">Hello!</text></svg>',
  bonus: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6l7.6 16.4 17.9 2.1-13.2 12.3 3.5 17.7L32 45.6 16.2 54.5l3.5-17.7L6.5 24.5l17.9-2.1z" fill="#ffd96a" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M26 40c2 3 10 3 12 0" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="27" cy="31" r="2" fill="currentColor"/><circle cx="37" cy="31" r="2" fill="currentColor"/></svg>',
};
function iconeMatiere(m) {
  if (m.logo) return `<img src="${m.logo}" alt="">`;
  const av = m.applis.filter((a) => a.logo);
  if (av.length > 1) return `<span class="duo">${av.slice(0, 2).map((a) => `<img src="${a.logo}" alt="">`).join('')}</span>`;
  if (av.length === 1) return `<img src="${av[0].logo}" alt="">`;
  return SVG[m.icone] || '';
}
const horloge = (min) => {
  const f = min / 20, a = f * 2 * Math.PI, x = 20 + 15 * Math.sin(a), y = 20 - 15 * Math.cos(a);
  return `<svg class="horloge" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M20 20V5A15 15 0 ${f > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}z" fill="currentColor" opacity=".3"/><path d="M20 20V9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="2.5" fill="currentColor"/></svg>`;
};

// ───────────────────────────── Accueil ─────────────────────────────
const nomIci = () => (S.niveau ? nomNiveau(S.niveau, CATS) : '');
function titres() {
  const t = S.niveau ? `Je révise, je mémorise le ${nomIci()}` : 'Je révise, je mémorise';
  document.title = t;
  const em = $('.site-header .brand em'); if (em) em.textContent = S.niveau ? `le ${nomIci()}` : '';
}
function choisirNiveau(n) {
  if (!OUVERTS.includes(n)) return;
  S.niveau = n; S.choixNiveau = false; store.set('niveau', n);
  S.ouverte = null; S.sd = null;
  construire(); S.menu = menuRetenu(); memoriser();
  actualiserIci();
  accueil();
}
// Étape 0 : « En quelle classe es-tu ? ». Les classes sans appli en ligne sont grisées.
function ecranNiveaux() {
  return `<section class="etape niveaux" aria-labelledby="t0">
      <h2 id="t0">En quelle classe es-tu ?</h2>
      <div class="nivs" role="group" aria-label="Ma classe">${NIVEAUX.map((n) => { const ok = OUVERTS.includes(n); return `<button type="button" class="niv" data-n="${n}" aria-pressed="${S.niveau === n}" ${ok ? '' : 'disabled'}><b>${esc(nomNiveau(n, CATS))}</b>${ok ? '' : '<span>Bientôt</span>'}</button>`; }).join('')}</div>
      ${S.niveau ? `<p class="actions"><button type="button" class="btn ghost" id="garderNiv">Je reste en ${esc(nomIci())}</button></p>` : '<p class="vnote">Tu pourras changer de classe plus tard.</p>'}
    </section>`;
}
function accueil() {
  arreterChrono();
  document.body.classList.remove('en-session');
  document.body.classList.add('a-accueil'); // le grand logo remplace la barre du haut
  titres();
  const enCours = sessionEnCours();
  const hero = `<section class="hero">
      <img src="assets/logo.png" alt="Logo Je révise, je mémorise : deux élèves révisent avec des livres, des cartes, un cahier et un ordinateur">
      <div><h1>Je révise, je mémorise${S.niveau ? ` <em>le ${esc(nomIci())}</em>` : ''}</h1>
        <p class="lead">Pour mes devoirs ou en autonomie : je choisis mon temps, je compose mon menu, et c’est parti !</p>
        ${S.niveau && !S.choixNiveau ? `<p class="maclasse">Ma classe : <b>${esc(nomIci())}</b> <button type="button" class="lienbtn" id="changerNiv">Changer de classe</button></p>` : ''}</div>
    </section>`;
  if (!S.niveau || S.choixNiveau) {
    app.innerHTML = hero + ecranNiveaux();
    $$('.niv').forEach((b) => b.addEventListener('click', () => choisirNiveau(b.dataset.n)));
    $('#garderNiv')?.addEventListener('click', () => { S.choixNiveau = false; accueil(); });
    ($('.niv[aria-pressed="true"]') || $('.niv:not([disabled])'))?.focus({ preventScroll: true });
    return;
  }
  app.innerHTML = `
    ${enCours ? `<div class="reprise" role="status"><p><b>Tu as une session en cours</b> (${enCours.menu.length} activité${enCours.menu.length > 1 ? 's' : ''}, ${enCours.budget} min).</p><div class="actions"><button class="btn" id="reprendre">Reprendre ma session →</button><button class="btn ghost" id="abandon">Recommencer à zéro</button></div></div>` : ''}
    ${hero}
    <div class="accueil">
      <div class="col">
        <section class="etape" aria-labelledby="t1">
          <h2 id="t1"><span class="num" aria-hidden="true">1</span> Combien de temps <span class="nowrap">as-tu&nbsp;?</span></h2>
          <div class="durees" role="group" aria-label="Durée de ma session">${B.DUREES.map((d) => `<button type="button" class="duree${B.alerte(d) ? ' rouge' : ''}" data-d="${d}" aria-pressed="${S.budget === d}">${horloge(d)}<b>${d}</b><span>minutes</span></button>`).join('')}</div>
          <div id="alerte"></div>
        </section>
        <section class="etape${S.budget ? '' : ' attente'}" id="etape2" aria-labelledby="t2">
          <h2 id="t2"><span class="num" aria-hidden="true">2</span> Compose ton menu</h2>
          <p class="lead">${S.budget ? 'Ouvre une matière, puis un domaine, et choisis tes activités : <b>📖 Leçon</b> (j’apprends), <b>❓ QCM</b> (je révise), <b>✏️ Exercices</b> (je m’entraîne).' : 'Choisis d’abord ton temps (étape 1).'}</p>
          <div id="panne"></div>
          <div id="matieres" class="matieres"></div>
          <p class="suggest"><button type="button" class="btn ghost" id="suggere" ${S.budget ? '' : 'disabled'}>🎲 Compose mon menu pour moi</button></p>
        </section>
      </div>
      <aside class="monmenu" aria-labelledby="t3">
        <h2 id="t3"><span class="num" aria-hidden="true">3</span> Mon menu<button type="button" class="fermer" id="fermer" aria-label="Fermer mon menu">✕</button></h2>
        <div id="menu"></div>
      </aside>
    </div>`;
  $$('.duree').forEach((b) => b.addEventListener('click', () => choisirDuree(Number(b.dataset.d))));
  $('#changerNiv').addEventListener('click', () => { S.choixNiveau = true; accueil(); });
  $('#suggere').addEventListener('click', () => { S.menu = B.suggerer(ici().filter((a) => !estBonus(a)), S.budget, { recentes: store.recentes() }); memoriser(); majTout(); $('#menu').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  $('#fermer').addEventListener('click', () => { document.body.classList.remove('tiroir'); menu(); });
  $('#reprendre')?.addEventListener('click', () => lancer(enCours));
  $('#abandon')?.addEventListener('click', () => { store.set('session', undefined); accueil(); });
  majTout();
}

function choisirDuree(d) {
  const avant = S.budget;
  S.budget = d;
  if (!B.alerte(d)) S.engage = false;
  const retirees = S.menu.length - B.ajuster(S.menu, d).length;
  S.menu = B.ajuster(S.menu, d);
  memoriser();
  if (!avant) { accueil(); return; }
  $$('.duree').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.d) === d)));
  majTout();
  if (retirees) annonce(`${retirees} activité${retirees > 1 ? 's ont été retirées' : ' a été retirée'} : elle${retirees > 1 ? 's' : ''} ne tenai${retirees > 1 ? 'ent' : 't'} plus dans ${d} minutes.`);
}

function majTout() { alerteEcran(); panne(); matieres(); menu(); }

// Le site des applis ne répond pas : on garde les derniers chapitres reçus, et on le dit simplement.
function panne() {
  const z = $('#panne');
  if (!z) return;
  const muettes = applisIci().filter((a) => a.injoignable);
  z.innerHTML = muettes.length ? `<div class="panne" role="status"><span class="aico" aria-hidden="true">📡</span><p><b>Les révisions ne répondent pas pour le moment.</b> Vérifie que tu es bien connecté à Internet, puis recharge la page. Si ça ne marche toujours pas, réessaie un peu plus tard.${muettes.some((a) => a.chapitres) ? ' Tu vois les chapitres de ta dernière visite, mais les activités risquent de ne pas s’ouvrir.' : ''}</p></div>` : '';
}

// L'alerte « temps d'écran » : au-delà de 15 minutes, l'élève s'engage à 3 heures sans écran.
function alerteEcran() {
  const z = $('#alerte');
  if (!z) return;
  if (!B.alerte(S.budget)) { z.innerHTML = ''; return; }
  const h = B.heureSansEcran(new Date(Date.now() + S.budget * 60e3));
  z.innerHTML = `<div class="alerte" role="alert">
    <div class="aico" aria-hidden="true">📵</div>
    <div><h3>Attention : ${S.budget} minutes d’écran !</h3>
      <p>Après une séance de plus de 15 minutes, tes yeux et ton cerveau ont besoin de repos. Si tu choisis ${S.budget} minutes, tu t’engages à <b>ne plus utiliser aucun écran pendant 3 heures</b> après ta séance : télévision, tablette, téléphone, console, ordinateur.</p>
      <label class="engage"><input type="checkbox" id="engage" ${S.engage ? 'checked' : ''}> <span>Je m’engage : pas d’écran jusqu’à <b>${h}</b> environ.</span></label>
      <p class="petit">Tu préfères garder tes écrans ? Choisis 15 minutes ou moins.</p></div></div>`;
  $('#engage').addEventListener('change', (e) => { S.engage = e.target.checked; menu(); });
}

// Étape 2, en accordéon : une ligne par matière → ses domaines (cartouches plus clairs) → les chapitres et leurs 3 activités.
// Une seule matière et un seul domaine ouverts à la fois ; un domaine seul s'ouvre tout de suite.
const pret = (a) => !a.bientot && a.chapitres?.length;
const sdLogo = (a, m) => (a.logo ? `<img src="${a.logo}" alt="">` : `<span class="sdlettre" style="background:${m.couleur}">${esc(a.nom.slice(0, 1))}</span>`);
const sdAttente = (a, m) => `<div class="sd bientot"><div class="sdhead"><span class="sdlogo">${sdLogo(a, m)}</span><span class="sdnom">${esc(a.nom)}</span><span class="sdinfo">${a.echec ? 'Pas disponible pour le moment' : 'Chargement des chapitres…'}</span></div></div>`;
const compte = (n) => (n ? `<span class="compte">${n} choisie${n > 1 ? 's' : ''}</span>` : '');
function matieres(focus) {
  const z = $('#matieres');
  if (!z) return;
  const libre = B.reste(S.menu, S.budget);
  const bouton = (act, label) => {
    const pris = S.menu.some((a) => a.cle === act.cle), ok = pris || act.min <= libre, fait = store.faitLe(act.cle);
    const titre = pris ? 'Retirer de mon menu' : ok ? 'Ajouter à mon menu' : `Trop long : il te reste ${libre} min`;
    return `<button type="button" class="act t-${act.type}${fait ? ' fait' : ''}" data-cle="${esc(act.cle)}" aria-pressed="${pris}" ${ok ? '' : 'disabled'} title="${titre}${fait ? ` · déjà fait le ${new Date(fait).toLocaleDateString('fr-FR')}` : ''}">
      <span class="aico" aria-hidden="true">${TYPES[act.type].ico}</span><span class="alab">${label}${fait ? ' <span class="coche" aria-label="déjà fait">✓</span>' : ''}</span><span class="amin">${act.min} min</span></button>`;
  };
  const chapitres = (a) => `<ul class="chaps">${a.chapitres.map(([id, titre]) => `<li class="chap"><span class="cnum">${esc(id)}</span><span class="ctitre">${esc(titre)}</span><span class="acts">
      ${['apprendre', 'reviser', 'entrainer'].filter((t) => a.activites[t]).map((t) => bouton(parCle[`${a.id}|${id}|${t}`], TYPES[t].court)).join('')}</span></li>`).join('')}</ul>`;
  const domaine = (m, a) => {
    if (!a.bientot && !pret(a)) return sdAttente(a, m);
    if (!pret(a)) return `<div class="sd bientot"><div class="sdhead"><span class="sdlogo">${sdLogo(a, m)}</span><span class="sdnom">${esc(a.nom)}</span><span class="sdinfo">Bientôt !</span></div></div>`;
    const ouvert = S.sd === a.id || m.applis.filter(pret).length === 1;
    const d = a.activites, n = S.menu.filter((x) => x.appli === a.id && !estBonus(x)).length;
    return `<div class="sd${ouvert ? ' ouvert' : ''}">
      <button type="button" class="sdhead" data-sd="${a.id}" aria-expanded="${ouvert}"><span class="sdlogo">${sdLogo(a, m)}</span>
        <span class="sdnom">${esc(a.nom)}<small>${a.chapitres.length} chapitres · 📖 ${d.apprendre.min} min · ❓ ${d.reviser.min} min · ✏️ ${d.entrainer.min} min${d.entrainer.detail ? ` (${esc(d.entrainer.detail)})` : ''}</small></span>${compte(n)}<span class="chev" aria-hidden="true"></span></button>
      ${ouvert ? chapitres(a) : ''}</div>`;
  };
  const corps = (m) => {
    if (m.id === 'bonus') {
      // Les bonus des applis (mode libre, hors progression), classés par matière puis par domaine.
      const groupes = MAT.map((mt) => ({ mt, apps: mt.applis.filter((a) => !a.bientot && a.bonus?.length) })).filter((g) => g.apps.length);
      let h = groupes.length ? '<p class="vnote">Des outils pour manipuler librement, en dehors des chapitres. Quand tu as fini, clique sur « J’ai fini ».</p>' : '';
      for (const { mt, apps } of groupes) {
        h += `<div class="bgroupe" style="--c:${mt.couleur};--f:${mt.fond}"><h4 class="bmat">${esc(mt.nom)}</h4>${apps.map((a) => `<div class="sd ouvert"><div class="sdhead"><span class="sdlogo">${sdLogo(a, mt)}</span><span class="sdnom">${esc(a.nom)}</span></div>
          <ul class="chaps">${a.bonus.map(([id, titre, texte]) => `<li class="chap"><span class="cnum" aria-hidden="true">⭐</span><span class="ctitre">${esc(titre)}${texte ? `<small>${esc(texte)}</small>` : ''}</span><span class="acts">${bouton(parCle[`${a.id}|${id}|bonusapp`], 'Bonus')}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
      }
      const liens = BONUS.filter((b) => !b.niveaux || b.niveaux.includes(S.niveau));
      if (liens.length) h += `<div class="bgroupe"><h4 class="bmat">Mes liens</h4><p class="vnote">Les liens s’ouvrent dans un nouvel onglet.</p><ul class="chaps">${liens.map((b) => `<li class="chap"><span class="cnum" aria-hidden="true">${b.ico || '🔗'}</span><span class="ctitre">${esc(b.titre)}${b.info ? `<small>${esc(b.info)}</small>` : ''}</span><span class="acts">${bouton(parCle[`bonus|${b.id}|lien`], 'Ajouter')}</span></li>`).join('')}</ul></div>`;
      return h || '<p class="vide">Pas encore de bonus : il en arrivera bientôt.</p>';
    }
    if (!m.applis.length) return `<p class="vide">Bientôt ! Les révisions de ${esc(m.nom.toLowerCase())} arrivent.</p>`;
    return m.applis.map((a) => domaine(m, a)).join('');
  };
  z.innerHTML = [...MAT, BONUS_M].map((m) => {
    const ouvert = S.budget && S.ouverte === m.id, n = S.menu.filter((a) => (m.id === 'bonus' ? estBonus(a) : a.matiere === m.id && !estBonus(a))).length;
    const prets = m.applis.filter((a) => !a.bientot);
    const nbBonus = ici().filter(estBonus).length;
    const sous = m.id === 'bonus' ? (nbBonus ? `${nbBonus} outil${nbBonus > 1 ? 's' : ''} à manipuler librement` : 'Bientôt') : m.applis.length ? m.applis.map((a) => esc(a.nom) + (a.bientot ? ' (bientôt)' : '')).join(' · ') : 'Bientôt';
    return `<section class="mat${ouvert ? ' ouvert' : ''}${!prets.length && m.id !== 'bonus' ? ' vide-m' : ''}" style="--c:${m.couleur};--f:${m.fond}">
      <button type="button" class="mhead" data-m="${m.id}" aria-expanded="${!!ouvert}" ${S.budget ? '' : 'disabled'}>
        <span class="mico">${iconeMatiere(m)}</span><span class="mnom">${esc(m.nom)}<small>${sous}</small></span>${compte(n)}<span class="chev" aria-hidden="true"></span></button>
      ${ouvert ? `<div class="mbody">${corps(m)}</div>` : ''}</section>`;
  }).join('');
  $$('.mhead', z).forEach((b) => b.addEventListener('click', () => {
    S.ouverte = S.ouverte === b.dataset.m ? null : b.dataset.m; S.sd = null; memoriser(); matieres(`.mhead[data-m="${b.dataset.m}"]`);
    $(`.mhead[data-m="${b.dataset.m}"]`).scrollIntoView({ block: 'start', behavior: 'smooth' });
  }));
  $$('.sdhead[data-sd]', z).forEach((b) => b.addEventListener('click', () => {
    S.sd = S.sd === b.dataset.sd ? null : b.dataset.sd; memoriser(); matieres(`.sdhead[data-sd="${b.dataset.sd}"]`);
  }));
  $$('.act', z).forEach((b) => b.addEventListener('click', () => {
    const avant = S.menu.length;
    S.menu = B.basculer(S.menu, S.budget, parCle[b.dataset.cle]);
    memoriser(); matieres(`.act[data-cle="${CSS.escape(b.dataset.cle)}"]`); menu();
    if (S.menu.length > avant && B.reste(S.menu, S.budget) < 3) annonce('Ton menu est complet ! Tu peux lancer ta session.');
  }));
  if (focus) $(focus, z)?.focus({ preventScroll: true });
}

// Le menu composé : jauge de temps, liste, bouton « Lancer ».
function menu() {
  const z = $('#menu');
  if (!z) return;
  const tot = B.total(S.menu), libre = B.reste(S.menu, S.budget), plus = ici().some((a) => a.min <= libre);
  const liste = B.ordonner(S.menu);
  const bloque = !S.menu.length || (B.alerte(S.budget) && !S.engage);
  z.innerHTML = !S.budget ? '<p class="vnote">Ton menu apparaîtra ici.</p>' : `
    <div class="jauge" role="meter" aria-valuemin="0" aria-valuemax="${S.budget}" aria-valuenow="${tot}" aria-label="Temps utilisé">
      ${liste.map((a) => `<i style="width:${(a.min / S.budget) * 100}%;background:${matiere(a.matiere).couleur}" title="${esc(TYPES[a.type].nom)} · ${a.min} min"></i>`).join('')}</div>
    <p class="jtxt"><b>${tot} min</b> sur ${S.budget} · ${libre > 0 ? `il te reste <b>${libre} min</b>` : 'c’est complet !'}</p>
    ${liste.length ? `<ol class="choix">${liste.map((a) => `<li style="--c:${matiere(a.matiere).couleur}"><span class="ico" aria-hidden="true">${TYPES[a.type].ico}</span><span class="txt"><b>${TYPES[a.type].nom}</b> · ${esc(nomAppli(a))}<small>${sansNumero(a) ? '' : `${esc(a.chapitre)} · `}${esc(a.titre)}</small></span><span class="min">${a.min} min</span><button type="button" class="suppr" data-cle="${esc(a.cle)}" aria-label="Retirer ${esc(TYPES[a.type].nom)} ${esc(a.titre)}">✕</button></li>`).join('')}</ol>`
      : '<p class="vnote">Ton menu est vide : ouvre une matière, ou laisse-moi composer ton menu.</p>'}
    ${liste.length && libre > 0 && !plus ? '<p class="vnote">Plus rien ne tient dans le temps qui reste : ton menu est prêt.</p>' : ''}
    ${liste.some((a) => a.type === 'entrainer') ? '<p class="support">✏️ Prépare ton <b>ardoise</b> ou ton <b>cahier</b> : il y a des exercices dans ton menu.</p>' : ''}
    <button type="button" class="btn big lancer" id="lancer" ${bloque ? 'disabled' : ''}>▶ Lancer ma session</button>
    ${B.alerte(S.budget) && !S.engage && S.menu.length ? '<p class="petit rougetxt">Coche « Je m’engage » dans l’étape 1 pour lancer ta session.</p>' : ''}`;
  // Sur téléphone, tablette ou fenêtre étroite : le menu reste en bas de l'écran (jauge + Lancer), et s'ouvre en tiroir.
  let mb = $('#minibarre');
  if (!mb) { mb = document.createElement('div'); mb.id = 'minibarre'; app.append(mb); }
  mb.hidden = !S.budget;
  mb.innerHTML = `<button type="button" class="mbtxt" id="voirmenu" aria-expanded="${document.body.classList.contains('tiroir')}"><span class="jauge mini">${liste.map((a) => `<i style="width:${(a.min / S.budget) * 100}%;background:${matiere(a.matiere).couleur}"></i>`).join('')}</span>
    <span class="mbl"><b>${tot}/${S.budget} min</b> · Mon menu (${liste.length})<span class="chev" aria-hidden="true"></span></span></button>
    <button type="button" class="btn lancer" id="lancer2" ${bloque ? 'disabled' : ''}>▶ Lancer</button>`;
  $('#voirmenu').addEventListener('click', () => { document.body.classList.toggle('tiroir'); menu(); });
  $$('.suppr', z).forEach((b) => b.addEventListener('click', () => { S.menu = S.menu.filter((a) => a.cle !== b.dataset.cle); memoriser(); matieres(); menu(); }));
  const go = () => {
    document.body.classList.remove('tiroir');
    const sess = { niveau: S.niveau, budget: S.budget, menu: B.ordonner(S.menu).map((a) => a.cle), etats: [], i: 0, debut: Date.now(), ecoule: false };
    store.set('session', sess);
    lancer(sess);
  };
  $('#lancer')?.addEventListener('click', go);
  $('#lancer2').addEventListener('click', () => (B.alerte(S.budget) && !S.engage ? ($('#engage')?.focus(), annonce('Coche « Je m’engage » dans l’étape 1.')) : go()));
  $('#lancer2').disabled = !S.menu.length;
}

let annonceT = 0;
function annonce(txt) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = txt; t.classList.add('on');
  clearTimeout(annonceT); annonceT = setTimeout(() => t.classList.remove('on'), 4000);
}

// ───────────────────────────── Session ─────────────────────────────
function sessionEnCours() {
  const s = store.get('session', null);
  if (!s || !Array.isArray(s.menu) || s.i >= s.menu.length) return null;
  if (Date.now() - s.debut > (s.budget + 60) * 60e3) { store.set('session', undefined); return null; }
  const menu = s.menu.map((c) => parCle[c]).filter(Boolean);
  return menu.length ? { ...s, menu: s.menu } : null;
}

// Ce que le cadre d'une activité a le droit de faire : tout ce dont l'appli a besoin, sauf changer la page de l'accueil.
const SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads';
let tick = 0;
const arreterChrono = () => { clearInterval(tick); tick = 0; window.removeEventListener('message', surMessage); };
let surMessage = () => {};

function lancer(sess) {
  arreterChrono();
  $('#toast')?.classList.remove('on');
  document.body.classList.add('en-session');
  document.body.classList.remove('a-accueil');
  // Un chapitre retiré d'une appli entre-temps est simplement ignoré.
  const garde = sess.menu.map((c) => !!parCle[c]);
  sess.i -= garde.slice(0, sess.i).filter((g) => !g).length;
  sess.etats = sess.etats.filter((_, k) => garde[k]);
  sess.menu = sess.menu.filter((_, k) => garde[k]);
  const acts = sess.menu.map((c) => parCle[c]);
  const fin = sess.debut + sess.budget * 60e3;
  const sauver = () => store.set('session', sess);

  function etape() {
    if (sess.i >= acts.length) return terminer(sess);
    const a = acts[sess.i], m = matiere(a.matiere), ap = a.type === 'lien' ? null : appli(a.appli);
    app.innerHTML = `<div class="sess" style="--c:${m.couleur};--f:${m.fond}">
      <div class="barre">
        <div class="info"><span class="etiq">Activité ${sess.i + 1} sur ${acts.length} · ${TYPES[a.type].ico} ${TYPES[a.type].nom}</span>
          <b>${esc(nomAppli(a))} · ${sansNumero(a) ? '' : `${esc(a.chapitre)} · `}${esc(a.titre)}</b></div>
        <ol class="pastilles" aria-label="Mon menu">${acts.map((x, k) => `<li class="${k < sess.i ? (sess.etats[k] === 'passee' ? 'passee' : 'faite') : k === sess.i ? 'cur' : ''}" title="${esc(TYPES[x.type].nom)} · ${esc(x.titre)}">${TYPES[x.type].ico}</li>`).join('')}</ol>
        <div class="temps" role="timer" aria-label="Temps restant" id="temps"></div>
        <button type="button" class="btn" id="suivant">${estBonus(a) ? 'J’ai fini' : sess.i === acts.length - 1 ? 'Finir ma session' : 'Activité suivante'} →</button>
        <button type="button" class="btn ghost" id="stop" aria-label="Arrêter ma session">✕</button>
      </div>
      <div class="msg" id="msg" role="status"></div>
      <div class="scene" id="scene"></div></div>`;
    // Un bonus d'appli est un temps libre, sans fin à lui : « J'ai fini » le compte comme fait.
    $('#suivant').addEventListener('click', () => suivante(sess.etats[sess.i] ? null : a.type === 'bonusapp' ? 'faite' : 'passee'));
    $('#stop').addEventListener('click', confirmerArret);
    const scene = $('#scene');
    // Le cadre ne peut pas emmener l'élève ailleurs que dans l'activité : il ne peut pas changer la page de l'accueil (sandbox),
    // et s'il change lui-même de page (2e chargement), il est refermé et la session continue.
    const cadre = () => {
      scene.innerHTML = `<iframe id="cadre" title="${esc(TYPES[a.type].nom)} : ${esc(a.titre)}" src="${esc(B.adresseActivite(ap, a))}" allow="autoplay; fullscreen; focus-without-user-activation" sandbox="${SANDBOX}"></iframe>`;
      let charges = 0;
      $('#cadre').addEventListener('load', () => { if (++charges > 1) horsActivite(); });
    };
    const horsActivite = () => {
      scene.innerHTML = `<div class="carte"><div class="gros" aria-hidden="true">🧭</div><h2>Oups, cette page n’est pas prévue ici.</h2>
        <p>Ce n’est pas grave ! Ta session continue avec l’activité suivante.</p>
        <button type="button" class="btn big" id="continuer">Continuer →</button></div>`;
      $('#continuer').addEventListener('click', () => suivante(sess.etats[sess.i] || 'passee'));
      $('#continuer').focus();
    };
    if (a.type === 'entrainer') {
      scene.innerHTML = `<div class="carte"><div class="gros" aria-hidden="true">✏️</div><h2>Prépare-toi !</h2>
        <p>Pour cette activité (${esc(ap.activites.entrainer.detail || 'exercices')}), prends <b>${esc(ap.activites.entrainer.support || 'ton ardoise ou ton cahier')}</b>.</p>
        <button type="button" class="btn big" id="pret">C’est prêt, j’y vais !</button></div>`;
      $('#pret').addEventListener('click', cadre);
      $('#pret').focus();
    } else if (a.type === 'lien') {
      const b = BONUS.find((x) => x.id === a.chapitre);
      scene.innerHTML = `<div class="carte"><div class="gros" aria-hidden="true">${b?.ico || '⭐'}</div><h2>${esc(a.titre)}</h2>${b?.info ? `<p>${esc(b.info)}</p>` : ''}
        <p><a class="btn big" href="${esc(b?.url || '#')}" target="_blank" rel="noopener" id="ouvrir">Ouvrir ↗</a></p>
        <p class="vnote">Le bonus s’ouvre dans un nouvel onglet. Quand tu as fini, reviens ici et clique sur « J’ai fini ».</p></div>`;
      $('#ouvrir').addEventListener('click', () => { sess.etats[sess.i] = 'faite'; sauver(); });
    } else cadre();
    majTemps();
  }

  function suivante(etat) {
    const a = acts[sess.i];
    if (etat === 'faite' || (!etat && sess.etats[sess.i] === 'faite')) store.marquerFait(a.cle);
    sess.etats[sess.i] = etat || sess.etats[sess.i] || 'faite';
    sess.i++;
    if (sess.ecoule) sess.i = acts.length; // temps écoulé : on s'arrête après l'activité en cours
    sauver();
    etape();
  }

  function majTemps() {
    const z = $('#temps');
    if (!z) return;
    const r = fin - Date.now();
    z.textContent = `⏱ ${B.chrono(r)}`;
    z.classList.toggle('bientot', r <= 60e3 && r > 0);
    z.classList.toggle('fini', r <= 0);
    if (r <= 0 && !sess.ecoule) { sess.ecoule = true; sauver(); }
    if (sess.ecoule) {
      const msg = $('#msg');
      if (msg && !msg.textContent) msg.innerHTML = '⏰ <b>Le temps est écoulé !</b> Termine ce que tu fais (bouton « Terminer » de l’activité), et ta session s’arrêtera.';
    }
  }

  function confirmerArret() {
    const msg = $('#msg');
    msg.innerHTML = '<span>Tu veux vraiment arrêter ta session ?</span> <button type="button" class="btn" id="oui">Oui, j’arrête</button> <button type="button" class="btn ghost" id="non">Non, je continue</button>';
    $('#oui').addEventListener('click', () => { sess.arret = true; for (let k = sess.i; k < acts.length; k++) sess.etats[k] ||= null; sess.i = acts.length; sauver(); terminer(sess); });
    $('#non').addEventListener('click', () => { msg.innerHTML = ''; majTemps(); });
    $('#non').focus();
  }

  // L'appli prévient quand l'élève a cliqué sur « Terminer » (voir hub.js dans chaque appli).
  surMessage = (e) => {
    const cadre = $('#cadre'), ap = appli(acts[sess.i]?.appli);
    // Seulement le cadre de l'activité en cours, ET l'adresse exacte du site de son appli.
    if (!cadre || !messageOk(e, cadre.contentWindow, ap?.origine)) return;
    if (e.data.type === 'fini') suivante('faite');
  };
  window.addEventListener('message', surMessage);
  tick = setInterval(majTemps, 1000);
  etape();
}

function terminer(sess) {
  arreterChrono();
  store.set('session', undefined);
  document.body.classList.remove('en-session', 'a-accueil');
  const acts = sess.menu.map((c) => parCle[c]);
  const min = Math.max(1, Math.round((Date.now() - sess.debut) / 60e3));
  const etat = (k) => sess.etats[k] === 'faite' ? ['faite', '✓', 'Fait'] : sess.etats[k] === 'passee' ? ['passee', '⏭', 'Passé'] : ['reste', '⏳', 'Pour la prochaine fois'];
  const faites = acts.filter((_, k) => sess.etats[k] === 'faite').length;
  app.innerHTML = `<section class="fin">
    <h1>${faites ? 'Bravo, ta session est terminée ! 🎉' : 'Ta session est terminée.'}</h1>
    <p class="lead">Tu as travaillé <b>${min} minute${min > 1 ? 's' : ''}</b>${faites ? ` et terminé <b>${faites} activité${faites > 1 ? 's' : ''}</b> sur ${acts.length}` : ''}.</p>
    <ul class="bilan">${acts.map((a, k) => { const [c, i, t] = etat(k); return `<li class="${c}"><span class="ico" aria-hidden="true">${i}</span><span><b>${TYPES[a.type].nom}</b> · ${esc(nomAppli(a))} · ${esc(a.titre)}</span><span class="et">${t}</span></li>`; }).join('')}</ul>
    ${B.alerte(sess.budget) ? `<div class="sans-ecran"><div class="aico" aria-hidden="true">📵</div><div><h2>Maintenant, écrans éteints jusqu’à ${B.heureSansEcran(new Date())}</h2>
      <p>C’est ton engagement : 3 heures sans télévision, tablette, téléphone, console ni ordinateur. Lis un livre, joue dehors, dessine, aide à la maison…</p></div></div>`
      : '<div class="pause"><div class="aico" aria-hidden="true">🌿</div><p>Bien joué ! Ferme l’écran et fais une vraie pause avant de recommencer.</p></div>'}
    <div class="actions"><button type="button" class="btn big" id="retour">Revenir à l’accueil</button></div></section>`;
  $('#retour').addEventListener('click', () => { S.engage = false; accueil(); });
  $('#retour').focus();
}

accueil();
