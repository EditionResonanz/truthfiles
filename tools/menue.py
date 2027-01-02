"""Menü der Website: ein Knopf im Kopf, dahinter ein Blatt mit allen Inhalten (lp/menue/). Wird von tools/build.py und tools/seiten.py benutzt.

Das Menü öffnet sich nur auf Tippen. Einstieg, Wachtmeister und Mutter bleiben, wie sie sind; während ihrer Szene ist der Knopf weg (lp/menue/menue.css).
Texte: Schlüssel „menue“ in src/i18n/xx.json. Die Namen der Themenseiten sind dieselben wie in der Fußzeile (fuss in src/themen/).
Neue Themenseite: ihre id in GRUPPEN eintragen, sonst bricht der Bau ab.
"""
import html, re
from datetime import date

FASSUNG = 2   # bei jeder Änderung an lp/menue/menue.css oder menue.js hochzählen
GRUPPEN = (('zusammen', ('zuzweit', 'fern', 'gruppe', 'fest', 'druck', 'plakat', 'zeitung', 'folien', 'jagd')),
           ('raetseln', ('tag', 'flucht', 'schloss', 'sofort', 'raetsel', 'schwer', 'einstein', 'logik', 'geheim', 'sprache', 'rebus', 'suchbild', 'tafel')),
           ('schenken', ('geschenk', 'siegel', 'falt', 'umschlag', 'brief', 'valentin')),
           ('hoeren', ('hoer', 'hoeren')),
           ('ueber', ('wahr',)))
SPIEL = {1: 'spiel.html', **{n: f'fall{n}/' for n in range(2, 7)}}
e = lambda s: html.escape(s, quote=True)

# Für das Änderungsdatum in der Sitemap zählt das Menü nicht mit (stand() in tools/build.py)
OHNE = re.compile(r'(?s)\n?<link[^>]*lp/menue/[^>]*>|\n? *<button[^>]*\bmknopf\b.*?</button>|\n?<dialog class="mblatt".*?</dialog>|\n?<script[^>]*lp/menue/[^>]*></script>')

def css(R): return f'<link rel="stylesheet" href="{R}lp/menue/menue.css?v={FASSUNG}">'

def knopf(t, lose=False):
    return f'<button type="button" class="mknopf{" lose" if lose else ""}" data-tf-menue aria-haspopup="dialog"><i aria-hidden="true"></i><span>{e(t["menue"]["knopf"])}</span></button>'

def blatt(b, l, vor, app=False):
    """Knopf für unterwegs, Blatt und Skript, ans Ende der Seite. vor ist der Weg zum Sprachordner: '' auf der Startseite, sonst '../'.
    app=True ist der Eingang der App (Play Store): Die Fälle öffnen gleich das Spiel wie in der Auswahl dort, der Verweis auf Google Play
    und die Geschenkseite (Gutscheine gibt es nur im Browser) fehlen."""
    from kontakt_seiten import KONTAKT
    t = b['T'][l]; m = t['menue']; R = vor + '../'; TH = b['THEMEN']
    fehlt = {d['id'] for d in TH.D} ^ {i for _, ids in GRUPPEN for i in ids}
    assert not fehlt, f'Menü: Themenseiten ohne Platz in GRUPPEN: {fehlt}'
    orte = [re.sub(r' (?=\d{4}$)', ', ', t['case_meta'].split(' · ')[0].replace(',', ''))] + [x['ort'].replace(' · ', ', ') for x in t['more_cases']]
    spiel = lambda n: f'{R}{SPIEL[n]}?lang={l}' + ('&amp;quelle=app' if app else '')
    faelle = ''.join(f'<li><a href="{spiel(n) if app else vor + b["slug"](l, n) + "/"}" data-mfall="fall{n}" data-spiel="{spiel(n)}"><img src="{R}lp/menue/f{n}.webp" alt="" width="180" height="180" loading="lazy">'
                     f'<span><b>{e(b["txt"](l, n)["case_h"])}</b><small>{e(orte[n - 1])}</small></span><em>{e(t["buy_tag"])}</em></a></li>' for n in b['FAELLE'])
    li = lambda u, n, x='': f'<li><a href="{e(u)}"{x}>{e(n)}</a></li>'
    gruppen = ''
    for g, ids in GRUPPEN:
        zeilen = ''.join(li(vor + TH.weg(i, l), TH.kurz(i, l), ' data-mweb' if i == 'geschenk' else '') for i in ids if (i != 'valentin' or date.today() <= date(2027, 2, 14)) and not (app and i == 'geschenk'))
        if g == 'zusammen': zeilen = li(f'{b["GROUP_URL"]}?lang={l}', m['gruppe']) + zeilen
        if g == 'ueber':
            zeilen = li(vor + '#so', m['so']) + zeilen + li(vor + '#faq', m['faq']) + li(vor + '#neu', t['post_nav']) + li(f'{vor}{KONTAKT[l][0]}/', KONTAKT[l][1]) + ('' if app else li(b['PLAY_URL'], t['gplay'], ' class="gplay" rel="noopener"'))
        gruppen += f'<details class="mgr"><summary>{e(m[g])}</summary><ul>{zeilen}</ul></details>'
    sprachen = ''.join(f'<a href="#" lang="{x}" hreflang="{x}" data-msprache="{x}">{e(b["T"][x]["name"])}</a>' for x in b['LANGS'])
    recht = f'<a href="{e(t["imprint_url"])}">{e(t["imprint"])}</a><a href="{e(t["privacy_url"])}">{e(t["privacy"])}</a>'
    return f'''{knopf(t, True)}
<dialog class="mblatt" aria-labelledby="mtitel" data-lang="{l}" data-geloest="{e(m["geloest"])}" data-begonnen="{e(m["begonnen"])}" data-frei="{e(t["owned"])}">
<div class="mkopf"><h2 id="mtitel">{e(m["alles"])}</h2><button type="button" class="mzu">{e(m["zu"])}</button></div>
<div class="minhalt">
<a class="mweiter" href="{spiel(1)}" hidden><b>{e(m["weiter"])}</b><span></span></a>
<ul class="mfaelle">{faelle}</ul>
<div class="mgruppen">{gruppen}</div>
<div class="mfuss"><div class="mtat"><a href="{vor}#faelle" data-tf-kaufen>{e(t["kauf_h"])}</a><a href="{R}einloesen/?lang={l}" data-tf-einloesen>{e(m["code"])}</a></div>
<nav class="msprache" aria-label="{e(t["lang_label"])}">{sprachen}</nav><nav class="mrecht" aria-label="{e(m["recht"])}">{recht}</nav></div>
</div>
</dialog>
<script src="{R}lp/menue/menue.js?v={FASSUNG}" defer></script>'''
