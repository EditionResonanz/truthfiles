"""Seiten für Testspieler, je Sprache zwei: Bewerbung (/de/testermittler-werden/) und Fragebogen nach dem Spiel (/de/fragebogen/).
Texte in tools/tester_texte.py, Gestaltung lp/tester/tester.css, Ablauf lp/tester/tester.js. Kopf und Fuß kommen aus src/thema.html.
Beide Seiten stehen auf noindex und nicht in der Sitemap: Man kommt über die Aufrufe und über Mails hin, nicht über die Suche.
Nie um eine Bewertung im Store bitten und den Zugang nie daran knüpfen (Google Play und Trustpilot verbieten es)."""
import json, os, re, html
from tester_texte import T as TEXT
from kontakt_seiten import K as KONTAKT
import themen

e = lambda s: html.escape(s, quote=True)
STAND = 1   # Fassung von tester.css und tester.js, bei jeder Änderung hochzählen
R = '../../'
BILD = 'img/amtszimmer'
TEXT = {l: (themen.fr_zeichen(t) if l == 'fr' else t) for l, t in TEXT.items()}
FRAGEBOGEN = {'de': 'fragebogen', 'en': 'questionnaire', 'fr': 'questionnaire', 'it': 'questionario', 'es': 'cuestionario'}
OHNE_JS = {
    'de': 'Das Formular braucht JavaScript. Du kannst uns auch an post@truthfiles.app schreiben.',
    'en': 'This form needs JavaScript. You can also write to post@truthfiles.app.',
    'fr': 'Ce formulaire a besoin de JavaScript. Vous pouvez aussi écrire à post@truthfiles.app.',
    'it': 'Questo modulo richiede JavaScript. Puoi anche scrivere a post@truthfiles.app.',
    'es': 'Este formulario necesita JavaScript. También puedes escribir a post@truthfiles.app.'}
# Die Seiten für Tester sprechen Französisch mit „vous“, das Kontaktformular mit „tu“: eigene Meldungen
MELDUNG_FR = themen.fr_zeichen(dict(lang='Vos réponses sont trop longues (5 000 caractères au maximum).', links='Merci de ne pas mettre plus de trois liens.', wartet='Envoi en cours …',
    grenze='Vous venez d’envoyer plusieurs messages. Réessayez plus tard.', alt='La page est restée ouverte trop longtemps. Rechargez-la et envoyez à nouveau vos réponses.',
    stoerung='L’envoi a échoué. Réessayez dans un instant ou écrivez à post@truthfiles.app.'))

DATENSCHUTZ = {
'de': '''<h2>Testspieler</h2>
<p>Bewirbst du dich als <a href="../testermittler-werden/">Testermittler</a> oder füllst du den Fragebogen aus, verarbeiten wir deine E-Mail-Adresse und deine Antworten, auf Wunsch auch deinen Vornamen. Sie nehmen denselben Weg wie Nachrichten aus dem Kontaktformular. Wir nutzen sie, um Testspieler auszuwählen, dir den Zugang zu schicken und das Spiel zu verbessern (Art. 6 Abs. 1 lit. b und f DSGVO). Dürfen wir dich für spätere Fälle anschreiben oder Sätze aus deinen Antworten zeigen, beruht das auf deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit mit einer Mail an post@truthfiles.app widerrufen. Wir löschen Bewerbungen und Fragebögen spätestens sechs Monate nach Ende des Tests. Hast du eingewilligt, behalten wir die dafür nötigen Angaben bis zu deinem Widerruf.</p>''',
'en': '''<h2>Test players</h2>
<p>If you apply to become a <a href="../become-a-test-detective/">test detective</a> or fill in the questionnaire, we process your email address and your answers, and your first name if you give it. They take the same route as messages from the contact form. We use them to choose test players, to send you your access and to improve the game (Art. 6(1)(b) and (f) GDPR). If you allow us to contact you about future cases or to show sentences from your answers, this is based on your consent (Art. 6(1)(a) GDPR). You can withdraw it at any time by writing to post@truthfiles.app. We delete applications and questionnaires no later than six months after the end of the test. If you have given consent, we keep the details needed for it until you withdraw it.</p>''',
'fr': themen.fr_zeichen('''<h2>Testeurs</h2>
<p>Si vous vous proposez comme <a href="../devenir-enqueteur-testeur/">enquêteur testeur</a> ou remplissez le questionnaire, nous traitons votre adresse e-mail et vos réponses, ainsi que votre prénom si vous l’indiquez. Ces données suivent le même chemin que les messages du formulaire de contact. Nous les utilisons pour choisir les testeurs, vous envoyer votre accès et améliorer le jeu (art. 6, paragraphe 1, points b) et f) du RGPD). Si vous nous autorisez à vous contacter pour de prochaines affaires ou à publier des phrases de vos réponses, cela repose sur votre consentement (art. 6, paragraphe 1, point a) du RGPD). Vous pouvez le retirer à tout moment en écrivant à post@truthfiles.app. Nous supprimons les candidatures et les questionnaires au plus tard six mois après la fin du test. Si vous avez donné votre consentement, nous conservons les données nécessaires jusqu’à son retrait.</p>'''),
'it': '''<h2>Tester</h2>
<p>Se si candida come <a href="../diventa-detective-tester/">detective tester</a> o compila il questionario, trattiamo il suo indirizzo e-mail e le sue risposte, e il suo nome se lo indica. I dati seguono lo stesso percorso dei messaggi del modulo di contatto. Li usiamo per scegliere i tester, inviarle l’accesso e migliorare il gioco (art. 6, par. 1, lett. b e f del GDPR). Se ci permette di contattarla per i prossimi casi o di mostrare frasi delle sue risposte, ciò si basa sul suo consenso (art. 6, par. 1, lett. a del GDPR). Può revocarlo in ogni momento scrivendo a post@truthfiles.app. Cancelliamo candidature e questionari al più tardi sei mesi dopo la fine del test. Se ha dato il consenso, conserviamo i dati necessari fino alla revoca.</p>''',
'es': '''<h2>Jugadores de prueba</h2>
<p>Si se apunta como <a href="../detective-de-prueba/">detective de prueba</a> o rellena el cuestionario, tratamos su dirección de correo electrónico y sus respuestas, y su nombre si lo indica. Los datos siguen el mismo camino que los mensajes del formulario de contacto. Los usamos para elegir a los jugadores de prueba, enviarle el acceso y mejorar el juego (art. 6, apartado 1, letras b y f del RGPD). Si nos permite escribirle para próximos casos o mostrar frases de sus respuestas, esto se basa en su consentimiento (art. 6, apartado 1, letra a del RGPD). Puede retirarlo en cualquier momento escribiendo a post@truthfiles.app. Borramos las solicitudes y los cuestionarios como máximo seis meses después del final de la prueba. Si ha dado su consentimiento, conservamos los datos necesarios hasta que lo retire.</p>'''}


class Bogen:
    """Baut die Felder eines Formulars mit fortlaufenden Kennungen."""
    def __init__(self): self.n = 0
    def nr(self): self.n += 1; return f'f{self.n}'
    def wahl(self, frage, antworten, typ='radio'):
        k = self.nr()
        return (f'<fieldset class="feld" data-frage="{e(frage)}" data-pflicht><legend>{e(frage)}</legend><div class="wahl">'
                + ''.join(f'<label><input type="{typ}" name="{k}" value="{e(a)}"><span>{e(a)}</span></label>' for a in antworten) + '</div></fieldset>')
    def feld(self, frage, typ='text', hilfe='', frei='', ac=''):
        k = self.nr()
        el = f'<textarea id="{k}" name="{k}" maxlength="600"></textarea>' if typ == 'area' else \
             f'<input id="{k}" name="{k}" type="{typ}" maxlength="{254 if typ == "email" else 100}"' + (f' autocomplete="{ac}"' if ac else '') + '>'
        return (f'<div class="feld" data-frage="{e(frage)}"{" data-pflicht" if typ == "email" else ""}><label for="{k}">{e(frage)}{f" <small>({e(frei)})</small>" if frei else ""}</label>'
                f'{el}{f"<small>{e(hilfe)}</small>" if hilfe else ""}</div>')
    def haken(self, frage, pflicht=False, attr=''):
        return f'<div data-frage="{e(frage)}"{" data-pflicht" if pflicht else ""}><label class="haken"><input type="checkbox" name="{self.nr()}"{attr}><span>{e(frage)}</span></label></div>'
    def auswahl(self, frage, leer, werte):
        k = self.nr()
        return (f'<div class="feld" data-frage="{e(frage)}" data-pflicht><label for="{k}">{e(frage)}</label><select id="{k}" name="{k}"><option value="">{e(leer)}</option>'
                + ''.join(f'<option>{e(w)}</option>' for w in werte) + '</select></div>')


def blatt(l, marke, titel, felder, knopf, ok, okt, datenschutz):
    t = TEXT[l]; js = MELDUNG_FR if l == 'fr' else KONTAKT[l]['js']
    m = dict(mail=t['fm'], alt16=t['fa16'], fehlt=t['fw'], **{k: js[k] for k in ('lang', 'links', 'wartet', 'grenze', 'alt', 'stoerung')})
    ds = re.sub(r'\{(.*?)\}', lambda x: f'<a href="../{datenschutz}/">{x[1]}</a>', e(t['ds']))
    return f'''<form class="blatt" id="bogen" novalidate data-tbogen="{marke}" data-t="{e(json.dumps(m, ensure_ascii=False))}">
<h2>{e(titel)}</h2>
<noscript><p class="meldung">{e(OHNE_JS[l])}</p></noscript>
<div class="felder">{felder}
<div class="honig" aria-hidden="true"><label>{e(KONTAKT[l]['honig'])}<input name="tf_hz" tabindex="-1" autocomplete="off"></label></div>
<button type="submit" class="btn" data-senden>{e(knopf)}</button><p class="meldung" role="status"></p><p class="ds"><small>{ds}</small></p></div>
<div class="fertig" hidden><p class="stempel">{e(t['stempel'])}</p><h3>{e(ok)}</h3><p>{e(okt)}</p></div>
</form>'''


def bewerbung(l, ds):
    t = TEXT[l]; f = t['f']; b = Bogen()
    felder = (b.feld(f['vor'], frei=f['frei'], ac='given-name') + b.feld(f['mail'], 'email', f['mailh'], ac='email') + b.wahl(f['ger'], f['gero'], 'checkbox')
              + b.wahl(f['mit'], f['mito']) + b.wahl(f['erf'], f['erfo']) + b.haken(f['alt'], True) + b.haken(f['wieder']))
    return f'''<section class="tkopf"><img src="{R}{BILD}.webp" alt="" width="1280" height="720"><div class="inner"><h1>{e(t['h1'])}</h1><p class="lead">{e(t['lead'])}</p><p class="tknopf"><a class="btn big" href="#bogen">{e(t['knopf'])}</a></p></div></section>
<section class="band"><div class="inner"><h2>{e(t['ab'])}</h2><ol class="ablauf">{''.join(f'<li><h3>{e(x)}</h3><p>{e(y)}</p></li>' for x, y in t['s'])}</ol></div></section>
<section class="band bogenband"><div class="inner"><div class="fair"><h2>{e(t['fair'])}</h2><ul>{''.join(f'<li>{e(x)}</li>' for x in t['fa'])}</ul></div>
{blatt(l, 'Testermittler', t['bogen'], felder, t['send'], t['ok'], t['okt'], ds)}</div></section>'''


def fragebogen(l, ds):
    t = TEXT[l]; q = t['q']; b = Bogen()
    felder = (b.auswahl(q['fall'], q['wahl'], q['faelle']) + b.wahl(q['ende'], q['endeo']) + b.wahl(q['schwer'], q['schwero']) + b.wahl(q['spann'], q['spanno'])
              + b.feld(q['hing'], 'area') + b.feld(q['best'], 'area') + b.feld(q['stoer'], 'area') + b.feld(q['sprache'], 'area') + b.wahl(q['kauf'], q['kaufo'])
              + b.feld(q['warum'], 'area') + b.feld(q['mail'], 'email', q['mailh'], ac='email') + b.haken(q['zit'], attr=' data-zitat')
              + '<div class="zname" hidden>' + b.feld(q['zn'], ac='given-name') + '</div>')
    return f'''<section class="qkopf"><div class="inner"><h1>{e(t['qh'])}</h1><p class="lead">{e(t['ql'])}</p></div></section>
<section class="band bogenband einzeln"><div class="inner">
{blatt(l, 'Fragebogen', t['qb'], felder, t['qs'], t['qok'], t['qokt'], ds)}</div></section>'''


def einbauen(PRIV):
    """Setzt den Abschnitt in den Datenschutz, direkt vor „Deine Rechte“ (hinter das Kontaktformular)."""
    from kontakt_seiten import RECHTE_H2
    for l, (slug, t, b, body) in list(PRIV.items()):
        if l not in DATENSCHUTZ or DATENSCHUTZ[l] in body: continue
        if body.count(RECHTE_H2[l]) != 1: raise SystemExit(f'tester_seiten: Datenschutz {l}: „{RECHTE_H2[l]}“ nicht genau einmal')
        PRIV[l] = (slug, t, b, body.replace(RECHTE_H2[l], DATENSCHUTZ[l] + '\n' + RECHTE_H2[l], 1))


def build(b, PRIV):
    """b = globals() von tools/build.py."""
    tpl = open(b['src']('thema.html'), encoding='utf-8').read()
    kopf, rest = tpl.split('<main>'); fuss = rest.split('</main>')[1]
    fuss = fuss.replace('<script type="application/ld+json">{{JSONLD}}</script>\n', '')
    fuss, n = re.subn(r'<script src="\{\{R\}\}lp/thema\.js[^>]*></script>', f'<script src="{{{{R}}}}lp/tester/tester.js?v={STAND}" defer></script>', fuss)
    kopf, k = re.subn(r'(<link rel="stylesheet" href="\{\{R\}\}lp/thema\.css[^>]*>)', rf'\1\n<link rel="stylesheet" href="{{{{R}}}}lp/tester/tester.css?v={STAND}">', kopf)
    if n != 1 or k != 1: raise SystemExit('tester_seiten: thema.css oder thema.js nicht genau einmal in src/thema.html')
    kopf = kopf.replace('<meta name="theme-color"', '<meta name="robots" content="noindex, follow">\n<meta name="theme-color"', 1)
    for art, slugs, bau in (('a', {l: TEXT[l]['slug'] for l in TEXT}, bewerbung), ('q', FRAGEBOGEN, fragebogen)):
        for l in b['LANGS']:
            t = TEXT[l]; titel, lead = (t['h1'], t['lead']) if art == 'a' else (t['qh'], t['ql'])
            werte = b['common'](l, lambda x: f'{b["BASE"]}/{x}/{slugs[x]}/', lambda x: f'{R}{x}/{slugs[x]}/')
            werte.update(R=R, TITLE=e(f'{titel} · Truth Files'), DESCRIPTION=e(lead), H1=e(titel), BILD=BILD, OGIMG=f'{b["BASE"]}/lp/og.jpg', ID='tester')
            k = kopf if art == 'a' else kopf.replace('<link rel="preload" href="{{R}}{{BILD}}.webp" as="image" fetchpriority="high">\n', '')
            aus = b['fill'](k.replace('class="thema ', 'class="thema te ') + '<main>\n' + bau(l, PRIV[l][0]) + '\n</main>' + fuss, l, werte)
            d = os.path.join(b['ROOT'], l, slugs[l]); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(b['manifest'](aus, l))
