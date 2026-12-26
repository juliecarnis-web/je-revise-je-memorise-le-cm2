// Tests de la logique « budget temps » et du catalogue : node tests/run.mjs
import assert from 'node:assert/strict';
import { MATIERES, toutesActivites } from '../public/js/catalogue.js';
import { BONUS } from '../public/js/bonus.js';
import * as B from '../public/js/budget.js';
import { valide, bonusValides } from '../public/js/chapitres.js';
import { convertir } from '../public/js/store.js';
import { readFileSync } from 'node:fs';

// Les chapitres viennent des applis en ligne ; pour les tests, on prend ceux des 3 applis (tests/chapitres-test.json).
const CHAP = JSON.parse(readFileSync(new URL('./chapitres-test.json', import.meta.url)));
for (const m of MATIERES) for (const a of m.applis) if (CHAP[a.id]) a.chapitres = CHAP[a.id];

let n = 0;
const t = (nom, f) => { f(); n++; console.log('✓', nom); };
const acts = toutesActivites(MATIERES, BONUS);
const seed = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

t('catalogue : clés uniques, durées positives, adresses présentes', () => {
  assert.equal(new Set(acts.map((a) => a.cle)).size, acts.length);
  for (const a of acts) assert.ok(a.min > 0 && Number.isInteger(a.min), a.cle);
  for (const m of MATIERES) for (const ap of m.applis.filter((x) => !x.bientot)) {
    assert.match(ap.url, /^https:\/\/[a-z0-9-]+\.vercel\.app\/$/, ap.id);
    for (const ty of ['apprendre', 'reviser', 'entrainer']) assert.ok(ap.activites[ty]?.min > 0, `${ap.id} ${ty}`);
    if (ap.chapitres) assert.equal(new Set(ap.chapitres.map((c) => c[0])).size, ap.chapitres.length, ap.id);
  }
  const ids = MATIERES.flatMap((m) => m.applis.map((a) => a.id));
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 13, '13 domaines');
});

t('chapitres reçus : forme vérifiée avant d’être acceptée', () => {
  for (const c of Object.values(CHAP)) assert.ok(valide(c));
  assert.ok(!valide([]));
  assert.ok(!valide('<img onerror=…>'));
  assert.ok(!valide([['00']]));
  assert.ok(!valide([['00', 3]]));
  assert.ok(!valide([['', 'Titre']]));
  assert.ok(!valide(Array.from({ length: 201 }, (_, i) => [String(i), 't'])));
});

t('une appli dont les chapitres ne sont pas encore arrivés est simplement ignorée', () => {
  const m = [{ id: 'x', applis: [{ id: 'y', activites: { reviser: { min: 4 } } }] }];
  assert.deepEqual(toutesActivites(m), []);
});

t('5 minutes : jamais deux activités ; seuls calcul posé, problèmes et géométrie ont des exercices trop longs', () => {
  const possibles = acts.filter((a) => a.min <= 5);
  assert.ok(possibles.some((a) => a.type === 'apprendre') && possibles.some((a) => a.type === 'reviser') && possibles.some((a) => a.type === 'entrainer'));
  for (const a of possibles) for (const b of possibles) if (a !== b) assert.ok(!B.tient([a], 5, b), `${a.cle} + ${b.cle}`);
  // décision du 16/12 : exercices de compréhension, histoire, géographie et EMC possibles dès 5 min
  for (const ap of ['comprehension', 'histoire', 'geographie', 'emc']) assert.ok(acts.filter((a) => a.appli === ap && a.type === 'entrainer').every((a) => a.min <= 5), ap);
  // calcul posé (6 min) et problèmes (6 min) restent trop longs pour 5 min
  for (const ap of ['calcul-pose', 'problemes', 'geometrie']) assert.ok(acts.filter((a) => a.appli === ap && a.type === 'entrainer').every((a) => a.min > 5), ap);
});

t('basculer : ajout, retrait, refus si ça ne tient pas', () => {
  const [a, b] = acts.filter((x) => x.min === 4);
  let m = B.basculer([], 5, a);
  assert.deepEqual(m, [a]);
  assert.deepEqual(B.basculer(m, 5, b), [a]);
  assert.deepEqual(B.basculer(m, 5, a), []);
});

t('ajuster : réduire le temps garde les premières activités qui tiennent', () => {
  const m = acts.filter((x) => x.appli === 'calcul-mental' && x.chapitre === '03');
  assert.equal(B.total(m), 11);
  assert.deepEqual(B.ajuster(m, 10).map((x) => x.type), ['apprendre', 'reviser']);
});

t('ordonner : apprendre → réviser → s’entraîner → bonus', () => {
  const m = [acts.find((x) => x.type === 'entrainer'), acts.find((x) => x.type === 'reviser'), acts.find((x) => x.type === 'apprendre')];
  assert.deepEqual(B.ordonner(m).map((x) => x.type), ['apprendre', 'reviser', 'entrainer']);
});

t('suggérer : toujours dans le temps, jamais vide, sans doublon (2 000 tirages)', () => {
  for (const budget of B.DUREES) for (let s = 1; s <= 500; s++) {
    const m = B.suggerer(acts, budget, { rng: seed(s) });
    assert.ok(m.length >= 1, `vide à ${budget} min`);
    assert.ok(B.total(m) <= budget, `${B.total(m)} > ${budget}`);
    assert.equal(new Set(m.map((a) => a.cle)).size, m.length);
    assert.deepEqual(m, B.ordonner(m));
  }
});

t('suggérer : à 15 min, une notion complète (leçon + QCM + exercices) le plus souvent', () => {
  let complet = 0;
  for (let s = 1; s <= 200; s++) {
    const m = B.suggerer(acts, 15, { rng: seed(s) });
    const ch = m[0];
    if (['apprendre', 'reviser', 'entrainer'].every((ty) => m.some((a) => a.appli === ch.appli && a.chapitre === ch.chapitre && a.type === ty))) complet++;
  }
  assert.ok(complet > 150, `${complet}/200`);
});

t('suggérer : les activités récentes passent après les autres', () => {
  const recentes = new Set(acts.filter((a) => a.appli === 'calcul-mental').map((a) => a.cle));
  for (let s = 1; s <= 50; s++) {
    const m = B.suggerer(acts, 10, { rng: seed(s), recentes });
    assert.ok(m.every((a) => !recentes.has(a.cle)), m.map((a) => a.cle).join());
  }
});

t('alerte temps d’écran : seulement au-delà de 15 minutes', () => {
  assert.deepEqual(B.DUREES.map(B.alerte), [false, false, false, true]);
});

t('heure sans écran : + 3 h, format français', () => {
  assert.equal(B.heureSansEcran(new Date(2026, 11, 9, 18, 5)), '21 h 05');
  assert.equal(B.heureSansEcran(new Date(2026, 11, 9, 22, 30)), '1 h 30');
});

t('chrono', () => {
  assert.equal(B.chrono(65_000), '1:05');
  assert.equal(B.chrono(-3), '0:00');
  assert.equal(B.chrono(600_000), '10:00');
});

t('adresse d’une activité : mode accueil + démarrage direct', () => {
  const ap = MATIERES.find((m) => m.id === 'maths').applis[0];
  const a = acts.find((x) => x.appli === ap.id && x.chapitre === '03' && x.type === 'reviser');
  assert.equal(B.adresseActivite(ap, a), `${ap.url}?hub=1#reviser?n=03&auto=1&q=8`);
  assert.equal(B.adresseActivite({ ...ap, url: 'https://x.app/?v=2' }, a), 'https://x.app/?v=2&hub=1#reviser?n=03&auto=1&q=8');
});

t('bonus reçus d’une appli : forme vérifiée', () => {
  assert.ok(bonusValides([]));
  assert.ok(bonusValides([['tables', 'S’entraîner sur les tables', 'Grille, défi']]));
  assert.ok(!bonusValides([['tables', 'Titre']]));
  assert.ok(!bonusValides([['../x', 'Titre', '']]));
  assert.ok(!bonusValides([['tables', '', '']]));
  assert.ok(!bonusValides('x'));
});

t('bonus d’appli : activité de 5 min, ouverte à l’adresse #id, hors des menus proposés', () => {
  const m = [{ id: 'maths', applis: [{ id: 'cm', url: 'https://cm.vercel.app/', chapitres: [['00', 'Ch']], activites: { reviser: { min: 4, q: 8 } }, bonus: [['tables', 'Tables', 'Défi']] }] }];
  const a = toutesActivites(m).find((x) => x.type === 'bonusapp');
  assert.equal(a.cle, 'cm|tables|bonusapp');
  assert.equal(a.min, 5);
  assert.equal(B.adresseActivite(m[0].applis[0], a), 'https://cm.vercel.app/?hub=1#tables');
  assert.deepEqual(B.ordonner([a, toutesActivites(m)[0]]).map((x) => x.type), ['reviser', 'bonusapp']);
});

t('anciens codes de Compréhension (01 à 08 → 0 à 7) : menu, session, « déjà fait », liste ; les autres applis gardent les leurs', () => {
  const d = { menu: ['comprehension|04|reviser', 'comprehension|3|reviser', 'orthographe|04|reviser'], session: { i: 1, menu: ['comprehension|01|apprendre', 'comprehension|08|entrainer'] },
    faits: { 'comprehension|04|reviser': 50, 'comprehension|3|reviser': 20, 'comprehension|05|apprendre': 7, 'histoire|04|reviser': 9 }, 'chap:comprehension': { chapitres: [['01', 'A'], ['08', 'H']] }, 'chap:histoire': { chapitres: [['01', 'B']] } };
  assert.equal(convertir(d), true);
  assert.deepEqual(d.menu, ['comprehension|3|reviser', 'orthographe|04|reviser']);
  assert.deepEqual(d.session, { i: 1, menu: ['comprehension|0|apprendre', 'comprehension|7|entrainer'] });
  assert.deepEqual(d.faits, { 'comprehension|3|reviser': 50, 'comprehension|4|apprendre': 7, 'histoire|04|reviser': 9 });
  assert.deepEqual([d['chap:comprehension'].chapitres, d['chap:histoire'].chapitres], [[['0', 'A'], ['7', 'H']], [['01', 'B']]]);
  assert.equal(convertir(d), false, 'une seconde fois ne change rien');
  assert.equal(convertir({}), false);
});

console.log(`\n${n} tests réussis.`);
