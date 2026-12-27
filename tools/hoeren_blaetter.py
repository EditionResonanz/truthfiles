"""Arbeitsblätter der Hörübungen als PDF, je Sprache eine Datei: lp/hoeren/<l>/<Name>.pdf, dazu das Vorschaubild blatt.webp.

Nur nötig, wenn sich Aufgaben oder Texte ändern (src/hoeren/<Ton>.json, src/themen/6_hoeren.json), danach tools/build.py laufen lassen.
Braucht Chrome (Pfad in CHROME), pdftoppm und die Python-Pakete segno (QR-Code) und Pillow.
Aufruf: python3 tools/hoeren_blaetter.py [Sprachen]"""
import html, io, json, os, re, subprocess, sys, tempfile
import segno
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); BASE = 'https://truthfiles.app'
CHROME = os.environ.get('CHROME', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
e = lambda s: html.escape(s, quote=False)
D = next(d for d in (json.load(open(os.path.join(ROOT, 'src', 'themen', f), encoding='utf-8')) for f in sorted(os.listdir(os.path.join(ROOT, 'src', 'themen')))) if d['id'] == 'hoeren')
H = json.load(open(os.path.join(ROOT, 'src', 'hoeren', D['ton'] + '.json'), encoding='utf-8'))
SEITE = {'en': '210mm 279mm'}   # passt auf A4 und auf Letter, die übrigen Sprachen A4

STIL = '''@page{size:%s;margin:0}*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:10.6pt/1.42 Inter,sans-serif;color:#1c140e;background:#fff}
.s{position:relative;width:210mm;height:%s;padding:11mm 15mm 0;overflow:hidden;break-after:page}.s:last-child{break-after:auto}
.kopf{display:flex;justify-content:space-between;align-items:baseline;border-bottom:.5mm solid #1c140e;padding-bottom:1.6mm}
.marke{font:400 12pt 'Playfair Display',serif}.marke i{font-style:italic}.marke b{font-weight:900;color:#8e1b1b}
.kopf span{white-space:nowrap}.linie{display:inline-block;width:52mm;border-bottom:.25mm solid #1c140e;margin:0 5mm 0 2mm}.linie.k{width:24mm;margin-right:0}
.wer{display:grid;grid-template-columns:25mm 1fr 25mm;gap:5mm;margin-top:3.6mm;align-items:start}
.wer img{display:block;width:25mm;height:30mm;object-fit:cover;object-position:50%% 14%%;border:.3mm solid #1c140e}
.wer h1{font:900 19pt/1.08 'Playfair Display',serif}.wer .r{font:11pt/1.3 'Special Elite',monospace;color:#5b4330;margin:.6mm 0 1.2mm}
.qr{text-align:center;font-size:8pt;line-height:1.2}.qr svg{display:block;width:25mm;height:25mm;margin-bottom:.8mm}
h2{font:900 13pt/1.2 'Playfair Display',serif;margin-top:3.6mm;color:#8e1b1b}
.f{margin-top:1.5mm;break-inside:avoid}.f p{font-weight:700}.f li{list-style:none;display:inline-flex;align-items:baseline;gap:2mm;width:100%%;padding-left:5mm}
.f li::before{content:"";flex:none;width:3.1mm;height:3.1mm;border:.3mm solid #1c140e;transform:translateY(.4mm)}
.prot{margin-top:1.4mm;font:11.6pt/var(--z,1.95) 'Special Elite',monospace}.prot p{padding-left:7mm;position:relative}.prot b{position:absolute;left:0;font-weight:400;color:#8e1b1b}.prot .q{color:#5b4330;line-height:1.45;padding-top:.8mm}
.wort{display:flex;align-items:center;gap:4mm;margin-top:3mm}.wort h2{margin:0;white-space:nowrap}.kast{display:flex;gap:1.6mm}.kast i{width:8.6mm;height:8.6mm;border:.4mm solid #1c140e;border-radius:50%%}.wort p{font-size:9.2pt;color:#5b4330}
.fuss{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;gap:6mm;font-size:7.6pt;line-height:1.3;color:#5b4330;border-top:.25mm solid #b9a788;padding-top:1.4mm}
.fuss b{white-space:nowrap;font-weight:600;color:#1c140e}
.l{margin-top:4.2mm;padding-bottom:3.6mm;border-bottom:.25mm solid #b9a788;break-inside:avoid}.l:last-of-type{border:0}.l h3{font:900 14pt/1.15 'Playfair Display',serif}.l h3 span{font:12pt 'Special Elite',monospace;color:#8e1b1b;margin-left:4mm}
.l .a{margin-top:1.2mm;font-size:10pt}.l .t{margin-top:1.4mm;font:10.4pt/1.42 'Special Elite',monospace}.l .t b{color:#a3171a;font-weight:400;text-decoration:underline;text-underline-offset:.8mm}
.l .u{margin-top:1.4mm;font-size:9.8pt;font-style:italic;color:#3d2d1f}.l .v{margin-top:1.6mm;font-size:9.4pt;columns:2;column-gap:8mm}.l .v div{break-inside:avoid}.l .v b{font-weight:600}
.titel{font:900 19pt/1.1 'Playfair Display',serif;margin-top:4mm}.ende{margin-top:4mm;font-weight:600}'''

def name(t, i): return t['namen'].get(i, H['leute'][i]['name'])
def getauscht(x, p, n, falsch):
    """Text einer Antwort: falsch = wie im Protokoll vertippt, sonst mit den richtigen Wörtern hervorgehoben."""
    w = [e(v) for v in x['w']]
    for f in p['fehler']:
        if f['t'] == n:
            a, _, z = re.match(r'^(\W*)(.*?)(\W*)$', x['w'][f['w']]).groups(); w[f['w']] = a + e(f['f']) + z if falsch else f'<b>{e(x["w"][f["w"]])}</b>'
    return ' '.join(w)
def bild(i):
    im = Image.open(os.path.join(ROOT, 'lp', 'lebend', f'fall{H["leute"][i]["fall"]}', i + '.webp')).convert('RGB').resize((450, 600), Image.LANCZOS)
    o = io.BytesIO(); im.save(o, 'JPEG', quality=80); import base64; return 'data:image/jpeg;base64,' + base64.b64encode(o.getvalue()).decode()
def qr(u):
    o = io.BytesIO(); segno.make(u, error='m').save(o, kind='svg', border=0, xmldecl=False, svgns=True, omitsize=True); return o.getvalue().decode()

def blatt(l, nr, i):
    t = D[l]; q = t['pdf']; p = H['leute'][i]; rolle, lage, _ = t['leute'][i]; url = f'{BASE}/{l}/{t["slug"]}/#{i}'
    fragen = ''.join(f'<div class="f"><p>{n + 1}. {e(f["q"])}</p><ul>{"".join(f"<li>{e(a)}</li>" for a in f["a"])}</ul></div>' for n, f in enumerate(p['fragen']))
    prot = ''.join(f'<p class="q"><b>Q.</b>{e(x["q"])}</p><p><b>A.</b>{getauscht(x, p, n, True)}</p>' for n, x in enumerate(p['teile']))
    return f'''<section class="s"><div class="kopf"><div class="marke"><i>Truth</i> <b>Files</b></div><div><span>{e(q["name"])}<span class="linie"></span></span><span>{e(q["datum"])}<span class="linie k"></span></span></div></div>
<div class="wer"><img src="{bild(i)}" alt=""><div><h1>{e(q["titel"].format(n=nr))}: {e(name(t, i))}</h1><p class="r">{e(rolle)}, {e(t["ui"]["stufe"].format(s=p["stufe"]))}</p><p>{e(lage)}</p></div><div class="qr">{qr(url)}{e(q["hoer"])}</div></div>
<h2>A. {e(q["a"])}</h2><div lang="{D["ton"]}">{fragen}</div>
<h2>B. {e(q["b"])}</h2><p>{e(q["b_p"].format(n=len(p["fehler"])))}</p><div class="prot" lang="{D["ton"]}">{prot}</div>
<div class="wort"><h2>C. {e(q["c"])}</h2><div class="kast">{"<i></i>" * len(p["fehler"])}</div><p>{e(q["c_p"])}</p></div>
<div class="fuss"><span>{e(q["fuss"])}</span><b>truthfiles.app/{l}/{t["slug"]}</b></div></section>'''

def loesung(l, i, nr):
    t = D[l]; q = t['pdf']; p = H['leute'][i]; dp = '\u00a0: ' if l == 'fr' else ': '
    antw = ' '.join(f'{n + 1}. {e(f["a"][f["r"]])}' for n, f in enumerate(p['fragen']))
    return f'''<div class="l"><h3>{nr}. {e(name(t, i))}<span>{p["wort"]} ({e(p["sinn"][l])})</span></h3><p class="a" lang="{D["ton"]}"><strong>{e(q["antw"])}{dp}</strong>{antw}</p>
<div class="t" lang="{D["ton"]}">{" ".join(getauscht(x, p, n, False) for n, x in enumerate(p["teile"]))}</div>{"" if l == D["ton"] else f'<p class="u">{e(" ".join(x["ue"][l][1] for x in p["teile"]))}</p>'}<div class="v">{"".join(f"<div><b>{e(v['w'])}</b>{dp}{e(v[l])}</div>" for v in p["vok"])}</div></div>'''

def bauen(l):
    t = D[l]; q = t['pdf']; hoch = SEITE.get(l, '210mm 297mm').split()[1]
    fuss = f'<div class="fuss"><span>{e(q["fuss"])}</span><b>truthfiles.app/{l}/{t["slug"]}</b></div>'
    seiten = ''.join(blatt(l, n + 1, i) for n, i in enumerate(H['reihe']))
    for a in range(0, len(H['reihe']), 2):
        letzte = a + 2 >= len(H['reihe'])
        seiten += f'<section class="s"><div class="kopf"><div class="marke"><i>Truth</i> <b>Files</b></div><div>{e(t["h1"])}</div></div><p class="titel">{e(q["loes"])}</p>' + ''.join(loesung(l, i, a + n + 1) for n, i in enumerate(H['reihe'][a:a + 2])) + (f'<p class="ende">{e(q["ende"])}</p>' if letzte else '') + fuss + '</section>'
    # Zeilenabstand des Protokolls so weit, wie das Blatt es hergibt: Platz zum Schreiben über den Wörtern
    skript = '''<script>document.fonts.ready.then(()=>{for(const s of document.querySelectorAll('.s')){const p=s.querySelector('.prot'),f=s.querySelector('.fuss').getBoundingClientRect().top;const unten=()=>(s.querySelector('.wort')||[...s.children].at(-2)).getBoundingClientRect().bottom;
if(p){let z=2.5;do{z-=.02;p.style.setProperty('--z',z)}while(unten()>f-9&&z>1.5);s.dataset.z=z.toFixed(2)}if(unten()>f-4)document.title='ZU VOLL '+document.title}})</script>'''
    seite = f'<!DOCTYPE html><html lang="{l}"><head><meta charset="utf-8"><title>{e(t["h1"])}</title><link rel="stylesheet" href="lp/fonts.css"><style>{STIL % (SEITE.get(l, "210mm 297mm"), hoch)}</style></head><body>{seiten}{skript}</body></html>'
    tmp = os.path.join(ROOT, f'_blatt_{l}.html'); open(tmp, 'w', encoding='utf-8').write(seite)
    ordner = os.path.join(ROOT, 'lp', 'hoeren', l); os.makedirs(ordner, exist_ok=True); ziel = os.path.join(ordner, q['datei'])
    try:
        with tempfile.TemporaryDirectory() as prof:
            gem = [CHROME, '--headless', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', f'--user-data-dir={prof}', '--virtual-time-budget=6000']
            dom = subprocess.run(gem + ['--dump-dom', 'file://' + tmp], capture_output=True, text=True, timeout=90).stdout
            if 'ZU VOLL' in dom.split('</title>')[0]: sys.exit(f'{l}: ein Blatt ist zu voll')
            subprocess.run(gem + ['--no-pdf-header-footer', f'--print-to-pdf={ziel}', 'file://' + tmp], capture_output=True, check=True, timeout=90)
            subprocess.run(['pdftoppm', '-r', '110', '-f', '1', '-l', '1', '-png', ziel, os.path.join(prof, 'b')], check=True)
            b = Image.open(os.path.join(prof, next(f for f in os.listdir(prof) if f.startswith('b-')))).convert('RGB'); b.resize((900, round(900 * b.height / b.width)), Image.LANCZOS).save(os.path.join(ordner, 'blatt.webp'), quality=80, method=6)
    finally: os.unlink(tmp)
    print(l, os.path.getsize(ziel), 'Bytes, Zeilenabstände', re.findall(r'data-z="([\d.]+)"', dom))

for l in sys.argv[1:] or [k for k in D if isinstance(D[k], dict)]: bauen(l)
