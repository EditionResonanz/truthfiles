/* Der Spickzettel für zwei als PDF: zweimal dieselbe Karte auf einem Blatt, in der Mitte durchschneiden. Alles entsteht im Browser, nichts wird hochgeladen. Maße in Zehntelmillimetern. */
window.TFSpickzettel = async k => {
  'use strict';
  const { D, M, l } = window.TFSprache, E = D.eigen, P = l === 'en' ? [2159, 2794] : [2100, 2970], PT = 72 / 254, B = P[0], H = P[1] / 2, F = 1.18, TIPP = "'Special Elite'", SERIF = "'Playfair Display'", SANS = "'Inter'", TINTE = '#1f150c', ROST = '#96431c', ROT = '#8e1b1b';
  await Promise.all(['36px ' + TIPP, '900 60px ' + SERIF, '700 60px ' + SERIF, '40px ' + SANS].map(f => document.fonts.load(f, 'Aaé'))); await new Promise(f => setTimeout(f, 20));
  const c = document.createElement('canvas'); c.width = Math.round(B * F); c.height = Math.round(H * F); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(F, F); x.textBaseline = 'alphabetic';
  const L = 170, R = B - 170, schrift = (g, f, s) => { x.font = `${s || ''} ${g}px ${f}`.trim(); };
  /* Fließtext aus Stücken [Text, eingeschoben?], bricht nur an Leerzeichen um, gibt die nächste Grundlinie zurück */
  const fluss = (teile, X, Y, breite, zeile) => {
    const w = [[]]; for (const [t, ein] of teile) t.split(/([ \n]+)/).forEach(s => { if (!s) return; if (/^[ \n]+$/.test(s)) w.push([]); else w[w.length - 1].push([s, ein]); });
    const leer = x.measureText(' ').width; let z = X; for (const q of w) { if (!q.length) continue; const b = q.reduce((s, [t]) => s + x.measureText(t).width, 0); if (z > X && z + b > X + breite) { z = X; Y += zeile; } for (const [t, ein] of q) { x.fillStyle = ein ? ROST : TINTE; x.fillText(t, z, Y); z += x.measureText(t).width; } z += leer; } return Y + zeile;
  };
  const passt = (t, g, f, s, breite) => { do { schrift(g, f, s); g -= 2; } while (x.measureText(t).width > breite && g > 30); };
  /* Stempel */
  x.save(); schrift(44, TIPP); const sb = x.measureText(E.karte).width; x.translate(R - sb / 2 - 26, 205); x.rotate(.075); x.strokeStyle = ROT; x.lineWidth = 6; x.strokeRect(-sb / 2 - 26, -46, sb + 52, 82); x.fillStyle = ROT; x.textAlign = 'center'; x.fillText(E.karte, 0, 15); x.restore();
  x.fillStyle = TINTE; passt(k.titel, 104, SERIF, '900', R - L - sb - 130); x.fillText(k.titel, L, 235); schrift(43, SANS); let Y = fluss([[k.regel, 0]], L, 335, R - L, 62);
  schrift(33, TIPP); x.fillStyle = '#6b4a2a'; x.fillText(E.klingt, L, Y + 26); schrift(58, SERIF, '700'); Y = fluss(M.teile('eigen', k.satz), L, Y + 100, R - L, 76);
  /* Wörter links, eigene Wörter rechts */
  const oben = Y + 14, zh = Math.min(98, (H - 210 - oben) / 6), mitte = L + (R - L) * .56; x.strokeStyle = 'rgba(74,51,31,.55)'; x.lineWidth = 2.5; x.setLineDash([3, 9]); x.beginPath(); x.moveTo(L, oben - 34); x.lineTo(R, oben - 34); x.stroke(); x.setLineDash([]);
  let zl = oben + 40; for (const w of E.woerter) { schrift(42, SANS); x.fillStyle = '#5d4122'; x.fillText(w, L, zl); schrift(44, SANS, '700'); const X = L + (mitte - L) * .4, t = M.teile('eigen', w), b = t.reduce((s, [q]) => s + x.measureText(q).width, 0); if (b > mitte - X - 40) schrift(Math.floor(44 * (mitte - X - 40) / b), SANS, '700'); fluss(t, X, zl, 9999, 0); zl += zh; }
  schrift(33, TIPP); x.fillStyle = '#6b4a2a'; x.fillText(E.mein, mitte + 20, oben + 38); x.strokeStyle = 'rgba(74,51,31,.5)'; x.lineWidth = 2; for (let i = 1; i <= 5; i++) { x.beginPath(); x.moveTo(mitte + 20, oben + 46 + i * zh); x.lineTo(R, oben + 46 + i * zh); x.stroke(); }
  schrift(34, TIPP); x.fillStyle = ROT; x.fillText(E.schluss, L, H - 92); schrift(26, TIPP); x.fillStyle = '#7a6650'; x.textAlign = 'right'; x.fillText('truthfiles.app' + (/truthfiles\.app$/.test(location.hostname) ? location.pathname : ''), R, H - 92);
  const s = atob(c.toDataURL('image/jpeg', .92).split(',')[1]), d = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i);
  /* ---------- PDF: ein Bild, zweimal gezeigt ---------- */
  const teile = [], orte = [0]; let lang = 0; const zu = a => { if (typeof a === 'string') { const q = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) q[i] = a.charCodeAt(i) & 255; a = q; } teile.push(a); lang += a.length; }, f = v => (Math.round(v * PT * 1000) / 1000).toString(), objekt = (n, kopf, strom) => { orte[n] = lang; zu(n + ' 0 obj\n' + kopf); if (strom) { zu('\nstream\n'); zu(strom); zu('\nendstream'); } zu('\nendobj\n'); };
  zu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); const malen = y => `q ${f(B)} 0 0 ${f(H)} 0 ${f(y)} cm /B Do Q\n`, strom = malen(H) + malen(0) + `q .55 .48 .4 RG .6 w [4 3] 0 d 0 ${f(H)} m ${f(B)} ${f(H)} l S Q\n`, name = k.titel.replace(/\u2060/g, ''), hex = 'FEFF' + [...Array(name.length)].map((_, i) => ('000' + name.charCodeAt(i).toString(16)).slice(-4)).join('').toUpperCase();
  objekt(1, `<</Type/Catalog/Pages 2 0 R/Lang(${l})/ViewerPreferences<</PrintScaling/None/Duplex/Simplex>>>>`); objekt(2, '<</Type/Pages/Count 1/Kids[6 0 R]>>'); objekt(3, `<</Title<${hex}>/Producer(truthfiles.app)>>`); objekt(4, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${d.length}>>`, d); objekt(5, `<</Length ${strom.length}>>`, strom); objekt(6, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(P[0])} ${f(P[1])}]/Resources<</XObject<</B 4 0 R>>>>/Contents 5 0 R>>`);
  const y = lang; zu('xref\n0 7\n0000000000 65535 f \n'); for (let i = 1; i < 7; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n'); zu(`trailer\n<</Size 7/Root 1 0 R/Info 3 0 R>>\nstartxref\n${y}\n%%EOF\n`); return new Blob(teile, { type: 'application/pdf' });
};
