"""Überschriften für das Rätsel des Tages, zum Beispiel „Die Köchin und der Siegelring“ oder „Der Butler, die Witwe und das Testament“.

Ausgelost wird nur aus dem, was im Rätsel ohnehin offen dasteht: Ort, Gegenstand und wer dabei ist. Wer lügt (Feld x), liest die Auslosung nie,
darum verrät die Überschrift nichts. Jede kommt bis zum letzten gerechneten Tag nur einmal vor. Die Wörter stehen in tools/tag_orte.py.

  python3 tools/tag_titel.py            schreibt src/tag_titel.json (nach jedem Lauf von tools/tag_rechner.py), danach tools/build.py
  python3 tools/tag_titel.py zeigen de  zeigt alle Überschriften einer Sprache
  python3 tools/tag_titel.py pruefen    zählt nach: jede nur einmal, jede genannte Person ist dabei, wie oft trifft sie zufällig die gesuchte Person

Ein Eintrag ist eine Zahl je Tag, erst der Gegenstand, dann die Personen des Ortes: 30 = Gegenstand 3, Person 0.
"""
import collections, datetime, glob, itertools, json, os, random, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import tag_orte as O

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ZIEL = os.path.join(ROOT, 'src', 'tag_titel.json')
VORLAGE = dict(de=('{} und {}', '{}, {} und {}'), en=('{} and {}', '{}, {} and {}'), fr=('{} et {}', '{}, {} et {}'), it=('{} e {}', '{}, {} e {}'), es=('{} y {}', '{}, {} y {}'))
KLEIN = {'a', 'an', 'and', 'at', 'from', 'in', 'of', 'on', 'the', 'to'}   # im Englischen werden in Überschriften nur diese Wörter klein geschrieben

def tage():
    """Alle gerechneten Tage der Reihe nach, ohne die Lösung: Datum, Ort, wer dabei ist, was fehlt."""
    for pfad in sorted(glob.glob(os.path.join(ROOT, 'lp', 'tag', '20*.json'))):
        for t, r in sorted(json.load(open(pfad, encoding='utf-8')).items()): yield f'{os.path.basename(pfad)[:7]}-{t}', r['o'], tuple(r['l']), r['d']

def titel(ort, marke, l):
    """Überschrift in Worten, wie lp/tag.js sie zusammensetzt."""
    o = O.ORTE[ort]; x = [O.LEUTE[o['leute'][int(z)]][2][l].split('|')[0] for z in marke[1:]] + [o['dinge'][int(marke[0])][l]]
    if l == 'en': x = [' '.join(w if w in KLEIN else w[:1].upper() + w[1:] for w in y.split(' ')) for y in x]
    s = VORLAGE[l][len(x) - 2].format(*x); return s[:1].upper() + s[1:]

KURZ = {}
def kurz(ort, ding, p):
    """Zwei Personen nur, wenn die Überschrift in keiner Sprache länger als 60 Zeichen wird (drei Zeilen auf dem Handy)."""
    k = (ort, ding, p)
    if k not in KURZ: KURZ[k] = max(len(titel(ort, f'{ding}{p[0]}{p[1]}', l)) for l in VORLAGE) <= 60
    return KURZ[k]

def losen():
    """Je Ort (also je Wochentag) an drei von fünf Tagen eine Person, sonst zwei; mehr Tage mit einer gibt der Vorrat nicht her (8 Leute, 6 Gegenstände, 53 Wochen).
    Wer in der Woche davor in der Überschrift stand, fehlt diesmal, und alle Leute eines Ortes kommen etwa gleich oft vor. 400 Auslosungen je Ort, die ausgewogenste zählt."""
    fertig = {}; je_ort = collections.defaultdict(list)
    for t in tage(): je_ort[t[1]].append(t)
    for ort, liste in sorted(je_ort.items()):
        best = None
        for versuch in range(400):
            rng = random.Random(f'Überschrift {ort} {versuch}'); dran = collections.Counter(); benutzt = set(); zuletzt = (); los = {}; anders = 0
            for n, (datum, _, dabei, ding) in enumerate(liste):
                zwei = (2 * n + ort) % 5 < 2; wahl = []
                for zahl in ((2, 1) if zwei else (1, 2)):
                    wahl = [p for p in itertools.combinations(sorted(dabei), zahl) if (ding, p) not in benutzt and not set(p) & set(zuletzt) and (zahl == 1 or kurz(ort, ding, p))]
                    if wahl: break
                if not wahl: break
                anders += (len(wahl[0]) == 2) != zwei
                p = min(wahl, key=lambda p: sum(dran[i] for i in p) / len(p) + rng.random() * 2.5)
                dran.update(p); benutzt.add((ding, p)); zuletzt = p; los[datum] = f'{ding}' + ''.join(map(str, rng.sample(p, len(p))))
            else:
                wert = anders * 3 + max(dran.values()) - min(dran[i] for i in range(len(O.ORTE[ort]['leute'])))
                if best is None or wert < best[0]: best = (wert, los)
        if best is None: sys.exit(f'{O.ORTE[ort]["id"]}: keine Auslosung gefunden')
        fertig.update(best[1])
    return dict(sorted(fertig.items()))

def lesen():
    """Alle Marken der Reihe nach ab dem ersten Rätsel, für tools/themen.py."""
    return [x for _, zeile in sorted(json.load(open(ZIEL, encoding='utf-8')).items()) for x in zeile.split()]

def pruefen():
    marken = lesen(); alle = list(tage()); fehler = []; treffer = erwartet = streuung = 0; erster = datetime.date.fromisoformat(O.ANFANG)
    if len(marken) != len(alle): fehler.append(f'{len(marken)} Überschriften für {len(alle)} Tage')
    if alle[-1][0] != O.ENDE: fehler.append(f'letzter Tag {alle[-1][0]}, in tag_orte.py steht {O.ENDE}')
    for n, ((datum, ort, dabei, ding), m) in enumerate(zip(alle, marken)):
        if datum != (erster + datetime.timedelta(n)).isoformat(): fehler.append(f'{datum}: Tag fehlt oder steht falsch')
        if int(m[0]) != ding: fehler.append(f'{datum}: falscher Gegenstand')
        if not set(map(int, m[1:])) <= set(dabei) or len(set(m[1:])) != len(m) - 1: fehler.append(f'{datum}: Person ist nicht dabei')
        r = json.load(open(os.path.join(ROOT, 'lp', 'tag', datum[:7] + '.json'), encoding='utf-8'))[datum[8:]]; p = (len(m) - 1) / len(dabei)
        treffer += str(r['l'][r['x']]) in m[1:]; erwartet += p; streuung += p * (1 - p)
    for l in VORLAGE:
        texte = [titel(ort, m, l) for (_, ort, _, _), m in zip(alle, marken)]
        for s, z in collections.Counter(texte).items():
            if z > 1: fehler.append(f'{l}: {z} mal „{s}“')
        print(l, 'längste:', max(texte, key=len), f'({max(map(len, texte))} Zeichen)')
    print(len(marken), 'Tage,', sum(len(m) == 2 for m in marken), 'mit einer Person,', sum(len(m) == 3 for m in marken), 'mit zwei')
    print(f'Die gesuchte Person steht {treffer} mal in der Überschrift, bei reinem Zufall wären es {erwartet:.0f} mal, üblich sind {erwartet - 2 * streuung ** .5:.0f} bis {erwartet + 2 * streuung ** .5:.0f}')
    print('\n'.join(fehler) or 'keine Fehler'); return not fehler

if __name__ == '__main__':
    was = sys.argv[1:2]
    if was == ['pruefen']: sys.exit(0 if pruefen() else 1)
    if was == ['zeigen']:
        for (datum, ort, _, _), m in zip(tage(), lesen()): print(datum, titel(ort, m, (sys.argv[2:] or ['de'])[0]))
        sys.exit()
    monate = collections.defaultdict(list)
    for datum, m in losen().items(): monate[datum[:7]].append(m)
    with open(ZIEL, 'w', encoding='utf-8') as f: f.write('{\n' + ',\n'.join(f'"{m}": "{" ".join(x)}"' for m, x in monate.items()) + '\n}\n')
    sys.exit(0 if pruefen() else 1)
