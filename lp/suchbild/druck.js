/* Das PDF der Suchbilder (spiel.js lädt diese Datei erst beim Tippen auf den Knopf): vorn der Brief, dann fünf Räume mit je zwei großen Aufnahmen, ein Blatt für den Verdacht, hinten die Lösungen und kopfüber der Fall. Alles wird im Browser gezeichnet, nichts verlässt das Gerät. */
window.UB_DRUCK = async (papier, melde) => {
  'use strict';
  const { T, U, l, B, R, bild, seiteF, ringpfad, fuell } = window.UB, D = U.pdf, P = papier === 'letter' ? [2159, 2794] : [2100, 2970], PT = 72 / 254, RAND = 140, BREIT = P[0] - 2 * RAND;
  const TINTE = '#1d140e', GRAU = '#5d4f41', ROT = '#a3231a', LINIE = '#b9a98f', FAM = { fett: '900 {g}px "Playfair Display",Georgia,serif', kursiv: 'italic 400 {g}px "Playfair Display",Georgia,serif', type: '400 {g}px "Special Elite","Courier New",monospace', sans: '400 {g}px Inter,Arial,sans-serif', stark: '700 {g}px Inter,Arial,sans-serif', hand: '400 {g}px "La Belle Aurore",cursive' }, schrift = (a, g) => FAM[a].replace('{g}', g);
  const pause = () => new Promise(f => setTimeout(f, 0)), flaeche = (b, h, s = 1) => { const c = document.createElement('canvas'); c.width = Math.round(b * s); c.height = Math.round(h * s); const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); return [c, g]; };
  const jpeg = async (c, guete) => { await new Promise(f => setTimeout(f)); /* toBlob wartet auf Leerlauf und braucht am Handy sonst eine halbe Minute */ const s = c.toDataURL('image/jpeg', guete); if (s.length < 999) throw new Error('Bild zu groß'); const t = atob(s.slice(s.indexOf(',') + 1)), d = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) d[i] = t.charCodeAt(i); const x = { d, b: c.width, h: c.height }; c.width = c.height = 0; return x; }, lad = s => { const i = new Image(); i.src = s; return i.decode().then(() => i); };
  await Promise.allSettled(['fett', 'kursiv', 'type', 'sans', 'stark', 'hand'].map(a => document.fonts.load(schrift(a, 40), 'Äéñ«')));

  /* Text: umbrechen, setzen, auf eine Höhe einpassen. Geschützte Leerzeichen halten zusammen, französische Zeichen stehen schon in den Texten. */
  const um = (c, text, b) => { const aus = []; let z = ''; for (const w of text.split(' ')) { const n = z ? z + ' ' + w : w; if (z && c.measureText(n).width > b) { aus.push(z); z = w; } else z = n; } if (z) aus.push(z); return aus; };
  const zeilen = (c, text, b) => { let L = um(c, text, b); for (let k = b * .97; L.length > 1 && !L[L.length - 1].includes(' ') && k > b * .75; k -= b * .03) { const M = um(c, text, k); if (M.length > L.length) break; L = M; } return L; };   // kein Wort bleibt allein in der letzten Zeile
  const absatz = (c, art, g, text, x, y, b, k = 1.42) => { c.font = schrift(art, g); for (const z of zeilen(c, text, b)) { y += g * k; c.fillText(z, x, y - g * (k - 1)); } return y; };
  const zeile = (c, art, g, text, x, y, b = 1e9, wo = 'left') => { do { c.font = schrift(art, g); g *= .97; } while (c.measureText(text).width > b && g > 12); c.textAlign = wo; c.fillText(text, x, y); c.textAlign = 'left'; return c.measureText(text).width; };
  const passt = (h, von, bis, malen) => { for (let f = von; f >= bis; f -= .02) { const [c, g] = flaeche(10, 10); const y = malen(g, f, true); c.width = 0; if (y <= h) return f; } return bis; };
  const strich = (c, x, y, b, d = 3, f = TINTE) => { c.fillStyle = f; c.fillRect(x, y, b, d); c.fillStyle = TINTE; };
  const blatt = () => { const [c, g] = flaeche(P[0], P[1], .8); g.fillStyle = '#fff'; g.fillRect(0, 0, P[0], P[1]); g.fillStyle = TINTE; g.textBaseline = 'alphabetic'; return [c, g]; }, fuss = (g, nr) => { g.fillStyle = GRAU; zeile(g, 'type', 32, D.fuss, RAND, P[1] - 92); zeile(g, 'type', 32, String(nr), P[0] - RAND, P[1] - 92, 200, 'right'); g.fillStyle = TINTE; };

  /* Eine Aufnahme mit ihrem Zettel, wie sie auf dem Tisch liegt */
  const aufnahme = async (r, seite, b, zettel = true) => { const [a, f] = await Promise.all([lad(bild(r)), lad(bild(r, '_f'))]), k = b / 1600, [c, g] = flaeche(1600, 1200, k); g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, 1600, 1200); if (seiteF(r) === seite) g.drawImage(f, 0, 0, 1600, 1200);
    if (zettel) { const t = T.zettel[seite === 'a' ? 0 : 1]; g.save(); g.translate(16, 14); g.rotate(-.022); g.font = schrift('hand', 66); const w = g.measureText(t).width + 118; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = '#f3e9d2'; g.fillRect(0, 8, Math.min(w, 520), 86); g.shadowColor = 'transparent'; const m = g.createRadialGradient(35, 46, 2, 39, 51, 17); m.addColorStop(0, '#fff2c4'); m.addColorStop(.5, '#c9973f'); m.addColorStop(1, '#6d4a17'); g.fillStyle = m; g.beginPath(); g.arc(39, 51, 15, 0, 7); g.fill(); g.fillStyle = '#241a12'; zeile(g, 'hand', 66, t, 78, 74, 424); g.restore(); }
    return [c, g]; };

  const seiten = [], schritte = 14; let fertig = 0; const schritt = async () => { melde(Math.round(++fertig / schritte * 100)); await pause(); };

  /* ---------- Blatt 1: das Haus, der Brief, der Auftrag ---------- */
  {
    const [c, g] = blatt(), H = 640, i = await lad(`${B}bild/${T.aussen}.webp`), k = Math.max(BREIT / i.naturalWidth, H / i.naturalHeight), w = BREIT / k, h = H / k; g.imageSmoothingQuality = 'high'; g.drawImage(i, (i.naturalWidth - w) / 2, (i.naturalHeight - h) * .5, w, h, RAND, 130, BREIT, H);
    let y = 130 + H + 156; zeile(g, 'fett', 122, D.titel, RAND, y, BREIT); g.fillStyle = GRAU; y = absatz(g, 'sans', 47, D.unter, RAND, y + 32, BREIT); g.fillStyle = TINTE;
    const X = RAND + 74, W = BREIT - 148, br = T.brief, oben = y + 52, platz = P[1] - 400 - oben, satz = (c, f, nur) => { let y = nur ? 0 : oben + 40; const p = (art, gr, t, b = W) => { y = absatz(c, art, gr * f, t, X, y, b); }; p('type', 46, br.ort); y += 30 * f; p('type', 46, br.anrede); br.p.forEach(t => { y += 24 * f; p('type', 46, t); }); y += 24 * f; p('type', 46, br.ab); y += 6 * f; p('hand', 78, br.name); return y; };
    const f = passt(platz - 70, 1.24, .6, satz), ende = satz(flaeche(10, 10)[1], f, true) + oben + 40; g.fillStyle = '#f8f2e4'; g.strokeStyle = LINIE; g.lineWidth = 3; g.fillRect(RAND, oben, BREIT, ende - oben + 54); g.strokeRect(RAND, oben, BREIT, ende - oben + 54); g.fillStyle = TINTE; satz(g, f);
    y = ende + 54 + 40; const rest = P[1] - 150 - y, q = passt(rest, 1, .62, (c, f) => absatz(c, 'sans', 48 * f, br.dazu, 0, 0, BREIT)); absatz(g, 'sans', 48 * q, br.dazu, RAND, y, BREIT); fuss(g, 1); seiten.push({ bilder: [[await jpeg(c, .88), 0, 0, P[0], P[1]]] }); await schritt();
  }

  /* ---------- Blatt 2 bis 6: je Raum zwei Aufnahmen untereinander, so groß es geht ---------- */
  for (const [n, r] of R.entries()) {
    const [c, g] = blatt(), oben = 290, luft = 38, h = Math.min((P[1] - oben - 160 - luft) / 2, BREIT * .75), b = h * 4 / 3, x = (P[0] - b) / 2, bilder = [];
    const w = zeile(g, 'fett', 112, r.name, x, 214, b * .52); g.fillStyle = GRAU; zeile(g, 'sans', 42, D.aufgabe, x + b, 176, b - w - 60, 'right'); g.strokeStyle = GRAU; g.lineWidth = 4; for (let i = 0; i < 7; i++) g.strokeRect(x + b - 46 - i * 64, 204, 44, 44); g.fillStyle = TINTE; fuss(g, n + 2); bilder.push([await jpeg(c, .86), 0, 0, P[0], P[1]]);
    for (const [i, s] of ['a', 'b'].entries()) { const [k] = await aufnahme(r, s, 1600); bilder.push([await jpeg(k, .86), x, oben + i * (h + luft), b, h]); await schritt(); }
    seiten.push({ bilder });
  }

  /* ---------- Blatt 7: Aussagen, zehn Notizen, die Frage ---------- */
  {
    const [c, g] = blatt(); let y = 214; zeile(g, 'fett', 96, D.aussagen, RAND, y, BREIT); y += 36; const A = Object.values(T.zeugen), satz = (c, f, nur, y0 = 0) => { let y = y0; for (const [wer, was] of A) { c.fillStyle = ROT; y = absatz(c, 'type', 40 * f, wer, RAND, y + 14 * f, BREIT, 1.3); c.fillStyle = TINTE; y = absatz(c, 'kursiv', 54 * f, was, RAND, y + 2, BREIT, 1.32); } return y; }, f = passt(860, 1, .6, satz); y = satz(g, f, false, y);
    y += 60; strich(g, RAND, y, BREIT, 5); y += 124; zeile(g, 'fett', 96, D.verdacht, RAND, y, BREIT); g.fillStyle = GRAU; y = absatz(g, 'sans', 44, D.verdacht_p, RAND, y + 26, BREIT) + 34; g.fillStyle = TINTE; const L = window.UB.mischen(Object.keys(U.urteil.karten)), sp = (BREIT - 60) / 2, bis = P[1] - 560, zh = Math.min(168, (bis - y) / 5);
    L.forEach((id, i) => { const x = RAND + (i % 2) * (sp + 60), o = y + (i >> 1) * zh; g.strokeStyle = TINTE; g.lineWidth = 4; g.strokeRect(x, o + 12, 50, 50); const k = passt(zh - 12, 1, .6, (c, f) => absatz(c, 'sans', 42 * f, U.urteil.karten[id], 0, 0, sp - 80, 1.3)); absatz(g, 'sans', 42 * k, U.urteil.karten[id], x + 78, o + 2, sp - 80, 1.3); }); y += 5 * zh + 84;
    zeile(g, 'fett', 58, D.frage, RAND, y, BREIT); for (let i = 1; i < 4; i++) strich(g, RAND, y + i * 92 + 8, BREIT, 2, LINIE); g.fillStyle = ROT; zeile(g, 'type', 38, D.loesung_p, P[0] - RAND, P[1] - 92, 900, 'right'); g.fillStyle = GRAU; zeile(g, 'type', 32, D.fuss, RAND, P[1] - 92); seiten.push({ bilder: [[await jpeg(c, .88), 0, 0, P[0], P[1]]] }); await schritt();
  }

  /* ---------- Blatt 8 und 9: Lösungen mit Nummern, dann kopfüber der Fall ---------- */
  const loesung = async (g, bilder, r, y, h) => {
    const b = h * 4 / 3, x = RAND + b + 50, w = BREIT - b - 50, [k, m] = await aufnahme(r, 'a', 1200, false); m.lineCap = 'round'; r.u.forEach((u, i) => { u.ringe.forEach(ri => { m.strokeStyle = '#e03a2b'; m.lineWidth = 9; m.stroke(new Path2D(ringpfad(u, ri))); const [a, o, q, z] = ri, px = Math.min(1550, Math.max(50, a + q / 2)), py = Math.min(1150, Math.max(50, o - 8 < 60 ? o + z + 40 : o - 24)); m.fillStyle = '#a3231a'; m.beginPath(); m.arc(px, py, 40, 0, 7); m.fill(); m.fillStyle = '#fff'; m.textBaseline = 'middle'; zeile(m, 'stark', 50, String(i + 1), px, py + 3, 60, 'center'); }); }); bilder.push([await jpeg(k, .84), RAND, y, b, h]);
    zeile(g, 'fett', 64, r.name, x, y + 52, w); const satz = (c, f, nur, y0 = 0, x0 = 0) => { let o = y0; r.u.forEach((u, i) => { c.font = schrift('stark', 38 * f); const kopf = `${i + 1}  ${u.name}`; if (!nur) c.fillText(kopf, x0, o + 46 * f); o = absatz(c, 'sans', 37 * f, `${u.a} / ${u.b}`, x0 + 50 * f, o + 51 * f, w - 50 * f, 1.2) + 7 * f; }); return o; }, f = passt(h - 74, 1.06, .55, satz); satz(g, f, false, y + 74, x);
  };
  const LH = Math.min(710, (P[1] - 260 - 170 - 120) / 3);
  {
    const [c, g] = blatt(), bilder = [null]; zeile(g, 'fett', 96, D.loesung, RAND, 206, BREIT * .5); g.fillStyle = GRAU; zeile(g, 'type', 38, `${T.zettel[0]} / ${T.zettel[1]}`, P[0] - RAND, 200, BREIT * .6, 'right'); g.fillStyle = TINTE; for (let i = 0; i < 3; i++) await loesung(g, bilder, R[i], 262 + i * (LH + 60), LH); fuss(g, 8); bilder[0] = [await jpeg(c, .88), 0, 0, P[0], P[1]]; seiten.push({ bilder }); await schritt();
  }
  {
    const [c, g] = blatt(), bilder = [null]; for (let i = 0; i < 2; i++) await loesung(g, bilder, R[3 + i], 130 + i * (LH + 60), LH); let y = 130 + 2 * (LH + 60) + 6; strich(g, RAND, y, BREIT, 5); y += 40; const N = T.qr.split('/'), QG = 300, m = QG / N.length, unten = P[1] - 150, qy = unten - QG;
    N.forEach((z, j) => [...z].forEach((v, i) => { if (v === '1') g.fillRect(RAND + i * m, qy + j * m, m + .3, m + .3); })); const qf = passt(QG, 1, .6, (c, f) => absatz(c, 'sans', 44 * f, D.qr, 0, 0, BREIT - QG - 60)); absatz(g, 'sans', 44 * qf, D.qr, RAND + QG + 50, qy + 6, BREIT - QG - 60);
    // kopfüber, damit niemand aus Versehen mitliest
    const H = qy - 70 - y, satz = (c, f) => { let o = absatz(c, 'fett', 62 * f, D.fall, 0, 0, BREIT, 1.2) + 12 * f; [...U.urteil.p4, U.urteil.stern].forEach(t => { o = absatz(c, 'sans', 40 * f, t, 0, o + 9 * f, BREIT, 1.38); }); return o; }, f = passt(H, 1.1, .5, satz); g.save(); g.translate(P[0] - RAND, y + H); g.rotate(Math.PI); satz(g, f); g.restore(); fuss(g, 9); bilder[0] = [await jpeg(c, .88), 0, 0, P[0], P[1]]; seiten.push({ bilder }); await schritt();
  }
  return schreibe(seiten, D.titel, l);

  function schreibe(seiten, titel, sprache) {
    const teile = [], orte = [0], kinder = []; let lang = 0, nr = 4; const zu = x => { if (typeof x === 'string') { const a = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) a[i] = x.charCodeAt(i) & 255; x = a; } teile.push(x); lang += x.length; }, f = v => (Math.round(v * PT * 1000) / 1000).toString(), objekt = (n, kopf, strom) => { orte[n] = lang; zu(n + ' 0 obj\n' + kopf); if (strom) { zu('\nstream\n'); zu(strom); zu('\nendstream'); } zu('\nendobj\n'); };
    zu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); seiten.forEach(s => {
      const namen = s.bilder.map(([b], i) => { const o = nr++; objekt(o, `<</Type/XObject/Subtype/Image/Width ${b.b}/Height ${b.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.d.length}>>`, b.d); return `/B${i} ${o} 0 R`; });
      const t = s.bilder.map(([, x, y, b, h], i) => `q ${f(b)} 0 0 ${f(h)} ${f(x)} ${f(P[1] - y - h)} cm /B${i} Do Q\n`).join(''), i = nr++; objekt(i, `<</Length ${t.length}>>`, t); const k = nr++; objekt(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${f(P[0])} ${f(P[1])}]/Resources<</XObject<<${namen.join('')}>>>>/Contents ${i} 0 R>>`); kinder.push(k + ' 0 R');
    });
    const hex = 'FEFF' + [...Array(titel.length)].map((_, i) => ('000' + titel.charCodeAt(i).toString(16)).slice(-4)).join('').toUpperCase(); objekt(1, `<</Type/Catalog/Pages 2 0 R/Lang(${sprache})/ViewerPreferences<</PrintScaling/None>>>>`); objekt(2, `<</Type/Pages/Count ${kinder.length}/Kids[${kinder.join(' ')}]>>`); objekt(3, `<</Title<${hex}>/Producer(truthfiles.app)>>`);
    const x = lang; zu(`xref\n0 ${nr}\n0000000000 65535 f \n`); for (let i = 1; i < nr; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n'); zu(`trailer\n<</Size ${nr}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF\n`); return new Blob(teile, { type: 'application/pdf' });
  }
};
