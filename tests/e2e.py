# Parcours complet de l'accueil, avec un faux « site unique » sur une AUTRE adresse que l'accueil
# (essai/ : catalogue.json + copies des applis), comme en ligne.
# Préparer : assembler.sh /tmp/essai http://127.0.0.1:8941/essai/ ; python3 serveur.py /tmp/essai 8941
# Lancer : python3 tests/e2e.py http://localhost:8941/
import sys, re
from playwright.sync_api import sync_playwright, expect

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
SHOTS = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
errors = []
ok = 0
def check(nom, cond=True):
    global ok
    assert cond, nom
    ok += 1
    print('✓', nom)

def watch(page):
    page.on('pageerror', lambda e: errors.append(f'pageerror: {e}'))
    page.on('console', lambda m: m.type == 'error' and errors.append(f'console: {m.text}'))

def vider(p, contenu=None):
    # Mémoire vidée sur une page où l'accueil ne tourne pas : rien ne peut la réécrire avant le chargement.
    p.goto(URL + 'js/sites.js'); p.evaluate('(c) => { localStorage.clear(); if (c) localStorage.setItem("cm2-je-revise-v1", c); }', contenu); p.goto(URL)

def fresh(ctx, classe='cm2'):
    p = ctx.new_page(); watch(p); vider(p)
    if classe: p.click(f'.niv[data-n="{classe}"]')
    return p

SD = {'calcul-mental': 'maths', 'calcul-pose': 'maths', 'emc': 'hge', 'histoire': 'hge', 'geographie': 'hge', 'orthographe': 'francais', 'edl': 'francais', 'comprehension': 'francais', 'problemes': 'maths', 'numeration': 'maths', 'geometrie': 'maths', 'grandeurs': 'maths', 'vocabulaire': 'francais'}
APPS = list(SD)
def ouvrir(p, cle):
    """Déplie la matière puis le domaine de l'activité (si besoin)."""
    if p.locator(f'.act[data-cle="{cle}"]').count(): return
    app = cle.split('|')[0]
    if p.locator(f'.sdhead[data-sd="{app}"]').count() == 0: p.click(f'.mhead[data-m="{SD[app]}"]')
    p.locator(f'button.sdhead[data-sd="{app}"], .act[data-cle="{cle}"]').first.wait_for(timeout=20000)
    if p.locator(f'.act[data-cle="{cle}"]').count() == 0: p.click(f'.sdhead[data-sd="{app}"]')
    p.locator(f'.act[data-cle="{cle}"]').wait_for(timeout=20000)

def hub_activity(page):
    return page.locator('.barre .etiq').inner_text()

with sync_playwright() as pw:
    br = pw.chromium.launch()
    ctx = br.new_context(viewport={'width': 1280, 'height': 860})
    page = fresh(ctx)

    # ── Étape 1 : durée et alerte
    check('étape 2 inactive tant que le temps n’est pas choisi', page.locator('.mhead').first.is_disabled())
    page.click('.duree[data-d="20"]')
    expect(page.locator('.alerte')).to_be_visible()
    # Les chapitres arrivent des applis (cadres invisibles), puis sont gardés en mémoire.
    page.wait_for_function("() => APPS.every((a) => JSON.parse(localStorage.getItem('cm2-je-revise-v1') || '{}')['chap:' + a])".replace('APPS', str(APPS)), timeout=30000)
    check('chapitres des 13 applis reçus et gardés en mémoire', True)
    page.click('.mhead[data-m="hge"]')
    check('HGE : Histoire, Géographie et EMC disponibles', page.locator('.mat.ouvert button.sdhead').count() == 3)
    page.click('.sdhead[data-sd="emc"]')
    check('chapitres EMC reçus de l’appli', 'Citoyenneté numérique' in page.locator('#matieres').inner_text())
    page.wait_for_function("() => !document.querySelector('iframe')", timeout=40000)
    check('cadres invisibles tous retirés', True)
    page.click('.mhead[data-m="hge"]')
    check('alerte 20 min affichée avec l’heure sans écran', re.search(r'jusqu’à \d+ h \d\d', page.locator('.alerte').inner_text()) is not None)
    page.click('#suggere')
    check('menu proposé à 20 min, dans le temps', 0 < len(page.locator('.choix li').all()))
    check('lancer bloqué tant que l’engagement n’est pas coché', page.locator('#lancer').is_disabled())
    page.check('#engage')
    check('lancer possible après l’engagement', page.locator('#lancer').is_enabled())
    page.screenshot(path=f'{SHOTS}/accueil-20min.png', full_page=True)

    # ── 10 min : composer à la main
    page.click('.duree[data-d="10"]')
    check('pas d’alerte à 10 min', page.locator('.alerte').count() == 0)
    for b in page.locator('.choix .suppr').all(): page.locator('.choix .suppr').first.click()
    check('menu vidé', page.locator('.choix li').count() == 0)
    page.click('.mhead[data-m="maths"]')
    check('maths : 6 domaines fermés au départ', page.locator('.sdhead[data-sd]').count() == 6 and page.locator('.act').count() == 0)
    page.click('.sdhead[data-sd="calcul-mental"]')
    check('calcul mental ouvert : 9 chapitres', page.locator('.chap').count() == 9)
    page.click('.act[data-cle="calcul-mental|03|apprendre"]')
    page.click('.act[data-cle="calcul-mental|03|reviser"]')
    check('jauge 8 min sur 10', '8 min' in page.locator('.jtxt').inner_text())
    page.click('.sdhead[data-sd="calcul-pose"]')
    check('un seul domaine ouvert à la fois', page.locator('.chap').count() == 10)
    check('exercices de calcul posé (6 min) grisés', page.locator('.act[data-cle="calcul-pose|0|entrainer"]').is_disabled())
    page.click('.sdhead[data-sd="calcul-mental"]')
    check('exercices de calcul mental (3 min) grisés aussi (8 + 3 > 10)', page.locator('.act[data-cle="calcul-mental|03|entrainer"]').is_disabled())
    page.click('.mhead[data-m="hge"]'); page.click('.sdhead[data-sd="emc"]')
    page.screenshot(path=f'{SHOTS}/accueil-hge.png', full_page=True)
    check('EMC exercices (8 min) grisés', page.locator('.act[data-cle="emc|00|entrainer"]').is_disabled())
    page.click('.mhead[data-m="francais"]')
    check('Français : 4 domaines (Orthographe, Étude de la langue, Vocabulaire, Compréhension) + Dictées et Littérature « Bientôt »', page.locator('.mat.ouvert .sd:not(.bientot)').count() == 4 and page.locator('.mat.ouvert .sd.bientot').count() == 2)
    page.click('.mhead[data-m="maths"]')
    check('Maths : 6 domaines, tous disponibles', page.locator('.mat.ouvert .sd').count() == 6 and page.locator('.mat.ouvert .sd.bientot').count() == 0)
    page.screenshot(path=f'{SHOTS}/accueil-maths.png', full_page=True)
    page.click('.mhead[data-m="bonus"]')
    check('Bonus : outils des applis proposés', page.locator('.act.t-bonusapp').count() >= 1)
    page.click('.mhead[data-m="maths"]'); page.click('.sdhead[data-sd="calcul-mental"]')
    page.screenshot(path=f'{SHOTS}/accueil-10min.png', full_page=True)

    page.mouse.wheel(0, 1500); page.wait_for_timeout(300)
    box = page.locator('.monmenu').bounding_box()
    check('ordinateur : le menu suit le défilement', box and 0 <= box['y'] < 200)
    page.screenshot(path=f'{SHOTS}/accueil-defile.png')
    # ── Session : leçon puis QCM de calcul mental
    page.click('#lancer')
    expect(page.locator('.barre')).to_be_visible()
    check('activité 1 = Apprendre', 'Activité 1 sur 2' in hub_activity(page) and 'Apprendre' in hub_activity(page))
    fr = page.frame_locator('#cadre')
    expect(fr.locator('.lhead h1')).to_contain_text('Estimation')
    check('la leçon démarre directement, sans en-tête de l’appli', fr.locator('.site-header').is_hidden())
    check('3 étapes seulement (pas « À toi de jouer »)', fr.locator('.lstep').count() == 3)
    page.screenshot(path=f'{SHOTS}/session-lecon.png')
    for _ in range(40):
        if 'Activité 2' in hub_activity(page): break
        if fr.locator('#step').count(): fr.locator('#step').click()
        elif fr.locator('#next').count(): fr.locator('#next').click()
        page.wait_for_timeout(150)
    check('« J’ai fini ma leçon » fait passer à l’activité 2', 'Activité 2 sur 2' in hub_activity(page) and 'Réviser' in hub_activity(page))
    fr = page.frame_locator('#cadre')
    expect(fr.locator('.prog .tag').first).to_have_text('1 / 8')
    check('QCM de 8 questions lancé directement', True)
    for _ in range(8):
        fr.locator('.choice').first.click()
        fr.locator("[data-next]").click()
        page.wait_for_timeout(100)
    expect(fr.locator('a.btn.big[href="#accueil"]')).to_be_visible()
    fr.locator('a.btn.big[href="#accueil"]').click()
    expect(page.locator('.fin')).to_be_visible()
    check('écran de fin : 2 activités faites', page.locator('.bilan li.faite').count() == 2)
    check('pas de message « sans écran » pour 10 min', page.locator('.sans-ecran').count() == 0)
    page.screenshot(path=f'{SHOTS}/fin-10min.png', full_page=True)
    page.click('#retour')
    check('retour à l’accueil, activités marquées ✓', page.locator('.act[data-cle="calcul-mental|03|reviser"] .coche').count() == 1)

    # ── Démarrage direct dans les autres applis
    def start(cles, budget, pret=False):
        p = fresh(ctx)
        p.click(f'.duree[data-d="{budget}"]')
        if budget > 15: p.check('#engage')
        for c in cles:
            ouvrir(p, c)
            try: p.click(f'.act[data-cle="{c}"]', timeout=8000)
            except Exception:
                p.screenshot(path=f'{SHOTS}/echec.png', full_page=True); print('ÉCHEC', c, p.locator('#app').inner_text()[:1500]); raise
        p.click('#lancer')
        return p
    p = start(['calcul-pose|3|reviser', 'calcul-pose|3|entrainer'], 10)
    fr = p.frame_locator('#cadre')
    expect(fr.locator('.prog .tag').first).to_have_text('1 / 6')
    check('calcul posé : QCM de 6 questions lancé', True)
    p.click('#suivant')
    check('activité passée → écran « Prépare-toi » avant les exercices', 'Prépare-toi' in p.locator('.carte').inner_text() and 'ardoise' in p.locator('.carte').inner_text())
    p.screenshot(path=f'{SHOTS}/session-prepare.png')
    p.click('#pret')
    fr = p.frame_locator('#cadre')
    expect(fr.locator('.calc-line')).to_contain_text('Pose et effectue')
    check('calcul posé : 3 opérations à poser', fr.locator('.prog .tag').first.inner_text() == '1 / 3')
    p.screenshot(path=f'{SHOTS}/session-calcul-pose.png')
    p.close()

    p = start(['emc|02|apprendre', 'emc|02|reviser', 'emc|02|entrainer'], 20)
    fr = p.frame_locator('#cadre')
    expect(fr.locator('.lhead h1')).to_contain_text('Droits et devoirs')
    check('EMC : leçon lancée', fr.locator('.lstep').count() == 3)
    p.click('#suivant'); p.click('#suivant')
    check('EMC exercices : il faut le cahier', 'cahier' in p.locator('.carte').inner_text())
    p.click('#pret')
    fr = p.frame_locator('#cadre')
    expect(fr.locator('.prog .tag').first).to_have_text('1 / 2')
    check('EMC : 2 exercices (5 min)', True)
    # temps écoulé simulé
    p.evaluate("""() => { const s = JSON.parse(localStorage.getItem('cm2-je-revise-v1')); s.session.debut -= 21*60e3; localStorage.setItem('cm2-je-revise-v1', JSON.stringify(s)); }""")
    p.reload()
    check('session en cours proposée après rechargement', p.locator('#reprendre').count() == 1)
    p.click('#reprendre')
    p.wait_for_timeout(1300)
    check('temps écoulé : chrono rouge et message', 'fini' in p.locator('#temps').get_attribute('class') and 'écoulé' in p.locator('#msg').inner_text())
    p.screenshot(path=f'{SHOTS}/session-temps-ecoule.png')
    p.click('#suivant')
    expect(p.locator('.fin')).to_be_visible()
    check('20 min : écran « écrans éteints jusqu’à… »', p.locator('.sans-ecran').count() == 1)
    p.screenshot(path=f'{SHOTS}/fin-20min.png', full_page=True)
    p.close()

    # ── Les 5 nouvelles applis : leçon, QCM et exercices démarrent directement
    for app, ch in [('histoire', '03'), ('geographie', '01'), ('orthographe', '04'), ('edl', '09'), ('comprehension', '03')]:
        p = start([f'{app}|{ch}|apprendre', f'{app}|{ch}|reviser', f'{app}|{ch}|entrainer'], 20)
        fr = p.frame_locator('#cadre')
        expect(fr.locator('.lhead h1')).to_be_visible(timeout=15000)
        ok_l = fr.locator('.lstep').count() == 3
        p.click('#suivant')
        expect(fr.locator('.prog .tag').first).to_have_text('1 / 8', timeout=15000)
        p.click('#suivant'); p.click('#pret')
        fr = p.frame_locator('#cadre')
        expect(fr.locator('.prog .tag').first).to_be_visible(timeout=15000)
        n = fr.locator('.prog .tag').first.inner_text()
        check(f'{app} : leçon (3 étapes), QCM de 8 questions, exercices ({n})', ok_l and n.startswith('1 / '))
        p.screenshot(path=f'{SHOTS}/session-{app}.png')
        p.close()

    # ── Bonus des applis : classés par matière et domaine, ouverts dans le cadre
    p = fresh(ctx)
    p.wait_for_function("() => ['calcul-mental','numeration','vocabulaire'].every((a) => (JSON.parse(localStorage.getItem('cm2-je-revise-v1') || '{}')['chap:' + a] || {}).bonus)", timeout=30000)
    p.click('.duree[data-d="10"]'); p.click('.mhead[data-m="bonus"]')
    txt = p.locator('.mat.ouvert').inner_text()
    check('Bonus : groupes Maths et Français, avec Calcul mental, Numération, Géométrie et Vocabulaire', all(x in txt for x in ['Maths', 'Français', 'Calcul mental', 'Numération', 'Géométrie', 'Manipuler les solides', 'Vocabulaire', 'S’entraîner sur les tables', 'Dictée de mots']))
    check('Bonus : 7 outils proposés, 5 min chacun', p.locator('.act.t-bonusapp').count() == 7)
    p.screenshot(path=f'{SHOTS}/accueil-bonus.png', full_page=True)
    p.click('.act[data-cle="calcul-mental|tables|bonusapp"]'); p.click('.act[data-cle="vocabulaire|dictee|bonusapp"]')
    check('2 bonus = 10 min, menu complet', '10 min' in p.locator('.jtxt').inner_text())
    p.click('#lancer')
    fr = p.frame_locator('#cadre')
    expect(fr.locator('body')).to_contain_text('table', timeout=15000)
    check('bonus « tables » ouvert dans le cadre, bouton « J’ai fini »', 'J’ai fini' in p.locator('#suivant').inner_text())
    p.screenshot(path=f'{SHOTS}/session-bonus-tables.png')
    p.click('#suivant')
    fr = p.frame_locator('#cadre')
    expect(fr.locator('body')).to_contain_text('Dictée', timeout=15000)
    check('bonus « Dictée de mots » ouvert', True)
    p.screenshot(path=f'{SHOTS}/session-bonus-dictee.png')
    p.click('#suivant')
    expect(p.locator('.fin')).to_be_visible()
    check('les 2 bonus comptent comme faits', p.locator('.bilan li.faite').count() == 2)
    p.close()


    # ── Classe (niveau)
    p = fresh(ctx, classe=None)
    check('1re visite : « En quelle classe es-tu ? », sans les étapes', p.locator('.niv').count() == 5 and p.locator('.duree').count() == 0)
    check('seul le CM2 est ouvert ; CP, CE1, CE2, CM1 : « Bientôt »', p.locator('.niv:not([disabled])').count() == 1 and p.locator('.niv[data-n="cm2"]').is_enabled() and p.locator('.niv[disabled]').count() == 4 and p.locator('.niv[data-n="cm1"]').inner_text().count('Bientôt') == 1)
    check('titre sans classe tant qu’elle n’est pas choisie', p.title() == 'Je révise, je mémorise')
    p.screenshot(path=f'{SHOTS}/classe-choix.png', full_page=True)
    p.click('.niv[data-n="cm2"]')
    check('CM2 choisi : titre « le CM2 », étapes affichées', p.title() == 'Je révise, je mémorise le CM2' and p.locator('.duree').count() == 4 and 'Ma classe : CM2' in p.locator('.maclasse').inner_text())
    p.click('#changerNiv')
    check('« Changer de classe » rouvre le choix, CM2 sélectionné', p.locator('.niv[data-n="cm2"][aria-pressed="true"]').count() == 1)
    p.click('#garderNiv')
    check('« Je reste en CM2 » revient à l’accueil', p.locator('.duree').count() == 4)
    p.reload()
    check('la classe est retenue', p.locator('.duree').count() == 4 and p.locator('.niv').count() == 0)
    p.close()

    # Un élève d'avant (sans classe enregistrée) arrive en CM2, avec ses « déjà fait », son menu et son temps.
    p = ctx.new_page(); watch(p)
    import json, time
    vider(p, json.dumps({ 'budget': 10, 'menu': ['histoire|03|reviser'], 'faits': { 'emc|02|reviser': int(time.time() * 1000) - 86400000 } }))
    p.wait_for_function("() => JSON.parse(localStorage.getItem('cm2-je-revise-v1')).niveau === 'cm2'")
    check('élève d’avant : directement en CM2, sans choisir', p.locator('.niv').count() == 0 and p.locator('.duree[data-d="10"][aria-pressed="true"]').count() == 1)
    p.wait_for_selector('.choix li', timeout=30000)
    check('élève d’avant : son menu est retrouvé', p.locator('.choix li').count() == 1 and 'Histoire' in p.locator('.choix').inner_text())
    ouvrir(p, 'emc|02|reviser')
    check('élève d’avant : ses « ✓ déjà fait » sont retrouvés', p.locator('.act[data-cle="emc|02|reviser"] .coche').count() == 1)
    p.close()

    # Un faux CM1 (Numération seule) publié par le site : il s'ouvre, et ses activités ne se mélangent pas à celles du CM2.
    import json
    cat = json.load(open(__file__.rsplit('/', 1)[0] + '/catalogue-test.json'))
    cm1 = next(n for n in cat['niveaux'] if n['id'] == 'cm1')
    next(a for m in cm1['matieres'] for a in m['applis'] if a['id'] == 'numeration')['url'] = 'cm1/numeration/'
    p = ctx.new_page(); watch(p)
    p.route('**/essai/catalogue.json', lambda r: r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps(cat)))
    vider(p)
    p.wait_for_selector('.niv[data-n="cm1"]:not([disabled])', timeout=15000)
    check('faux CM1 publié par le site : le bouton CM1 s’ouvre tout seul', p.locator('.niv:not([disabled])').count() == 2)
    p.click('.niv[data-n="cm2"]'); p.click('.duree[data-d="10"]')
    ouvrir(p, 'numeration|1|reviser'); p.click('.act[data-cle="numeration|1|reviser"]')
    p.click('#changerNiv'); p.click('.niv[data-n="cm1"]')
    check('CM1 : titre « le CM1 », menu vide (chaque classe a le sien)', p.title() == 'Je révise, je mémorise le CM1' and p.locator('.choix li').count() == 0)
    p.click('.mhead[data-m="maths"]')
    p.wait_for_selector('.act[data-cle="numeration@cm1|1|reviser"]', timeout=30000)
    check('CM1 : seulement Numération ouverte (les autres « Bientôt »), avec des codes à part (« numeration@cm1 »)', p.locator('.mat.ouvert .sd:not(.bientot)').count() == 1 and p.locator('.act[data-cle^="numeration|"]').count() == 0)
    p.click('.act[data-cle="numeration@cm1|1|reviser"]')
    p.click('#lancer')
    fr = p.frame_locator('#cadre')
    expect(fr.locator('.prog .tag').first).to_have_text('1 / 8', timeout=15000)
    check('CM1 : le QCM s’ouvre dans l’appli de CM1', '/essai/cm1/numeration/' in p.locator('#cadre').get_attribute('src'))
    p.click('#stop'); p.click('#oui'); p.click('#retour')
    p.click('#changerNiv'); p.click('.niv[data-n="cm2"]')
    check('retour en CM2 : son menu est retrouvé', p.locator('.choix li').count() == 1 and 'Numération' in p.locator('.choix').inner_text())
    d = p.evaluate("JSON.parse(localStorage.getItem('cm2-je-revise-v1'))")
    check('mémoire : « menu » (CM2, nom d’avant) et « menu@cm1 » séparés', d['menu'] == ['numeration|1|reviser'] and d['menu@cm1'] == ['numeration@cm1|1|reviser'])
    p.close()

    # ── Applis « Bientôt » du site : affichées avec leur logo, grisées, sans activité
    p = fresh(ctx)
    p.click('.duree[data-d="10"]')
    p.wait_for_function("() => JSON.parse(localStorage.getItem('cm2-je-revise-v1') || '{}')['site:cycle3']", timeout=15000)
    p.wait_for_timeout(500)
    p.click('.mhead[data-m="francais"]')
    b = p.locator('.mat.ouvert .sd.bientot')
    srcs = [x.get_attribute('src') for x in p.locator('.mat.ouvert .sd.bientot img').all()]
    check('Français : Dictées et Littérature « Bientôt », avec le logo du site', b.count() == 2 and all('/essai/logos/' in x for x in srcs) and 'Dictées' in b.first.inner_text() and p.locator('.mat.ouvert .sd.bientot .act').count() == 0)
    p.click('.mhead[data-m="sciences"]')
    check('Sciences : « Bientôt » avec le logo du site', p.locator('.mat.ouvert .sd.bientot img[src$="/essai/logos/sciences.png"]').count() == 1)
    check('Arts : Musique et Histoire des arts « Bientôt »', p.locator('.mhead[data-m="arts"]').count() == 1 and 'Musique' in p.locator('.mhead[data-m="arts"]').inner_text())
    p.screenshot(path=f'{SHOTS}/accueil-bientot.png', full_page=True)
    p.close()

    # ── Sécurité du cadre : il ne peut ni changer la page de l'accueil, ni emmener l'élève ailleurs.
    p = start(['emc|02|reviser', 'histoire|03|reviser'], 10)
    fr = p.frame_locator('#cadre')
    expect(fr.locator('.prog .tag').first).to_have_text('1 / 8', timeout=15000)
    cadre = next(f for f in p.frames if '/essai/cm2/emc/' in f.url)
    avant = len(errors)
    try:
        cadre.evaluate("() => { top.location.href = 'https://example.com/'; }")
        bloque = False
    except Exception:
        bloque = True
    p.wait_for_timeout(500)
    check('le cadre ne peut pas changer la page de l’accueil', bloque and p.url.startswith(URL))
    del errors[avant:]  # le refus du navigateur s'écrit dans la console : c'est voulu
    cadre.evaluate("() => { location.href = '/essai/'; }")
    expect(p.locator('.carte h2')).to_contain_text('pas prévue ici', timeout=10000)
    check('le cadre change de page : il est refermé, message clair', p.locator('#cadre').count() == 0)
    p.screenshot(path=f'{SHOTS}/session-hors-activite.png')
    p.click('#continuer')
    check('« Continuer » passe à l’activité suivante', 'Activité 2 sur 2' in hub_activity(p))
    p.close()

    # ── Le site unique ne répond pas : derniers chapitres gardés, message clair
    avant = len(errors)
    p = fresh(ctx)
    p.click('.duree[data-d="10"]')
    p.wait_for_function("() => APPS.every((a) => JSON.parse(localStorage.getItem('cm2-je-revise-v1') || '{}')['chap:' + a])".replace('APPS', str(APPS)), timeout=30000)
    p.route('**/essai/**', lambda r: r.abort())
    p.reload()
    expect(p.locator('.panne')).to_be_visible(timeout=40000)
    t = p.locator('.panne').inner_text()
    check('site injoignable : message pour l’élève (connexion, recharger)', 'ne répondent pas' in t and 'Internet' in t and 'Bientôt' not in t)
    p.click('.mhead[data-m="hge"]'); p.click('.sdhead[data-sd="emc"]')
    check('site injoignable : les chapitres de la dernière visite restent', p.locator('.chap').count() == 6)
    p.screenshot(path=f'{SHOTS}/accueil-panne.png', full_page=True)
    p.close()
    p = fresh(ctx, classe=None)
    p.route('**/essai/**', lambda r: r.abort())
    p.reload(); p.click('.niv[data-n="cm2"]'); p.click('.duree[data-d="10"]')
    expect(p.locator('.panne')).to_be_visible(timeout=40000)
    p.click('.mhead[data-m="hge"]')
    check('1re visite sans site : le CM2 reste proposé, domaines « Pas disponible pour le moment »', 'Pas disponible pour le moment' in p.locator('.mat.ouvert').inner_text())
    p.close()
    del errors[avant:]  # site coupé exprès : « Failed to load resource » attendu

    # ── Téléphone : aucun débordement horizontal
    m = br.new_context(viewport={'width': 375, 'height': 740}, is_mobile=True, has_touch=True)
    p = m.new_page(); watch(p); vider(p)
    over = p.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
    check(f'mobile : choix de la classe sans débordement ({over}px)', over <= 0 and p.locator('.niv').count() == 5)
    p.screenshot(path=f'{SHOTS}/mobile-classe.png', full_page=True)
    p.click('.niv[data-n="cm2"]')
    p.click('.duree[data-d="15"]'); ouvrir(p, 'calcul-mental|00|apprendre'); p.click('.act[data-cle="calcul-mental|00|apprendre"]')
    check('mobile : menu en barre fixe en bas', p.locator('#minibarre').is_visible() and p.locator('.monmenu').is_hidden())
    p.click('#voirmenu')
    check('mobile : le tiroir « Mon menu » s’ouvre', p.locator('.monmenu').is_visible() and p.locator('.choix li').count() == 1)
    p.screenshot(path=f'{SHOTS}/mobile-tiroir.png')
    p.click('#fermer')
    over = p.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
    check(f'mobile accueil sans débordement ({over}px)', over <= 0)
    p.screenshot(path=f'{SHOTS}/mobile-accueil.png', full_page=True)
    p.click('#lancer2')
    expect(p.frame_locator('#cadre').locator('.lhead h1')).to_be_visible()
    over = p.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
    check(f'mobile session sans débordement ({over}px)', over <= 0)
    p.screenshot(path=f'{SHOTS}/mobile-session.png')
    br.close()

errs = [e for e in errors if 'favicon' not in e]
for e in errs: print('ERREUR', e)
assert not errs, f'{len(errs)} erreur(s) JS'
print(f'\n{ok} contrôles réussis, 0 erreur JS.')
