/* Das PDF der Schatzsuche (werk.js lädt diese Datei erst, wenn jemand drucken will): vorn der Versteckplan, dahinter Anschreiben, Protokoll und Karten, vier auf einem Blatt. Jede Karte wird einzeln gezeichnet und gleich wieder freigegeben, wichtig auf dem Handy. Nichts verlässt das Gerät. */
window.JG_DRUCK = async (S, melde) => {
'use strict';
const { U, setze, l } = window.JG, K = window.JG_KARTE, P = S.papier === 'letter' ? [2159, 2794] : [2100, 2970], PT = 72 / 254, RAND = 140, BREIT = P[0] - 2 * RAND, karten = K.karten(S), n = S.wahl.length, zeugen = karten.filter(k => k.art === 'zeuge'), folge = [karten[0], karten[karten.length - 1], ...karten.slice(1, -1)];
const jpeg = (c, guete) => new Promise((f, w) => c.toBlob(b => { if (!b) return w(new Error('Bild zu groß')); b.arrayBuffer().then(a => { const x = { d: new Uint8Array(a), b: c.width, h: c.height }; c.width = c.height = 0; f(x); }, w); }, 'image/jpeg', guete)), pause = () => new Promise(f => setTimeout(f, 0)), flaeche = (b, h, s) => { const c = document.createElement('canvas'); c.width = Math.round(b * s); c.height = Math.round(h * s); return c; };
await K.bereit(karten); const minis = await Promise.all(S.wahl.map(id => K.W[id] ? K.ding(id) : null)); const seiten = []; let fertig = 0; const schritt = async () => { fertig++; melde(Math.round(fertig / (folge.length + 1) * 100)); await pause(); };

/* ---------- Blatt 1: Wo liegt was? ---------- */
{
  const s = .8, bild = flaeche(P[0], P[1], s), c = bild.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, P[0], P[1]); c.fillStyle = K.TINTE; K.zeile(c, 'fett', 92, U.plan_h, RAND, 236, 'left', BREIT - 330); K.haus(c, P[0] - RAND - 240, 110, 240, n + 1, n + 1, 0); c.fillStyle = K.GRAU; let y = K.setzeSatz(c, K.satz(c, 'type', U.plan_p, BREIT - 330, 110, 42, 28, 1.3), RAND, 262); y = 478;
  c.fillStyle = K.TINTE; { const fb = K.zeile(c, 'fett', 46, U.plan_farbe, P[0] - RAND - 620, 444, 'left', 260); K.strich(c, P[0] - RAND - 600 + fb, 452, 600 - fb, 3); const ende = S.wahl[n - 1]; K.zeile(c, 'fett', 46, setze(U.plan_ziel, { x: K.W[ende] ? K.W[ende].name : zeugen[n - 1].name }), RAND, 444, 'left', BREIT - 680); } K.strich(c, RAND, y, BREIT, 6); K.strich(c, RAND, y + 11, BREIT, 2); y += 22;
  const merke = [...zeugen.filter(k => k.trick === 'streifen').map(k => setze(U.plan_schere, { k: k.k })), ...zeugen.filter(k => k.trick === 'spiegel').map(k => setze(U.plan_spiegel, { k: k.k })), ...(K.wort(S).length ? [setze(U.plan_wort, { w: K.wort(S).join('') })] : [])], platz = 170 + merke.length * 46, h = Math.min(172, (P[1] - 120 - platz - y) / (n + 1));
  for (let i = 0; i <= n; i++) {
    c.fillStyle = K.ROT; c.font = K.FAM.fett(Math.min(92, h * .6)); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(String(i + 1), RAND + 60, y + h * .69); c.textAlign = 'left'; c.fillStyle = K.TINTE;
    if (!i) K.setzeSatz(c, K.satz(c, 'fett', U.plan_hand, BREIT - 160, h - 24, 46, 26, 1.2), RAND + 150, y + h * .24);
    else { const id = S.wahl[i - 1], w = K.W[id], m = minis[i - 1], bh = h - 22, bb = bh * 4 / 3, x = RAND + 150 + 215; if (m) c.drawImage(m, RAND + 150, y + 11, bb, bh); else { c.lineWidth = 3; c.strokeStyle = K.TINTE; c.strokeRect(RAND + 151, y + 12, bb - 2, bh - 2); } const letzt = i === n, name = w ? w.name : zeugen[i - 1].name; let b = K.zeile(c, 'fett', 48, name, x, y + h * .4, 'left', letzt ? 620 : 900); if (letzt) { c.fillStyle = K.ROT; K.zeile(c, 'type', 38, U.plan_schatz, x + b + 26, y + h * .4, 'left', P[0] - RAND - x - b - 26); } c.fillStyle = K.GRAU; if (w) K.setzeSatz(c, K.satz(c, 'type', w.wo, P[0] - RAND - x, h * .52, 35, 22, 1.18), x, y + h * .47); }
    y += h; K.strich(c, RAND, y - 1, BREIT, 2, '#b9a98f');
  }
  y += 56; c.fillStyle = K.TINTE; merke.forEach(t => { K.zeile(c, 'type', 35, t, RAND, y, 'left', BREIT); y += 46; }); c.fillStyle = K.TUSCHE; K.zeile(c, 'hand', 78, U.plan_merk, RAND, y + 46, 'left', BREIT - 330); c.fillStyle = K.GRAU; K.zeile(c, 'type', 30, 'truthfiles.app', P[0] - RAND, P[1] - 96, 'right'); seiten.push({ bilder: [[await jpeg(bild, .87), 0, 0, P[0], P[1]]], linien: [] }); await schritt();
}

/* ---------- Karten, vier auf einem Blatt, dazwischen die Schnittlinien ---------- */
const X = (P[0] - 2 * K.B) / 2, Y = (P[1] - 2 * K.H) / 2;
for (let i = 0; i < folge.length; i += 4) {
  const bilder = [], linien = [], vier = folge.slice(i, i + 4); for (let j = 0; j < vier.length; j++) { const c = flaeche(K.B, K.H, 1.2); K.male(c.getContext('2d'), vier[j], { s: 1.2, schirm: false, alle: n + 1 }); bilder.push([await jpeg(c, .88), X + (j % 2) * K.B, Y + (j >> 1) * K.H, K.B, K.H]); await schritt(); }
  const zeilen = Math.ceil(vier.length / 2), voll = vier.length > 1 ? 2 : 1; for (let z = 0; z <= zeilen; z++) linien.push([X, Y + z * K.H, X + (z === zeilen && vier.length % 2 && zeilen > 1 ? 1 : voll) * K.B, Y + z * K.H]); for (let q = 0; q <= voll; q++) linien.push([X + q * K.B, Y, X + q * K.B, Y + (q === 2 && vier.length === 3 ? 1 : zeilen) * K.H]); seiten.push({ bilder, linien });
}
return schreibe(seiten, document.querySelector('h1').textContent.trim(), l);

function schreibe(seiten, titel, sprache) {
  const teile = [], orte = [0], kinder = []; let lang = 0, nr = 4; const zu = x => { if (typeof x === 'string') { const a = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) a[i] = x.charCodeAt(i) & 255; x = a; } teile.push(x); lang += x.length; }, f = v => (Math.round(v * PT * 1000) / 1000).toString(), objekt = (n, kopf, strom) => { orte[n] = lang; zu(n + ' 0 obj\n' + kopf); if (strom) { zu('\nstream\n'); zu(strom); zu('\nendstream'); } zu('\nendobj\n'); };
  zu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); seiten.forEach(s => {
    const namen = s.bilder.map(([b], i) => { const o = nr++; objekt(o, `<</Type/XObject/Subtype/Image/Width ${b.b}/Height ${b.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.d.length}>>`, b.d); return `/B${i} ${o} 0 R`; });
    const t = s.bilder.map(([, x, y, b, h], i) => `q ${f(b)} 0 0 ${f(h)} ${f(x)} ${f(P[1] - y - h)} cm /B${i} Do Q\n`).join('') + (s.linien.length ? 'q .62 .55 .46 RG .5 w [4 3] 0 d ' + s.linien.map(([a, b, c, d]) => `${f(a)} ${f(P[1] - b)} m ${f(c)} ${f(P[1] - d)} l S `).join('') + 'Q\n' : ''), i = nr++; objekt(i, `<</Length ${t.length}>>`, t); const k = nr++; objekt(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(P[0])} ${f(P[1])}]/Resources<</XObject<<${namen.join('')}>>>>/Contents ${i} 0 R>>`); kinder.push(k + ' 0 R');
  });
  const hex = 'FEFF' + [...Array(titel.length)].map((_, i) => ('000' + titel.charCodeAt(i).toString(16)).slice(-4)).join('').toUpperCase(); objekt(1, `<</Type/Catalog/Pages 2 0 R/Lang(${sprache})/ViewerPreferences<</PrintScaling/None/Duplex/Simplex>>>>`); objekt(2, `<</Type/Pages/Count ${kinder.length}/Kids[${kinder.join(' ')}]>>`); objekt(3, `<</Title<${hex}>/Producer(truthfiles.app)>>`);
  const x = lang; zu(`xref\n0 ${nr}\n0000000000 65535 f \n`); for (let i = 1; i < nr; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n'); zu(`trailer\n<</Size ${nr}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`); return new Blob(teile, { type: 'application/pdf' });
}
};
