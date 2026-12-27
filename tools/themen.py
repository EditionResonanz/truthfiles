"""Themenseiten für Besucher aus Suchmaschinen (zu zweit, Gruppe, Ausdrucken, wahre Fälle, Hörspiel).

Je Thema eine Datei src/themen/N_name.json mit allen Sprachen, gemeinsame Vorlage src/thema.html,
Gestaltung in lp/thema.css, Bedienung in lp/thema.js. Den Teil zwischen Kopf und Fragen baut hier je Thema
eine eigene Funktion, damit jede Seite etwas Eigenes zum Anfassen hat.
tools/build.py übergibt sich selbst (b) und bekommt Adressen, Fußzeilenlinks und Sitemap-Einträge zurück.
"""
import glob, html, json, os, re, sys
import tag_orte, tag_titel

e = lambda s: html.escape(s, quote=True)
R = '../../'
ZAHLEN = {1: (29, 11, 15), 2: (35, 10, 15), 3: (26, 10, 17), 4: (36, 10, 15), 5: (40, 10, 16), 6: (39, 11, 16)}   # Indizien, Personen, Lügen, wie auf den Fallseiten und im Spiel gezählt
SEITEN = {1: 39, 2: 45, 3: 36, 4: 46, 5: 50, 6: 49}                                   # Seiten der Druck-PDFs, in allen Sprachen gleich
LAND = {'de': (1, 2, 3, 4, 5, 6), 'en': (2, 3, 6, 1, 4, 5), 'fr': (4, 2, 1, 3, 5, 6), 'it': (5, 1, 2, 3, 4, 6), 'es': (1, 2, 3, 4, 5, 6)}       # Reihenfolge der Fälle: der aus dem eigenen Land zuerst
ABEND = ['fall2/img/titel', 'lp/zeugen2', 'lp/ev_briefe', 'img/amtszimmer']
# Hörproben aus Akt I, dieselben Sätze wie im Spiel
STIMMEN = [
    ('mutter', '{l}_mutter', 'lp/auguste', 'Auguste Wendler', None),
    ('dobbs', 'f2_{l}_dobbs', 'fall2/img/dobbs', 'Agnes Dobbs', {'de': 'Laut. Hat mit Schuhen nach dem Kater geworfen. Aber Weihnachten gab’s einen ganzen Schinken. Das tut nicht jede.', 'en': 'Loud. Threw shoes at the cat. But at Christmas there was a whole ham. Not every lady does that.', 'fr': 'Bruyante. Elle lançait des chaussures au matou. Mais à Noël, j’avais un jambon entier. Y en a pas beaucoup qui font ça.', 'it': 'Rumorosa. Tirava le scarpe al gatto. Ma a Natale c’era un prosciutto intero. Mica tutte lo fanno.', 'es': 'Ruidosa. Le tiraba zapatos al gato. Pero en Navidad me daba un jamón entero. Eso no lo hace cualquiera.'}),
    ('briggs', 'f2_{l}_briggs', 'fall2/img/briggs', 'Arthur Briggs', None),
    ('keough', 'f3_{l}_keough', 'fall3/img/keough', 'Dan Keough', {'de': 'Einen Brief, einen Anruf, einen verschwundenen Jungen. Und einen Staatsanwalt, der heute Abend einen Namen in der Zeitung sehen will. Ich hab schon Fälle mit weniger gelöst. Aber selten.', 'en': 'A letter, a phone call, a missing boy. And a state’s attorney who wants to see a name in the papers tonight. I’ve solved cases with less. Not often.', 'fr': 'Une lettre, un appel, un garçon disparu. Et un procureur qui veut voir un nom dans le journal ce soir. J’ai déjà résolu des affaires avec moins que ça. Mais rarement.', 'it': 'Una lettera, una telefonata, un ragazzo scomparso. E un procuratore che stasera vuole vedere un nome sul giornale. Ho risolto casi con meno. Ma di rado.', 'es': 'Una carta, una llamada, un muchacho desaparecido. Y un fiscal que esta noche quiere ver un nombre en el periódico. He resuelto casos con menos. Pero pocos.'}),
    ('julius', 'f3_{l}_julius', 'fall3/img/julius', 'Julius Kessler', None)]

# Seiten mit eigenem Werkzeug
EIGENE = {'gruppe': 'abend', 'fern': 'fern', 'valentin': 'valentin', 'tag': 'tag', 'hoeren': 'hoeren', 'flucht': 'flucht/flucht'}   # Themenseiten mit eigenen Dateien lp/<name>.css und lp/<name>.js
STAND = {'raetsel': 2, 'hoeren': 2}   # Fassung der eigenen CSS-Datei einer Seite, bei jeder Änderung hochzählen
WERKZEUG = ('tafel', 'raetsel', 'sofort')
RAETSEL_BILD = ['fall2/img/salon_g', 'img/ev_klopfen', 'img/cover_moor', 'img/cover_zug']
SOFORT_BILD = ['fall2/img/stadt', 'fall2/img/varietee', 'fall2/img/praxis', 'fall2/img/gericht']
STAND.update({'tag': 2, 'tag.js': 2})   # Rätsel des Tages: lp/tag.css und lp/tag.js. Eigene Skripte zählen getrennt von der CSS-Datei, Schlüssel mit .js
# Beispieltafel: Bild (lp/tafel/), Platz quer (1600 x 900) und hoch (900 x 1200) als [x, y, Größe], Drehung, Zettelfarbe; Texte je Sprache in 7_tafel.json
TAFEL_BEISPIEL = [
    {'t': 'h', 'q': [800, 66], 'h': [450, 62, .95], 'r': -1},
    {'t': 'p', 'b': 'o1', 'q': [800, 620, 1.15], 'h': [450, 700, 1.1], 'r': 1.5},
    {'t': 'p', 'b': 'p13', 'q': [450, 310, 1.05], 'h': [120, 310], 'r': -3},
    {'t': 'p', 'b': 'p12', 'q': [1150, 300, 1.05], 'h': [778, 310], 'r': 2.5},
    {'t': 'p', 'b': 'p7', 'q': [430, 700, 1.05], 'h': [170, 980], 'r': 2},
    {'t': 'n', 'c': 0, 'q': [180, 330, 1.1], 'h': [338, 330], 'r': 2},
    {'t': 'p', 'b': 'o2', 'q': [1370, 690, 1.1], 'h': [690, 1010], 'r': -2},
    {'t': 'n', 'c': 1, 'q': [1430, 320, 1.1], 'h': [562, 335], 'r': 3},
    {'t': 'n', 'c': 2, 'q': [170, 740, 1.1], 'h': [418, 1050], 'r': -2}]
TAFEL_FAEDEN = [(1, 2), (1, 3), (1, 4), (2, 5), (3, 6), (3, 7), (4, 8)]

def fr_zeichen(x):
    """Französische Zeichensetzung: geschütztes Leerzeichen vor : ; ! ? » und nach «, sowie zwischen Zahl und Einheit."""
    if isinstance(x, dict): return {k: (v if k == 'slug' else fr_zeichen(v)) for k, v in x.items()}
    if isinstance(x, list): return [fr_zeichen(v) for v in x]
    if not isinstance(x, str): return x
    x = re.sub(r' ([;!?])', '\u202f\\1', x); x = re.sub(r' ([:»%€])', '\u00a0\\1', x)
    return x.replace('« ', '«\u00a0')

# Geschenkseite: welche Gutscheine verkauft werden, 3 und 5 Fälle nach Wahl
PAKETE = (3, 5)
KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev/kauf/geschenk{n}?lang={l}'
GUTSCHEIN = {3: '9.99', 5: '14.99'}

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
    def weg(self, id, l): return next(d[l]['slug'] for d in self.D if d['id'] == id) + '/'
    def fuss(self, l, vor): return f'<nav class="themen" aria-label="{e(self.b["T"][l]["themen_h"])}">{self.links(l, vor)}</nav>'

    # ---------- Knöpfe ----------
    def los(self, l, n=1): return R + self.b['txt'](l, n)['play_url']
    def gruppe(self, l): return f'{self.b["GROUP_URL"]}?lang={l}'
    def knopf(self, d, l):
        t = d[l]
        if d['id'] == 'geschenk': return f'<a class="btn big nurweb" href="#kaufen">{e(t["btn"])}</a> <a class="btn ghost" href="{R}geschenk/gutschein/#l={l}" data-gen>{e(t["btn2"])}</a>'
        if d['id'] == 'gruppe': return f'<a class="btn big" href="{self.gruppe(l)}">{e(t["btn"])}</a> <a class="btn ghost nurjs" href="#planen">{e(t["plan"]["knopf"])}</a> <a class="btn ghost" href="{self.los(l)}">{e(t["btn2"])}</a>'
        if d['id'] == 'raetsel': return f'<a class="btn big" href="#r1">{e(t["btn"])}</a>'
        if d['id'] == 'fern': return f'<a class="btn big" href="#akte">{e(t["btn"])}</a> <a class="btn ghost" href="{self.gruppe(l)}">{e(t["btn2"])}</a>'
        if d['id'] == 'valentin': return f'<a class="btn big" href="#vorladung">{e(t["btn"])}</a> <a class="btn ghost" href="{self.los(l, LAND[l][0])}">{e(t["btn2"])}</a>'
        if d['id'] == 'sofort': return f'<a class="btn big" href="{self.los(l, 2)}">{e(t["btn"])}</a>'
        if d['id'] == 'tag': return f'<a class="btn big" href="#tag">{e(t["btn"])}</a>'
        if d['id'] == 'hoeren': return f'<a class="btn big" href="{self.los(d["ton"], 2)}">{e(t["btn"])}</a>'
        if d['id'] == 'flucht': return f'<button class="btn big nurjs" type="button" data-flucht="{e(t["btn"])}" data-weiter="{e(t["weiter"])}" data-spiel="{e(self.los(l, LAND[l][0]))}" data-store="{e(self.b["PLAY_URL"])}">{e(t["btn"])}</button>'
        return f'<a class="btn big" href="{self.los(l)}">{e(t["btn"])}</a>'

    # ---------- der eigene Teil je Thema ----------
    def zuzweit(self, t, l):
        p = t['probe']; T = self.b['T'][l]
        platz = lambda i: f'<fieldset class="platzp" data-p="{i}"><legend>{e(p[f"p{i}"])}</legend><button type="button" data-w="e">{e(p["ja"])}</button><button type="button" data-w="z">{e(p["nein"])}</button><p class="fertig" hidden>{e(p["fertig"])}</p></fieldset>'
        fern = lambda i, x: f'<a href="../{self.weg("fern", l)}">{e(x)}</a>' if i == 1 else e(x)   # zwei Geräte, zwei Orte: weiter zur Seite für Paare auf Entfernung
        wege = ''.join(f'<article class="weg rv"><h3>{e(w["h"])}</h3><p>{e(w["p"])}</p><p class="gut">{fern(i, w["gut"])}</p></article>' for i, w in enumerate(t['wege']))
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

    def abend(self, p, l):
        """Krimiabend planen: Einladung, die sich mitschreibt (lp/abend.js)."""
        b = self.b; f = p['feld']; bild = lambda n: f'{R}{b["COVER"][n]}.webp'; name = lambda n: b['txt'](l, n)['case_h'].replace('\u00ad', '')
        faelle = ''.join(f'<label><input type="radio" name="fall" value="{n}" data-name="{e(name(n))}"{" checked" if n == 1 else ""}><img src="{bild(n)}" alt="" width="800" height="450" loading="lazy">{e(name(n))}</label>' for n in LAND[l])
        k = p['karte']; zeilen = ''.join(f'<div><dt>{e(k[x])}</dt><dd data-f="{x}"></dd></div>' for x in ('wann', 'wo', 'fall', 'ende', 'mit'))
        daten = json.dumps({**k, 'link': b['BASE'] + f'/{l}/' + self.weg('gruppe', l)}, ensure_ascii=False).replace('<', '\\u003c')
        return f'''<section class="band paper abendplan nurjs" id="planen">
  <div class="inner">
    <h2 class="rv">{e(p["h"])}</h2>
    <p class="lead rv">{e(p["p"])}</p>
    <div class="aplan">
      <form id="aform" class="afelder" autocomplete="off">
        <label>{e(f["tag"])}<input type="date" name="tag"></label>
        <label>{e(f["zeit"])}<input type="time" name="zeit" value="20:00"></label>
        <label class="breit">{e(f["ort"])}<input type="text" name="ort" maxlength="80" placeholder="{e(k["ort"])}"></label>
        <fieldset><legend>{e(f["fall"])}</legend><div class="afaelle">{faelle}</div></fieldset>
      </form>
      <div>
        <div class="akarte"><img src="{bild(1)}" alt="" width="800" height="450" loading="lazy"><h3>{e(k["titel"])}</h3><dl>{zeilen}</dl></div>
        <p class="aknopf"><button class="btn" type="button" data-a="teil" hidden>{e(p["teil"])}</button><button class="btn ghost" type="button" data-a="kopier">{e(p["kopier"])}</button></p>
        <p class="ameld" role="status"></p>
      </div>
    </div>
  </div>
  <script type="application/json" id="abend-daten">{daten}</script>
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
    <div class="rv"><h2>{e(t["fern_h"])}</h2><p class="lead">{e(t["fern_p"])}</p><p>{self.links(l, "../", nur=("fern",))}</p></div>
    <div class="rv"><h2>{e(t["wer_h"])}</h2><p class="lead">{e(t["wer_p"])}</p></div>
  </div>
</section>
{self.abend(t["plan"], l)}'''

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
        b = self.b; st = ''; h = next(x for x in self.D if x['id'] == 'hoeren'); v = h[l]['auf_hoer']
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
<section class="band kiband"><div class="inner rv"><h2>{e(t["ki_h"])}</h2><p class="lead">{e(t["ki_p"])}</p></div></section>
<section class="band"><div class="inner zwei" style="align-items:center"><div class="rv"><h2>{e(v[0])}</h2><p class="lead">{e(v[1])}</p><p class="tknopf"><a class="btn ghost" href="../{h[l]["slug"]}/">{e(v[2])}</a></p></div><img class="rv" src="{R}lp/hoeren/titel.webp" alt="" width="1280" height="720" loading="lazy" style="display:block;width:100%;height:auto;box-shadow:0 24px 60px rgba(0,0,0,.6)"></div></section>'''

    def fern(self, t, l):
        """Paare auf Entfernung: ein Rätsel in zwei Hälften (lp/fern.js). Ohne Skript stehen beide Hälften und die Auflösung lesbar da."""
        r = t['r']; b = self.b; T = b['T']; d = next(x for x in self.D if x['id'] == 'fern')
        def haelfte(h):
            zeilen = ''.join(f'<div><dt>{e(x["n"])} <span>{e(x["b"])}</span></dt><dd>{e(x[h])}</dd></div>' for x in r['leute'])
            return (f'<article class="zh z{h}"><header><h3>{e(r[h + "_h"])}</h3><p>{e(r[h + "_d"])}</p></header>'
                    f'<button class="btn nurjs" type="button" data-nimm="{h}">{e(r[h + "_btn"])}</button><dl>{zeilen}</dl></article>')
        namen = ''.join(f'<button type="button">{e(x["n"])}<span>{e(x["b"])}</span></button>' for x in r['leute'])
        daten = json.dumps({'t': r['taeter'], 'f': [x.get('f', '') for x in r['leute']], 'ja_w': r['ja_w'], 'ja_p': r['ja_p'], 'ganz': r['loes'], 'kopiert': r['kopiert'],
                            'l': {x: {'u': self.url(d, x), 'w': d[x]['r']['brief_w'], 'p': d[x]['r']['brief_p']} for x in self.L}}, ensure_ascii=False).replace('<', '\\u003c')
        reihe = [l] + [x for x in self.L if x != l]
        opt = ''.join(f'<option value="{x}">{e(T[x]["name"])}</option>' for x in reihe)
        st = ''.join(f'<li class="stimme" lang="{x}"><button class="hoer" type="button" data-an="{e(T[x]["name"])}" data-aus="{e(T[x]["name"])}" data-ton="{R}lp/audio/{x}_mutter.mp3" aria-label="{e(t["play"])}: {e(T[x]["name"])}"><span class="hi" aria-hidden="true"></span><span class="hl">{e(T[x]["name"])}</span></button>'
                     f'<blockquote class="mitlesen">{e(T[x]["verdict_q"])}</blockquote></li>' for x in reihe)
        abend = ''.join(f'<li class="rv"><h3>{e(a["h"])}</h3><p>{e(a["p"])}</p></li>' for a in t['abend'])
        return f'''<section class="band zweist" id="akte">
  <div class="inner">
    <h2 class="rv">{e(r["h"])}</h2>
    <p class="lead rv">{e(r["p"])}</p>
    <p class="zgesch rv">{e(r["gesch"])}</p>
    <div class="zakte">
      <div class="zpaar">
        {haelfte('w')}
        <div class="zfehlt nurjs">
          <div class="zsend"><h3>{e(r["schick_h"])}</h3><p>{e(r["schick_p"])}</p>
            <label>{e(r["sprache"])}<select>{opt}</select></label>
            <p class="zbrief"></p>
            <div class="zknopf"><button class="btn" type="button" data-teil hidden>{e(r["teil"])}</button><button class="btn ghost" type="button" data-kopier>{e(r["kopier"])}</button></div>
            <p class="zmeld" role="status"></p></div>
          <div><p class="zda" hidden>{e(r["da"])}</p></div>
        </div>
        {haelfte('p')}
      </div>
      <p class="zallein nurjs"><button type="button" data-beide>{e(r["allein"])}</button></p>
      <div class="zfrage">
        <h3>{e(r["frage"])}</h3><p>{e(r["frage_p"])}</p>
        <div class="znamen nurjs">{namen}</div>
        <p class="zant nurjs" role="status"></p>
        <div class="zloes" hidden><p class="zja">{e(r["ja"])}</p><p class="zvor">{e(r["ja_vor"])}</p><p class="zsatz"></p><details><summary>{e(r["loes_h"])}</summary><p>{e(r["loes"])}</p></details></div>
        <noscript><details><summary>{e(r["loes_h"])}</summary><p>{e(r["loes"])}</p></details></noscript>
      </div>
      <div class="zdanach" hidden><p>{e(r["danach"])}</p><a class="btn big" href="{self.gruppe(l)}">{e(r["danach_btn"])}</a></div>
    </div>
  </div>
  <script type="application/json" id="fern-daten">{daten}</script>
</section>
<section class="band fspr">
  <div class="inner zwei">
    <div class="rv"><h2>{e(t["s_h"])}</h2><p class="lead">{e(t["s_p"])}</p><figure class="fbild"><img src="{R}lp/auguste.webp" alt="{e(T[l]["verdict_who"])}" width="560" height="746" loading="lazy"><figcaption>{e(T[l]["verdict_who"])}</figcaption></figure></div>
    <ul class="stimmen rv">{st}</ul>
  </div>
</section>
<section class="band paper"><div class="inner"><h2 class="rv">{e(t["a_h"])}</h2><ol class="leitung">{abend}</ol></div></section>'''

    def vfaelle(self, l=None):
        """Fälle der Valentinsseite: alle, zu denen es ein Menü gibt, aufsteigend (so zählt auch lp/valentin.js)."""
        d = next(x for x in self.D if x['id'] == 'valentin'); return [n for n in sorted(LAND['de']) if n <= min(len(d[x]['menue']) for x in self.L)]

    def valentin(self, t, l):
        """Valentinstag zu zweit: Vorladung als Bild und Link (lp/valentin.js), je Fall Essen und Musik."""
        b = self.b; v = t['v']; f = v['feld']; T = b['T']; d = next(x for x in self.D if x['id'] == 'valentin'); n0 = LAND[l][0]
        name = lambda n, x=l: b['txt'](x, n)['case_h'].replace('\u00ad', ''); ort = lambda n, x=l: b['txt'](x, n)['case_meta'].split(' · ')[0]
        faelle = ''.join(f'<label><input type="radio" name="fall" value="{n}"{" checked" if n == n0 else ""}><img src="{R}{b["COVER"][n]}.webp" alt="" width="800" height="450" loading="lazy">{e(ort(n))}</label>' for n in LAND[l] if n in self.vfaelle())
        gruende = ''.join(f'<option value="{i}">{e(g)}</option>' for i, g in enumerate(v['gruende'])) + f'<option value="x">{e(v["eigen"])}</option>'
        reihe = [l] + [x for x in self.L if x != l]
        spr = ''.join(f'<option value="{x}">{e(T[x]["name"])}</option>' for x in reihe)
        antw = ''.join(f'<button type="button">{e(a)}</button>' for a in v['antworten'])
        daten = json.dumps({'l': {x: {**d[x]['v']['doc'], 'u': self.url(d, x), 'gruende': d[x]['v']['gruende'], 'faelle': [f'{name(n, x)}, {ort(n, x)}' for n in self.vfaelle(l)], 'ort_p': d[x]['v']['ort_p'], 'nachricht': d[x]['v']['nachricht'], 'datei': d[x]['v']['datei']} for x in self.L},
                            'weg': [f'../{b["slug"](l, n)}/' for n in self.vfaelle(l)], 'antw': v['antw'], 'kopiert': v['kopiert'], 'gesichert': v['gesichert'], 'papier': R + 'img/papier.webp', 'siegel': R + 'lp/buch/siegel_w.webp'}, ensure_ascii=False).replace('<', '\\u003c')
        karten = ''.join(f'<li class="rv"><img src="{R}{b["COVER"][n]}.webp" alt="" width="800" height="450" loading="lazy"><h3>{e(ort(n))}</h3><p class="vname">{e(name(n))}</p><dl><dt>{e(t["essen_l"])}</dt><dd>{e(t["menue"][n - 1]["essen"])}</dd><dt>{e(t["musik_l"])}</dt><dd>{e(t["menue"][n - 1]["musik"])}</dd></dl><a href="../{b["slug"](l, n)}/">{e(t["akte_l"])}</a></li>' for n in LAND[l] if n in self.vfaelle())
        abend = ''.join(f'<li><h3>{e(a["h"])}</h3><p>{e(a["p"])}</p></li>' for a in t['abend'])
        return f'''<section class="band vband" id="vorladung">
  <div class="inner">
    <h2 class="rv">{e(v["h"])}</h2>
    <p class="lead rv">{e(v["p"])}</p>
    <div class="vorl">
      <div>
        <form class="vfelder nurjs" autocomplete="off">
          <label>{e(f["an"])}<input type="text" name="an" maxlength="30" placeholder="{e(v["doc"]["an_p"])}"></label>
          <label>{e(f["von"])}<input type="text" name="von" maxlength="30" placeholder="{e(v["doc"]["von_p"])}"></label>
          <label class="breit">{e(f["grund"])}<select name="grund">{gruende}</select></label>
          <label class="breit veigen" hidden>{e(v["eigen_p"])}<input type="text" name="eigen" maxlength="90"></label>
          <label class="vkurz">{e(f["tag"])}<input type="date" name="tag"></label>
          <label class="vkurz">{e(f["zeit"])}<input type="time" name="zeit" value="19:30"></label>
          <label>{e(f["ort"])}<input type="text" name="ort" maxlength="46" placeholder="{e(v["ort_p"])}"></label>
          <label>{e(f["sprache"])}<select name="sprache">{spr}</select></label>
          <fieldset><legend>{e(f["fall"])}</legend><div class="vfaelle">{faelle}</div></fieldset>
        </form>
        <div class="vda"><h3>{e(v["da_h"])}</h3><p>{e(v["da_p"])}</p><div class="vantw">{antw}</div><p class="vantwort" role="status"></p>
          <div class="vdanach"><p>{e(v["weiter"])}</p><a class="btn vfallweg" href="../{b["slug"](l, n0)}/">{e(v["fall"])}</a></div>
          <p><button class="btn ghost" type="button" data-gegen>{e(v["gegen"])}</button></p></div>
      </div>
      <div class="vblatt">
        <canvas class="nurjs" width="1080" height="1500" role="img"></canvas>
        <noscript><img class="vmuster" src="{R}lp/valentin/vorladung_{l}.webp" alt="{e(v["muster"])}" width="720" height="1000" loading="lazy"></noscript>
        <p class="vknopf nurjs"><button class="btn" type="button" data-teil hidden>{e(v["teil"])}</button><button class="btn ghost" type="button" data-kopier>{e(v["kopier"])}</button><button class="btn ghost" type="button" data-bild>{e(v["bild"])}</button><button class="btn ghost" type="button" data-druck>{e(v["druck"])}</button></p>
        <p class="vmeld" role="status"></p>
        <img class="vdruck" alt="">
      </div>
    </div>
  </div>
  <script type="application/json" id="valentin-daten">{daten}</script>
</section>
<section class="band"><div class="inner"><h2 class="rv">{e(t["m_h"])}</h2><p class="lead rv">{e(t["m_p"])}</p><ul class="vkarten">{karten}</ul></div></section>
<section class="band paper vabend"><div class="inner zwei"><img class="rv" src="{R}lp/valentin/akte.webp" alt="" width="1920" height="1080" loading="lazy"><div class="rv"><h2>{e(t["a_h"])}</h2><ol>{abend}</ol></div></div></section>
<section class="band vwege"><div class="inner zwei">
  <div class="rv"><h2>{e(t["z_h"])}</h2><p class="lead">{e(t["z_p"])}</p><a class="btn" href="../{self.weg("fern", l)}">{e(t["z_btn"])}</a></div>
  <div class="rv"><h2>{e(t["g_h"])}</h2><p class="lead">{e(t["g_p"])}</p><a class="btn ghost" href="../{self.weg("gruppe", l)}">{e(t["g_btn"])}</a></div>
</div></section>'''

    def tag_daten(self, t, l):
        """Orte, Leute und Dinge aus tools/tag_orte.py in der Sprache der Seite, dazu die Überschriften (tools/tag_titel.py) und die Satzbausteine für lp/tag.js."""
        uhr = {'de': lambda h, m: f'{h}:{m:02d}' if m else str(h), 'en': lambda h, m: f'{h % 12 or 12}:{m:02d}', 'fr': lambda h, m: f'{h}\u00a0h' + (f'\u00a0{m:02d}' if m else '')}.get(l, lambda h, m: f'{h}:{m:02d}')
        tab = uhr if l in ('en', 'fr') else lambda h, m: f'{h}:{m:02d}'
        def raum(id, x, y, b, h):
            f = tag_orte.RAUM[id][l].split('|'); return [x, y, b, h, f[0], f[1], f[2] if l in ('de', 'es') else '', '' if l == 'fr' else f[-1]]   # Schild, wo, wen, woher
        def wer(id):
            bild, g, n = tag_orte.LEUTE[id]; n = n[l].split('|'); akk = n[-1]
            if l == 'es': akk = 'al ' + akk[3:] if akk.startswith('el ') else 'a ' + akk
            return [bild, g, n[0], akk]
        def ding(x):
            x = x[l]; return [x, re.sub(r'^der (\w+e) (?=[A-ZÄÖÜ])', r'den \1n ', x) if re.match(r'der \w+e [A-ZÄÖÜ]', x) else re.sub(r'^der ', 'den ', x)] if l == 'de' else [x, x]
        return {'orte': [{'id': o['id'], 'name': o['name'][l], 'stufe': o['stufe'], 'min': o['zeiten'], 'uhr': [uhr(*divmod(z, 60)) for z in o['zeiten']], 'tab': [tab(*divmod(z, 60)) for z in o['zeiten']],
                          'r': [raum(*x) for x in o['raeume']], 'l': [wer(x) for x in o['leute']], 'd': [ding(x) for x in o['dinge']]} for o in tag_orte.ORTE],
                'titel': ' '.join(tag_titel.lesen()), 'ui': t['ui'], 'satz': t['satz'], 'grund': t['grund'], 'anfang': tag_orte.ANFANG, 'ende': tag_orte.ENDE}

    def tag(self, t, l):
        """Rätsel des Tages: Wer lügt? (lp/tag.js). Die Rätsel rechnet tools/tag_rechner.py vor. Ohne Skript bleiben Regeln, Beispiel und Wochenplan lesbar."""
        b = self.b; u = t['ui']; d = next(x for x in self.D if x['id'] == 'tag'); n0 = LAND[l][0]; i, p, lu = ZAHLEN[n0]
        daten = json.dumps({**self.tag_daten(t, l), 'url': self.url(d, l), 'fall': [self.los(l, n0), f'{R}{b["COVER"][n0]}.webp', t['fall_btn']]}, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
        regeln = ''.join(f'<li>{e(x)}</li>' for x in u['regeln']); zahl = lambda n: u['zahl'][n]
        # Beispiel: vier Leute in der Villa, die Siegel stehen dort, wo die Sätze sie hinstellen (Mitte des Raums, Prozent vom Plan)
        v = tag_orte.ORTE[0]; mitte = {k: ((x + w / 2) / 12, (y + h / 2 + 22) / 9) for k, x, y, w, h in v['raeume']}
        bild = lambda k: tag_orte.LEUTE[k][0]; wer = ('butler', 'koechin', 'gaertner', 'notar')
        siegel = lambda n, z='', s='': f'<span class="siegel f{n}{z}"{s}><svg class="tz" viewBox="0 0 256 256" aria-hidden="true"><use href="{R}lp/tag/zeichen.svg#{bild(wer[n])}"/></svg></span>'
        frueh = {'fr': '21\u00a0h\u00a045', 'en': '9:45'}.get(l, '21:45')   # die Köchin und der Notar um Viertel vor zehn
        marke = lambda n, raum, dx=0, z='', x='': siegel(n, ' marke da' + z, f' style="left:{mitte[raum][0] + dx:.1f}%;top:{mitte[raum][1]:.1f}%"').replace('</svg></span>', '</svg>' + (f'<small>{x}</small>' if x else '') + '</span>')
        schilder = ''.join(f'<span class="schild" style="left:{x / 12:.2f}%;top:{(y + 20) / 9:.2f}%;width:{w / 12:.2f}%"><b>{e(tag_orte.RAUM[k][l].split("|")[0])}</b></span>' for k, x, y, w, h in v['raeume'])
        (wx, wy), (sx, sy), (dx, dy) = [(mitte[k][0] * 12, mitte[k][1] * 9) for k in ('wintergarten', 'salon', 'diele')]; faden = f'M{wx + 60:.0f} {wy:.0f}Q{wx + 70:.0f} {sy + 170:.0f} {sx + 30:.0f} {sy + 40:.0f}Q{dx + 120:.0f} {sy + 170:.0f} {dx + 60:.0f} {dy:.0f}'
        bsp = ''.join(f'<li class="zettel f{n}">{siegel(n)}<h3>{e(a)}</h3><p>{e(s)}</p></li>' for n, (a, s) in enumerate(t['bsp']))
        schritte = ''.join(f'<li><h3>{e(h)}</h3><p>{e(x)}</p></li>' for h, x in t['bsp_s'])
        woche = ''.join(f'<li><a href="#uebung-{n + 1}" data-uebung="{n + 1}"><img src="{R}lp/tag/{o["id"]}_k.webp" alt="" width="480" height="360" loading="lazy"><span class="wtag">{e(t["tage"][n])}</span><h3>{e(o["name"][l])}</h3><p>{e(t["tag_z"].format(n=zahl(o["leute_n"]), s=u["stufen"][o["stufe"] - 1])[:1].upper() + t["tag_z"].format(n=zahl(o["leute_n"]), s=u["stufen"][o["stufe"] - 1])[1:])}</p><span class="wueb">{e(t["ueben"])}</span></a></li>' for n, o in enumerate(tag_orte.ORTE))
        return f'''<section class="tagtisch laedt" id="tag" data-r="{R}" aria-labelledby="tagh">
  <div class="taggrund" aria-hidden="true"></div>
  <div class="inner">
    <header class="tagkopf"><h1 id="tagh">{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></header>
    <noscript><p class="tagohne">{e(u["ohne"])}</p></noscript>
    <div class="tagspiel nurjs">
      <div class="taglinks">
        <div class="tagfall">
          <button class="tagton" type="button"></button>
          <p class="tagdatum">&nbsp;</p>
          <h2 class="tagort">&nbsp;</h2>
          <p class="tagstufe">&nbsp;</p>
          <p class="tagtat">&nbsp;</p>
          <p class="tagwer">&nbsp;</p>
          <details class="tagregeln" open><summary>{e(u["regeln_h"])}</summary><div><ol>{regeln}</ol><p class="tagzufall">{e(u["zufall"])}</p></div></details>
        </div>
        <div class="tagplan">
          <div class="tagblatt"><img src="{R}lp/tag/villa.webp" alt="" width="1440" height="1080" fetchpriority="high"><div class="tagschilder" aria-hidden="true"></div><svg viewBox="0 0 1200 900" aria-hidden="true"></svg><div class="tagmarken" aria-hidden="true"></div><div class="tagpaare" aria-hidden="true" hidden></div></div>
          <div class="tagleiste"><div class="taguhren" role="group" aria-label="{e(u["uhren"])}"></div><button class="tagalle" type="button">{e(u["alle_an"])}</button></div>
          <p class="nurhoer taghoer" role="status"></p>
        </div>
      </div>
      <div class="tagrechts">
        <p class="tagtipp">{e(u["tipp"])}</p>
        <div class="tagleute"></div>
        <div class="tagurteil"></div>
      </div>
    </div>
  </div>
  <script type="application/json" id="tag-daten">{daten}</script>
</section>
<section class="band tagwoche">
  <div class="inner">
    <h2 class="rv">{e(t["woche_h"])}</h2>
    <p class="lead rv">{e(t["woche_p"])}</p>
    <ol class="wochenplan">{woche}</ol>
    <div class="kalender nurjs"><div><h2>{e(t["kal_h"])}</h2><p class="lead">{e(t["kal_p"])}</p><nav id="tagliste" aria-label="{e(u["letzte"])}"></nav></div><div id="tagkal" role="group" aria-label="{e(u["kal"])}"></div></div>
  </div>
</section>
<section class="band paper tagbsp">
  <div class="inner">
    <h2 class="rv">{e(t["bsp_h"])}</h2>
    <p class="lead rv">{e(t["bsp_p"])}</p>
    <div class="bspw">
      <ul class="bspl">{bsp}</ul>
      <div class="tagblatt bspplan"><img src="{R}lp/tag/villa.webp" alt="{e(t["bsp_alt"])}" width="1440" height="1080" loading="lazy">{schilder}<svg viewBox="0 0 1200 900" aria-hidden="true"><path class="faden rot" d="{faden}"/><circle class="nadel" cx="{sx + 30:.0f}" cy="{sy + 40:.0f}" r="11"/></svg>{marke(0, "kueche")}{marke(2, "diele", -5)}{marke(3, "diele", 5, " luege")}{marke(3, "wintergarten", 5, " geist", frueh)}{marke(1, "wintergarten", -5, "", frueh)}</div>
      <ol class="bsps">{schritte}</ol>
    </div>
  </div>
</section>
<section class="band tagfallband"><div class="inner zwei">
  <a class="rv" href="../{b["slug"](l, n0)}/" tabindex="-1" aria-hidden="true"><img src="{R}{b["COVER"][n0]}.webp" alt="" width="800" height="450" loading="lazy"></a>
  <div class="rv"><h2>{e(t["fall_h"])}</h2><p class="lead">{e(t["fall_p"].format(fall=b["txt"](l, n0)["case_h"], p=p, i=i, lu=lu))}</p><p class="tknopf"><a class="btn" href="{self.los(l, n0)}">{e(t["fall_btn"])}</a> <a class="btn ghost" href="../{self.weg("raetsel", l)}">{e(t["fall_btn2"])}</a></p></div>
</div></section>'''

    # ---------- Hörübungen: sechs Aussagen aus Akt I mit Fragen, fehlerhaftem Protokoll und Arbeitsblatt ----------
    # Aufnahmen, Zeiten und Aufgaben je Tonsprache in src/hoeren/<ton>.json und lp/hoeren/<ton>/, Bedienung in lp/hoeren.js, Gestaltung in lp/hoeren.css.
    # Die Texte der Aufnahmen stehen vollständig in der Seite, die falschen Protokolle baut erst das Skript.
    def hdaten(self, ton):
        if not hasattr(self, '_h'): self._h = {}
        if ton not in self._h: self._h[ton] = json.load(open(os.path.join(self.b['ROOT'], 'src', 'hoeren', ton + '.json'), encoding='utf-8'))
        return self._h[ton]
    def hname(self, t, h, i): return t['namen'].get(i, h['leute'][i]['name'])
    def hoeren(self, t, l):
        b = self.b; d = next(x for x in self.D if x['id'] == 'hoeren'); ton = d['ton']; h = self.hdaten(ton); u = t['ui']; fremd = l != ton
        name = lambda i: self.hname(t, h, i); mp3 = lambda i: f'{R}lp/hoeren/{ton}/{i}.mp3'; zeit = lambda s: f'{int(s + .5) // 60}:{int(s + .5) % 60:02d}'
        saetze = lambda x: [' '.join(x['w'][a:z]) for a, z in zip(x['s'], x['s'][1:] + [len(x['w'])])]
        def kopf(i, erst):
            p = h['leute'][i]
            return (f'<a href="#{i}" data-z="{i}"{" aria-current=" + chr(34) + "true" + chr(34) if erst else ""}><img src="{R}lp/hoeren/{i}_k.webp" alt="" width="176" height="176"><b>{e(p["name"].split()[-1])}</b></a>')
        stufen = sorted({p['stufe'] for p in h['leute'].values()})
        leiste = ''.join(f'<div><p>{e(u["stufe"].format(s=s))}</p>{"".join(kopf(i, i == h["reihe"][0]) for i in h["reihe"] if h["leute"][i]["stufe"] == s)}</div>' for s in stufen)
        def karte(i, erst):
            p = h['leute'][i]; rolle = t['leute'][i][0]
            return f'<figure class="hkarte" data-z="{i}"><div><img src="{R}lp/lebend/fall{p["fall"]}/{i}.webp" alt="{e(name(i))}, {e(rolle)}" width="900" height="1200"{" fetchpriority=" + chr(34) + "high" + chr(34) if erst else " loading=" + chr(34) + "lazy" + chr(34)}></div><figcaption>{e(name(i))}</figcaption></figure>'
        def zeuge(i, erst):
            p = h['leute'][i]; rolle, lage, _ = t['leute'][i]
            frage = lambda f: f'<li><p>{e(f["q"])}</p><ul>{"".join(f"<li>{e(a)}</li>" for a in f["a"])}</ul></li>'
            loesung = ' '.join(f'{n + 1}. {f["a"][f["r"]]}' for n, f in enumerate(p['fragen']))
            text = ''.join(f'<div class="hstueck" data-t="{n}"><p class="hq" lang="{ton}">{e(x["q"])}</p><p class="ha" lang="{ton}">{" ".join(f"<span>{e(z)}</span>" for z in saetze(x))}</p>' + (f'<p class="hue">{e(x["ue"][l][1])}</p>' if fremd else '') + '</div>' for n, x in enumerate(p['teile']))
            vok = ''.join(f'<div><dt lang="{ton}">{e(v["w"])}</dt><dd>{e(v[l])}</dd></div>' for v in p['vok'])
            return f'''<article class="zeuge" id="{i}">
      {"" if erst else karte(i, False)}
      <header><h2>{e(name(i))}</h2><p class="hrolle">{e(rolle)}</p><p class="hlage">{e(lage)}</p></header>
      <audio class="ohnejs" controls preload="none" src="{mp3(i)}"></audio>
      <section class="hteil"><h3>{e(u["tabs"][0])}</h3><p class="hwas">{e(u["fragen_p"])}</p><ol class="hfragen" lang="{ton}">{"".join(map(frage, p["fragen"]))}</ol><details class="ohnejs"><summary>{e(u["loes"])}</summary><p lang="{ton}">{e(loesung)}</p></details></section>
      <section class="hteil"><h3>{e(u["text"])}</h3><p class="hwas nurjs">{e(u["lesen_p"])}</p><div class="htext">{text}</div><h3>{e(u["vok"])}</h3><dl class="hvok">{vok}</dl></section>
    </article>'''
        js = {'r': R, 'ton': ton, 'ui': {k: v for k, v in u.items() if k not in ('ohne', 'zeugen', 'stufe', 'text', 'vok', 'lesen_p', 'fragen_p')}, 'reihe': h['reihe'],
              'leute': {i: {'name': name(i), 'orig': p['name'], 'ort': p['ort'], 'dauer': p['dauer'], 'wort': p['wort'], 'sinn': p['sinn'][l], 'teile': [{k: x[k] for k in ('k', 't', 'd', 'q', 'w', 'z', 's', 'sz')} for x in p['teile']], 'fragen': [{k: f[k] for k in ('r', 't', 's')} for f in p['fragen']], 'fehler': p['fehler']} for i, p in h['leute'].items()}}
        daten = json.dumps(js, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
        zeilen = ''.join(f'<tr><th scope="row"><a href="#{i}" data-z="{i}">{e(t["leute"][i][2])}</a><span>{e(name(i))}, {e(h["leute"][i]["ort"].split(",")[0] if l == ton else t["leute"][i][1].split(".")[0].split(",")[0])}</span></th><td>{h["leute"][i]["stufe"]}</td><td>{zeit(h["leute"][i]["dauer"])}</td><td>{h["leute"][i]["wpm"]}</td><td>{e(t["akz"][h["leute"][i]["akzent"]])}</td></tr>' for i in h['reihe'])
        spalten = ''.join(f'<th scope="col">{e(x)}</th>' for x in t['tab_kopf'])
        quellen = ', '.join(f'<a href="{e(a)}" rel="noopener">{e(x)}</a>' for x, a in t['quellen'])
        pdf = f'lp/hoeren/{l}/{t["pdf"]["datei"]}'; pfad = os.path.join(b['ROOT'], pdf); seiten, mb = 0, 0
        if os.path.exists(pfad):
            roh = open(pfad, 'rb').read(); seiten = len(re.findall(rb'/Type\s*/Page[^s]', roh)); mb = len(roh) / 1e6
        groesse = t['blatt_gr'].format(n=seiten, m=f'{mb:.1f}'.replace('.', '.' if l == 'en' else ','))
        return f'''<section class="hoerraum" id="aufnahmen">
  <div class="hbuehne"><div class="htisch"><picture><source media="(max-width:639px),(max-width:879px) and (min-height:481px)" srcset="{R}lp/hoeren/tisch_h.webp"><img src="{R}lp/hoeren/tisch_g.webp" alt="" width="1800" height="1325" fetchpriority="high"></picture><i class="hspule"></i><i class="hspule"></i>{karte(h["reihe"][0], True)}</div></div>
  <div class="hkopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><noscript><p class="hohne">{e(u["ohne"])}</p></noscript></div>
  <nav class="hleute nurjs" aria-label="{e(u["zeugen"])}">{leiste}</nav>
  <div class="hakte">
    {"".join(zeuge(i, i == h["reihe"][0]) for i in h["reihe"])}
  </div>
  <div class="hspieler nurjs"></div>
  <script type="application/json" id="hoeren-daten">{daten}</script>
</section>
<section class="band hende nurjs" id="schlussraetsel">
  <div class="inner"><h2>{e(t["ende_h"])}</h2><p class="lead">{e(t["ende_p"])}</p><div class="hendspiel"></div><p class="tknopf" hidden><a class="btn big" href="{self.los(ton, 2)}">{e(t["btn"])}</a></p></div>
</section>
<section class="band paper huebersicht">
  <div class="inner"><h2 class="rv">{e(t["tab_h"])}</h2><p class="lead rv">{e(t["tab_p"])}</p>
    <table class="rv"><thead><tr>{spalten}</tr></thead><tbody>{zeilen}</tbody></table></div>
</section>
<section class="band hweg">
  <div class="inner zwei"><div><h2 class="rv">{e(t["weg_h"])}</h2><ol class="hschritte rv">{"".join(f"<li><h3>{e(x)}</h3><p>{e(y)}</p></li>" for x, y in t["weg"])}</ol></div>
  <div class="hpruef rv"><h2>{e(t["pruef_h"])}</h2>{"".join(f"<p>{e(x)}</p>" for x in t["pruef"])}<p class="hquelle">{e(t["quelle"])}{chr(160) if l == "fr" else ""}: {quellen}</p></div></div>
</section>
<section class="band paper hblatt">
  <div class="inner zwei"><a class="hblattbild rv" href="{R}{pdf}" tabindex="-1" aria-hidden="true"><img src="{R}lp/hoeren/{l}/blatt.webp" alt="{e(t["blatt_alt"])}" width="900" height="1196" loading="lazy"></a>
  <div class="rv"><h2>{e(t["blatt_h"])}</h2>{"".join(f"<p>{e(x)}</p>" for x in t["blatt"])}<p class="tknopf"><a class="btn" href="{R}{pdf}" download data-blatt>{e(t["blatt_btn"])}</a> <span>{e(groesse)}</span></p></div></div>
</section>
<section class="band hspiel">
  <div class="inner zwei"><div class="rv"><h2>{e(t["spiel_h"])}</h2>{"".join(f"<p>{e(x)}</p>" for x in t["spiel"])}<p class="tknopf"><a class="btn" href="{self.los(ton, 2)}">{e(t["btn"])}</a> <a class="btn ghost" href="../#faelle">{e(t["spiel_btn2"])}</a></p></div>
  <a class="rv" href="../{b["slug"](l, 2)}/" tabindex="-1" aria-hidden="true"><img src="{R}{b["COVER"][2]}.webp" alt="" width="800" height="450" loading="lazy"></a></div>
</section>'''

    # ---------- Escape-Room „Die Nachtglocke“ ----------
    # Das Spiel steckt in lp/flucht/flucht.js (Texte lp/flucht/<l>.json, Raum lp/tatort/orte/nachtglocke.js); die Seite liefert nur die Knöpfe mit data-flucht. Die Bilder in lp/flucht/seite/ sind Ansichten desselben Raums.
    def flucht(self, t, l):
        b = self.b; d = next(x for x in self.D if x['id'] == 'flucht'); q = d['quellen']; n0 = LAND[l][0]; B = f'{R}lp/flucht/seite/'; knopf = self.knopf(d, l); vor, haupt = re.split(r'(?<=:)\s', t['h1'], maxsplit=1)
        platz = ('left:19%;top:57%', 'left:33.6%;top:38%', 'left:54%;top:79%', 'left:71%;top:17%', 'left:85.6%;bottom:4%')   # Zettel im Rundblick: Mitte in Prozent, neben Uhr, Tür, Schaufenster, Kräuterschrank und Theke (der letzte steht auf dem unteren Rand)
        zettel = ''.join(f'<li style="{x}">{e(s)}</li>' for x, s in zip(platz, t['notiz']))
        zeilen = lambda a: ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in a)
        quelle = lambda i, x: f'<a href="{e(q[i])}" rel="noopener">{e(x)}</a>'
        wahr = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p><p class="fquelle">{quelle(i, x)}</p></li>' for i, (h, p, x) in enumerate(t['w'])); s, p, x = t['w_d']
        return f'''<section class="fkopf">
  <div class="fbild"><picture><source media="(max-aspect-ratio:4/5)" srcset="{B}tuer_h.webp" width="900" height="1600"><img src="{B}tuer_q.webp" alt="{e(t["bild_alt"])}" width="1920" height="1080" fetchpriority="high"></picture><div class="fglas" aria-hidden="true"><i></i><i></i></div></div>
  <div class="inner">
    <h1><span>{e(vor)}</span> <b>{e(haupt)}</b></h1>
    <p class="lead">{e(t["lead"])}</p>
    <p class="tknopf">{knopf} <a class="btn ghost" href="#raum">{e(t["umsehen"])}</a></p>
    <p class="fmeld" role="alert" data-flucht-meldung data-netz="{e(t["netz"])}" hidden></p>
    <noscript><p class="fmeld">{e(t["ohne"])}</p></noscript>
    <p class="ffein">{e(t["fein"])}</p>
  </div>
</section>
<section class="frund" id="raum">
  <div class="inner"><h2 class="rv">{e(t["rund_h"])}</h2><p class="lead rv">{e(t["rund_p"])}</p></div>
  <div class="fschau" role="region" aria-label="{e(t["rund_was"])}" tabindex="0"><div class="fstreif">
    <picture><source media="(max-width:700px)" srcset="{B}rund_k.webp" width="2501" height="600"><img src="{B}rund_g.webp" alt="{e(t["rund_alt"])}" width="3752" height="900" loading="lazy" draggable="false"></picture>
    <ul>{zettel}</ul>
  </div></div>
  <div class="inner"><p class="tknopf">{knopf}</p></div>
</section>
<section class="band paper fspiel"><div class="inner zwei">
  <img class="rv" src="{B}waage.webp" alt="" width="1040" height="1300" loading="lazy">
  <div><h2 class="rv">{e(t["r_h"])}</h2><p class="lead rv">{e(t["r_p"])}</p><ul class="fpunkte">{zeilen(t["r"])}</ul></div>
</div></section>
<section class="band fteam"><div class="inner">
  <h2 class="rv">{e(t["t_h"])}</h2><p class="lead rv">{e(t["t_p"])}</p><ul class="fzeilen">{zeilen(t["t"])}</ul>
</div></section>
<section class="band paper fwahr"><div class="inner zwei">
  <div><h2 class="rv">{e(t["w_h"])}</h2><p class="lead rv">{e(t["w_p"])}</p><ul class="fpunkte">{wahr}</ul>
    <details class="rv"><summary>{e(s)}</summary><p>{e(p)}</p><p class="fquelle">{quelle(3, x)}</p></details><p class="fnotiz rv">{e(t["w_n"])}</p></div>
  <img class="rv" src="{B}kugel.webp" alt="" width="880" height="1100" loading="lazy">
</div></section>
<section class="band ffall"><div class="inner zwei">
  <a class="rv" href="../{b["slug"](l, n0)}/" tabindex="-1" aria-hidden="true"><img src="{R}{b["COVER"][n0]}.webp" alt="" width="800" height="450" loading="lazy"></a>
  <div class="rv"><h2>{e(t["m_h"])}</h2><p class="lead">{e(t["m_p"])}</p><p class="tknopf"><a class="btn" href="{self.los(l, n0)}">{e(t["m_btn"])}</a> <a class="btn ghost" href="../#faelle">{e(t["m_btn2"])}</a> {b["play_knopf"](b["T"][l], "escape_room")}</p></div>
</div></section>'''

    # ---------- Seiten mit eigenem Werkzeug (tafel, raetsel, sofort): eigene Dateien lp/<id>.css und lp/<id>.js ----------
    def tafel(self, t, l):
        u = t['ui']; tb = lambda tu, k, x='': f'<button class="tb{x}" type="button" data-tu="{tu}">{e(u[k])}</button>'
        daten = json.dumps({'r': R, 'ui': u, 'beispiel': [{**a, 'text': x} for a, x in zip(TAFEL_BEISPIEL, t['beispiel'])], 'faeden': [[a, b, t['faeden'][i]] for i, (a, b) in enumerate(TAFEL_FAEDEN)]}, ensure_ascii=False).replace('<', '\\u003c')
        regeln = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in t['regeln'])
        return f'''<section class="tafelkopf"><div class="inner"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></div></section>
<section class="tafelwerk" id="werkzeug" aria-label="{e(t["h1"])}">
  <div class="inner">
    <noscript><figure class="tohne"><img src="{R}lp/tafel/beispiel_{l}.webp" alt="{e(t["alt"])}" width="1600" height="900"><figcaption>{e(t["ohne"])}</figcaption></figure></noscript>
    <div class="nurjs twerk">
    <div id="tafel" role="group" aria-label="{e(t["fuss"])}"><div id="brett"></div></div>
    <div class="tseite">
    <div class="tpult">
      <p id="tmeldung" role="status"></p>
      <div id="auswahl" hidden>
        <label><span id="ttextname">{e(u["text"])}</span><textarea id="ttext" rows="3" maxlength="400"></textarea></label>
        <span class="nurding">{tb("klein", "kleiner")} {tb("gross", "groesser")} {tb("links", "links")} {tb("rechts", "rechts")} {tb("vorn", "vorn")}</span> <span class="nurzettel">{tb("farbe", "farbe")}</span> {tb("weg", "weg")} {tb("fertig", "fertig")}
      </div>
    </div>
    <div class="tleiste">{tb("personen", "personen")}{tb("dinge", "dinge")}{tb("foto", "foto")}{tb("notiz", "notiz")}{tb("titel", "titel")}<button class="tb" type="button" data-tu="faden" aria-pressed="false">{e(u["fadenknopf"])}</button>{tb("zurueck", "zurueck")}{tb("bild", "bild", " haupt")}{tb("druck", "druck", " haupt")}</div>
    <div id="sammlung" hidden></div>
    <div class="tleiste">{tb("beispiel", "beispiel")}{tb("leer", "leer")}{tb("format", "format")}{tb("sichern", "sichern")}{tb("datei", "datei")}</div>
    </div>
    <input id="tfoto" type="file" accept="image/*" multiple hidden><input id="tdatei" type="file" accept="application/json,.json" hidden>
    </div>
  </div>
</section>
<section class="band paper"><div class="inner"><h2 class="rv">{e(t["regeln_h"])}</h2><ol class="tregeln">{regeln}</ol></div></section>
<section class="band techt"><div class="inner zwei"><div class="rv"><h2>{e(t["echt_h"])}</h2><p>{e(t["echt"][0])}</p><p>{e(t["echt"][1])}</p></div><div class="rv"><img src="{R}fall3/img/revier.webp" alt="" width="1280" height="720" loading="lazy"><h2 style="margin-top:30px">{e(t["spiel_h"])}</h2><p>{e(t["spiel"])}</p><a class="btn" href="{self.los(l)}">{e(t["spiel_btn"])}</a></div></div></section>
<script type="application/json" id="tafel-daten">{daten}</script>'''
    def raetsel(self, t, l):
        def fall(f, bild, n):
            saetze = ''.join(f'<li><button class="satz" type="button"{" data-l=" + chr(34) + "1" + chr(34) if i == f["luege"] else f" data-a={chr(34)}{e(a)}{chr(34)}"}>{e(s)}</button></li>' for i, (s, a) in enumerate(f['saetze']))
            return f'''<section class="band raet" id="r{n}"><div class="inner">
  <div class="rbild rv"><img src="{R}{bild}.webp" alt="" width="1280" height="960" loading="lazy"><h2>{e(f["h"])}</h2><p class="rort">{e(f["ort"])}</p><p class="rgesch">{e(f["gesch"])}</p></div>
  <div class="protokoll rv"><h3>{e(f["wer"])}</h3><ol>{saetze}</ol>
    <p class="rant nurjs" role="status" data-ja="{e(t["ja"])}">{e(t["tipp"])}</p><button class="rknapp nurjs" type="button" data-auf>{e(t["auf"])}</button>
    <details class="rloes"><summary>{e(t["loes"])}</summary><p>{e(f["loes"])}</p></details></div>
</div></section>'''
        tipps = ''.join(f'<div class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h, p in t['tipps']); tag = next(x for x in self.D if x['id'] == 'tag')[l]['auf_raetsel']
        return ''.join(fall(f, RAETSEL_BILD[i], i + 1) for i, f in enumerate(t['faelle'])) + f'''
<section class="band rende" hidden data-satz="{e(t["ende"])}"><p></p><a class="btn big" href="{self.los(l)}">{e(t["ende_btn"])}</a></section>
<section class="band paper"><div class="inner"><h2 class="rv">{e(t["tipps_h"])}</h2><div class="rtipps">{tipps}</div></div></section>
<section class="band"><div class="inner zwei rtag"><a class="rv" href="../{self.weg("tag", l)}" tabindex="-1" aria-hidden="true"><img src="{R}lp/tag/titel.webp" alt="" width="1280" height="720" loading="lazy"></a><div class="rv"><h2>{e(tag[0])}</h2><p class="lead">{e(tag[1])}</p><p class="tknopf"><a class="btn" href="../{self.weg("tag", l)}">{e(tag[2])}</a></p></div></div></section>'''
    def sofort(self, t, l):
        fr = ''.join(f'<li class="vf"><button type="button">{e(q)}</button><p>{e(a)}</p></li>' for q, a in t['fragen'])
        w = ''.join(f'<article class="rv"><img src="{R}{SOFORT_BILD[i]}.webp" alt="" width="1280" height="720" loading="lazy"><h3>{e(h)}</h3><p>{e(p)}</p></article>' for i, (h, p) in enumerate(t['weiter']))
        return f'''<section class="vsofort" data-l="{l}" data-r="{R}" data-anf="{e(t["anf"])}"><img class="vgrund" src="{R}fall2/img/yard.webp" alt="">
  <div class="inner">
    <div class="vwort"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></div>
    <figure class="vfigur"><div class="vbild"><img src="{R}lp/lebend/fall2/dobbs.webp" alt="Agnes Dobbs" width="900" height="1200" fetchpriority="high"></div><figcaption>{e(t["wer"])}</figcaption></figure>
    <div class="vsagt nurjs"><p class="vantwort" aria-live="polite">{e(t["auftakt"])}</p><button class="vnoch" type="button" hidden>{e(t["noch"])}</button></div>
    <ul class="vfragen">{fr}</ul>
  </div>
  <div class="vurteil" hidden><h2>{e(t["urteil_h"])}</h2><ul></ul><div class="vdann" role="status" hidden><p>{e(t["dann"])}</p><a class="btn big" href="{self.los(l, 2)}">{e(t["btn"])}</a></div></div>
</section>
<section class="band"><div class="inner"><h2 class="rv">{e(t["weiter_h"])}</h2><p class="lead rv">{e(t["weiter_p"])}</p><div class="vweiter">{w}</div></div></section>'''

    # ---------- Seite ----------
    def geschenk(self, t, l):
        b = self.b; gen = f'{R}geschenk/gutschein/#l={l}'
        vor = ''.join(f'<li class="rv"><a href="{gen}&amp;v={v}" data-v="{v}"><span class="gbild"><img src="{R}lp/gutschein/{v}_{l}.webp" alt="" width="640" height="905" loading="lazy"></span><h3>{e(h)}</h3><p>{e(p)}</p><span class="gmehr">{e(t["vor_btn"])}</span></a></li>' for v, h, p in t['vor'])
        schr = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in t['schritte'])
        anl = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p><a href="{gen}&amp;a={a}" data-a="{a}" aria-label="{e(t["anl_btn"])}: {e(h)}">{e(t["anl_btn"])}</a></li>' for a, h, p in t['anl'])
        wem = ''.join(f'<article class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></article>' for h, p in t['wem'])
        kauf = ''.join(f'<li class="rv" data-paket="{n}"><b>{n}</b><div><h3>{e(t["kauf"][str(n)][0])}</h3><p>{e(t["kauf"][str(n)][2])}</p></div><p class="gpreis">{e(t["kauf"][str(n)][1])}</p><a class="btn big" href="{KASSE.format(n=n, l=l)}" rel="nofollow">{e(t["kauf_btn"])}</a></li>' for n in PAKETE)
        fall = ''.join(f'<li class="rv"><a href="../{b["slug"](l, n)}/"><img src="{R}{b["COVER"][n]}.webp" alt="" width="800" height="450" loading="lazy"><h3>{e(b["txt"](l, n)["case_h"])}</h3><p>{e(b["txt"](l, n)["case_meta"].split(" · ")[0])}</p></a></li>' for n in LAND[l] if n in b['FAELLE'])
        return f'''<section class="band gvor" id="vorlagen">
  <div class="inner"><h2 class="rv">{e(t["vor_h"])}</h2><p class="lead rv">{e(t["vor_p"])}</p><ul class="gvorl">{vor}</ul></div>
</section>
<section class="band paper gkauf nurweb" id="kaufen">
  <div class="inner"><h2 class="rv">{e(t["kauf_h"])}</h2><p class="lead rv">{e(t["kauf_p"])}</p><ul class="gpakete">{kauf}</ul><p class="gim rv">{e(t["kauf_im"])}</p></div>
</section>
<section class="band paper nurapp" hidden><div class="inner"><p class="lead">{e(t["app"])}</p></div></section>
<section class="band schrband">
  <div class="inner"><h2 class="rv">{e(t["schritte_h"])}</h2><ol class="blaetter">{schr}</ol></div>
</section>
<section class="band ganl">
  <div class="inner"><h2 class="rv">{e(t["anl_h"])}</h2><ul>{anl}</ul></div>
</section>
<section class="band gwem">
  <div class="inner"><h2 class="rv">{e(t["wem_h"])}</h2><div class="gleute">{wem}</div><p class="notiz rv">{e(t["nicht"])}</p></div>
</section>
<section class="band gfall">
  <div class="inner"><h2 class="rv">{e(t["faelle_h"])}</h2><ul>{fall}</ul></div>
</section>'''
    def geschenkkopf(self, t, l):
        return f'''<section class="tkopf gkopf">
  <picture><source media="(max-width:820px)" srcset="{R}img/tisch_h.webp"><img src="{R}img/tisch_g.webp" alt="" width="1920" height="1080"></picture>
  <div class="inner">
    <div class="gwort">
      <h1>{e(t["h1"])}</h1>
      <p class="lead">{e(t["lead"])}</p>
      <label class="gname nurjs"><span>{e(t["feld"])}</span><input id="gname" maxlength="60" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="{e(t["platz"])}"></label>
      <p class="tknopf"><a class="btn big nurweb" href="#kaufen">{e(t["btn"])}</a> <a class="btn ghost" href="{R}geschenk/gutschein/#l={l}" data-gen>{e(t["btn2"])}</a></p>
    </div>
    <div class="gstapel"><img class="hinten" src="{R}lp/gutschein/noir_{l}.webp" alt="" width="640" height="905"><span class="vorn" id="gvorn"><img src="{R}lp/gutschein/zeitung_{l}.webp" alt="{e(t["bildalt"])}" width="640" height="905" fetchpriority="high"></span></div>
  </div>
</section>'''

    def jsonld(self, d, l):
        b = self.b; t = d[l]; url = self.url(d, l)
        g = [b['org'](), b['website'](),
             {'@type': 'WebPage', '@id': url, 'url': url, 'name': t['title'], 'description': t['description'], 'inLanguage': l, 'isPartOf': {'@id': f'{b["BASE"]}/#website'},
              'about': {'@id': f'{b["BASE"]}/#game'}, 'primaryImageOfPage': f'{b["BASE"]}/{d["bild"].replace("{l}", l)}.webp', 'dateModified': b['site']['lastmod'], 'breadcrumb': {'@id': url + '#pfad'}},
             {'@type': 'BreadcrumbList', '@id': url + '#pfad', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Truth Files', 'item': b['home_url'](l)}, {'@type': 'ListItem', 'position': 2, 'name': t['h1'].replace('\u00ad', ''), 'item': url}]},
             b['game'](l),
             {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': l, 'mainEntity': [{'@type': 'Question', 'name': q['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': q['a']}} for q in t['faq']]}]
        if d['id'] == 'wahr':
            g.append({'@type': 'ItemList', '@id': url + '#faelle', 'name': t['akten_h'], 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': b['txt'](l, n)['case_h'], 'url': b['case_url'](l, n)} for i, n in enumerate(LAND[l])]})
        if d['id'] == 'geschenk':
            g.append({'@type': 'Product', '@id': url + '#gutschein', 'name': f'Truth Files: {t["fuss"]}', 'description': t['description'], 'image': [f'{b["BASE"]}/lp/gutschein/{v}_{l}.webp' for v in ('zeitung', 'noir', 'telegramm', 'urkunde')], 'brand': {'@type': 'Brand', 'name': 'Truth Files'},
                      'offers': [{'@type': 'Offer', 'name': t['kauf'][str(n)][0], 'price': GUTSCHEIN[n], 'priceCurrency': 'EUR', 'availability': 'https://schema.org/InStock', 'url': url + '#kaufen'} for n in PAKETE]})
        if d['id'] == 'hoeren':
            h = self.hdaten(d['ton']); ton = d['ton']
            g.append({'@type': 'LearningResource', '@id': url + '#uebungen', 'name': t['h1'], 'description': t['description'], 'url': url, 'inLanguage': ton, 'educationalLevel': sorted({p['stufe'] for p in h['leute'].values()}), 'learningResourceType': ['Listening exercise', 'Worksheet'],
                      'teaches': 'English listening comprehension', 'isAccessibleForFree': True, 'typicalAgeRange': '16-', 'publisher': {'@id': f'{b["BASE"]}/#org'},
                      'hasPart': [{'@type': 'AudioObject', 'name': t['leute'][i][2], 'contentUrl': f'{b["BASE"]}/lp/hoeren/{ton}/{i}.mp3', 'encodingFormat': 'audio/mpeg', 'duration': f'PT{round(p["dauer"])}S', 'inLanguage': ton, 'transcript': ' '.join(' '.join(x['w']) for x in p['teile'])} for i, p in ((i, h['leute'][i]) for i in h['reihe'])]})
        if d['id'] == 'flucht':
            name = json.load(open(os.path.join(b['ROOT'], 'lp', 'flucht', l + '.json'), encoding='utf-8'))['titel']
            g.append({'@type': ['VideoGame', 'WebApplication'], '@id': url + '#escape-room', 'name': name, 'description': t['description'], 'url': url, 'image': f'{b["BASE"]}/{d["bild"]}.webp', 'inLanguage': self.L, 'genre': 'Escape room', 'applicationCategory': 'GameApplication', 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript, WebGL',
                      'gamePlatform': 'Web browser', 'playMode': ['SinglePlayer', 'CoOp'], 'numberOfPlayers': {'@type': 'QuantitativeValue', 'minValue': 1, 'maxValue': 6}, 'timeRequired': 'PT30M', 'typicalAgeRange': '12-', 'isAccessibleForFree': True, 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}, 'publisher': {'@id': f'{b["BASE"]}/#org'}})
        return b['ld'](g)
    def seite(self, d, l):
        b = self.b; t = d[l]; rel = lambda x: f'../../{x}/{d[x]["slug"]}/'
        inhalt = {'zuzweit': self.zuzweit, 'gruppe': self.gruppe_, 'druck': self.druck, 'wahr': self.wahr, 'hoer': self.hoer, 'tafel': self.tafel, 'raetsel': self.raetsel, 'sofort': self.sofort, 'fern': self.fern, 'valentin': self.valentin, 'tag': self.tag, 'hoeren': self.hoeren, 'flucht': self.flucht, 'geschenk': self.geschenk}[d['id']]
        c = b['common'](l, lambda x: self.url(d, x), rel)
        c.update({'R': R, 'ID': d['id'], 'BILD': d['bild'].replace('{l}', l), 'OGIMG': f'{b["BASE"]}/{d.get("og", d["bild"] + ".webp").replace("{l}", l)}', 'TITLE': e(t['title']), 'DESCRIPTION': e(t['description']), 'H1': e(t['h1']), 'LEAD': e(t['lead']),
                  'KNOPF': self.knopf(d, l), 'INHALT': inhalt(t, l), 'FAKTEN_H': e(t['fakten_h']), 'FAKTEN': ''.join(f'<div><dt>{e(x)}</dt><dd>{e(y)}</dd></div>' for x, y in t['fakten']),
                  'FAQ_H': e(t['faq_h']), 'TFAQ': '\n      '.join(f'<details{" open" if i == 0 else ""}><summary><h3>{e(q["q"])}</h3></summary><p>{e(q["a"])}</p></details>' for i, q in enumerate(t['faq'])),
                  'SCHLUSS_H': e(t['schluss_h']), 'PLAY_URL': b['PLAY_URL'], 'GPL_THEMA': b['play_knopf'](b['T'][l], 'themenseite', True), 'THEMEN_H': e(b['T'][l]['themen_h']), 'THEMEN': self.links(l, '../', d['id']), 'JSONLD': self.jsonld(d, l)})
        tpl = self.tpl
        if d['id'] == 'geschenk':   # eigener Kopf mit Gutschein und Namensfeld, eigene Gestaltung und Bedienung
            tpl = re.sub(r'<section class="tkopf">.*?</section>', lambda m: self.geschenkkopf(t, l), tpl, count=1, flags=re.S)
            for x, y in (('<link rel="preload" href="{{R}}{{BILD}}.webp" as="image" fetchpriority="high">\n', ''), ('lp/thema.css?v=1">', 'lp/thema.css?v=1">\n<link rel="stylesheet" href="{{R}}lp/geschenk.css?v=1">'), ('<script src="{{R}}lp/zaehl.js"', '<script src="{{R}}lp/geschenk.js?v=1"></script>\n<script src="{{R}}lp/zaehl.js"')):
                assert tpl.count(x) == 1, x
                tpl = tpl.replace(x, y)
        out = b['fill'](tpl, l, c)
        if d.get('og'): out = out.replace(f'<meta property="og:image" content="{c["OGIMG"]}">', f'<meta property="og:image" content="{c["OGIMG"]}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">')
        if d['id'] in WERKZEUG:   # eigenes Werkzeug: eigene Stile und Skripte, bei tafel und sofort beginnt die Seite damit
            i = d['id']; js = f'<script src="{R}lp/{i}.js?v=1"></script>'
            out = out.replace('<link rel="stylesheet" href="../../lp/thema.css?v=1">', f'<link rel="stylesheet" href="{R}lp/thema.css?v=1">\n<link rel="stylesheet" href="{R}lp/{i}.css?v={STAND.get(i, 1)}">')
            if i == 'sofort': js += f'\n<script type="module" src="{R}lp/lebend/lebend.js"></script>'
            if i == 'tafel': js = '<img id="tdruck" alt=""><style id="tseite"></style>\n' + js
            if i != 'raetsel': out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>\n', '', out, count=1)
            out = out.replace('<script src="../../lp/zaehl.js"', js + '\n<script src="../../lp/zaehl.js"')
        if d['id'] == 'tag': out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{R}img/tisch_h.webp" as="image" media="(max-width:700px)">\n<link rel="preload" href="{R}img/tisch_g.webp" as="image" media="(min-width:701px)">', out, count=1)   # die Seite beginnt mit dem Rätsel
        if d['id'] == 'hoeren': out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{R}lp/hoeren/tisch_h.webp" as="image" media="(max-width:639px),(max-width:879px) and (min-height:481px)">\n<link rel="preload" href="{R}lp/hoeren/tisch_g.webp" as="image" media="(min-width:880px),(min-width:640px) and (max-height:480px)">', out, count=1)   # die Seite beginnt mit dem Tonbandgerät
        if d['id'] == 'flucht':   # die Seite beginnt mit der Ladentür; am Schluss steht nur der Escape-Room, die App hat ihren Platz beim nächsten Fall
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{R}lp/flucht/seite/tuer_h.webp" as="image" media="(max-aspect-ratio:4/5)" fetchpriority="high">\n<link rel="preload" href="{R}lp/flucht/seite/tuer_q.webp" as="image" media="(min-aspect-ratio:4/5)" fetchpriority="high">', out, count=1)
            out, n = re.subn(r'(</button>) <a class="btn ghost gplay" href="[^"]*" rel="noopener">[^<]*</a> <a class="btn gpl big".*?</a>(</p>\s*<nav class="tmehr)', r'\1\2', out, count=1, flags=re.S); assert n == 1
        if d['id'] in EIGENE:
            i = EIGENE[d['id']]
            for a, n in (('<link rel="stylesheet" href="../../lp/thema.css?v=1">', f'\n<link rel="stylesheet" href="{R}lp/{i}.css?v={STAND.get(i, 1)}">'), ('<script src="../../lp/thema.js?v=1"></script>', f'\n<script src="{R}lp/{i}.js?v={STAND.get(i + ".js", 1)}"></script>')):
                assert a in out, a
                out = out.replace(a, a + n)
        return out.replace('<script src="../../lp/lang.js">', b['alt_json'](l, rel) + '\n<script src="../../lp/lang.js">')
    def bauen(self):
        self.tpl = open(os.path.join(self.b['ROOT'], 'src', 'thema.html'), encoding='utf-8').read()
        for d in self.D:
            for l in self.L:
                o = os.path.join(self.b['ROOT'], l, d[l]['slug']); os.makedirs(o, exist_ok=True)
                open(os.path.join(o, 'index.html'), 'w', encoding='utf-8').write(self.seite(d, l).replace('/manifest.webmanifest', '/manifest.webmanifest' if l == 'de' else f'/manifest-{l}.webmanifest'))
    def sitemap(self): return [((lambda l, d=d: self.url(d, l)), [d['bild'].replace('{l}', 'en') + '.webp']) for d in self.D]
    def llms(self):
        """/llms.txt: die nachprüfbaren Eckdaten für Assistenten, die solche Dateien lesen. Für Google ohne Belang."""
        b = self.b; o = ['# Truth Files', '', '> ' + b['T']['en']['description'], '',
            'Truth Files is an online murder mystery and detective game for adults (16+), based on solved historical crimes. It runs in the browser on phone, tablet and computer and as an Android app. No account, no ads, no subscription.', '',
            '## Facts', '',
            '- Players: solo, two people, or a group of 2 to 6 devices (up to 12 people); remote play works with a join code',
            '- Playing time: 1.5 to 3 hours per case',
            f'- Price: Act I of every case is free. One-off unlock: case 1 EUR {b["PREIS"][1]}, every other case EUR {b["PREIS"][2]}, any three cases EUR 9.99, any five EUR 14.99, any six EUR 17.99. One unlock covers a whole group. Outside the euro area, checkout shows and charges the local currency, for example US dollars, British pounds, Canadian or Australian dollars, Swiss francs or Mexican pesos.',
            f'- Gift vouchers to design and print: 3 cases of your choice EUR {GUTSCHEIN[3]}, 5 cases EUR {GUTSCHEIN[5]}, no expiry date, redeemable without an account',
            '- Languages: English, German, French, Italian, Spanish; all characters are voiced (AI voices) and every line can be read',
            '- Printable case files (PDF, standard and ink-saving) are included with an unlocked case',
            '- Names and some side settings are changed; the historical background is revealed after the player makes a charge',
            f'- Android app: {b["PLAY_URL"]}', '- Contact: post@truthfiles.app']
        for l in sorted(self.L, key=lambda x: x != 'en'):
            t = b['T'][l]; o += ['', f'## {t["name"]}', '', f'- [{t["title"]}]({b["home_url"](l)})']
            o += [f'- [{b["txt"](l, n)["case_h"]}]({b["case_url"](l, n)}): {b["txt"](l, n)["case_description"]}' for n in b['FAELLE']]
            o += [f'- [{d[l]["h1"].replace(chr(173), '')}]({self.url(d, l)}): {d[l]["description"]}' for d in self.D]
        return '\n'.join(o) + '\n'
