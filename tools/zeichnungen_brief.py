"""Zeichnungen für die Seite „Wer schrieb den Liebesbrief?“ (tools/themen.py brief()): Poststempel und die Bilder in den Lösungen, alle als SVG gerechnet."""
import math

# Tinten der zwölf Marken im Rätselbogen, dunkel genug für kleine Schrift auf Papier
FARBEN = ('#2c6b38', '#a3222f', '#653a86', '#7a5414', '#1f3f86', '#b0401a', '#2a2826', '#59631c', '#ab3560', '#a8500c', '#1f6d8c', '#6d2f4c')

def _wellen():
    return ''.join(f'<path d="M108 {28 + i * 16}c14-9 22-9 34 0s22 9 34 0 22-9 34 0 12 6 16 7"/>' for i in range(5))
STEMPEL = ('<svg class="nurhoer" aria-hidden="true"><symbol id="stempel" viewBox="0 0 230 120"><g fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="35"/>' + _wellen() +
           '</g><path id="stempelbogen" fill="none" d="M18.5 60a41.5 41.5 0 0 1 83 0"/><path id="stempelbogen2" fill="none" d="M12.5 60a47.5 47.5 0 0 0 95 0"/><g fill="currentColor" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle"><text font-size="13.5" letter-spacing="1.6"><textPath href="#stempelbogen" startOffset="50%">WORCESTER</textPath></text><text font-size="13.5" letter-spacing="2"><textPath href="#stempelbogen2" startOffset="50%">MASS.</textPath></text><text x="60" y="56" font-size="15">FEB 14</text><text x="60" y="74" font-size="15">1927</text></g></symbol></svg>')

def schiffe(hafen):
    """Weg-Zeit-Bild: ihr Schiff fährt an fünfzehn von seinen vorbei."""
    x = lambda tag: 46 + (tag + 7) * 19.4; o, n = 46, 246
    seine = ''.join(f'<path d="M{x(d):.1f} {n}L{x(d + 7):.1f} {o}"/>' for d in range(-7, 8))
    punkte = ''.join(f'<circle cx="{x((7 + d) / 2):.1f}" cy="{o + (n - o) * (7 + d) / 14:.1f}" r="5"/>' for d in range(-7, 8))
    return (f'<svg class="bz-schiffe" viewBox="0 0 484 292" role="img" aria-label="{hafen[0]}, {hafen[1]}, 15"><g fill="none" stroke="#8a7a5c" stroke-width="1.5">{seine}</g><path d="M40 {o}H468M40 {n}H468" stroke="#5b3a20" stroke-width="2.5"/>'
            f'<path d="M{x(0)} {o}L{x(7)} {n}" stroke="#8e1b1b" stroke-width="4.5" stroke-linecap="round"/><g fill="#8e1b1b" stroke="#f2e7cf" stroke-width="1.6">{punkte}</g><g font-family="Inter,sans-serif" font-size="17" font-weight="600" fill="#3a2413"><text x="40" y="{o - 14}">{hafen[0]}</text><text x="40" y="{n + 29}">{hafen[1]}</text></g></svg>')

def runde(namen):
    """Fünf Briefe bilden einen Kreis."""
    p = [(150 + 96 * math.sin(i * math.tau / 5), 132 - 96 * math.cos(i * math.tau / 5)) for i in range(5)]
    def pfeil(i):
        (a, b), (c, d) = p[i], p[(i + 1) % 5]; w = math.dist((a, b), (c, d)); ux, uy = (c - a) / w, (d - b) / w; k = 33
        a, b, c, d = a + ux * k, b + uy * k, c - ux * (k + 5), d - uy * (k + 5); mx, my = (a + c) / 2 + uy * 13, (b + d) / 2 - ux * 13
        return f'<path d="M{a:.1f} {b:.1f}Q{mx:.1f} {my:.1f} {c:.1f} {d:.1f}" marker-end="url(#pf)"/>'
    return ('<svg class="bz-runde" viewBox="0 0 300 254" role="img" aria-label="' + ' → '.join((*namen, namen[0])) + '"><defs><marker id="pf" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0l10 5L0 10z" fill="#8e1b1b"/></marker></defs>'
            '<g fill="none" stroke="#8e1b1b" stroke-width="3">' + ''.join(map(pfeil, range(5))) + '</g><g font-family="Inter,sans-serif" font-size="17" font-weight="600" text-anchor="middle" fill="#241a12">' + ''.join(f'<text x="{x:.1f}" y="{y + 6:.1f}">{n}</text>' for (x, y), n in zip(p, namen)) + '</g></svg>')

def kisten():
    """Drei Reisen: mit seinem Schloss, mit beiden, mit ihrem."""
    def schloss(x, c): return f'<g transform="translate({x} 62)"><path d="M-8 2v-8a8 8 0 0 1 16 0v8" fill="none" stroke="{c}" stroke-width="4"/><rect x="-13" y="1" width="26" height="21" rx="3" fill="{c}"/><circle cy="10" r="2.7" fill="#1b140f"/><path d="M0 10v6" stroke="#1b140f" stroke-width="2.2"/></g>'
    def kiste(i, was): return f'<g transform="translate({i * 172} 0)"><path d="M14 40l12-16h92l12 16z" fill="#8a5a33"/><path d="M14 40h116v62H14z" fill="#6d4324"/><path d="M14 40h116M34 40v62M110 40v62" stroke="#3d2412" stroke-width="3" fill="none"/>{was}<path d="{"M152 126H22" if i == 1 else "M22 126h130"}" stroke="#8e1b1b" stroke-width="3.5" marker-end="url(#pk)"/></g>'
    er, sie = '#5d6b78', '#b5862f'
    return '<svg class="bz-kisten" viewBox="0 0 500 142" aria-hidden="true"><defs><marker id="pk" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l10 5L0 10z" fill="#8e1b1b"/></marker></defs>' + kiste(0, schloss(72, er)) + kiste(1, schloss(55, er) + schloss(90, sie)) + kiste(2, schloss(72, sie)) + '</svg>'

def kuesse():
    """Zwölf Gäste, sechzig Linien. Zwischen den Paaren (nebeneinander, gleiche Farbe) fehlt der Strich."""
    p = [(180 + 150 * math.sin((i + .5) * math.tau / 12), 180 - 150 * math.cos((i + .5) * math.tau / 12)) for i in range(12)]
    linien = [f'M{p[i][0]:.1f} {p[i][1]:.1f}L{p[j][0]:.1f} {p[j][1]:.1f}' for i in range(12) for j in range(i + 1, 12) if i // 2 != j // 2]; assert len(linien) == 60
    farbe = ('#8e1b1b', '#1f3f86', '#2c6b38', '#a8500c', '#653a86', '#1f6d8c')
    return f'<svg class="bz-kuesse" viewBox="0 0 360 360" role="img" aria-label="60"><path d="{"".join(linien)}" fill="none" stroke="#8e1b1b" stroke-width="1.3" opacity=".75"/>' + ''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="{farbe[i // 2]}" stroke="#f2e7cf" stroke-width="3"/>' for i, (x, y) in enumerate(p)) + '</svg>'
