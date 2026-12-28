/* Das Heft für den Escape-Room zu Hause als PDF (lp/schloss/schloss.js lädt diese Datei erst, wenn jemand drucken will).
   Reihenfolge: Plan für die Spielleitung, Brief des Nachtportiers, Rätselblätter, Seite aus dem Gästebuch, Lösungen. Jede Seite wird einzeln gezeichnet, als Bild eingepackt und gleich wieder freigegeben, wichtig auf dem Handy.
   Nichts verlässt das Gerät. Maße in Zehntelmillimetern, jede Seite 1880 x 2560 wie die Blätter in blaetter.js. */
(function () {
  'use strict';
  var F = window.TFBlatt, H = F.hilf, B = F.W, L = F.H, PT = 72 / 254, PAPIER = { letter: [2159, 2794], a4: [2100, 2970] }, DPI = 250, TINTE = '#1d1713', ROT = '#8e1b1b';
  function jpeg(c, guete) { return new Promise(function (f, w) { c.toBlob(function (b) { if (!b) return w(new Error('Bild zu groß')); b.arrayBuffer().then(function (a) { f({ d: new Uint8Array(a), b: c.width, h: c.height }); }, w); }, 'image/jpeg', guete); }); }
  function pause() { return new Promise(function (f) { setTimeout(f, 0); }); }

  /* ---- Bausteine ---- */
  function siegel(c, x, y, r) { c.strokeStyle = TINTE; c.lineWidth = r * .085; H.achteck(c, x, y, r); c.stroke(); c.lineWidth = r * .03; H.achteck(c, x, y, r * .86); c.stroke(); c.fillStyle = TINTE; H.note(c, x - r * .14, y + r * .37, r * .88); }
  function grund(c, o, farbe) { H.papier(c, 0, 0, B, L, farbe || '#ebe0c6', o); c.fillStyle = TINTE; }
  function block(c, art, g, fam, t, x, y, b, zh, max) { var a = H.absatz(c, art, g, fam, t, b, max || 99); a.z.forEach(function (s, i) { H.text(c, s, x, y + i * a.g * zh); }); return y + (a.z.length - 1) * a.g * zh; }
  function hoch(c, art, g, fam, t, b, zh) { H.schrift(c, art, g, fam); return H.umbruch(c, t, b).length * g * zh; }

  /* ---- Für die Spielleitung: vorn Vorbereitung und Verstecke, dahinter die Tipps. Große Schrift, denn gelesen wird bei wenig Licht ---- */
  function planKopf(c, D, titel, unter) { siegel(c, 112, 108, 78); H.passt(c, '400', 88, titel, 1640, 'lime'); H.text(c, titel, 226, unter ? 112 : 138); if (unter) { H.schrift(c, 'italic 400', 42, 'alt'); H.text(c, unter, 228, 172); } c.fillRect(0, 222, B, 7); }
  function schrittText(D, h, i) { return H.fuell(i === 2 && h.handy ? D.dr.plan_handy : D.dr.plan[i], { min: h.min, n: h.st.length, code: h.code }); }
  function plan(D, h) { return { fuer: 'dich', male: function (c, o) {
    grund(c, o, '#f1eadb'); planKopf(c, D, D.dr.plan_h, H.fuell(D.dr.plan_u, { min: h.min, n: h.st.length }));
    var n = h.st.length, zeile = 124, unten = 200 + (h.handy ? 120 : 0), g = 46, zh = 1.28, ab = 30, i, y, hoehe; do { hoehe = 0; for (i = 0; i < D.dr.plan.length; i++) hoehe += hoch(c, '400', g, 'alt', schrittText(D, h, i), B - 124, zh) + ab; if (300 + hoehe + 70 + n * zeile + unten < L) break; if (g > 40) g -= .5; else if (zeile > 104) zeile -= 2; else g -= .5; } while (g > 30);
    y = 306; for (i = 0; i < D.dr.plan.length; i++) { c.strokeStyle = TINTE; c.lineWidth = 3.5; H.achteck(c, 42, y - g * .34, 39); c.stroke(); c.fillStyle = TINTE; H.schrift(c, '400', 46, 'lime'); H.text(c, String(i + 1), 42, y - g * .34 + 16, 'center'); y = block(c, '400', g, 'alt', schrittText(D, h, i), 112, y, B - 124, zh) + g * zh + ab; }
    var X = [0, 84, 200, 900, 1190], K = D.dr.kopf, m, a; y += 4; c.fillRect(0, y - 14, B, 4); H.schrift(c, 'italic 400', 36, 'alt'); H.text(c, K[1], X[2], y + 34); H.text(c, K[2], X[3], y + 34); H.text(c, K[3], X[4], y + 34); H.linie(c, 0, y + 52, B, y + 52, 2, TINTE); y += 52;
    h.st.forEach(function (s, i) {
      var letzt = i === n - 1, name = H.fuell(D.br.zimmer, { n: s.zimmer }) + ': ' + s.name, u = s.echt ? D.dr.letztes : D.dr.letztes_handy; m = y + zeile / 2; c.lineWidth = 4; c.strokeStyle = TINTE; c.strokeRect(4, m - 24, 48, 48); H.schrift(c, '400', 72, 'lime'); H.text(c, String(i + 1), X[1], m + 25);
      H.passt(c, '700', 44, name, X[3] - X[2] - 24, 'alt'); H.text(c, name, X[2], letzt ? m - 4 : m + 14); if (letzt) { H.passt(c, 'italic 400', 36, u, X[3] - X[2] - 24, 'alt'); H.text(c, u, X[2], m + 38); }
      c.fillStyle = ROT; H.schrift(c, '400', 62, 'type'); H.text(c, s.code, X[3], m + 20); c.fillStyle = TINTE; a = H.absatz(c, '400', 44, 'type', s.ort || D.dr.tisch, B - X[4], 2); a.z.forEach(function (t, k) { H.text(c, t, X[4], m + 14 + (k - (a.z.length - 1) / 2) * a.g * 1.15); }); y += zeile; H.linie(c, 0, y, B, y, 1.5, TINTE, [3, 7]);
    });
    if (h.handy) { H.schrift(c, 'italic 400', 40, 'alt'); var b = H.text(c, D.ba.schluss + ':', X[2], y + 66); a = H.absatz(c, '400', 42, 'type', h.schluss, B - X[2] - b - 20, 2); a.z.forEach(function (t, k) { H.text(c, t, X[2] + b + 20, y + 66 + k * a.g * 1.15); }); }
    H.schrift(c, 'italic 400', 44, 'alt'); [[D.dr.los, 0, 860], [D.dr.bis, 940, 940]].forEach(function (f) { var b = H.text(c, f[0], f[1], L - 40); H.linie(c, f[1] + b + 18, L - 32, f[1] + f[2], L - 32, 2.5, TINTE); });
  } }; }
  function tippseite(D, h) { return { fuer: 'dich', male: function (c, o) {
    grund(c, o, '#f1eadb'); planKopf(c, D, D.dr.tipps_h, D.dr.tipps_u); var g = 52, wort = function () { H.schrift(c, 'italic 400', g * .94, 'alt'); return 92 + Math.max.apply(0, [1, 2].map(function (n) { return H.breit(c, H.fuell(D.br.tipp, { n: n })); })) + 26; }, x, hh; H.schrift(c, '400', g, 'alt');
    var hoehe = function () { x = wort(); return h.st.reduce(function (n, s) { return n + g * 1.42 + 34 + s.tipp.reduce(function (m, t) { return m + hoch(c, '400', g, 'alt', t, B - x, 1.28) + 12; }, 0); }, 0); }; while ((hh = hoehe()) > L - 330 && g > 28) g -= .5; var luft = Math.min(60, (L - 330 - hh) / h.st.length), y = 326;
    h.st.forEach(function (s, i) {
      c.fillStyle = TINTE; H.schrift(c, '400', g * 1.4, 'lime'); H.text(c, String(i + 1), 4, y + g * .1); H.schrift(c, '700', g * 1.06, 'alt'); H.text(c, H.fuell(D.br.zimmer, { n: s.zimmer }) + ': ' + s.name, 92, y); y += g * 1.42;
      s.tipp.forEach(function (t, k) { H.schrift(c, 'italic 400', g * .94, 'alt'); c.fillStyle = ROT; H.text(c, H.fuell(D.br.tipp, { n: k + 1 }), 92, y); c.fillStyle = TINTE; y = block(c, '400', g, 'alt', t, x, y, B - x, 1.28) + g * 1.28 + 12; }); y += 34 + luft;
    });
  } }; }

  /* ---- Brief des Nachtportiers, darüber das Schlüsselbrett: Nur die Zimmer, aus denen ein Blatt mitspielt, haben noch ihren Schlüssel ---- */
  function brief(D, h) { return { fuer: 'alle', male: function (c, o) {
    grund(c, o); var i, x, da = h.st.map(function (s) { return s.zimmer; }); siegel(c, B / 2, 118, 92); H.schrift(c, '400', 132, 'lime'); H.text(c, D.blatt.haus, B / 2, 356, 'center'); H.schrift(c, 'italic 400', 44, 'alt'); H.text(c, D.dr.brief_ort.replace(/^[^,]*,\s*/, ''), B / 2, 420, 'center');
    c.fillRect(120, 470, B - 240, 8); c.fillRect(120, 484, B - 240, 2.5);
    for (i = 1; i <= 8; i++) { x = 120 + (B - 240) * (i - .5) / 8; c.fillStyle = TINTE; c.fillRect(x - 5, 478, 10, 26); c.beginPath(); c.arc(x, 510, 9, 0, 7); c.fill(); if (da.indexOf(i) > -1) { c.save(); c.translate(x, 612); c.scale(.42, .42); H.anhaenger(c, 0, 0, i, D, Object.assign({}, o, { klein: true })); c.restore(); } else { H.schrift(c, '400', 34, 'lime'); H.text(c, String(i), x, 566, 'center'); } }
    c.fillStyle = TINTE; H.passt(c, '400', 40, D.dr.brief_tag, 1000, 'type'); H.text(c, D.dr.brief_tag, B - 120, 800, 'right'); H.schrift(c, '400', 46, 'type'); H.text(c, D.dr.brief_an, 120, 890);
    var n = h.st.length, w = { min: h.min, n: D.dr.zahlwort ? D.dr.zahlwort[n] : n, wahl: n === 8 ? D.dr.brief_alle : H.fuell(D.dr.brief_teil, { n: D.dr.zahlwort ? D.dr.zahlwort[n] : n }) }, T = D.dr.brief.map(function (t) { return H.fuell(t, w); }), g = 52, zh = 1.42, ab = 34, raum = 2070 - 966, hh; do { hh = T.reduce(function (m, t) { return m + hoch(c, '400', g, 'type', t, B - 240, zh) + ab; }, 0); if (hh <= raum) break; g -= .5; } while (g > 30);
    var y = 966; T.forEach(function (t) { y = block(c, '400', g, 'type', t, 120, y, B - 240, zh) + g * zh + ab; }); H.schrift(c, '400', 112, 'hand'); H.text(c, D.dr.brief_von, B - 160, Math.min(2160, y + 50), 'right');
    /* Hausordnung wie ein Emailschild neben der Zimmertür */
    var hy = 2236, hh2 = 304; c.lineWidth = 8; c.strokeStyle = TINTE; ecken(c, 60, hy, B - 120, hh2, 34); if (!o.weiss) { c.fillStyle = '#f6f0e2'; c.fill(); } c.stroke(); c.lineWidth = 2.5; ecken(c, 78, hy + 18, B - 156, hh2 - 36, 26); c.stroke(); c.fillStyle = TINTE; H.schrift(c, '400', 50, 'lime'); H.text(c, D.dr.regeln_h, 120, hy + 84);
    D.dr.regeln.forEach(function (r, i) { var s = i % 2, bx = 120 + s * 830, a = H.absatz(c, '400', 35, 'alt', r, 770, 2); a.z.forEach(function (t, k) { H.text(c, t, bx, hy + 146 + Math.floor(i / 2) * 82 + k * a.g * 1.1 - (a.z.length - 1) * 8); }); });
  } }; }
  function ecken(c, x, y, b, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + b - r, y); c.lineTo(x + b, y + r); c.lineTo(x + b, y + h - r); c.lineTo(x + b - r, y + h); c.lineTo(x + r, y + h); c.lineTo(x, y + h - r); c.lineTo(x, y + r); c.closePath(); }

  /* ---- Die Blätter ---- */
  function blattSeite(D, h, s) { return { fuer: 'alle', male: function (c, o, k) { F.male(c, D, h.raetsel(s.art, s.code, s.saat), { weiss: o.weiss, code: s.code, mass: k, qr: s.qr, qrtext: D.dr.qr, echt: s.echt ? D.dr.echt : '' }); } }; }

  /* ---- Letzte Seite aus dem Gästebuch, kommt in die Kiste ---- */
  function buch(D, h) { return { fuer: 'kiste', male: function (c, o) {
    grund(c, o); var X = [70, 330, 1350], K = D.dr.buch_kopf, y = 270, i; siegel(c, B - 130, 116, 82); H.schrift(c, '400', 116, 'lime'); H.text(c, D.dr.buch_h, 40, 142); c.fillRect(0, 190, B, 8); c.fillRect(0, 204, B, 2.5);
    H.schrift(c, 'italic 400', 38, 'alt'); K.forEach(function (t, k) { H.text(c, t, X[k], y - 12); }); H.linie(c, 0, y + 10, B, y + 10, 2.5, TINTE); H.linie(c, 270, 206, 270, y + 10 + 9 * 92, 2, ROT); H.linie(c, 1290, 206, 1290, y + 10 + 9 * 92, 2, ROT);
    for (i = 0; i < 9; i++) { var u = y + 10 + i * 92 + 66; c.fillStyle = i === 8 ? ROT : TINTE; H.schrift(c, '400', 66, 'hand'); H.text(c, String(i + 1), X[0] + 40, u); var w = i === 8 ? D.dr.neun : D.dr.gaeste[i], v = i === 8 ? D.dr.neun_zeit : D.dr.weg; H.passt(c, '400', 72, w, 900, 'hand'); H.text(c, w, X[1], u); H.passt(c, '400', 62, v, 470, 'hand'); H.text(c, v, X[2], u); H.linie(c, 0, u + 26, B, u + 26, 1.5, TINTE); }
    c.fillStyle = TINTE; y += 10 + 9 * 92 + 104; D.dr.ende.forEach(function (t, k) { var letzt = k === D.dr.ende.length - 1; y = block(c, '400', letzt ? 92 : 47, letzt ? 'hand' : 'type', t, letzt ? 120 : 40, y + (letzt ? 40 : 0), B - 80, 1.42) + 96; });
    y = Math.max(y + 10, 1880); H.schrift(c, '400', 60, 'lime'); H.text(c, D.dr.eintrag, 40, y); for (i = 0; i < 6; i++) H.linie(c, 40 + (i % 2) * 920, y + 112 + Math.floor(i / 2) * 104, 40 + (i % 2) * 920 + 860, y + 112 + Math.floor(i / 2) * 104, 2.5, TINTE);
    y += 112 + 208 + 118; H.schrift(c, 'italic 400', 40, 'alt'); [[D.dr.zeit, 40, 620], [D.dr.datum, 720, 480]].forEach(function (f) { var b = H.text(c, f[0], f[1], y); H.linie(c, f[1] + b + 18, y + 8, f[1] + f[2], y + 8, 2.5, TINTE); });
    if (h.qr) { H.qr(c, h.qr, B - 250, L - 250, 250); H.schrift(c, 'italic 400', 32, 'alt'); var a = H.absatz(c, 'italic 400', 32, 'alt', D.dr.weiter, 1040, 2, true); a.z.forEach(function (t, k) { H.text(c, t, B - 280, L - 34 - (a.z.length - 1 - k) * 42, 'right'); }); }
  } }; }

  /* ---- Lösungen, vier auf einer Seite ---- */
  function loesungen(D, h) { var aus = []; for (var i = 0; i < h.st.length; i += 4) aus.push((function (ab) { return { fuer: 'dich', male: function (c, o, k) {
    grund(c, { weiss: true }); H.schrift(c, '400', 46, 'lime'); H.text(c, D.dr.loes_h, 0, 44); var f = .478; h.st.slice(ab, ab + 4).forEach(function (s, j) { var x = j % 2 * (B - B * f), y = 78 + Math.floor(j / 2) * (L * f + 26); c.save(); c.translate(x, y); c.scale(f, f); c.beginPath(); c.rect(0, 0, B, L); c.clip(); F.male(c, D, h.raetsel(s.art, s.code, s.saat), { weiss: true, zeig: 1, code: s.code, mass: k * f }); c.restore(); c.strokeStyle = '#8a7a66'; c.lineWidth = 2; c.strokeRect(x - 8, y - 8, B * f + 16, L * f + 16); });
  } }; })(i)); return aus; }

  function folge(D, h) { return [plan(D, h), tippseite(D, h), brief(D, h)].concat( h.st.map(function (s) { return blattSeite(D, h, s); }), [buch(D, h)], loesungen(D, h)); }

  /* eine Seite auf eine eigene Leinwand; k = Bildpunkte je Zehntelmillimeter */
  function leinwand(s, k, o) { var c = F.leinwand(B * k, L * k), t = c.getContext('2d', { alpha: false }); t.fillStyle = '#fff'; t.fillRect(0, 0, c.width, c.height); t.imageSmoothingQuality = 'high'; t.scale(k, k); s.male(t, o, k); return c; }
  async function machen(seiten, D, h, schritt) {
    var P = PAPIER[h.papier] || PAPIER.a4, x = (P[0] - B) / 2, y = (P[1] - L) / 2, aus = []; for (var i = 0; i < seiten.length; i++) { if (schritt) schritt(i + 1, seiten.length); await pause(); var c = leinwand(seiten[i], DPI / 254, { weiss: h.weiss }), f = seiten[i].fuer; aus.push({ P: P, bilder: [[await jpeg(c, .85), x, y, B, L]], text: f ? [x, Math.min(P[1] - 62, y + L + 52), H.fuell(D.dr.seite, { i: i + 1, n: seiten.length }) + ', ' + D.dr['fuer_' + f]] : null }); c.width = c.height = 0; }
    var b = schreibe(aus, h.titel, h.sprache); b.seiten = aus.length; return b;
  }
  function heft(D, h, schritt) { return machen(folge(D, h), D, h, schritt); }
  function blatt(D, h) { return machen([{ male: function (c, o, k) { F.male(c, D, h.raetsel(h.art, h.code, h.saat), { weiss: o.weiss, code: h.code, mass: k }); } }], D, h); }

  /* Text für die eingebaute Schrift Helvetica (WinAnsi) */
  var WIN = { '\u20ac': 128, '\u201a': 130, '\u201e': 132, '\u2026': 133, '\u0152': 140, '\u2018': 145, '\u2019': 146, '\u201c': 147, '\u201d': 148, '\u2013': 150, '\u2014': 151, '\u0153': 156, '\u202f': 160 };
  function win(t) { return t.split('').map(function (z) { var n = WIN[z] || z.charCodeAt(0); if (n > 255) n = 63; return n === 40 || n === 41 || n === 92 ? '\\' + String.fromCharCode(n) : String.fromCharCode(n); }).join(''); }
  function schreibe(seiten, titel, sprache) {
    var teile = [], lang = 0, orte = [0], zu = function (x) { if (typeof x === 'string') { var a = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) a[i] = x.charCodeAt(i) & 255; x = a; } teile.push(x); lang += x.length; }, nr = 5, f = function (v) { return (Math.round(v * PT * 1000) / 1000).toString(); };
    var objekt = function (n, kopf, strom) { orte[n] = lang; zu(n + ' 0 obj\n' + kopf); if (strom) { zu('\nstream\n'); zu(strom); zu('\nendstream'); } zu('\nendobj\n'); }, hex = function (t) { var s = 'FEFF'; for (var i = 0; i < t.length; i++) s += ('000' + t.charCodeAt(i).toString(16)).slice(-4); return '<' + s.toUpperCase() + '>'; }, kinder = [];
    zu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); objekt(4, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
    seiten.forEach(function (s) {
      var P = s.P, namen = s.bilder.map(function (b, i) { var n = nr++; objekt(n, '<</Type/XObject/Subtype/Image/Width ' + b[0].b + '/Height ' + b[0].h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + b[0].d.length + '>>', b[0].d); return '/B' + i + ' ' + n + ' 0 R'; });
      var t = s.bilder.map(function (b, i) { return 'q ' + f(b[3]) + ' 0 0 ' + f(b[4]) + ' ' + f(b[1]) + ' ' + f(P[1] - b[2] - b[4]) + ' cm /B' + i + ' Do Q\n'; }).join('');
      if (s.text) t += 'BT .42 .36 .30 rg /F 7.4 Tf ' + f(s.text[0]) + ' ' + f(P[1] - s.text[1]) + ' Td (' + win(s.text[2]) + ') Tj ET\n';
      var i = nr++; objekt(i, '<</Length ' + t.length + '>>', t); var k = nr++; objekt(k, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + f(P[0]) + ' ' + f(P[1]) + ']/Resources<</Font<</F 4 0 R>>/XObject<<' + namen.join('') + '>>>>/Contents ' + i + ' 0 R>>'); kinder.push(k + ' 0 R');
    });
    objekt(1, '<</Type/Catalog/Pages 2 0 R/Lang(' + sprache + ')/ViewerPreferences<</PrintScaling/None/Duplex/Simplex>>>>'); objekt(2, '<</Type/Pages/Count ' + kinder.length + '/Kids[' + kinder.join(' ') + ']>>'); objekt(3, '<</Title ' + hex(titel) + '/Producer(truthfiles.app)>>');
    var x = lang; zu('xref\n0 ' + nr + '\n0000000000 65535 f \n'); for (var i = 1; i < nr; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n'); zu('trailer\n<</Size ' + nr + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF\n'); return new Blob(teile, { type: 'application/pdf' });
  }
  window.TFSchlossDruck = { heft: heft, blatt: blatt, folge: folge, leinwand: leinwand };
})();
