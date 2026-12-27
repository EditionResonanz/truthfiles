"""Rechnet die Rätsel des Tages: python3 tools/tag_rechner.py 2026-12-28 2027-12-31 (ein Jahr dauert rund eine Viertelstunde)
und die sieben Übungsrätsel, je Ort eines: python3 tools/tag_rechner.py uebung
Danach neue Überschriften auslosen: python3 tools/tag_titel.py

Regeln: Genau eine Person lügt. Von einer Uhrzeit zur nächsten kommt man höchstens durch eine Tür.
Wer im selben Raum ist, sieht einander.

Je Tag wird zuerst die Wahrheit ausgewürfelt (wer war wann wo), dann sagt jede Person ein bis zwei Sätze.
Angenommen wird ein Rätsel nur, wenn
  1. die Aussagen aller anderen zusammenpassen, sobald man die lügende Person weglässt,
  2. sie bei keiner anderen Person zusammenpassen, die Lösung also eindeutig ist,
  3. sich jeder Widerspruch in einem Satz erklären lässt (ARTEN), damit Hinweise und Auflösung stimmen,
  4. die Widersprüche zur Stufe des Wochentags passen.
Die Sätze selbst stehen je Sprache in src/themen/0_tag.json, hier entstehen nur Kürzel.

Sätze:  w t r      war um t in r                    a t r    war um t allein in r
        s t p r    war um t in r und sah p          b t r    war von t bis t+1 in r
        i r        war die ganze Zeit in r          n r      war nie in r
        x p        hat p den ganzen Abend nicht gesehen
        z t r k    um t waren in r genau k Leute
"""
import datetime, itertools, json, os, random, sys
from multiprocessing import Pool
import tag_orte as O

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANFANG = datetime.date(2026, 12, 28)   # Rätsel Nr. 1, ein Montag

class Ort:
    def __init__(self, o):
        self.o = o; self.R = len(o['raeume']); self.T = len(o['zeiten']); R, T = self.R, self.T
        self.nb = [{r} for r in range(R)]
        for a, b, *_ in o['tueren']: self.nb[a].add(b); self.nb[b].add(a)
        self.d = [[99] * R for _ in range(R)]
        for s in range(R):
            self.d[s][s] = 0; q = [s]
            for u in q:
                for v in self.nb[u]:
                    if self.d[s][v] == 99: self.d[s][v] = self.d[s][u] + 1; q.append(v)
        self.wege = [()]
        for t in range(T): self.wege = [w + (r,) for w in self.wege for r in range(R) if not w or r in self.nb[w[-1]]]
        self.alle = (1 << len(self.wege)) - 1
        self.M = [[sum(1 << i for i, w in enumerate(self.wege) if w[t] == r) for r in range(R)] for t in range(T)]

ORTE = [Ort(o) for o in O.ORTE]

def passt(g, N, saetze, wer):
    """Gibt es einen Abend, an dem alle Sätze der Personen in wer stimmen? saetze[p] = Liste von Sätzen."""
    D = [g.alle] * N; spaeter = []; M = g.M
    for p in wer:
        for s in saetze[p]:
            k = s[0]
            if k == 'w': D[p] &= M[s[1]][s[2]]
            elif k == 'a':
                for q in range(N): D[q] &= M[s[1]][s[2]] if q == p else ~M[s[1]][s[2]]
            elif k == 's': D[p] &= M[s[1]][s[3]]; D[s[2]] &= M[s[1]][s[3]]
            elif k == 'b': D[p] &= M[s[1]][s[2]] & M[s[1] + 1][s[2]]
            elif k == 'i':
                for t in range(g.T): D[p] &= M[t][s[1]]
            elif k == 'n':
                for t in range(g.T): D[p] &= ~M[t][s[1]]
            else:
                if k == 'z': D[p] &= M[s[1]][s[2]]
                spaeter.append((p, s))
    if not all(D): return False
    return loese(g, N, D, spaeter)

def loese(g, N, D, spaeter):
    if not spaeter: return True
    (p, s), rest = spaeter[0], spaeter[1:]
    if s[0] == 'z':
        m = g.M[s[1]][s[2]]; andere = [q for q in range(N) if q != p]
        for drin in itertools.combinations(andere, s[3] - 1):
            E = [d & (m if q == p or q in drin else ~m) for q, d in enumerate(D)]
            if all(E) and loese(g, N, E, rest): return True
        return False
    q = s[1]   # x: nie im selben Raum. Über alle Wege von p gehen
    for i, w in enumerate(g.wege):
        if D[p] >> i & 1:
            E = list(D); E[p] = 1 << i
            for t, r in enumerate(w): E[q] &= ~g.M[t][r]
            if E[q] and loese(g, N, E, rest): return True
    return False

def widersprueche(g, N, saetze):
    """Alle in einem Satz erklärbaren Widersprüche: (Beteiligte, Art, Angaben)."""
    da, weg, W = [], [], []          # da: (F, t, r, von); weg: (F, t, r, von, Grund)
    for p in range(N):
        for s in saetze[p]:
            k = s[0]
            if k == 'w' or k == 'z': da.append((p, s[1], s[2], p))
            elif k == 'a':
                da.append((p, s[1], s[2], p)); weg += [(q, s[1], s[2], p, 'a') for q in range(N) if q != p]
            elif k == 's': da += [(p, s[1], s[3], p), (s[2], s[1], s[3], p)]
            elif k == 'b': da += [(p, s[1], s[2], p), (p, s[1] + 1, s[2], p)]
            elif k == 'i': da += [(p, t, s[1], p) for t in range(g.T)]
            elif k == 'n': weg += [(p, t, s[1], p, 'n') for t in range(g.T)]
    for x, y in itertools.combinations(da, 2):
        if x[0] != y[0]: continue
        if x[1] > y[1]: x, y = y, x
        F, t1, r1, A = x; _, t2, r2, B = y
        if t1 == t2 and r1 != r2: W.append(({A, B}, 'ort', [F, t1, r1, r2, A, B]))
        elif t1 != t2 and g.d[r1][r2] > t2 - t1: W.append(({A, B}, 'weit', [F, t1, r1, t2, r2, g.d[r1][r2], A, B]))
        elif t2 - t1 >= 2:
            for t in range(t1 + 1, t2):   # Räume, die unterwegs möglich sind; einer davon muss es sein
                m = [r for r in range(g.R) if g.d[r1][r] <= t - t1 and g.d[r][r2] <= t2 - t]
                if len(m) == 1:
                    for z in weg:
                        if z[0] == F and z[1] == t and z[2] == m[0]: W.append(({A, B, z[3]}, 'weg', [F, t1, r1, t2, r2, t, m[0], z[3], z[4], A, B]))
    for x in da:
        for z in weg:
            if x[:3] == z[:3]: W.append(({x[3], z[3]}, 'allein' if z[4] == 'a' else 'nie', [x[0], x[1], x[2], z[3], x[3]]))
    for p in range(N):
        for s in saetze[p]:
            if s[0] == 'x':
                for x in da:
                    for y in da:
                        if x[0] == p and y[0] == s[1] and x[1:3] == y[1:3]: W.append(({p, x[3], y[3]}, 'nichtsah', [p, s[1], x[1], x[2], x[3], y[3]]))
            if s[0] == 'z':
                belege = {}
                for x in da:
                    if x[1:3] == (s[1], s[2]) and x[0] != p: belege.setdefault(x[0], set()).add(x[3])
                if len(belege) >= s[3]:
                    for wahl in itertools.product(*belege.values()): W.append(({p, *wahl}, 'zuviel', [p, s[1], s[2], s[3], sorted(belege)]))
    return W

def kleinste(W):
    """Nur die Widersprüche, von denen man niemanden weglassen kann."""
    M = []
    for b, a, x in sorted(W, key=lambda w: (len(w[0]), 'ort allein nie weit zuviel nichtsah weg'.split().index(w[1]))):
        if not any(m[0] <= b for m in M): M.append((b, a, x))
    return M

def stimmt(s, p, w, N, g):
    k = s[0]
    if k == 'w': return w[p][s[1]] == s[2]
    if k == 'a': return w[p][s[1]] == s[2] and all(w[q][s[1]] != s[2] for q in range(N) if q != p)
    if k == 's': return w[p][s[1]] == s[3] == w[s[2]][s[1]]
    if k == 'b': return w[p][s[1]] == w[p][s[1] + 1] == s[2]
    if k == 'i': return all(r == s[1] for r in w[p])
    if k == 'n': return s[1] not in w[p]
    if k == 'x': return all(a != b for a, b in zip(w[p], w[s[1]]))
    return w[p][s[1]] == s[2] and sum(w[q][s[1]] == s[2] for q in range(N)) == s[3]

def alle_saetze(g, N, p):
    T, R = range(g.T), range(g.R)
    yield from (('w', t, r) for t in T for r in R)
    yield from (('a', t, r) for t in T for r in R)
    yield from (('s', t, q, r) for t in T for q in range(N) if q != p for r in R)
    yield from (('b', t, r) for t in range(g.T - 1) for r in R)
    yield from (('i', r) for r in R)
    yield from (('n', r) for r in R)
    yield from (('x', q) for q in range(N) if q != p)
    yield from (('z', t, r, k) for t in T for r in R for k in (2, 3, 4) if k < N)

# Gewicht der Satzarten je Stufe
GEWICHT = {1: dict(w=3, a=3, s=4, b=2, i=1, n=2, x=0, z=0), 2: dict(w=2, a=4, s=4, b=3, i=1, n=2, x=1, z=2),
           3: dict(w=1.5, a=4, s=4, b=3, i=1, n=2.5, x=2.5, z=2.5), 4: dict(w=1.5, a=4, s=4, b=2.5, i=.6, n=2.5, x=3, z=2.5)}

def raum(s): return s[3] if s[0] == 's' else s[2] if s[0] in 'wabz' else s[1] if s[0] in 'in' else None
def zeiten(s, T): return {s[1]} if s[0] in 'waszz' else {s[1], s[1] + 1} if s[0] == 'b' else set(range(T))

def waehle(rng, L, G, n):
    """n verschiedene Sätze, die sich nicht wiederholen: andere Zeit oder andere Art."""
    aus = []
    L = list(L)
    while L and len(aus) < n:
        arten = sorted({s[0] for s in L}); k = rng.choices(arten, [G[a] + 1e-9 for a in arten])[0]
        s = rng.choice([x for x in L if x[0] == k]); aus.append(s)
        z = zeiten(s, 9) if s[0] in 'nxi' else zeiten(s, 9)
        L = [x for x in L if x[0] != s[0] and {x[0], s[0]} != {'i', 'n'} and not (s[0] in 'wasbzi' and x[0] in 'wasbzi' and (z & zeiten(x, 9)))]
    return aus

def versuch(rng, g, stufe, N):
    wege = g.wege; T = g.T
    # die Wahrheit: Wege mit etwas Bewegung, die lügende Person ist zur Tatzeit allein im Tatraum
    w = [rng.choice(wege) for _ in range(N)]
    X = rng.randrange(N); t0 = rng.randrange(1 if T > 2 else 0, T); C = w[X][t0]
    if any(w[q][t0] == C for q in range(N) if q != X): return None
    if len({r for p in w for r in p}) < min(4, g.R): return None
    G = GEWICHT[stufe]; saetze = []
    for p in range(N):
        n = 1 if stufe == 1 else rng.choice((1, 2)) if stufe == 2 else rng.choice((1, 2, 2)) if stufe == 3 else 2
        if stufe == 1 and rng.random() < .25: n = 2
        S = list(alle_saetze(g, N, p))
        if p != X:
            aus = waehle(rng, [s for s in S if stimmt(s, p, w, N, g)], G, n)
        else:   # Falsches Alibi für die Tatzeit, dazu vielleicht ein zweiter Satz, wahr oder nicht
            fal = [s for s in S if not stimmt(s, p, w, N, g) and s[0] != 'x' and ((s[0] in 'wasbzi' and t0 in zeiten(s, T) and raum(s) != C) or s == ('n', C))]
            aus = waehle(rng, fal, G, 1)
            if n == 2 and aus:
                s = aus[0]; z = zeiten(s, T)
                L = [x for x in S if x[0] != s[0] and {x[0], s[0]} != {'i', 'n'} and not (x[0] in 'wasbzi' and s[0] in 'wasbzi' and z & zeiten(x, T)) and (stimmt(x, p, w, N, g) or rng.random() < .1)]
                L = [x for x in L if passt(g, N, {p: [s, x]}, [p])]
                aus += waehle(rng, L, G, 1)
        if not aus: return None
        aus.sort(key=lambda s: (s[0] in 'nx', min(zeiten(s, T))))
        saetze.append(aus)
    # erst die schnelle Probe: Die gesuchte Person steckt in jedem Widerspruch, sonst niemand
    alle = range(N); W = kleinste(widersprueche(g, N, saetze))
    if not W or set.intersection(*(b for b, *_ in W)) != {X}: return None
    # dann die vollständige: niemand widerspricht sich selbst, ohne die gesuchte Person passt alles, ohne jede andere nicht
    if not all(passt(g, N, saetze, [p]) for p in alle): return None
    for q in alle:
        if passt(g, N, saetze, [p for p in alle if p != q]) != (q == X): return None
    # jede kleinste unverträgliche Gruppe muss sich erklären lassen
    gruppen = []
    for k in range(2, N + 1):
        for b in itertools.combinations(alle, k):
            if any(m <= set(b) for m in gruppen): continue
            if not passt(g, N, saetze, b): gruppen.append(set(b))
    if sorted(map(sorted, gruppen)) != sorted(sorted(b) for b, *_ in W): return None
    return X, t0, C, w, saetze, W

def note(e, g, stufe, N):
    """Wie gut passt das Rätsel zur Stufe? None = gar nicht."""
    X, t0, C, w, saetze, W = e; arten = [a for _, a, _ in W]; gr = [len(b) for b, *_ in W]; n = 0; drei = sum(x > 2 for x in gr)
    if not 2 <= len(W) <= (2 if stufe == 1 else 3 if stufe == 2 else 4): return None
    if stufe == 1:     # nur Widersprüche, die man ohne Türen sieht
        if drei or not set(arten) <= {'ort', 'allein', 'nie'} or 'ort' not in arten: return None
    if stufe == 2:     # höchstens einmal steht jemand an zwei Orten zugleich
        if drei > 1 or arten.count('ort') > 1 or not set(arten) & {'weit', 'weg'}: return None
    if stufe == 3:     # mindestens einmal braucht man drei Aussagen auf einmal
        if not drei or arten.count('ort') > 1 or not set(arten) & {'weit', 'weg'}: return None
    if stufe == 4:     # niemand steht offen an zwei Orten zugleich
        if 'ort' in arten or not drei or not set(arten) & {'weit', 'weg'}: return None
        n += 2 * drei + 2 * ('weg' in arten)
    beteiligt = set().union(*(b for b, *_ in W)); stumm = N - len(beteiligt)
    ks = [s[0] for S in saetze for s in S]
    n += 2 * len(set(arten)) + len(set(ks)) * .8 - max(ks.count(k) for k in ks) * .5 - abs(stumm - 1) * .8
    n += .5 * len({r for S in saetze for s in S if (r := raum(s)) is not None})
    n -= 1.5 * sum(1 for S in saetze if len(S) == 1 and S[0][0] in 'nx')   # allein zu dünn
    return n

def tag(arg):
    datum, spur = arg; d = datetime.date.fromisoformat(datum); wt = d.weekday(); o = O.ORTE[wt]; g = ORTE[wt]
    rng = random.Random(f'Truth Files {datum} {spur}'); stufe, N = o['stufe'], o['leute_n']; best = None; gut = 0; nr = 0
    ziel = {1: 50, 2: 40, 3: 24, 4: 14}[stufe]   # aus so vielen brauchbaren wird das beste genommen
    while gut < ziel and nr < 600000:
        nr += 1; e = versuch(rng, g, stufe, N)
        if not e: continue
        n = note(e, g, stufe, N)
        if n is None: continue
        gut += 1; n += rng.random() * 1.5
        if best is None or n > best[0]: best = (n, e)
    if not best: return datum, None, nr
    X, t0, C, w, saetze, W = best[1]
    # Auflösung: möglichst zwei Widersprüche, in denen nur die gesuchte Person zweimal vorkommt
    kern = next(([i, j] for i, j in itertools.combinations(range(len(W)), 2) if W[i][0] & W[j][0] == {X}), None) or next(list(k) for n in range(2, len(W) + 1) for k in itertools.combinations(range(len(W)), n) if set.intersection(*(W[i][0] for i in k)) == {X})
    folge = kern + [i for i in range(len(W)) if i not in kern]
    return datum, dict(o=wt, t=t0, r=C, x=X, w=[list(p) for p in w], s=[[list(s) for s in S] for S in saetze], v=[[sorted(W[i][0]), W[i][1], W[i][2]] for i in folge], k=len(kern)), nr

def besetze(tage):
    """Wer spielt mit, was fehlt: Der gleiche Wochentag hat vier Wochen lang andere Täter und sechs Wochen lang andere Beute."""
    wer = {}; was = {}
    for datum, r in tage:
        o = O.ORTE[r['o']]; rng = random.Random('Besetzung ' + datum); N = len(r['s']); alt = wer.setdefault(r['o'], []); weg = was.setdefault(r['o'], [])
        while True:
            l = rng.sample(range(len(o['leute'])), N)
            if l[r['x']] not in alt[-4:]: break
        alt.append(l[r['x']]); r['l'] = l
        r['d'] = rng.choice([i for i in range(len(o['dinge'])) if i not in weg[-5:]]); weg.append(r['d'])

def rechne(namen):
    tage = []
    with Pool() as pool:   # die schweren Tage zuerst, damit am Ende niemand wartet
        for datum, r, nr in pool.imap_unordered(tag, [(t, 1) for t in sorted(namen, key=lambda t: -O.ORTE[datetime.date.fromisoformat(t).weekday()]['stufe'])]):
            if r is None: sys.exit(f'{datum}: nichts gefunden nach {nr} Versuchen')
            tage.append((datum, r))
    tage.sort(); besetze(tage)
    return [(datum, {k: r[k] for k in 'oldtrxwsvk'}) for datum, r in tage]

def schreibe(name, x):
    ziel = os.path.join(ROOT, 'lp', 'tag'); os.makedirs(ziel, exist_ok=True)
    with open(os.path.join(ziel, name + '.json'), 'w', encoding='utf-8') as f:
        f.write('{\n' + ',\n'.join(f'"{t}":' + json.dumps(r, separators=(',', ':')) for t, r in sorted(x.items())) + '\n}\n')

def main():
    if sys.argv[1] == 'uebung':
        schreibe('uebung', {str(r['o'] + 1): r for _, r in rechne([(ANFANG + datetime.timedelta(i - 7)).isoformat() for i in range(7)])}); return
    a, b = (datetime.date.fromisoformat(x) for x in sys.argv[1:3]); monate = {}
    for datum, r in rechne([(a + datetime.timedelta(i)).isoformat() for i in range((b - a).days + 1)]): monate.setdefault(datum[:7], {})[datum[8:]] = r
    for m, x in monate.items(): schreibe(m, x)
    print(sum(map(len, monate.values())), 'Tage in', len(monate), 'Monaten')

if __name__ == '__main__': main()
