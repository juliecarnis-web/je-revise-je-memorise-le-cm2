# Parcours complet de l'accueil avec les 3 applis (aperçu servi sur http://localhost:8765).
# python3 tests/e2e.py  (après ./build_apercu.sh et python3 -m http.server 8765 -d apercu)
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

def fresh(ctx):
    p = ctx.new_page(); watch(p); p.goto(URL); p.evaluate('localStorage.clear()'); p.reload(); return p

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
    check('Français : 4 domaines (Orthographe, Étude de la langue, Vocabulaire, Compréhension)', page.locator('.mat.ouvert .sd').count() == 4)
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
            ouvrir(p, c); p.click(f'.act[data-cle="{c}"]')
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

    # ── Téléphone : aucun débordement horizontal
    m = br.new_context(viewport={'width': 375, 'height': 740}, is_mobile=True, has_touch=True)
    p = m.new_page(); watch(p); p.goto(URL); p.evaluate('localStorage.clear()'); p.reload()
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
