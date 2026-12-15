#!/usr/bin/env python3
"""Baut die Startseite von Truth Files in allen Sprachen.

Eine Vorlage (src/landing.html), je Sprache eine Textdatei (src/i18n/xx.json),
die Liste der veröffentlichten Sprachen in src/site.json.
Neue Sprache: src/i18n/de.json kopieren, übersetzen, Kürzel in site.json eintragen,
dann `python3 tools/build.py`. Ausgabe: /xx/index.html je Sprache, /index.html
(Sprachweiche), /sitemap.xml.
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = lambda *p: os.path.join(ROOT, 'src', *p)
site = json.load(open(src('site.json'), encoding='utf-8'))
LANGS = site['languages']; BASE = site['base']
T = {l: json.load(open(src('i18n', l + '.json'), encoding='utf-8')) for l in LANGS}
tpl = open(src('landing.html'), encoding='utf-8').read()
ref = T['de']
e = lambda s: html.escape(s, quote=True)

# Prüfen, dass jede Sprache alle Schlüssel und gleich lange Listen hat
problems = []
for l, t in T.items():
    for k, v in ref.items():
        if k not in t: problems.append(f'{l}: fehlt {k}')
        elif isinstance(v, list) and len(v) != len(t[k]): problems.append(f'{l}: {k} hat {len(t[k])} statt {len(v)} Einträge')
if problems: sys.exit('\n'.join(problems))

HTML_KEYS = {'true_h', 'board_h'}
ROTS = [-4, 3, -2, 2.5, -3, 4]

def jsonld(l):
    t = T[l]; url = f'{BASE}/{l}/'
    plain = lambda s: re.sub(r'<[^>]+>', ' ', s).replace('&nbsp;', ' ')
    data = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebSite', '@id': f'{BASE}/#website', 'url': f'{BASE}/', 'name': 'Truth Files', 'inLanguage': LANGS},
        {'@type': 'WebPage', '@id': url, 'url': url, 'name': t['title'], 'description': t['description'], 'inLanguage': l,
         'isPartOf': {'@id': f'{BASE}/#website'}, 'about': {'@id': f'{BASE}/#game'}, 'primaryImageOfPage': f'{BASE}/lp/og.jpg'},
        {'@type': 'VideoGame', '@id': f'{BASE}/#game', 'name': 'Truth Files', 'url': url, 'description': t['description'],
         'image': f'{BASE}/lp/og.jpg', 'genre': t['genre'], 'gamePlatform': 'Web browser',
         'applicationCategory': 'GameApplication', 'operatingSystem': 'Any', 'playMode': 'SinglePlayer', 'typicalAgeRange': '16-',
         'inLanguage': 'de', 'audience': {'@type': 'PeopleAudience', 'suggestedMinAge': 16},
         'hasPart': {'@type': 'CreativeWork', 'name': t['case_h'], 'description': t['case_p'], 'inLanguage': 'de'},
         'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR', 'availability': 'https://schema.org/InStock', 'url': f'{BASE}/spiel.html'}},
        {'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': l, 'mainEntity': [
            {'@type': 'Question', 'name': q['q'], 'acceptedAnswer': {'@type': 'Answer', 'text': q['a']}} for q in t['faq']]}
    ]}
    return json.dumps(data, ensure_ascii=False).replace('</', '<\\/')   # dürfen <br>, <em>, &nbsp; enthalten

def langs_nav(cur, cls):
    if len(LANGS) < 2: return ''
    items = ''.join(f'<a href="../{l}/" hreflang="{l}" lang="{l}" data-lang="{l}"{" aria-current=\"true\"" if l == cur else ""} title="{e(T[l]["name"])}">{T[l]["short"]}</a>' for l in LANGS)
    return f'<nav class="{cls}" aria-label="{e(T[cur]["lang_label"])}">{items}</nav>'

def page(l):
    t = T[l]
    blocks = {
        'HREFLANG': '\n'.join(f'<link rel="alternate" hreflang="{x}" href="{BASE}/{x}/">' for x in LANGS) + f'\n<link rel="alternate" hreflang="x-default" href="{BASE}/">',
        'LANGS': langs_nav(l, 'langs'),
        'LANGS_FOOT': langs_nav(l, 'langs foot'),
        'LINES': '\n    '.join(f'<p class="tw" data-t="{e(s)}"></p>' for s in t['lines']),
        'COUNT0': e(t['count'].replace('{n}', '0')),
        'STEPS': '\n      '.join(f'<li class="rv"><img src="../lp/{s["img"]}.webp" alt="{e(s["alt"])}" loading="lazy"><span class="no">{s["no"]}</span><h3>{e(s["h"])}</h3><p>{e(s["p"])}</p></li>' for s in t['steps']),
        'COVERS': '\n        '.join(f'<figure><img src="../lp/covers/{c}.webp" alt="" loading="lazy"><figcaption>{e(t["locked"])}</figcaption></figure>' for c in ('cover_zug', 'cover_moor', 'cover_uniform')),
        'LANGNOTE': f'<p class="langnote">{e(t["case_lang_note"])}</p>' if t['case_lang_note'] else '',
        'OGALT': '\n'.join(f'<meta property="og:locale:alternate" content="{T[x]["og_locale"]}">' for x in LANGS if x != l),
        'CARDS': '\n      '.join(f'<button class="card" style="--rot:{ROTS[i % len(ROTS)]}deg" aria-label="{e(p["n"])}, {e(p["r"])}. {e(t["flip"])}"><span class="pin"></span><div class="flip"><div class="face"><img src="../lp/{p["id"]}.webp" alt="{e(p["n"])}, {e(p["r"])}" loading="lazy" width="560" height="746"><span>{e(p["n"])}</span><small>{e(p["r"])}</small></div><div class="back"><b>{e(t["note"])}</b>{e(p["b"])}</div></div></button>' for i, p in enumerate(t['people'])),
        'FAQ': '\n      '.join(f'<details class="rv"><summary><h3>{e(q["q"])}</h3></summary><p>{e(q["a"])}</p></details>' for q in t['faq']),
        'JSONLD': jsonld(l),
        'I18N': json.dumps({k: t[k] for k in ('clues', 'people', 'task', 'task_touch', 'task2', 'count', 'play', 'pause', 'note', 'flip', 'snd_on', 'snd_off')}, ensure_ascii=False).replace('</', '<\\/'),
    }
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

for l in LANGS:
    os.makedirs(os.path.join(ROOT, l), exist_ok=True)
    open(os.path.join(ROOT, l, 'index.html'), 'w', encoding='utf-8').write(page(l))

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
{alts}
<link rel="alternate" hreflang="x-default" href="{BASE}/">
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

nf = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Truth Files – 404</title><meta name="robots" content="noindex"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0908;color:#eee4d2;font:18px Georgia,serif;text-align:center}}h1{{font-size:44px;margin:0 0 6px}}p{{color:#a99b86}}a{{color:#c9a25c;margin:0 10px}}</style></head>
<body><div><h1>404</h1><p>Diese Akte gibt es nicht. · This file does not exist.</p><p>{''.join(f'<a href="/{l}/">{e(T[l]["name"])}</a>' for l in LANGS)}</p></div></body></html>
'''
open(os.path.join(ROOT, '404.html'), 'w', encoding='utf-8').write(nf)

sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for l in LANGS:
    sm.append(f'<url><loc>{BASE}/{l}/</loc>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{x}" href="{BASE}/{x}/"/>' for x in LANGS) + '</url>')
sm.append('</urlset>')
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write('\n'.join(sm) + '\n')
print('gebaut:', ', '.join(LANGS))
