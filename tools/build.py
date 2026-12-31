#!/usr/bin/env python3
"""Baut die Website von Truth Files in allen Sprachen: Übersicht (src/home.html) und Fallseite (src/case.html).

Eine Vorlage (src/landing.html), je Sprache eine Textdatei (src/i18n/xx.json),
die Liste der veröffentlichten Sprachen in src/site.json.
Neue Sprache: src/i18n/de.json kopieren, übersetzen, Kürzel in site.json eintragen,
dann `python3 tools/build.py`. Ausgabe: /xx/index.html je Sprache, /index.html
(Sprachweiche), /sitemap.xml.

Fallseiten: Fall 1 steht in src/i18n/xx.json. Jeder weitere Fall hat eine Datei
src/faelle/fallN.json (Bilder, Spuren, Texte je Sprache); sie überschreibt die
Texte von Fall 1, die Vorlage src/case.html bleibt dieselbe.
"""
import glob, hashlib, html, json, os, re, sys, urllib.parse
from datetime import date
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import menue, themen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = lambda *p: os.path.join(ROOT, 'src', *p)
site = json.load(open(src('site.json'), encoding='utf-8'))
LANGS = site['languages']; BASE = site['base']
T = {l: json.load(open(src('i18n', l + '.json'), encoding='utf-8')) for l in LANGS}
TPL = {n: open(src(n + '.html'), encoding='utf-8').read() for n in ('home', 'case', 'app')}
ref = T['de']
# Jede Seite nennt das Manifest ihrer Sprache (Name und Beschreibung beim Installieren)
manifest = lambda s, l: s if l == 'de' else s.replace('/manifest.webmanifest', f'/manifest-{l}.webmanifest')
e = lambda s: html.escape(s, quote=True)

# Prüfen, dass jede Sprache alle Schlüssel und gleich lange Listen hat
problems = []
for l, t in T.items():
    for k, v in ref.items():
        if k not in t: problems.append(f'{l}: fehlt {k}')
        elif isinstance(v, list) and len(v) != len(t[k]): problems.append(f'{l}: {k} hat {len(t[k])} statt {len(v)} Einträge')
# Weitere Fälle: je Fall eine Datei, jede Sprache mit denselben Schlüsseln
F = {}
for p in sorted(glob.glob(src('faelle', 'fall*.json'))):
    d = json.load(open(p, encoding='utf-8')); F[d['nr']] = d
    vor = d[LANGS[0]]
    for l in LANGS:
        for k in vor:
            if k not in d.get(l, {}): problems.append(f'Fall {d["nr"]} {l}: fehlt {k}')
            elif isinstance(vor[k], list) and len(vor[k]) != len(d[l][k]): problems.append(f'Fall {d["nr"]} {l}: {k} hat {len(d[l][k])} statt {len(vor[k])} Einträge')
if problems: sys.exit('\n'.join(problems))

HTML_KEYS = {'true_h', 'board_h', 'hero_h'}
ROTS = [-4, 3, -2, 2.5, -3, 4]
# Kommende Fälle: (Bild, Nummer, Ort, Land). Je Sprache stehen Fälle aus den eigenen Ländern vorn (Bernd, 16.12.).
SOON_ALL = [('lp/covers/cover_london', 2, 'London · 1910', 'gb'), ('lp/covers/cover_chicago', 3, 'Chicago · 1924', 'us'),
            ('lp/covers/cover_zug', 4, 'Paris · 1919', 'fr'), ('lp/covers/cover_bologna', 5, 'Bologna · 1902', 'it'),
            ('lp/covers/cover_newyork', 6, 'New York · 1897', 'us')]
HEIMAT = {'de': ['de', 'at', 'ch'], 'en': ['gb', 'us', 'ie', 'ca', 'au'], 'fr': ['fr', 'be', 'ch', 'ca'], 'es': ['es', 'mx', 'ar'], 'it': ['it', 'sm', 'ch']}
GROUP_URL = '/g/'
GRUPPE = (1, 2, 3, 4, 5, 6)   # Fälle mit Gruppenmodus
PLAY_URL = 'https://play.google.com/store/apps/details?id=app.truthfiles'
def play_knopf(t, ort, gross=False):
    """Knopf „Bei Google Play laden“. Steht versteckt in der Seite, lp/pwa.js zeigt ihn nur auf Android und nie in der App.
    ort: Kennwort der Stelle; die Play Console zählt darüber, welcher Knopf Installationen bringt (keine Angaben zur Person)."""
    quelle = f'utm_source=truthfiles.app&utm_medium=knopf&utm_campaign={ort}'
    ziel = f'{PLAY_URL}&{quelle}&referrer={urllib.parse.quote(quelle, safe="")}'
    return (f'<a class="btn gpl{" big" if gross else ""}" href="{e(ziel)}" rel="noopener" hidden>'
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2.8h10a1.7 1.7 0 0 1 1.7 1.7v15a1.7 1.7 0 0 1-1.7 1.7H7a1.7 1.7 0 0 1-1.7-1.7v-15A1.7 1.7 0 0 1 7 2.8z"/><path d="M12 6.6v7.2M8.9 10.9l3.1 3.1 3.1-3.1M9.4 17.6h5.2"/></svg>'
            f'<span>{e(t["gplay_btn"])}</span></a>')
FACEBOOK = {'de': 'https://www.facebook.com/truthfiles.krimispiele', 'en': 'https://www.facebook.com/truthfiles.truecrime'}
HEIM_TXT = {'de': {'de': 'Aus Deutschland'}, 'en': {'gb': 'From Britain', 'us': 'From the USA'}, 'fr': {'fr': 'Affaire française'}, 'it': {'it': 'Un caso italiano'}, 'es': {}}
ORT = {'fr': {'London · 1910': 'Londres · 1910', 'Bologna · 1902': 'Bologne · 1902'},
       'it': {'London · 1910': 'Londra · 1910', 'Paris · 1919': 'Parigi · 1919'}, 'es': {'New York · 1897': 'Nueva York · 1897', 'Bologna · 1902': 'Bolonia · 1902', 'London · 1910': 'Londres · 1910', 'Paris · 1919': 'París · 1919'}}   # Ortsnamen, die in einer Sprache anders heißen
def soon(l):
    # Immer aufsteigend nach Nummer; Fälle aus dem eigenen Land nur hervorheben (Bernd, 16.12., 23:01)
    return [(c, n, ORT.get(l, {}).get(o, o)) for c, n, o, land in sorted(SOON_ALL, key=lambda x: x[1])]
# Spielbare weitere Fälle (Akt I gratis, Rest zum Freischalten): Nummer → Bild, Adresse der Spielseite
PLAKAT = {2: 'lp/f2/stella-london-1910-hoch', 3: 'lp/f3/flora-chicago-1924-hoch', 4: 'lp/f4/mathilde-paris-1919-hoch', 5: 'lp/f5/professor-bologna-1902-hoch', 6: 'lp/f6/johanna-new-york-1897-hoch'}   # Hochformat für die Fallkarten der Startseite
KACHEL = {}   # eigenes Bild der Fälle in Vorbereitung auf der Startseite; die Übersichtsseiten behalten das alte
MORE = {2: ('lp/covers/cover_london', 'fall2/'), 3: ('lp/covers/cover_chicago', 'fall3/'), 4: ('lp/covers/cover_zug', 'fall4/'), 5: ('lp/covers/cover_bologna', 'fall5/'), 6: ('lp/covers/cover_newyork', 'fall6/')}
FAELLE = [1] + sorted(F)
def txt(l, n=1):
    """Texte einer Fallseite: Grundtexte der Sprache, darüber die des Falls."""
    return T[l] if n == 1 else {**T[l], **F[n][l], 'play_url': f'{F[n]["spiel"]}?lang={l}'}
slug = lambda l, n=1: txt(l, n)['case_slug']
def more(l, R, cls='case2 rv'):
    t = T[l]; out = []
    for i, n in enumerate(sorted(MORE)):
        c, u = MORE[n]; m = t['more_cases'][i]
        out.append(f'<a class="{cls}" href="{slug(l, n)}/" data-fall="fall{n}">{band(l, n)}<img src="{R}{PLAKAT.get(n, c)}.webp" alt="{e(m["h"])}" loading="lazy" width="1000" height="1333">'
                   f'<div class="c2t"><span class="stamp" data-owned="{e(t["owned"])}">{e(t["buy_tag"])}</span>'
                   f'<p class="meta">{e(t["case_no"].replace("{n}", str(n)))} · {e(m["ort"])}</p><p class="meta eck">{e(txt(l, n)["case_meta"].split(" · ", 1)[1])}</p><h3>{e(m["h"])}</h3><p>{e(m["p"])}</p>'
                   f'<p class="c2l">{e(t["buy_line"])}</p><span class="btn">{e(t["open_case"])}</span><span class="kbtn" role="button" tabindex="0" data-kauf="fall{n}">{e(t["buy_btn"])}</span></div></a>')
    return '\n        '.join(out)
def heim(l, n):
    land = next(x[3] for x in SOON_ALL if x[1] == n)
    return HEIM_TXT.get(l, {}).get(land, '') if land in HEIMAT.get(l, []) else ''
def band(l, n):
    """Schild „Aus deinem Land“ auf der Fallkarte der Startseite. Eine Sprache, zwei Länder (Englisch): beide versteckt, lp/home.js zeigt das passende."""
    land = 'de' if n == 1 else next(x[3] for x in SOON_ALL if x[1] == n); s = HEIM_TXT.get(l, {}).get(land, '')
    return f'<span class="heimp"{f" data-land=\"{land}\" hidden" if len(HEIM_TXT[l]) > 1 else ""}>{e(s)}</span>' if s else ''
home_url = lambda l: f'{BASE}/{l}/'
case_url = lambda l, n=1: f'{BASE}/{l}/{slug(l, n)}/'
plain = lambda s: re.sub(r'<[^>]+>', ' ', s).replace('&nbsp;', ' ')

PREIS = {1: '2.99', **{n: F[n]['preis'] for n in F}}
PAKETE = ((3, '9.99'), (5, '14.99'), (6, '17.99'))   # wählbare Pakete, Preise wie in lp/kauf.js
OG = {1: 'lp/og.jpg', **{n: F[n]['og'] for n in F}}
def angebot(name, preis, url): return {'@type': 'Offer', 'name': name, 'price': preis, 'priceCurrency': 'EUR', 'availability': 'https://schema.org/InStock', 'url': url}
SPIELTYP = {'@type': ['VideoGame', 'WebApplication'], 'gamePlatform': ['Web browser', 'Android'], 'applicationCategory': 'GameApplication',
            'operatingSystem': 'Android, iOS, Windows, macOS', 'inLanguage': LANGS, 'typicalAgeRange': '16-',
            'audience': {'@type': 'PeopleAudience', 'suggestedMinAge': 16}, 'installUrl': PLAY_URL}

def org(): return {'@type': 'Organization', '@id': f'{BASE}/#org', 'name': 'Truth Files', 'url': f'{BASE}/',
                   'logo': {'@type': 'ImageObject', 'url': f'{BASE}/icons/icon-512.png', 'width': 512, 'height': 512}, 'sameAs': [PLAY_URL] + [FACEBOOK[l] for l in LANGS if l in FACEBOOK]}
def website(): return {'@type': 'WebSite', '@id': f'{BASE}/#website', 'url': f'{BASE}/', 'name': 'Truth Files', 'inLanguage': LANGS, 'publisher': {'@id': f'{BASE}/#org'}}

def game(l):
    """Das Spiel als Ganzes, für die Startseite."""
    t = T[l]
    return {**SPIELTYP, '@id': f'{BASE}/#game', 'name': 'Truth Files', 'alternateName': f'Truth Files – {t["genre"][0]}', 'url': home_url(l), 'description': t['description'],
            'image': f'{BASE}/lp/og.jpg', 'genre': t['genre'], 'playMode': ['SinglePlayer', 'MultiPlayer'], 'numberOfPlayers': {'@type': 'QuantitativeValue', 'minValue': 1, 'maxValue': 12},
            'publisher': {'@id': f'{BASE}/#org'},
            'hasPart': [{'@type': 'VideoGame', '@id': case_url(l, n) + '#case', 'name': txt(l, n)['case_h'], 'url': case_url(l, n)} for n in FAELLE],
            'offers': [angebot(t['buy_tag'], '0', case_url(l))] + [angebot(txt(l, n)['case_h'], PREIS[n], case_url(l, n)) for n in FAELLE] + [angebot(t['paket'].replace('{n}', str(n)), p, home_url(l) + '#faelle') for n, p in PAKETE]}

def fallspiel(l, n):
    """Ein Fall als eigenes Spiel, für die Fallseite."""
    t = txt(l, n); url = case_url(l, n)
    g = {**SPIELTYP, '@id': url + '#case', 'name': t['case_h'], 'url': url, 'description': t['case_description'], 'image': f'{BASE}/{OG[n]}', 'genre': t['genre'],
         'playMode': ['SinglePlayer', 'MultiPlayer'] if n in GRUPPE else 'SinglePlayer',
         'numberOfPlayers': {'@type': 'QuantitativeValue', 'minValue': 1, **({'maxValue': 12} if n in GRUPPE else {})},
         'timeRequired': 'PT2H30M' if n >= 4 else 'PT2H', 'isPartOf': {'@id': f'{BASE}/#game'}, 'publisher': {'@id': f'{BASE}/#org'},
         'offers': [angebot(t['buy_tag'], '0', url), angebot(t['case_h'], PREIS[n], url)]}
    if n > 1: g['contentLocation'] = {'@type': 'Place', 'name': t['ort']}; g['temporalCoverage'] = F[n]['zeit']
    return g

ld = lambda g: json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False).replace('</', '<\\/')

def jsonld_home(l):
    t = T[l]; url = home_url(l)
    return ld([org(), website(),
         {'@type': 'WebPage', '@id': url, 'url': url, 'name': t['title'], 'description': t['description'], 'inLanguage': l,
          'isPartOf': {'@id': f'{BASE}/#website'}, 'about': {'@id': f'{BASE}/#game'}, 'primaryImageOfPage': f'{BASE}/lp/og.jpg'},
         game(l),
         {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': l, 'mainEntity': [
             {'@type': 'Question', 'name': q['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': q['a']}} for q in t['faq']]}])

def jsonld_case(l, n):
    t = txt(l, n); url = case_url(l, n)
    g = [org(), website(),
         {'@type': 'WebPage', '@id': url, 'url': url, 'name': t['case_title'], 'description': t['case_description'], 'inLanguage': l,
          'isPartOf': {'@id': f'{BASE}/#website'}, 'about': {'@id': url + '#case'}, 'primaryImageOfPage': f'{BASE}/{OG[n]}', 'breadcrumb': {'@id': url + '#pfad'}},
         {'@type': 'BreadcrumbList', '@id': url + '#pfad', 'itemListElement': [
              {'@type': 'ListItem', 'position': 1, 'name': 'Truth Files', 'item': home_url(l)},
              {'@type': 'ListItem', 'position': 2, 'name': t['case_h'], 'item': url}]},
         fallspiel(l, n)]
    if t.get('fragen'): g.append({'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': l, 'mainEntity': [
        {'@type': 'Question', 'name': q['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': q['a']}} for q in t['fragen']]})
    return ld(g)

def langs_nav(cur, cls, href):
    if len(LANGS) < 2: return ''
    items = ''.join(f'<a href="{href(l)}" hreflang="{l}" lang="{l}" data-lang="{l}"{" aria-current=\"true\"" if l == cur else ""} title="{e(T[l]["name"])}">{T[l]["short"]}</a>' for l in LANGS)
    if 'foot' in cls: return f'<nav class="{cls}" aria-label="{e(T[cur]["lang_label"])}">{items}</nav>'
    # Oben am Handy ist für fünf Sprachen kein Platz: Dort steht nur die eigene, ein Tippen klappt die Liste mit den ganzen Namen auf (lp/site.css, .lwahl)
    zu = "var n=this.parentNode;function k(e){if(e.type==='keydown'?e.key==='Escape':!n.contains(e.target))s(false)}function s(a){n.classList.toggle('auf',a);document.documentElement.classList.toggle('spr-auf',a);b.setAttribute('aria-expanded',a);document[a?'addEventListener':'removeEventListener']('click',k);document[a?'addEventListener':'removeEventListener']('keydown',k)}var b=this;if(this.tfs)this.tfs(!n.classList.contains('auf'));else{this.tfs=s;s(true)}"
    return f'<nav class="{cls}" aria-label="{e(T[cur]["lang_label"])}"><button type="button" class="lwahl" aria-expanded="false" aria-label="{e(T[cur]["lang_label"])}: {e(T[cur]["name"])}" onclick="{zu}">{T[cur]["short"]}</button><span class="ll">{items}</span></nav>'

def alt_json(l, rel):
    d = {x: {'url': rel(x), 'hint': T[x]['lang_hint'], 'go': T[x]['lang_go'], 'stay': T[x]['lang_stay']} for x in LANGS if x != l}
    return '<script type="application/json" id="alt">' + json.dumps(d, ensure_ascii=False).replace('</', '<\\/') + '</script>'

def fill(tpl, l, blocks, t=None):
    t = t or T[l]
    def sub(m):
        k = m.group(1)
        if k in blocks: return blocks[k]
        if k == 'base': return BASE
        v = t[k]
        return v if k in HTML_KEYS else e(v)
    out = re.sub(r'\{\{(\w+)\}\}', sub, tpl)
    left = re.findall(r'\{\{\w+\}\}', out)
    if left: sys.exit(f'{l}: nicht ersetzt {left}')
    return out

def fuss(l):
    """Fußzeile: Android-App (blendet lp/pwa.js in der App selbst aus) und Facebook-Seite der Sprache."""
    t = T[l]
    return (f'<p class="fusslinks"><a class="gplay" href="{PLAY_URL}" rel="noopener">{e(t["gplay"])}</a>'
            + (f' <a href="{FACEBOOK[l]}" rel="noopener">{e(t["facebook"])}</a>' if l in FACEBOOK else '') + '</p>')

def verkauf(l):
    """Link auf die Kaufbedingungen, wo es eine eigene Seite dafür gibt."""
    t = T[l]
    return f' · <a href="{e(t["sales_url"])}">{e(t["sales"])}</a>' if t.get('sales_url') else ''

def common(l, url_of, rel, themen_vor='../'):
    t = T[l]
    return {
        'url': url_of(l),
        'HREFLANG': '\n'.join(f'<link rel="alternate" hreflang="{x}" href="{url_of(x)}">' for x in LANGS) + f'\n<link rel="alternate" hreflang="x-default" href="{url_of(site["default"])}">',
        'LANGS': langs_nav(l, 'langs', rel), 'LANGS_FOOT': langs_nav(l, 'langs foot', rel),
        'OGALT': '\n'.join(f'<meta property="og:locale:alternate" content="{T[x]["og_locale"]}">' for x in LANGS if x != l),
        'LANGNOTE': f'<p class="langnote">{e(t["case_lang_note"])}</p>' if t['case_lang_note'] else '',
        'FUSS_LINKS': THEMEN.fuss(l, themen_vor) + '\n  ' + fuss(l), 'VERKAUF': verkauf(l),
        'MENUE_CSS': menue.css(themen_vor + '../'), 'MKNOPF': menue.knopf(t), 'MENUE': menue.blatt(globals(), l, themen_vor),
        'FAQ': '\n      '.join(f'<details class="rv"><summary><h3>{e(q["q"])}</h3></summary><p>{e(q["a"])}</p></details>' for q in t['faq']),
    }

def home(l):
    t = T[l]; R = '../'
    b = common(l, home_url, lambda x: f'../{x}/', '')
    b.update({
        'R': R, 'case_url': f'{t["case_slug"]}/',
        'TRUST': ''.join(f'<li>{e(x)}</li>' for x in t['trust']),
        'STORY': ''.join(f'<p class="cap"><span>{e(x)}</span></p>' for x in t['story']),
        'HOW': '\n        '.join(f'<li><img src="{R}lp/{s["img"]}.webp" alt="" loading="lazy"><span class="no">{["I","II","III","IV"][i]}</span><h3>{e(s["h"])}</h3><p>{e(s["p"])}</p></li>' for i, s in enumerate(t['how2'])),
        'CASE1_NO': e(t['case_no'].replace('{n}', '1')), 'BAND1': band(l, 1),
        'SOON': '\n        '.join(f'<figure class="soonc rv{" heim" if heim(l, n) else ""}">{f'<span class="heimp">{e(heim(l, n))}</span>' if heim(l, n) else ''}<img src="{R}{KACHEL.get(n, c)}.webp" alt="" loading="lazy"><figcaption><b>{e(t["case_no"].replace("{n}", str(n)))}</b>{e(o or t["soon_p"])}</figcaption></figure>' for c, n, o in soon(l) if n not in MORE),
        'MORE': more(l, R),
        'GRP': '\n        '.join(f'<div class="grp" data-fuer="{i + 1}"><h3>{e(g["h"])} <span>{e(g["n"])}</span></h3><p>{e(g["p"])}</p></div>' for i, g in enumerate(t['grp'])),
        'MAPPEN': ''.join(f'<div class="mappe" data-m="{i}"><b>{e(x)}</b><i></i></div>' for i, x in enumerate(t['mappen'])),
        'case_meta': e(' · '.join(x.replace(' ', '\u00a0') for x in t['case_meta'].split(' · '))),   # nur zwischen den Angaben umbrechen
        'GROUP_URL': GROUP_URL,
        'GPL_KOPF': play_knopf(t, 'startseite-oben'), 'GPL_MITTE': play_knopf(t, 'startseite-mitte'), 'GPL_ENDE': play_knopf(t, 'startseite-ende', True),
        'STATS': ''.join(f'<li><b data-n="{x["n"]}">{x["n"]}</b><span>{e(x["t"])}</span></li>' for x in t['stats']),
        'PRINT_URL': GROUP_URL + '?lang=' + l,
        'ABEND_URL': THEMEN.weg('gruppe', l),
        'GRP_THEMEN': THEMEN.links(l, '', nur=('zuzweit', 'fern', 'gruppe', 'druck') + (('valentin',) if date.today() <= date(2027, 2, 14) else ())),   # Valentinstag nur bis zum Tag selbst
        'FEATS': '\n      '.join(f'<div class="feat rv"><h3>{e(f["h"])}</h3><p>{e(f["p"])}</p></div>' for f in t['feats']),
        'JSONLD': jsonld_home(l),
        'I18N': json.dumps({k: t[k] for k in ('fenster', 'auftritt')}, ensure_ascii=False).replace('</', '<\\/'),
    })
    out = fill(TPL['home'], l, b)
    return out.replace('<script src="../lp/lang.js">', alt_json(l, lambda x: f'../{x}/') + '\n<script src="../lp/lang.js">')

HOCH = '(max-width:820px),(max-aspect-ratio:4/5)'   # wie in lp/site.css: Handy und Hochformat
QUER = '(min-width:821px) and (min-aspect-ratio:801/1000)'
def szene(l, n, R):
    """Bilder und Zahlen der Szene mit der Lampe. Fall 1: ein Hochformat-Bild. Weitere Fälle: Querformat, am Handy ein eigener Ausschnitt."""
    t = txt(l, n)
    if n == 1:
        b = {'HERO_PRELOAD': f'<link rel="preload" href="{R}lp/hero.webp" as="image" fetchpriority="high">', 'SCENE_CLS': '',
             'HERO_DARK': f'<img class="dark" src="{R}lp/hero.webp" alt="" aria-hidden="true">',
             'HERO_LIT': f'<img class="lit" id="lit" src="{R}lp/hero.webp" alt="{e(t["hero_alt"])}">',
             'VERDICT_IMG': f'{R}lp/auguste.webp', 'VERDICT_Q': e(t['verdict_ruf']), 'AUFTRITT_CSS': f'\n<link rel="stylesheet" href="{R}lp/auftritt.css?v=3">', 'AUFTRITT_JS': f'<script src="{R}lp/auftritt.js?v=7"></script>\n', 'BG_WAHR': f'{R}lp/stadt.webp', 'BG_AKTE': f'{R}lp/friedhof.webp'}
        return b, {'nur': 0}   # Derselbe Raum ist gleich der Tatort im Spiel: Hier findet die Lampe nur den Toten, keine Spuren (lp/site.js)
    f = F[n]; q, h = f'{R}{f["bild"]}.webp', f'{R}{f["bild"]}-hoch.webp'
    pic = lambda attr: f'<picture><source media="{HOCH}" srcset="{h}" width="1000" height="1333"><img {attr} src="{q}" width="2240" height="1260"'
    b = {'HERO_PRELOAD': f'<link rel="preload" href="{h}" as="image" fetchpriority="high" media="{HOCH}">\n<link rel="preload" href="{q}" as="image" fetchpriority="high" media="{QUER}">',
         'SCENE_CLS': f' class="quer" style="--bild-x:{f["bild_x"]}"',
         'HERO_DARK': pic('class="dark"') + ' alt="" aria-hidden="true"></picture>',
         'HERO_LIT': pic('class="lit" id="lit"') + f' alt="{e(t["hero_alt"])}"></picture>',
         'VERDICT_IMG': R + f['stimme_bild'], 'VERDICT_Q': e(t['verdict_q']), 'AUFTRITT_CSS': '', 'AUFTRITT_JS': '', 'BG_WAHR': R + f['bg_wahr'], 'BG_AKTE': R + f['bg_akte']}
    return b, {k: f[k] for k in ('pos', 'pos_hoch', 'start', 'nur') if k in f}   # nur: siehe lp/site.js, Fall 3 zeigt den Tisch aus Akt I, Fall 2 einen eigenen Ort

COVER = {1: 'lp/covers/cover_silberberg', **{n: MORE[n][0] for n in MORE}}
def case(l, n=1):
    t = txt(l, n); R = '../../'
    rel = lambda x: f'../../{x}/{slug(x, n)}/'
    b = common(l, lambda x: case_url(x, n), rel)
    bilder, zahlen = szene(l, n, R)
    # Fall 1: Bilder unter lp/, weitere Fälle: die Bilder des Spiels
    bild = lambda i: f'{R}lp/{i}.webp' if n == 1 else f'{R}{F[n]["spiel"]}img/{i}.webp'
    b.update(bilder)
    b.update({
        'R': R, 'FALL': f'fall{n}', 'OGIMG': f'{BASE}/{OG[n]}', 'H1': e(t.get('h1', t['case_h'])),
        'F1_H': e(T[l]['case_h']), 'F1_PLAY': R + T[l]['play_url'],
        'LINES': '\n    '.join(f'<p class="tw" data-t="{e(s)}"></p>' for s in t['lines']),
        'COUNT0': e(t['count'].replace('{n}', '0')),
        'STEPS': '\n      '.join(f'<li class="rv"><img src="{bild(s["img"])}" alt="{e(s["alt"])}" loading="lazy"><span class="no">{s["no"]}</span><h3>{e(s["h"])}</h3><p>{e(s["p"])}</p></li>' for s in t['steps']),
        'COVERS': '\n        '.join(f'<a class="open" href="../{slug(l, m)}/" data-fall="fall{m}"><figure><img src="{R}{COVER[m]}.webp" alt="" loading="lazy"><figcaption><b>{e(t["case_no"].replace("{n}", str(m)))}</b>{e(txt(l, m)["case_h"])}<small data-owned="{e(t["owned"])}">{e(t["buy_tag"])}</small></figcaption></figure></a>' for m in FAELLE if m != n),
        'CARDS': '\n      '.join(f'<button class="card" style="--rot:{ROTS[i % len(ROTS)]}deg" aria-label="{e(p["n"])}, {e(p["r"])}. {e(t["flip"])}"><span class="pin"></span><div class="flip"><div class="face"><img src="{bild(p["id"])}" alt="{e(p["n"])}, {e(p["r"])}" loading="lazy" width="{560 if n == 1 else 720}" height="{746 if n == 1 else 960}"><span>{e(p["n"])}</span><small>{e(p["r"])}</small></div><div class="back"><b>{e(t["note"])}</b>{e(p["b"])}</div></div></button>' for i, p in enumerate(t['people'])),
        'ORTE': orte(t, bild) if t.get('orte') else '', 'FRAGEN': fragen(t, R, t['fragen_knopf'] if n == 1 else t['play_free']) if t.get('fragen') else '',
        'JSONLD': jsonld_case(l, n),
        'I18N': json.dumps({**{k: t[k] for k in ('clues', 'people', 'task', 'task_touch', 'task2', 'count', 'play', 'pause', 'note', 'flip', 'snd_on', 'snd_off')}, **zahlen, **({'auftritt': t['auftritt']} if n == 1 else {})}, ensure_ascii=False).replace('</', '<\\/'),
    })
    out = fill(TPL['case'], l, b, t)
    return out.replace('<script src="../../lp/lang.js">', alt_json(l, rel) + '\n<script src="../../lp/lang.js">')

def orte(t, bild):
    fig = '\n      '.join(f'<figure class="ort rv"><img src="{bild(o["img"])}" alt="{e(o["alt"])}" loading="lazy" width="1280" height="720"><figcaption><h3>{e(o["t"])}</h3><p>{e(o["p"])}</p></figcaption></figure>' for o in t['orte'])
    return f'''
<!-- 3b · Schauplätze -->
<section id="orte" class="band">
  <div class="inner">
    <p class="kicker rv">{e(t['orte_kicker'])}</p>
    <h2 class="rv">{e(t['orte_h'])}</h2>
    <div class="orte">
      {fig}
    </div>
  </div>
</section>
'''

def fragen(t, R, knopf):
    link = lambda q: f'<br><a href="{e(q["link"][0])}">{e(q["link"][1])}</a>' if q.get('link') else ''
    dl = ''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in t['fakten'])
    qa = '\n      '.join(f'<details class="rv"><summary><h3>{e(q["q"])}</h3></summary><p>{e(q["a"])}{link(q)}</p></details>' for q in t['fragen'])
    return f'''
<!-- 7 · Der Fall in Kürze und Fragen dazu -->
<section id="fragen" class="band faq">
  <div class="inner">
    <p class="kicker rv">{e(t['faq_kicker'])}</p>
    <h2 class="rv">{e(t['fragen_h'])}</h2>
    <dl class="fakten rv">{dl}</dl>
    <div class="qa">
      {qa}
    </div>
    <p class="rv schluss"><a class="btn big" href="{R}{e(t['play_url'])}" data-weiter>{e(knopf)}</a> <a class="btn ghost gplay" href="{PLAY_URL}" rel="noopener">{e(t['gplay'])}</a> {play_knopf(t, 'fallseite', True)}</p>
  </div>
</section>
'''

def akten(l, R):
    """Auswahl im App-Eingang: alle spielbaren Fälle; lp/app.js stellt den Fall aus dem eigenen Land groß nach oben."""
    t = T[l]
    karten = []  # Fall 1 ist der Tatort des Eingangs selbst (Hauptknopf); hier stehen die anderen Akten
    for i, n in enumerate(sorted(MORE)):
        c, u = MORE[n]; m = t['more_cases'][i]
        karten.append((f'fall{n}', n, c, f'{u}?lang={l}&quelle=app', m['ort'], m['h'], m['p'], ''))
    return '\n    '.join(
        f'<a class="akte" href="{R}{u}" data-fall="{f}"><span class="aktip">{e(t["akten_tip"])}</span><img class="akimg{hoch}" src="{R}{c}.webp" alt="" loading="lazy">'
        f'<span class="aktx"><span class="akmeta">{e(t["case_no"].replace("{n}", str(n)))} · {e(ort)}</span><b>{e(h)}</b><span class="akp">{e(p)}</span>'
        f'<span class="akfoot"><span class="aktag" data-owned="{e(t["owned"])}">{e(t["buy_tag"])}</span><span class="akgo" data-cont="{e(t["akten_cont"])}">{e(t["akten_start"])} →</span></span></span></a>'
        for f, n, c, u, ort, h, p, hoch in karten)

def app(l):
    t = T[l]; R = '../../'
    b = {'R': R, 'LANGS': langs_nav(l, 'langs', lambda x: f'../../{x}/app/'),
         'STORY': ''.join(f'<p class="cap"><span>{e(x)}</span></p>' for x in t['story']),
         'LINES': '\n    '.join(f'<p class="tw" data-t="{e(s)}"></p>' for s in t['lines']),
         'COUNT0': e(t['count'].replace('{n}', '0')),
         'AKTEN': akten(l, R), 'VERKAUF': verkauf(l),
         'MENUE_CSS': menue.css(R), 'MKNOPF': menue.knopf(t), 'MENUE': menue.blatt(globals(), l, '../', app=True),
         'I18N': json.dumps({**{k: t[k] for k in ('clues', 'task', 'task_touch', 'task2', 'count', 'play', 'pause', 'snd_on', 'snd_off', 'auftritt', 'fenster')}, 'nur': 0}, ensure_ascii=False).replace('</', '<\\/')}
    return fill(TPL['app'], l, b)

# Themenseiten für Besucher aus Suchmaschinen (tools/themen.py, Texte in src/themen/)
THEMEN = themen.Themen(globals())
THEMEN.bauen()

for l in LANGS:
    d = os.path.join(ROOT, l)
    os.makedirs(os.path.join(d, 'app'), exist_ok=True)
    open(os.path.join(d, 'app', 'index.html'), 'w', encoding='utf-8').write(manifest(app(l), l))
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(manifest(home(l), l))
    for n in FAELLE:
        os.makedirs(os.path.join(d, slug(l, n)), exist_ok=True)
        open(os.path.join(d, slug(l, n), 'index.html'), 'w', encoding='utf-8').write(manifest(case(l, n), l))

# Sprachweiche: gespeicherte Wahl, sonst Browsersprache, sonst Standard
links = ''.join(f'<a href="{l}/" hreflang="{l}" lang="{l}">{e(T[l]["name"])}</a>' for l in LANGS)
alts = '\n'.join(f'<link rel="alternate" hreflang="{l}" href="{BASE}/{l}/">' for l in LANGS)
gate = f'''<!DOCTYPE html>
<html lang="{site['default']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Truth Files</title>
<meta name="description" content="{e(T[site['default']]['description'])}">
<meta name="theme-color" content="#0b0908">
<meta name="p:domain_verify" content="823aa47ba75f05468e0639f8928fba86">
<link rel="canonical" href="{BASE}/{site['default']}/">
{alts}
<link rel="alternate" hreflang="x-default" href="{BASE}/{site['default']}/">
<meta property="og:title" content="{e(T[site['default']]['og_title'])}">
<meta property="og:image" content="{BASE}/lp/og.jpg">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
<script>
(function(){{var L={json.dumps(LANGS)},D="{site['default']}",c=null;
try{{c=localStorage.getItem("tf_lang")}}catch(e){{}}
if(L.indexOf(c)<0){{c=null;var n=navigator.languages||[navigator.language||""];
for(var i=0;i<n.length&&!c;i++){{var x=(n[i]||"").slice(0,2).toLowerCase();if(L.indexOf(x)>=0)c=x}}}}
location.replace((c||D)+"/"+location.hash)}})();
</script>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0908;color:#eee4d2;font:17px Georgia,serif}}a{{color:#c9a25c;margin:0 12px}}</style>
</head>
<body><p>Truth Files · {links}</p></body>
</html>
'''
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(gate)

# Eingang der App (Play Store): Sprache wie die Weiche, dann /xx/app/
appgate = f'''<!DOCTYPE html>
<html lang="{site['default']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Truth Files</title><meta name="robots" content="noindex"><meta name="theme-color" content="#0b0908">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="manifest" href="/manifest.webmanifest">
<script>
(function(){{var L={json.dumps(LANGS)},D="{site['default']}",c=null;
try{{c=localStorage.getItem("tf_lang")}}catch(e){{}}
if(L.indexOf(c)<0){{c=null;var n=navigator.languages||[navigator.language||""];
for(var i=0;i<n.length&&!c;i++){{var x=(n[i]||"").slice(0,2).toLowerCase();if(L.indexOf(x)>=0)c=x}}}}
var twa=/[?&]quelle=twa(&|$)/.test(location.search)||/^android-app:\\/\\/app\\.truthfiles/.test(document.referrer||"");
try{{if(twa){{sessionStorage.setItem("tf_twa","1");localStorage.setItem("tf_twa","1")}}}}catch(e){{}}
/* M29: das Startsignal der Play-App geht mit, auch wenn der Sitzungsspeicher fehlt */
var ziel="/"+(c||D)+"/app/"+(twa?"?quelle=twa":""),weg=0,los=function(){{if(!weg){{weg=1;location.replace(ziel)}}}};
/* Play-App: Chrome merkt sich die App nur, wenn seine Prüfung fertig wird, solange eine Seite unter /app/ offen ist. Sonst antwortet
   Google Play später nirgends (24.12.). Deshalb erst weiter, wenn Google Play antwortet, höchstens drei Sekunden warten. */
if(!twa||!window.getDigitalGoodsService)return los();
setTimeout(los,3000);
(function frage(){{if(weg)return;window.getDigitalGoodsService("https://play.google.com/billing").then(function(s){{return s.getDetails(["fall1_rest"])}}).then(los,function(){{setTimeout(frage,150)}})}})()}})();
</script>
<style>body{{margin:0;min-height:100vh;background:#0b0908}}</style>
</head><body></body></html>
'''
os.makedirs(os.path.join(ROOT, 'app'), exist_ok=True)
open(os.path.join(ROOT, 'app', 'index.html'), 'w', encoding='utf-8').write(appgate)

nf = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Truth Files – 404</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0908;color:#eee4d2;font:18px Georgia,serif;text-align:center}}h1{{font-size:44px;margin:0 0 6px}}p{{color:#a99b86}}a{{color:#c9a25c;margin:0 10px}}</style></head>
<body><div><h1>404</h1><p>Diese Akte gibt es nicht. · This file does not exist. · Ce dossier n’existe pas. · Questo fascicolo non esiste. · Este expediente no existe.</p><p>{''.join(f'<a href="/{l}/">{e(T[l]["name"])}</a>' for l in LANGS)}</p></div></body></html>
'''
open(os.path.join(ROOT, '404.html'), 'w', encoding='utf-8').write(nf)

# Stand je Seite (src/stand.json): Das Datum in Sitemap und Auszeichnung wechselt nur, wenn sich Text oder Bilder der Seite ändern.
# Suchmaschinen richten sich nur nach Daten, die nachweislich stimmen. Fußzeile, Navigation, Skripte und Versionsnummern zählen nicht.
STAND = json.load(open(src('stand.json'), encoding='utf-8')) if os.path.exists(src('stand.json')) else {}
def stand(url):
    weg = url[len(BASE) + 1:]; pfad = os.path.join(ROOT, weg, 'index.html'); h = open(pfad, encoding='utf-8').read()
    kern = re.sub(r'\?v=\d+', '', re.sub(r'(?s)<(script|style|footer|nav)\b.*?</\1>', '', menue.OHNE.sub('', h))); k = hashlib.sha256(kern.encode()).hexdigest()[:12]
    if STAND.get(weg, [''])[0] != k: STAND[weg] = [k, date.today().isoformat()]
    neu = re.sub(r'("dateModified": ")[^"]*', r'\g<1>' + STAND[weg][1], h)
    if neu != h: open(pfad, 'w', encoding='utf-8').write(neu)
    return STAND[weg][1]

# Sitemap: Startseiten und Fallseiten mit Sprachpaaren und Hauptbild. Die Spiele selbst (spiel.html, fall2/, fall3/) stehen auf noindex.
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
for f, bilder in [(home_url, ['lp/og.jpg'])] + [((lambda l, n=n: case_url(l, n)), [OG[n]] + ([F[n]['bild'] + '.webp'] if n > 1 else [])) for n in FAELLE] + THEMEN.sitemap():
    for l in LANGS:
        sm.append(f'<url><loc>{f(l)}</loc><lastmod>{stand(f(l))}</lastmod>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{f(x)}"/>' for x in LANGS)
                  + f'<xhtml:link rel="alternate" hreflang="x-default" href="{f(site["default"])}"/>' + ''.join(f'<image:image><image:loc>{BASE}/{i}</image:loc></image:image>' for i in bilder) + '</url>')
sm.append('</urlset>')
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')
open(src('stand.json'), 'w', encoding='utf-8').write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(STAND[k])}' for k in sorted(STAND)) + '\n}\n')
open(os.path.join(ROOT, 'llms.txt'), 'w', encoding='utf-8').write(THEMEN.llms())
import seiten; seiten.MENUE = lambda l: (menue.css('../../'), menue.knopf(T[l]), menue.blatt(globals(), l, '../'))
seiten.build(ROOT, LANGS)
seiten.tester_seiten.build(globals(), seiten.PRIV)   # Bewerbung und Fragebogen für Testspieler
print('gebaut:', ', '.join(LANGS))
