"""Themenseiten für Besucher aus Suchmaschinen (zu zweit, Gruppe, Ausdrucken, wahre Fälle, Hörspiel).

Je Thema eine Datei src/themen/N_name.json mit allen Sprachen, gemeinsame Vorlage src/thema.html,
Gestaltung in lp/thema.css, Bedienung in lp/thema.js. Den Teil zwischen Kopf und Fragen baut hier je Thema
eine eigene Funktion, damit jede Seite etwas Eigenes zum Anfassen hat.
tools/build.py übergibt sich selbst (b) und bekommt Adressen, Fußzeilenlinks und Sitemap-Einträge zurück.
"""
import glob, html, json, os, re, sys

e = lambda s: html.escape(s, quote=True)
R = '../../'
ZAHLEN = {1: (29, 11, 15), 2: (35, 10, 15), 3: (26, 10, 17)}   # Indizien, Personen, Lügen, wie auf den Fallseiten und im Spiel gezählt
SEITEN = {1: 39, 2: 45, 3: 36}                                   # Seiten der Druck-PDFs, in allen Sprachen gleich
LAND = {'de': (1, 2, 3), 'en': (2, 3, 1), 'fr': (2, 1, 3), 'it': (1, 2, 3), 'es': (1, 2, 3)}       # Reihenfolge der Fälle: der aus dem eigenen Land zuerst
ABEND = ['fall2/img/titel', 'lp/zeugen2', 'lp/ev_briefe', 'img/amtszimmer']
# Hörproben aus Akt I, dieselben Sätze wie im Spiel
STIMMEN = [
    ('mutter', '{l}_mutter', 'lp/auguste', 'Auguste Wendler', None),
    ('dobbs', 'f2_{l}_dobbs', 'fall2/img/dobbs', 'Agnes Dobbs', {'de': 'Laut. Hat mit Schuhen nach dem Kater geworfen. Aber Weihnachten gab’s einen ganzen Schinken. Das tut nicht jede.', 'en': 'Loud. Threw shoes at the cat. But at Christmas there was a whole ham. Not every lady does that.', 'fr': 'Bruyante. Elle lançait des chaussures au matou. Mais à Noël, j’avais un jambon entier. Y en a pas beaucoup qui font ça.', 'it': 'Rumorosa. Tirava le scarpe al gatto. Ma a Natale c’era un prosciutto intero. Mica tutte lo fanno.', 'es': 'Ruidosa. Le tiraba zapatos al gato. Pero en Navidad me daba un jamón entero. Eso no lo hace cualquiera.'}),
    ('briggs', 'f2_{l}_briggs', 'fall2/img/briggs', 'Arthur Briggs', None),
    ('keough', 'f3_{l}_keough', 'fall3/img/keough', 'Dan Keough', {'de': 'Einen Brief, einen Anruf, einen verschwundenen Jungen. Und einen Staatsanwalt, der heute Abend einen Namen in der Zeitung sehen will. Ich hab schon Fälle mit weniger gelöst. Aber selten.', 'en': 'A letter, a phone call, a missing boy. And a state’s attorney who wants to see a name in the papers tonight. I’ve solved cases with less. Not often.', 'fr': 'Une lettre, un appel, un garçon disparu. Et un procureur qui veut voir un nom dans le journal ce soir. J’ai déjà résolu des affaires avec moins que ça. Mais rarement.', 'it': 'Una lettera, una telefonata, un ragazzo scomparso. E un procuratore che stasera vuole vedere un nome sul giornale. Ho risolto casi con meno. Ma di rado.', 'es': 'Una carta, una llamada, un muchacho desaparecido. Y un fiscal que esta noche quiere ver un nombre en el periódico. He resuelto casos con menos. Pero pocos.'}),
    ('julius', 'f3_{l}_julius', 'fall3/img/julius', 'Julius Kessler', None)]

def fr_zeichen(x):
    """Französische Zeichensetzung: geschütztes Leerzeichen vor : ; ! ? » und nach «, sowie zwischen Zahl und Einheit."""
    if isinstance(x, dict): return {k: (v if k == 'slug' else fr_zeichen(v)) for k, v in x.items()}
    if isinstance(x, list): return [fr_zeichen(v) for v in x]
    if not isinstance(x, str): return x
    x = re.sub(r' ([;!?])', '\u202f\\1', x); x = re.sub(r' ([:»%€])', '\u00a0\\1', x)
    return x.replace('« ', '«\u00a0')

class Themen:
    def __init__(self, b):
        self.b = b; self.L = b['LANGS']; self.D = []
        for p in sorted(glob.glob(os.path.join(b['ROOT'], 'src', 'themen', '*.json'))):
            d = json.load(open(p, encoding='utf-8'))
            for l in self.L:
                if l not in d: sys.exit(f'{p}: Sprache {l} fehlt')
                if set(d[l]) != set(d[self.L[0]]): sys.exit(f'{p} {l}: andere Schlüssel {set(d[l]) ^ set(d[self.L[0]])}')
            if 'fr' in d: d['fr'] = fr_zeichen(d['fr'])
            self.D.append(d)
    def url(self, d, l): return f'{self.b["BASE"]}/{l}/{d[l]["slug"]}/'
    def links(self, l, vor, ausser=None, nur=None):
        """Verweise auf die Themenseiten; vor ist der Weg zum Sprachordner."""
        return ''.join(f'<a href="{vor}{d[l]["slug"]}/">{e(d[l]["fuss"])}</a>' for d in self.D if d['id'] != ausser and (not nur or d['id'] in nur))
    def fuss(self, l, vor): return f'<nav class="themen" aria-label="{e(self.b["T"][l]["themen_h"])}">{self.links(l, vor)}</nav>'

    # ---------- Knöpfe ----------
    def los(self, l, n=1): return R + self.b['txt'](l, n)['play_url']
    def gruppe(self, l): return f'{self.b["GROUP_URL"]}?lang={l}'
    def knopf(self, d, l):
        t = d[l]
        if d['id'] == 'gruppe': return f'<a class="btn big" href="{self.gruppe(l)}">{e(t["btn"])}</a> <a class="btn ghost" href="{self.los(l)}">{e(t["btn2"])}</a>'
        return f'<a class="btn big" href="{self.los(l)}">{e(t["btn"])}</a>'

    # ---------- der eigene Teil je Thema ----------
    def zuzweit(self, t, l):
        p = t['probe']; T = self.b['T'][l]
        platz = lambda i: f'<fieldset class="platzp" data-p="{i}"><legend>{e(p[f"p{i}"])}</legend><button type="button" data-w="e">{e(p["ja"])}</button><button type="button" data-w="z">{e(p["nein"])}</button><p class="fertig" hidden>{e(p["fertig"])}</p></fieldset>'
        wege = ''.join(f'<article class="weg rv"><h3>{e(w["h"])}</h3><p>{e(w["p"])}</p><p class="gut">{e(w["gut"])}</p></article>' for w in t['wege'])
        abend = ''.join(f'<li><img src="{R}{ABEND[i]}.webp" alt="" loading="lazy"><h3>{e(a["h"])}</h3><p>{e(a["p"])}</p></li>' for i, a in enumerate(t['abend']))
        return f'''<section class="band probe" id="probe">
  <div class="inner">
    <h2 class="rv">{e(p["h"])}</h2>
    <p class="lead rv">{e(p["p"])}</p>
    <div class="ptisch rv" data-ee="{e(p["ee"])}" data-zz="{e(p["zz"])}" data-ez="{e(p["ez"])}">
      {platz(1)}
      <figure class="aussage"><img src="{R}lp/auguste.webp" alt="{e(T["verdict_who"])}" width="560" height="746" loading="lazy">
        <figcaption><blockquote>{e(T["verdict_q"])}</blockquote><button class="hoer" type="button" data-an="{e(p["pause"])}" data-aus="{e(p["play"])}" data-ton="{R}lp/audio/{l}_mutter.mp3"><span class="hi" aria-hidden="true"></span><span class="hl">{e(p["play"])}</span></button></figcaption></figure>
      {platz(2)}
      <div class="urteil" aria-live="polite"><p></p><span hidden><a class="btn" href="{self.los(l)}">{e(p["spiel"])}</a> <button class="btn ghost" type="button" data-neu>{e(p["neu"])}</button></span></div>
    </div>
  </div>
</section>
<section class="band wegeband">
  <div class="inner"><h2 class="rv">{e(t["wege_h"])}</h2><div class="wege">{wege}</div></div>
</section>
<section class="band wand">
  <div class="inner"><h2 class="rv">{e(t["abend_h"])}</h2>
    <div class="fadenw"><ol class="spuren">{abend}</ol><svg class="faden" aria-hidden="true"><path class="fs"/><path class="fl"/></svg></div>
  </div>
</section>'''

    def gruppe_(self, t, l):
        T = self.b['T'][l]
        zahl = ''.join(f'<button type="button" data-n="{i}" aria-pressed="{"true" if i == 4 else "false"}">{i}</button>' for i in range(1, 7))
        mappen = ''.join(f'<div class="mappe" data-m="{i}"><b>{e(x)}</b><i></i></div>' for i, x in enumerate(T['mappen']))
        grp = ''.join(f'<div class="grp" data-fuer="{i + 1}"><h3>{e(g["h"])} <span>{e(g["n"])}</span></h3><p>{e(g["p"])}</p></div>' for i, g in enumerate(T['grp']))
        runde = ''.join(f'<li class="rv"><h3>{e(r["h"])}</h3><p>{e(r["p"])}</p></li>' for r in t['runde'])
        return f'''<section class="band" id="gruppe">
  <div class="inner">
    <h2 class="rv" id="afrag">{e(t["aus_h"])}</h2>
    <p class="lead rv">{e(t["aus_p"])}</p>
    <div class="austeilen" data-du="{e(T["grp_du"])}" data-geraet="{e(T["grp_geraet"])}">
      <div class="azahl nurjs" role="group" aria-labelledby="afrag">{zahl}</div>
      <div class="atisch nurjs" aria-hidden="true">{mappen}</div>
      <div class="atext" aria-live="polite">{grp}</div>
    </div>
  </div>
</section>
<section class="band paper rundeband">
  <div class="inner"><h2 class="rv">{e(t["runde_h"])}</h2><ol class="runde">{runde}</ol></div>
</section>
<section class="band fernband">
  <div class="inner zwei">
    <div class="rv"><h2>{e(t["fern_h"])}</h2><p class="lead">{e(t["fern_p"])}</p></div>
    <div class="rv"><h2>{e(t["wer_h"])}</h2><p class="lead">{e(t["wer_p"])}</p></div>
  </div>
</section>'''

    def druck(self, t, l):
        g = t['regler']; b = self.b
        blatt = lambda v, alt: f'<img src="{R}lp/druck/silberberg_{l}_{v}.webp" alt="{e(alt)}" width="620" height="877" loading="lazy">'
        pak = ''.join(f'<li class="rv"><img src="{R}{b["COVER"][n]}.webp" alt="" loading="lazy" width="800" height="450"><b>{SEITEN[n]}<span>{e(t["seiten"])}</span></b><h3>{e(b["txt"](l, n)["case_h"])}</h3></li>' for n in LAND[l])
        schr = ''.join(f'<li class="rv"><h3>{e(s["h"])}</h3><p>{e(s["p"])}</p></li>' for s in t['schritte'])
        return f'''<section class="band reglerband">
  <div class="inner zwei">
    <div class="rv"><h2>{e(g["h"])}</h2><p class="lead">{e(g["p"])}</p><p class="notiz">{e(g["note"])}</p></div>
    <div class="regler rv"><div class="rb">{blatt("a", g["a"])}<div class="ob">{blatt("b", g["b"])}</div><span class="gr" aria-hidden="true"></span>
      <input class="nurjs" type="range" min="0" max="100" value="50" aria-label="{e(g["label"])}"></div><p class="rl"><span>{e(g["b"])}</span><span>{e(g["a"])}</span></p></div>
  </div>
</section>
<section class="band paper inhaltband">
  <div class="inner"><h2 class="rv">{e(t["inhalt_h"])}</h2><p class="lead rv">{e(t["inhalt_p"])}</p><ul class="pakete">{pak}</ul></div>
</section>
<section class="band schrband">
  <div class="inner"><h2 class="rv">{e(t["schritte_h"])}</h2><ol class="blaetter">{schr}</ol></div>
</section>
<section class="band warumband"><div class="inner rv"><h2>{e(t["warum_h"])}</h2><p class="lead">{e(t["warum_p"])}</p></div></section>'''

    def wahr(self, t, l):
        b = self.b; akten = ''
        for n in LAND[l]:
            x = b['txt'](l, n); i, p, lu = ZAHLEN[n]
            preis = b['T'][l]['buy_tag']
            akten += (f'<li class="rv"><a href="../{b["slug"](l, n)}/"><img src="{R}{b["COVER"][n]}.webp" alt="" width="800" height="450" loading="lazy">'
                      f'<div><p class="meta">{e(x["case_meta"].split(" · ")[0])}</p><h3>{e(x["case_h"])}</h3><p>{e(x["case_p"])}</p>'
                      f'<p class="zahl"><span><b>{i}</b> {e(t["a_ind"])}</span><span><b>{p}</b> {e(t["a_per"])}</span><span><b>{lu}</b> {e(t["a_lueg"])}</span></p>'
                      f'<span class="btn">{e(t["a_auf"])}</span> <span class="gratis">{e(preis)}</span></div></a></li>')
        soon = ''.join(f'<li><img src="{R}{c}.webp" alt="" width="800" height="450" loading="lazy"><p>{e(o)}<span>{e(t["a_soon"])}</span></p></li>' for c, n, o in b['soon'](l) if n not in b['MORE'])
        zeit = ''.join(f'<li class="rv"><b>{e(j)}</b><p>{e(s)}</p></li>' for j, s in t['zeit'])
        return f'''<section class="band aktenband">
  <div class="inner"><h2 class="rv">{e(t["akten_h"])}</h2><ol class="wakten">{akten}</ol><ul class="wbald rv">{soon}</ul></div>
</section>
<section class="band paper echtband"><div class="inner rv"><h2>{e(t["echt_h"])}</h2><p class="lead">{e(t["echt_p"])}</p></div></section>
<section class="band zeitband">
  <div class="inner"><h2 class="rv">{e(t["zeit_h"])}</h2><p class="lead rv">{e(t["zeit_p"])}</p><ol class="zeit">{zeit}</ol></div>
</section>'''

    def hoer(self, t, l):
        b = self.b; st = ''
        rolle = {}
        for n in (2, 3):
            for p in b['F'][n][l]['people']: rolle[p['id']] = p['r']
        for k, ton, bild, name, text in STIMMEN:
            text = text[l] if text else {'mutter': b['T'][l], 'briggs': b['txt'](l, 2), 'julius': b['txt'](l, 3)}[k]['verdict_q']
            r = b['T'][l]['verdict_who'].split(', ', 1)[1] if k == 'mutter' else rolle[k]
            st += (f'<li class="stimme rv"><button class="hoer" type="button" data-an="{e(t["pause"])}" data-aus="{e(t["play"])}" data-ton="{R}lp/audio/{ton.format(l=l)}.mp3" aria-label="{e(t["play"])}: {e(name)}">'
                   f'<img src="{R}{bild}.webp" alt="" width="720" height="960" loading="lazy"><span class="hi" aria-hidden="true"></span></button>'
                   f'<div><h3>{e(name)}</h3><p class="rolle">{e(r)}</p><blockquote class="mitlesen">{e(text)}</blockquote></div></li>')
        unter = ''.join(f'<article class="rv"><h3>{e(u["h"])}</h3><p>{e(u["p"])}</p></article>' for u in t['unter'])
        return f'''<section class="band stimmband">
  <div class="inner"><h2 class="rv">{e(t["stimmen_h"])}</h2><p class="lead rv">{e(t["stimmen_p"])}</p><ul class="stimmen">{st}</ul></div>
</section>
<section class="band paper unterband"><div class="inner"><h2 class="rv">{e(t["unter_h"])}</h2><div class="unter">{unter}</div></div></section>
<section class="band kiband"><div class="inner rv"><h2>{e(t["ki_h"])}</h2><p class="lead">{e(t["ki_p"])}</p></div></section>'''

    # ---------- Seite ----------
    def jsonld(self, d, l):
        b = self.b; t = d[l]; url = self.url(d, l)
        g = [b['org'](), b['website'](),
             {'@type': 'WebPage', '@id': url, 'url': url, 'name': t['title'], 'description': t['description'], 'inLanguage': l, 'isPartOf': {'@id': f'{b["BASE"]}/#website'},
              'about': {'@id': f'{b["BASE"]}/#game'}, 'primaryImageOfPage': f'{b["BASE"]}/{d["bild"]}.webp', 'dateModified': b['site']['lastmod'], 'breadcrumb': {'@id': url + '#pfad'}},
             {'@type': 'BreadcrumbList', '@id': url + '#pfad', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Truth Files', 'item': b['home_url'](l)}, {'@type': 'ListItem', 'position': 2, 'name': t['h1'].replace('\u00ad', ''), 'item': url}]},
             b['game'](l),
             {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': l, 'mainEntity': [{'@type': 'Question', 'name': q['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': q['a']}} for q in t['faq']]}]
        if d['id'] == 'wahr':
            g.append({'@type': 'ItemList', '@id': url + '#faelle', 'name': t['akten_h'], 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': b['txt'](l, n)['case_h'], 'url': b['case_url'](l, n)} for i, n in enumerate(LAND[l])]})
        return b['ld'](g)
    def seite(self, d, l):
        b = self.b; t = d[l]; rel = lambda x: f'../../{x}/{d[x]["slug"]}/'
        inhalt = {'zuzweit': self.zuzweit, 'gruppe': self.gruppe_, 'druck': self.druck, 'wahr': self.wahr, 'hoer': self.hoer}[d['id']]
        c = b['common'](l, lambda x: self.url(d, x), rel)
        c.update({'R': R, 'ID': d['id'], 'BILD': d['bild'], 'OGIMG': f'{b["BASE"]}/{d["bild"]}.webp', 'TITLE': e(t['title']), 'DESCRIPTION': e(t['description']), 'H1': e(t['h1']), 'LEAD': e(t['lead']),
                  'KNOPF': self.knopf(d, l), 'INHALT': inhalt(t, l), 'FAKTEN_H': e(t['fakten_h']), 'FAKTEN': ''.join(f'<div><dt>{e(x)}</dt><dd>{e(y)}</dd></div>' for x, y in t['fakten']),
                  'FAQ_H': e(t['faq_h']), 'TFAQ': '\n      '.join(f'<details{" open" if i == 0 else ""}><summary><h3>{e(q["q"])}</h3></summary><p>{e(q["a"])}</p></details>' for i, q in enumerate(t['faq'])),
                  'SCHLUSS_H': e(t['schluss_h']), 'PLAY_URL': b['PLAY_URL'], 'THEMEN_H': e(b['T'][l]['themen_h']), 'THEMEN': self.links(l, '../', d['id']), 'JSONLD': self.jsonld(d, l)})
        out = b['fill'](self.tpl, l, c)
        return out.replace('<script src="../../lp/lang.js">', b['alt_json'](l, rel) + '\n<script src="../../lp/lang.js">')
    def bauen(self):
        self.tpl = open(os.path.join(self.b['ROOT'], 'src', 'thema.html'), encoding='utf-8').read()
        for d in self.D:
            for l in self.L:
                o = os.path.join(self.b['ROOT'], l, d[l]['slug']); os.makedirs(o, exist_ok=True)
                open(os.path.join(o, 'index.html'), 'w', encoding='utf-8').write(self.seite(d, l).replace('/manifest.webmanifest', '/manifest.webmanifest' if l == 'de' else f'/manifest-{l}.webmanifest'))
    def sitemap(self): return [((lambda l, d=d: self.url(d, l)), [d['bild'] + '.webp']) for d in self.D]
    def llms(self):
        """/llms.txt: die nachprüfbaren Eckdaten für Assistenten, die solche Dateien lesen. Für Google ohne Belang."""
        b = self.b; o = ['# Truth Files', '', '> ' + b['T']['en']['description'], '',
            'Truth Files is an online murder mystery and detective game for adults (16+), based on solved historical crimes. It runs in the browser on phone, tablet and computer and as an Android app. No account, no ads, no subscription.', '',
            '## Facts', '',
            '- Players: solo, two people, or a group of 2 to 6 devices (up to 12 people); remote play works with a join code',
            '- Playing time: 1.5 to 2.5 hours per case',
            f'- Price: Act I of every case is free. One-off unlock: case 1 EUR {b["PREIS"][1]}, cases 2 and 3 EUR {b["PREIS"][2]} each, all three EUR {b["PAKET"]}. One unlock covers a whole group.',
            '- Languages: English, German, French, Italian, Spanish; all characters are voiced (AI voices) and every line can be read',
            '- Printable case files (PDF, standard and ink-saving) are included with an unlocked case',
            '- Names and some side settings are changed; the historical background is revealed after the player makes a charge',
            f'- Android app: {b["PLAY_URL"]}', '- Contact: post@truthfiles.app']
        for l in sorted(self.L, key=lambda x: x != 'en'):
            t = b['T'][l]; o += ['', f'## {t["name"]}', '', f'- [{t["title"]}]({b["home_url"](l)})']
            o += [f'- [{b["txt"](l, n)["case_h"]}]({b["case_url"](l, n)}): {b["txt"](l, n)["case_description"]}' for n in b['FAELLE']]
            o += [f'- [{d[l]["h1"].replace(chr(173), '')}]({self.url(d, l)}): {d[l]["description"]}' for d in self.D]
        return '\n'.join(o) + '\n'
