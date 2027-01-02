"""Themenseiten für Besucher aus Suchmaschinen (zu zweit, Gruppe, Ausdrucken, wahre Fälle, Hörspiel).

Je Thema eine Datei src/themen/N_name.json mit allen Sprachen, gemeinsame Vorlage src/thema.html,
Gestaltung in lp/thema.css, Bedienung in lp/thema.js. Den Teil zwischen Kopf und Fragen baut hier je Thema
eine eigene Funktion, damit jede Seite etwas Eigenes zum Anfassen hat.
tools/build.py übergibt sich selbst (b) und bekommt Adressen, Fußzeilenlinks und Sitemap-Einträge zurück.
"""
import base64, glob, html, json, os, re, sys
import tag_orte, tag_titel
import zeichnungen_brief as ZEICHNUNG   # Poststempel und Lösungsbilder der Seite Liebesrätsel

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
EIGENE = {'gruppe': 'abend', 'fern': 'fern', 'valentin': 'valentin', 'tag': 'tag', 'hoeren': 'hoeren', 'flucht': 'flucht/flucht', 'schwer': 'schwer/schwer', 'einstein': 'einstein/einstein', 'brief': 'brief/brief', 'siegel': 'brief/siegel', 'rebus': 'rebus/rebus', 'suchbild': 'suchbild/suchbild', 'plakat': 'plakat/plakat', 'zeitung': 'zeitung/zeitung', 'folien': 'folien/folien', 'geheim': 'geheim/geheim', 'sprache': 'sprache/sprache', 'jagd': 'jagd/jagd', 'schloss': 'schloss/schloss', 'logik': 'logik/logik', 'fest': 'fest/fest', 'falt': 'falt/falt', 'umschlag': 'umschlag/umschlag'}   # Themenseiten mit eigenen Dateien lp/<name>.css und lp/<name>.js
STAND = {'raetsel': 2, 'hoeren': 2, 'schloss/schloss': 3, 'einstein/einstein': 3, 'fest/fest': 2}   # Fassung der eigenen CSS-Datei einer Seite, bei jeder Änderung hochzählen
WERKZEUG = ('tafel', 'raetsel', 'sofort')
RAETSEL_BILD = ['fall2/img/salon_g', 'img/ev_klopfen', 'img/cover_moor', 'img/cover_zug']
SOFORT_BILD = ['fall2/img/stadt', 'fall2/img/varietee', 'fall2/img/praxis', 'fall2/img/gericht']
STAND.update({'valentin': 3, 'fern': 3, 'fern.js': 2})   # Bildverweise auf die Briefseiten
STAND.update({'tag': 3, 'tag.js': 2})   # Rätsel des Tages: lp/tag.css und lp/tag.js. Eigene Skripte zählen getrennt von der CSS-Datei, Schlüssel mit .js
STAND.update({'jagd/jagd': 2, 'jagd/werk.js': 2, 'jagd/druck.js': 2, 'jagd/texte.js': 2})   # Schatzsuche: zweite Route mit demselben Ziel, doppelte Verstecke
STAND.update({'flucht/flucht': 2, 'flucht/flucht.js': 2})   # Nachtglocke: Tipps für alles, was herumliegt, und ein Weg ohne 3D
STAND.update({'sofort': 2, 'sofort.js': 2, 'logik/logik.js': 2, 'einstein/einstein.js': 2, 'rebus/rebus.js': 2})   # Madame Vesper: Bilanz mit Auflösung; Einstein: Kopf und Zusatzfrage je Rätsel; Bilderrätsel: Ersatzschreibweise
STAND.update({'brief/brief': 2})   # Liebesbrief: quer am Handy macht auch die rechte Spalte dem Sprachschild Platz
STAND.update({'logik/logik': 3, 'folien/folien': 2, 'schwer/schwer': 2, 'tag': 4, 'fest/fest': 3})   # 31.12.2026: Kein Wort bricht mehr mitten durch, auch auf sehr schmalen Geräten nicht
STAND.update({'rebus/rebus': 2})   # Bilderrätsel: vierte Kachel, die Suchbilder
STAND.update({'suchbild/suchbild': 2})   # Suchbilder: der Name unter dem Brief bleibt auch in der schmalen Spalte ganz
STAND.update({'suchbild/suchbild': 3, 'suchbild/suchbild.js': 2, 'suchbild/mehr.js': 2, 'suchbild/texte.js': 2})   # Suchbilder: die Aussagen der Zeugen zum Anhören
STAND.update({'plakat/plakat': 2, 'zeitung/zeitung': 2})   # Plakat und Zeitung: das eigene Foto folgt am Handy dem Finger auch nach oben und unten
# Schwere Rätsel mit Lösung (Methode schwer). Museumsplan lp/schwer/plan.webp, gezeichnet in 1200 x 900: Räume (x, y, Breite, Höhe) und Türen (Räume, Angel x, y, Winkel zu, Winkel offen)
MUSEUM = {'A': (90, 90, 340, 240), 'B': (430, 90, 340, 240), 'C': (770, 90, 340, 240), 'D': (90, 330, 255, 240), 'H': (345, 330, 510, 240), 'E': (855, 330, 255, 240), 'F': (90, 570, 340, 240), 'P': (430, 570, 340, 240), 'G': (770, 570, 340, 240)}
MUSEUMSTUEREN = (('AB', 430, 182, 90, 80), ('AH', 359, 330, 0, -80), ('AD', 189, 330, 0, 80), ('BH', 572, 330, 0, -80), ('CH', 840, 330, 180, 80), ('CE', 1010, 330, 180, -80), ('DH', 345, 478, 270, -80), ('EH', 855, 422, 90, -80), ('FH', 359, 570, 0, 80), ('HP', 572, 570, 0, 80), ('GH', 840, 570, 180, -80), ('FP', 430, 662, 90, 80), ('GP', 770, 662, 90, -80))
ZUEGE = ((0, 1, 'sie'), (0, 3, 'sie'), (1, 4, 'einzeln'), (2, 1, 'sie'), (2, 2, ''), (2, 3, 'sie'), (3, 2, 'er'), (3, 4, 'falle'), (4, 4, 'einzeln'))   # neun Züge: Nummer der Uhrzeit, Gleis und warum es dieser nicht ist
ZWEISPALTIG = '(min-width:900px),(min-width:640px) and (max-height:500px)'   # ab hier stehen bei Einstein und Liebesbrief zwei Spalten nebeneinander
EINSTEIN_BREIT = '(min-width:900px) 56vw, (min-width:640px) and (max-height:500px) 50vw, 100vw'   # Breite der Gasse auf der Seite Einsteinrätsel, für die Bildauswahl des Browsers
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
    x = re.sub(r'(\d) h (\d\d)', '\\1\u00a0h\u00a0\\2', x)
    return x.replace('« ', '«\u00a0')

# Geschenkseite: welche Gutscheine verkauft werden, 3 und 5 Fälle nach Wahl
PAKETE = (3, 5)
KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev/kauf/geschenk{n}?lang={l}'
GUTSCHEIN = {3: '9.99', 5: '14.99'}

FEST_HOCH = '(max-width:859px) and (min-height:501px),(max-aspect-ratio:5/4)'   # Krimiabend planen: bis hier steht das Bild über dem Text, sonst dahinter


def fest_uhr(l, m, lang=False):
    """Uhrzeit aus Minuten seit Mitternacht für die Seite „Krimiabend planen“, wie TFZeit.zeit() in lp/fest/fest.js"""
    h, m = m // 60 % 24, m % 60
    if l == 'en': return f'{h % 12 or 12}:{m:02d}\u00a0{"AM" if h < 12 else "PM"}'
    if l == 'fr': return f'{h}\u00a0h' + (f'\u00a0{m:02d}' if m else '')
    return f'{h}:{m:02d}' + ({'de': '\u00a0Uhr', 'es': '\u00a0h'}.get(l, '') if lang else '')


SCHLOSS_QUER = '(min-width:900px) and (min-aspect-ratio:5/4),(max-height:500px) and (min-aspect-ratio:3/2)'   # Escape-Room-Rätsel: ab hier steht die Kiste rechts neben dem Text, sonst darunter


ZEITUNG_QUER = '(min-width:900px) and (min-aspect-ratio:1/1),(max-height:500px) and (min-aspect-ratio:3/2)'   # Eigene Zeitung: ab hier steht der Text links neben der Presse, sonst darunter
PLAKAT_QUER = '(min-width:900px) and (min-aspect-ratio:1/1),(max-height:500px) and (min-aspect-ratio:3/2)'   # Fahndungsplakat: ab hier hängt das Plakat links neben dem Zettel, sonst darüber
PLAKAT_BREIT = PLAKAT_QUER.replace(',', ' 60svh, ') + ' 60svh, 40svh'   # so breit ist das Plakat an der Wand
PLAKAT_WAND = PLAKAT_QUER.replace(',', ' max(100vw, 178svh), ') + ' max(100vw, 178svh), max(100vw, 100svh)'


REBUS_QUER = '(min-width:900px) and (min-aspect-ratio:5/4),(max-height:500px) and (min-aspect-ratio:3/2)'   # Bilderrätsel: ab hier liegt der Schmuckkasten rechts neben dem Text, sonst darunter


GEHEIM_FRONTEN = ('fall4/img/stadt_g.webp', 'fall6/img/stadt_g.webp', 'fall2/img/stadt_g.webp', 'fall3/img/stadt_g.webp', 'fall5/img/stadt_g.webp', 'img/stadt.webp', 'img/gartentor.webp', 'fall5/img/bahnhof_bologna.webp', 'fall2/img/hafen.webp')   # Geheimschrift: Vorderseiten der Postkarten. Reihenfolge nie ändern, sie steht in verschickten Links
FOLIEN_HOCH = '(max-width:899.9px) and (min-height:500.1px),(max-aspect-ratio:1/1)'   # Präsentationsabend: hier hängt die Leinwand in der Mitte und das Formular darunter, sonst steht es links daneben
FOLIEN_HOCH_B = '(max-width:700px) 100vw, 700px'
FOLIEN_GLAS = ('dackel', 'taube', 'gans', 'ente', 'kartoffel', 'stuhl')   # sechs Glasbilder für die Laterne


JAGD_HOCH = '(max-width:639.9px),(max-aspect-ratio:1249/1000)'   # Schatzsuche: hier steht das hohe Haus über dem Text, sonst das breite daneben
JAGD_BREIT = '(min-width:640px) and (min-aspect-ratio:5/4)'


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
    def kurz(self, id, l, k='fuss'): return next(d[l][k] for d in self.D if d['id'] == id)
    def kachel(self, id, l): return R + next(d['bild'] for d in self.D if d['id'] == id).replace('{l}', l) + '.webp'
    def weg(self, id, l): return next(d[l]['slug'] for d in self.D if d['id'] == id) + '/'
    def fuss(self, l, vor): return f'<nav class="themen" aria-label="{e(self.b["T"][l]["themen_h"])}">{self.links(l, vor)}</nav>'

    # ---------- Knöpfe ----------
    def los(self, l, n=1): return R + self.b['txt'](l, n)['play_url']
    def gruppe(self, l): return f'{self.b["GROUP_URL"]}?lang={l}'
    def knopf(self, d, l):
        t = d[l]
        if d['id'] == 'geschenk': return f'<a class="btn big nurweb" href="#kaufen">{e(t["btn"])}</a> <a class="btn ghost" href="{R}geschenk/gutschein/#l={l}" data-gen>{e(t["btn2"])}</a>'
        if d['id'] == 'gruppe': return f'<a class="btn big" href="{self.gruppe(l)}">{e(t["btn"])}</a> <a class="btn ghost nurjs" href="#planen">{e(t["plan"]["knopf"])}</a> <a class="btn ghost" href="{self.los(l)}">{e(t["btn2"])}</a>'
        if d['id'] == 'fest': return f'<a class="btn big" href="#planen">{e(t["btn_plan"])}</a> <a class="btn ghost" href="{self.gruppe(l)}">{e(t["btn"])}</a>'
        if d['id'] == 'schloss': return f'<a class="btn big" href="#oben">{e(t["btn"])}</a> <a class="btn ghost" href="#bauen">{e(t["btn_bau"])}</a>'
        if d['id'] == 'zeitung': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'plakat': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'suchbild': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'rebus': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'sprache': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'geheim': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'folien': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'jagd': return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(self.b["T"][l]["fragen_knopf"])}</a>'
        if d['id'] == 'raetsel': return f'<a class="btn big" href="#r1">{e(t["btn"])}</a>'
        if d['id'] == 'fern': return f'<a class="btn big" href="#akte">{e(t["btn"])}</a> <a class="btn ghost" href="{self.gruppe(l)}">{e(t["btn2"])}</a>'
        if d['id'] == 'valentin': return f'<a class="btn big" href="#vorladung">{e(t["btn"])}</a> <a class="btn ghost" href="{self.los(l, LAND[l][0])}">{e(t["btn2"])}</a>'
        if d['id'] == 'sofort': return f'<a class="btn big" href="{self.los(l, 2)}">{e(t["btn"])}</a>'
        if d['id'] == 'tag': return f'<a class="btn big" href="#tag">{e(t["btn"])}</a>'
        if d['id'] == 'hoeren': return f'<a class="btn big" href="{self.los(d["ton"], 2)}">{e(t["btn"])}</a>'
        if d['id'] in ('schwer', 'einstein', 'logik', 'brief', 'siegel', 'falt', 'umschlag'): return f'<a class="btn big" href="{self.los(l, LAND[l][0])}">{e(t["btn"])}</a>'
        if d['id'] == 'flucht': return f'<button class="btn big nurjs" type="button" data-flucht="{e(t["btn"])}" data-weiter="{e(t["weiter"])}" data-spiel="{e(self.los(l, LAND[l][0]))}" data-hotel="../{self.weg("schloss", l)}#raetsel" data-store="{e(self.b["PLAY_URL"])}">{e(t["btn"])}</button>'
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

    def festband(self, l):
        """Verweis auf den Planer mit Druckset: das Bild vom gedeckten Tisch, daneben zwei Sätze und ein Knopf."""
        v = self.kurz('fest', l, 'verweis'); hin = '../' + self.weg('fest', l)
        return f'''<section class="band festband">
  <div class="inner zwei">
    <a class="rv" href="{hin}" tabindex="-1" aria-hidden="true"><img src="{self.kachel("fest", l)}" alt="" width="1280" height="720" loading="lazy" style="width:100%;height:auto"></a>
    <div class="rv"><h2>{e(v["h"])}</h2><p class="lead">{e(v["p"])}</p><p class="tknopf"><a class="btn" href="{hin}">{e(v["btn"])}</a></p></div>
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
    <div class="rv"><h2>{e(t["fern_h"])}</h2><p class="lead">{e(t["fern_p"])}</p><p>{self.links(l, "../", nur=("fern",))}</p></div>
    <div class="rv"><h2>{e(t["wer_h"])}</h2><p class="lead">{e(t["wer_p"])}</p></div>
  </div>
</section>
{self.abend(t["plan"], l)}
{self.festband(l)}'''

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
{self.festband(l)}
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
        r = t['r']; b = self.b; T = b['T']; d = next(x for x in self.D if x['id'] == 'fern'); zb = next(x for x in self.D if x['id'] == 'brief')[l]['verweis']['fern']
        def haelfte(h):
            zeilen = ''.join(f'<div><dt>{e(x["n"])} <span>{e(x["b"])}</span></dt><dd>{e(x[h])}</dd></div>' for x in r['leute'])
            return (f'<article class="zh z{h}"><header><h3>{e(r[h + "_h"])}</h3><p>{e(r[h + "_d"])}</p></header>'
                    f'<button class="btn nurjs" type="button" data-nimm="{h}">{e(r[h + "_btn"])}</button><dl>{zeilen}</dl></article>')
        namen = ''.join(f'<button type="button">{e(x["n"])}<span>{e(x["b"])}</span></button>' for x in r['leute'])
        daten = json.dumps({'t': r['taeter'], 'f': [x.get('f', '') for x in r['leute']], 'verdacht': r['verdacht'], 'ja_w': r['ja_w'], 'ja_p': r['ja_p'], 'ganz': r['loes'], 'kopiert': r['kopiert'],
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
        <p class="zant nurjs" role="status"></p><p class="zauf nurjs" hidden><button type="button" class="btn big">{e(r["auf"])}</button></p>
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
<section class="band paper"><div class="inner"><h2 class="rv">{e(t["a_h"])}</h2><ol class="leitung">{abend}</ol></div></section>
<section class="band fbrief"><div class="inner zwei"><a class="rv" href="../{self.weg("siegel", l)}" tabindex="-1" aria-hidden="true"><img src="{self.kachel("siegel", l)}" alt="" width="1280" height="720" loading="lazy"></a><div class="rv"><h2>{e(zb["h"])}</h2><p class="lead">{e(zb["p"])}</p><p class="tknopf"><a class="btn" href="../{self.weg("siegel", l)}">{e(zb["btn"])}</a> <a class="btn ghost" href="../{self.weg("falt", l)}">{e(self.kurz("falt", l))}</a></p></div></div></section>'''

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
        zb = next(x for x in self.D if x['id'] == 'brief')[l]['verweis']['valentin']; fb = self.kurz('falt', l, 'verweis'); zb = {'h': fb['h'], 'l': zb['l'] + [['falt', fb['t'], fb['p']]]}
        briefe = ''.join(f'<li class="rv"><a href="../{self.weg(k, l)}"><img src="{self.kachel(k, l)}" alt="" width="1280" height="720" loading="lazy"><h3>{e(h)}</h3><p>{e(x)}</p></a></li>' for k, h, x in zb['l'])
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
<section class="band vbriefe"><div class="inner"><h2 class="rv">{e(zb["h"])}</h2><ul>{briefe}</ul></div></section>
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
        zw = next(x for x in self.D if x['id'] == 'schwer')[l]   # Verweis auf die zwölf schweren Rätsel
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
    <div class="kalender nurjs"><div><h2>{e(t["kal_h"])}</h2><p class="lead">{e(t["kal_p"])}</p><nav id="tagliste" aria-label="{e(u["letzte"])}"></nav><p class="lead">{e(zw["auf_tag"])} <a class="wueb" href="../{zw["slug"]}/">{e(zw["fuss"])}</a></p><p class="lead">{e(self.kurz("einstein", l, "auf_tag"))} <a class="wueb" href="../{self.weg("einstein", l)}">{e(self.kurz("einstein", l))}</a></p><p class="lead">{e(self.kurz("brief", l, "auf_tag"))} <a class="wueb" href="../{self.weg("brief", l)}">{e(self.kurz("brief", l))}</a></p><p class="lead">{e(self.kurz("logik", l, "auf_tag"))} <a class="wueb" href="../{self.weg("logik", l)}">{e(self.kurz("logik", l))}</a></p><p class="lead">{e(self.kurz("rebus", l, "auf_tag"))} <a class="wueb" href="../{self.weg("rebus", l)}">{e(self.kurz("rebus", l))}</a></p><p class="lead">{e(self.kurz("suchbild", l, "auf_tag"))} <a class="wueb" href="../{self.weg("suchbild", l)}">{e(self.kurz("suchbild", l))}</a></p></div><div id="tagkal" role="group" aria-label="{e(u["kal"])}"></div></div>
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
    def schlossband(self, l):
        """Verweis auf die Rätsel für das eigene Zahlenschloss: die Kiste mit zwei Blättern, daneben zwei Sätze und ein Knopf."""
        v = self.kurz('schloss', l, 'verweis'); hin = '../' + self.weg('schloss', l)
        return f'''<section class="band paper schlossband"><div class="inner zwei">
  <a class="rv" href="{hin}" tabindex="-1" aria-hidden="true"><img src="{self.kachel("schloss", l)}" alt="" width="1280" height="720" loading="lazy" style="width:100%;height:auto"></a>
  <div class="rv"><h2>{e(v["h"])}</h2><p class="lead">{e(v["p"])}</p><p class="tknopf"><a class="btn" href="{hin}">{e(v["btn"])}</a></p></div>
</div></section>'''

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
</div></section>
{self.schlossband(l)}'''

    # ---------- Schwere Rätsel mit Lösung (lp/schwer/) ----------
    # Zwölf Rätsel, abwechselnd kurze (Antwort tippen) und lange (gemalte Szene mit Werkzeug). Hinweise und Lösungen stehen als <details> im HTML, die Werkzeuge macht lp/schwer/schwer.js.
    def schwer(self, t, l):
        b = self.b; d = next(x for x in self.D if x['id'] == 'schwer'); B = R + 'lp/schwer/'; u, r, q = t['ui'], t['r'], d['quellen']
        absatz = lambda a, k='': ''.join(f'<p{k}>{e(x)}</p>' for x in a)
        def kopf(i): return f'<h2><span class="smarke" data-n="{i + 1}" aria-hidden="true"><i>{i + 1}</i></span><span class="nurhoer">{e(u["nr"].format(n=i + 1))}: </span>{e(r[i]["h"])}</h2>'
        def hilfe(i, extra='', vor=''):
            x = r[i]; h = ''.join(f'<details data-h="{n + 1}"><summary>{e(u["hin"][n])}</summary><p>{e(s)}</p></details>' for n, s in enumerate(x['hin']))
            quelle = f' <a href="{e(q[i])}" rel="noopener">{e(u["quelle"])}: {e(x["q"])}</a>' if q[i] else ''
            weiter = f'<a class="sweiter" href="#r{i + 2}">{e(u["weiter"].format(n=i + 2))}</a>' if i < 11 else ''
            return f'<div class="shilfe">{h}<details class="sloes"><summary>{e(u["loes"])}</summary><div><p class="sja" hidden></p>{vor}{absatz(x["loes"])}{extra}<p class="swahr"><b>{e(x.get("wahr_h", u["wahr"]))}</b> {e(x["wahr"])}{quelle}</p>{weiter}</div></details><button class="sschick nurjs" type="button">{e(u["schick"])}</button></div>'
        def frage(i): return f'<p class="sfrage">{e(r[i]["f"])}</p>'
        def tippen(i):
            v, n = u['du']; return f'{frage(i)}<form class="santw nurjs" novalidate><p class="sdu"><label for="a{i + 1}">{e(v)}</label> <input id="a{i + 1}" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40"><span aria-hidden="true">{e(n)}</span></p><button class="btn" type="submit">{e(u["pruef"])}</button><p class="smeld" role="status"></p></form>'
        def wahl(i, a, k=''): return f'<div class="swahl nurjs{k}" role="group" aria-label="{e(r[i]["f"])}">' + ''.join(f'<button type="button" data-w="{w}">{e(s)}</button>' for w, s in a) + '</div><p class="smeld nurjs" role="status"></p>'
        def szene(i, bild, text, werk, k='', extra='', antwort=''):
            g, kl = bild if bild else ('', ''); oben = f'<div class="sbild"><picture><source media="(min-width:900px)" srcset="{R}{g}.webp"><img src="{R}{kl}.webp" alt="" width="1280" height="720" loading="lazy"></picture></div>' if bild else ''
            return f'<section class="srl sszene {k}" id="r{i + 1}" data-n="{i + 1}">{oben}<div class="inner">{kopf(i)}<div class="stext">{text}</div><div class="swerk">{werk}</div>{f'<div class="santwort">{antwort}</div>' if antwort else ""}{hilfe(i, extra)}</div></section>'
        spruch = lambda i: f'<div class="sspruch">{absatz(r[i]["t"])}</div>'

        # 1 Leer und voll: Die Lösung ist ein Loch in einer Tür, durch das man das nächste Rätsel sieht
        tuer = f'<a class="stuer" href="#r2"><span aria-hidden="true"><img src="{R}fall2/img/hafen.webp" alt="" width="1280" height="720" loading="lazy"><img src="{B}schild.webp" alt="" width="720" height="720" loading="lazy"></span><b>{e(r[0]["echo"])}</b></a>'
        marken = ''.join(f'<li><a class="smarke" href="#r{i + 1}" data-n="{i + 1}" aria-label="{e(u["zu"].format(n=i + 1, h=x["h"]))}"><i>{i + 1}</i></a></li>' for i, x in enumerate(r))
        aus = [f'''<section class="sstart"><div class="sgrund" aria-hidden="true"></div><div class="inner">
  <div class="skopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></div>
  <nav class="smarken" aria-label="{e(u["liste"])}"><ol>{marken}</ol></nav>
  <p class="sstand"><span class="nurjs" role="status">{e(u["stand"][0])}</span> <a href="#druck">{e(t["druck"]["h"])}</a></p>
  <noscript><p class="sohne">{e(u["ohne"])}</p></noscript>
  <article class="srl skurz sblatt" id="r1" data-n="1">{kopf(0)}{spruch(0)}{tippen(0)}{hilfe(0, tuer)}</article>
</div></section>''']

        # 2 Vier Kisten am Kai
        x = r[1]; seiten = lambda o, un: f'<span class="kasten" aria-hidden="true"><i class="o">{o}</i><i class="u">{un}</i><i class="v"></i><i class="h"></i><i class="l"></i><i class="r"></i></span>'
        deckel = [f'<b>{e(s)}</b>' for s in x['deckel']]; marke = lambda f: f'<em class="{f}"><svg viewBox="0 0 256 256"><use href="{R}lp/tag/zeichen.svg#anchor"/></svg></em>'
        kisten = ''.join(f'<button type="button" class="skiste" data-k="{k}" aria-pressed="false" aria-label="{e(n)}">{seiten(o, un)}</button>' for k, n, o, un in zip(('rot', 'blau', 'tee', 'tabak'), x['kiste'], (marke('rot'), marke('blau'), deckel[0], deckel[1]), (deckel[0], deckel[1], marke('blau'), marke('rot'))))
        aus.append(szene(1, ('lp/schwer/hafen_g', 'fall2/img/hafen'), absatz(x['t']) + frage(1), f'<div class="skisten" role="group" aria-label="{e(x["tu"])}">{kisten}</div><p class="stu nurjs">{e(x["tu"])}</p><p class="nurjs"><button class="btn sdreh" type="button">{e(x["btn"])}</button></p><p class="smeld nurjs" role="status"></p>', 'skai'))

        # 3 Zurückgelassen: Die Lösung zeigt, wo dieses Blatt berührt wurde
        kurz = lambda i, k, extra='', nach='': f'<section class="srl skurz {k}" id="r{i + 1}" data-n="{i + 1}"><div class="inner">{kopf(i)}{spruch(i)}{tippen(i)}{hilfe(i, extra)}</div>{nach}</section>'
        aus.append(kurz(2, 'spapier sstaub', '<p class="secho" hidden></p>', '<div class="sfinger" aria-hidden="true"></div>'))

        # 4 Die rote Droschke: hundert Wagen, umrandet sind die 26, die sie rot nennt
        x = r[3]; zehn = lambda n: '<svg viewBox="0 0 690 40" aria-hidden="true">' + ''.join(f'<use href="#wagen" x="{i * 69}" y="2" width="66" height="36"{" class=" + chr(34) + "rot" + chr(34) if i < n else ""}/>' for i in range(10)) + '</svg>'
        zettel = f'<div class="szehn nurjs" role="group" aria-label="{e(x["f"])}">' + ''.join(f'<button type="button" data-w="{w}">{zehn(n)}<b>{e(s)}</b></button>' for w, (s, n) in enumerate(zip(x['wahl'], (8, 5, 3, 1)))) + '</div><p class="smeld nurjs" role="status"></p>'
        mitte = lambda i: (35 + i % 10 * 70, 24 + i // 10 * 48)
        nennt = list(range(8)) + list(range(10, 28)); wagen = ''.join(f'<use href="#wagen" x="{mitte(i)[0] - 33}" y="{mitte(i)[1] - 18}" width="66" height="36"{" class=" + chr(34) + "rot" + chr(34) if i < 10 else ""}/>' for i in range(100))
        ringe = ''.join(f'<ellipse cx="{mitte(i)[0]}" cy="{mitte(i)[1]}" rx="{32.5 + i * 7 % 3 * .6}" ry="{20.4 + i * 5 % 4 * .5}" transform="rotate({i * 37 % 9 - 4} {mitte(i)[0]} {mitte(i)[1]})" pathLength="1" style="--n:{n}"/>' for n, i in enumerate(nennt))
        zeichen = '<symbol id="wagen" viewBox="0 0 66 36" width="66" height="36"><path d="M3.2 12.8C3 11 5 9.6 6.6 7.6L8.6 4.2 9.8 6.6C13 7.6 15.4 10.4 17 13c3 1 8 .6 11.4.4 3-.2 4.6 1.6 4.6 4.6 1.4 2 1 6 .6 8h-1.2c.2-3 0-5-.6-6.4L31 23.4l1 4.2-.6 5.4h-2.2l.4-5-2-4.4-1.6-.2-1.4 4.6.8 5h-2l-1-5.4 1-5c-2.8.8-5.6.6-7.4 0l-.4 4.8.4 5.6h-2l-.6-5.4-.2-4.6-2.2 3.6-2.4 1.8.8 3-1.8.2-1.2-4 3.6-4c0-3.6.2-6 .6-8.2-1.2-1.4-2-2.8-2.6-3.6-1.4.8-2.6 2.2-3.6 2.4z"/><path fill-rule="evenodd" d="M40 6.4h21.8v1.8H61v11c0 4.800-2 6.200-5 6.200H46c-3 0-5-1.800-5-5.400V8.200h-1zM45 11v6h11.600v-6z"/><path d="M34.6 14.400h5.800v2h-2.200L37 22.400h-2.800v-1.800h1.200zM35.800 14.400c-.2-3.800.8-5.600 2.400-5.800 1.800.2 2.400 2.400 2.200 5.800zM36.600 1.600h3.100v3.100h.9v.9h-4.900v-.9h.9zM36.500 6h3.200v2.200h-3.200z"/><g fill="none" stroke="currentColor"><path stroke-width="1.100" d="M20 18l15.500 3.600"/><circle cx="39.800" cy="29" r="4.400" stroke-width="1.500"/><circle cx="56" cy="27.400" r="6" stroke-width="1.600"/><path stroke-width=".7" d="M35.400 29h8.800M39.800 24.600v8.800M50 27.400h12M56 21.400v12M51.800 23.200l8.400 8.400M60.200 23.200l-8.400 8.400"/></g></symbol>'
        liste = f'<figure class="sliste"><svg viewBox="0 0 700 480" role="img" aria-label="{e(x["bild"])}">{wagen}<g class="ringe">{ringe}</g></svg><figcaption>{e(x["bild"])}</figcaption></figure>'
        aus.append(szene(3, ('fall2/img/stadt_g', 'fall2/img/stadt'), f'<svg class="nurhoer" aria-hidden="true">{zeichen}</svg>' + absatz(x['t']) + frage(3), zettel, 'sstadt', liste))

        # 5 Drei Spuren im Schnee
        x = r[4]; orte = ''.join(f'<b class="sort" style="left:{a}%;top:{c}%">{e(n)}</b>' for n, (a, c) in zip(x['ort'], ((86.5, 11.5), (9.5, 24.5), (50.4, 95.6))))
        lupen = ''.join(f'<button type="button" class="slupe nurjs" data-i="{i}" aria-expanded="false" style="left:{a}%;top:{c}%" aria-label="{e(n)}"></button>' for i, (n, (a, c)) in enumerate(zip(x['lupe'], ((49.6, 21.2), (28.2, 64.7), (71.9, 65.3)))))
        hof = f'<div class="shof"><img src="{B}hof.webp" srcset="{B}hof_k.webp 900w, {B}hof.webp 1500w" sizes="(min-width:900px) 640px, 100vw" alt="{e(x["alt"])}" width="1500" height="1250" loading="lazy">{orte}{lupen}<div class="sglas" hidden></div></div><p class="stu nurjs">{e(x["tu"])}</p><ul class="ssohlen">' + ''.join(f'<li><i style="--i:{i}"></i>{e(n)}</li>' for i, n in enumerate(x['wer'])) + f'</ul><details class="sworte"><summary>{e(x["worte_h"])}</summary>{absatz(x["worte"])}</details>'
        aus.append(szene(4, None, absatz(x['t']) + frage(4), hof, 'sschnee', antwort=wahl(4, enumerate(x['wahl']))))

        # 6 Anderswo: Die Lösung stellt einen Zettel mit echten Uhrzeiten aus
        x = r[5]; aus.append(kurz(5, 'spapier sanders', f'<div class="sschein" hidden><b>{e(x["echo"][0])}</b><p></p><small>{e(x["echo"][2])}</small></div>'))

        # 7 Der letzte Rundgang
        x = r[6]; knapp = {k: f' data-kurz="{e(v[2])}"' if len(v) > 2 else '' for k, v in x['raum'].items()}   # ein dritter Eintrag ist der kurze Name fürs Handy
        zimmer = ''.join(f'<button type="button" class="szimmer z{k}" data-r="{k}" style="left:{a / 12:.3f}%;top:{c / 9:.3f}%;width:{w / 12:.3f}%;height:{h / 9:.3f}%"><span{knapp[k]}>{e(x["raum"][k][0])}</span></button>' for k, (a, c, w, h) in MUSEUM.items())
        fluegel = ''.join(f'<g data-t="{k}" transform="translate({a} {c}) rotate({w})"><path class="bogen" d="M56 0A56 56 0 0 {int(o > 0)} 9.7 {55.2 if o > 0 else -55.2}"/><path class="blatt" d="M0 0H56" style="--a:{o}deg"/></g>' for k, a, c, w, o in MUSEUMSTUEREN)
        plan = f'<div class="splan"><img src="{B}plan.webp" srcset="{B}plan_k.webp 960w, {B}plan.webp 1500w" sizes="(min-width:900px) 700px, 100vw" alt="{e(x["alt"])}" width="1500" height="1125" loading="lazy"><svg viewBox="0 0 1200 900" aria-hidden="true"><defs><radialGradient id="slicht"><stop offset=".12" stop-color="#f4a92f" stop-opacity=".72"/><stop offset="1" stop-color="#f4a92f" stop-opacity="0"/></radialGradient></defs><path class="sweg" d=""/>{fluegel}<g class="slaterne" style="transform:translate(508px,628px)"><circle r="78" fill="url(#slicht)"/><circle r="17"/></g></svg>{zimmer}</div><p class="slage nurjs" role="status">{e(x["start"])}</p><p class="stu nurjs">{e(x["tu"])}</p><p class="sknoepfe nurjs"><button type="button" class="sklein" data-zurueck>{e(x["zurueck"])}</button> <button type="button" class="sklein" data-neu>{e(x["neu"])}</button></p><details class="sworte"><summary>{e(x["tueren_h"])}</summary><p>{e(x["tueren"])}</p></details>'
        enden = [(k, x['raum'][k][1]) for k in 'ABCDHEFPG'] + [('egal', x['egal'])]
        aus.append(szene(6, ('lp/schwer/museum_g', 'lp/schwer/museum'), absatz(x['t']) + frage(6), plan, 'smuseum', antwort=f'<p class="sende_h nurjs">{e(x["wahl_h"])}</p>' + wahl(6, enden, ' sklein_')))

        # 8 Vier Lügen und eine Perle
        x = r[7]; platz = ((50, -1.5), (87.5, 25.5), (78.5, 95.2), (21.5, 95.2), (12.5, 25.5))
        gaeste = ''.join(f'<button type="button" class="sgast" data-w="{i}" style="left:{a}%;top:{c}%" aria-label="{e(x["wahl"][i])}">{e(n)}</button>' for i, (n, (a, c)) in enumerate(zip(x['wer'], platz)))
        saetze = '<dl class="ssaetze">' + ''.join(f'<div><dt>{e(n)}</dt><dd>{e(s)}</dd></div>' for n, s in zip(x['wer'], x['satz'])) + '</dl>'
        aus.append(szene(7, None, absatz(x['t']) + saetze + frage(7), f'<div class="stafel" role="group" aria-label="{e(x["f"])}"><img src="{B}tafel.webp" srcset="{B}tafel_k.webp 840w, {B}tafel.webp 1200w" sizes="(min-width:900px) 640px, 100vw" alt="{e(x["alt"])}" width="1200" height="1140" loading="lazy">{gaeste}<i class="sperle" aria-hidden="true"></i></div><p class="smeld nurjs" role="status"></p><p class="stu nurjs">{e(x["tu"])}</p>', 'stisch'))

        # 9 Zwischen den Zeilen: Reiben wärmt das Blatt, dann wird die Tinte braun
        x = r[8]; s1, s2 = x['t']
        aus.append(f'<section class="srl skurz spapier swarm" id="r9" data-n="9"><div class="inner">{kopf(8)}<div class="sspruch"><p>{e(s1)}</p><canvas class="stinte" aria-hidden="true"></canvas><p>{e(s2)}</p></div>{tippen(8)}{hilfe(8, vor="")}</div></section>')

        # 10 Die gelochte Fahrkarte
        x = r[9]; loch = d['loch']; loecher = '; '.join(x['loch_z'].format(z=z + 1, s=s + 1) for z, s in loch)
        blatt = f'<ol class="sbuch" aria-label="{e(x["blatt"])}">' + ''.join(f'<li>{c}</li>' for c in x['blatt36']) + '</ol>'
        kreise = ''.join(f'<circle cx="{s * 60 + 30}" cy="{z * 60 + 30}" r="22"/>' for z, s in loch); f1, f2 = x['druck']
        karte = f'<svg class="skarte" viewBox="-10 -10 446 380" role="img" aria-label="{e(x["loch"].format(l=loecher))}"><defs><mask id="gelocht"><rect x="-10" y="-10" width="446" height="380" fill="#fff"/><g fill="#000">{kreise}</g></mask><pattern id="karton" width="446" height="380" x="-10" y="-10" patternUnits="userSpaceOnUse"><image href="{R}img/karton.webp" width="446" height="628" preserveAspectRatio="none"/></pattern></defs><g mask="url(#gelocht)"><path d="M-8 -6H430V366H-8Z" fill="url(#karton)"/><path d="M-8 -6H430V366H-8Z" fill="#8f3a22" opacity=".17"/><path d="M364 -6V366" stroke="#5a2414" stroke-width="1.600" stroke-dasharray="7 6"/><path d="M0 2H356V358H0Z" fill="none" stroke="#5a2414" stroke-width="2.400" opacity=".55"/><g transform="translate(392 180) rotate(90)" text-anchor="middle" fill="#5a2414"><text y="-3" textLength="{min(300, 21 * len(f1))}" lengthAdjust="spacingAndGlyphs">{e(f1)}</text><text class="k" y="22">{e(f2)}</text></g></g><g class="rand">{kreise}</g></svg>'
        uhr = lambda i, n, g: f'<button type="button" class="suhr" data-w="{i}" aria-label="{e(n)}: {e(g)}"><span aria-hidden="true"><img src="{B}uhr{"_brand" if i == 3 else ""}.webp" alt="" width="330" height="330" loading="lazy"><svg viewBox="-100 -100 200 200"><path class="zs" d="M-3.600 14L-4.600 -36L0 -52L4.600 -36L3.600 14Z" transform="rotate({(305, 307.5, 300, 141.5)[i]})"/><path class="zm" d="M-2.700 17L-3.400 -58L0 -76L3.400 -58L2.700 17Z" transform="rotate({(60, 90, 0, 258)[i]})"/>{"" if i == 3 else f"<path class={chr(34)}zq{chr(34)} d={chr(34)}M-1 22L-.9 -74H.9L1 22Z{chr(34)}/>"}<circle r="5.500"/></svg></span><b>{e(n)}</b><small>{e(g)}</small></button>'
        werk = f'<div class="skartentisch"><div class="sbogen">{blatt}</div>{karte}</div><p class="sknoepfe nurjs"><button type="button" class="btn" data-auf>{e(x["auf"])}</button> <button type="button" class="sklein" data-ab hidden>{e(x["ab"])}</button></p><p class="sliest nurjs" role="status"></p><p class="stu nurjs">{e(x["tu"])}</p><div class="suhren" role="group" aria-label="{e(x["f"])}">' + ''.join(uhr(i, n, g) for i, (n, g) in enumerate(zip(x['uhr'], x['geht']))) + '</div><p class="smeld nurjs" role="status"></p>'
        aus.append(szene(9, ('fall4/img/bahnhof_g', 'fall4/img/bahnhof'), absatz(x['t']) + frage(9), werk, 'sfahrt'))

        # 11 Zwei am Bahnhof: Züge als (Uhrzeit, Gleis, Grund)
        x = r[10]; rede = '<dl class="srede">' + ''.join(f'<div><dt>{e(w)}</dt><dd>{e(s)}</dd></div>' for w, s in x['rede']) + '</dl>'
        zuege = ''.join(f'<li><button type="button" class="szug" aria-pressed="false" aria-label="{e(x["strich"].format(z=x["zeit"][z], o=x["ziel"][i]))}"><time>{x["zeit"][z]}</time><b>{e(x["ziel"][i])}</b><i>{g}</i></button><button type="button" class="sein nurjs" data-w="{w}" data-z="{z}" data-g="{g}" aria-label="{e(x["ein_l"].format(z=x["zeit"][z], o=x["ziel"][i], g=g))}">{e(x["ein"])}</button></li>' for i, (z, g, w) in enumerate(ZUEGE))
        tafel = f'<div class="szuege"><p class="sabfahrt">{e(x["kopf"][0])}</p><ol><li class="sspalten" aria-hidden="true"><span>{e(x["kopf"][1])}</span><span>{e(x["kopf"][2])}</span><span>{e(x["kopf"][3])}</span></li>{zuege}</ol></div><p class="stu nurjs">{e(x["tu"])}</p><p class="smeld nurjs" role="status"></p>'
        aus.append(szene(10, ('fall4/img/cafe_g', 'fall4/img/cafe'), absatz(x['t']) + rede + f'<p>{e(x["t2"])}</p>' + frage(10), tafel, 'scafe'))

        # 12 Unversehrt: ein versiegelter Brief, darin das Ergebnis
        x = r[11]; n = t['ende']; buch = ''.join(f'<li><a class="smarke" href="#r{i + 1}" data-n="{i + 1}" aria-hidden="true" tabindex="-1"><i>{i + 1}</i></a></li>' for i in range(12))
        brief = f'<div class="sbrief" aria-hidden="true"><span class="innen"></span><span class="bogen"></span><span class="tasche"></span><span class="klappe"></span><span class="siegel"><i></i><i></i></span></div><p class="nurjs"><button class="btn sbrich" type="button" hidden>{e(x["echo"])}</button></p>'
        aus.append(f'''<section class="srl skurz sversiegelt" id="r12" data-n="12"><div class="inner"><div class="stext">{kopf(11)}{spruch(11)}{tippen(11)}</div><div class="swerk">{brief}</div>{hilfe(11)}
  <div class="sende" id="ende" tabindex="-1" hidden><h2>{e(n["h"])}</h2><p class="slob" role="status"></p><ol class="swort">{buch}</ol><p class="soffen" hidden></p><p class="tknopf"><button class="btn steilen" type="button">{e(n["teil"])}</button> <button class="sklein sneu" type="button">{e(n["neu"])}</button></p></div>
</div></section>''')

        # Zum Ausdrucken, das schwerste Rätsel der Welt, mehr Rätsel
        p = t['druck']; datei = f'lp/schwer/{l}/{p["datei"]}'; roh = open(os.path.join(b['ROOT'], datei), 'rb').read() if os.path.exists(os.path.join(b['ROOT'], datei)) else b''; mb = f'{len(roh) / 1e6:.1f}'
        groesse = p['gr'].format(n=len(re.findall(rb'/Type\s*/Page[^s]', roh)), m=mb if l == 'en' else mb.replace('.', ','))
        aus.append(f'<section class="band paper sdruck" id="druck"><div class="inner zwei"><div><h2 class="rv">{e(p["h"])}</h2><p class="lead rv">{e(p["p"])}</p><p class="tknopf rv"><a class="btn big" href="{R}{datei}" download>{e(p["btn"])}</a> <span>{e(groesse)}</span></p></div><a class="sseite rv" href="{R}{datei}" tabindex="-1" aria-hidden="true"><img src="{B}{l}/seite1.webp" alt="{e(p["alt"])}" width="620" height="{802 if l == "en" else 877}" loading="lazy"></a></div></section>')
        w = t['welt']; aus.append(f'<section class="band swelt"><div class="inner"><h2 class="rv">{e(w["h"])}</h2><p class="lead rv">{e(w["p"])}</p><div class="sgoetter">{absatz(w["t"])}</div><details class="sloes"><summary>{e(u["loes"])}</summary><div>{absatz(w["loes"])}<p class="swahr"><a href="{e(q[12])}" rel="noopener">{e(u["quelle"])}: {e(w["q"])}</a></p></div></details></div></section>')
        m = t['mehr']; aus.append(f'<section class="band smehr"><div class="inner zwei"><a class="rv" href="../{self.weg("tag", l)}" tabindex="-1" aria-hidden="true"><img src="{R}lp/tag/titel.webp" alt="" width="1280" height="720" loading="lazy"></a><div class="rv"><h2>{e(m["h"])}</h2><p class="lead">{e(m["p"])}</p><p class="tknopf"><a class="btn" href="../{self.weg("tag", l)}">{e(m["tag"])}</a></p><p class="sauch"><a href="../{self.weg("rebus", l)}">{e(self.kurz("rebus", l))}</a> <a href="../{self.weg("logik", l)}">{e(self.kurz("logik", l))}</a> <a href="../{self.weg("einstein", l)}">{e(self.kurz("einstein", l))}</a> <a href="../{self.weg("brief", l)}">{e(self.kurz("brief", l))}</a> <a href="../{self.weg("raetsel", l)}">{e(m["kurz"])}</a> <a href="../{self.weg("flucht", l)}">{e(m["flucht"])}</a></p></div></div></section>')
        nimm = lambda i, *k: {s: r[i][s] for s in k if s in r[i]}
        daten = {'l': l, 'ui': {k: u[k] for k in ('zu', 'zu_g', 'zu_l', 'leer', 'richtig', 'schick_t', 'kopiert', 'stand')}, 'wort': t['wort'], 'ende': n, 'h': [x['h'] for x in r],
                 'r': {i + 1: nimm(i, *k) for i, k in {0: ('ok', 'nah', 'nein'), 1: ('grund', 'danach'), 2: ('ok', 'nah', 'nein', 'echo'), 3: ('grund',), 4: ('grund',), 5: ('ok', 'nah', 'nein', 'echo'), 6: ('raum', 'start', 'geht', 'keine', 'fest', 'ganz', 'grund'), 7: ('grund',), 8: ('ok', 'nah', 'nein', 'tinte'), 9: ('dreh', 'auf', 'liest', 'grund'), 10: ('grund', 'zeit'), 11: ('ok', 'nah', 'nein')}.items()}, 'loch': d['loch']}
        return '\n'.join(aus) + f'\n<script type="application/json" id="schwer-daten">{json.dumps(daten, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>'

    def einstein(self, t, l):
        """Fünf Häuser in einer Gasse, was man herausfindet, macht Licht (lp/einstein/). Ohne Skript stehen alle Notizen, Lösungen und das PDF zum Lesen da."""
        b = self.b; d = next(x for x in self.D if x['id'] == 'einstein'); B = R + 'lp/einstein/'; u, n, S, o = t['ui'], t['dinge'], d['stufen'], t['loes']
        absatz = lambda a: ''.join(f'<p>{e(x)}</p>' for x in a)
        und = lambda z: ' '.join([', '.join(map(str, z[:-1])), u['und'], str(z[-1])]) if len(z) > 1 else str(z[0])
        def kachel(x, k=''):   # ein beleuchtetes Fenster, ein dunkles (x leer) oder eine Tür (x = Haus und Farbe) als kleines Bild
            if not x: return f'<i class="ek aus{k}"></i>'
            if isinstance(x, tuple): return f'<i class="ek tuer{k}" style="--c:{x[0]};--z:{x[1]}"></i>'
            g, c, z = d['glas'][x]; return f'<i class="ek b{g}{k}" style="--c:{c};--z:{z}"></i>'
        quellen = lambda k: f'<p class="equelle">{e(t["echt"]["q"])}: ' + ', '.join(f'<a href="{e(w if isinstance(w, str) else w.get(l, w[""]))}" rel="noopener">{e(q)}</a>' for q, w in d['quellen'][k]) + '</p>'

        # Die Gasse und das Notizbuch mit allen fünf Rätseln
        def stufe(i, s):
            p = t['stufen'][s]; regel = t['regel']['3' if s == 'drei' else '5' if s in ('fuenf', 'falsch') else 'o']
            return f'<article class="estufe{" an" if s == "fuenf" else ""}" id="r{i + 1}" data-s="{s}"><h2>{e(p["h"])}</h2>{"" if s == "fuenf" else f"<p>{e(p[chr(116)])}</p>"}<p class="eregel">{e(regel)}</p><ol class="enotizen">' + ''.join(f'<li>{e(z)}</li>' for z in p['n']) + '</ol></article>'
        reiter = ''.join(f'<button type="button" role="tab" id="t{i + 1}" data-s="{s}" aria-controls="r{i + 1}" aria-selected="{"true" if s == "fuenf" else "false"}">{e(t["stufen"][s]["tab"])}</button>' for i, s in enumerate(S))
        aus = [f"""<section class="estart" id="spiel">
  <div class="egrid">
    <div class="ekopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></div>
    <div class="elinks"><div class="ehof"><div class="ebuehne"><div class="egasse"><img src="{B}nacht_1200.webp" srcset="{B}nacht_800.webp 800w, {B}nacht_1200.webp 1200w, {B}nacht_1600.webp 1600w" sizes="{EINSTEIN_BREIT}" alt="{e(u["alt"])}" width="1600" height="1579" fetchpriority="high"></div></div></div></div>
    <div class="eende" tabindex="-1" hidden></div>
    <div class="eheft"><div class="ereiter nurjs" role="tablist" aria-label="{e(u["stufen"])}">{reiter}</div>
      <div class="eblock"><p class="etu nurjs">{e(u["tu"])}</p>{"".join(stufe(i, s) for i, s in enumerate(S))}</div></div>
  </div>
</section>"""]

        # So löst man es: vier Schritte, jeder mit einer Reihe aus denselben Fenstern und Türen
        w = t['weg']; kreuz = ' raus'
        reihen = (kachel('schildkroete') + kachel('hund') + kachel('') * 3, kachel('kapitaen') + '<b></b>' + kachel('tee') + '<b class="leer"></b>' + kachel('kaffee', kreuz), kachel((0, 9), kreuz) + ''.join(kachel((c, 9)) for c in (1, 2, 3)) + kachel((4, 9), kreuz), ''.join(kachel(x) for x in ('milch', 'wein', 'tee', 'kaffee')) + kachel('', ' offen'))
        aus.append(f'<section class="band paper eweg"><div class="inner"><h2 class="rv">{e(w["h"])}</h2><p class="lead rv">{e(w["p"])}</p><ol>' + ''.join(f'<li class="rv"><div class="ezeile" aria-hidden="true">{k}</div><div><h3>{e(h)}</h3><p>{e(p)}</p></div></li>' for k, (h, p) in zip(reihen, w['s'])) + '</ol></div></section>')

        # Die Lösungen: Tabelle und der ganze Weg, aus derselben Kette wie die Hinweise
        def loesung(i, s):
            x, p = S[s], t['stufen'][s]; r = [k for k in ('tuer', 'wer', 'tier', 'trank', 'ding') if k in x['reihen']]; wo = {(x['loesung'][a], k): a for k in r for a in x['reihen'][k]}
            zeile = lambda h: f'<tr{" class=ziel" if x["loesung"][x["frage"]] == h else ""}><th scope="row"><span>{e(u["haus"].split("{")[0])}</span>{h}</th>' + ''.join(f'<td>{e(n[wo[h, k]])}</td>' for k in r) + '</tr>'
            tab = f'<table><caption class="nurhoer">{e(o["alt"])}</caption><thead><tr><td></td>' + ''.join(f'<th scope="col">{e(t["reihen"][x["namen"][k]][0])}</th>' for k in r) + '</tr></thead><tbody>' + ''.join(map(zeile, range(1, x['n'] + 1))) + '</tbody></table>'
            def schritt(a, h, z, _):
                grund = t['gruende'].get(f'{s}.{a}'); woher = (o['n1'] if len(z) == 1 else o['nn']).format(n=und(z)) if z else o['n0']
                return f'<li><b>{e(o["s"].format(d=n[a], n=h))}</b> <span>{e(woher)}</span>{f"<p>{e(grund)}</p>" if grund else ""}</li>'
            luege = f'<h3>{e(o["luege"])}</h3><div class="eluege">{absatz(t["luege"])}</div>' if x['falsch'] else ''
            return f'<details id="l{i + 1}"><summary>{e(o["auf"].format(h=p["h"]))}</summary><div><p class="ewer"><b>{e(p["ende"][0])}</b></p>{tab}{luege}<ol class="eschritte">{"".join(schritt(*k) for k in x["kette"])}</ol></div></details>'
        aus.append(f'<section class="band eloes" id="loesungen"><div class="inner"><h2 class="rv">{e(o["h"])}</h2><p class="lead rv">{e(o["p"])}</p><div class="eauf">{"".join(loesung(i, s) for i, s in enumerate(S))}</div></div></section>')

        # Zum Ausdrucken, Einstein und die zwei Prozent, der Dieb der Mona Lisa, mehr Rätsel
        p = t['druck']; datei = f'lp/einstein/{l}/{p["datei"]}'; roh = open(os.path.join(b['ROOT'], datei), 'rb').read() if os.path.exists(os.path.join(b['ROOT'], datei)) else b''; mb = f'{len(roh) / 1e6:.1f}'
        groesse = p['gr'].format(n=len(re.findall(rb'/Type\s*/Page[^s]', roh)), m=mb if l == 'en' else mb.replace('.', ','))
        aus.append(f'<section class="band paper edruck" id="druck"><div class="inner zwei"><div><h2 class="rv">{e(p["h"])}</h2><p class="lead rv">{e(p["p"])}</p><p class="tknopf rv"><a class="btn big" href="{R}{datei}" download>{e(p["btn"])}</a> <span>{e(groesse)}</span></p></div><a class="eseite rv" href="{R}{datei}" tabindex="-1" aria-hidden="true"><img src="{B}{l}/seite.webp" alt="{e(p["alt"])}" width="620" height="{802 if l == "en" else 877}" loading="lazy"></a></div></section>')
        x = t['echt']; aus.append(f'<section class="band eecht"><div class="inner"><div class="ezebra rv" aria-hidden="true"><img src="{B}zebra.webp" alt="" width="1200" height="953" loading="lazy"></div><div class="etext"><h2 class="rv">{e(x["h"])}</h2>{absatz(x["t"])}<h3>{e(x["h2"])}</h3>{absatz(x["t2"])}{quellen("echt")}</div></div></section>')
        x = t['dieb']; aus.append(f'<section class="edieb"><picture><source media="(min-width:900px)" srcset="{R}lp/schwer/museum_g.webp"><img src="{R}lp/schwer/museum.webp" alt="{e(x["alt"])}" width="1280" height="720" loading="lazy"></picture><div class="inner"><div class="etext"><h2>{e(x["h"])}</h2>{absatz(x["t"])}<details><summary>{e(x["auf"])}</summary><p>{e(x["a"])}</p></details>{quellen("dieb")}</div></div></section>')
        bilder = {'schwer': 'lp/schwer/hafen_g', 'tag': 'lp/tag/titel', 'flucht': 'lp/flucht/seite/tuer_q'}; x = t['mehr']
        aus.append(f'<section class="band"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><ul class="emehr">' + ''.join(f'<li class="rv"><a href="../{self.weg(k, l)}"><img src="{R}{bilder[k]}.webp" alt="" width="1280" height="720" loading="lazy"><h3>{e(h)}</h3><p>{e(p)}</p></a></li>' for k, h, p in x['l']) + '</ul></div></section>')
        daten = {'l': l, 'ui': {k: v for k, v in u.items() if k not in ('alt', 'stufen', 'tu')}, 'dinge': n, 'namen': t['reihen'], 'btn': t['btn'], 'los': self.los(l, LAND[l][0]), 'fenster': d['fenster'], 'bogen': d['bogen'], 'glas': d['glas'],
                 'stufen': {s: {**{k: x[k] for k in ('n', 'namen', 'reihen', 'frage', 'falsch', 'hinweise', 'loesung', 'kette')}, **{k: t['stufen'][s][k] for k in ('h', 'f', 'ende', 'schild') if k in t['stufen'][s]}, 'kopf': t['kopf'].get(s, [t['h1'], t['lead']]), 'zusatz': t['zusatz'].get(s, 0), 'gruende': {k.split('.')[1]: v for k, v in t['gruende'].items() if k.startswith(s + '.')}, 'luege': t['luege'] if x['falsch'] else 0} for s, x in S.items()}}
        return '\n'.join(aus) + f'\n<script type="application/json" id="einstein-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def brief(self, t, l):
        """Eine Karte ohne Unterschrift, fünf Nachbarn und sechs Briefkästen (lp/brief/). Gespielt wird mit brief.js, ohne Skript stehen Karte, Zettel, Hinweise und Lösung zum Lesen da."""
        b = self.b; d = next(x for x in self.D if x['id'] == 'brief'); B = R + 'lp/brief/'; u, o, siegel = t['ui'], t['loes'], '../' + self.weg('siegel', l)
        absatz = lambda a, k='': ''.join(f'<p{k}>{e(x)}</p>' for x in a)
        vers = lambda z: f'<b>{e(z[0])}</b>{e(z[1:])}'   # der erste Buchstabe jeder Zeile trägt die Lösung
        bild = lambda n, alt, w, h, k='': f'<img{k} src="{B}{n}.webp" alt="{e(alt)}" width="{w}" height="{h}" loading="lazy">'
        quellen = lambda k: f'<p class="bquelle">{e(o["q"])}{chr(160) if l == "fr" else ""}: ' + ', '.join(f'<a href="{e(w)}" rel="noopener">{e(q)}</a>' for q, w in d['quellen'][k]) + '</p>'
        karte = lambda z, mehr='': f'<div class="bk">{bild("innen_1000", "", 1000, 1468, " class=" + chr(34) + "bki" + chr(34))}<div class="bt">' + ''.join(f'<p>{vers(x)}</p>' for x in z) + f'</div>{mehr}</div>'
        schein = f'<div class="bab"><p>{e(t["ab"]["kopf"])}</p><h4>{e(t["ab"]["titel"])}</h4><dl>' + ''.join(f'<div><dt>{e(a)}</dt><dd>{e(c)}</dd></div>' for a, c in t['ab']['z']) + '</dl></div>'

        # Der Hausflur, davor die Geschichte. brief.js baut das Spiel in .bspiel
        aus = [f"""<section class="bstart" id="fall">
  <div class="bkopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><p class="bgleich"><a href="#kurz">{e(t["gleich"])}</a></p></div>
  <picture class="bflur"><source media="{ZWEISPALTIG}" srcset="{B}titel_1100.webp 1100w, {B}titel_1600.webp 1600w" sizes="100vw"><img src="{B}hoch_760.webp" srcset="{B}hoch_760.webp 760w, {B}hoch_1080.webp 1080w" sizes="100vw" alt="{e(u["alt_flur"])}" width="1080" height="1080" fetchpriority="high"></picture>
  <div class="bbrief"><p class="bort">{e(u["ort"])}</p>{absatz(u["p"])}<p class="nurjs"><button type="button" class="btn big blos">{e(u["start"])}</button></p></div>
  <div class="bspiel" hidden></div>
</section>"""]

        # Ohne Skript: die Karte, die fünf Zettel und die drei Hinweise zum Lesen
        zettel = ''.join(f'<article class="bblatt b{i}"><h3>{e(p["n"])} <small>{e(p["b"])}</small></h3><p>{e(p["an"])}</p>{absatz(p["t"])}<p class="bgruss">{e(p["u"])}</p></article>' for i, p in enumerate(t['leute']))
        aus.append(f'<section class="band bohne"><div class="inner zwei"><div>{karte(t["z"])}</div><div><h2>{e(u["kaesten"])}</h2><p>{e(u["aufgabe"])}</p>{zettel}<h2>{e(u["wer"])}</h2>' + ''.join(f'<details><summary>{e(u["tipp"].format(n=i + 1))}</summary><p>{e(x)}</p></details>' for i, x in enumerate(t['tipps'])) + '</div></div></section>')

        # Die Lösung: brief.js klappt sie auf, wenn der Fall gelöst ist
        paare = ''.join(f'<li><p class="bz">{vers(t["z"][z])}</p><blockquote class="b{p}"><p>{e(q)}</p><cite>{e(t["leute"][p]["n"])}</cite></blockquote></li>' for z, p, q in o['paare'])   # die Zeile und die Stelle im Zettel, in der Handschrift der Person
        spur = lambda k, k2, inhalt: f'<li class="bs-{k}"><div>{inhalt}</div><h3>{e(o[k + "_h"])}</h3><p>{e(o[k])}</p></li>'
        spuren = spur('boden', '', bild('boden_1000', u['alt_boden'], 1000, 563)) + spur('marke', '', bild('marke_240', '', 240, 267)) + spur('hand', '', schein) + spur('vorn', '', bild('ring_480', u['alt_vorn'], 480, 480))
        aus.append(f"""<section class="bloes" id="loesung"><details class="bauf"><summary>{e(u["aufloesen"])}</summary>
  <div class="inner bnurohne"><h2>{e(o["h"])}</h2><p class="lead">{e(o["p"])}</p>{karte(t["z"], '<div class="bv">' + "".join(f"<p>{vers(x)}</p>" for x in t["v"]) + "</div>")}<h3>{e(o["erste_h"])}</h3><p>{e(o["erste"])}</p></div>
  <div class="inner"><h2 class="bverraten">{e(o["h2"])}</h2><div class="bpaare"><h3>{e(o["briefe_h"])}</h3><p>{e(o["briefe"])}</p><ol>{paare}</ol></div><ul class="bspuren">{spuren}</ul>
    <div class="bpost"><h3>{e(o["post_h"])}</h3>{absatz(o["post"])}{quellen("post")}</div></div>
  <div class="bschluss"><picture><source media="(min-width:700px)" srcset="{B}schluss_1360.webp"><img src="{B}schluss_860.webp" alt="{e(t["ende"]["alt"])}" width="1360" height="765" loading="lazy"></picture><div class="inner"><h2>{e(t["ende"]["h"])}</h2><div class="bworte">{"".join(f'<details name="worte"><summary>{e(a)}</summary>{absatz(x)}</details>' for a, x in t["ende"]["w"])}</div><p class="bnach nurjs"><button type="button" class="btn big bteil">{e(t["ende"]["teilen"])}</button><a class="btn big ghost" href="{siegel}">{e(t["selbst"]["btn"])}</a></p><p class="bmeld" role="status"></p></div></div>
</details></section>""")

        # Zwölf kurze Rätsel als Briefmarkenbogen, die Lösung kommt mit dem Poststempel
        k = t['kurz']; aus.append(f'<section class="band paper bkurz" id="kurz">{ZEICHNUNG.STEMPEL}<div class="inner"><h2 class="rv">{e(k["h"])}</h2><p class="lead rv">{e(k["p"])}</p><ol>' + ''.join(
            f'<li id="{id}" style="--c:{c}"><div class="bmarke"><p>{e(r)}</p><details><summary>{e(k["antwort"])}</summary><p><b>{e(a)}</b> <a href="{siegel}#r={id}">{e(k["nimm"])}</a></p><svg viewBox="0 0 230 120" aria-hidden="true"><use href="#stempel"/></svg></details><span class="bwert" aria-hidden="true"><i>{i + 1}</i>{"CENT" if not i else "CENTS"}<i>{i + 1}</i></span></div></li>'
            for i, ((id, r, a, _), c) in enumerate(zip(k['r'], ZEICHNUNG.FARBEN))) + '</ol></div></section>')

        # Sechs längere: die Margerite zum Zupfen, dann fünf mit Zeichnung
        w, m = t['denk'], t['denk']['marg']; hafen, cleo = ('Nueva York', 'El Havre') if l == 'es' else ('New York', 'Le Havre'), 'Cléo' if l == 'fr' else 'Cleo'
        def hilfe(tipp, loes): return f'<div class="bhilfe"><details><summary>{e(w["tipp"])}</summary><p>{e(tipp)}</p></details><details class="bla"><summary>{e(w["loesung"])}</summary><div>{loes}</div></details></div>'
        blaetter = ''.join(f'<button type="button" data-i="{i}" style="--i:{i}" class="v{i % 3}" aria-pressed="false" aria-label="{i + 1}" disabled></button>' for i in range(13))
        blume = f'<div class="bblume"><div class="bbl" role="group" aria-label="{e(m["h"])}">{blaetter}<i class="bmitte"></i></div><p class="bmeld nurjs" role="status"></p><p class="bzug nurjs"><button type="button" class="btn bich">{e(m["ich"])}</button><button type="button" class="btn ghost bdu">{e(m["du"])}</button></p></div>'
        umschl = '<ul class="bfarben">' + ''.join(f'<li class="f{i}"><span><b>{e(n)}</b><q>{e(s[0])}</q><q>{e(s[1])}</q></span></li>' for i, (n, s) in enumerate(w['farben'])) + '</ul>'
        zeichnung = {'meer': lambda: ZEICHNUNG.schiffe(hafen), 'umschlaege': lambda: '', 'fuenf': lambda: ZEICHNUNG.runde(('Ada', cleo, 'David', 'Elsa', 'Bruno')), 'schloss': lambda: ZEICHNUNG.kisten(), 'kuesse': lambda: ZEICHNUNG.kuesse()}
        lang = {id: (h, x, tipp, a) for id, h, x, tipp, a in w['r']}
        def langes(id, vor='', k=''):
            h, x, tipp, a = lang[id]; return f'<article class="bd bd-{id}" id="{id}"><div class="bdt"><div class="bdx"><h3>{e(h)}</h3>{absatz(x)}{vor}</div>{hilfe(tipp, absatz(a) + zeichnung[id]())}</div>{k}</article>'
        namen = ('Ada', 'Bruno', cleo, 'David', 'Elsa')
        aus.append(f'<section class="band bdenk" id="lang"><div class="inner"><h2 class="rv">{e(w["h"])}</h2><p class="lead rv">{e(w["p"])}</p>'
                   f'<article class="bd bd-marg" id="margerite"><div class="bdt"><div class="bdx"><h3>{e(m["h"])}</h3><p>{e(m["t"])}</p></div>{hilfe(m["tipp"], absatz([m["a"]]))}</div>{blume}</article>'
                   + langes('meer', k=f'<div class="bdb">{bild("schiffe_1100", "", 1100, 733)}</div>') + langes('umschlaege', umschl)
                   + '<div class="bdpaar">' + langes('fuenf', '<ul class="bnamen" aria-hidden="true">' + ''.join(f'<li class="b{i}">{n}</li>' for i, n in enumerate(namen)) + '</ul>') + langes('schloss') + langes('kuesse') + '</div></div></section>')

        # Worcester, die echte Karte, der eigene Brief, das PDF und mehr Rätsel
        x = t['stadt']; aus.append(f'<section class="band paper bstadt"><div class="inner"><div class="brv">{bild("umschlag_700", "", 700, 573)}{bild("vorn_640", x["alt"], 640, 940)}</div><div class="btext"><h2 class="rv">{e(x["h"])}</h2>{absatz(x["t"])}<p class="bbu">{e(x["bild"])}</p>{quellen("stadt")}</div></div></section>')
        x = t['selbst']; aus.append(f'<section class="band bselbst"><div class="inner"><a class="bpaket" href="{siegel}" tabindex="-1" aria-hidden="true">{bild("paket_900", x["alt"], 900, 900)}</a><div class="btext"><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"])}</p><p class="tknopf rv"><a class="btn big" href="{siegel}">{e(x["btn"])}</a></p></div></div></section>')
        p = t['druck']; datei = f'lp/brief/{l}/{p["datei"]}'; ort = os.path.join(b['ROOT'], datei); roh = open(ort, 'rb').read() if os.path.exists(ort) else b''; mb = f'{len(roh) / 1e6:.1f}'
        groesse = p['gr'].format(n=len(re.findall(rb'/Type\s*/Page[^s]', roh)), m=mb if l == 'en' else mb.replace('.', ','))
        aus.append(f'<section class="band paper bdruck" id="druck"><div class="inner zwei"><div><h2 class="rv">{e(p["h"])}</h2><p class="lead rv">{e(p["p"])}</p><p class="tknopf rv"><a class="btn big" href="{R}{datei}" download>{e(p["btn"])}</a> <span>{e(groesse)}</span></p></div><a class="bseite rv" href="{R}{datei}" tabindex="-1" aria-hidden="true"><img src="{B}{l}/seite.webp" alt="{e(p["alt"])}" width="620" height="{802 if l == "en" else 877}" loading="lazy"></a></div></section>')
        bilder = {'einstein': 'lp/einstein/titel', 'schwer': 'lp/schwer/hafen_g', 'flucht': 'lp/flucht/seite/tuer_q'}; x = t['mehr']
        aus.append(f'<section class="band"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><ul class="bmehr">' + ''.join(f'<li class="rv"><a href="../{self.weg(k, l)}"><img src="{R}{bilder[k]}.webp" alt="" width="1280" height="720" loading="lazy"><h3>{e(h)}</h3><p>{e(p)}</p></a></li>' for k, h, p in x['l']) + '</ul></div></section>')
        daten = {'l': l, 'ui': u, 'z': t['z'], 'v': t['v'], 'schein': schein, 'leute': t['leute'], 'tipps': t['tipps'], 'falsch': t['falsch'], 'wort': {'ueberall': d['wort']['alle']['ueberall'], 'richtig': d['wort'][l]['richtig'], **d['wort'][l], 'nachbar': d['wort']['alle']['nachbar'] + '|' + d['wort'][l]['nachbar']}, 'loes': {k: o[k] for k in ('h', 'p', 'erste_h', 'erste', 'h2')}, 'ende': {k: t['ende'][k] for k in ('w', 'noch', 'text', 'kopiert')}, 'marg': {k: m[k] for k in ('dran', 'eins', 'zieh', 'nach', 'sieg', 'pech', 'nochmal')}}
        return '\n'.join(aus) + f'\n<script type="application/json" id="brief-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def siegel(self, t, l):
        """Ein Liebesbrief, den nur ein Rätsel öffnet (lp/brief/siegel.js): schreiben, falten, Link verschicken. Der Brief steckt verschlüsselt hinter #b= im Link, gespeichert wird er nicht."""
        B = R + 'lp/brief/'; u = t['ui']; d = next(x for x in self.D if x['id'] == 'siegel'); a = next(x for x in self.D if x['id'] == 'brief'); raetsel = a[l]['kurz']['r']; zu_a = '../' + self.weg('brief', l)
        bild = lambda n, alt, w, h, k='': f'<img{k} src="{B}{n}.webp" alt="{e(alt)}" width="{w}" height="{h}" loading="lazy">'
        absatz = lambda x: ''.join(f'<p>{e(y)}</p>' for y in x)
        quellen = lambda *k: f'<p class="squelle">{e(t["frueher"]["q"])}{chr(160) if l == "fr" else ""}: ' + ', '.join(f'<a href="{e(w)}" rel="noopener">{e(q)}</a>' for n in k for q, w in d['quellen'][n]) + '</p>'
        kuvert = lambda i: f'<span class="sku m{i}"><img src="{B}marke_240.webp" alt="" width="240" height="267" loading="lazy"></span>'
        def kern(x, ok):   # für den kleinen Hinweis: Anfangsbuchstabe und Länge der Antwort ohne Artikel; bei mehreren Wörtern zählt die erste einfache Antwort („Lettre“ statt „Lettre d’amour“)
            w = re.sub(r"^(ein|eine|der|die|das|an?|the|une?|les?|la|una|uno|il|lo|i|gli|el|los|las|unos|unas) |^(l|un)’", '', re.split(r'\s*[:,]', x)[0], flags=re.I)
            if ' ' in w: w = next(a for a in ok if ' ' not in a)
            return [w[0].upper(), len(w)]
        daten = {'l': l, 'h': t['fuss'], 'ui': u, 'vers': t['vers'], 'marken': t['marken'], 'r': [[id, r, x, ok, *kern(x, ok)] for id, r, x, ok in raetsel]}
        haende = ''.join(f'<label><input type="radio" name="hand" value="{i}"{" checked" if not i else ""}><span><b class="h{i}">{e(u["probe"])}</b>{e(n)}</span></label>' for i, n in enumerate(u['haende']))
        marken = ''.join(f'<label><input type="radio" name="marke" value="{i}"{" checked" if not i else ""}>{kuvert(i)}<b>{e(n)}</b></label>' for i, (n, w) in enumerate(t['marken']))
        wahl = ''.join(f'<option value="{id}">{e(re.split(r" ?:|, ", x)[0])}</option>' for id, r, x, ok in raetsel) + f'<option value="x">{e(u["eigene"])}</option>'
        aus = [f"""<section class="sstart" id="brief">
  <script>if (location.hash.slice(0, 3) === '#b=') document.documentElement.classList.add('empfang')</script>
  <div class="skopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><p class="sgleich"><a href="#beispiele">{e(t["gleich"])}</a></p></div>
  <noscript><p class="sohne">{e(u["geht_nicht"])}</p></noscript>
  <form class="sform nurjs" novalidate autocomplete="off">
    <div class="slinks"><div class="sblatt h0">
      <label class="szeile"><span>{e(u["an"])}</span><input type="text" name="an" maxlength="40" placeholder="{e(u["an_p"])}"></label>
      <label class="nurhoer" for="s-text">{e(u["text"])}</label><textarea id="s-text" name="text" maxlength="700" rows="9" placeholder="{e(u["text_p"])}"></textarea>
      <label class="szeile"><span>{e(u["von"])}</span><input type="text" name="von" maxlength="40" placeholder="{e(u["von_p"])}"></label>
      <p class="srest">{e(u["rest"].format(n=700))}</p>
    </div><p class="sgleich"><a href="#beispiele">{e(t["gleich"])}</a></p></div>
    <div class="swahl">
      <fieldset class="shand"><legend>{e(u["hand"])}</legend><div>{haende}</div></fieldset>
      <div class="sschloss"><label for="s-schloss">{e(u["schloss"])}</label><select id="s-schloss" name="schloss">{wahl}</select><p class="sfrage">{e(raetsel[0][1])}</p>
        <div class="seigen" hidden><label>{e(u["frage"])}<input type="text" name="frage" maxlength="160" placeholder="{e(u["frage_p"])}"></label><label>{e(u["antwort"])}<input type="text" name="antwort" maxlength="200" placeholder="{e(u["antwort_p"])}"></label><label>{e(u["tipp"])}<input type="text" name="tipp" maxlength="140" placeholder="{e(u["tipp_p"])}"></label></div></div>
      <fieldset class="smarke"><legend>{e(u["marke"])}</legend><div>{marken}</div></fieldset>
      <p class="smeld" role="status"></p><button type="submit" class="btn big">{e(u["falten"])}</button>
    </div>
  </form>
  <div class="sbuehne" tabindex="-1" hidden></div>
</section>"""]
        x = t['fuenf']; aus.append(f'<section class="band paper sfuenf"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"])}</p><ol>' + ''.join(f'<li><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in x['s']) + '</ol></div></section>')
        x = t['saetze']; aus.append(f'<section class="band ssaetze" id="saetze"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"])}</p><div class="sgruppen">' + ''.join(f'<div><h3>{e(h)}</h3><ul>' + ''.join(f'<li><button type="button" class="h{(i + k) % 3}" title="{e(x["nimm"])}">{e(s)}</button></li>' for k, s in enumerate(g)) + '</ul></div>' for i, (h, g) in enumerate(x['g'])) + '</div></div></section>')
        x = t['briefe']; aus.append(f'<section class="band paper sbeispiele" id="beispiele"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"])}</p><div class="sdrei">' + ''.join(f'<article><h3>{e(h)}</h3><div class="sblatt h{i}">{absatz(p)}</div><p class="nurjs"><button type="button" class="btn">{e(x["nimm"])}</button></p></article>' for i, (h, p) in enumerate(x['b'])) + '</div></div></section>')
        x = t['frueher']; s = x['s']; tafel = '<ul class="stafel">' + ''.join(f'<li>{kuvert(i)}<p><b>{e(n)}</b> {e(w)}</p></li>' for i, (n, w) in enumerate(t['marken']) if i) + '</ul>'
        aus.append(f'<section class="band sfrueher" id="frueher"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><div class="s1800"><div class="sbild">{bild("paket_900", x["alt"], 900, 900)}</div><div><h3>{e(s[0][0])}</h3>{absatz(s[0][1])}<p class="tknopf"><a class="btn ghost" href="../{self.weg("falt", l)}">{e(self.kurz("falt", l))}</a></p>{quellen("falten")}</div></div>'
                   f'<div class="szwei"><div><h3>{e(s[1][0])}</h3>{absatz(s[1][1])}{quellen("siegel")}</div><div><h3>{e(s[2][0])}</h3>{absatz(s[2][1])}{tafel}{quellen("marken")}</div></div></div></section>')
        x = t['gabe']; g = next(x for x in self.D if x['id'] == 'geschenk')[l]; aus.append(f'<section class="band paper sgabe"><div class="inner"><a class="sgaben rv" href="../{g["slug"]}/" tabindex="-1" aria-hidden="true"><img src="{B}{l}/gutschein.webp" alt="{e(x["alt"])}" width="640" height="905" loading="lazy"><img src="{B}{l}/paket.webp" alt="" width="620" height="620" loading="lazy"></a><div><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"].format(preis=g["kauf"]["3"][1]))}</p><p class="tknopf rv"><a class="btn big" href="../{g["slug"]}/#kaufen">{e(x["btn"])}</a></p></div></div></section>')
        x = t['spiel']; aus.append(f'<section class="sspiel"><a href="{zu_a}" tabindex="-1" aria-hidden="true"><img src="{B}titel_1100.webp" srcset="{B}titel_1100.webp 1100w, {B}titel_1600.webp 1600w" sizes="100vw" alt="{e(x["alt"])}" width="1600" height="900" loading="lazy"></a><div class="inner"><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"])}</p><p class="tknopf rv"><a class="btn big" href="{zu_a}">{e(x["btn"])}</a></p></div></section>')
        aus.append(f'<script type="application/json" id="siegel-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>')
        return '\n'.join(aus)

    def falt(self, t, l):
        """Ein Liebesbrief zum Falten wie um 1800 (lp/falt/): öffnen, beschriften, als PDF drucken, mitfalten. falt.js bewegt den Bogen in 3D; ohne Skript stehen Standbilder, alle Schritte, alle Texte und zwei fertige PDF-Vorlagen da."""
        b = self.b; d = next(x for x in self.D if x['id'] == 'falt'); B = R + 'lp/falt/'; u, w, f, h, S = t['ui'], t['werk'], t['falten'], t['woher'], t['saetze']; kreuz = lambda x: x.replace('☐ ', '')
        absatz = lambda x: ''.join(f'<p>{e(y)}</p>' for y in x)
        quellen = lambda *k: f'<p class="pp-quelle">{e(h["q"])}{chr(160) if l == "fr" else ""}: ' + ', '.join(f'<a href="{e(z)}" rel="noopener">{e(q)}</a>' for n in k for q, z in d['quellen'][n]) + '</p>'
        vorlage = lambda k: f'{B}{l}/{t["pdf"][k]}.pdf'
        still = lambda n, alt='', k=' loading="lazy"': f'<img src="{B}{l}/{n}_800.webp" srcset="{B}{l}/{n}_800.webp 800w, {B}{l}/{n}_1400.webp 1400w" sizes="(min-width:860px) 50vw, 100vw" alt="{e(alt)}" width="1400" height="1120"{k}>'
        zeile = lambda n, m, k='': f'<input type="text" id="pp-{n}" name="{n}" maxlength="{m}" autocapitalize="words"{k}>'; feld = lambda n, m, z=1: f'<textarea id="pp-{n}" name="{n}" rows="{z}" maxlength="{m}"></textarea>'
        aus = [f"""<section class="pp-start" id="brief">
  <div class="pp-platz" data-platz="start"><picture><source media="(max-width:859px)" srcset="{B}{l}/start_h_800.webp 800w, {B}{l}/start_h_1200.webp 1200w" sizes="100vw"><source media="(max-aspect-ratio:3/2)" srcset="{B}{l}/start_m_1440.webp"><img src="{B}{l}/start_q_1800.webp" srcset="{B}{l}/start_q_1200.webp 1200w, {B}{l}/start_q_1800.webp 1800w" sizes="100vw" alt="{e(u["alt"])}" width="1800" height="1000" fetchpriority="high"></picture></div>
  <div class="pp-kopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></div>
  <div class="pp-lies"><p class="pp-zeile nurjs" aria-live="polite"></p><p class="pp-knoepfe"><button type="button" class="btn big pp-weiter nurjs">{e(u["oeffne"].format(n=1))}</button><a class="btn ghost pp-selbst" href="#schreiben">{e(u["schreib"])}</a><button type="button" class="pp-zurueck nurjs" hidden>{e(u["zurueck"])}</button></p></div>
</section>"""]

        # Schreiben: links dreht sich der Bogen mit, rechts das Formular
        saetze = ''.join(f'<label><input type="radio" name="satz" value="{i}"{" checked" if not i else ""}><span>{e(s["n"])}</span></label>' for i, s in enumerate(S))
        klappen = ''.join(f'<li><label for="pp-k{i}"><b aria-hidden="true">{i + 1}</b><span class="nurhoer">{e(u["klappe"].format(n=i + 1))}</span></label>{feld(f"k{i}", 60)}</li>' for i in range(4))
        arme = ''.join(f'<li><label for="pp-a{i}"><b aria-hidden="true">{i + 1}</b><span class="nurhoer">{e(u["arm"].format(n=i + 1))}</span></label>{feld(f"a{i}", 150, 2)}</li>' for i in range(4))
        haende = ''.join(f'<label><input type="radio" name="hand" value="{k}"{" checked" if not i else ""}><span><b class="pp-h-{k}">{e(min(t["muster"]["an"], t["muster"]["von"], key=len))}</b>{e(n)}</span></label>' for i, (k, n) in enumerate(zip(('feder', 'schraeg', 'schwung', 'flink', 'schule'), u['haende'])))
        us = l == 'en'; karte = t['karte']
        karten = ''.join(f'<label class="pp-haken"><input type="checkbox" name="karte" value="{k}"{" checked" if k != "gutschein" else ""}><span>{e(karte[k][0])}</span></label>' for k in ('krimi', 'antwort', 'gutschein'))
        aus.append(f"""<section class="pp-werk" id="schreiben">
  <div class="pp-steht"><div class="pp-platz" data-platz="werk">{still("zu")}</div></div>
  <div class="pp-pult"><h2>{e(w["h"])}</h2><p class="lead">{e(w["p"])}</p>
    <noscript><p class="pp-ohne">{e(u["ohne"])}</p></noscript>
    <form class="pp-form nurjs" novalidate autocomplete="off">
      <fieldset class="pp-wahl"><legend>{e(u["worte"])}</legend><div>{saetze}</div><p class="pp-meld" role="status"></p></fieldset>
      <div class="pp-paar"><label>{e(u["an"])}{zeile("an", 40, f' placeholder="{e(u["an_p"])}"')}</label><label>{e(u["von"])}{zeile("von", 40, f' placeholder="{e(u["von_p"])}"')}</label></div>
      <fieldset class="pp-teil"><legend>{e(u["aussen"])}</legend><p>{e(u["aussen_p"])}</p><ol>{klappen}</ol></fieldset>
      <fieldset class="pp-teil"><legend>{e(u["innen"])}</legend><p>{e(u["innen_p"])}</p><ol>{arme}</ol></fieldset>
      <div class="pp-feld"><label for="pp-herz">{e(u["herz"])}</label><p>{e(u["herz_p"])}</p>{feld("herz", 260, 3)}</div>
      <div class="pp-feld"><label for="pp-klein">{e(u["klein"])}</label>{feld("klein", 90)}</div>
      <fieldset class="pp-hand"><legend>{e(u["hand"])}</legend><div>{haende}</div></fieldset>
      <p class="pp-leer"><button type="button" class="pp-neu">{e(u["neu"])}</button></p>
      <div class="pp-druck">
        <fieldset class="pp-blatt"><legend>{e(u["papier"])}</legend><div><label><input type="radio" name="papier" value="letter"{" checked" if us else ""}><span>{e(u["letter"])}</span></label><label><input type="radio" name="papier" value="a4"{"" if us else " checked"}><span>{e(u["a4"])}</span></label></div></fieldset>
        <label class="pp-haken"><input type="checkbox" name="linien" checked><span>{e(u["linien"])}</span></label>
        <fieldset class="pp-karten"><legend>{e(u["karten"])}</legend><p>{e(u["karten_p"])}</p>{karten}<p class="pp-gut nurweb" hidden>{e(karte["gutschein"][4])} <a href="../{self.weg("geschenk", l)}">{e(karte["gutschein"][5])}</a></p></fieldset>
        <button type="submit" class="btn big pp-pdf">{e(u["pdf"])}</button><p class="pp-stand" role="status"></p><p class="pp-danach" hidden><a class="btn" download>{e(u["noch"])}</a> <button type="button" class="btn pp-teilen" hidden>{e(u["teilen"])}</button></p>
      </div>
    </form>
    <ul class="pp-vorlage"><li><a href="{vorlage("leer")}" download>{e(u["leer"])}</a> (PDF)</li><li><a href="{vorlage("alt")}" download>{e(u["verse"])}</a> (PDF)</li></ul>
  </div>
</section>""")

        # Mitfalten: ein Schritt auf einmal, darunter alle neun mit Bild
        aus.append(f"""<section class="pp-falten" id="falten">
  <div class="pp-fuehrung"><h2>{e(f["h"])}</h2><p class="lead">{e(f["p"])}</p>
    <div class="pp-schritt nurjs"><p class="pp-nr"></p><div class="pp-jetzt" aria-live="polite"></div><p class="pp-knoepfe"><button type="button" class="btn big pp-vor">{e(u["weiter"])}</button><button type="button" class="btn ghost pp-wieder">{e(u["wieder"])}</button><button type="button" class="pp-rueck">{e(u["rueck"])}</button></p></div></div>
  <div class="pp-steht"><div class="pp-platz" data-platz="falten">{still("flach")}</div></div>
</section>
<section class="band paper pp-neun" id="schritte"><div class="inner"><h2 class="rv">{e(f["alle"])}</h2><ol class="pp-schritte">""" + ''.join(f'<li id="schritt-{i}"><img src="{B}{l}/{t["pdf"]["bild"]}{i}.webp" alt="{e(f["bilder"][i - 1])}" width="640" height="560" loading="lazy"><h3><b>{i}</b> {e(x)}</h3><p>{e(p)}</p><button type="button" class="nurjs">{e(u["zeig"])}</button></li>' for i, (x, p) in enumerate(f['s'], 1)) + '</ol></div></section>')

        # Was hineinschreiben: alle acht Vorlagen zum Lesen und Übernehmen
        x = t['worte']
        def worte(i, s): return f'<details{" open" if not i else ""}><summary><h3>{e(s["n"])}</h3><span>{e(" ".join(s["k"]))}</span></summary><div class="pp-satz"><div><h4>{e(x["a"])}</h4><ol>{"".join(f"<li>{e(kreuz(y))}</li>" for y in s["a"])}</ol></div><div><h4>{e(x["h2"])}</h4><p class="pp-h-{s["s"]}">{e(s["h"])}</p><button type="button" class="btn nurjs" data-satz="{i}">{e(x["nimm"])}</button></div></div></details>'
        aus.append(f'<section class="band pp-worte" id="worte"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><p class="lead rv">{e(x["p"])}</p><div class="pp-liste">' + ''.join(worte(i, s) for i, s in enumerate(S)) + '</div></div></section>')

        # Herkunft: das Päckchen der Familie Copp mit seinem Vers, die Faltung, die Blumen von 1820
        c, bl = h['copp'], h['blumen']
        aus.append(f"""<section class="band paper pp-woher" id="woher"><div class="inner"><h2 class="rv">{e(h["h"])}</h2>
  <div class="pp-copp"><img class="rv" src="{B}bild/copp_1000.webp" srcset="{B}bild/copp_600.webp 600w, {B}bild/copp_1000.webp 1000w" sizes="(min-width:860px) 44vw, 92vw" alt="{e(c[4])}" width="1000" height="1000" loading="lazy"><div><h3>{e(c[0])}</h3>{absatz(c[1])}<blockquote lang="en">{"<br>".join(e(y) for y in c[2])}</blockquote><p>{e(c[3])}</p>{quellen("copp")}</div></div>
  <div class="pp-zwei"><div><h3>{e(h["s"][0][0])}</h3>{absatz(h["s"][0][1])}{quellen("met")}</div><div><h3>{e(h["s"][1][0])}</h3>{absatz(h["s"][1][1])}{quellen("alt")}</div></div>
  <div class="pp-blumen"><div><h3>{e(bl[0])}</h3>{absatz(bl[1])}{quellen("blumen")}</div><img class="rv" src="{B}bild/blumen_1100.webp" srcset="{B}bild/blumen_700.webp 700w, {B}bild/blumen_1100.webp 1100w" sizes="(min-width:860px) 50vw, 92vw" alt="{e(bl[2])}" width="1100" height="906" loading="lazy"></div>
</div></section>""")
        x = t['papier']; aus.append(f'<section class="band pp-papier" id="papier"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><dl>' + ''.join(f'<div class="rv"><dt>{e(k)}</dt><dd>{e(y)}</dd></div>' for k, y in x['l']) + f'</dl><p class="tknopf rv"><a class="btn big nurjs" href="#schreiben">{e(u["schreib"])}</a> <a class="btn ghost" href="{vorlage("leer")}" download>{e(u["leer"])}</a></p></div></section>')
        kacheln = {'siegel': f'lp/brief/{l}/siegel', 'brief': 'lp/brief/titel', 'valentin': next(y['bild'] for y in self.D if y['id'] == 'valentin').replace('{l}', l)}; x = t['mehr']
        aus.append(f'<section class="band paper pp-mehr"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><ul>' + ''.join(f'<li class="rv"><a href="../{self.weg(k, l)}"><img src="{R}{kacheln[k]}.webp" alt="" width="1280" height="720" loading="lazy"><h3>{e(y)}</h3><p>{e(p)}</p></a></li>' for k, y, p in x['l']) + '</ul></div></section>')
        daten = {'l': l, 'ui': {k: v for k, v in u.items() if k not in ('alt', 'ohne', 'aussen', 'aussen_p', 'innen', 'innen_p', 'karten_p', 'haende', 'zeig')}, 'saetze': [{k: s[k] for k in ('k', 'a', 'h', 'r', 's')} for s in S], 'muster': t['muster'], 'pdf': t['pdf'], 'karte': karte, 'schritte': f['s'], 'qr': d['qr'][l]}
        return '\n'.join(aus) + f'\n<script type="application/json" id="falt-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def fest(self, t, l):
        """Krimiabend planen (lp/fest/): Angaben eintragen, Einladung sehen, Ablauf mit Taschenuhr, Druckset als PDF, Einladung als Link. fest.js rechnet und zeichnet alles im Browser; ohne Skript stehen die sechs Einladungen als Bilder, der Ablauf für einen Beginn um 19:30 Uhr und alle Texte da."""
        b = self.b; d = next(x for x in self.D if x['id'] == 'fest'); B = R + 'lp/fest/'; u, ab, dr, li, ga, jahr = t['pl'], t['ab'], t['dr'], t['li'], t['ga'], (1907, 1910, 1924, 1919, 1902, 1897)
        heim = {'de': 1, 'fr': 4, 'it': 5}.get(l, 3)   # damit beginnt der Planer, wie HEIM in fest.js
        titel = [b['txt'](l, n)['case_h'].replace('\u00ad', '') for n in range(1, 7)]; karte = lambda n, k=' loading="lazy"', alt='': f'<img src="{B}{l}/e{n}.webp" alt="{e(alt)}" width="{560 if n in (1, 4) else 400}" height="{400 if n in (1, 4) else 560}"{k}>'
        wahl = lambda name, liste, an: ''.join(f'<label><input type="radio" name="{name}" value="{k}"{" checked" if k == an else ""}><span>{e(x)}</span></label>' for k, x in liste)
        aus = [f"""<section class="fe-start">
  <picture class="fe-tisch"><source media="{FEST_HOCH}" srcset="{B}{l}/tisch_h_800.webp 800w, {B}{l}/tisch_h_1200.webp 1200w" sizes="100vw"><img src="{B}{l}/tisch_1920.webp" srcset="{B}{l}/tisch_1280.webp 1280w, {B}{l}/tisch_1920.webp 1920w" sizes="100vw" alt="{e(t["faecher_alt"])}" width="1920" height="1440" fetchpriority="high"></picture>
  <div class="fe-kopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><p class="fe-knoepfe"><a class="btn big" href="#planen">{e(t["btn_plan"])}</a> <a class="btn ghost" href="{self.gruppe(l)}">{e(t["btn"])}</a></p></div>
</section>"""]

        # Planer: oben die sechs Fälle, links die Gästeliste, rechts die Einladung
        faelle = ''.join(f'<label class="fe-fall" data-n="{n}"><input type="radio" name="fall" value="{n}"{" checked" if n == heim else ""}>{karte(n)}<b>{e(titel[n - 1])}</b><span>{e(u["stile"][str(n)])}</span></label>' for n in range(1, 7))
        aus.append(f"""<section class="fe-plan" id="planen">
  <div class="fe-weit"><h2>{e(u["h"])}</h2><p class="lead">{e(u["p"])}</p><noscript><p class="fe-ohne">{e(u["ohne"])}</p></noscript></div>
  <form class="fe-form nurjs" novalidate autocomplete="off">
    <fieldset class="fe-faelle"><legend>{e(u["fall"])}</legend><div>{faelle}</div></fieldset>
    <div class="fe-blatt">
      <div class="fe-paar"><label>{e(u["tag"])}<input type="date" name="tag"></label><label>{e(u["zeit"])}<input type="time" name="zeit" value="19:30" step="300"></label></div>
      <label>{e(u["wirt"])}<input type="text" name="wirt" maxlength="24" autocapitalize="words" placeholder="{e(u["wirt_probe"])}"></label>
      <label>{e(u["ort"])}<input type="text" name="ort" maxlength="48" autocapitalize="words" placeholder="{e(u["ort_probe"])}"></label>
      <fieldset class="fe-gaeste"><legend>{e(u["gaeste"])}</legend><p>{e(u["gaeste_hilfe"])}</p><ol></ol><p class="fe-reihe"><button type="button" class="fe-dazu">{e(u["dazu"])}</button> <button type="button" class="fe-leeren">{e(u["leeren"])}</button></p><p class="fe-meld" role="status"></p></fieldset>
      <fieldset class="fe-essen"><legend>{e(u["essen"])}</legend><div>{wahl("essen", u["essen_a"], "gaenge")}</div></fieldset>
    </div>
    <div class="fe-schau">
      <div class="fe-karte"><canvas role="img" aria-label=""></canvas></div>
      <div class="fe-wer"><button type="button" data-g="-1" aria-label="{e(u["zurueck"])}"></button><p aria-live="polite"><span>{e(u["fuer"])}</span> <b></b></p><button type="button" data-g="1" aria-label="{e(u["vor"])}"></button></div>
      <p class="fe-muster">{e(u["muster"])}</p>
      <p class="fe-knoepfe"><button type="button" class="btn ghost fe-losung" hidden>{e(u["losung"])}</button><a class="btn big" href="#druckset">{e(u["zudruck"])}</a><a class="btn ghost" href="#einladen">{e(u["zulink"])}</a></p>
    </div>
  </form>
</section>""")

        # Ablauf: Taschenuhr und Liste; hier der Abend ab halb acht mit drei Gängen, fest.js rechnet ihn auf die Angaben um
        z, liste, akt = 19 * 60 + 30, '', (55, 55, 40) if heim > 3 else (45, 45, 30)
        for i, k in (('an', 20), ('eins', 25), ('tisch', 10), ('akt1', akt[0]), ('zettel', 5), ('zwei', 40), ('akt2', akt[1]), ('drei', 20), ('akt3', akt[2]), ('ende', 20)): liste += f'<li data-s="{i}"{" class=" + chr(34) + "fe-spiel" + chr(34) if i[:3] == "akt" else ""}><p class="fe-wann"><time>{fest_uhr(l, z)}</time><span>{e(ab["min"].format(n=k))}</span></p><h3>{e(ab["s"][i][0])}</h3><p>{e(ab["s"][i][1])}</p></li>'; z += k
        aus.append(f"""<section class="fe-zeit" id="ablauf"><div class="fe-weit">
  <div class="fe-steht"><h2>{e(ab["h"])}</h2><p class="lead">{e(ab["p"])}</p></div>
  <div class="fe-kasten nurjs"><div class="fe-uhr"><img src="{B}bild/uhr.webp" alt="" width="1000" height="1200" loading="lazy"><svg viewBox="-100 -100 200 200" aria-hidden="true"><g class="fe-bogen"></g><g class="fe-std"><path d="M-1.7 12L-1.2 -26C-5.4 -29 -6.6 -34 -4.4 -38C-3 -40.6 -1 -42 0 -52C1 -42 3 -40.6 4.4 -38C6.6 -34 5.4 -29 1.2 -26L1.7 12Z"/></g><g class="fe-min"><path d="M-1.3 16L-.8 -50C-3.6 -52 -4.4 -55.4 -2.8 -58C-1.8 -59.6 -.7 -61 0 -72C.7 -61 1.8 -59.6 2.8 -58C4.4 -55.4 3.6 -52 .8 -50L1.3 16Z"/></g><circle r="3.6"/><circle r="1.3" class="fe-stift"/></svg></div>
    <p class="fe-jetzt" aria-hidden="true"><b></b> <span></span></p><label class="fe-dreh"><span class="nurhoer">{e(ab["schieb"])}</span><input type="range" min="0" max="{sum(akt) + 140}" step="5" value="0"></label></div>
  <div class="fe-lauf"><ol class="fe-liste">{liste}</ol><p class="fe-ende">{e(ab["ende"].format(zeit=fest_uhr(l, z, True)))}</p></div>
</div></section>""")

        # Druckset: jedes Stück liegt auf dem Tisch und lässt sich an- und abwählen
        stueck = ''.join(f'<li data-t="{k}"><label><input type="checkbox" name="teil" value="{k}" checked form="fe-druckform"><span class="fe-stueck"{" data-quer=1" if k == "urkunde" else ""}><img src="{B}{l}/s_{k}.webp" alt="" width="{w}" height="{h}" loading="lazy"></span><b>{e(dr["teile"][k][0])}</b><span>{e(dr["teile"][k][1])}</span></label></li>' for k, w, h in (('einladung', 480, 672), ('platz', 540, 528), ('menue', 480, 672), ('verdacht', 480, 635), ('urkunde', 672, 480), ('plan', 480, 661)))
        aus.append(f"""<section class="fe-druck" id="druckset"><div class="fe-weit"><h2>{e(dr["h"])}</h2><p class="lead">{e(dr["p"])}</p>
  <ul class="fe-stuecke">{stueck}</ul>
  <p class="lead fe-plakat">{e(self.kurz("plakat", l, "auf_fest"))} <a class="wueb" href="../{self.weg("plakat", l)}">{e(self.kurz("plakat", l))}</a></p>
  <p class="lead fe-plakat">{e(self.kurz("zeitung", l, "auf_fest"))} <a class="wueb" href="../{self.weg("zeitung", l)}">{e(self.kurz("zeitung", l))}</a></p>
  <p class="lead fe-plakat">{e(self.kurz("folien", l, "auf_fest"))} <a class="wueb" href="../{self.weg("folien", l)}">{e(self.kurz("folien", l))}</a></p>
  <form class="fe-zettel nurjs" id="fe-druckform" novalidate autocomplete="off">
    <fieldset class="fe-speise"><legend>{e(dr["essen_h"])}</legend><div></div><p class="fe-vorschlag"></p></fieldset>
    <div class="fe-art"><fieldset><legend>{e(dr["papier"])}</legend><div>{wahl("papier", dr["papier_a"], "letter" if l == "en" else "a4")}</div></fieldset><fieldset><legend>{e(dr["ton"])}</legend><div>{wahl("ton", dr["ton_a"], "farbe")}</div></fieldset></div>
    <div class="fe-los"><button type="submit" class="btn big">{e(dr["knopf"])}</button><p class="fe-stand" role="status"></p><p class="fe-danach" hidden><a class="btn" download>{e(dr["noch"])}</a> <button type="button" class="btn fe-teilen" hidden>{e(dr["teilen"])}</button></p><p class="fe-hilfe">{e(dr["hilfe"])}</p></div>
  </form>
</div></section>
<section class="fe-link nurjs" id="einladen"><div class="fe-weit"><div><h2>{e(li["h"])}</h2><p class="lead">{e(li["p"])}</p><ol class="fe-links"></ol><p class="fe-leer">{e(li["leer"])}</p><p class="fe-meld" role="status"></p></div><div class="fe-handy" aria-hidden="true"><div><canvas></canvas></div></div></div></section>""")

        schritte = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in t['sc'])
        kopf, *zeilen = t['ve']; tabelle = '<thead><tr><td></td>' + ''.join(f'<th scope="col">{e(x)}</th>' for x in kopf[1:]) + '</tr></thead><tbody>' + ''.join(f'<tr><th scope="row">{e(z[0])}</th>' + ''.join(f'<td data-k="{e(k)}">{e(x)}</td>' for k, x in zip(kopf[1:], z[1:])) + '</tr>' for z in zeilen) + '</tbody>'
        aus.append(f"""<section class="band paper fe-acht" id="schritte"><div class="inner"><h2 class="rv">{e(t["sc_h"])}</h2><ol>{schritte}</ol></div></section>
<section class="band paper fe-vergleich" id="vergleich"><div class="inner"><h2 class="rv">{e(t["ve_h"])}</h2><p class="lead rv">{e(t["ve_p"])}</p><table class="rv">{tabelle}</table></div></section>""")

        # Sechs Abende: je ein Streifen aus dem Papier und der Schrift des Falls, der Fall aus dem eigenen Land zuerst
        w = t['ep_w']; reihe = [heim] + [n for n in range(1, 7) if n != heim]
        aus.append(f'<section class="fe-abende" id="abende"><div class="fe-weit"><h2>{e(t["ep_h"])}</h2><p class="lead">{e(t["ep_p"])}</p></div><ul>' + ''.join(f'<li class="fe-a{n}"><div>{karte(n)}<div><h3><span>{e(t["ep"][str(n)][0])}</span>{e(titel[n - 1])}</h3><dl>' + ''.join(f'<div><dt>{e(k)}</dt><dd>{e(x)}</dd></div>' for k, x in zip(w, t['ep'][str(n)][1:])) + f'</dl><p class="fe-knoepfe"><a class="btn fe-nimm" href="#planen" data-n="{n}">{e(t["ep_nimm"])}</a> <a class="blink" href="../{b["slug"](l, n)}/">{e(t["ep_zu"])}</a></p></div></div></li>' for n in reihe) + '</ul></section>')
        aus.append(f'<section class="band fe-pannen" id="pannen"><div class="inner"><h2 class="rv">{e(t["pa_h"])}</h2><dl>' + ''.join(f'<div class="rv"><dt>{e(k)}</dt><dd>{e(x)}</dd></div>' for k, x in t['pa']) + '</dl></div></section>')

        # Ansicht für den Gast: steht leer da und füllt sich aus dem Teil des Links hinter #e=
        aus.append(f"""<section class="fe-gast" id="einladung" hidden><div>
  <p class="fe-von"></p><div class="fe-wende"><div class="fe-hinten" aria-hidden="true"><i></i><p><span>{e(ga["rueck"])}</span> <b></b></p></div><div class="fe-vorn"><canvas role="img" aria-label=""></canvas></div></div>
  <p class="fe-knoepfe fe-vorher"><button type="button" class="btn big fe-auf">{e(ga["auf"])}</button></p>
  <div class="fe-dann" hidden><dl></dl><p>{e(ga["mit"])}</p><p class="fe-knoepfe"><button type="button" class="btn big fe-dabei">{e(ga["dabei"])}</button><button type="button" class="btn ghost fe-kal">{e(ga["kalender"])}</button></p><p class="fe-meld" role="status"></p><p class="fe-mehr"><a class="blink fe-worum" href="#">{e(ga["worum"])}</a> <a class="blink fe-selbst" href="./">{e(ga["selbst"])}</a></p></div>
</div></section>""")
        daten = {'l': l, 'faelle': dict(enumerate(titel, 1)), 'jahr': dict(enumerate(jahr, 1)), 'ka': t['ka'], 'plan': t['plan'], 'rollen': d['rollen'][l], 'qr': d['qr'][l], 'ui': {k: u[k] for k in ('neu', 'weg', 'voll', 'einer', 'bild', 'stile', 'probe', 'wirt_probe', 'ort_probe', 'mappe')},
                 'ab': {k: ab[k] for k in ('ende', 'min', 's')}, 'dr': {k: v for k, v in dr.items() if k not in ('h', 'p', 'knopf', 'hilfe', 'papier_a', 'ton_a', 'ton', 'papier', 'essen_h', 'noch', 'teilen')}, 'li': {k: v for k, v in li.items() if k not in ('h', 'p')}, 'ga': {k: v for k, v in ga.items() if k not in ('mit', 'worum', 'selbst', 'rueck')},
                 'weg': {n: f'../{b["slug"](l, n)}/' for n in range(1, 7)}, 'v': [STAND.get('fest/karten.js', 1), STAND.get('fest/druck.js', 1)]}
        return '\n'.join(aus) + f'\n<script type="application/json" id="fest-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'
    def logik(self, t, l):
        """Sechs Logikgitter, jedes entlarvt den Trick eines Mediums (lp/logik/). logik.js baut Gitter, Tisch, Hilfe und Finale; ohne Skript stehen Geschichten, Hinweise, Lösungen und das PDF zum Lesen da."""
        b = self.b; d = next(x for x in self.D if x['id'] == 'logik'); B = R + 'lp/logik/'; u, n, W, G, fin = t['ui'], t['dinge'], t['wer'], t['gruppen'], t['fin']; AB = list(zip(range(1, 7), d['r'], t['ab'], t['schwere']))
        absatz = lambda a: ''.join(f'<p>{e(x)}</p>' for x in a); gross = lambda x: x[0].upper() + x[1:]
        name = lambda x: n['stuhl'].format(n=x[1:]) if re.fullmatch(r's\d', x) else W[x][0] if x in W else n[x]
        bild = lambda k, i, alt, w='(min-width:900px) 50vw, 100vw', mehr=' loading="lazy"': f'<img src="{B}a{i}_{k}_1200.webp" srcset="{B}a{i}_{k}_700.webp 700w, {B}a{i}_{k}_1200.webp 1200w" sizes="{w}" alt="{e(alt)}" width="1200" height="670"{mehr}>'
        quellen = lambda k: f'<p class="lg-quelle">{e(u["quellen" if len(d["quellen"][k]) > 1 else "quelle"])}{chr(160) if l == "fr" else ""}: ' + ', '.join(f'<a href="{e(w)}" rel="noopener">{e(q)}</a>' for q, w in d['quellen'][k]) + '</p>'

        # Kopf: die Runde im Kerzenlicht, darunter die Leute am Tisch
        aus = [f"""<section class="lg-start">
  <picture><source media="(max-aspect-ratio:4/5)" srcset="{B}saal_h_760.webp 760w, {B}saal_h_1080.webp 1080w" sizes="100vw"><img src="{B}saal_1600.webp" srcset="{B}saal_1100.webp 1100w, {B}saal_1600.webp 1600w" sizes="100vw" alt="{e(u["alt"])}" width="1600" height="893" fetchpriority="high"></picture>
  <div class="inner"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><p class="tknopf"><a class="btn big" href="#abend-1">{e(u["los"])}</a> <a class="btn ghost" href="#druck">{e(u["pdf"])}</a></p></div>
</section>"""]
        aus.append(f'<section class="band lg-leute" id="leute"><div class="inner"><h2 class="rv">{e(t["leute_h"])}</h2><ul>' + ''.join(f'<li class="rv"><img src="{B}wer_{k}.webp" alt="" width="360" height="450" loading="lazy"><h3>{e(gross(x[1]))}</h3><p>{e(x[2])}</p></li>' for k, x in W.items()) + '</ul></div></section>')

        # Sechs Abende. Links die Hinweise, rechts baut logik.js die Seite im Notizbuch
        reiter = ''.join(f'<li><a href="#abend-{i}"><img src="{B}a{i}_dunkel_700.webp" alt="" width="700" height="391" loading="lazy"><b>{i}</b><span>{e(a["h"])}</span><small>{e(s)}</small></a></li>' for i, r, a, s in AB)
        regeln = f'<details class="lg-regeln"><summary>{e(u["regeln_h"])}</summary>{absatz(u["regeln"])}</details>'
        def abend(i, r, a, s): return f"""<article class="lg-abend" id="abend-{i}">
  <div class="lg-akt"><div class="lg-bild">{bild("dunkel", i, a["alt"][0])}</div><div class="lg-text"><p class="lg-datum">{e(a["datum"])}</p><h2>{e(a["h"])}</h2><p class="lg-stufe">{e(u["abend"].format(n=i))}, {e(s)}</p>{absatz(a["p"])}</div></div>
  <div class="lg-buch"><div class="lg-links"><h3>{e(a["auftrag"])}</h3><ol class="lg-hinweise">{"".join(f"<li><span>{e(x)}</span></li>" for x in a["hinweise"])}</ol>{regeln}</div><div class="lg-rechts nurjs"></div></div>
  <div class="lg-folge" tabindex="-1" hidden></div>
</article>"""
        aus.append(f'<section class="lg-spiel" id="spiel"><nav class="lg-abende" aria-label="{e(u["wahl"])}"><ol>{reiter}</ol></nav><noscript><p class="lg-ohne">{e(u["ohne"])}</p></noscript>' + '\n'.join(abend(*x) for x in AB) + '</section>')
        aus.append(f'<section class="lg-finale nurjs" id="finale"><div class="lg-zu"><h2>{e(fin["h"])}</h2><p>{e(fin["zu"])}</p><ol>{"<li></li>" * 6}</ol><p class="lg-stand" role="status">{e(fin["stand"].format(n=0))}</p></div></section>')

        # So löst man es: fünf Kniffe, jeder mit einem kleinen Gitter (x Kreuz, o Punkt, X und O neu dazugekommen, ? frei und gesucht)
        def mini(spalten, zeilen):   # spalten und zeilen: Listen von Blöcken, ein Block ist eine Liste von (Name, Felder)
            kopf = '<tr><td></td>' + ''.join(f'<th{" class=b" if j == 0 and bl else ""}><span{"" if len(x) == 1 else " class=hoch"}>{e(x)}</span></th>' for bl, sp in enumerate(spalten) for j, x in enumerate(sp)) + '</tr>'; kl = {'x': 'x', 'o': 'o', 'X': 'x neu', 'O': 'o neu', '?': 'neu', '.': ''}
            def zeile(k, x, felder, oben):
                z, teile = '', felder.split('|')
                for bl, sp in enumerate(spalten): z += ''.join(f'<td class="f {kl[c]}{" b" if j == 0 and bl else ""}{" t" if oben else ""}"><i></i></td>' for j, c in enumerate(teile[bl])) if bl < len(teile) else ''
                return f'<tr><th><span>{e(x)}</span></th>{z}</tr>'
            return f'<table class="lg-mini" aria-hidden="true">{kopf}' + ''.join(zeile(k, x, f, k and j == 0) for k, bl in enumerate(zeilen) for j, (x, f) in enumerate(bl)) + '</table>'
        blumen, leute = [n[x] for x in ('rose', 'lilie', 'nelke')], [W[x][0] for x in 'RPW']; s = t['so']
        bilder = (mini([blumen], [[(leute[0], '...'), (leute[1], '..X'), (leute[2], '...')]]), mini([blumen], [[(leute[0], '.X.'), (leute[1], 'XoX'), (leute[2], '.X.')]]), mini([blumen], [[(leute[0], '...'), (leute[1], 'xOx'), (leute[2], '...')]]),
                  mini([['3', '4'], [n['stern'], n['kreis']]], [[(W['J'][0], 'xo|.O'), (W['W'][0], '.x|..')], [(n['stern'], '.x'), (n['kreis'], 'xo')]]), mini([['1', '2', '3', '4'], [n['glocke']]], [[(W['R'][0], '..xx|X')], [(n['glocke'], 'xx..')]]))
        aus.append(f'<section class="band paper lg-so" id="so-geht-es"><div class="inner"><h2 class="rv">{e(s["h"])}</h2><p class="lead rv">{e(s["p"])}</p><ol>' + ''.join(f'<li class="rv"><div class="lg-mb">{m}</div><div><h3>{e(h)}</h3><p>{e(p)}</p></div></li>' for m, (h, p) in zip(bilder, s['k'])) + '</ol></div></section>')

        # Zum Ausdrucken
        p = t['druck']; datei = f'lp/logik/{l}/{p["datei"]}'; ort = os.path.join(b['ROOT'], datei); roh = open(ort, 'rb').read() if os.path.exists(ort) else b''; mb = f'{len(roh) / 1e6:.1f}'
        groesse = p['gr'].format(n=len(re.findall(rb'/Type\s*/Page[^s]', roh)), m=mb if l == 'en' else mb.replace('.', ','))
        aus.append(f'<section class="band paper lg-druck" id="druck"><div class="inner zwei"><div><h2 class="rv">{e(p["h"])}</h2><p class="lead rv">{e(p["p"])}</p><p class="tknopf rv"><a class="btn big" href="{R}{datei}" download>{e(p["btn"])}</a> <span>{e(groesse)}</span></p></div><a class="lg-seite rv" href="{R}{datei}" tabindex="-1" aria-hidden="true"><img src="{B}{l}/seite.webp" alt="{e(p["alt"])}" width="620" height="{802 if l == "en" else 877}" loading="lazy"></a></div></section>')

        # Lösungen, Tricks und die wahren Vorbilder. logik.js holt sich Trick und Vorbild von hier, wenn das Licht angeht
        def loesung(i, r, a, _):
            spalten = ['stuhl', 'wer'] + [g for g, _ in r['gruppen'] if g not in ('stuhl', 'wer')]
            tab = f'<table><thead><tr>{"".join(f"<th scope=col>{e(G[g])}</th>" for g in spalten)}</tr></thead><tbody>' + ''.join(f'<tr><th scope="row">{z[0][1:]}</th>' + ''.join(f'<td>{e(name(x))}</td>' for x in z[1:]) + '</tr>' for z in r['loesung']) + '</tbody></table>'
            f = a['folge']; return f'<details id="loesung-{i}"><summary>{e(t["loes"]["summe"].format(n=i, h=a["h"]))}</summary><div><div class="lg-lb">{bild("licht", i, a["alt"][1], "(min-width:900px) 34vw, 100vw")}{tab}</div><div class="lg-lt"><h3>{e(t["loes"]["folge"])}</h3>{absatz([x for x in (f["p"], f["f"]) if x])}<p>{e(f["w"][f["ok"]][0])}. {e(f["w"][f["ok"]][1])}</p><div class="lg-wahr"><h3>{e(u["trick_h"])}</h3><p>{e(a["trick"])}</p><h3>{e(u["echt_h"])}</h3><p>{e(a["echt"])}</p>{quellen(str(i))}</div></div></div></details>'
        o = t['loes']; aus.append(f'<section class="band lg-loes" id="loesungen"><div class="inner"><h2 class="rv">{e(o["h"])}</h2><p class="lead rv">{e(o["p"])}</p><div class="lg-auf">{"".join(loesung(*x) for x in AB)}</div></div></section>')

        kacheln = {'einstein': 'lp/einstein/titel', 'schwer': 'lp/schwer/hafen_g', 'tag': 'lp/tag/titel'}; x = t['mehr']
        aus.append(f'<section class="band"><div class="inner"><h2 class="rv">{e(x["h"])}</h2><ul class="lg-mehr">' + ''.join(f'<li class="rv"><a href="../{self.weg(k, l)}"><img src="{R}{kacheln[k]}.webp" alt="" width="1280" height="720" loading="lazy"><h3>{e(h)}</h3><p>{e(p)}</p></a></li>' for k, h, p in x['l']) + '</ul></div></section>')
        daten = {'l': l, 'ui': {k: v for k, v in u.items() if k not in ('alt', 'ohne', 'los', 'pdf', 'wahl', 'regeln', 'regeln_h')}, 'wer': {k: v[:2] for k, v in W.items()}, 'gruppen': G, 'dinge': n, 'r': d['r'], 'ab': [{'h': a['h'], **a['folge']} for _, _, a, _ in AB], 'fin': fin, 'quellen': quellen('fin'), 'btn': t['btn'], 'los': self.los(l, LAND[l][0])}
        return '\n'.join(aus) + f'\n<script type="application/json" id="logik-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def schloss_teile(self, zahl='4729', klein=''):
        """Das Ringschloss aus Einzelbildern (lp/schloss/bild/schloss/), damit schloss.js die Ringe drehen und den Bügel öffnen kann. Ziffer d steht in der Stellung (40 - 4d) mod 40 des Streifens mit 10 x 4 Bildern."""
        B = R + 'lp/schloss/bild/schloss/'; n = len(zahl); bild = lambda k, x, b, h: f'<img class="{k}" src="{B}{x}.webp" srcset="{B}{x}-k.webp 1x, {B}{x}.webp 1.6x" alt="" width="{b}" height="{h}">'
        ringe = ''.join(f'<i class="zs-ring" style="background-position:{(40 - 4 * int(z)) % 40 % 10 / 9 * 100:.3f}% {(40 - 4 * int(z)) % 40 // 10 / 3 * 100:.3f}%"></i>' for z in zahl)
        return f'<div class="zs-schloss{klein}" style="--n:{n}"><img class="zs-sl" src="{B}schatten-l{n}.webp" alt="" width="253" height="221"><img class="zs-sr" src="{B}schatten-r{n}.webp" alt="" width="253" height="221">{bild("zs-buegel", f"buegel{n}", 786, 743)}<div class="zs-ringe">{ringe}</div>{bild("zs-kappe", "kappe", 146, 490)}<img class="zs-krampe" src="{B}krampe.webp" alt="" width="104" height="234"></div>'

    def schloss(self, t, l):
        """Escape-Room-Rätsel für das eigene Schloss (lp/schloss/): Zahl eindrehen, acht Blätter, ein ganzer Escape-Room als PDF, das Handy als Schloss. schloss.js zeichnet und rechnet alles im Browser; ohne Skript stehen die acht Blätter mit der Musterzahl 4729 als Bilder da."""
        B = R + 'lp/schloss/'; sl, br, ba, ha, ga, muster = t['sl'], t['br'], t['ba'], t['ha'], t['ga'], '4729'; arten = ('buecherbrett', 'kartei', 'lochkarten', 'falz', 'uhren', 'plan', 'notizbuch', 'raederwerk'); code = f'<b class="zs-code">{muster}</b>'
        wahl = lambda name, liste, an, k='': f'<div class="zs-wahl{k}">' + ''.join(f'<label><input type="radio" name="{name}" value="{w}"{" checked" if w == an else ""}><span>{x}</span></label>' for w, x in liste) + '</div>'
        ton = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5h4L12 5v14l-5-4.5H3z" stroke="none"/><path class="zs-wellen" d="M15 9c1.7 1.6 1.7 4.4 0 6M17.6 6.5c3.2 3 3.2 8 0 11" fill="none" stroke-width="1.7" stroke-linecap="round"/><path class="zs-kreuz" d="M15.5 9.5l5 5m0-5l-5 5" fill="none" stroke-width="1.7" stroke-linecap="round"/></svg>'
        hoch = lambda x: f'{B}bild/{x}_760.webp 760w, {B}bild/{x}_1144.webp 1144w'
        aus = [f"""<section class="zs-start" id="oben">
  <div class="zs-bild"><div class="zs-szene"><picture><source media="{SCHLOSS_QUER}" srcset="{B}bild/empfang_1280.webp 1280w, {B}bild/empfang_1920.webp 1920w, {B}bild/empfang_2560.webp 2560w" sizes="100vw"><img src="{B}bild/kiste_1144.webp" srcset="{hoch("kiste")}" sizes="max(100vw, 42svh)" alt="{e(t["alt"])}" width="1144" height="1540" fetchpriority="high"></picture>{self.schloss_teile(muster)}<p class="zs-wink nurjs" aria-hidden="true">{e(sl["wink"])}</p></div></div>
  <div class="zs-kopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p>
    <div class="zs-regler nurjs"><fieldset class="zs-laenge"><legend class="nurhoer">{e(sl["laenge"])}</legend><span aria-hidden="true">{e(sl["laenge"])}</span>{"".join(f'<label><input type="radio" name="zs-n" value="{n}"{" checked" if n == 4 else ""}><span>{n}</span></label>' for n in (3, 4, 5))}</fieldset><button type="button" class="zs-knapp zs-zufall">{e(sl["zufall"])}</button><button type="button" class="zs-tonknopf" aria-pressed="false" aria-label="{e(sl["ton_aus"])}">{ton}</button></div>
    <p class="zs-knoepfe"><a class="btn big zs-machen" href="#raetsel">{e(t["btn"])}</a> <a class="btn ghost" href="#bauen">{e(t["btn_bau"])}</a></p><noscript><p class="zs-ohne">{e(sl["ohne"])}</p></noscript></div>
</section>"""]

        # Schlüsselbrett und je Zimmer ein Blatt
        haken = ''.join(f'<a class="zs-haken" href="#zimmer{n}" data-z="{n}" id="zs-h{n}"><img src="{B}bild/schluessel/{n}.webp" alt="" width="296" height="496" loading="lazy"><span>{e(z["kurz"])}</span></a>' for n, z in enumerate(t['zi'], 1))
        zimmer = ''
        for n, z in enumerate(t['zi'], 1):
            stern = '<span class="zs-stern" aria-hidden="true">' + ''.join(f'<i{" class=an" if k < z["stufe"] else ""}></i>' for k in range(3)) + '</span>'
            tipps = ''.join(f'<details><summary>{e(br["tipp"].format(n=k))}</summary><p>{e(x)}</p></details>' for k, x in enumerate(z['tipp'], 1))
            zimmer += f"""
  <article class="zs-zimmer" id="zimmer{n}" data-z="{n}" data-art="{arten[n - 1]}">
    <div class="zs-papier"><img src="{B}{l}/zimmer{n}.webp" alt="{e(br["alt"].format(n=n, name=z["name"]))}" width="940" height="1280" loading="lazy"><canvas hidden></canvas><button type="button" class="nurjs zs-lupe" aria-label="{e(br["gross"])}"></button></div>
    <div class="zs-neben"><h3><span>{e(br["zimmer"].format(n=n))}</span>{e(z["name"])}</h3><p class="zs-was">{e(z["was"])}</p>
      <dl class="zs-angaben"><dt>{e(br["braucht"])}</dt><dd>{e(z["braucht"])}</dd><dt>{e(br["schwer"])}</dt><dd>{stern}{e(br["stufen"][z["stufe"] - 1])}</dd></dl>
      <div class="zs-tipps">{tipps}</div>
      <p class="zs-knoepfe nurjs"><button type="button" class="btn zs-druck">{e(br["druck"])}</button><button type="button" class="btn ghost zs-zeig" aria-pressed="false">{e(br["zeigen"])}</button><button type="button" class="zs-knapp zs-anders">{e(br["neu"])}</button></p><p class="zs-meld" role="status"></p></div>
  </article>"""
        aus.append(f"""<section class="zs-regal" id="raetsel"><div class="zs-weit"><h2>{e(br["h"])}</h2><p class="lead zs-geschichte">{e(br["p"])}</p><p class="zs-nimm">{e(br["nimm"]).replace("{code}", code)}</p>
  <nav class="zs-brett" aria-label="{e(br["h"])}">{haken}</nav>{zimmer}
</div></section>""")

        # Der ganze Escape-Room: Dauer, Schwierigkeit, Verstecke, Heft als PDF
        inhalt = ''.join(f'<li>{e(x).replace("{n}", "<b class=zs-anzahl>6</b>")}</li>' for x in ba['inhalt'])
        dauer = [(m, f'<b>{e(x)}</b> <small>{e(ba["blaetter"].format(n=k))}</small>') for (m, x), k in zip(ba['dauer_a'], (4, 5, 6, 8))]
        aus.append(f"""<section class="zs-hell zs-bau" id="bauen"><div class="zs-weit"><div class="zs-zwei"><div><h2 class="zs-h2">{e(ba["h"])}</h2><p class="lead">{e(ba["p"])}</p><h3>{e(ba["inhalt_h"])}</h3><ul class="zs-inhalt">{inhalt}</ul></div><img class="zs-heft" src="{B}{l}/heft.webp" alt="" width="1100" height="690" loading="lazy"></div>
  <form class="zs-form nurjs" novalidate autocomplete="off">
    <div class="zs-fragen"><fieldset><legend>{e(ba["dauer"])}</legend>{wahl("dauer", dauer, "60")}</fieldset>
      <fieldset><legend>{e(ba["art"])}</legend>{wahl("art", [(k, e(x)) for k, x in ba["art_a"]], "gemischt")}</fieldset>
      <fieldset><legend>{e(ba["ende"])}</legend>{wahl("ende", [(k, e(x).replace("{code}", code)) for k, x in ba["ende_a"]], "schloss", " zs-lang")}</fieldset>
      <div class="zs-artwahl"><fieldset><legend>{e(ba["papier"])}</legend>{wahl("papier", [(k, e(x)) for k, x in ba["papier_a"]], "letter" if l == "en" else "a4")}</fieldset><fieldset><legend>{e(ba["ton"])}</legend>{wahl("ton", [(k, e(x)) for k, x in ba["ton_a"]], "weiss")}</fieldset></div></div>
    <fieldset class="zs-orte"><legend>{e(ba["stationen"])}</legend><ol></ol><p class="zs-kiste">{e(ba["kiste"])}</p><p class="zs-reihe"><button type="button" class="zs-knapp zs-raeum">{e(ba["raeum"])}</button><button type="button" class="zs-knapp zs-neuheft">{e(ba["neu"])}</button></p></fieldset>
    <div class="zs-los"><button type="submit" class="btn big">{e(ba["knopf"])}</button><p class="zs-meld" role="status"></p><p class="zs-hilfe">{e(ba["hilfe"])} {e(ba["gleich"])}</p>
      <div class="zs-danach" hidden><p class="zs-knoepfe"><a class="btn" download>{e(ba["noch"])}</a><button type="button" class="btn zs-teilen" hidden>{e(ba["teilen"])}</button></p><p>{e(ba["nach"])} <a class="blink" href="{self.gruppe(l)}">{e(ba["nach_btn"])}</a></p></div></div>
  </form>
</div></section>""")

        # Das Handy als Schloss: eigene Botschaft in einen QR-Code packen
        aus.append(f"""<section class="zs-handy" id="handy"><div class="zs-weit zs-zwei"><div><h2 class="zs-h2">{e(ha["h"])}</h2><p class="lead">{e(ha["p"])}</p>
    <form class="zs-kasten nurjs" novalidate autocomplete="off"><label for="zs-text">{e(ha["text"])}</label><textarea id="zs-text" rows="3" maxlength="120" placeholder="{e(ha["text_probe"])}"></textarea><p class="zs-zaehler" aria-live="off"></p><p class="zs-womit">{e(ha["zahl"]).replace("{code}", code)}</p><p class="zs-knoepfe"><button type="submit" class="btn big">{e(ha["machen"])}</button></p><p class="zs-meld" role="status"></p></form>
    <div class="zs-qr nurjs" hidden><canvas role="img" aria-label="{e(ha["qr"])}" width="720" height="720"></canvas><p class="zs-knoepfe"><a class="btn zs-qrladen" download>{e(ha["laden"])}</a><button type="button" class="btn ghost zs-kopie">{e(ha["kopieren"])}</button><button type="button" class="btn ghost zs-qrteilen" hidden>{e(ha["teilen"])}</button><a class="zs-knapp zs-test" href="#" target="_blank" rel="noopener">{e(ha["test"])}</a></p></div></div>
  <div class="zs-geraet" role="img" aria-label="{e(ha["bild"])}"><div><div class="zs-bild"><div class="zs-szene"><img src="{B}bild/kiste_760.webp" alt="" width="760" height="1023" loading="lazy">{self.schloss_teile("1929")}</div></div><p aria-hidden="true">{e(ga["h"])}</p><span aria-hidden="true">{e(ga["ziehen"])}</span></div></div></div></section>""")

        schritte = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in t['sc'])
        nr = iter(range(1, 99))       # Zeichnungen in der Reihenfolge der Ideen
        ideen = ''.join(f'<section><h3>{e(h)}</h3><dl>' + ''.join(f'<div class="rv"><dt><img src="{B}bild/idee/{next(nr)}.webp" alt="" width="312" height="312" loading="lazy">{e(a)}</dt><dd>{e(p)}</dd><dd class="zs-ziffer">{e(z)}</dd></div>' for a, p, z in liste) + '</dl></section>' for h, liste in t['id'])
        kopf, *zeilen = t['ta']; tabelle = '<thead><tr><td></td>' + ''.join(f'<th scope="col">{e(x)}</th>' for x in kopf[1:]) + '</tr></thead><tbody>' + ''.join(f'<tr><th scope="row">{e(z[0])}</th>' + ''.join(f'<td data-k="{e(k)}">{e(x)}</td>' for k, x in zip(kopf[1:], z[1:])) + '</tr>' for z in zeilen) + '</tbody>'
        ziel = {'flucht': '../' + self.weg('flucht', l), 'tisch': self.gruppe(l)}
        if any(x['id'] == 'fest' for x in self.D): ziel['fest'] = '../' + self.weg('fest', l)
        bild = {'flucht': self.kachel('flucht', l), 'tisch': self.kachel('gruppe', l), 'fest': self.kachel('fest', l) if 'fest' in ziel else ''}
        weiter = ''.join(f'<li class="rv"><a href="{ziel[k]}" tabindex="-1" aria-hidden="true"><img src="{bild[k]}" alt="" width="1280" height="720" loading="lazy"></a><div><h3><a href="{ziel[k]}">{e(h)}</a></h3><p>{e(p)}</p></div></li>' for k, h, p in t['we'] if k in ziel)
        aus.append(f"""<section class="band paper zs-schritte zs-hell" id="schritte"><div class="inner"><h2 class="rv">{e(t["sc_h"])}</h2><ol>{schritte}</ol></div></section>
<section class="band zs-ideen" id="ideen"><div class="inner"><h2 class="rv">{e(t["id_h"])}</h2><p class="lead rv">{e(t["id_p"])}</p><div>{ideen}</div></div></section>
<section class="band paper zs-dauer zs-hell" id="dauer"><div class="inner"><h2 class="rv">{e(t["ta_h"])}</h2><p class="lead rv">{e(t["ta_p"])}</p><table class="rv">{tabelle}</table>
  <div class="zs-schule"><h2 class="rv">{e(t["le_h"])}</h2><div>{"".join(f'<p class="rv">{e(x)}</p>' for x in t["le"])}</div></div></div></section>
<section class="band zs-weiter"><div class="inner"><h2 class="rv">{e(t["we_h"])}</h2><ul class="zs-w{len(ziel)}">{weiter}</ul><p class="lead rv">{e(self.kurz("jagd", l, "auf_schloss"))} <a class="blink" href="../{self.weg("jagd", l)}">{e(self.kurz("jagd", l))}</a></p></div></section>""")

        # Ansicht für alle, die einen QR-Code gescannt haben: steht leer da und füllt sich aus dem Teil des Links hinter #k=
        aus.append(f"""<section class="zs-gast" id="kiste" hidden><div class="zs-gasttext"><p class="zs-gz"></p><h2>{e(ga["h"])}</h2><p class="zs-gp"></p></div>
  <div class="zs-bild"><div class="zs-szene"><img class="zs-zu" src="{B}bild/kiste_760.webp" srcset="{hoch("kiste")}" sizes="max(100vw, 50svh)" alt="" width="1144" height="1540" loading="lazy"><img class="zs-offen" data-src="{B}bild/offen_760.webp" data-srcset="{hoch("offen")}" sizes="max(100vw, 50svh)" alt="" width="1144" height="1540">{self.schloss_teile("0000")}<div class="zs-zettel" aria-hidden="true"><p></p></div><img class="zs-vorn" data-src="{B}bild/offen_760.webp" data-srcset="{hoch("offen")}" sizes="max(100vw, 50svh)" alt="" width="1144" height="1540"></div></div>
  <div class="zs-gastfuss"><p class="zs-gm" role="status"></p><p class="zs-knoepfe"><button type="button" class="btn big zs-zieh">{e(ga["ziehen"])}</button></p><div class="zs-danach" hidden><p class="zs-werbung">{e(ga["werbung"])} <a class="blink" href="{self.gruppe(l)}">{e(ga["zum_fall"])}</a></p><p><a class="blink zs-selbst" href="./">{e(ga["selbst"])}</a></p></div></div></section>""")
        daten = {'l': l, 'blatt': t['blatt'], 'sl': {k: sl[k] for k in ('gruppe', 'ring', 'hilfe', 'ton_an', 'ton_aus')}, 'br': {k: br[k] for k in ('zimmer', 'tipp', 'zeigen', 'verbergen', 'zu', 'fertig', 'laeuft', 'alt')}, 'zi': [{'name': z['name'], 'stufe': z['stufe'], 'tipp': z['tipp']} for z in t['zi']],
                 'ba': {k: ba[k] for k in ('erst', 'liegt', 'schluss', 'schluss_probe', 'orte', 'laeuft', 'fertig', 'fehler', 'datei', 'datei_blatt', 'dauer_a')}, 'ha': {k: ha[k] for k in ('kopiert', 'datei', 'lang', 'leer', 'text_probe')}, 'ga': {k: ga[k] for k in ('zimmer', 'h', 'h_auf', 'p', 'p0', 'p_auf', 'p_ende', 'p0_auf', 'falsch', 'auf', 'naechstes', 'fertig', 'kaputt', 'alt')}, 'dr': t['dr'], 'gruppe': f'https://truthfiles.app/g/?lang={l}',
                 'v': {k: STAND.get(f'schloss/{k}.js', 1) for k in ('zahlen', 'blaetter', 'qr', 'druck')}}
        return '\n'.join(aus) + f'\n<script type="application/json" id="schloss-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def plakat(self, t, l):
        """Fahndungsplakat zum Selbermachen (lp/plakat/): Foto wählen, Epoche wählen, Vergehen wählen, drucken oder an die Wand nageln. Dazu 48 harmlose Vergehen, Film und Wirklichkeit, acht Epochen, leere Vorlagen.
        plakat.js bedient die Seite, druck.js (Setzerei und Presse) lädt erst, wenn jemand etwas ändert. Ohne Skript bleiben die fertig gedruckten Beispiele stehen."""
        B = f'{R}lp/plakat/'; u, ta, ec, sti, le = (t[k] for k in ('ui', 'taten', 'echt', 'stile', 'leer')); b = self.b; T = b['T'][l]; S = t['st']; F = u['felder']; US = l == 'en'; hoch = 1294 if US else 1414
        ort = lambda n: f'../{b["slug"](l, n)}/'; blatt = lambda x, alt, b_=640, mehr=' loading="lazy"': f'<img src="{B}{l}/{x}.webp" alt="{e(alt)}" width="{b_}" height="{round(b_ * hoch / 1000)}"{mehr}>'
        kurzplakat = lambda s: u['plakat'].format(name=S[s]['name'], tat=S[s]['tat'], lohn=S[s].get('lohn', '')).replace('. .', '.').replace(', .', '.')
        jahr = lambda s: sti['l'][s][0]; ids = [k for k in F if k != 'foto']; haupt = ('name', 'alias', 'tat', 'lohn')
        def feld(k, art=''):
            w = S['west'].get(k, ''); da = '' if k in S['west'] or k in haupt else ' hidden'
            ein = f'<input id="fp-{k}" name="{k}" type="text" maxlength="60" value="{e(w)}">' if k in ('name', 'alias', 'lohn') else f'<textarea id="fp-{k}" name="{k}" rows="{2 if k == "tat" else 1}" maxlength="{170 if k == "tat" else 90}">{e(w)}</textarea>'
            return f'<p class="fp-feld{art}"{da}><label for="fp-{k}">{e(F[k])}</label>{ein}</p>'
        wahl = lambda name, paare, da: ''.join(f'<label class="fp-wahl"><input type="radio" name="{name}" value="{e(w)}"{" checked" if w == da else ""}><span>{e(x)}</span></label>' for w, x in paare)
        einheit = (u['zoll'], (612 - 52) / 72) if US else (u['cm'], (595.276 - 52) / 72 * 2.54); gross = lambda n: (lambda x: f'{x:.0f}')(einheit[1] * n); hoeh = lambda n: f'{einheit[1] * n * hoch / 1000:.0f}'
        teile = [('1', u['teile'][0])] + [(str(n), u['teile'][n - 1].format(b=gross(n), h=hoeh(n), e=einheit[0])) for n in (2, 3)]
        zeiten = ''.join(f'<label class="fp-zeit"><input type="radio" name="stil" value="{s}"{" checked" if s == "west" else ""}><img src="{B}{l}/{s}_klein.webp" alt="" width="200" height="{round(200 * hoch / 1000)}" loading="lazy"><span>{e(jahr(s))}</span></label>' for s in S)
        tiere = ''.join(f'<button type="button" data-leih="{k}" aria-label="{e(n)}" title="{e(n)}"><img src="{B}bild/{k}_klein.webp" alt="" width="120" height="120" loading="lazy"></button>' for k, n in u['tiere'].items())
        aus = [f"""<section class="fp-werk" id="werkstatt">
  <div class="fp-kopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p>
    <p class="fp-start nurjs"><button type="button" class="btn big" data-foto>{e(t["btn"])}</button><span>{e(u["foto_privat"])}</span></p>
    <noscript><p class="fp-ohne">{e(u["ohnejs"])}</p></noscript></div>
  <div class="fp-buehne" data-stil="west"><div class="fp-wand"><img src="{B}bild/wand_west_900.webp" srcset="{B}bild/wand_west_900.webp 900w, {B}bild/wand_west_1600.webp 1600w" sizes="{PLAKAT_WAND}" alt="" width="1600" height="900"></div>
    <div class="fp-platz"><div class="fp-blatt" style="--h:{hoch}"><img class="fp-druck" src="{B}{l}/west.webp" srcset="{B}{l}/west.webp 640w, {B}{l}/west_gross.webp 1000w" sizes="{PLAKAT_BREIT}" alt="{e(kurzplakat("west"))}" width="1000" height="{hoch}" fetchpriority="high"></div></div>
    <p class="fp-tipp nurjs">{e(u["tippe"])}</p>
    <div class="fp-ecke nurjs"><a class="fp-zumdruck" href="#drucken" aria-label="{e(u["zumdruck"])}" title="{e(u["zumdruck"])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M7 17H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-3M7 14h10v7H7z"/></svg></a><button type="button" class="fp-fertig" aria-label="{e(u["fertigk"])}" title="{e(u["fertigk"])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg></button></div></div>
  <form class="fp-zettel nurjs" action="#werkstatt" novalidate autocomplete="off">
    <input class="fp-datei" type="file" accept="image/*" hidden>
    <fieldset class="fp-teil fp-foto"><legend>{e(u["foto_h"])}</legend>
      <p class="fp-zeile"><button type="button" class="fp-knopf fp-mehrfoto" data-foto>{e(t["btn"])}</button><button type="button" class="fp-text fp-weg" hidden>{e(u["foto_weg"])}</button></p>
      <p class="fp-klein fp-maus">{e(u["foto_zieh"])}</p>
      <div class="fp-regler" hidden><p class="fp-klein">{e(u["foto_schieb"])}</p><p class="fp-feld"><label for="fp-nah">{e(u["foto_zoom"])}</label><input id="fp-nah" type="range" min="0" max="100" value="0"></p><p class="fp-feld"><label for="fp-hell">{e(u["foto_hell"])}</label><input id="fp-hell" type="range" min="-10" max="10" value="0"></p></div>
      <p class="fp-klein">{e(u["foto_leih"])}</p><div class="fp-tiere">{tiere}</div>
      <p class="fp-meld fp-fotomeld" role="status"></p></fieldset>
    <fieldset class="fp-teil"><legend>{e(u["zeit_h"])}</legend><div class="fp-zeiten">{zeiten}</div></fieldset>
    <fieldset class="fp-teil fp-tat"><legend>{e(u["tat_h"])}</legend>
      <p class="fp-zeile"><button type="button" class="fp-knopf fp-wurf"><i aria-hidden="true"></i>{e(u["wuerfel"])}</button><a class="fp-text" href="#vergehen">{e(u["aus_liste"])}</a></p>
      {"".join(feld(k) for k in haupt)}
      <details class="fp-mehr"><summary>{e(u["mehr"])}</summary>{"".join(feld(k) for k in ids if k not in haupt and k != "klein")}<p><button type="button" class="fp-text fp-leeren">{e(u["zurueck"])}</button></p></details></fieldset>
    <details class="fp-teil fp-extra"><summary>{e(u["extra_h"])}</summary>
      <p class="fp-feld"><label for="fp-alter">{e(u["alter"])}</label><input id="fp-alter" type="range" min="0" max="100" value="50"><span class="fp-enden"><span>{e(u["alter_a"])}</span><span>{e(u["alter_b"])}</span></span></p>
      <div class="fp-feld" role="radiogroup" aria-labelledby="fp-st"><span id="fp-st">{e(u["stempel"])}</span><div class="fp-reihe">{wahl("stempel", [("0", u["stempel_0"])] + [(str(i + 1), x) for i, x in enumerate(u["stempel_l"])], "0")}</div></div>
      <div class="fp-feld" role="radiogroup" aria-labelledby="fp-te"><span id="fp-te">{e(u["technik"])}</span><div class="fp-reihe">{wahl("technik", u["technik_l"], "")}</div></div>
      <p class="fp-feld"><label for="fp-geheim">{e(u["geheim"])}</label><input id="fp-geheim" type="text" maxlength="44" placeholder="{e(u["geheim_ph"])}"></p><p class="fp-klein">{e(u["geheim_p"])}</p><p class="fp-meld fp-geheimmeld" role="status"></p></details>
    <fieldset class="fp-teil fp-drucken" id="drucken"><legend>{e(u["druck_h"])}</legend>
      <div class="fp-feld" role="radiogroup" aria-labelledby="fp-pa"><span id="fp-pa">{e(u["papier"])}</span><div class="fp-reihe">{wahl("blatt", [("letter", u["letter"]), ("a4", "A4")], "letter" if US else "a4")}</div><div class="fp-reihe">{wahl("grund", u["papier_l"], "alt")}</div></div>
      <div class="fp-feld" role="radiogroup" aria-labelledby="fp-gr"><span id="fp-gr">{e(u["format"])}</span><div class="fp-reihe fp-groessen">{wahl("teile", teile, "1")}</div></div>
      <p class="fp-knoepfe"><button type="button" class="btn big fp-pdf">{e(u["pdf"])}</button><button type="button" class="fp-knopf fp-jpg">{e(u["bild"])}</button><button type="button" class="fp-knopf fp-teilen" hidden>{e(u["teilen"])}</button></p>
      <p class="fp-meld fp-druckmeld" role="status"></p>
      <p class="fp-nageln"><button type="button" class="fp-knopf fp-an">{e(u["nagel"])}</button><span class="fp-klein"></span></p>
      <p class="fp-danach" hidden><span>{e(u["danach"])}</span> <a href="{ort(LAND[l][0])}"></a></p></fieldset>
  </form>
</section>"""]

        gruppen = ''.join(f'<section class="fp-gruppe" id="v{i}" aria-labelledby="vh{i}"><h3 id="vh{i}">{e(h)}</h3><ul>' + ''.join(f'<li><button type="button" class="fp-tatk"><b>{e(a)}.</b> <i>{e(n)}</i> <span>{e(w)}</span></button></li>' for a, n, w in x) + '</ul></section>' for i, (h, x) in enumerate(ta['g'], 1))
        aus.append(f"""<section class="band paper fp-hell fp-vergehen" id="vergehen"><div class="inner"><h2 class="rv">{e(ta["h"])}</h2><p class="lead rv">{e(ta["p"])}</p><div class="fp-reiter nurjs" role="tablist"></div><div class="fp-gruppen">{gruppen}</div></div></section>""")

        zeit = ''.join(f'<li class="rv"><b>{e(j)}</b><p>{e(p)} <a href="{e(x)}" rel="noopener">{e(q)}</a></p></li>' for j, p, q, x in ec['l'])
        aus.append(f"""<section class="band fp-echt" id="echt"><div class="inner"><h2 class="rv">{e(ec["h"])}</h2><p class="lead rv">{e(ec["p"])}</p>
  <div class="fp-paar"><figure data-paar="west">{blatt("west", kurzplakat("west"))}<figcaption>{e(ec["a"])}</figcaption></figure><figure data-paar="echt">{blatt("echt_ohne", ec["b"])}<figcaption>{e(ec["b"])}</figcaption></figure></div>
  <ol class="fp-jahre">{zeit}</ol></div></section>""")

        fall = {'newyork': 6, 'bologna': 5, 'sachsen': 1, 'london': 2, 'paris': 4, 'chicago': 3}
        def karte(s):
            h, p, q = sti['l'][s]; quellen = ' '.join(f'<a{" class=" + chr(34) + "fp-kz" + chr(34) if len(n) < 16 else ""} href="{e(x)}" rel="noopener">{e(n)}</a>' for n, x in q)
            f = f'<a class="fp-fall" href="{ort(fall[s])}">{e(sti["fall"].format(t=b["txt"](l, fall[s])["case_h"]))}</a>' if s in fall else ''
            if s == 'newyork': f += f'<a class="fp-fall" href="../{self.weg("zeitung", l)}">{e(self.kurz("zeitung", l, "auf_plakat"))}</a>'
            return f'<li class="rv" id="stil-{s}">{blatt(s, kurzplakat(s))}<div><h3>{e(h)}</h3><p>{e(p)} {quellen}</p><p class="fp-wege"><button type="button" class="fp-nimm nurjs" data-stil="{s}">{e(sti["btn"])}</button>{f}</p></div></li>'
        aus.append(f"""<section class="band fp-stile" id="stile"><div class="inner"><h2 class="rv">{e(sti["h"])}</h2><p class="lead rv">{e(sti["p"])}</p><ul class="fp-waende">{"".join(karte(s) for s in S)}</ul></div></section>""")

        vorlagen = ''.join(f'<li><img src="{B}{l}/leer_{s}.webp" alt="{e(le["alt"].format(stil=jahr(s)))}" width="360" height="{round(360 * hoch / 1000)}" loading="lazy"><span>{e(jahr(s))}</span><p class="nurjs"><button type="button" data-leer="{s}" aria-label="{e(jahr(s))}, PDF">PDF</button> <button type="button" data-leer="{s}" data-art="jpg" aria-label="{e(jahr(s))}, JPG">JPG</button></p></li>' for s in S)
        ideen = ''.join(f'<li><h4>{e(h)}</h4><p>{e(p)}</p></li>' for h, p in le['ideen'])
        aus.append(f"""<section class="band paper fp-hell fp-vorlagen" id="vorlagen"><div class="inner"><h2 class="rv">{e(le["h"])}</h2><p class="lead rv">{e(le["p"])}</p>
  <div class="fp-reihe fp-leerblatt nurjs" role="radiogroup" aria-label="{e(u["papier"])}">{wahl("leerblatt", [("letter", u["letter"]), ("a4", "A4")], "letter" if US else "a4")}</div><p class="fp-meld fp-leermeld" role="status"></p>
  <ul class="fp-leer">{vorlagen}</ul><div class="fp-ideen"><h3>{e(le["ideen_h"])}</h3><ol>{ideen}</ol></div><p class="fp-klein">{e(u["tierfotos"])}</p></div></section>""")
        kern = lambda d: {k: v for k, v in d.items()}
        daten = {'l': l, 'v': STAND.get('plakat/druck.js', 1), 'ui': {**{k: v for k, v in u.items() if k not in ('ohnejs', 'tierfotos', 'felder')}, 'reihe': [k for k in ids if k != 'klein']}, 'L': t['l'], 'a': t['allg'], 'alias': t['alias'], 'wurf': t['wurf'], 'st': {s: kern(S[s]) for s in S}, 'jahr': {s: jahr(s) for s in S}, 'los': [t['btn'], u['foto_neu']], 'faelle': {s: [ort(n), b['txt'](l, n)['case_h']] for s, n in list(fall.items()) + [('west', LAND[l][0]), ('echt', LAND[l][0])]}}
        return '\n'.join(aus) + f'\n<script type="application/json" id="plakat-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def rebus(self, t, l):
        """Bilderrätsel eines Hoteldiebs (lp/rebus/): elf Karten im leeren Schmuckkasten, eine zwölfte mit der Frage nach der Handschrift, alle Karten mit Lösung, Regeln, eine Werkstatt für eigene Karten.
        rebus.js zeichnet die Karten (karte.js) und prüft im Browser; ohne Skript stehen alle Karten als Bilder mit Lösung da. Wer die Karten schrieb, steht nur verschlüsselt in den Daten."""
        B = f'{R}lp/rebus/'; st, fi, al, dr, rg, ma, ga, ge, zu, K = (t[k] for k in ('st', 'fi', 'al', 'dr', 're', 'ma', 'ga', 'ge', 'zu', 'karten')); T = self.b['T'][l]
        karte = lambda x, alt, mehr=' loading="lazy"': f'<img src="{B}{l}/{x}.webp" alt="{e(alt)}" width="960" height="600"{mehr}>'; name = zu['datei']
        satz = lambda x, n: ', '.join(f'{B}bild/{x}_{w}.webp {w}w' for w in n); feld = lambda id, h, probe, mx, k='': f'<label class="rb-feld{k}"><span>{e(h)}</span><input id="{id}" type="text" maxlength="{mx}" placeholder="{e(probe)}" autocomplete="off" autocorrect="off" spellcheck="false"></label>'
        aus = [f"""<section class="rb-buehne" id="karten">
  <div class="rb-szene"><div class="rb-rahmen"><picture><source media="{REBUS_QUER}" srcset="{satz("tisch", (1280, 1600, 1984))}" sizes="max(100vw, 178svh)"><img src="{B}bild/kasten_1144.webp" srcset="{satz("kasten", (760, 1144))}" sizes="100vw" alt="{e(t["alt"])}" width="1144" height="915" fetchpriority="high"></picture>
    <div class="rb-ablage"><div class="rb-karte">{karte(f"{name}-1", K[0]["alt"], "")}</div></div></div></div>
  <div class="rb-pult"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p>
    <div class="rb-spiel nurjs"><p class="rb-wo"><b>{e(st["karte"].format(n=1))}</b> <span>{e(st["fehlt"].format(z=K[0]["z"], was=K[0]["was"]))}</span></p>
      <form class="rb-wort" novalidate><label class="nurhoer" for="rb-ein">{e(st["feld"])}</label><div class="rb-felder" aria-hidden="true"></div><input id="rb-ein" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done"></form>
      <p class="rb-meld" role="status"></p>
      <div class="rb-post"><div class="rb-text rb-hand" aria-live="polite"><p>{e(st["brief"])}</p></div><p class="rb-fuss"><button type="button" class="rb-siegel">{e(st["siegel"])}</button><span class="rb-hand">{e(st["brief_von"])}</span></p></div>
      <div class="rb-fertig" hidden><p class="rb-was"></p><p class="rb-gag"></p><p class="rb-knoepfe"><button type="button" class="btn big rb-weiter">{e(st["weiter"])}</button><button type="button" class="btn ghost rb-schick">{e(st["schicken"])}</button></p></div></div>
    <noscript><p class="rb-ohne">{e(zu["ohne"])}</p></noscript></div>
  <nav class="rb-reihe nurjs" aria-label="{e(st["reihe"])}"></nav>
  <p class="rb-wege"><a href="#loesungen">{e(al["h"])}</a> <a href="#drucken">{e(dr["h"])}</a> <a href="#eigene">{e(ma["h"])}</a></p>
</section>"""]

        aus.append(f"""<section class="rb-zwoelf" id="zwoelf"><div class="inner"><div class="rb-zlinks"><h2>{e(fi["h"])}</h2><p class="lead rb-fp">{e(fi["p_zu"])}</p>
  <p class="rb-frage nurjs"></p><p class="rb-fehlen nurjs"><span></span> <a class="blink" href="#karten">{e(fi["hin"])}</a></p>
  <form class="rb-papier nurjs" action="#zwoelf"><label for="rb-pa">{e(fi["pap"])}</label><span><input id="rb-pa" name="frage" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="40"><button class="btn">{e(fi["pap_btn"])}</button></span><p class="rb-fmeld" role="status"></p></form></div>
  <div class="rb-etui"><img class="rb-ezu" src="{B}bild/zu_1100.webp" srcset="{B}bild/zu_720.webp 720w, {B}bild/zu_1100.webp 1100w" sizes="(max-width:859px) 100vw, 540px" alt="" width="1100" height="880" loading="lazy"></div>
  <div class="rb-auf" hidden></div></div><div class="rb-ende" hidden></div></section>""")

        liste = ''.join(f'<li id="karte{i}"><b class="rb-zahl" aria-hidden="true">{i}</b>{karte(f"{name}-{i}", k["alt"])}<details><summary>{e(al["loesung"])}<span class="nurhoer">, {e(st["karte"].format(n=i))}</span></summary><p><b>{e(k["l"])}</b> {e(k["w"])}</p></details></li>' for i, k in enumerate(K, 1))
        aus.append(f"""<section class="band paper rb-alle rb-hell" id="loesungen"><div class="inner"><h2 class="rv">{e(al["h"])}</h2><p class="lead rv">{e(al["p"])}</p><ol class="rb-liste">{liste}<li class="rb-letzte"><a href="#zwoelf"><b aria-hidden="true">12</b><span>{e(st["schluss"])}</span></a></li></ol>
  <div class="rb-druck" id="drucken"><div><h2 class="rv">{e(dr["h"])}</h2><p class="lead rv">{e(dr["p"])}</p><p class="tknopf"><a class="btn big" href="{B}{l}/{dr["datei"]}" download>{e(dr["btn"])}</a></p><p class="rb-klein">{e(dr["info"])}</p><p class="rb-klein">{e(dr["regel"])}</p></div>
    <a class="rb-blaetter" href="{B}{l}/{dr["datei"]}" tabindex="-1" aria-hidden="true"><img src="{B}{l}/blaetter.webp" alt="{e(zu["blatt_alt"])}" width="1000" height="820" loading="lazy"></a></div></div></section>""")

        regeln = ''.join(f'<details class="rb-regel"><summary><span class="rb-bild" data-r="{i}">{karte(f"regel-{i + 1}", k["alt"])}</span><h3>{e(k["h"])}</h3><p>{e(k["p"])}</p></summary><p class="rb-l">{e(k["l"])}</p></details>' for i, k in enumerate(rg['karten']))
        aus.append(f"""<section class="band rb-regeln" id="regeln"><div class="inner"><h2 class="rv">{e(rg["h"])}</h2><p class="lead rv">{e(rg["p"])}</p><div class="rb-gitter">{regeln}</div></div></section>""")

        bilder = ''.join(f'<button type="button" data-b="{k}"><img src="{B}bild/karte/{k}.webp" alt="" width="400" height="400" loading="lazy"><span>{e(n)}</span></button>' for k, n in ma['namen'].items())
        aus.append(f"""<section class="rb-werkstatt" id="eigene"><div class="inner"><h2>{e(ma["h"])}</h2><p class="lead">{e(ma["p"])}</p>
  <form class="rb-macher nurjs" novalidate autocomplete="off"><div class="rb-links"><div class="rb-worte">{feld("rb-w1", ma["wort"], ma["wort_probe"], 14)}{feld("rb-w2", ma["zwei"], zu["zwei_probe"], 14)}</div>
      <fieldset><legend>{e(ma["art"])}</legend><div class="rb-muster"></div></fieldset>
      <fieldset class="rb-aus"><legend>{e(ma["bilder"])}</legend><div class="rb-bilder">{bilder}</div><ol class="rb-teile"></ol><p><button type="button" class="rb-knapp rb-dazu">{e(ma["dazu"])}</button></p></fieldset></div>
    <div class="rb-rechts"><div class="rb-probe" role="img" aria-label="{e(zu["vorschau"])}"></div>{feld("rb-l", ma["loesung"], ma["loesung_probe"], 40)}{feld("rb-g", ma["gruss"], ma["gruss_probe"], 90)}
      <p class="rb-meld2" role="status"></p><p class="rb-knoepfe"><button type="button" class="btn big rb-teilen">{e(ma["teilen"])}</button><button type="button" class="btn rb-link">{e(ma["link"])}</button><button type="button" class="btn ghost rb-png">{e(ma["bild"])}</button></p><p><a class="rb-knapp rb-ansehen" href="#eigene">{e(ma["ansehen"])}</a></p></div></form>
  <noscript><p class="rb-ohne">{e(zu["ohne"])}</p></noscript></div></section>""")

        frueher = ''.join(f'<article class="rv"><h3>{e(h)}</h3><p>{e(p)}</p><p class="rb-klein"><a href="{e(u)}" rel="noopener">{e(q)}</a></p></article>' for h, p, q, u in ge['abs'])
        n0 = LAND[l][0]; b = self.b; ziele = [('../' + self.weg(x, l), self.kachel(x, l), self.kurz(x, l)) for x in ('schwer', 'suchbild', 'brief')] + [(f'../{b["slug"](l, n0)}/', f'{R}{b["COVER"][n0]}.webp', b['txt'](l, n0)['case_h'])]
        weiter = ''.join(f'<li class="rv"><a href="{u}"><img src="{x}" alt="" width="1280" height="720" loading="lazy"><b>{e(n)}</b></a></li>' for u, x, n in ziele)
        aus.append(f"""<section class="band paper rb-frueher rb-hell" id="geschichte"><div class="inner"><h2 class="rv">{e(ge["h"])}</h2><div>{frueher}</div></div></section>
<section class="band rb-weiterlesen"><div class="inner"><h2 class="rv">{e(t["we_h"])}</h2><ul>{weiter}</ul></div></section>""")
        geheim = base64.b64encode(json.dumps({**{k: v for k, v in fi.items() if k not in ('h', 'p_zu', 'hin', 'pap', 'pap_btn', 'pap_nein')}, 'los': [self.los(l, n0), T['fragen_knopf']], 'andere': f'../../{fi["ps_l"]}/{next(d for d in self.D if d["id"] == "rebus")[fi["ps_l"]]["slug"]}/'}, ensure_ascii=False).encode()).decode()
        daten = {'l': l, 'frage': t['frage'], 'k': K, 'r': [k['k'] for k in rg['karten']], 'st': st, 'nr': t['pdf']['karte'], 'fi': {k: fi[k] for k in ('p_zu', 'fehlen', 'fehlt1', 'pap_nein')}, 'zwoelf': geheim, 'ga': ga, 'ma': ma, 'muster': zu['muster'], 'v': STAND.get('rebus/karte.js', 1)}
        return '\n'.join(aus) + f'\n<script type="application/json" id="rebus-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def folien(self, t, l):
        """Präsentationsabend und PowerPoint-Karaoke (lp/folien/): Name eintippen, Tat aussuchen, fertige Folien vorführen, ändern, als .pptx laden oder verschicken. Dazu 96 Themen, Karaoke mit verdecktem Thema und Lunte, Anleitung für den Abend.
        folien.js bedient die Seite und malt die Folien (deck.js), schau.js führt sie vor, pptx.js schreibt die Datei, beide laden erst bei Bedarf. Die Texte der Folien stehen in lp/folien/<l>/texte.js."""
        B = f'{R}lp/folien/'; u, w, th, ka, ab, al = (t[k] for k in ('ui', 'werk', 'themen', 'kara', 'abend', 'alt')); b = self.b; ort = lambda n: f'../{b["slug"](l, n)}/'; folge = t['folge']
        S = {k: v for k, v in (('zu', 'M15 5l-7 7 7 7'), ('auf', 'M9 5l7 7-7 7'), ('wurf', 'M5 5h14v14H5zM8.6 8.6h.01M15.4 8.6h.01M12 12h.01M8.6 15.4h.01M15.4 15.4h.01'))}
        zeichen = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{S[k]}"/></svg>'
        def satz(vorlage, felder, dazu=''):   # Satzzeichen bleiben am Feld davor kleben, der Würfel steht ganz am Ende
            aus = []
            for x in re.split(r'(\{\w+\})', vorlage):
                if x.startswith('{'): aus.append(felder[x[1:-1]]); continue
                z = re.match(r'\s*([.,:!?]*)(.*)', x, re.S)
                if z[1]: aus[-1] = f'<span class="fo-glied">{aus[-1]}<span>{z[1]}</span></span>'
                if z[2].strip(): aus.append(f'<span>{e(z[2].strip())}</span>')
            if dazu and '<span class="fo-glied">' in aus[-1]: aus[-1] = aus[-1][:-7] + dazu + '</span>'
            elif dazu: aus[-1] = f'<span class="fo-glied{" fo-weit" if "fo-lang" in aus[-1] else ""}">{aus[-1]}{dazu}</span>'
            return ''.join(aus)
        ganz = lambda x: re.sub(r'\w+-\w+:?', lambda m: f'<span class="fo-ganz">{m[0]}</span>', e(x))   # „PowerPoint-Karaoke“ in Überschriften nie am Bindestrich trennen
        ein = lambda z, name, ph, hoechst=24, mehr='': f'<input type="text" data-z="{z}" aria-label="{e(name)}" placeholder="{e(ph)}" maxlength="{hoechst}" autocomplete="off" spellcheck="false"{mehr}>'
        wahl = lambda z, name, paare: f'<span class="fo-wahl"><select data-z="{z}" aria-label="{e(name)}">' + ''.join(f'<option value="{e(str(v))}">{e(x)}</option>' for v, x in paare) + '</select></span>'
        wurf = lambda art, name: f'<button type="button" class="fo-wurf" data-wurf="{art}" aria-label="{e(name)}" title="{e(name)}">{zeichen("wurf")}</button>'
        bsp = t['beispiel']; taten = [(i, x) for i, x in t['taten']]; sample = t['gruppen'][1][2][0]
        saetze = {
            'fall': satz(u['satz'], {'name': ein('N', u['name'], bsp['N']), 'tat': wahl('fall', u['tat'], taten)}, wurf('fall', u['wurf'])) + f'<p class="fo-eigen" hidden>{ein("T", u["eigen"], u["eigen_ph"], 60)}</p>',
            'thema': satz(u['satz_t'], {'p': ein('P', u['p'], bsp['S']), 'thema': ein('V', u['themaname'], sample, 90, ' class="fo-lang"')}, wurf('thema', u['wuerfel'])),
            'kara': satz(u['satz_k'], {'leute': ein('leute', u['leute'], u['leute_ph'], 160, ' class="fo-lang"'), 'pool': wahl('pool', u['pool'], enumerate(u['pool_l'])), 'takt': wahl('takt', u['takt'], [(n, u['sek'].format(n=n)) for n in (15, 20, 30)])})}
        reiter = ''.join(f'<button type="button" role="tab" id="fo-r-{a}" aria-controls="fo-s-{a}" aria-selected="{"true" if a == folge[0] else "false"}" data-art="{a}">{e(u["arten"][a])}</button>' for a in folge)
        bild = lambda n, x: f'{B}bild/{n}{x}.webp'
        aus = [f"""<section class="fo-kopf" id="start" data-art="{folge[0]}">
  <h1>{ganz(t["h1"]) if l == "en" else re.sub(r"(:(?:</span>)?) (.+)$", r'\1 <span class="fo-zwei">\2</span>', ganz(t["h1"]))}</h1>
  <div class="fo-wand"><div class="fo-raum"><picture><source media="{FOLIEN_HOCH}" srcset="{bild("abend_hoch", "_760")} 760w, {bild("abend_hoch", "")} 1080w" sizes="{FOLIEN_HOCH_B}"><img src="{bild("abend_breit", "_1280")}" srcset="{bild("abend_breit", "_1280")} 1280w, {bild("abend_breit", "")} 1920w, {bild("abend_breit", "_2560")} 2560w" sizes="100vw" alt="" width="1920" height="1080" fetchpriority="high"></picture></div>
    <div class="fo-licht"><img class="fo-start" src="{B}{l}/start.webp" alt="{e(t["start_alt"])}" width="1280" height="720"></div>
    <p class="fo-blaettern nurjs"><button type="button" data-hin="-1" aria-label="{e(u["zurueck"])}">{zeichen("zu")}</button><span></span><button type="button" data-hin="1" aria-label="{e(u["vor"])}">{zeichen("auf")}</button></p></div>
  <p class="lead">{e(t["lead"])}</p>
    <form class="fo-form nurjs" action="#start" novalidate autocomplete="off">
      <div class="fo-arten" role="tablist" aria-label="{e(u["arten_l"])}">{reiter}</div>
      {"".join(f'<div class="fo-satz" role="tabpanel" id="fo-s-{a}" aria-labelledby="fo-r-{a}"{"" if a == folge[0] else " hidden"}>{saetze[a]}</div>' for a in folge)}
      <p class="fo-knoepfe"><button type="submit" class="btn big fo-los">{e(u["los"])}</button><button type="button" class="fo-knopf" data-datei>{e(u["datei"])}</button></p>
      <p class="fo-meld" role="status"></p>
      <p class="fo-weiter"><a href="#werkstatt">{e(u["mehr"])}</a><span hidden>{e(u["mehr_k"])}</span></p>
    </form>
    <noscript><p class="fo-ohne">{e(u["ohnejs"])}</p></noscript>
</section>"""]

        zeile = lambda z, name, ph, hoechst, art: f'<p class="fo-feld" data-nur="{art}"><label for="fo-w-{z}">{e(name)}</label><input id="fo-w-{z}" type="text" data-z="{z}" placeholder="{e(ph)}" maxlength="{hoechst}" autocomplete="off" spellcheck="false"></p>'
        aus.append(f"""<section class="band fo-werk nurjs" id="werkstatt"><div class="inner"><h2 class="rv">{e(w["h"])}</h2><p class="lead rv">{e(w["p"])}</p>
  <div class="fo-bank"><div class="fo-schirm"><div class="fo-gross" aria-live="off"></div><p class="fo-notiz"><b>{e(u["notiz"])}</b><span></span></p><div class="fo-dias" role="group" aria-label="{e(u["dias"])}"></div></div>
    <div class="fo-pult"><fieldset class="fo-teil"><legend>{e(u["texte"])}</legend><div class="fo-felder"></div><p><button type="button" class="fo-text fo-original" hidden>{e(u["original"])}</button></p></fieldset>
      <fieldset class="fo-teil fo-wer"><legend>{e(u["wer"])}</legend>{zeile("N", u["name"], bsp["N"], 24, "fall")}{zeile("V", u["themaname"], sample, 90, "thema")}{zeile("P", u["p"], bsp["S"], 24, "fall thema")}<div class="fo-paar">{zeile("A", u["a"], bsp["A"], 24, "fall")}{zeile("B", u["b"], bsp["B"], 24, "fall")}</div>
        <div class="fo-bildnis" data-nur="fall"><canvas width="264" height="304" hidden tabindex="0" role="img" aria-label="{e(u["foto_l"])}"></canvas><div><p><button type="button" class="fo-knopf" data-foto>{e(u["foto"])}</button> <button type="button" class="fo-text fo-fotoweg" hidden>{e(u["foto_weg"])}</button></p><p class="fo-nah" hidden><label for="fo-nah">{e(u["foto_nah"])}</label><input id="fo-nah" type="range" min="0" max="100" value="0"></p><p class="fo-klein">{e(u["foto_p"])}</p><p class="fo-meld" role="status"></p></div><input type="file" accept="image/*" hidden></div></fieldset></div></div>
  <div class="fo-ausgabe"><button type="button" class="btn big fo-los">{e(u["los"])}</button><button type="button" class="fo-knopf" data-datei>{e(u["datei"])}</button><button type="button" class="fo-knopf fo-senden">{e(u["link_t"])}</button><button type="button" class="fo-knopf fo-spicken">{e(u["spick"])}</button><button type="button" class="fo-text fo-leeren">{e(u["neu"])}</button></div><p class="fo-meld fo-ausmeld" role="status"></p>
</div></section>""")

        gruppen = ''.join(f'<section class="fo-gruppe" id="g-{i}" aria-labelledby="gh-{i}"><h3 id="gh-{i}">{e(h)}</h3><ol>' + ''.join(f'<li><button type="button" data-g="{n}" data-t="{m}"><span>{e(x)}</span></button></li>' for m, x in enumerate(liste)) + '</ol></section>' for n, (i, h, liste) in enumerate(t['gruppen']))
        aus.append(f"""<section class="band paper fo-themen" id="themen"><div class="inner"><h2 class="rv">{ganz(th["h"])}</h2><p class="lead rv">{e(th["p"])}</p>
  <div class="fo-ziehung nurjs"><button type="button" class="btn big" data-zieh>{e(u["wuerfel"])}</button><p class="fo-gezogen" role="status" hidden><span>{e(u["heute"])}</span><b></b><button type="button" class="fo-knopf" data-nimm>{e(u["thema"])}</button></p></div>
  <div class="fo-gruppen" data-alle="{e(u["alle12"])}">{gruppen}</div></div></section>""")

        regeln = ''.join(f'<li><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in ka['regeln'])
        aus.append(f"""<section class="band fo-kara" id="karaoke"><div class="inner"><div class="fo-halb"><div><h2 class="rv">{ganz(ka["h"])}</h2><p class="lead rv">{e(ka["p"])}</p><p class="nurjs"><button type="button" class="btn big fo-zukara">{e(ka["btn"])}</button></p></div>
  <div class="fo-vormachen nurjs" aria-hidden="true"><div class="fo-gross"></div><canvas class="fo-zuend" height="104"></canvas></div></div><ol class="fo-regeln">{regeln}</ol></div></section>""")

        schritte = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in ab['l'])
        aus.append(f"""<section class="band paper fo-abend" id="abend"><div class="inner"><h2 class="rv">{ganz(ab["h"])}</h2><ol class="runde">{schritte}</ol>
  <p class="lead fo-auch rv">{e(ab["auch"])} <a class="wueb" href="../{self.weg("fest", l)}">{e(self.kurz("fest", l))}</a> <a class="wueb" href="../{self.weg("tafel", l)}">{e(self.kurz("tafel", l))}</a> <a class="wueb" href="../{self.weg("plakat", l)}">{e(self.kurz("plakat", l))}</a></p></div></section>""")

        glas = ''.join(f'<img src="{B}bild/st_{x}_klein.webp" alt="" width="240" height="240" loading="lazy">' for x in FOLIEN_GLAS)
        jahre = ''.join(f'<li class="rv"><b>{e(j)}</b><p>{e(p)} <a href="{e(x)}" rel="noopener">{e(q)}</a></p></li>' for j, p, q, x in al['l'])
        aus.append(f"""<section class="band fo-alt" id="geschichte"><div class="inner"><h2 class="rv">{e(al["h"])}</h2><p class="lead rv">{e(al["p"])}</p>
  <div class="fo-zwei"><ol class="zeit">{jahre}</ol><figure class="fo-laterne nurjs"><div class="fo-rund"></div><div class="fo-glas"><div class="fo-zug">{glas}</div></div><input type="range" min="0" max="{len(FOLIEN_GLAS) - 1}" step="any" value="0" aria-label="{e(al["zug"])}"><figcaption>{e(al["zug_p"])}</figcaption></figure></div>
  <p class="fo-klein">{e(t["klein"])}</p></div></section>""")
        if folge[0] == 'kara': aus[1:4] = [aus[3], aus[2], aus[1]]   # wo nach Karaoke gesucht wird, stehen Regeln und Themen vor der Werkstatt
        n = LAND[l][0]
        daten = {'l': l, 'v': [STAND.get('folien/schau.js', 1), STAND.get('folien/pptx.js', 1)], 'ui': {k: v for k, v in u.items() if k not in ('ohnejs', 'satz', 'satz_t', 'satz_k', 'mehr', 'mehr_k', 'pool_l', 'eigen', 'name', 'tat', 'a', 'b', 'takt', 'pool', 'leute')}, 'bsp': bsp, 'leute': u['leute_ph'], 'folge': folge, 'fall': [ort(n), b['txt'](l, n)['case_h'], self.los(l, n)]}
        return '\n'.join(aus) + f'\n<script type="application/json" id="folien-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>\n<script src="{B}{l}/texte.js?v={STAND.get("folien/texte.js", 1)}"></script>'

    def jagd(self, t, l):
        """Rätsel für Schnitzeljagd und Schatzsuche (lp/jagd/): ein dunkles Haus mit Taschenlampe als kleiner Fall, darunter der Baukasten für eigene Karten (PDF oder Link), alle 80 Rätsel zum Lesen, Anleitung und Geschichte.
        jagd.js bedient Haus und Taschenlampe, werk.js Baukasten, Karten und die Suche per Link, druck.js schreibt das PDF. Die Verstecke liest werk.js aus der Liste der 80 Rätsel auf der Seite, die übrigen Texte stehen in lp/jagd/<l>/texte.js."""
        B = f'{R}lp/jagd/'; u, na, we, li, tu, al, en = (t[k] for k in ('ui', 'nacht', 'werk', 'liste', 'tun', 'alt', 'ende'))
        satz = lambda n, breiten: ', '.join(f'{B}bild/{n}_{b}.webp {b}w' for b in breiten)
        schwarz = lambda x: re.sub(r'\*([^*]+)\*', r'<i>\1</i>', e(x))   # diese Wörter schwärzt die Stufe „Mit Tücken“
        pfeil = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'
        aus = [f"""<section class="jg-nacht" id="start" data-lage="start">
  <div class="jg-haus"><div class="jg-bild"><picture><source media="{JAGD_HOCH}" srcset="{satz("nacht_hoch", (820, 1296))}" sizes="100vw"><img src="{B}bild/nacht_breit_1280.webp" srcset="{satz("nacht_breit", (1280, 1920, 2688))}" sizes="87vw" alt="{e(na["alt"])}" width="1600" height="900" fetchpriority="high"></picture></div></div>
  <div class="jg-kopf"><h1>{re.sub(r"^(.+?:) (.+)$", lambda m: f"{m[1]} <span>{m[2]}</span>", e(t["h1"]))}</h1><p class="lead">{e(t["lead"])}</p>
    <p class="jg-los"><button type="button" class="btn big jg-an nurjs">{e(t["btn"])}</button></p>
    <p class="jg-direkt"><a class="nurjs" href="#werkstatt">{e(t["direkt"][0])}</a> <a href="#alle">{e(t["direkt"][1])}</a></p>
    <noscript><p class="jg-ohne">{e(na["ohne"])}</p></noscript></div>
</section>"""]

        tag = lambda art, wert, inhalt, an: f'<label class="jg-{art}"><input type="radio" name="{art}" value="{wert}"{" checked" if an else ""}><span>{inhalt}</span></label>'
        anlass = ''.join(tag('anlass', i, e(n), i == 'geburtstag') for i, n in t['anlass'])
        stufen = ''.join(tag('stufe', i, f'<b>{e(n)}</b><small>{e(p)}</small>', i == 'aussage') for i, n, p, _ in t['stufen'])
        ding = lambda o: f'<button type="button" class="jg-ding" data-id="{o[0]}" aria-pressed="false"><img src="{B}o/{o[0]}_k.webp" alt="" width="240" height="180" loading="lazy"><span>{e(o[1])}</span><i aria-hidden="true"></i></button>'
        raeume = ''.join(f'<section aria-labelledby="jg-r-{i}"><h3 id="jg-r-{i}">{e(n)}</h3><div class="jg-reihe">{"".join(ding(o) for o in t["orte"][a:b])}</div></section>' for i, n, a, b in t['raeume'])
        feld = lambda n, name, ph, hoechst, art='text': f'<p class="jg-feld"><label for="jg-{n}">{e(name)}</label>' + (f'<textarea id="jg-{n}" name="{n}" rows="5" maxlength="{hoechst}" placeholder="{e(ph)}"></textarea>' if art == 'lang' else f'<input id="jg-{n}" name="{n}" type="text" maxlength="{hoechst}" placeholder="{e(ph)}" spellcheck="false">') + '</p>'
        aus.append(f"""<section class="band jg-werk nurjs" id="werkstatt"><div class="inner"><h2 class="rv">{e(we["h"])}</h2><p class="lead rv">{e(we["p"])}</p>
  <div class="jg-bank"><form class="jg-fragen" action="#werkstatt" novalidate autocomplete="off">
    <fieldset class="jg-frage"><legend>{e(u["anlass"])}</legend><div class="jg-tags">{anlass}</div></fieldset>
    <fieldset class="jg-frage"><legend>{e(u["stufe"])}</legend><div class="jg-stufen">{stufen}</div></fieldset>
    <fieldset class="jg-frage jg-wer"><legend>{re.sub(r"[A-Za-z]+-vous", r'<span class="jg-fest">\g<0></span>', e(u["zeugen"]))}</legend><p class="jg-dazu">{e(u["zeugen_p"])}</p>
      <div class="jg-leiste"><b class="jg-zahl" role="status"></b><button type="button" class="jg-knopf" data-tat="losen">{e(u["losen"])}</button><button type="button" class="jg-knopf" data-tat="mischen">{e(u["mischen"])}</button><button type="button" class="jg-knopf" data-tat="zweite">{e(u["zweite"])}</button><button type="button" class="jg-text" data-tat="leeren">{e(u["leeren"])}</button></div><p class="jg-meld jg-neu" role="status"></p>
      <div class="jg-raeume">{raeume}</div>
      <details class="jg-eigen"><summary>{e(u["eigen"])}</summary><div><p class="jg-feld"><label for="jg-en">{e(u["eigen_n"])}</label><input id="jg-en" type="text" maxlength="28" placeholder="{e(u["eigen_n_ph"])}"></p><p class="jg-feld"><label for="jg-et">{e(u["eigen_t"])}</label><textarea id="jg-et" rows="3" maxlength="260" placeholder="{e(u["eigen_t_ph"])}"></textarea></p><p><button type="button" class="jg-knopf" data-tat="eigen">{e(u["eigen_ok"])}</button> <span class="jg-meld" role="status"></span></p></div></details></fieldset>
    <fieldset class="jg-frage"><legend>{e(u["texte"])}</legend><div class="jg-paar">{feld("name", u["name"], u["name_ph"], 30)}{feld("von", u["von"], u["von_ph"], 30)}</div>
      {feld("brief", u["brief"], "", 420, "lang")}<p class="jg-dazu">{e(u["brief_p"])} <button type="button" class="jg-text" data-tat="brief" hidden>{e(u["brief_zur"])}</button></p>
      {feld("schatz", u["schatz"], "", 120)}{feld("wort", u["wort"], u["wort_ph"], 15)}<p class="jg-dazu">{e(u["wort_p"])}</p></fieldset></form>
   <aside class="jg-tisch" aria-labelledby="jg-vor"><div class="jg-vorn"><h3 id="jg-vor">{e(u["vorschau"])}</h3>
    <div class="jg-schau"><button type="button" class="jg-pfeil" data-hin="-1" aria-label="{e(u["zurueck"])}">{pfeil("M15 5l-7 7 7 7")}</button><div class="jg-karte"><canvas width="98" height="134" aria-hidden="true"></canvas><p class="nurhoer" aria-live="polite"></p></div><button type="button" class="jg-pfeil" data-hin="1" aria-label="{e(u["vor"])}">{pfeil("M9 5l7 7-7 7")}</button></div><p class="jg-nr"></p>
    <div class="jg-ausgabe"><button type="button" class="btn big" data-tat="drucken">{e(u["drucken"])}</button><button type="button" class="jg-knopf" data-tat="link">{e(u["link"])}</button><fieldset class="jg-papier"><legend>{e(u["papier"])}</legend><label><input type="radio" name="papier" value="a4" checked><span>{e(u["a4"])}</span></label><label><input type="radio" name="papier" value="letter"><span>{e(u["letter"])}</span></label></fieldset></div><p class="jg-meld" role="status"></p></div>
    <div class="jg-hinten"><h3 class="jg-routeh">{e(u["route"])}</h3><ol class="jg-route"></ol><p><button type="button" class="jg-text" data-tat="neu">{e(u["von_vorn"])}</button></p><div class="jg-amende"><button type="button" class="btn big" data-tat="drucken">{e(u["drucken"])}</button><p class="jg-meld" role="status"></p></div></div></aside></div>
</div></section>""")

        def zeuge(o):
            i, name, auch, reim, aussage, wo, hilfe = o
            return f'<article id="o-{i}" data-auch="{e(auch)}" data-hilfe="{e(hilfe)}"><img src="{B}o/{i}.webp" alt="" width="480" height="360" loading="lazy"><h4>{e(name)}</h4><p class="jg-reim">{" ".join(f"<span>{e(z)}</span>" for z in reim.split(chr(10)))}</p><p class="jg-aussage">{schwarz(aussage)}</p><p class="jg-wo"><b>{e(li["wo"])}</b> <span>{e(wo)}</span></p><p class="nurjs"><button type="button" class="jg-knopf" data-dazu="{i}">{e(u["dazu"])}</button></p></article>'
        liste = ''.join(f'<details{" open" if n == 0 else ""}><summary><h3>{e(name)}</h3><span>{2 * (b - a)}</span></summary><div class="jg-zeugen">{"".join(zeuge(o) for o in t["orte"][a:b])}</div></details>' for n, (i, name, a, b) in enumerate(t['raeume']))
        aus.append(f"""<section class="band paper jg-alle" id="alle"><div class="inner"><h2 class="rv">{e(li["h"])}</h2><p class="lead rv">{e(li["p"])}</p>
  <div class="jg-liste">{liste}</div></div></section>""")

        schritte = ''.join(f'<li class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in tu['l'])
        tab = f'<table><thead><tr>{"".join(f"<th scope=col>{e(x)}</th>" for x in tu["tab_k"])}</tr></thead><tbody>' + ''.join('<tr>' + ''.join((f'<th scope=row>{e(x)}</th>' if n == 0 else f'<td data-k="{e(tu["tab_k"][n])}">{e(x)}</td>') for n, x in enumerate(z)) + '</tr>' for z in tu['tab']) + '</tbody></table>'
        aus.append(f"""<section class="band jg-tun" id="anleitung"><div class="inner"><h2 class="rv">{e(tu["h"])}</h2><ol class="runde">{schritte}</ol>
  <div class="jg-alter"><h3>{e(tu["tab_h"])}</h3>{tab}<p class="jg-klein">{e(tu["tab_p"])}</p></div></div></section>""")

        jahre = ''.join(f'<li class="rv"><b>{e(j)}</b><p>{e(p)} <a href="{e(x)}" rel="noopener">{e(q)}</a></p></li>' for j, p, q, x in al['l'])
        aus.append(f"""<section class="jg-alt" id="geschichte"><figure class="jg-strasse"><img src="{B}bild/strasse_900.webp" srcset="{satz("strasse", (900, 1800))}" sizes="100vw" alt="{e(al["bild_alt"])}" width="1800" height="1013" loading="lazy"><button type="button" class="jg-marke nurjs" aria-label="?"></button></figure>
  <div class="band"><div class="inner"><h2 class="rv">{e(al["h"])}</h2><p class="lead rv">{e(al["p"])}</p><p class="jg-fund" role="status" data-fund="{e(al["fund"])}" data-nichts="{e(al["nichts"])}"></p><ol class="zeit">{jahre}</ol></div></div></section>""")

        n = LAND[l][0]; b = self.b
        aus.append(f"""<section class="band jg-ende2" id="echt"><div class="inner zwei"><div><h2 class="rv">{e(en["h"])}</h2><p class="lead rv">{e(en["p"])}</p><p class="tknopf rv">{self.knopf({'id': 'jagd', l: t}, l)}</p><p class="jg-klein">{e(t["klein"])}</p></div>
  <a class="jg-akte rv" href="../{b["slug"](l, n)}/"><img src="{R}{b["COVER"][n]}.webp" alt="" width="800" height="450" loading="lazy"><b>{e(b["txt"](l, n)["case_h"])}</b></a></div></section>""")
        return '\n'.join(aus) + f'\n<script src="{B}{l}/texte.js?v={STAND.get("jagd/texte.js", 1)}" data-werk="{STAND.get("jagd/werk.js", 1)}" data-druck="{STAND.get("jagd/druck.js", 1)}" id="jg-texte"></script>'

    def zeitung(self, t, l):
        """Eigene Zeitung (lp/zeitung/): Name eintippen, die gemalte Rotationspresse läuft an, die Titelseite dreht sich aus dem Dunkel. Darunter die Setzerei (jede Zeile lässt sich ändern), zehn Beispiele, der kleine Fall im Kleingedruckten, Schlagzeilen, Aufbau einer Titelseite, Vorlagen, altes Papier und die Geschichte des Extrablatts.
        zeitung.js bedient die Seite, druck.js (Setzerei und Druckmaschine) läuft als Worker und lädt erst, wenn jemand etwas tut. Ohne Skript bleiben die fertig gedruckten Beispiele stehen."""
        B = f'{R}lp/zeitung/'; b = self.b; k, w, u, sti, gal, fall, zl, te, pa, ge, wd = (t[x] for x in ('kopf', 'werk', 'ui', 'stile', 'gal', 'fall', 'zeile', 'teile', 'papier', 'gesch', 'word')); US = l == 'en'; hoch = 1294 if US else 1414
        ort = lambda n: f'../{b["slug"](l, n)}/'
        lies = lambda n: json.load(open(os.path.join(b['ROOT'], 'lp', 'zeitung', l, n), encoding='utf-8')); S, O = lies('satz.json'), lies('stellen.json'); S = fr_zeichen(S) if l == 'fr' else S; G = {g['id']: g for g in S['geschichten']}
        bild = lambda n, alt, b_, h_, mehr=' loading="lazy"': f'<img src="{B}{l}/{n}.webp" alt="{e(alt)}" width="{b_}" height="{h_}"{mehr}>'; seite = lambda x: round(x * hoch / 1000)
        voll = lambda x: x.replace('{name2}', S['name2']).replace('{name}', S['name']); gelesen = lambda g: u['gelesen'].format(k=voll(' '.join(G[g]['koepfe'][0][:2])))
        def feld(i, name, art='text', mehr='', wenn=''): return f'<p class="zg-feld"{f" data-wenn={wenn} hidden" if wenn else ""}><label for="zg-{i}">{e(name)}</label><input id="zg-{i}" type="{art}"{mehr}></p>'
        wahl = lambda name, paare, da: ''.join(f'<label class="zg-wahl"><input type="radio" name="zg-{name}" value="{e(x)}"{" checked" if x == da else ""}><span>{e(y)}</span></label>' for x, y in paare)
        gruppe = lambda i, name, inhalt: f'<div class="zg-feld" role="radiogroup" aria-labelledby="zg-{i}"><span id="zg-{i}">{e(name)}</span><div class="zg-reihe">{inhalt}</div></div>'

        # Kopf: das Gemälde der Presse, darin die bedruckte Papierbahn (Multiplizieren), davor Überschrift und Namensfeld
        aus = [f"""<section class="zg-kopf" id="presse">
  <div class="zg-presse"><div class="zg-lauf"><img class="zg-bild" src="{B}bild/presse.webp" alt="{e(k["alt"])}" width="1600" height="900" fetchpriority="high"><div class="zg-bahn">{bild("bahn", "", 690, 968, "")}</div><i class="zg-licht"></i><i class="zg-licht"></i><i class="zg-licht"></i></div></div>
  <div class="zg-vorn"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p>
    <form class="zg-wer nurjs" action="#setzerei" novalidate autocomplete="off"><label for="zg-n0">{e(k["label"])}</label><div class="zg-los"><input id="zg-n0" type="text" maxlength="40" placeholder="{e(k["ph"])}" autocapitalize="words" spellcheck="false" enterkeyhint="go"><button type="submit" class="btn big">{e(k["los"])}</button></div>
      <p class="zg-kl">{e(k["klein"])}</p></form>
    <noscript><p class="zg-ohne">{e(w["ohnejs"])}</p></noscript>
    <p class="zg-weiter"><a class="nurjs" href="#setzerei">{e(k["weiter"])}</a> <a href="#google-docs">{e(k["vorlage"])}</a></p></div>
</section>"""]

        # Setzerei: das gedruckte Blatt unter der Tischlampe, daneben der Auftragszettel
        stile = ''.join(f'<label class="zg-stil"{" data-zu" if s == "nacht" else ""}><input type="radio" name="zg-s" value="{s}"{" checked" if s == "extra" else ""}>{bild("stil_" + s, "", 220, seite(220))}<span><b>{e(n)}</b> {e(j)}</span></label>' for s, (n, j) in sti.items())
        leih = ''.join(f'<button type="button" data-leih="{g}" style="background-position:{i * 10}% 0" aria-label="{e(n)}" title="{e(n)}"></button>' for i, (g, n) in enumerate(w['tiere'].items()))
        koepfe = ''.join(f'<label class="zg-kopfw"><input type="radio" name="zg-v" value="{i}"{" checked" if not i else ""}><span><b>{e(voll(x[0]))}</b> {e(x[1])}</span></label>' for i, x in enumerate(G['bett']['koepfe']))
        worte = ' autocapitalize="words" spellcheck="false"'
        aus.append(f"""<section class="zg-werk" id="setzerei">
  <div class="zg-wkopf"><h2>{e(w["h"])}</h2><p class="lead">{e(w["p"])}</p><noscript><p class="zg-ohne">{e(w["ohnejs"])}</p></noscript></div>
  <div class="zg-buehne"><picture class="zg-tisch"><source media="(max-aspect-ratio:1/1)" srcset="{R}fall6/img/tisch_h.webp"><img src="{R}fall6/img/tisch_g.webp" alt="" width="1920" height="1080" loading="lazy"></picture>
    <div class="zg-platz"><div class="zg-blatt" style="--h:{hoch}">{bild("seite", gelesen("bett"), 800, seite(800), ' class="zg-druck" loading="lazy"')}</div></div></div>
  <form class="zg-zettel nurjs" action="#setzerei" novalidate autocomplete="off"><p class="zg-zkopf">{e(w["zettel"])}</p><input class="zg-datei" type="file" accept="image/*" hidden>
    <div class="zg-teil"><p class="zg-feld"><label for="zg-g">{e(w["anlass"])}</label><select id="zg-g">{"".join(f'<option value="{g}">{e(x["titel"])}</option>' for g, x in G.items())}</select></p>
      {feld("name", w["name"], mehr=f' maxlength="40" placeholder="{e(S["name"])}"{worte}')}{feld("name2", w["name2"], mehr=f' maxlength="40" placeholder="{e(S["name2"])}"{worte}', wenn="name2")}{feld("geb", w["geb"], "date", ' min="1900-01-01"', "geb")}{feld("zeit", w["zeit"], mehr=f' maxlength="50" placeholder="{e(S["wann"])}"', wenn="wann")}{feld("ort", w["ort"], mehr=f' maxlength="60" placeholder="{e(S["wo"])}"', wenn="wann")}</div>
    <fieldset class="zg-teil"><legend>{e(w["kopf"])}</legend><div class="zg-koepfe">{koepfe}</div><p><button type="button" class="zg-text zg-eigen">{e(w["eigen"])}</button></p></fieldset>
    <fieldset class="zg-teil zg-foto"><legend>{e(w["bild"])}</legend><p class="zg-zeile"><button type="button" class="zg-knopf" data-foto>{e(w["foto"])}</button><button type="button" class="zg-text zg-weg" hidden>{e(w["foto_weg"])}</button></p>
      <div class="zg-regler" hidden><p class="zg-kl">{e(w["foto_p"])}</p><p class="zg-feld"><label for="zg-nah">{e(w["nah"])}</label><input id="zg-nah" type="range" min="0" max="100" value="0"></p><p class="zg-feld"><label for="zg-hell">{e(w["hell"])}</label><input id="zg-hell" type="range" min="-10" max="10" value="0"></p></div>
      <p class="zg-kl">{e(w["leih"])}</p><div class="zg-leih">{leih}</div><p class="zg-meld zg-fotomeld" role="status"></p></fieldset>
    <fieldset class="zg-teil"><legend>{e(w["stil"])}</legend><div class="zg-stilfach"><div class="zg-stile">{stile}</div></div><p class="zg-kl zg-gesperrt" hidden>{e(w["gesperrt_p"])} <a href="#fall">{e(w["zum_fall"])}</a></p></fieldset>
    <details class="zg-teil"><summary>{e(w["mehr"])}</summary>{feld("datum", w["datum"], "date", ' min="1800-01-01"')}{feld("stadt", w["stadt"], mehr=' maxlength="30"')}{feld("blatt", w["blatt"], mehr=f' maxlength="34" placeholder="{e(S["blatt"])}"')}<p class="zg-meld zg-blattmeld" role="status"></p>{feld("ohr", w["motto"], mehr=f' maxlength="70" placeholder="{e(S["ohr"])}"')}</details>
    <details class="zg-teil zg-geheim"><summary>{e(w["klein"])}</summary><div class="zg-reihe" role="radiogroup" aria-label="{e(w["klein"])}">{wahl("k", (("", w["k_fall"]), ("e", w["k_eigen"]), ("a", w["k_aus"])), "")}</div>
      <div class="zg-bot" hidden>{feld("bot", w["botschaft"], mehr=f' maxlength="60" placeholder="{e(w["botschaft_ph"])}"')}<p class="zg-kl">{e(w["botschaft_p"])}</p><p class="zg-meld zg-botmeld" role="status"></p></div>
      <p><button type="button" class="zg-text zg-mischen">{e(w["mischen"])}</button></p>{gruppe("an", w["anz"], wahl("a", (("", w["a_wir"]), ("e", w["a_eigen"]), ("k", w["a_keine"])), ""))}</details>
    <details class="zg-teil zg-alle"><summary>{e(w["zeilen"])}</summary><ul></ul><p><button type="button" class="zg-text zg-leeren" hidden>{e(w["zurueck"])}</button></p></details>
    <fieldset class="zg-teil zg-ausgabe" id="drucken"><legend>{e(w["aus"])}</legend>{gruppe("pa", w["papier"], wahl("blattart", (("letter", w["letter"]), ("a4", w["a4"])), "letter" if US else "a4"))}<div class="zg-reihe" role="radiogroup" aria-labelledby="zg-pa">{wahl("grund", (("alt", w["alt"]), ("weiss", w["weiss"])), "alt")}</div>
      <p class="zg-knoepfe"><button type="button" class="btn big" data-tu="pdf">{e(w["pdf"])}</button><button type="button" class="zg-knopf" data-tu="film">{e(w["film"])}</button><button type="button" class="zg-knopf" data-tu="jpg">{e(w["jpg"])}</button><button type="button" class="zg-knopf" data-tu="link">{e(w["link"])}</button><button type="button" class="zg-knopf" data-tu="teilen" hidden>{e(w["teilen"])}</button></p>
      <p class="zg-meld zg-aus" role="status"></p><p class="zg-zeile"><button type="button" class="zg-text" data-tu="presse">{e(w["presse"])}</button><button type="button" class="zg-text" data-tu="gross">{e(w["gross"])}</button></p></fieldset>
  </form>
</section>"""
                   )

        # Beispiele: zehn fertige Titelseiten
        muster = ''.join(f'<li>{bild(g, gelesen(g), 520, seite(520))}<div><h3>{e(h)}</h3><p>{e(p)}</p><button type="button" class="zg-nimm nurjs" data-nimm="{g}" aria-label="{e(gal["knopf"])}: {e(h)}">{e(gal["knopf"])}</button></div></li>' for g, (h, p) in gal['l'].items())
        aus.append(f"""<section class="band zg-gal" id="beispiele"><div class="inner"><h2 class="rv">{e(gal["h"])}</h2><p class="lead rv">{e(gal["p"])}</p><ul class="zg-muster">{muster}</ul></div></section>""")

        # Der kleine Fall im Kleingedruckten
        koepfe4 = ('chef', 'setzer', 'korrektur', 'wetter'); H1, H2 = O['fall']
        leute = ''.join(f'<li data-i="{i}"><img src="{B}bild/kopf_{koepfe4[i]}.webp" alt="" width="360" height="360" loading="lazy"><div><h3>{e(x[0])}</h3><p>{e(x[1])}</p><p class="zg-antwort" role="status"></p><button type="button" class="zg-knopf nurjs">{e(fall["knopf"])}</button></div></li>' for i, x in enumerate(fall['leute']))
        aus.append(f"""<section class="band paper zg-fall" id="fall"><div class="inner"><div class="zg-akte"><div><h2 class="rv">{e(fall["h"])}</h2><p class="lead rv">{e(fall["p"])}</p></div>
  <figure class="zg-schnipsel">{bild("fall_1", " ".join(S["fall"][0]), 640, H1)}{bild("fall_2", " ".join(S["fall"][1]), 640, H2)}<figcaption>{e(fall["aus"])}</figcaption></figure></div>
  <h3 class="zg-frage">{e(fall["frage"])}</h3><ul class="zg-leute">{leute}</ul>
  <div class="zg-tipps nurjs"><button type="button" class="zg-text">{e(fall["tipps_h"])}</button><ol aria-live="polite"></ol></div>
  <div class="zg-geloest" hidden tabindex="-1"><div>{bild("stil_nacht", "", 220, seite(220))}</div><div><h3>{e(fall["ja_h"])}</h3><p></p><p></p><button type="button" class="btn big">{e(fall["lohn_k"])}</button></div></div></div></section>""")

        # Schlagzeilen: der Bleistift darüber, darunter der Satz
        fahnen = ''.join(f'<li class="rv"><div class="zg-regel"><h3>{e(h)}</h3><p>{e(p)}</p></div><div class="zg-fahne"><p class="zg-blei"><s>{e(x)}</s></p><p class="zg-satz"><b>{e(y[0])}</b> <span>{e(y[1])}</span></p></div><button type="button" class="zg-nimm nurjs" data-kopf="{i}" aria-label="{e(zl["knopf"])}: {e(y[0])} {e(y[1])}">{e(zl["knopf"])}</button></li>' for i, (h, p, x, y) in enumerate(zl['l']))
        aus.append(f"""<section class="band zg-zeile_" id="schlagzeilen"><div class="inner"><h2 class="rv">{e(zl["h"])}</h2><p class="lead rv">{e(zl["p"])}</p><ol class="zg-fahnen">{fahnen}</ol></div></section>""")

        # Aufbau einer Titelseite, Artikel schreiben, leere Vorlagen
        def stelle(i):   # Lage eines Teils im Schaubild, in Prozent
            F = [f for f in O['felder'] if f['id'] == i or i == 'meldung' and re.fullmatch(r'm\d+', f['id'])]; F = [f for f in F if f['id'] == F[0]['id']][:2 if i == 'meldung' else 1] + [f for f in O['felder'] if i == 'kopf1' and f['id'] == 'kopf2']; x, y = min(f['x'] for f in F), min(f['y'] for f in F); r, s = max(f['x'] + f['b'] for f in F), max(f['y'] + f['h'] for f in F)
            return [round(v, 2) for v in (x / 10, y / O['H'] * 100, (r - x) / 10, (s - y) / O['H'] * 100)]
        orte = [stelle(i) for i, _, _ in te['l']]; p_ = lambda v: f'{v:g}%'
        def punkt(i, o):   # Nummer im Papierrand oder im freien Raum daneben, damit sie keine Schrift verdeckt
            x, y, r, s = o[0] * 10, o[1] / 100 * O['H'], (o[0] + o[2]) * 10, (o[1] + o[3]) / 100 * O['H']; m = (y + s) / 2; k1 = [f for f in O['felder'] if f['id'] == 'kopf1'][0]
            a, b_ = {'blatt': (500, y - 14), 'ohr': (x - 4, y - 2), 'datum': (x - 40, m), 'kicker': (25, m), 'kopf1': (25, k1['y'] + k1['h'] / 2), 'unter': (x - 34, m), 'foto': (x - 6, y + 34), 'bildtext': (x - 36, m), 'von': (25, m), 'text': (25, y + 64), 'meldung': (975, y + 22), 'anzeige': (975, m)}[i]
            return round(a / 10, 2), round(b_ / O['H'] * 100, 2)
        nummern = ''.join(f'<button type="button" style="left:{p_(q[0])};top:{p_(q[1])}" data-t="{i}" aria-label="{i + 1}, {e(te["l"][i][1])}">{i + 1}</button>' for i, q in enumerate(punkt(te['l'][i][0], o) for i, o in enumerate(orte))); namen = ''.join(f'<li id="t{i}" data-t="{i}"><h3><i aria-hidden="true">{i}</i> {e(n)}</h3><p>{e(p)}</p></li>' for i, (_, n, p) in enumerate(te['l'], 1))
        sch = te['schere']; absatz = ''.join(f'<p>{e(x.replace("{kurz} ", ""))}</p>' for x in G['eigen']['text']); art = ''.join(f'<li><h3>{e(h)}</h3><p>{e(p)}</p></li>' for h, p in te['art'])
        docx = lambda f: f'{B}{l}/{wd["datei"]}-{f}.docx'; f1, f2 = ('letter', 'a4') if l in ('en', 'es') else ('a4', 'letter')
        datei = lambda i, f: f'{B}{l}/{te["datei"][i]}-{f}.pdf'; vor = ''.join(f'<li><a href="{datei(i, "letter" if US else "a4")}" tabindex="-1" aria-hidden="true">{bild("v_" + i, "", 420, seite(420))}</a><div><h3>{e(h)}</h3><p>{e(p)}</p><p class="zg-pdfs">' + ' '.join(f'<a href="{datei(i, f)}" download aria-label="{e(h)}, PDF, {e(te[f])}">PDF, {e(te[f])}</a>' for f in (('letter', 'a4') if US else ('a4', 'letter'))) + '</p></div></li>' for i, h, p in te['vor'])
        aus.append(f"""<section class="band paper zg-teile" id="aufbau"><div class="inner"><h2 class="rv">{e(te["h"])}</h2><p class="lead rv">{e(te["p"])}</p>
  <div class="zg-schema"><div class="zg-plan"><div class="zg-planrahmen"><div class="zg-planbild" style="--hh:{hoch}">{bild("teile", gelesen("eigen"), 940, seite(940))}<span class="zg-schatten"><i class="zg-kegel" hidden></i></span>{nummern}</div><i class="zg-deck" role="button" aria-hidden="true"></i></div></div><ol class="zg-namen">{namen}</ol></div></div></section>
<section class="band zg-artikel" id="artikel"><div class="inner"><h2 class="rv">{e(te["art_h"])}</h2><p class="lead rv">{e(te["art_p"])}</p><div class="zg-schreib"><div><ol class="zg-schritte">{art}</ol><p class="nurjs"><button type="button" class="zg-nimm" data-nimm="eigen">{e(te["art_k"])}</button></p></div>
  <div class="zg-schere"><div class="zg-spalte"><p class="zg-spkopf"><b>{e(G["eigen"]["koepfe"][0][0])}</b> {e(G["eigen"]["koepfe"][0][1])}</p><div class="zg-absaetze">{absatz}</div></div>
    <div class="zg-schnitt nurjs"><h3>{e(sch["h"])}</h3><p class="zg-rest" role="status">{e(sch["p"])}</p><p class="zg-zeile"><button type="button" class="zg-knopf zg-kurz">{e(sch["mehr"])}</button><button type="button" class="zg-text zg-kleb" hidden>{e(sch["neu"])}</button></p></div></div></div></div></section>
<section class="band paper zg-word" id="google-docs"><div class="inner"><div class="zg-dkopf"><h2 class="rv">{e(wd["h"])}</h2><p class="lead rv">{e(wd["p"])}</p></div>
  <div class="zg-bogen" style="--o:{wd["lage"]["o"]}%;--u:{round(100 - wd["lage"]["u"], 2)}%;--g:{wd["lage"]["g"]}">{bild("word2", "", 900, wd["lage"]["h"])}<div>{bild("word1", wd["alt"], 900, wd["lage"]["h"])}<p class="zg-tippen" aria-hidden="true" hidden><span>{e(wd["lage"]["t"])}</span></p></div></div>
  <div class="zg-wrest"><ol class="zg-wie">{"".join(f"<li><h3>{e(h)}</h3><p>{e(p)}</p></li>" for h, p in wd["l"])}</ol><p class="zg-laden"><a class="btn big" href="{docx(f1)}" download>{e(wd["k"])}</a> <a class="zg-auch" href="{docx(f2)}" download>{e(wd["k2"])}</a></p><p class="zg-klein">{e(wd["klein"])}</p></div></div></section>
<section class="band paper zg-vorlagen" id="vorlagen"><div class="inner"><h2 class="rv">{e(te["vor_h"])}</h2><p class="lead rv">{e(te["vor_p"])}</p><ul class="zg-leer">{vor}</ul></div></section>""")

        # Papier altern lassen, Geschichte des Extrablatts
        aus.append(f"""<section class="band zg-alt" id="altes-papier"><div class="inner"><div class="zg-altbild">{bild("alt", "", 640, seite(640))}</div><div><h2 class="rv">{e(pa["h"])}</h2><ol class="zg-tee">{"".join(f"<li><h3>{e(h)}</h3><p>{e(p)}</p></li>" for h, p in pa["l"])}</ol></div></div></section>
<section class="zg-gesch" id="geschichte"><img src="{R}fall6/img/zeitungsjungen.webp" alt="{e(ge["alt"])}" width="1280" height="720" loading="lazy"><div class="zg-gtext"><h2>{e(ge["h"])}</h2><div class="zg-spalten">{"".join(f"<p>{e(x)}</p>" for x in ge["p"])}</div><div class="zg-faelle"><h3>{e(ge["fall_h"])}</h3><p>{e(ge["fall"])}</p><a class="btn ghost" href="{ort(6)}">{e(ge["fall_k"])}</a></div><p class="zg-quellen">{e(t["quellen"])} <a href="{B}lizenz/SCHRIFTEN.txt">{e(t["quellen_k"])}</a>.</p></div></section>""")
        n_ = LAND[l][0]; daten = {'l': l, 'v': STAND.get('zeitung/druck.js', 1), 'ui': u, 'stile': sti, 'alle': w['name'], 'tiere': w['tiere'], 'los': [w['foto'], w['foto_neu']], 'teilen': w['teilen'], 'tippen': wd['tippen'], 'post': t['post'], 'los0': k['los'],
                                  'werk': {x: w[x] for x in ('film', 'pdf', 'jpg', 'link', 'teilen')}, 'gal': {g: x[0] for g, x in gal['l'].items()}, 'fall': {'a': [x[2] for x in fall['leute']], 'tipps': fall['tipps'], 'ja': fall['ja'], 'lohn': fall['lohn'], 'st': [fall['stempel_ja'], fall['stempel_nein']]}, 'kopf': [y for _, _, _, y in zl['l']], 'rest': sch['rest'], 'orte': orte, 'case': [ort(n_), b['txt'](l, n_)['case_h']]}
        return '\n'.join(aus) + f'\n<script type="application/json" id="zeitung-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'
    def geheim(self, t, l):
        """Geheimschrift (lp/geheim/): Bühne mit dem Fall in vier Postkarten und der Messingscheibe, Werkstatt für eigene Karten in zwölf Geheimschriften, sprechender Fingerabdruck, zwölf Schubladen mit Anleitung, Maschine zum Aufbrechen, Druckvorlagen, wahre Geschichten.
        geheim.js bedient die Seite, druck.js und knacken.js laden erst bei Bedarf. Ohne Skript bleiben Texte, Bilder und Druckvorlagen."""
        B = f'{R}lp/geheim/'; b = self.b; k, fa, lo, w, a, ka, po, fi, la, ma, dr, ti, wa = (t[x] for x in ('kopf', 'fall', 'loes', 'werk', 'art', 'karte', 'post', 'finger', 'laden', 'maschine', 'druck', 'tinte', 'wahr')); US = l == 'en'; ORD = 'cftmkzvbslpe'
        ort = lambda n: f'../{b["slug"](l, n)}/'; F1 = fa['karten'][0]
        bild = lambda n, alt, b_, h_, mehr=' loading="lazy"': f'<img src="{B}{n}.webp" alt="{e(alt)}" width="{b_}" height="{h_}"{mehr}>'
        verw = lambda s: re.sub(r'\[\[([^|\]]+)\|(.+?)\]\]', r'<a href="\1">\2</a>', s)
        wahl = lambda name, paare, da, kl='gs-wahl': ''.join(f'<label class="{kl}"><input type="radio" name="gs-{name}" value="{e(str(x))}"{" checked" if x == da else ""}><span>{y}</span></label>' for x, y in paare)
        stufen = lambda i, minus, plus: f'<div class="gs-stufen"><button type="button" class="gs-rund" data-{i}="-1" aria-label="{e(minus)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><p class="gs-stand" id="gs-{i}stand" role="status"></p><button type="button" class="gs-rund" data-{i}="1" aria-label="{e(plus)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>'

        # Kopf: das Zimmer bei Nacht, darauf die erste Karte und die Scheibe
        aus = [f"""<section class="gs-kopf" id="karten"><script>if(/^#g=/.test(location.hash))document.documentElement.classList.add('gs-gastda')</script>
  <div class="gs-bild"><picture><source media="(max-width:899px)" srcset="{B}bild/zimmer_h.webp" width="1172" height="960"><img src="{B}bild/zimmer.webp" alt="{e(k["alt"])}" width="1920" height="1080" fetchpriority="high"></picture></div>
  <div class="gs-vorn"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><p class="gs-wege"><a href="#werkstatt">{e(k["eigen"])}</a><a href="#alphabete">{e(k["alle"])}</a><a href="#maschine">{e(k["knacken"])}</a></p><noscript><p class="gs-ohne">{e(k["ohnejs"])}</p></noscript></div>
  <div class="gs-fall" data-n="0">
    <div class="gs-szene"><p class="gs-zeit">{e(F1["zeit"])}</p><p class="gs-ort">{e(k["ort"])}</p><p class="gs-rede">{e(F1["rede"])}</p><p class="gs-dazu" hidden></p><p class="gs-tu nurjs">{e(F1["tu"])}</p></div>
    <div class="gs-tisch"><div class="gs-feld"><div class="gs-karte"><img class="gs-kbild" src="{B}bild/karte_1.webp" alt="{e(k["karte"])}" width="1240" height="790"><canvas class="gs-blatt"></canvas></div></div>
      <div class="gs-werkzeug"><div class="gs-brett"><div class="gs-scheibe" style="background-image:url({B}bild/scheibe.webp)"></div></div><p class="gs-meld" role="status"></p><div class="gs-danach" hidden></div></div></div>
    <p class="gs-hilfen nurjs"><button type="button" class="gs-text" data-f="hilfe">{e(lo["hilfe"])}</button><button type="button" class="gs-text" data-f="loesen" hidden>{e(lo["loesen"])}</button><button type="button" class="gs-text" data-f="neu" hidden>{e(fa["nochmal"])}</button></p>
  </div>
</section>"""]

        # Werkstatt: Nachricht, zwölf Streifen, danach die Karte
        streifen = ''.join(f'<label class="gs-streif" data-art="{x}"><input type="radio" name="gs-art" value="{x}"{" checked" if x == "f" else ""}><span class="gs-sname"><b>{e(a[x][0])}</b> <i>{e(a[x][1])}</i></span><canvas aria-hidden="true"></canvas></label>' for x in ORD)
        fronten = ''.join(f'<label class="gs-front"><input type="radio" name="gs-bild" value="{i}"{" checked" if not i else ""}><img src="{B}bild/f{i}.webp" alt="{e(x)}" width="240" height="153" loading="lazy"></label>' for i, x in enumerate(t['fronten']))
        tinten = ''.join(f'<label class="gs-fleck" data-t="{x}"><input type="radio" name="gs-tinte" value="{x}"{" checked" if x == "blau" else ""}><i></i><span class="nurhoer">{e(y)}</span></label>' for x, y in w['tinten'].items()); marken = ''.join(f'<label class="gs-fleck gs-mfarbe" data-m="{x}"><input type="radio" name="gs-marke" value="{x}"{" checked" if x == "rot" else ""}><i></i><span class="nurhoer">{e(y)}</span></label>' for x, y in w['marken'].items())
        aus.append(f"""<section class="gs-werk" id="werkstatt"><div class="inner"><h2>{e(w["h"])}</h2><p class="lead">{e(w["p"])}</p><noscript><p class="gs-ohne">{e(k["ohnejs"])}</p></noscript>
  <form class="gs-form nurjs" action="#werkstatt" novalidate autocomplete="off">
    <div class="gs-oben"><div class="gs-nachricht"><div class="gs-notiz"><label for="gs-text">{e(w["text"])}</label><textarea id="gs-text" maxlength="240" rows="3" spellcheck="false">{e(w["bsp"][0])}</textarea></div><p class="gs-zeile"><button type="button" class="gs-text" data-w="vor">{e(w["vor"])}</button><span class="gs-klein gs-rest" role="status"></span></p></div>
    <fieldset class="gs-streifen"><legend>{e(w["waehl"])}</legend>{streifen}<p class="gs-zu" role="status" hidden>{e(w["zu"])}. <button type="button" class="gs-text">{e(w["zu_k"])}</button></p></fieldset></div>
    <div class="gs-post" id="karte"><div class="gs-pbild"><div class="gs-pkarte"><div class="gs-kasten"><div class="gs-dreher"><canvas class="gs-vorne" role="img" aria-hidden="true"></canvas><canvas class="gs-hinten" role="img"></canvas></div><button type="button" class="gs-umknopf" data-w="um" tabindex="-1" aria-hidden="true"></button><button type="button" class="gs-markenknopf" data-w="lage" aria-label="{e(w["lage"])}"></button></div></div><p class="gs-zeile gs-pknoepfe"><button type="button" class="gs-knopf" data-w="um">{e(w["um"])}</button><button type="button" class="gs-knopf" data-w="probe">{e(w["probe"])}</button></p></div>
      <div class="gs-zettel"><fieldset class="gs-schl"><legend>{e(w["schluessel"])}</legend><div data-nur="c" hidden>{stufen("k", w["weniger"], w["mehr"])}</div><div data-nur="z" hidden>{stufen("n", lo["weniger"], lo["mehr"])}</div><div data-nur="v" hidden><label class="nurhoer" for="gs-w">{e(w["w"])}</label><input id="gs-w" type="text" maxlength="16" value="{e(la["wort"])}" autocapitalize="characters" spellcheck="false"><p class="gs-klein gs-wmeld" role="status">{e(w["w_p"])}</p></div><p class="gs-klein" data-nur="b" hidden>{e(w["b_p"])}</p></fieldset><p class="gs-klein gs-langp" role="status" hidden>{e(w["lang_p"])}</p>
        <fieldset><legend>{e(w["bild"])}</legend><div class="gs-fronten">{fronten}</div></fieldset>
        <div class="gs-paar"><fieldset><legend>{e(w["tinte"])}</legend><div class="gs-flecke">{tinten}</div></fieldset><fieldset><legend>{e(w["marke"])}</legend><div class="gs-flecke">{marken}</div></fieldset></div>
        <div class="gs-lage"><button type="button" class="gs-knopf" data-w="lage">{e(w["lage"])}</button><p role="status">{e(w["lage_h"])}{chr(160) if l == "fr" else ""}: <b></b></p><details><summary class="gs-klein">{e(w["lage_s"])}</summary><p class="gs-klein">{e(w["lage_p"])}</p></details></div>
        <div class="gs-paar"><p class="gs-ein"><label for="gs-an">{e(w["an"])}</label><input id="gs-an" type="text" maxlength="40" placeholder="{e(w["an_ph"])}"></p><p class="gs-ein"><label for="gs-von">{e(w["von"])}</label><input id="gs-von" type="text" maxlength="40" placeholder="{e(w["von_ph"])}"></p></div>
        <fieldset><legend>{e(w["hilfe_h"])}</legend><div class="gs-hwahl">{wahl("hilfe", ((i, f"<b>{e(x)}</b> {e(y)}") for i, (x, y) in enumerate(w["hilfe"])), 1)}</div></fieldset>
        <p class="gs-raus"><button type="button" class="btn big" data-w="link">{e(w["link"])}</button><button type="button" class="gs-knopf" data-w="jpg">{e(w["jpg"])}</button><button type="button" class="gs-knopf" data-w="pdf">{e(w["pdf"])}</button><button type="button" class="gs-knopf" data-w="text">{e(w["text_k"])}</button></p><p class="gs-meld gs-wmeldung" role="status"></p></div></div>
  </form></div></section>""")

        # Der Fingerabdruck, der reden kann
        aus.append(f"""<section class="gs-finger" id="fingerabdruck"><div class="inner"><div class="gs-ftext"><h2>{e(fi["h"])}</h2><p class="lead">{e(fi["p"])}</p><div class="nurjs"><p class="gs-zeile gs-flos"><button type="button" class="btn" data-p="halt">{e(lo["halten"])}</button></p><div class="gs-streifband" aria-live="off"><p class="gs-klein">{e(fi["streif"])}</p><canvas aria-hidden="true"></canvas><p class="gs-fklar" role="status"></p></div>
    <p class="gs-ein"><label for="gs-ftext">{e(fi["text"])}</label><input id="gs-ftext" type="text" maxlength="60" value="{e(fi["bsp"])}"></p><p class="gs-klein gs-fmeld" role="status"></p><p class="gs-zeile"><button type="button" class="gs-knopf" data-p="karte">{e(fi["karte"])}</button><button type="button" class="gs-knopf" data-p="jpg">{e(fi["jpg"])}</button></p></div></div>
  <div class="gs-fbild">{bild(f"{l}/abdruck", fi["alt"], 700, 900)}</div></div></section>""")

        # Zwölf Schubladen
        def lade(x):
            n, z, s = a[x]; tipp = x in 'ftmke' or x == 'l' and l == 'es'
            return f'<details class="gs-lade" id="{x}-schrift" data-art="{x}"><summary><h3>{e(n)}</h3><span>{e(z)}</span></summary><div class="gs-innen"><p>{e(la["l"][x])}</p><figure>{bild(f"{l}/{t["bilder"][x]}", n + ": " + z, 960, t["hoch"][x])}</figure>' + (f'<div class="gs-lesen nurjs"><p class="gs-klein">{e(la["tipp"])}</p></div>' if tipp else '') + f'<p class="gs-zeile"><a class="gs-knopf nurjs" href="#werkstatt" data-nimm="{x}">{e(la["schreib"])}</a> <span class="gs-klein">{e(la["schwer"].format(s=s))}</span></p></div></details>'
        aus.append(f"""<section class="gs-schrank" id="alphabete"><div class="inner"><h2>{e(la["h"])}</h2><p class="lead">{e(la["p"])}</p><div class="gs-laden">{"".join(map(lade, ORD))}</div></div></section>""")

        # Die Maschine
        aus.append(f"""<section class="gs-maschine" id="maschine"><div class="inner"><h2>{e(ma["h"])}</h2><p class="lead">{e(ma["p"])}</p><noscript><p class="gs-ohne">{e(k["ohnejs"])}</p></noscript><form class="gs-mform nurjs" action="#maschine" novalidate autocomplete="off"><label for="gs-roh">{e(ma["text"])}</label><textarea id="gs-roh" rows="4" maxlength="2000" placeholder="{e(ma["ph"])}" spellcheck="false" autocapitalize="characters"></textarea><p class="gs-klein">{e(ma["bsp_h"])}</p><div class="gs-beispiele gs-mbsp"></div><p class="gs-zeile"><button type="submit" class="btn big">{e(ma["los"])}</button></p><div class="gs-walzen" aria-hidden="true" hidden></div><p class="gs-meld" role="status"></p><div class="gs-funde"></div><p class="gs-klein">{verw(e(ma["zeichen"]))}</p></form></div></section>""")

        # Druckvorlagen und Geheimtinte
        datei = lambda i, f: f'{B}{l}/{dr["datei"][i]}-{f}.pdf'; reihe = ('letter', 'a4') if US else ('a4', 'letter')
        vor = ''.join(f'<li><a href="{datei(i, reihe[0])}" tabindex="-1" aria-hidden="true">{bild(f"{l}/v_{i}", "", 480, 679 if not US else 621)}</a><div><h3>{e(h)}</h3><p>{e(p)}</p><p class="gs-pdfs">' + ' '.join(f'<a href="{datei(i, f)}" download aria-label="{e(h)}, PDF, {e(dr[f])}">PDF, {e(dr[f])}</a>' for f in reihe) + '</p></div></li>' for i, h, p in dr['l'])
        aus.append(f"""<section class="band paper gs-druck" id="drucken"><div class="inner"><h2>{e(dr["h"])}</h2><ul class="gs-vorlagen">{vor}</ul></div></section>
<section class="gs-kueche" id="geheimtinte"><div class="inner"><h2>{e(ti["h"])}</h2><p class="lead">{e(ti["p"])}</p><div class="gs-kreihe"><div class="gs-wachs nurjs"><canvas role="img" aria-label="{e(ti["aria"])}"></canvas><button type="button" class="gs-text">{e(ti["neu"])}</button></div><ol class="gs-rezepte">{"".join(f"<li><h3>{e(h)}</h3><p>{e(p)}</p></li>" for h, p in ti["l"])}</ol></div></div></section>""")

        # Wahre Geschichten
        quell = lambda q: '\u00a0· '.join(f'<a href="{e(u)}" rel="noopener">{e(n)}</a>' for n, u in q)
        aus.append(f"""<section class="band gs-wahr" id="geschichte"><div class="inner"><div class="gs-wkopf"><h2>{e(wa["h"])}</h2><p class="lead">{e(wa["p"])}</p></div><ol class="gs-jahre" role="list">{"".join(f"<li>{bild("bild/w_" + n, x, 720, 530)}<b>{e(j)}</b><h3>{e(h)}</h3><p>{e(p)}</p></li>" for (j, h, p), (n, x) in zip(wa["l"], wa["b"]))}</ol>
  <div class="gs-wende"><p class="gs-quellen">{e(wa["quellen"])} {quell(wa["q"])}</p>
  <details class="gs-aufl" id="wahr" data-nosnippet><summary><b>{e(wa["fall_h"])}</b> <span>{e(wa["fall_p"])}</span></summary>{bild("bild/w_geld", "", 720, 530)}{"".join(f"<p>{e(x)}</p>" for x in wa["fall"])}<p class="gs-quellen">{e(wa["quellen"])} {quell(wa["q2"])}</p></details><p class="gs-klein">{e(t["klein"])}</p></div></div></section>""")
        n_ = LAND[l][0]; st = lambda n: STAND.get(f'geheim/{n}.js', 1)
        daten = {'l': l, 'spiel': [self.los(l, LAND[l][0]), self.b['txt'](l, LAND[l][0])['case_h']], 'v': {x: st(x) for x in ('abdruck', 'druck', 'knacken')}, 'kopf': {x: k[x] for x in ('scheibe', 'links', 'rechts', 'stand')}, 'fall': fa, 'loes': lo, 'art': a, 'werk': {x: w[x] for x in w if x not in ('h', 'p')}, 'karte': ka, 'fronten': t['fronten'], 'post': po, 'finger': fi, 'laden': {x: la[x] for x in ('weg', 'leer', 'neu', 'tipp', 'zu', 'zu_k')}, 'maschine': {x: ma[x] for x in ma if x not in ('h', 'p', 'text', 'ph', 'bsp_h', 'zeichen')}, 'tinte': ti['versteckt'], 'pinsel': ti['pinsel'], 'seite': t['seite'], 'seite_h': t['seite_h'], 'bilder': [R + x for x in GEHEIM_FRONTEN]}
        return '\n'.join(aus) + f'\n<script type="application/json" id="geheim-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def sprache(self, t, l):
        """Geheimsprachen (lp/sprache/): Übersetzer auf dem Gesprächszettel, Nachtschicht am Klappenschrank, Hörprüfung, Verzeichnis der dreizehn Geheimsprachen, eigene Silbe mit Spickzettel, Gaunerwörter, Geschichte.
        sprache.js bedient die Seite, druck.js lädt erst bei Bedarf. Geheime Anrufe (#a=…e) öffnen denselben Kopf mit einer blinkenden Leitung. Ohne Skript bleiben Regeln, Beispiele, Wörterbuch und Geschichte."""
        B = f'{R}lp/sprache/'; k, u, a, am, pr, bu, ei, an, ga, wa = (t[x] for x in ('kopf', 'ueb', 'art', 'amt', 'pruef', 'buch', 'eigen', 'anruf', 'gauner', 'wahr')); eig = t['eigene']; VOR = ' ' if l == 'fr' else ''
        G = dict(b=1536, h=2048, sx=(360, 768, 1176), zy=(150, 530, 910, 1290), breit=372, lampe=66, buchse=172, schild=(238, 362), loch=((560, 1872), (976, 1872)))   # Klappenschrank: Lage der zwölf Felder und der zwei Kabellöcher im Gemälde
        lampe = ';'.join(f'--{x}:{v}' for x, v in zip(('bx', 'by', 'br', 'hx', 'hy', 'hr'), next(d for d in self.D if d['id'] == 'sprache')['lampe']))   # das leuchtende Lämpchen im Kopfbild, breit und fürs Handy: Ort und Radius in Prozent
        verw = lambda s: re.sub(r'\[\[([^|\]]+)\|(.+?)\]\]', r'<a href="\1">\2</a>', s)
        silben = lambda teile: ''.join(f'<i>{e(x)}</i>' if y else e(x) for x, y in teile)
        kreuz = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 5.5c5 4.5 11 11 16.5 14.5M19.5 3.5C14 9 8.5 15 4 20.5"/></svg>'
        SPR = {'loeffel': 'de', 'b': 'de', 'huehner': 'de', 'raeuber': 'de', 'pig': 'en', 'ubbi': 'en', 'gib': 'en', 'javanais': 'fr', 'feu': 'fr', 'farfallino': 'it', 'esse': 'it', 'jerigonza': 'es', 'efe': 'es'}
        REIHE = dict(de=('de', 'en', 'fr', 'it', 'es'), en=('en', 'fr', 'it', 'es', 'de'), fr=('fr', 'it', 'es', 'en', 'de'), it=('it', 'es', 'fr', 'en', 'de'), es=('es', 'it', 'fr', 'en', 'de'))   # das eigene Land zuerst, danach so, dass die Spalten des Verzeichnisses gleich lang werden
        quell = lambda q: '\u00a0· '.join(f'<a href="{e(y)}" rel="noopener">{e(x)}</a>' for x, y in q)

        # Kopf: das Amt bei Nacht, darauf der Gesprächszettel
        wahl = ''.join(f'<label class="sp-kasten"><input type="radio" name="sp-art" value="{x}"{" checked" if x == eig[0] else ""}><span class="sp-box">{kreuz}</span><span>{e(a[x][0])}</span></label>' for x in (*eig, 'rueck', 'eigen'))
        aus = [f"""<section class="sp-kopf" id="uebersetzer"><script>if(/^#a=/.test(location.hash))document.documentElement.classList.add('sp-gastda')</script>
  <div class="sp-bild"><div class="sp-decke"><picture><source media="(max-width:899px)" srcset="{B}bild/amt_h.webp" width="1172" height="960"><img src="{B}bild/amt.webp" alt="{e(k["alt"])}" width="1920" height="1080" fetchpriority="high"></picture><i class="sp-glimm" style="{lampe}"></i></div></div>
  <div class="sp-vorn"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><noscript><p class="sp-ohne">{e(k["ohnejs"])}</p></noscript></div>
  <form class="sp-zettel sp-ueb" action="#uebersetzer" novalidate autocomplete="off">
    <fieldset class="sp-wahl"><legend>{e(u["wahl"])}</legend>{wahl}</fieldset>
    <div class="sp-eigenzeile" hidden><label for="sp-silbe0">{e(ei["silbe"])}</label><input id="sp-silbe0" type="text" maxlength="5" autocapitalize="none" spellcheck="false"><p class="sp-klein" role="status"></p></div>
    <label class="sp-feldname" for="sp-text">{e(u["feld"])}</label><textarea id="sp-text" rows="2" maxlength="1000" spellcheck="false" placeholder="{e(u["ph"])}">{e(u["bsp"])}</textarea>
    <div class="sp-ergebnis"><p class="sp-feldname sp-wie" id="sp-wie">{e(a[eig[0]][0])}</p><output class="sp-aus" for="sp-text" aria-labelledby="sp-wie">{silben(t["probe"]["_kopf"])}</output></div>
    <p class="sp-regel sp-klein">{e(a[eig[0]][1])}</p>
    <p class="sp-knoepfe nurjs"><button type="button" class="btn sp-hoer" data-u="hoer">{e(u["hoer"])}</button><button type="button" class="sp-knopf" data-u="langsam">{e(u["langsam"])}</button><button type="button" class="sp-knopf" data-u="kopie">{e(u["kopie"])}</button><button type="button" class="sp-knopf" data-u="drehen">{e(u["drehen"])}</button></p>
    <p class="sp-meld" role="status"></p>
    <p class="sp-proben nurjs"><span>{e(u["proben_h"])}</span> {" ".join(f'<button type="button" class="sp-text" data-probe="{i}">{e(x)}</button>' for i, x in enumerate(u["proben"]))} <button type="button" class="sp-text" data-probe="name">{e(u["name"])}</button></p>
    <details class="sp-rufen nurjs"><summary>{e(u["anruf"])}</summary><p class="sp-klein">{e(u["von_p"])}</p><label for="sp-von">{e(u["von"])}</label><input id="sp-von" type="text" maxlength="40" placeholder="{e(u["von_ph"])}"><p class="sp-knoepfe"><button type="button" class="btn" data-u="link">{e(u["link"])}</button><button type="button" class="sp-knopf" data-u="probe">{e(u["probe"])}</button></p><p class="sp-meld sp-lmeld" role="status"></p></details>
  </form>
  <p class="sp-blinkt nurjs"><i class="sp-licht" aria-hidden="true"></i><span>{e(k["blinkt"])}</span> <a class="sp-knopf" href="#amt" data-geh>{e(k["geh"])}</a></p>
</section>"""]

        # Der Klappenschrank und die Nachtschicht
        def feld(n):
            x = G['sx'][(n - 1) % 3]; y = G['zy'][(n - 1) // 3]; z = [w for w in am['schild'][n - 1] if w]; p = lambda v, g: f'{v / g * 100:.3f}%'
            name = ' '.join(z)
            return f'<li style="left:{p(x - G["breit"] / 2, G["b"])};top:{p(y, G["h"])};width:{p(G["breit"], G["b"])};height:{p(G["schild"][1] - 0, G["h"])}"><button type="button" class="sp-feld" data-n="{n}" aria-label="{e(am["nr"].format(n=n, w=name))}" disabled><i class="sp-lampe" style="top:{p(G["lampe"], G["schild"][1])}"></i><i class="sp-buchse" style="top:{p(G["buchse"], G["schild"][1])}"></i><b class="sp-nr">{n}</b><span class="sp-schild" style="top:{p(G["schild"][0], G["schild"][1])}"><span>{"<br>".join(e(w) for w in z)}</span></span></button></li>'
        aus.append(f"""<section class="sp-amt" id="amt"><div class="sp-raum">
  <div class="sp-akopf"><h2>{e(am["h"])}</h2><p class="lead">{e(am["p"])}</p></div>
  <div class="sp-arbeit" data-stand="vor">
    <div class="sp-schrank"><div class="sp-brett"><img src="{B}bild/schrank.webp" alt="" width="1536" height="2048" loading="lazy"><ol class="sp-felder" role="list" aria-label="{e(am["schrank"])}">{"".join(feld(n) for n in range(1, 13))}</ol><canvas class="sp-seil" aria-hidden="true"></canvas></div></div>
    <div class="sp-platz"><div class="sp-jetzt"><div class="sp-start"><p>{e(am["dauer"])}</p><p class="sp-knoepfe nurjs"><button type="button" class="btn big" data-a="start">{e(am["start"])}</button><button type="button" class="sp-knopf" data-a="stumm">{e(am["stumm"])}</button></p><noscript><p class="sp-ohne">{e(k["ohnejs"])}</p></noscript></div></div>
      <div class="sp-ablage" hidden><button type="button" class="sp-knopf" data-a="heft">{e(am["heft"])}</button><button type="button" class="sp-knopf" data-a="karte">{e(am["postkarte"])}</button><button type="button" class="sp-text" data-a="tipp" hidden>{e(am["tipp"])}</button></div>
      <div class="sp-nachtbuch" hidden><h3>{e(am["buch"])}</h3><p class="sp-datum">{e(am["datum"])}</p><ol role="list"></ol></div></div>
  </div></div>
  <div class="sp-flur" hidden></div>
</section>""")

        # Hörprüfung
        zeilen = ''.join(f'<li><p class="sp-pk"><button type="button" class="sp-spiel" data-p="{i}" aria-label="{e(pr["spiel"].format(n=i + 1))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button><span><b>{i + 1}</b> {e(x)}</span></p><div class="sp-pf"><label class="nurhoer" for="sp-p{i}">{e(pr["feld"].format(n=i + 1))}</label><input id="sp-p{i}" type="text" maxlength="90" placeholder="{e(pr["ph"])}" spellcheck="false" autocomplete="off"><button type="button" class="sp-knopf sp-dunkel" data-pr="{i}">{e(pr["pruefen"])}</button><p class="sp-klein" role="status"></p></div></li>' for i, x in enumerate(pr['tempo']))
        aus.append(f"""<section class="sp-pruef" id="pruefung"><div class="inner"><div class="sp-pkopf"><h2>{e(pr["h"])}</h2><p class="lead">{e(pr["p"])}</p><noscript><p class="sp-ohne">{e(k["ohnejs"])}</p></noscript><img class="sp-hoerer" src="{B}bild/hoerer.webp" alt="" width="637" height="760" loading="lazy"></div><div class="sp-bogen nurjs"><h3>{e(pr["bogen"])}</h3><ol role="list">{zeilen}</ol><p class="sp-stempel" role="status" hidden></p></div></div></section>""")

        # Verzeichnis: das eigene Land zuerst
        def eintrag(x):
            n, r_, z = a[x]; s = SPR[x]; ziel = f'<span lang="{s}">' if s != l else ''
            return f'<li class="sp-eintrag" id="{x}"><h4>{e(n)}</h4><p>{e(r_)} {e(z)}</p><div class="sp-probe"><button type="button" class="sp-spiel nurjs" data-b="{x}" aria-label="{e(bu["spiel"].format(s=n))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button><div><p class="sp-bsp">{ziel}{e(bu["bsp"][x])}{"</span>" if ziel else ""}</p><p class="sp-kling"{f" lang={s}" if s != l else ""}>{silben(t["probe"][x])}</p><p class="nurjs sp-pnimm"><a class="sp-text" href="#uebersetzer" data-nimm="{x}">{e(bu["nimm"])}</a></p></div></div></li>'
        land = ''.join(f'<div class="sp-land"><h3>{e(bu["land"][s])}</h3><ul role="list">{"".join(eintrag(x) for x in SPR if SPR[x] == s)}</ul></div>' for s in REIHE[l])
        aus.append(f"""<section class="band paper sp-buch" id="verzeichnis"><div class="inner"><h2>{e(bu["h"])}</h2><p class="lead">{e(bu["p"])}</p><div class="sp-spalten">{land}</div></div></section>""")

        # Eigene Geheimsprache
        aus.append(f"""<section class="sp-eigen" id="eigene"><div class="inner"><div class="sp-etext"><h2>{e(ei["h"])}</h2><p class="lead">{e(ei["p"])}</p><noscript><p class="sp-ohne">{e(k["ohnejs"])}</p></noscript>
    <form class="nurjs" action="#eigene" novalidate autocomplete="off"><p class="sp-ein"><label for="sp-silbe">{e(ei["silbe"])}</label><input id="sp-silbe" type="text" maxlength="5" value="{e(ei["liste"][0])}" autocapitalize="none" spellcheck="false"> <button type="button" class="sp-text" data-e="neu">{e(ei["vorschlag"])}</button></p><p class="sp-klein sp-emeld" role="status"></p>
    <p class="sp-ein"><label for="sp-ename">{e(ei["name"])}</label><input id="sp-ename" type="text" maxlength="28"></p>
    <p class="sp-knoepfe"><button type="button" class="btn" data-e="hoer">{e(ei["hoer"])}</button><button type="button" class="sp-knopf" data-e="nimm">{e(ei["nimm"])}</button><button type="button" class="sp-knopf" data-e="druck">{e(ei["druck"])}</button></p><p class="sp-meld" role="status"></p></form></div>
  <div class="sp-karte nurjs"><p class="sp-geheim">{e(ei["karte"])}</p><h3></h3><p class="sp-kregel"></p><p class="sp-klein">{e(ei["klingt"])}</p><p class="sp-ksatz"></p><dl></dl><p class="sp-klein sp-kschluss">{e(ei["schluss"])}</p></div></div></section>""")

        # Gaunerwörter
        woerter = ''.join(f'<div><dt>{e(x)}</dt><dd><b>{e(y)}</b> {e(z)}</dd></div>' for x, y, z in ga['l'])
        def nebenan(n):   # Sprachen neben der Gaunersprache, auf Wunsch mit einem Satz zum Anhören (id, Satz, Klartext)
            h = f'<div class="sp-probe"><button type="button" class="sp-spiel nurjs" data-g="{n["ton"][0]}" data-t="{e(n["ton"][1])}" aria-label="{e(bu["spiel"].format(s=n["h"]))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button><div><p class="sp-nsatz">{e(n["ton"][1])}</p><p class="sp-nklar">{e(n["ton"][2])}</p></div></div>' if n.get('ton') else ''
            return f'<div class="sp-neben"><h3>{e(n["h"])}</h3><p>{e(n["p"])}</p>{h}<p class="sp-paare">' + ' '.join(f'<span><i>{e(x)}</i> {e(y)}</span>' for x, y in n['l']) + '</p></div>'
        neben = f'<div class="sp-nebens{" sp-paarig" if len(ga["neben"]) > 1 else ""}">{"".join(nebenan(n) for n in ga["neben"])}</div>'
        aus.append(f"""<section class="sp-gauner" id="gauner"><div class="inner"><div class="sp-gkopf"><h2>{e(ga["h"])}</h2><p class="lead">{e(ga["p"])}</p></div><div class="sp-notiz"><p class="sp-ntitel">{e(ga["buch"])}</p><dl>{woerter}</dl></div>{neben}<p class="sp-quellen">{e(wa["quellen"])} {quell(ga["q"])}</p></div></section>""")

        # Wahre Geschichten
        aus.append(f"""<section class="band sp-wahr" id="geschichte"><div class="inner"><h2>{e(wa["h"])}</h2><p class="lead">{e(wa["p"])}</p><figure class="sp-saal"><img src="{B}bild/saal.webp" alt="{e(wa["alt"])}" width="1600" height="900" loading="lazy"></figure><ol class="sp-jahre" role="list">{"".join(f"<li><b>{e(j)}</b><h3>{e(h)}</h3><p>{e(p)}</p></li>" for j, h, p in wa["l"])}</ol><p class="sp-quellen">{e(wa["quellen"])} {quell(wa["q"])}</p><p class="sp-klein">{e(t["klein"])}{" " + e(t["klein_ki"]) if self.sprache_ton(l) else ""}</p></div></section>""")
        st = lambda n: STAND.get(f'sprache/{n}.js', 1)
        daten = {'l': l, 'spiel': [self.los(l, LAND[l][0]), self.b['txt'](l, LAND[l][0])['case_h']], 'v': {x: st(x) for x in ('druck', 'pig')}, 'eigene': eig, 'spr': SPR, 'ueb': u, 'art': a, 'amt': am, 'pruef': {x: pr[x] for x in ('teil', 'nein', 'ja', 'zeig', 'erg', 'neu')}, 'bsp': bu['bsp'], 'eigen': ei, 'anruf': an, 'zeilen': t['zeilen'], 'ton': self.sprache_ton(l), 'schrank': G}
        return '\n'.join(aus) + f'\n<script type="application/json" id="sprache-daten">{json.dumps(daten, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'

    def sprache_ton(self, l):
        """Längen der Aufnahmen in Millisekunden, {} solange es keine gibt: Dann spricht die Stimme des Geräts."""
        p = os.path.join(self.b['ROOT'], 'lp', 'sprache', l, 'ton.json'); return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}

    def suchbild(self, t, l):
        """Suchbilder für Erwachsene (lp/suchbild/): fünf Räume einer Sternwarte, je zwei Aufnahmen und sieben Unterschiede, zusammen ein kleiner Fall. Darunter Brief und Notizbuch, drei Tricks, das PDF, das Blinkgerät mit den echten Sternen von 1930, Geschichte und Lösungen.
        suchbild.js bedient die Suchbilder, mehr.js Auflösung, Blinkgerät und Tricks, druck.js schreibt das PDF. Die Texte für die Skripte stehen in lp/suchbild/<l>/texte.js, die Stellen der Unterschiede unter „stellen“ in src/themen/8l_suchbild.json."""
        B = f'{R}lp/suchbild/'; D = next(d for d in self.D if d['id'] == 'suchbild'); S = D['stellen']; s, br, tr, dr, pl, al, lo, en, ra = (t[k] for k in ('spiel', 'brief', 'tricks', 'druck', 'planet', 'alt', 'loesung', 'ende', 'raeume'))
        bild = lambda i, art='': f'{B}bild/{i}{art}.webp'; zeichen = lambda d: f'<svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>'; quelle = lambda n, u: f'<a href="{e(u)}" rel="noopener">{e(n)}</a>'
        erster = ra[0]; f = 'a' if S[erster[0]]['basis'] == 1 else 'b'   # Grundbild 1 ist der wahre Abend und trägt den Zettel „Morgen“ (Seite b), der Flicken liegt dann auf Seite a
        platte = lambda x, zettel: f'<figure class="ub-platte" data-seite="{x}"><div class="ub-glas"><div class="ub-w"><img class="ub-basis" src="{bild(erster[0])}" alt="{e(erster[2]) if x == "a" else ""}" width="1600" height="1200" fetchpriority="high"><img class="ub-flick" src="{bild(erster[0], "_f")}" alt="" width="1600" height="1200"><svg class="ub-ringe" viewBox="0 0 1600 1200" aria-hidden="true"></svg></div></div><figcaption class="ub-zettel">{e(zettel)}</figcaption></figure>'
        reiter = ''.join(f'<li><button type="button" aria-pressed="{"true" if n == 0 else "false"}"><i><img src="{bild(i, "_k")}" alt="" width="240" height="180" loading="lazy"></i><span>{e(name)}</span><small>0/7</small></button></li>' for n, (i, name, _, _) in enumerate(ra))
        aus = [f"""<section class="ub-spiel leeres-buch" id="start">
  <div class="ub-kopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p><noscript><p class="ub-ohne">{e(s["ohne"])}</p></noscript></div>
  <div class="ub-tisch" data-raum="{erster[0]}">
    <div class="ub-paar" data-f="{f}" tabindex="0" role="application" aria-label="{e(s["fadenkreuz"])}">{platte("a", s["abend"])}{platte("b", s["morgen"])}</div>
    <div class="ub-karte" role="group" hidden></div>
    <div class="ub-fuss nurjs"><p class="ub-meld weg" role="status"></p><div class="ub-leiste"><p class="ub-zahl"><b>0</b> <span>{e(s["von"])}</span></p>
      <button type="button" data-tat="blink" title="{e(s["blink_p"])}">{zeichen('<path d="M4 7h9v11H4zM16 7h4v11h-4"/>')}{e(s["blink"])}<span class="ub-lampen" aria-hidden="true"><i class="an"></i><i class="an"></i><i class="an"></i></span></button>
      <button type="button" data-tat="rat">{e(s["rat"])}</button>
      <button type="button" class="ub-rund" data-tat="minus" aria-label="{e(s["minus"])}" disabled>{zeichen('<path d="M6 12h12"/>')}</button><button type="button" class="ub-rund" data-tat="plus" aria-label="{e(s["plus"])}">{zeichen('<path d="M12 6v12M6 12h12"/>')}</button>
      <button type="button" class="ub-rund" data-tat="lupe" aria-label="{e(s["lupe"])}" title="{e(s["lupe"])}">{zeichen('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>')}</button><button type="button" class="ub-rund" data-tat="ton" aria-label="{e(s["ton"])}" title="{e(s["ton"])}">{zeichen('<path d="M5 10v4h3l4 4V6l-4 4z" fill="currentColor"/><path d="M15.500 9.500a4 4 0 010 5M18 7a8 8 0 010 10" class="ub-an"/><path d="M4 4l16 16" class="ub-aus"/>')}</button></div></div>
  </div>
  <div class="ub-urteil" hidden></div>
  <ul class="ub-raeume nurjs" aria-label="{e(s["raeume"])}">{reiter}<li><button type="button" aria-pressed="false"><i class="ub-umschlag"></i><span>{e(s["urteil"])}</span><small></small></button></li></ul>
  <div class="ub-unten"><div><article class="ub-brief" id="brief"><h2>{e(br["h"])}</h2><p class="ub-ort">{e(br["ort"])}</p><p>{e(br["anrede"])}</p>{"".join(f"<p>{e(p)}</p>" for p in br["p"])}<p>{e(br["ab"])}</p><p class="name">{e(br["name"].replace(" ", chr(160), 2))}</p></article><p class="ub-dazu">{e(br["dazu"])}</p></div>
    <section class="ub-buch nurjs" aria-labelledby="ub-buch"><h2 id="ub-buch">{e(s["buch"])}</h2><p class="ub-anleitung"><span class="ub-maus">{e(s["maus"])}</span><span class="ub-finger">{e(s["finger"])}</span></p><p class="ub-leer">{e(s["buch_leer"])}</p><div class="ub-album"><ol></ol><div class="ub-platz" aria-hidden="true">{"".join(f"<i><b>{n}</b></i>" for n in range(1, 8))}</div></div><button type="button" class="ub-text ub-neu" data-tat="neu">{e(s["neu"])}</button></section></div>
</section>"""]

        # Drei Tricks: jeder mit einem Bild, an dem man ihn sofort ausprobiert
        G = D['aussen']; o1, o2 = (f'{B}bild/{n}.webp' for n in G['paar'])
        schiel = f'<figure class="ub-probe ub-schiel"><i></i><i></i><img src="{B}bild/{G["schiel"][0]}.webp" alt="{e(tr["schiel_alt"])}" width="480" height="480" loading="lazy"><img src="{B}bild/{G["schiel"][1]}.webp" alt="" width="480" height="480" loading="lazy"><figcaption>{e(tr["schiel_p"])}</figcaption></figure>'
        streifen = f'<div class="ub-probe ub-streifen" role="img" aria-label="{e(tr["streifen_alt"])}">' + ''.join(f'<span style="background-image:url({o1});background-position:0 {y}%"></span>' for y in (0, 50, 100)) + '</div>'
        x, y, w, h = G['stelle']; demo = f'<div class="ub-probe ub-demo"><img src="{o1}" alt="{e(tr["demo_alt"])}" width="1200" height="900" loading="lazy"><img src="{o2}" alt="" width="1200" height="900" loading="lazy"><svg viewBox="0 0 1600 1200" aria-hidden="true"><ellipse cx="{x + w // 2}" cy="{y + h // 2}" rx="{w // 2 + 30}" ry="{h // 2 + 30}" stroke-width="11"/></svg></div>'
        taster = f'<div class="ub-taster nurjs"><button type="button" data-pause="1" aria-pressed="true">{e(tr["mit"])}</button><button type="button" data-pause="0" aria-pressed="false">{e(tr["ohne"])}</button><button type="button" data-zeig>{e(tr["demo_zeig"])}</button></div>'
        satz = lambda n: (lambda h, p, q, u: f'<h3>{e(h)}</h3><p>{e(p)}{" " + quelle(q, u) if q else ""}</p>')(*tr['l'][n])
        aus.append(f"""<section class="band paper ub-tricks ub-braucht" id="tricks"><div class="inner"><h2 class="rv">{e(tr["h"])}</h2>
  <ol><li>{schiel}{satz(0)}</li><li>{streifen}{satz(1)}</li><li>{demo}<div>{satz(2)}<p class="nurjs">{e(tr["demo_p"])}</p>{taster}</div></li></ol></div></section>""")

        # Ausdrucken
        paarblatt = lambda i, k, zahl='': f'<span><img src="{bild(i, k)}" alt="" width="240" height="180" loading="lazy">{zahl}</span>'
        ringe = '<svg viewBox="0 0 1600 1200" aria-hidden="true">' + ''.join(f'<ellipse cx="{q[0] + q[2] // 2}" cy="{q[1] + q[3] // 2}" rx="{q[2] // 2 + 26}" ry="{q[3] // 2 + 26}"/>' for q in [u[2][0] for u in S[erster[0]]['u'] if u[0] == 'laterne']) + '</svg>'
        aus.append(f"""<section class="band ub-druck" id="drucken"><div class="inner zwei"><div><h2 class="rv">{e(dr["h"])}</h2><p class="lead rv">{e(dr["p"])}</p>
  <fieldset class="ub-papier nurjs"><legend>{e(dr["papier"])}</legend><label><input type="radio" name="papier" value="a4" checked><span>{e(dr["a4"])}</span></label><label><input type="radio" name="papier" value="letter"><span>{e(dr["letter"])}</span></label></fieldset>
  <p class="tknopf nurjs"><button type="button" class="btn big" data-tat="pdf">{e(dr["knopf"])}</button></p><p class="ub-sagt nurjs" role="status"></p><p class="ub-klein">{e(dr["klein"])}</p></div>
  <div class="ub-blaetter rv" role="img" aria-label="{e(dr["alt"])}"><div><b>{e(br["h"])}</b>{"<u></u>" * 11}</div><div><b>{e(ra[1][1])}</b>{paarblatt(ra[1][0], '_k')}{paarblatt(ra[1][0], '_m')}</div><div><b>{e(erster[1])}</b>{paarblatt(erster[0], '_m')}{paarblatt(erster[0], '_k', ringe)}</div>
   <img class="ub-stift" src="{B}bild/stift.webp" alt="" width="600" height="48" loading="lazy"></div></div></section>""")

        # 1930: das Blinkgerät mit den echten Sternen
        fr = pl['frau_q']
        aus.append(f"""<section class="band ub-planet ub-braucht" id="planet"><div class="inner"><h2 class="rv">{e(pl["h"])}</h2><div class="zwei">{"".join(f'<p class="rv">{e(p)}</p>' for p in pl["p"])}</div>
  <p class="ub-quellen">{" · ".join(quelle(*q) for q in pl["q"])}</p>
  <div class="ub-auf nurjs"><h3>{e(pl["auf_h"])}</h3><p>{e(pl["auf"])}</p><div class="ub-komp"></div></div>
  <div class="ub-frau"><h3>{e(pl["frau_h"])}</h3><p>{e(pl["frau"])} {quelle(*fr)}</p></div></div></section>""")

        jahre = ''.join(f'<li class="rv"><b>{e(j)}</b><p>{e(p)} {quelle(q, u)}</p></li>' for j, p, q, u in al['l'])
        aus.append(f"""<section class="band paper ub-alt" id="geschichte"><div class="inner"><h2 class="rv">{e(al["h"])}</h2><ol class="zeit">{jahre}</ol></div></section>""")

        # Lösungen: beide Aufnahmen mit Nummern, darunter die Liste
        def raum(r):
            i, name, _, u = r; st = S[i]; f = 'a' if st['basis'] == 1 else 'b'
            nr = '<svg viewBox="0 0 1600 1200" aria-hidden="true">' + ''.join(f'<circle cx="{q[0] + q[2] // 2}" cy="{q[1] + q[3] // 2}" r="36"/><text x="{q[0] + q[2] // 2}" y="{q[1] + q[3] // 2 + 16}">{n + 1}</text>' for n, x in enumerate(st['u']) for q in x[2]) + '</svg>'
            zwei = ''.join(f'<figure><span><img src="{bild(i)}" alt="" width="1600" height="1200" loading="lazy">{f"""<img src="{bild(i, "_f")}" alt="" width="1600" height="1200" loading="lazy">""" if x == f else ""}{nr}</span><figcaption>{e(z)}</figcaption></figure>' for x, z in (('a', s['abend']), ('b', s['morgen'])))
            zeilen = ''.join(f'<tr><th scope="row"><i>{n + 1}</i>{e(x[1])}</th><td>{e(x[2])}</td><td>{e(x[3])}</td></tr>' for n, x in enumerate(u))
            return f'<details><summary><h3>{e(name)}</h3></summary><div class="ub-lraum">{zwei}<table><thead><tr><th></th><th scope="col">{e(lo["abend"])}</th><th scope="col">{e(lo["morgen"])}</th></tr></thead><tbody>{zeilen}</tbody></table></div></details>'
        aus.append(f"""<section class="band ub-loes" id="loesung"><div class="inner"><h2 class="rv">{e(lo["h"])}</h2><p class="lead rv">{e(lo["p"])}</p>
  {"".join(raum(r) for r in ra)}<details><summary><h3>{e(lo["fall"])}</h3></summary><div class="ub-fall">{"".join(f"<p>{e(p)}</p>" for p in lo["fall_p"])}</div></details></div></section>""")

        n = LAND[l][0]; b = self.b
        aus.append(f"""<section class="band ub-ende" id="echt"><div class="inner zwei"><div><h2 class="rv">{e(en["h"])}</h2><p class="lead rv">{e(en["p"])}</p><p class="tknopf rv">{self.knopf({'id': 'suchbild', l: t}, l)}</p><p class="ub-klein">{e(t["klein"])}</p></div>
  <a class="ub-akte rv" href="../{b["slug"](l, n)}/"><img src="{R}{b["COVER"][n]}.webp" alt="" width="800" height="450" loading="lazy"><b>{e(b["txt"](l, n)["case_h"])}</b></a></div></section>""")
        return '\n'.join(aus) + f'\n<script src="{B}{l}/texte.js?v={STAND.get("suchbild/texte.js", 1)}" data-mehr="{STAND.get("suchbild/mehr.js", 1)}" data-druck="{STAND.get("suchbild/druck.js", 1)}" data-fall="{self.los(l, n)}" id="ub-texte"></script>'

    def umschlag(self, t, l):
        """Briefumschlag falten (lp/umschlag/): Karte und Papier wählen, zusehen, Schritt für Schritt in 3D mitfalten; darunter alle Faltungen mit Bild, Vorlagen und Größen. Ohne Skript stehen Standbilder und alle Schritte da."""
        b = self.b; d = next(x for x in self.D if x['id'] == 'umschlag'); B = R + 'lp/umschlag/'; u = t['ui']; dicht = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':')).replace('<', chr(92) + 'u003c')
        masse = lambda n, a, g: f'<label><span class="nurhoer">{e(u[a])}</span><input type="text" name="{n}" inputmode="decimal" autocomplete="off" maxlength="9"><i></i></label>' if g else ''
        eigen = lambda f, p: f'<div class="um-eigen" data-f="{f}" hidden>{masse(p + "b", "breite", 1)}<span aria-hidden="true">×</span>{masse(p + "h", "hoehe", 1)}</div>'
        arten = ''.join(f'<label data-a="{k}" class="geht" title="{e(n[1])}"><input type="radio" name="art" value="{k}"{" checked" if k == "tasche" else ""}>{d["svg"]["arten"][k]}<span>{e(n[0])}<span class="um-nicht"></span></span></label>' for k, n in t['arten'].items())
        proben = ''.join(f'<label title="{e(n)}" style="--x:{i * 100 / (len(t["muster"]) - 1):.2f}%;--r:{(-4, 3, -2, 5, -3, 2, -5)[i]}deg"><input type="radio" name="muster" value="{k}"{" checked" if not i else ""}><span></span><span class="nurhoer">{e(n)}</span></label>' for i, (k, n) in enumerate(t['muster'].items()))
        vorab = lambda k: '<option value="%s">%s</option>' % (d['svg']['vorlage']['start'][l][k][0], e(d['svg']['vorlage']['start'][l][k][1]))   # steht da, bis das Skript die ganze Liste einsetzt
        us = '_us' if l == 'en' else ''   # das Startbild zeigt schon, was vorgewählt ist
        aus = [f"""<section class="um-tisch" id="falten" style="--m:url({B}proben.webp);--t:url({B}tisch.webp)">
  <div class="um-kopf"><h1>{e(t["h1"])}</h1><p class="lead">{e(t["lead"])}</p></div>
  <div class="um-buehne"><picture><source media="(max-width:899px)" srcset="{B}start_h{us}.webp"><img src="{B}start_q{us}.webp" alt="{e(u["alt"])}" width="1600" height="912" fetchpriority="high"></picture><canvas class="um-leinwand" aria-hidden="true"></canvas><div class="um-zeichnung" aria-hidden="true"></div><svg class="um-zeichen" aria-hidden="true"></svg><button type="button" class="um-griff" aria-label="{e(u["ziehen"])}" hidden></button></div>
  <div class="um-frei"></div>
  <div class="um-werk">
    <form class="um-wahl nurjs" novalidate autocomplete="off">
      <div class="um-rahmen">
        <div class="um-feld"><label for="um-was">{e(u["was"])}</label><select id="um-was">{vorab("was")}</select>{eigen("was", "w")}</div>
        <div class="um-feld"><label for="um-papier">{e(u["papier"])}</label><select id="um-papier">{vorab("papier")}</select>{eigen("papier", "p")}</div>
        <div class="um-sechs"><fieldset class="um-arten"><legend>{e(u["art"])}</legend>{arten}</fieldset><fieldset class="um-einheit"><legend>{e(u["mass"])}</legend><div><label><input type="radio" name="mass" value="cm"{"" if l == "en" else " checked"}>{e(u["cm"])}</label><label><input type="radio" name="mass" value="in"{" checked" if l == "en" else ""}>{e(u["zoll"])}</label></div></fieldset></div>
        <p class="um-urteil" role="status"></p>
      </div>
      <button type="submit" class="btn big um-start">{e(u["los"])}</button>
    </form>
    <div class="um-mit" hidden>
      <p class="um-nr"></p><h2 class="um-titel" tabindex="-1"></h2><p class="um-text" aria-live="polite"></p><p class="um-tipp">{e(u["ziehen"])}</p>
      <p class="um-namensfeld" hidden><label>{e(u["name"])}<input type="text" maxlength="34" autocomplete="off" autocapitalize="words" placeholder="{e(u["name_ph"])}"></label></p>
      <p class="um-knoepfe"><button type="button" class="btn big um-vor">{e(u["weiter"])}</button><button type="button" class="btn ghost um-zur">{e(u["zurueck"])}</button><button type="button" class="btn ghost um-noch">{e(u["nochmal"])}</button></p>
      <ol class="um-leiste"></ol>
      <button type="button" class="um-zurwahl">{e(u["ende"])}</button>
    </div>
    <noscript><p class="um-ohnejs">{e(u["ohnejs"])}</p></noscript>
  </div>
  <fieldset class="um-proben nurjs"><legend class="nurhoer">{e(u["muster"])}</legend>{proben}</fieldset>
</section>"""]
        # ---------- Sprungleiste und die vier Anleitungen zum Lesen
        aus.append(f'<nav class="um-sprung" aria-label="{e(t["sprung_h"])}"><ul>' + ''.join(f'<li><a href="#{k}">{e(n)}</a></li>' for k, n in t['sprung'].items()) + '</ul></nav>')
        A = t['anl']; bilder = {'tasche': ['us_tasche%d' % i if l == 'en' else 'tasche%d' % i for i in range(1, 5)], 'origami': ['origami%d' % i for i in range(1, 7)], 'klassisch': ['klassisch%d' % i for i in range(1, 5)], 'schloss': [f'../{l}/brief1', 'brief2', 'schloss1', 'schloss2', 'schloss3', 'schloss4']}
        wahl = {'tasche': ('us57', 'letter') if l == 'en' else ('a6', 'a4'), 'origami': ('gift', 'letter' if l == 'en' else 'a4'), 'klassisch': ('usa2', 'letter') if l == 'en' else ('a6', 'a4'), 'schloss': ('us57', 'letter') if l == 'en' else ('a6', 'a4')}
        def anleitung(k, anker):
            m = A[k]; stufen = ''.join(f'<li><img src="{B}b/{q}.webp" alt="{e(A["bild"].replace("{h}", m["h"]).replace("{n}", str(i + 1)).replace("{t}", s[0]))}" width="560" height="560" loading="lazy" decoding="async"><div><h3><span>{i + 1}</span>{e(s[0])}</h3><p>{e(s[1])}</p></div></li>' for i, (q, s) in enumerate(zip(bilder[k], m['schritte']))).replace(f'{B}b/../', B)
            return f"""<article class="um-anl um-{len(m["schritte"])}" id="{anker}">
  <div class="um-anlkopf"><h2>{e(m["h"])}</h2><p>{e(m["p"])}</p><p class="nurjs"><button type="button" class="um-mit3d" data-a="{k}" data-w="{wahl[k][0]}" data-p="{wahl[k][1]}">{e(A["mit3d"])}</button></p></div>
  <ol>{stufen}</ol>
  <p class="um-rat">{e(m["tipp"])}</p>
</article>"""
        aus.append(f'<section class="um-brett" style="--t:url({B}tisch.webp)">' + '\n'.join(anleitung(k, a) for k, a in (('tasche', 'ohne-kleber'), ('origami', 'origami'), ('klassisch', 'mit-kleber'), ('schloss', 'papierschloss'))) + '</section>')
        # ---------- Vorlage zum Ausdrucken: eine Werkzeichnung auf der Blaupause
        v = t['vorl']; VB = d['svg']['vorlage']
        drucke = ''.join(f'<label title="{e(n[1])}"><input type="radio" name="druck" value="{k}"{" checked" if k == "ohne" else ""}>{d["svg"]["drucke"][k]}<span>{e(n[0])}</span></label>' for k, n in v['drucke'].items())
        aus.append(f"""<section class="um-vorlage um-blau" id="vorlage" style="--q:url({B}blau_q.webp)">
  <div class="um-vl">
    <div class="um-vlkopf"><h2>{e(v["h"])}</h2><p>{e(v["p"])}</p></div>
    <form class="um-vlform nurjs" novalidate autocomplete="off">
      <div class="um-rahmen">
        <div class="um-feld"><label for="um-vwas">{e(u["was"])}</label><select id="um-vwas">{vorab("vwas")}</select>{eigen("vorlage", "v")}</div>
        <div class="um-feld"><label for="um-vpapier">{e(v["papier"])}</label><select id="um-vpapier">{vorab("papier")}</select></div>
        <fieldset class="um-drucke"><legend>{e(v["druck"])}</legend>{drucke}</fieldset>
        <p class="um-druckwort">{e(v["drucke"]["ohne"][1])}</p>
        <p class="um-urteil" role="status">{e(VB["start"][l]["urteil"])}</p>
      </div>
    </form>
    <div class="um-blaetter">{VB["bild"][l]}</div>
    <div class="um-vlladen"><p class="um-vlknoepfe"><a class="btn big um-pdf" href="{B}{VB["pdf"][l]}" download>{e(v["pdf"])}</a><button type="button" class="btn ghost um-schnitt nurjs">{e(v["svg"])}</button></p><p class="um-vlhinweis">{e(v["hinweis"])}</p><p class="um-svgda" role="status"></p></div>
  </div>
  <ol class="um-vlschritte" aria-label="{e(v["bauen"])}">{"".join(f"<li>{e(x)}</li>" for x in v["blatt"]["innen1"])}</ol>
  <p class="um-rat um-vlrat">{e(v["rat"]).replace("[[beweis|", f'<a href="{R}lp/umschlag/{l}/{v["datei_beweis"]}.pdf" download>', 1).replace("]]", "</a>", 1)}</p>
</section>""")
        # ---------- Größentabelle mit maßstäblicher Zeichnung
        g = t['gr']; GR = VB['groessen'][l]; r0 = 'u' if l == 'en' else 'i'
        def blattkurz(n):   # „US Letter“ heißt am Handy nur „Letter“, „Carta (US Letter)“ nur „Carta“
            n = re.sub(r' \(.*\)$', '', n); us = re.match(r'US[ \u00a0](.+)$', n); return f'<i>US </i>{e(us[1])}' if us else e(n)
        def zeile(i, z):
            r = z['fest'] or r0; q = z[r]; P = t['papiere']; eng = lambda x: e(re.sub(r'(?<=\d) × (?=\d)', '\u00a0×\u00a0', re.sub(r'(?<=\w) (?=(?:[ABC]\d|DL)\b)|(?<=n\.º) (?=\d)|(?<=N°) (?=\d)', '\u00a0', x))); name = eng(z['name'])
            dat = ''.join(f' data-{k}="{w}"' for k, w in (('k', z['id']), ('m', ','.join(str(x) for x in z['m'])), ('b', z['b']), ('h', z['h']), ('u', g['umschlag_id'][i]), ('bi', z['i']['blatt']), ('bu', z['u']['blatt']), ('pi', z['i']['pdf']), ('pu', z['u']['pdf']), ('ti', z['i']['teile']), ('tu', z['u']['teile']), ('fest', z['fest'])) if w)
            pdf = f'<a href="{B}{q["pdf"]}" download aria-label="{e(g["vorlage"].replace("{was}", z["name"]))}">PDF</a> <small>{e(g["zwei"] if q["teile"] > 1 else g["ein"])}</small>' if q['pdf'] else ''
            return f'<tr{"" if i else " class=an"}{dat}><th scope="row"><b>{name}</b> <span>{e(z["mass"])}</span></th><td><b>{eng(z["umschlag"])}</b> <span>{e(z["ab"])}</span></td><td class="um-grblatt">{blattkurz(P[q["blatt"]])}</td><td class="um-grpdf">{pdf}</td></tr>'
        g = dict(g, umschlag_id=[x[1] for x in g['zeilen']])
        aus.append(f"""<section class="um-groessen um-blau" id="groessen" style="--q:url({B}blau_q.webp)">
  <div class="um-grkopf"><h2>{e(g["h"])}</h2><p>{e(g["p"])}</p></div>
  <div class="um-grlage">
    <div class="um-grbild">{GR["svg"]}</div>
    <table class="um-grtab"><thead><tr>{"".join(f'<th scope="col">{e(x)}</th>' for x in g["spalten"])}</tr></thead><tbody>{"".join(zeile(i, z) for i, z in enumerate(GR["zeilen"]))}</tbody></table>
  </div>
  <p class="um-rat um-vlrat">{e(g["post"]).replace("[[", f'<a href="{e(g["post_url"])}" rel="noopener">').replace("]]", "</a>")}</p>
</section>""")
        # ---------- Brief falten: Drittel, Zickzack, Viertel
        f = t['bf']; FP = VB['briefplan'][l]; anker = lambda x: re.sub(r'\[\[(#[\w\u2060-]+)\|([^\]]+)\]\]', lambda m: '<a href="' + m[1].replace('\u2060', '') + '">' + m[2] + '</a>', e(x))
        def falz(k):
            q = f['arten'][k]; return f"""<article class="um-bf" id="{k}">
  <h3>{FP["zeichen"][k]}<span>{e(q["h"])}</span></h3>
  <div class="um-bfbild">{FP[k]}<img src="{B}{l}/falz_{k}.webp" alt="{e(q["bild"])}" width="640" height="640" loading="lazy" decoding="async"></div>
  <ol>{"".join(f"<li>{e(x)}</li>" for x in q["schritte"])}</ol>
  <p>{anker(q["p"])}</p>
  <p class="nurjs"><button type="button" class="um-mit3d" data-a="{k}">{e(A["mit3d"])}</button></p>
</article>"""
        aus.append(f"""<section class="um-brett um-briefe" id="brief" style="--t:url({B}tisch.webp)">
  <div class="um-bfkopf"><h2>{e(f["h"])}</h2><p>{e(f["p"])}</p></div>
  <div class="um-bfdrei">{"".join(falz(k) for k in f["arten"])}</div>
  <p class="um-rat um-bfrat"><svg viewBox="0 0 92 54" aria-hidden="true"><path d="M8 12C30 3 62 5 76 10c11 4 11 13 0 15-18 4-42 0-58 4-12 3-12 13 0 16 20 5 44 4 66-2"/></svg><span>{e(f["rat"])}</span></p>
</section>""")
        # ---------- Letterlocking: Geschichte als Leporello
        ge = t['ge']; QU = (('Atlas Obscura', 'https://www.atlasobscura.com/articles/what-did-people-do-before-envelopes-letterlocking'), ('NPR', 'https://www.npr.org/2021/12/14/1062790520/mary-queen-of-scots-letterlocking-spiral-lock'), ('Nature Communications', 'https://www.nature.com/articles/s41467-021-21326-w'), ('USPS', 'https://news.usps.com/2017/05/09/signed-sealed-delivered'), ('Library of Congress', 'https://blogs.loc.gov/inside_adams/2025/12/the-envelope/'), ('National Postal Museum', 'https://postalmuseum.si.edu/remembering-the-dead'), ('Mental Floss', 'https://www.mentalfloss.com/article/67304/patti-lyle-collins-super-sleuth-dead-letter-office'))
        def blatt(i, q):
            bild = f'<img src="{B}{q["bild"]}.webp" alt="{e(q["alt"])}" width="880" height="660" loading="lazy" decoding="async">' if q['bild'] else f'<span class="um-lpkuvert"><img src="{B}b/klassisch4.webp" alt="{e(q["alt"])}" width="560" height="560" loading="lazy" decoding="async"></span>'
            tun = f'<details class="um-raet"><summary>{e(q["frage"])}</summary><p>{e(q["loesung"])}</p><p>{re.sub(r"[[][[]([a-z]+)[|](.+?)[]][]]", lambda m: f'<a href="../{self.weg(m[1], l)}">{m[2]}</a>', e(q["mehr"]))}</p></details>' if q.get('frage') else ''
            if 'fall' in t and i == len(ge['falten']) - 1: tun += f'<p>{e(ge["ruf"])}</p><p class="nurjs"><a class="btn big" href="#fall">{e(ge["dienst"])}</a></p>'
            return f'<article>{bild}<div><b class="um-jahr">{q["jahr"]}</b><h3>{e(q["h"])}</h3><p>{e(q["p"])}</p>{tun}</div></article>'
        aus.append(f"""<section class="um-alt" id="geschichte">
  <div class="um-altkopf"><h2>{e(ge["h"])}</h2><div><p>{e(ge["p"])}</p><p class="nurjs"><button type="button" class="um-mit3d" data-a="schloss">{e(ge["knopf"])}</button></p></div></div>
  <div class="um-lepo">{"".join(blatt(i, q) for i, q in enumerate(ge["falten"]))}</div>
  <p class="um-altquellen">{e(ge["quellen"])} {", ".join(f'<a href="{u2}" rel="noopener" target="_blank">{n}</a>' for n, u2 in QU)}.</p>
</section>""")
        # ---------- Der kleine Fall: nur die Einladung, alles andere lädt der Knopf (fehlt, solange der Fall noch nicht fertig ist)
        fa = t.get('fall') or dict.fromkeys(('knopf', 'weiter', 'laedt', 'fehler'), ''); ziel = {'basis': B, 'v': STAND.get('umschlag/fall', 1), 'tag': '../' + self.weg('tag', l), 'akt': self.los(l, LAND[l][0]), 'los': fa['knopf'], 'weiter': fa['weiter'], 'laedt': fa['laedt'], 'fehler': fa['fehler']}
        if 'fall' in t: aus.append(f"""<section class="um-fall" id="fall" {" ".join(f'data-{k}="{e(str(w))}"' for k, w in ziel.items())}>
  <picture><source media="(max-width:599px)" srcset="{B}paket_h.webp"><img src="{B}paket_q.webp" alt="{e(fa["alt"])}" width="1920" height="1080" loading="lazy" decoding="async"></picture>
  <div class="um-falltext"><h2>{e(fa["h"])}</h2><p class="um-fallort">{e(fa["ort"])}</p><p>{e(fa["p"])}</p><p class="um-falltun nurjs"><button type="button" class="btn big uf-start">{e(fa["knopf"])}</button></p><p class="um-fallmeldung" role="status"></p><p class="um-fallklein">{e(fa["klein"])}. {e(ge["klein"])}</p><noscript><p>{e(fa["ohnejs"])}</p></noscript></div>
</section>""")
        vorl = {k: w for k, w in v.items() if k not in ('h', 'p', 'papier', 'druck', 'bauen', 'rat', 'dateien', 'hinweis', 'blattname', 'pdf', 'svg')}
        fertig = {f'{k}|{q[0]}|ohne': q[1] for k, x in VB['dateien'][l].items() for q in x}
        daten = {'ui': {k: v for k, v in u.items() if k not in ('alt', 'was', 'papier', 'art', 'muster', 'mass', 'ohnejs', 'name', 'ziehen')}, 'arten': t['arten'], 'inhalt': t['inhalt'], 'gruppen': t['gruppen'], 'namen': t['namen'], 'papiere': t['papiere'], 'schritte': t['schritte'], 'brief': t['brief'], 'bogen': t['bogen'], 'geschaeft': t['geschaeft'], 'huelle': t['huelle'], 'gegenden': t['gegenden'], 'vorl': vorl, 'gr': {k: g[k] for k in ('falte', 'ein', 'zwei')}, 'fertig': {'zoll': l == 'en', 'basis': B, 'pdf': fertig}, 'bilder': {'T': B + 'tisch.webp', 'G': R + 'lp/falt/papier.webp'}}
        return '\n'.join(aus) + f'\n<script type="application/json" id="um-daten">{dicht(daten)}</script>'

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
    <p class="rant nurjs" role="status" data-ja="{e(t["ja"])}">{e(f.get("tipp", t["tipp"]))}</p><button class="rknapp nurjs" type="button" data-auf>{e(t["auf"])}</button>
    <details class="rloes"><summary>{e(t["loes"])}</summary><p>{e(f["loes"])}</p></details></div>
</div></section>'''
        tipps = ''.join(f'<div class="rv"><h3>{e(h)}</h3><p>{e(p)}</p></div>' for h, p in t['tipps']); tag, zw = next(x for x in self.D if x['id'] == 'tag')[l]['auf_raetsel'], next(x for x in self.D if x['id'] == 'schwer')[l]
        return ''.join(fall(f, RAETSEL_BILD[i], i + 1) for i, f in enumerate(t['faelle'])) + f'''
<section class="band rende" hidden data-satz="{e(t["ende"])}"><p></p><a class="btn big" href="{self.los(l)}">{e(t["ende_btn"])}</a></section>
<section class="band paper"><div class="inner"><h2 class="rv">{e(t["tipps_h"])}</h2><div class="rtipps">{tipps}</div></div></section>
<section class="band"><div class="inner zwei rtag"><a class="rv" href="../{self.weg("tag", l)}" tabindex="-1" aria-hidden="true"><img src="{R}lp/tag/titel.webp" alt="" width="1280" height="720" loading="lazy"></a><div class="rv"><h2>{e(tag[0])}</h2><p class="lead">{e(tag[1])}</p><p class="tknopf"><a class="btn" href="../{self.weg("tag", l)}">{e(tag[2])}</a> <a class="btn ghost" href="../{zw["slug"]}/">{e(zw["fuss"])}</a> <a class="btn ghost" href="../{self.weg("einstein", l)}">{e(self.kurz("einstein", l))}</a> <a class="btn ghost" href="../{self.weg("brief", l)}">{e(self.kurz("brief", l))}</a> <a class="btn ghost" href="../{self.weg("logik", l)}">{e(self.kurz("logik", l))}</a></p></div></div></section>'''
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
        if d['id'] == 'schwer':
            g.append({'@type': 'ItemList', '@id': url + '#raetsel', 'name': t['h1'], 'numberOfItems': 12, 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': r['h'], 'url': f'{url}#r{i + 1}'} for i, r in enumerate(t['r'])]})
        if d['id'] == 'einstein':
            g.append({'@type': 'ItemList', '@id': url + '#raetsel', 'name': t['fuss'], 'numberOfItems': 5, 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': t['stufen'][s]['h'], 'url': f'{url}#r{i + 1}'} for i, s in enumerate(d['stufen'])]})
        if d['id'] == 'brief':
            g.append({'@type': 'ItemList', '@id': url + '#raetsel', 'name': t['kurz']['h'], 'numberOfItems': 12, 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': r[1], 'url': f'{url}#{r[0]}'} for i, r in enumerate(t['kurz']['r'])]})
        if d['id'] == 'logik':
            g.append({'@type': 'ItemList', '@id': url + '#raetsel', 'name': t['fuss'], 'numberOfItems': 6, 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': a['h'], 'url': f'{url}#abend-{i + 1}'} for i, a in enumerate(t['ab'])]})
        return b['ld'](g)
    def seite(self, d, l):
        b = self.b; t = d[l]; rel = lambda x: f'../../{x}/{d[x]["slug"]}/'
        inhalt = {'zuzweit': self.zuzweit, 'gruppe': self.gruppe_, 'druck': self.druck, 'wahr': self.wahr, 'hoer': self.hoer, 'tafel': self.tafel, 'raetsel': self.raetsel, 'sofort': self.sofort, 'fern': self.fern, 'valentin': self.valentin, 'tag': self.tag, 'hoeren': self.hoeren, 'flucht': self.flucht, 'schwer': self.schwer, 'einstein': self.einstein, 'brief': self.brief, 'siegel': self.siegel, 'rebus': self.rebus, 'suchbild': self.suchbild, 'plakat': self.plakat, 'zeitung': self.zeitung, 'folien': self.folien, 'geheim': self.geheim, 'sprache': self.sprache, 'jagd': self.jagd, 'schloss': self.schloss, 'logik': self.logik, 'fest': self.fest, 'falt': self.falt, 'umschlag': self.umschlag, 'geschenk': self.geschenk}[d['id']]
        c = b['common'](l, lambda x: self.url(d, x), rel)
        c.update({'R': R, 'ID': d['id'], 'BILD': d['bild'].replace('{l}', l), 'OGIMG': f'{b["BASE"]}/{d.get("og", d["bild"] + ".webp").replace("{l}", l)}', 'TITLE': e(t['title']), 'DESCRIPTION': e(t['description']), 'H1': e(t['h1']), 'LEAD': e(t['lead']),
                  'KNOPF': self.knopf(d, l), 'INHALT': inhalt(t, l), 'FAKTEN_H': e(t['fakten_h']), 'FAKTEN': ''.join(f'<div><dt>{e(x)}</dt><dd>{e(y)}</dd></div>' for x, y in t['fakten']),
                  'FAQ_H': e(t['faq_h']), 'TFAQ': '\n      '.join(f'<details{" open" if i == 0 else ""}><summary><h3>{e(q["q"])}</h3></summary><p>{e(q["a"])}</p></details>' for i, q in enumerate(t['faq'])),
                  'SCHLUSS_H': e(t['schluss_h']), 'PLAY_URL': b['PLAY_URL'], 'GPL_THEMA': b['play_knopf'](b['T'][l], 'themenseite', True), 'THEMEN_H': e(b['T'][l]['themen_h']), 'THEMEN': self.links(l, '../', d['id']), 'JSONLD': self.jsonld(d, l)})
        tpl = self.tpl
        if d['id'] == 'geschenk':   # eigener Kopf mit Gutschein und Namensfeld, eigene Gestaltung und Bedienung
            tpl = re.sub(r'<section class="tkopf">.*?</section>', lambda m: self.geschenkkopf(t, l), tpl, count=1, flags=re.S)
            for x, y in (('<link rel="preload" href="{{R}}{{BILD}}.webp" as="image" fetchpriority="high">\n', ''), ('lp/thema.css?v=1">', 'lp/thema.css?v=1">\n<link rel="stylesheet" href="{{R}}lp/geschenk.css?v=2">'), ('<script src="{{R}}lp/zaehl.js"', '<script src="{{R}}lp/geschenk.js?v=2"></script>\n<script src="{{R}}lp/zaehl.js"')):
                assert tpl.count(x) == 1, x
                tpl = tpl.replace(x, y)
        out = b['fill'](tpl, l, c)
        if d.get('og'): out = out.replace(f'<meta property="og:image" content="{c["OGIMG"]}">', f'<meta property="og:image" content="{c["OGIMG"]}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">')
        if d['id'] in WERKZEUG:   # eigenes Werkzeug: eigene Stile und Skripte, bei tafel und sofort beginnt die Seite damit
            i = d['id']; js = f'<script src="{R}lp/{i}.js?v={STAND.get(i + ".js", 1)}"></script>'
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
        if d['id'] == 'schwer':   # die Seite beginnt mit dem ersten Rätsel auf dem Schreibtisch
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{R}img/tisch_h.webp" as="image" media="(max-width:700px)">\n<link rel="preload" href="{R}img/tisch_g.webp" as="image" media="(min-width:701px)">', out, count=1)
        if d['id'] == 'einstein':   # die Seite beginnt mit der Gasse
            satz = ', '.join(f'{R}lp/einstein/nacht_{w}.webp {w}w' for w in (800, 1200, 1600))
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{R}lp/einstein/nacht_1200.webp" as="image" imagesrcset="{satz}" imagesizes="{EINSTEIN_BREIT}" fetchpriority="high">', out, count=1)
        if d['id'] in ('brief', 'siegel'):   # beide beginnen mit einem eigenen Kopf
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); hin = lambda n, k: f'<link rel="preload" href="{R}lp/brief/{n[0][0]}.webp" as="image" imagesrcset="{", ".join(f"{R}lp/brief/{x}.webp {w}w" for x, w in n)}" imagesizes="100vw" media="{k}" fetchpriority="high">'
            out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>\n', (hin([('hoch_760', 760), ('hoch_1080', 1080)], '(max-width:899px) and (min-height:501px),(max-width:639px)') + '\n' + hin([('titel_1100', 1100), ('titel_1600', 1600)], ZWEISPALTIG) + '\n') if d['id'] == 'brief' else '', out, count=1)
        if d['id'] in ('siegel', 'falt'):   # auch auf den Briefseiten wird [[ziel|Text]] zum Verweis, in den strukturierten Daten bleibt nur der Text
            out = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + re.sub(r'\[\[\w+\|([^\]]+)\]\]', r'\1', m[2]) + m[3], out, flags=re.S); out = re.sub(r'\[\[(\w+)\|([^\]]+)\]\]', lambda m: f'<a href="../{self.weg(m[1], l)}">{m[2]}</a>', out)
        if d['id'] == 'umschlag':   # die Seite beginnt mit dem Papier auf dem Schreibtisch; [[ziel|Text]] in den Texten wird zum Verweis
            us = '_us' if l == 'en' else ''; out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{R}lp/umschlag/start_h{us}.webp" as="image" media="(max-width:899px)" fetchpriority="high"><link rel="preload" href="{R}lp/umschlag/start_q{us}.webp" as="image" media="(min-width:900px)" fetchpriority="high">', out, count=1)
            out = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + re.sub(r'\[\[#?\w+\|([^\]]+)\]\]', r'\1', m[2].replace('\u2060', '')) + m[3], out, flags=re.S); out = re.sub(r'\[\[(#?\w+)\|([^\]]+)\]\]', lambda m: f'<a href="{m[1] if m[1][0] == "#" else "../" + self.weg(m[1], l)}">{m[2]}</a>', out)
            h2 = f'<h2 class="rv">{e(d[l]["schluss_h"])}</h2>'; assert out.count(h2) == 1; out = out.replace(h2, h2 + f'\n  <p class="lead rv">{e(d[l]["schluss_p"])}</p>')
        if d['id'] == 'falt':   # die Seite beginnt mit dem gefalteten Brief auf dem Tisch
            hin = lambda n, k: f'<link rel="preload" href="{R}lp/falt/{l}/{n[0][0]}.webp" as="image" imagesrcset="{", ".join(f"{R}lp/falt/{l}/{x}.webp {w}w" for x, w in n)}" imagesizes="100vw" media="{k}" fetchpriority="high">'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin([('start_h_800', 800), ('start_h_1200', 1200)], '(max-width:859px)') + '\n' + hin([('start_q_1200', 1200), ('start_q_1800', 1800)], '(min-width:860px) and (min-aspect-ratio:301/200)') + '\n' + hin([('start_m_1440', 1440)], '(min-width:860px) and (max-aspect-ratio:3/2)'), out, count=1)
        if d['id'] == 'fest':   # die Seite beginnt mit dem gedeckten Tisch; [[ziel|Text]] in den Texten wird zum Verweis
            hin = lambda n, k: f'<link rel="preload" href="{R}lp/fest/{l}/{n[0][0]}.webp" as="image" imagesrcset="{", ".join(f"{R}lp/fest/{l}/{x}.webp {w}w" for x, w in n)}" imagesizes="100vw" media="{k}" fetchpriority="high">'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin([('tisch_h_800', 800), ('tisch_h_1200', 1200)], FEST_HOCH) + '\n' + hin([('tisch_1280', 1280), ('tisch_1920', 1920)], '(min-aspect-ratio:501/400) and (min-width:860px),(min-aspect-ratio:501/400) and (max-height:500px)'), out, count=1)
            ziel = lambda m: f'<a href="{self.gruppe(l) if m[1] == "tisch" else "../" + b["slug"](l, int(m[1][4:])) + "/" if m[1].startswith("fall") else "../" + self.weg(m[1], l)}">{m[2]}</a>'
            out = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + re.sub(r'\[\[\w+\|([^\]]+)\]\]', r'\1', m[2]) + m[3], out, flags=re.S); out = re.sub(r'\[\[(\w+)\|([^\]]+)\]\]', ziel, out)
        if d['id'] == 'logik':   # die Seite beginnt mit der Runde im Kerzenlicht
            hin = lambda n, k: f'<link rel="preload" href="{R}lp/logik/{n[0][0]}.webp" as="image" imagesrcset="{", ".join(f"{R}lp/logik/{x}.webp {w}w" for x, w in n)}" imagesizes="100vw" media="{k}" fetchpriority="high">'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin([('saal_h_760', 760), ('saal_h_1080', 1080)], '(max-aspect-ratio:4/5)') + '\n' + hin([('saal_1100', 1100), ('saal_1600', 1600)], '(min-aspect-ratio:4/5)'), out, count=1)
        if d['id'] == 'schloss':   # die Seite beginnt mit der Kiste am Empfang
            B = f'{R}lp/schloss/bild/'; hin = lambda x, n, k, s: f'<link rel="preload" href="{B}{x}_{n[0]}.webp" as="image" imagesrcset="{", ".join(f"{B}{x}_{w}.webp {w}w" for w in n)}" imagesizes="{s}" media="{k}" fetchpriority="high">'
            hochkant = '(max-width:899.9px) and (min-height:500.1px),(max-aspect-ratio:124/100),(max-height:500px) and (max-aspect-ratio:299/200)'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin('kiste', (760, 1144), hochkant, 'max(100vw, 42svh)') + '\n' + hin('empfang', (1280, 1920, 2560), SCHLOSS_QUER, '100vw'), out, count=1)
        if d['id'] == 'zeitung':   # die Seite beginnt mit der laufenden Presse
            B = f'{R}lp/zeitung/'; out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S)
            out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{B}bild/presse.webp" as="image" fetchpriority="high">', out, count=1)
        if d['id'] == 'plakat':   # die Seite beginnt mit der Wand und dem fertigen Beispiel
            B = f'{R}lp/plakat/{l}/west'; out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S)
            out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{B}.webp" as="image" imagesrcset="{B}.webp 640w, {B}_gross.webp 1000w" imagesizes="{PLAKAT_BREIT}" fetchpriority="high">', out, count=1)
        if d['id'] == 'suchbild':   # die Seite beginnt mit dem ersten Bildpaar: Grundbild und Flicken
            B = f'{R}lp/suchbild/bild/{t["raeume"][0][0]}'; out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S)
            out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{B}.webp" as="image" fetchpriority="high">\n<link rel="preload" href="{B}_f.webp" as="image">', out, count=1)
        if d['id'] == 'rebus':   # die Seite beginnt mit der ersten Karte im Schmuckkasten
            B = f'{R}lp/rebus/bild/'; hin = lambda x, n, k, s: f'<link rel="preload" href="{B}{x}_{n[0]}.webp" as="image" imagesrcset="{", ".join(f"{B}{x}_{w}.webp {w}w" for w in n)}" imagesizes="{s}" media="{k}" fetchpriority="high">'
            hochkant = '(max-width:899.9px) and (min-height:500.1px),(max-aspect-ratio:124/100),(max-height:500px) and (max-aspect-ratio:299/200)'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin('kasten', (760, 1144), hochkant, '100vw') + '\n' + hin('tisch', (1280, 1600, 1984), REBUS_QUER, 'max(100vw, 178svh)'), out, count=1)
        if d['id'] == 'sprache':   # die Seite beginnt mit dem Übersetzer im Fernsprechamt
            B = f'{R}lp/sprache/'; out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S)
            out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{B}bild/amt_h.webp" as="image" media="(max-width:899px)" fetchpriority="high"><link rel="preload" href="{B}bild/amt.webp" as="image" media="(min-width:900px)" fetchpriority="high">', out, count=1)
            out = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + re.sub(r'\[\[#?\w+\|([^\]]+)\]\]', r'\1', m[2]) + m[3], out, flags=re.S); out = re.sub(r'\[\[(#?\w+)\|([^\]]+)\]\]', lambda m: f'<a href="{m[1] if m[1][0] == "#" else "../" + self.weg(m[1], l)}">{m[2]}</a>', out)   # [[ziel|Text]] in den Antworten wird zum Verweis
            h2 = f'<h2 class="rv">{e(d[l]["schluss_h"])}</h2>'; assert out.count(h2) == 1; out = out.replace(h2, h2 + f'\n  <p class="lead rv">{e(d[l]["schluss_p"])}</p>')
        if d['id'] == 'geheim':   # die Seite beginnt mit der ersten Karte auf dem Tisch
            B = f'{R}lp/geheim/'; out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S)
            out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', f'<link rel="preload" href="{B}bild/zimmer_h.webp" as="image" media="(max-width:899px)" fetchpriority="high"><link rel="preload" href="{B}bild/zimmer.webp" as="image" media="(min-width:900px)" fetchpriority="high">', out, count=1)
            out = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', lambda m: m[1] + re.sub(r'\[\[#?\w+\|([^\]]+)\]\]', r'\1', m[2]) + m[3], out, flags=re.S); out = re.sub(r'\[\[(#?\w+)\|([^\]]+)\]\]', lambda m: f'<a href="{m[1] if m[1][0] == "#" else "../" + self.weg(m[1], l)}">{m[2]}</a>', out)   # [[ziel|Text]] in den Antworten wird zum Verweis
            h2 = f'<h2 class="rv">{e(d[l]["schluss_h"])}</h2>'; assert out.count(h2) == 1; out = out.replace(h2, h2 + f'\n  <p class="lead rv">{e(d[l]["schluss_p"])}</p>')
        if d['id'] == 'folien':   # die Seite beginnt mit dem Wohnzimmer und der Leinwand
            B = f'{R}lp/folien/bild/'; hin = lambda n, k, s: f'<link rel="preload" href="{B}{n[0][0]}.webp" as="image" imagesrcset="{", ".join(f"{B}{x}.webp {w}w" for x, w in n)}" imagesizes="{s}" media="{k}" fetchpriority="high">'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin([('abend_hoch_760', 760), ('abend_hoch', 1080)], FOLIEN_HOCH, FOLIEN_HOCH_B) + '\n' + hin([('abend_breit_1280', 1280), ('abend_breit', 1920), ('abend_breit_2560', 2560)], '(min-width:900px) and (min-aspect-ratio:1001/1000),(max-height:500px) and (min-aspect-ratio:1001/1000)', '100vw'), out, count=1)
        if d['id'] == 'jagd':   # die Seite beginnt mit dem dunklen Haus
            B = f'{R}lp/jagd/bild/'; hin = lambda n, g, s, k: f'<link rel="preload" href="{B}{n}_{g[0]}.webp" as="image" imagesrcset="{", ".join(f"{B}{n}_{w}.webp {w}w" for w in g)}" imagesizes="{s}" media="{k}" fetchpriority="high">'
            out = re.sub(r'<section class="tkopf">.*?</section>\n', '', out, count=1, flags=re.S); out = re.sub(r'<link rel="preload" href="[^"]*" as="image"[^>]*>', hin('nacht_hoch', (820, 1296), '100vw', JAGD_HOCH) + '\n' + hin('nacht_breit', (1280, 1920, 2688), '87vw', JAGD_BREIT), out, count=1)
        if d['id'] == 'siegel':   # die Linkvorschau spricht die Person an, die den Brief bekommt
            for k, v in (('title', t['og_titel']), ('description', t['og_text'])): out = re.sub(rf'(<meta property="og:{k}" content=")[^"]*', lambda m: m[1] + e(v), out, count=1)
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
