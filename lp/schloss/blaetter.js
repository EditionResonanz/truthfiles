/* Zeichnet die acht Blätter aus dem Hotel Oktave (lp/schloss/). Maße in Zehntelmillimetern, jedes Blatt 1880 x 2560, passt auf A4 und US Letter.
   Die Rätsel kommen aus zahlen.js. D = Texte der Sprache (blatt.*), d = Rätsel, o = { weiss: Tinte sparen, zeig: 0 bis 1 Lösung einblenden, qr: Code, qrtext, echt: Text am letzten Blatt } */
(function () {
  'use strict';
  var Z = TFZahlen, W = 1880, H = 2560, TINTE = '#1d1713', ROT = '#8e1b1b', BLAU = '#2d3a72', B = {};
  var FAM = { lime: 'ZS Limelight', gothic: 'ZS Gothic', alt: 'ZS Alt', hand: 'La Belle Aurore', type: 'Special Elite', sans: 'Inter' };

  /* ---- Handwerkszeug ---- */
  function leinwand(b, h) { var c = document.createElement('canvas'); c.width = Math.round(b); c.height = Math.round(h); return c; }
  function schrift(c, art, g, fam) { c.font = (art || '400') + ' ' + g + 'px "' + (FAM[fam] || fam) + '", Georgia, serif'; }
  function breit(c, t, sp) { return c.measureText(t).width + (sp ? sp * (t.length - 1) : 0); }
  function text(c, t, x, y, wo, sp) {
    c.textBaseline = 'alphabetic'; if (!sp) { c.textAlign = wo || 'left'; c.fillText(t, x, y); return c.measureText(t).width; }
    var b = breit(c, t, sp), a = wo === 'center' ? x - b / 2 : wo === 'right' ? x - b : x; c.textAlign = 'left';
    for (var i = 0; i < t.length; i++) { c.fillText(t[i], a + c.measureText(t.slice(0, i)).width + i * sp, y); } return b;
  }
  function passt(c, art, g, t, b, fam, spf) { do { schrift(c, art, g, fam); if (breit(c, t, (spf || 0) * g) <= b) break; g *= .97; } while (g > 14); return g; }
  function umbruch(c, t, b) { var aus = [], z = ''; t.split(' ').forEach(function (w) { var n = z ? z + ' ' + w : w; if (z && c.measureText(n).width > b) { aus.push(z); z = w; } else z = n; }); if (z) aus.push(z); return aus; }
  function schoen(c, t, b) { var a = umbruch(c, t, b), n = a.length, r = a; for (var f = .96; f > .5 && n > 1; f -= .04) { var x = umbruch(c, t, b * f); if (x.length > n) break; r = x; } return r; }
  function absatz(c, art, g, fam, t, b, max, ruhig) { var z; do { schrift(c, art, g, fam); z = (ruhig ? schoen : umbruch)(c, t, b); if (z.length <= max && z.every(function (s) { return c.measureText(s).width <= b * 1.005; })) break; g *= .965; } while (g > 14); return { z: z, g: g }; }
  function linie(c, x1, y1, x2, y2, d, farbe, muster) { c.save(); c.strokeStyle = farbe || c.fillStyle; c.lineWidth = d || 2; c.setLineDash(muster || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
  function rund(c, x, y, b, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + b, y, x + b, y + h, r); c.arcTo(x + b, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + b, y, r); c.closePath(); }
  function achteck(c, x, y, r, dreh, sx) { c.beginPath(); for (var i = 0; i < 8; i++) { var a = Math.PI / 8 + i * Math.PI / 4 + (dreh || 0); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r * (sx || 1), y + Math.sin(a) * r); } c.closePath(); }
  function fuell(t, w) { return t.replace(/\{(\w+)\}/g, function (_, k) { return w[k] == null ? '' : w[k]; }); }
  function uhrzeit(m, l) { var s = Math.floor(m / 60), q = ('0' + m % 60).slice(-2); return l === 'en' ? (s % 12 || 12) + ':' + q : s + (l === 'fr' ? ' h ' : l === 'it' ? '.' : ':') + q; }
  /* Papierton mit Korn; bei „Tinte sparen“ bleibt alles weiß */
  function papier(c, x, y, b, h, farbe, o, kraft) { c.fillStyle = o.weiss ? '#fff' : farbe; c.fillRect(x, y, b, h); if (o.weiss || !B.korn) return; c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = kraft || .7; c.drawImage(B.korn, x, y, b, Math.max(h, b * B.korn.height / B.korn.width)); c.restore(); }
  /* Zettel, der auf dem Fundzettel klebt: Schatten nur auf Papierton */
  function auflage(c, x, y, b, h, farbe, o, dreh, malen) {
    c.save(); c.translate(x + b / 2, y + h / 2); c.rotate(dreh || 0); c.translate(-b / 2, -h / 2); if (!o.weiss) { c.save(); c.shadowColor = 'rgba(40,24,10,.45)'; c.shadowBlur = 26 * o.mass; c.shadowOffsetX = 7 * o.mass; c.shadowOffsetY = 10 * o.mass; c.fillStyle = farbe; c.fillRect(0, 0, b, h); c.restore(); }
    papier(c, 0, 0, b, h, farbe, o, .55); c.fillStyle = TINTE; malen(b, h); c.restore();
  }
  function krumm(c, x1, y1, x2, y2, r, d, farbe) { c.save(); c.strokeStyle = farbe || c.fillStyle; c.lineWidth = d; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); var n = 5; for (var i = 1; i <= n; i++) c.lineTo(x1 + (x2 - x1) * i / n + (i < n ? (r() - .5) * 5 : 0), y1 + (y2 - y1) * i / n + (i < n ? (r() - .5) * 5 : 0)); c.stroke(); c.restore(); }
  /* Kringel in Rot um ein Ergebnis, wächst mit t */
  function kringel(c, x, y, rx, ry, t, d) { if (t <= 0) return; c.save(); c.strokeStyle = ROT; c.lineWidth = d || 9; c.lineCap = 'round'; c.beginPath(); for (var i = 0; i <= 40 * Math.min(1, t); i++) { var a = -2.2 + i / 40 * 6.7, f = 1 + .05 * Math.sin(a * 2.1) + i * .0012; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f); } c.stroke(); c.restore(); }
  function teil(t, i, n) { return Math.max(0, Math.min(1, t * n - i)); }   // t für den i-ten von n Schritten

  /* ---- Fundzettel: Kopf und Fuß ---- */
  function note(c, x, y, g) { c.save(); c.translate(x, y); c.rotate(-.35); c.beginPath(); c.ellipse(0, 0, g * .30, g * .21, 0, 0, 7); c.fill(); c.restore(); c.fillRect(x + g * .22, y - g * 1.02, g * .075, g * .98); c.beginPath(); c.moveTo(x + g * .22, y - g * 1.02); c.bezierCurveTo(x + g * .34, y - g * .72, x + g * .72, y - g * .66, x + g * .52, y - g * .18); c.bezierCurveTo(x + g * .58, y - g * .50, x + g * .40, y - g * .60, x + g * .22, y - g * .66); c.closePath(); c.fill(); }
  function anhaenger(c, x, y, nr, D, o) {   // Schlüsselanhänger, achteckig wie die Oktave
    c.save(); c.translate(x, y); c.rotate(.10); if (!o.weiss) { c.save(); c.shadowColor = 'rgba(40,24,10,.4)'; c.shadowBlur = 20 * o.mass; c.shadowOffsetX = 5 * o.mass; c.shadowOffsetY = 8 * o.mass; achteck(c, 0, 0, 158, 0, .84); c.fillStyle = '#c9a25c'; c.fill(); c.restore(); }
    c.strokeStyle = TINTE; c.lineWidth = 10; c.beginPath(); c.arc(0, -188, 52, 0, 7); c.stroke(); achteck(c, 0, 0, 158, 0, .84); c.fillStyle = o.weiss ? '#fff' : '#cfab68'; c.fill(); c.lineWidth = 7; c.stroke(); achteck(c, 0, 0, 140, 0, .84); c.lineWidth = 2.4; c.stroke(); c.beginPath(); c.arc(0, -112, 15, 0, 7); c.fillStyle = o.weiss ? '#fff' : '#e9dfc8'; c.fill(); c.lineWidth = 5; c.stroke();
    c.fillStyle = TINTE; schrift(c, '400', 172, 'lime'); text(c, String(nr), 0, 78, 'center'); if (!o.klein) { passt(c, '600', 20, D.blatt.haus.toUpperCase(), 128, 'sans'); text(c, D.blatt.haus.toUpperCase(), 0, 112, 'center'); } c.restore();
  }
  var ENG = (2286 - 492) / (2422 - 492);
  function kopf(c, D, d, o) {
    var P = D.blatt, T = P[d.art], x = 40; papier(c, 0, 0, W, H, '#ebe0c6', o); c.fillStyle = TINTE; c.fillRect(0, 0, W, 9); c.fillRect(0, 17, W, 3);
    c.strokeStyle = TINTE; c.lineWidth = 6; achteck(c, x + 70, 118, 70); c.stroke(); c.lineWidth = 2; achteck(c, x + 70, 118, 60); c.stroke(); note(c, x + 60, 144, 62);
    schrift(c, '400', 76, 'lime'); text(c, P.haus, x + 172, 122); schrift(c, 'italic 400', 38, 'alt'); text(c, P.zettel, x + 174, 172);
    anhaenger(c, 1660, 250, d.zimmer, D, o); c.fillStyle = TINTE;
    var y = 266, rb = 1420, feld = function (n, w, x0, b) { schrift(c, 'italic 400', 32, 'alt'); var l = text(c, n, x0, y); passt(c, '400', 45, w, b - l - 24, 'type'); text(c, w, x0 + l + 20, y); linie(c, x0 + l + 10, y + 12, x0 + b, y + 12, 2, TINTE, [3, 7]); };
    feld(P.ort, fuell(P.zimmer, { n: d.zimmer }), x, 430); feld(P.ding, T.ding, x + 466, rb - 466);
    var t = fuell(T.notiz, { versuche: d.zeilen && P.zahlwort[d.zeilen.length], n: d.vor, r: d.kurbel && P.zahlwort[d.kurbel.runden] }), a = absatz(c, '400', 42, 'type', t, rb, 3, true); y = a.z.length < 3 ? 352 : 334; a.z.forEach(function (s) { text(c, s, x, y); y += a.g * 1.33; });
    c.fillRect(0, 492, W, 3); fuss(c, D, d, o); if (o.qr) { c.translate(W / 2 * (1 - ENG), 492 * (1 - ENG)); c.scale(ENG, ENG); }   // mit Code ist der Fuß höher, das Rätsel rückt ein kleines Stück zusammen
  }
  /* Unten stehen die Felder für die Zahl. Im Heft kommt rechts der Code dazu, der zum nächsten Versteck führt; dann ist der Fuß doppelt so hoch und die Felder sind größer. */
  function fuss(c, D, d, o) {
    var P = D.blatt, gross = !!o.qr, oben = gross ? 2300 : 2422, m = gross ? 2438 : 2490, r = gross ? 80 : 60, ab = r * 2.07, i, x, l, a; c.fillStyle = TINTE; c.fillRect(0, oben, W, 3); schrift(c, 'italic 400', gross ? 46 : 40, 'alt');
    if (gross) { a = absatz(c, 'italic 400', 46, 'alt', P.loesung, 330, 2, true); l = 0; a.z.forEach(function (s, k) { l = Math.max(l, text(c, s, 40, m + 16 + (k - (a.z.length - 1) / 2) * 52)); }); } else l = text(c, P.loesung, 40, m + 16); x = 40 + l + 26 + r;
    for (i = 0; i < d.n; i++) { c.strokeStyle = TINTE; c.lineWidth = 5; achteck(c, x + i * ab, m, r); if (!o.weiss) { c.fillStyle = 'rgba(255,252,240,.55)'; c.fill(); } c.stroke(); c.fillStyle = ROT; if (o.zeig) { c.globalAlpha = teil(o.zeig, .7, 1.5); schrift(c, '400', r * 1.67, 'hand'); text(c, o.code[i], x + i * ab, m + r * .6, 'center'); c.globalAlpha = 1; } }
    c.fillStyle = TINTE;
    if (gross) { qr(c, o.qr, W - 244, 2312, 244); x += d.n * ab - r + 30; a = absatz(c, 'italic 400', 40, 'alt', o.qrtext, Math.min(420, W - 264 - x), 4, true); a.z.forEach(function (s, k) { text(c, s, W - 262, m + 12 + (k - (a.z.length - 1) / 2) * a.g * 1.16, 'right'); }); }
    else if (o.echt) {   // letztes Blatt im Heft: kein Handy mehr, jetzt ist die Kiste dran
      a = absatz(c, 'italic 400', 40, 'alt', o.echt, 460, 2, true); a.z.forEach(function (s, k) { text(c, s, W - 140, m + 18 - (a.z.length - 1) * 24 + k * 48, 'right'); }); c.fillRect(W - 112, m, 82, 62); c.strokeStyle = TINTE; c.lineWidth = 13; c.beginPath(); c.moveTo(W - 95, m + 2); c.lineTo(W - 95, m - 16); c.arc(W - 71, m - 16, 24, Math.PI, 0); c.lineTo(W - 47, m + 2); c.stroke(); c.fillStyle = o.weiss ? '#fff' : '#ebe0c6'; c.beginPath(); c.arc(W - 71, m + 26, 9, 0, 7); c.fill(); c.fillRect(W - 75, m + 28, 8, 20); c.fillStyle = TINTE;
    } else { schrift(c, '400', 27, 'alt'); text(c, P.fuss, W - 40, m + 16, 'right'); }
  }
  function qr(c, code, x, y, g) { var n = code.length, r = 4, s = g / (n + 2 * r); c.fillStyle = '#fff'; c.fillRect(x, y, g, g); c.fillStyle = '#000'; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (code[i][j]) c.fillRect(x + (j + r) * s - .3, y + (i + r) * s - .3, s + .6, s + .6); c.fillStyle = TINTE; }

  /* ==== Zimmer 1: Bücherbrett ==== */
  var BREIT = [178, 104, 172, 262, 160, 186, 196, 178, 152, 176], HOCH = [770, 700, 812, 742, 688, 790, 930, 724, 806, 748], TON = ['#7f8a68', '#a86a52', '#5a5049', '#6f8296', '#b07a5e', '#a88a5e', '#74866e', '#6c8494', '#a4604f', '#96795a'];
  function zeichen(c, n, x, y, g, f) {   // zehn Prägebilder auf den Buchrücken
    var k = Math.PI, i; c.save(); c.translate(x, y); c.scale(g / 100, g / 100); c.fillStyle = f; c.strokeStyle = f; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (n === 0) { c.arc(0, -30, 17, 0, 7); c.stroke(); c.fillRect(-4.5, -13, 9, 58); c.fillRect(4, 22, 17, 8); c.fillRect(4, 36, 13, 8); }
    if (n === 1) { c.moveTo(20, -42); c.bezierCurveTo(-28, -50, -52, -8, -34, 22); c.bezierCurveTo(-20, 46, 14, 50, 32, 28); c.bezierCurveTo(2, 34, -14, 14, -12, -8); c.bezierCurveTo(-10, -24, 2, -38, 20, -42); c.closePath(); c.fill(); }
    if (n === 2) { c.moveTo(-46, 30); c.quadraticCurveTo(-24, 24, -16, 4); c.quadraticCurveTo(-10, -26, 14, -32); c.quadraticCurveTo(24, -40, 34, -30); c.lineTo(52, -24); c.lineTo(35, -18); c.quadraticCurveTo(34, 6, 12, 20); c.quadraticCurveTo(-4, 30, -20, 28); c.lineTo(-44, 42); c.closePath(); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(2, 24); c.lineTo(4, 44); c.lineTo(14, 44); c.moveTo(12, 20); c.lineTo(16, 40); c.stroke(); }
    if (n === 3) { c.arc(0, -36, 9, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 42); c.moveTo(-19, -14); c.lineTo(19, -14); c.stroke(); c.beginPath(); c.arc(0, 4, 38, k * .06, k * .94); c.stroke(); c.beginPath(); c.moveTo(-48, 20); c.lineTo(-38, -2); c.lineTo(-24, 16); c.closePath(); c.moveTo(48, 20); c.lineTo(38, -2); c.lineTo(24, 16); c.closePath(); c.fill(); }
    if (n === 4) { for (i = 0; i < 5; i++) { c.save(); c.rotate((i + .5) * k * .4); c.beginPath(); c.moveTo(-9, -24); c.lineTo(0, -50); c.lineTo(9, -24); c.closePath(); c.fill(); c.restore(); } for (i = 0; i < 5; i++) { c.save(); c.rotate(i * k * .4); c.beginPath(); c.moveTo(0, -8); c.bezierCurveTo(-27, -14, -26, -42, -8, -42); c.quadraticCurveTo(0, -42, 0, -37); c.quadraticCurveTo(0, -42, 8, -42); c.bezierCurveTo(26, -42, 27, -14, 0, -8); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 3; c.stroke(); c.restore(); } c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); }
    if (n === 5) { c.moveTo(-46, 0); c.quadraticCurveTo(0, -46, 46, 0); c.quadraticCurveTo(0, 46, -46, 0); c.closePath(); c.stroke(); c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); c.lineWidth = 5; for (i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 17, -30 + Math.abs(i) * 5); c.lineTo(i * 21, -46 + Math.abs(i) * 6); c.stroke(); } }
    if (n === 6) { c.moveTo(-40, 30); c.lineTo(-46, -22); c.lineTo(-22, 2); c.lineTo(0, -36); c.lineTo(22, 2); c.lineTo(46, -22); c.lineTo(40, 30); c.closePath(); c.fill(); [[-46, -28], [0, -42], [46, -28]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 6.5, 0, 7); c.fill(); }); c.fillRect(-40, 36, 80, 8); }
    if (n === 7) { c.moveTo(-48, -20); c.lineTo(-24, 0); c.lineTo(-48, 20); c.quadraticCurveTo(-34, 0, -48, -20); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(6, -40, 46, 0); c.quadraticCurveTo(6, 40, -30, 0); c.closePath(); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(27, -5, 5.5, 0, 7); c.fill(); c.lineWidth = 4; c.beginPath(); c.arc(4, 0, 17, -k * .38, k * .38); c.stroke(); c.beginPath(); c.arc(-9, 0, 15, -k * .34, k * .34); c.stroke(); }
    if (n === 8) { c.fillRect(-13, -8, 26, 44); c.beginPath(); c.moveTo(0, -52); c.bezierCurveTo(17, -32, 13, -16, 0, -14); c.bezierCurveTo(-13, -16, -17, -32, 0, -52); c.closePath(); c.fill(); c.beginPath(); c.ellipse(0, 40, 34, 8, 0, 0, 7); c.fill(); c.lineWidth = 5; c.beginPath(); c.arc(38, 32, 9, 0, 7); c.stroke(); }
    if (n === 9) { for (i = 0; i < 10; i++) { var r = i % 2 ? 18 : 46, a = -k / 2 + i * k / 5; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
    c.restore();
  }
  function buch(c, i, x, unten, nummer, o, r) {
    var b = BREIT[i], h = HOCH[i], y = unten - h, k, kopf = i === Z.besonders.kopf, dunkel = i === 2; c.save(); c.translate(x, y);
    rund(c, 0, 0, b, h, 12); c.fillStyle = o.weiss ? '#fff' : TON[i]; c.fill(); c.save(); c.clip();
    if (!o.weiss && B.korn) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .8; c.drawImage(B.korn, 0, 0, b * 3, h * 1.2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    /* Rundung des Rückens als Strichlage, wie im Holzstich */
    c.strokeStyle = TINTE; for (k = 0; k < b; k += 7) { var f = Math.abs(k / b - .42) * 2, d = Math.max(0, (f - (o.weiss ? .50 : .42)) * 5.2); if (dunkel) d = Math.max(d, 2.6); if (d > .4) { c.lineWidth = Math.min(4.6, d); c.beginPath(); c.moveTo(k + 3, 0); c.lineTo(k + 3 + (r() - .5) * 2, h); c.stroke(); } }
    c.restore(); c.strokeStyle = TINTE; c.lineWidth = 6; rund(c, 0, 0, b, h, 12); c.stroke();
    var hell = o.weiss ? '#fff' : '#ead9b2', band = function (yy, d) { c.fillStyle = hell; c.fillRect(3, yy, b - 6, d); c.fillStyle = TINTE; c.fillRect(2, yy, b - 4, 3.4); c.fillRect(2, yy + d, b - 4, 3.4); }, um = function (yy) { return kopf ? h - yy : yy; };
    [.055, .085, .50, .53, .93, .955].forEach(function (q, j) { band(kopf ? h - q * h - (j % 2 ? 7 : 16) : q * h, j % 2 ? 7 : 16); });
    /* Bild in ovaler Kartusche */
    var my = um(h * .29); c.save(); c.translate(b / 2, my); if (kopf) c.rotate(Math.PI); c.beginPath(); c.ellipse(0, 0, Math.min(b * .43, 88), 100, 0, 0, 7); c.fillStyle = hell; c.fill(); c.lineWidth = 5; c.stroke(); c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, Math.min(b * .43, 88) - 10, 90, 0, 0, 7); c.stroke();
    var m = leinwand(260, 260), mc = m.getContext('2d'), gz = Math.min(150, b * .74); zeichen(mc, i, 130, 130, 200, TINTE); c.drawImage(m, -gz * .65, -gz * .65, gz * 1.3, gz * 1.3); c.restore();
    /* Schild mit der Nummer */
    var sh = 150, sy = um(h * .72); c.save(); c.translate(b / 2, sy); if (kopf) c.rotate(Math.PI); c.fillStyle = o.weiss ? '#fff' : '#f3e8cc'; c.fillRect(-b * .40, -sh / 2, b * .80, sh); c.strokeStyle = TINTE; c.lineWidth = 4; c.strokeRect(-b * .40, -sh / 2, b * .80, sh); c.lineWidth = 1.6; c.strokeRect(-b * .40 + 8, -sh / 2 + 8, b * .80 - 16, sh - 16); c.fillStyle = TINTE; schrift(c, '700', 128, 'alt'); text(c, String(nummer), 0, 43, 'center'); if (nummer === 6 || nummer === 9) c.fillRect(-24, 53, 48, 6); c.restore(); c.restore();
    return { x: x + b / 2, y: y + (kopf ? h - h * .72 : h * .72) };
  }
  function brettsatz(q, P) { var A = P.arten, B2 = P.bilder; if (q.art === 'zwischen' || q.art === 'mitte') return fuell(A[q.art], { a: B2[q.von][1], b: B2[q.bis][1] }); if (q.art === 'neben') return A.neben[q.was][q.seite === 'rechts' ? 1 : 0]; if (q.art === 'rechts' || q.art === 'links') return fuell(A[q.art][q.k - 1], { a: B2[q.von][0] }); return A[q.art]; }
  function buecherbrett(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.buecherbrett, r = Z.zufall('brett'), unten = 1500, x = 62, orte = [], i, y; c.fillStyle = o.weiss ? '#fff' : '#8a6a48'; c.strokeStyle = TINTE; c.lineWidth = 6;
    if (!o.weiss) { c.fillStyle = '#4a3826'; c.fillRect(0, 520, W, 990); } for (i = 0; i < 96; i++) linie(c, 0, 522 + i * 10.3, W, 522 + i * 10.3, o.weiss ? 1.3 : 2, o.weiss ? '#8b8178' : '#2d2015');   // Rückwand
    for (i = 0; i < 10; i++) { orte.push(buch(c, i, x, unten, d.nummern[i], o, r)); x += BREIT[i] + 2; }
    c.fillStyle = o.weiss ? '#fff' : '#a07c54'; c.fillRect(0, unten, W, 58); c.strokeRect(3, unten, W - 6, 58); for (i = 0; i < 5; i++) { c.lineWidth = 2; c.beginPath(); c.moveTo(6, unten + 10 + i * 10); for (x = 0; x <= W; x += 60) c.lineTo(Math.min(W - 6, x + 6), unten + 10 + i * 10 + Math.sin(x / 140 + i * 1.7) * 4); c.stroke(); }
    auflage(c, 150, 1590, 1580, 800, '#f4ecd6', o, -.008, function (b, h) {
      c.strokeStyle = TINTE; c.lineWidth = o.weiss ? 2.5 : 0; if (o.weiss) c.strokeRect(0, 0, b, h); var n = d.n, ab = Math.min(150, 600 / n), g = Math.min(86, ab * .60); d.zeilen.forEach(function (q) { g = Math.min(g, passt(c, '400', g, brettsatz(q, P), b - 270, 'hand')); }); c.fillStyle = BLAU; passt(c, '400', 84, P.vor, b - 160, 'hand'); text(c, P.vor, 80, 104);
      y = 128 + ab * .85 + (600 - n * ab) / 2; d.zeilen.forEach(function (q, j) { c.fillStyle = BLAU; schrift(c, '400', g, 'hand'); text(c, j + 1 + '.', 84, y, 'left'); text(c, brettsatz(q, P), 176, y); if (!o.weiss) linie(c, 60, y + 20, b - 60, y + 20, 1.5, '#b9a98a'); y += ab; });
    });
    if (o.zeig) d.zeilen.forEach(function (q, j) { var i2 = d.nummern.indexOf(+o.code[j]), p = orte[i2], t = teil(o.zeig, j * .7, d.n * .7 + 1.2); kringel(c, p.x, p.y, BREIT[i2] * .48 + (j % 3) * 7, 92 + (j % 3) * 7, t); if (t >= 1) { c.fillStyle = ROT; schrift(c, '700', 58, 'alt'); var gl = o.code.split(o.code[j]).length - 1, halb = (gl - 1) * 28, mi = Math.max(40 + halb, Math.min(W - 40 - halb, p.x)); text(c, j + 1 + '.', mi - halb + (o.code.slice(0, j).split(o.code[j]).length - 1) * 56, 1546, 'center'); } });
  }

  /* ==== Zimmer 2: Fingerabdrücke ==== */
  function abdruck(c, nr, x, y, b, art) { var i = B.finger; if (!i) return; var sb = i.width / 5, sh = i.height / 2, k = (nr + 9) % 10; c.save(); c.globalCompositeOperation = 'multiply'; if (art) c.globalAlpha = art; c.drawImage(i, (k % 5) * sb, Math.floor(k / 5) * sh, sb, sh, x - b / 2, y - b * sh / sb / 2, b, b * sh / sb); c.restore(); }
  function kartei(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.kartei, orte = {};
    auflage(c, 20, 528, 1840, 1060, '#f1e7cd', o, 0, function (b, h) {
      c.strokeStyle = TINTE; c.lineWidth = 5; c.strokeRect(0, 0, b, h); c.lineWidth = 1.6; c.strokeRect(10, 10, b - 20, h - 20); passt(c, '700', 50, P.titel, 1000, 'alt'); text(c, P.titel, 40, 70); schrift(c, '400', 38, 'type'); text(c, P.nr, b - 40, 68, 'right');
      for (var i = 0; i < 10; i++) { var x = 30 + (i % 5) * 356, y = 92 + Math.floor(i / 5) * 478; c.lineWidth = 3; c.strokeRect(x, y, 356, 460); schrift(c, 'italic 400', 32, 'alt'); passt(c, 'italic 400', 32, P.finger[i % 5], 262, 'alt'); text(c, P.finger[i % 5], x + 82, y + 46); c.fillStyle = TINTE; c.fillRect(x, y, 66, 62); c.fillStyle = o.weiss ? '#fff' : '#f1e7cd'; schrift(c, '700', i === 9 ? 46 : 50, 'alt'); text(c, String(i + 1), x + 33, y + 48, 'center'); c.fillStyle = TINTE; abdruck(c, i + 1, x + 178, y + 262, 300); orte[(i + 1) % 10] = [20 + x + 178, 528 + y + 262]; }
      c.save(); c.translate(b - 12, 330); c.rotate(-Math.PI / 2); schrift(c, 'italic 400', 26, 'alt'); c.restore();
    });
    /* Spuren vom Schloss: aufgeklebte Folien mit gedrehten, unvollständigen Abdrücken */
    var n = d.n, b2 = n === 3 ? 400 : n === 4 ? 392 : 350, ab = W / n, orte2 = []; schrift(c, 'italic 400', 40, 'alt'); c.fillStyle = TINTE; text(c, P.spuren, W / 2, 1664, 'center');
    d.abdruecke.forEach(function (q, j) {
      var x = ab * (j + .5), y = 2010, r = Z.zufall('s' + q.saat), dreh = (r() - .5) * .09, h2 = 540; orte2.push([x, y]);
      auflage(c, x - b2 / 2, y - h2 / 2, b2, h2, '#fbf6e8', o, dreh, function (b, h) {
        if (o.weiss) { c.strokeStyle = TINTE; c.lineWidth = 3; c.strokeRect(0, 0, b, h); } var m = leinwand(360, 460), k = m.getContext('2d'); k.translate(180 + q.x * 220, 230 + q.y * 220); k.rotate(q.dreh); k.fillStyle = '#fff'; k.fillRect(-500, -500, 1000, 1000); abdruck(k, q.finger, 0, 0, 316); k.setTransform(1, 0, 0, 1, 0, 0);
        /* nur ein Teil der Kuppe hat das Metall berührt: Rand weich ausfransen, Wischer darüber */
        var v = k.createRadialGradient(180, 230, 60, 180, 230, 226); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(q.weite * .82, 'rgba(255,255,255,0)'); v.addColorStop(Math.min(1, q.weite * 1.10), 'rgba(255,255,255,1)'); v.addColorStop(1, '#fff'); k.fillStyle = v; k.fillRect(0, 0, 360, 460); k.globalAlpha = .55; k.strokeStyle = '#fff'; for (var s = 0; s < 5; s++) { k.lineWidth = 3 + r() * 12; k.beginPath(); var a = r() * 460; k.moveTo(-10, a); k.quadraticCurveTo(180, a + (r() - .5) * 90, 370, a + (r() - .5) * 70); k.stroke(); }
        c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = q.kraft; c.drawImage(m, (b - 330) / 2, 34, 330, 422); c.restore(); c.fillStyle = TINTE; schrift(c, '400', 38, 'type'); text(c, fuell(P.ring, { n: j + 1 }), b / 2, h - 26, 'center');
      });
      c.save(); c.translate(x, y - h2 / 2 + 2); c.rotate(dreh * 1.6 - .03); c.globalAlpha = o.weiss ? 1 : .72; c.fillStyle = o.weiss ? '#fff' : '#d9c48e'; c.fillRect(-84, -28, 168, 56); c.globalAlpha = 1; c.strokeStyle = '#a08c5c'; c.lineWidth = 1.6; c.strokeRect(-84, -28, 168, 56); c.restore();
    });
    if (o.zeig) d.abdruecke.forEach(function (q, j) { var t = teil(o.zeig, j * .7, n * .7 + 1.2), a = orte2[j], z = orte[q.finger]; if (t <= 0) return; c.save(); c.strokeStyle = ROT; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1] - 250); c.lineTo(a[0] + (z[0] - a[0]) * t, a[1] - 250 + (z[1] + 120 - a[1] + 250) * t); c.stroke(); c.restore(); kringel(c, z[0] - 145, z[1] - 201, 48, 44, t > .95 ? 1 : 0, 8); });
  }

  /* ==== Zimmer 3: Lochkarten ==== */
  function lochkarte(c, x, y, loecher, name, o, nur) {   // 187,3 x 82,6 mm, 80 Spalten, 12 Zeilen
    var b = 1873, h = 826, i, j; c.save(); c.translate(x, y); c.beginPath(); c.moveTo(66, 0); c.lineTo(b, 0); c.lineTo(b, h); c.lineTo(0, h); c.lineTo(0, 114); c.closePath(); if (!nur) { c.fillStyle = o.weiss ? '#fff' : '#ead9ae'; c.fill(); c.save(); c.clip(); if (!o.weiss && B.korn) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = .6; c.drawImage(B.korn, 0, 0, b, b * 1.4); } c.restore(); c.strokeStyle = TINTE; c.lineWidth = 3; c.setLineDash([22, 13]); c.stroke(); c.setLineDash([]);
      c.fillStyle = o.weiss ? '#c9c2b6' : '#b89f6e'; schrift(c, '600', 17, 'sans'); for (i = 0; i < 80; i++) for (j = 2; j < 12; j++) text(c, String(j - 2), 64 + i * 22.1, 63.5 * (j + 1) + 6, 'center'); schrift(c, '600', 11, 'sans'); for (i = 0; i < 80; i++) { text(c, String(i + 1), 64 + i * 22.1, 63.5 * 3.5 + 2, 'center'); text(c, String(i + 1), 64 + i * 22.1, 808, 'center'); }
      c.fillStyle = o.weiss ? '#a09787' : '#8c7443'; schrift(c, '700', 24, 'alt'); text(c, name, 92, 30); }
    c.fillStyle = '#0d0a08'; for (j = 0; j < 12; j++) for (i = 0; i < 80; i++) if (loecher[j][i]) { rund(c, 64 + i * 22.1 - 9.7, 63.5 * (j + 1) - 27, 19.4, 54, 2.5); c.fill(); } c.restore();
  }
  function schere(c, x, y, g) { c.save(); c.translate(x, y); c.scale(g / 100, g / 100); c.strokeStyle = TINTE; c.lineWidth = 7; c.lineCap = 'round'; [[-1], [1]].forEach(function (s) { s = s[0]; c.beginPath(); c.arc(-34, s * 18, 13, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-23, s * 11); c.lineTo(44, -s * 16); c.stroke(); }); c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fillStyle = TINTE; c.fill(); c.restore(); }
  function lochkarten(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.lochkarten, y1 = 556, y2 = 1452, t = o.zeig ? Math.min(1, o.zeig * 1.25) : 0; t = t * t * (3 - 2 * t); lochkarte(c, 4, y1, d.a, P.a, o); schere(c, 1772, y1 - 26, 74);
    if (!t) lochkarte(c, 4, y2, d.b, P.b, o); else { c.save(); c.globalAlpha = 1 - t * .72; lochkarte(c, 4, y2 + (y1 - y2) * t, d.b, P.b, o); c.restore(); lochkarte(c, 4, y2 + (y1 - y2) * t, d.b, P.b, o, true); }
    c.fillStyle = TINTE; schrift(c, 'italic 400', 40, 'alt'); if (!t) text(c, P.schnitt, W / 2, 2346, 'center');
    if (t === 1) { c.save(); c.globalAlpha = Math.min(1, teil(o.zeig, .8, 1) * 5); c.fillStyle = ROT; for (var j = 0; j < Z.zeilen; j++) for (var i = 0; i < Z.felder; i++) if (d.a[j][2 * i] !== d.b[j][2 * i]) c.fillRect(4 + 64 + i * 44.2 - 11, y1 + 63.5 * (j + 1) - 30, 44.4, 60); c.restore(); }
  }

  /* ==== Zimmer 4: Zeitung mit Knick ==== */
  /* Losziffer mit dicken Schäften und dünnen Bögen. Beide Hälften entstehen nur aus ihren eigenen Strichen, deshalb passt jede obere auf jede untere mit gleichem Schaft. */
  function halbziffer(c, oben, seite2, seite1, mitte, b, h) {   // oben: Bogen, seite1 links, seite2 rechts, mitte: halber Querstrich; y 0 = außen, h = Schnitt
    var dv = b * .37, dh = h * .125, R = b * .44, r = b * .17; c.beginPath();
    if (oben && seite1 && seite2) { c.moveTo(0, h); c.lineTo(0, R); c.quadraticCurveTo(0, 0, R, 0); c.lineTo(b - R, 0); c.quadraticCurveTo(b, 0, b, R); c.lineTo(b, h); c.lineTo(b - dv, h); c.lineTo(b - dv, dh + r); c.quadraticCurveTo(b - dv, dh, b - dv - r * .6, dh); c.lineTo(dv + r * .6, dh); c.quadraticCurveTo(dv, dh, dv, dh + r); c.lineTo(dv, h); c.closePath(); }
    else if (oben && seite2) { c.moveTo(0, h * .46); c.lineTo(0, 0); c.lineTo(b - R, 0); c.quadraticCurveTo(b, 0, b, R); c.lineTo(b, h); c.lineTo(b - dv, h); c.lineTo(b - dv, dh + r); c.quadraticCurveTo(b - dv, dh, b - dv - r * .6, dh); c.lineTo(b * .30, dh); c.quadraticCurveTo(b * .10, dh * 1.2, b * .07, h * .46); c.closePath(); }
    else if (oben && seite1) { c.moveTo(b, h * .46); c.lineTo(b, 0); c.lineTo(R, 0); c.quadraticCurveTo(0, 0, 0, R); c.lineTo(0, h); c.lineTo(dv, h); c.lineTo(dv, dh + r); c.quadraticCurveTo(dv, dh, dv + r * .6, dh); c.lineTo(b * .70, dh); c.quadraticCurveTo(b * .90, dh * 1.2, b * .93, h * .46); c.closePath(); }
    else { if (seite1) { c.rect(0, 0, dv, h); c.rect(-b * .06, 0, dv + b * .12, dh * .7); } if (seite2) { c.rect(b - dv, 0, dv, h); c.rect(b - dv - b * (seite1 ? .06 : .20), 0, dv + b * (seite1 ? .12 : .30), dh * .7); } }
    c.fill(); if (mitte) c.fillRect(0, h - dh * .62, b, dh * .62);
  }
  function losziffer(c, z, x, y, b, h, _, teil2) {
    var s = Z.striche[z], hat = function (q) { return s.indexOf(q) >= 0; }; c.save(); c.translate(x, y); if (teil2 !== 'unten') halbziffer(c, hat('a'), hat('b'), hat('f'), hat('g'), b, h / 2 + .4); if (teil2 !== 'oben') { c.translate(0, h); c.scale(1, -1); halbziffer(c, hat('d'), hat('c'), hat('e'), hat('g'), b, h / 2 + .4); } c.restore();
  }
  function lose(d) { var r = Z.zufall('lose' + d.los + d.oben.join('') + d.unten.join('')), n = 9, i, j, l = [], A = 2 + Z.ganz(r, 0, 1), U = 6 + Z.ganz(r, 0, 1); for (i = 0; i < n; i++) { l[i] = []; for (j = 0; j < d.n; j++) l[i].push(i === A ? d.oben[j] : i === U ? d.unten[j] : Z.ganz(r, 0, 9)); } return { l: l, A: A, U: U }; }
  var ZH = 148, ZY = 1018;   // Zeilenhöhe und Oberkante der Losliste
  function zeitungsseite(c, D, d, o) {
    var P = D.blatt.falz, L = lose(d), i, x, y; papier(c, 0, 500, W, 1915, '#e6dcc3', o, .8); c.fillStyle = TINTE; var g = passt(c, '700', 150, P.name, 1560, 'alt'); text(c, P.name, W / 2, 522 + g * .74, 'center'); y = 536 + 134; c.fillRect(20, y, W - 40, 5); c.fillRect(20, y + 11, W - 40, 2); schrift(c, 'italic 400', 32, 'alt'); text(c, P.datum, 30, y + 46); text(c, P.ausgabe, W - 30, y + 46, 'right'); text(c, P.preis, W / 2, y + 46, 'center'); c.fillRect(20, y + 62, W - 40, 2);
    g = passt(c, '400', 158, P.schlagzeile, W - 60, 'gothic'); text(c, P.schlagzeile, W / 2, y + 88 + g * .88, 'center'); y = 940; c.fillRect(20, y, W - 40, 2);
    /* Losliste in der Mitte, Spalten links und rechts */
    var lx = 470, lb = 940; c.lineWidth = 5; c.strokeStyle = TINTE; c.strokeRect(lx, 962, lb, ZY + 9 * ZH - 962 + 8); c.fillRect(lx, 962, lb, 58); c.fillStyle = o.weiss ? '#fff' : '#e6dcc3'; passt(c, '700', 40, P.liste, lb - 40, 'alt'); text(c, P.liste, lx + lb / 2, 1003, 'center'); c.fillStyle = TINTE;
    L.l.forEach(function (z, j) { var yy = ZY + j * ZH; if (j) c.fillRect(lx + 14, yy, lb - 28, 1.6); schrift(c, 'italic 400', 32, 'alt'); passt(c, 'italic 400', 32, P.gewinne[j], 300, 'alt'); text(c, P.gewinne[j], lx + 26, yy + ZH / 2 + 10); losnummer(c, z, lx + lb - 34, yy); });
    spalte(c, P.links, 54, 962, 390, 2396); spalte(c, P.rechts, 1436, 962, 390, 2396);
    [L.A, L.U].forEach(function (j) { var m = ZY + (j + .5) * ZH; c.fillStyle = TINTE; [[0, 1], [W, -1]].forEach(function (s) { c.beginPath(); c.moveTo(s[0], m); c.lineTo(s[0] + s[1] * 0, m - 34); c.lineTo(s[0] + s[1] * 40, m); c.lineTo(s[0], m + 34); c.closePath(); c.fill(); }); }); return L;
  }
  function losnummer(c, z, xr, yy, teil2) { var zb = 74, zh = 112, ab = 26, x = xr - z.length * (zb + ab) + ab; z.forEach(function (q) { losziffer(c, q, x, yy + (ZH - zh) / 2, zb, zh, 19, teil2); x += zb + ab; }); }
  function spalte(c, art, x, y, b, bis) {   // kleine Meldungen im Blocksatz
    art.forEach(function (a, n) { if (y > bis - 120) return; if (n) { c.fillRect(x + b * .3, y + 4, b * .4, 2.4); y += 26; } var t = absatz(c, '700', 47, 'alt', a[0], b, 3, true); t.z.forEach(function (s) { y += t.g * 1.06; text(c, s, x + b / 2, y, 'center'); }); y += 22; schrift(c, '400', 31, 'alt'); var z = umbruch(c, a[1], b); z.forEach(function (s, i) { if (y + 38 > bis) return; y += 38; var w = s.split(' '); if (i === z.length - 1 || w.length < 3) return text(c, s, x, y); var l = w.reduce(function (p, q) { return p + c.measureText(q).width; }, 0), ab = (b - l) / (w.length - 1), xx = x; if (ab > 25) return text(c, s, x, y); w.forEach(function (q) { text(c, q, xx, y); xx += c.measureText(q).width + ab; }); }); y += 30; });
  }
  function falz(c, D, d, o) {
    kopf(c, D, d, o); if (!o.zeig) { zeitungsseite(c, D, d, o); if (!o.qr) fuss(c, D, d, o); return; }
    /* Lösung: Das Stück zwischen den Pfeilen verschwindet im Falz */
    var m = leinwand(W * o.mass, H * o.mass), k = m.getContext('2d'); k.scale(o.mass, o.mass); var L = zeitungsseite(k, D, d, o), t = Math.min(1, o.zeig * 1.4); t = t * t * (3 - 2 * t); var ya = ZY + (L.A + .5) * ZH, yu = ZY + (L.U + .5) * ZH, weg = (yu - ya) * t; c.fillStyle = o.weiss ? '#fff' : '#ebe0c6'; c.fillRect(0, 500, W, 1922);
    c.drawImage(m, 0, 500 * o.mass, m.width, (ya - 500) * o.mass, 0, 500, W, ya - 500); if (t < 1) { c.drawImage(m, 0, ya * o.mass, m.width, (yu - ya) * o.mass, 0, ya, W, yu - ya - weg); c.fillStyle = 'rgba(30,18,8,' + .5 * t + ')'; c.fillRect(0, ya, W, yu - ya - weg); } c.drawImage(m, 0, yu * o.mass, m.width, (2415 - yu) * o.mass, 0, yu - weg, W, 2415 - yu);
    if (t === 1) { linie(c, 0, ya, W, ya, 2.5, 'rgba(60,40,20,.55)'); c.save(); c.globalAlpha = teil(o.zeig, .72, 1.1); c.strokeStyle = ROT; c.lineWidth = 9; c.strokeRect(1410 - 34 - d.n * 100 + 6, ya - 74, d.n * 100 + 10, 148); c.restore(); } fuss(c, D, d, o);
  }

  /* ==== Zimmer 5: stehengebliebene Uhren ==== */
  function taschenuhr(c, x, y, R, zeit, dreh, o) {
    c.save(); c.translate(x, y); c.rotate(dreh); c.strokeStyle = TINTE; c.lineWidth = R * .045; c.beginPath(); c.arc(0, -R * 1.36, R * .20, 0, 7); c.stroke(); c.fillStyle = o.weiss ? '#fff' : '#cfab68'; c.fillRect(-R * .10, -R * 1.22, R * .20, R * .26); c.lineWidth = 4; c.strokeRect(-R * .10, -R * 1.22, R * .20, R * .26); for (var i = -3; i <= 3; i++) linie(c, i * R * .028, -R * 1.21, i * R * .028, -R * 1.06, 2.4);
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); for (i = 0; i < 110; i++) { var a = i / 110 * 6.2832; if (Math.cos(a - .8) > -.15) linie(c, Math.cos(a) * R * .90, Math.sin(a) * R * .90, Math.cos(a) * R * .985, Math.sin(a) * R * .985, 1.4 + 2.2 * Math.max(0, Math.cos(a - .8)), TINTE); }
    c.beginPath(); c.arc(0, 0, R * .88, 0, 7); c.fillStyle = o.weiss ? '#fff' : '#fbf6e9'; c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = TINTE;
    for (i = 0; i < 60; i++) { var w = i * Math.PI / 30, f = i % 5 === 0; linie(c, Math.sin(w) * R * .84, -Math.cos(w) * R * .84, Math.sin(w) * R * (f ? .74 : .785), -Math.cos(w) * R * (f ? .74 : .785), f ? 6 : 2.6); } schrift(c, '700', R * .185, 'alt'); for (i = 1; i <= 12; i++) { var q = i * Math.PI / 6; text(c, String(i), Math.sin(q) * R * .60, -Math.cos(q) * R * .60 + R * .063, 'center'); }
    var s = (zeit % 720) / 720 * 2 * Math.PI, mi = zeit % 60 / 60 * 2 * Math.PI; zeiger(c, s, R * .43, R * .055); zeiger(c, mi, R * .775, R * .034); c.beginPath(); c.arc(0, 0, R * .045, 0, 7); c.fill(); c.restore();
  }
  function zeiger(c, w, l, d) { c.save(); c.rotate(w); c.beginPath(); c.moveTo(-d * .5, l * .16); c.lineTo(-d, -l * .62); c.lineTo(0, -l); c.lineTo(d, -l * .62); c.lineTo(d * .5, l * .16); c.closePath(); c.fill(); c.restore(); }
  function uhren(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.uhren, l = D.l, x = 210, b = 1460, y = 530, zh = 82, hoehe = 122 + 8 * zh + 72, orte = {};
    c.save(); if (!o.weiss) { c.shadowColor = 'rgba(40,24,10,.4)'; c.shadowBlur = 24 * o.mass; c.shadowOffsetY = 9 * o.mass; } rund(c, x, y, b, hoehe, 26); c.fillStyle = o.weiss ? '#fff' : '#f7f0dd'; c.fill(); c.restore(); c.strokeStyle = TINTE; c.lineWidth = 12; rund(c, x, y, b, hoehe, 26); c.stroke(); c.lineWidth = 3; rund(c, x + 15, y + 15, b - 30, hoehe - 30, 14); c.stroke(); c.fillStyle = TINTE;
    schrift(c, '700', 58, 'alt'); text(c, P.titel, x + 60, y + 84); passt(c, 'italic 400', 40, P.plan, 560, 'alt'); text(c, P.plan, x + b - 60, y + 82, 'right'); c.fillRect(x + 40, y + 106, b - 80, 5);
    d.zuege.forEach(function (z, i) { var yy = y + 122 + i * zh; if (i) c.fillRect(x + 40, yy, b - 80, 1.6); schrift(c, '400', 52, 'alt'); text(c, P.orte[z.ort], x + 60, yy + 59); text(c, uhrzeit(z.plan, l), x + b - 60, yy + 59, 'right'); linie(c, x + 80 + c.measureText(P.orte[z.ort]).width, yy + 56, x + b - 80 - c.measureText(uhrzeit(z.plan, l)).width, yy + 56, 2.4, TINTE, [3, 11]); orte[z.ort] = [x + b - 60, yy + 40, z.plan]; });
    c.fillRect(x + 40, y + 122 + 8 * zh, b - 80, 5); var hin = fuell(P.hinweis, { n: d.vor }); passt(c, '700', 38, hin, b - 100, 'alt'); text(c, hin, x + b / 2, y + 122 + 8 * zh + 47, 'center');
    var n = d.n, R = n === 3 ? 262 : n === 4 ? 212 : 168, plaetze = n === 3 ? [[320, 1850], [940, 1930], [1560, 1850]] : n === 4 ? [[245, 1815], [708, 1985], [1172, 1815], [1635, 1985]] : [[215, 1690], [578, 2030], [940, 1690], [1302, 2030], [1665, 1690]];
    var folge = d.uhren.slice().sort(function (a, b2) { return a.zeit - b2.zeit; });
    d.uhren.forEach(function (u, i) {
      var p = plaetze[i]; linie(c, p[0] + Math.sin(u.dreh) * R * 1.5, p[1] - Math.cos(u.dreh) * R * 1.5, p[0], p[1] + R + 40, 0, 'rgba(0,0,0,0)'); taschenuhr(c, p[0], p[1], R, u.zeit, u.dreh, o);
      /* Kofferanhänger unter der Uhr */
      var ty = p[1] + R + 36, tb = Math.min(400, R * 1.9), th = 92; c.save(); c.translate(p[0], ty + th / 2); c.rotate(u.dreh * .08); c.beginPath(); c.moveTo(-tb / 2 + 28, -th / 2); c.lineTo(tb / 2, -th / 2); c.lineTo(tb / 2, th / 2); c.lineTo(-tb / 2 + 28, th / 2); c.lineTo(-tb / 2, th / 2 - 28); c.lineTo(-tb / 2, -th / 2 + 28); c.closePath(); c.fillStyle = o.weiss ? '#fff' : '#e3c994'; c.fill(); c.strokeStyle = TINTE; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(-tb / 2 + 30, 0, 9, 0, 7); c.lineWidth = 3.4; c.stroke(); c.fillStyle = TINTE; passt(c, '400', 52, P.orte[u.ort], tb - 84, 'type'); text(c, P.orte[u.ort], 18, 17, 'center'); c.restore();
    });
    if (o.zeig) d.uhren.forEach(function (u, i) { var p = plaetze[i], j = folge.indexOf(u), t = teil(o.zeig, j * .7, n * .7 + 1.2), or = orte[u.ort]; if (t <= 0) return; c.save(); c.globalAlpha = t; c.fillStyle = ROT; schrift(c, '700', 60, 'alt'); text(c, '+ ' + (u.zeit - d.vor - or[2]), x + b + 26, or[1] + 20); c.beginPath(); c.arc(p[0] + R * .86, p[1] - R * .92, 46, 0, 7); c.fill(); c.fillStyle = '#fff'; schrift(c, '700', 52, 'alt'); text(c, j + 1 + '.', p[0] + R * .86, p[1] - R * .92 + 18, 'center'); c.restore(); });
  }

  /* ==== Zimmer 6: Stadtplan und Fahrtenbuch ==== */
  var SX = [150, 356, 566, 772, 982, 1190, 1400, 1606, 1812], SY = [58, 192, 328, 462, 598, 734, 868, 1004, 1140], SB = 38;
  function stadtplan(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.plan, r = Z.zufall('stadt'), y0 = 512, i, j; c.save(); c.translate(0, y0); c.beginPath(); c.rect(4, 4, W - 8, 1296); c.clip();
    papier(c, 0, 0, W, 1304, '#f3ead2', o, .5); wasser(c, o, r);
    /* Häuserblocks: Umriss, Dachflächen als Strichlage, dazwischen Park, Markt, Kirche und Bahnhof */
    var sonder = { '1,2': 'park', '2,2': 'park', '7,6': 'park', '5,5': 'markt', '3,5': 'kirche', '6,1': 'bahnhof', '4,3': 'hotel' };
    for (i = 0; i < 9; i++) for (j = -1; j < 8; j++) {
      var x1 = SX[i] + SB / 2, x2 = (i > 7 ? W + 60 : SX[i + 1]) - SB / 2, y1 = (j < 0 ? -60 : SY[j]) + SB / 2, y2 = SY[j + 1] - SB / 2, art = sonder[i + ',' + j]; c.fillStyle = o.weiss ? '#fff' : art === 'park' ? '#c4cda2' : '#ddceaa'; c.fillRect(x1, y1, x2 - x1, y2 - y1); c.strokeStyle = TINTE; c.lineWidth = 2.6; c.strokeRect(x1, y1, x2 - x1, y2 - y1);
      if (art === 'park') { for (var b = 0; b < 26; b++) baum(c, x1 + 18 + r() * (x2 - x1 - 36), y1 + 18 + r() * (y2 - y1 - 36), 7 + r() * 5, o); continue; }
      if (art === 'markt') { c.lineWidth = 1.2; for (b = 0; b < 9; b++) linie(c, x1 + 6, y1 + 8 + b * 11, x2 - 6, y1 + 8 + b * 11, 1, '#a08e6c'); c.beginPath(); c.arc((x1 + x2) / 2, (y1 + y2) / 2, 22, 0, 7); c.fillStyle = o.weiss ? '#fff' : '#b7c6cc'; c.fill(); c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc((x1 + x2) / 2, (y1 + y2) / 2, 7, 0, 7); c.stroke(); continue; }
      if (art === 'kirche') { var mx = (x1 + x2) / 2, my = (y1 + y2) / 2; c.fillStyle = TINTE; c.fillRect(mx - 52, my - 13, 92, 26); c.fillRect(mx + 4, my - 34, 24, 68); c.beginPath(); c.arc(mx + 40, my, 13, 0, 7); c.fill(); continue; }
      if (art === 'hotel') { achteck(c, (x1 + x2) / 2, (y1 + y2) / 2, 40); c.fillStyle = TINTE; c.fill(); c.fillStyle = o.weiss ? '#fff' : '#f3ead2'; note(c, (x1 + x2) / 2 - 8, (y1 + y2) / 2 + 17, 38); continue; }
      if (art === 'bahnhof') { c.fillStyle = TINTE; c.fillRect(x1 + 14, (y1 + y2) / 2 - 24, x2 - x1 - 28, 14); for (b = 0; b < 2; b++) { linie(c, x1 - 4, (y1 + y2) / 2 + 6 + b * 20, x2 + 4, (y1 + y2) / 2 + 6 + b * 20, 2.6); for (var q = x1; q < x2; q += 12) linie(c, q, (y1 + y2) / 2 + b * 20, q, (y1 + y2) / 2 + 12 + b * 20, 1.8); } continue; }
      /* Häuser am Blockrand */
      var hx = x1 + 5; c.fillStyle = o.weiss ? '#fff' : '#cbb88e'; while (hx < x2 - 22) { var hb = 24 + r() * 30, t1 = 22 + r() * 16, t2 = 22 + r() * 16; hb = Math.min(hb, x2 - 5 - hx); haus(c, hx, y1 + 5, hb, t1); haus(c, hx, y2 - 5 - t2, hb, t2); hx += hb; }
    }
    /* Straßennamen: waagerechte entlang, senkrechte gedreht, je zweimal */
    c.fillStyle = TINTE; for (j = 0; j < 9; j++) { var n = P.quer[j], g = passt(c, '600', 25, n, 178, 'sans', .02); (j % 2 ? [1, 4, 7] : [0, 3, 6]).forEach(function (q) { schild(c, n, (SX[q] + SX[q + 1]) / 2, SY[j], g, 0, o); }); }
    for (i = 0; i < 9; i++) { n = P.laengs[i]; g = passt(c, '600', 25, n, 214, 'sans', .02); (i % 2 ? [1, 5] : [2, 6]).forEach(function (q) { schild(c, n, SX[i], (SY[q] + SY[q + 1]) / 2, g, -Math.PI / 2, o); }); }
    windrose(c, 74, 1228, 56, P.nord, o); c.fillStyle = TINTE;
    c.restore(); c.strokeStyle = TINTE; c.lineWidth = 7; c.strokeRect(4, y0 + 4, W - 8, 1296); c.lineWidth = 2; c.strokeRect(14, y0 + 14, W - 28, 1276);
    /* Fahrtenbuch */
    var y = 1838, F = d.fahrten, zh = Math.min(150, (2414 - y - 58) / d.n), sp = [30, 160, 586, 1440, W - 24]; c.fillStyle = TINTE; c.fillRect(4, y, W - 8, 52); c.fillStyle = o.weiss ? '#fff' : '#ebe0c6'; [P.nr, P.ein, P.strecke, P.aus].forEach(function (s, k) { passt(c, '700', 32, s, sp[k + 1] - sp[k] - 14, 'alt'); text(c, s, sp[k], y + 37); }); c.fillStyle = TINTE; y += 54;
    var name = function (s) { return s[0] === 'v' ? P.laengs[+s[1]] : P.quer[+s[1]]; }, ecke = function (e) { return fuell(P.ecke, { a: name(e[0]), b: name(e[1]) }); };
    F.forEach(function (f, k) { var tx = f.strassen.map(function (s) { return name(s.s) + (s.wende ? ' ' + fuell(P.wende, { a: name(s.wende) }) : ''); }).join(', '), m = y + zh / 2, zelle = function (t, x, b, gr) { var a = absatz(c, '400', gr, 'type', t, b, Math.max(2, Math.floor(zh / 37)), false); while (a.z.length * a.g * 1.16 > zh - 8 && a.g > 18) a = absatz(c, '400', a.g * .95, 'type', t, b, 9, false); a.z.forEach(function (s, i2) { text(c, s, x, m + a.g * .34 + (i2 - (a.z.length - 1) / 2) * a.g * 1.16); }); };
      schrift(c, '700', 60, 'alt'); text(c, String(k + 1), sp[0] + 44, m + 20, 'center'); zelle(ecke(f.von), sp[1], sp[2] - sp[1] - 26, 33); zelle(tx, sp[2], sp[3] - sp[2] - 26, 33); zelle(ecke(f.bis), sp[3], sp[4] - sp[3], 33); y += zh; if (k < F.length - 1) c.fillRect(4, y - 1, W - 8, 1.6); }); [sp[1] - 16, sp[2] - 16, sp[3] - 16].forEach(function (x) { c.fillRect(x, 1890, 1.8, y - 1890); });
    if (o.zeig) F.forEach(function (f, k) { fahrt(c, f.punkte, teil(o.zeig, k * .8, d.n * .8 + 1), k, y0); });
  }
  function wasser(c, o, r) {   // Hafen links, Fluss unten
    var i, x, y, k; c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(SX[0] - SB / 2 - 8, 0); for (y = 0; y <= SY[8] + SB / 2; y += 40) c.lineTo(SX[0] - SB / 2 - 10 + Math.sin(y / 90) * 4, y); for (x = SX[0]; x <= W; x += 40) c.lineTo(x, SY[8] + SB / 2 + 12 + Math.sin(x / 130) * 5); c.lineTo(W, 1320); c.lineTo(0, 1320); c.closePath(); c.fillStyle = o.weiss ? '#fff' : '#bccbd0'; c.fill(); c.strokeStyle = TINTE; c.lineWidth = 3; c.stroke(); c.clip(); c.lineWidth = 1.5; c.strokeStyle = o.weiss ? '#77716a' : '#5b737c';
    for (i = 0; i < 210; i++) { x = r() * W; y = r() * 1310; if (x > SX[0] + 20 && y < SY[8]) continue; k = 14 + r() * 26; c.beginPath(); c.moveTo(x - k, y); c.quadraticCurveTo(x - k / 2, y - 5, x, y); c.quadraticCurveTo(x + k / 2, y + 5, x + k, y); c.stroke(); }
    [[70, 300, -1.5], [64, 760, -1.6], [620, 1238, .04], [1420, 1244, -.03]].forEach(function (b) { c.save(); c.translate(b[0], b[1]); c.rotate(b[2]); c.beginPath(); c.moveTo(-64, -15); c.lineTo(36, -15); c.quadraticCurveTo(66, -10, 78, 0); c.quadraticCurveTo(66, 10, 36, 15); c.lineTo(-64, 15); c.closePath(); c.fillStyle = o.weiss ? '#fff' : '#e3d2a6'; c.fill(); c.strokeStyle = TINTE; c.lineWidth = 3; c.stroke(); c.strokeRect(-40, -8, 38, 16); c.beginPath(); c.arc(14, 0, 6, 0, 7); c.fillStyle = TINTE; c.fill(); c.restore(); }); c.restore();
  }
  function windrose(c, x, y, r, n, o) { c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = o.weiss ? '#fff' : '#f3ead2'; c.fill(); c.strokeStyle = TINTE; c.lineWidth = 3; c.stroke(); for (var i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.moveTo(0, -r * (i ? .74 : .52)); c.lineTo(r * .15, -r * .12); c.lineTo(0, 0); c.closePath(); c.fillStyle = TINTE; c.fill(); c.beginPath(); c.moveTo(0, -r * (i ? .74 : .52)); c.lineTo(-r * .15, -r * .12); c.lineTo(0, 0); c.closePath(); c.fillStyle = o.weiss ? '#fff' : '#f3ead2'; c.fill(); c.lineWidth = 2; c.stroke(); c.restore(); } c.fillStyle = TINTE; schrift(c, '700', r * .50, 'alt'); text(c, n, 0, -r * .54, 'center'); c.restore(); }
  var FARBE = ['#b3261e', '#1f5fa8', '#1d7a4c', '#a8570c', '#6b3fa0'];
  function fahrt(c, p, t, k, y0) { if (t <= 0) return; var q = p.map(function (a) { return [SX[a[0]] + (k - 2) * 4, y0 + SY[a[1]] + (k - 2) * 4]; }), l = 0, i; for (i = 1; i < q.length; i++) l += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); var rest = l * Math.min(1, t); c.save(); c.strokeStyle = FARBE[k]; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = .82; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (i = 1; i < q.length && rest > 0; i++) { var s = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]), f = Math.min(1, rest / s); c.lineTo(q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f); rest -= s; } c.stroke(); c.globalAlpha = 1; c.fillStyle = FARBE[k]; c.beginPath(); c.arc(q[0][0], q[0][1], 30, 0, 7); c.fill(); c.fillStyle = '#fff'; schrift(c, '700', 42, 'alt'); text(c, String(k + 1), q[0][0], q[0][1] + 14, 'center'); c.restore(); }
  function haus(c, x, y, b, h) { c.fillRect(x, y, b, h); c.lineWidth = 1.4; c.strokeStyle = TINTE; c.strokeRect(x, y, b, h); c.lineWidth = 1; for (var k = y + 5; k < y + h; k += 5) { c.beginPath(); c.moveTo(x, k); c.lineTo(x + b, k); c.stroke(); } }
  function baum(c, x, y, r, o) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = o.weiss ? '#fff' : '#94a468'; c.fill(); c.lineWidth = 1.8; c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.arc(x + 1, y + 1, r * .6, .1, 1.8); c.stroke(); }
  function schild(c, t, x, y, g, dreh, o) { c.save(); c.translate(x, y); c.rotate(dreh); schrift(c, '600', g, 'sans'); text(c, t, 0, g * .36, 'center', g * .02); c.restore(); }

  /* ==== Zimmer 7: Notizbuch ==== */
  function notizbuch(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.notizbuch, r = Z.zufall('n' + d.zeilen[0].v.join('')), n = d.n, k = d.verschiedene;
    auflage(c, 90, 560, 1700, 1820, '#f6efdc', o, 0, function (b, h) {
      var i, x, y; c.strokeStyle = o.weiss ? '#cfcfcf' : '#c3cbd0'; c.lineWidth = 1.5; for (i = 1; i * 50 < h; i++) { c.beginPath(); c.moveTo(0, i * 50); c.lineTo(b, i * 50); c.stroke(); } for (i = 1; i * 50 < b; i++) { c.beginPath(); c.moveTo(i * 50, 0); c.lineTo(i * 50, h); c.stroke(); } if (o.weiss) { c.strokeStyle = TINTE; c.lineWidth = 3; c.strokeRect(0, 0, b, h); }
      for (i = 0; i < 17; i++) { x = 58 + i * 99; c.fillStyle = o.weiss ? '#fff' : '#3a2c1e'; c.beginPath(); c.arc(x, 34, 13, 0, 7); c.fill(); c.strokeStyle = TINTE; c.lineWidth = 3; c.stroke(); c.lineWidth = 7; c.beginPath(); c.ellipse(x, 0, 12, 40, 0, Math.PI * .62, Math.PI * 2.38); c.stroke(); }
      c.fillStyle = BLAU; var zw = D.blatt.zahlwort[n], t = fuell(P.zahl, { n: zw[0].toUpperCase() + zw.slice(1) }) + ' ' + (k === n ? P.alle : k === 1 ? P.eine : fuell(P.nur, { k: D.blatt.zahlwort[k] })); passt(c, '400', 88, t, b - 180, 'hand'); text(c, t, 90, 158); krumm(c, 90, 186, 90 + Math.min(b - 200, c.measureText(t).width), 182, r, 4, BLAU);
      var m = d.zeilen.length, ab = Math.min(205, 1290 / m), kg = Math.min(128, ab * .72), y0 = 262; d.zeilen.forEach(function (q, j) { y = y0 + j * ab; for (i = 0; i < n; i++) { x = 90 + i * (kg + 12); c.strokeStyle = BLAU; krumm(c, x, y, x + kg, y + 2, r, 4, BLAU); krumm(c, x + kg, y, x + kg - 2, y + kg, r, 4, BLAU); krumm(c, x + kg, y + kg, x, y + kg + 2, r, 4, BLAU); krumm(c, x, y + kg, x + 1, y, r, 4, BLAU); c.fillStyle = BLAU; schrift(c, '400', kg * 1.12, 'hand'); text(c, String(q.v[i]), x + kg / 2, y + kg * .80, 'center'); }
        var tx = P.wert[q.sitzt + '' + q.woanders], xx = 90 + n * (kg + 12) + 34, a = absatz(c, '400', 72, 'hand', tx, b - xx - 50, 1); if (a.g < 62) { a = { g: 72, z: tx.split(/,\s(?=[^,]*$)/) }; if (a.z.length > 1) a.z[0] += ','; a.z.forEach(function (s) { a.g = Math.min(a.g, passt(c, '400', 72, s, b - xx - 50, 'hand')); }); schrift(c, '400', a.g, 'hand'); } a.z.forEach(function (s, z) { text(c, s, xx, y + kg * .62 + (z - (a.z.length - 1) / 2) * a.g * .92); }); });
      /* Skizze des Schlosses mit Fragezeichen */
      var sy = 1660, sx = b - 90 - n * 104; c.strokeStyle = BLAU; for (i = 0; i < n; i++) { krumm(c, sx + i * 104, sy - 62, sx + i * 104 + 92, sy - 62, r, 4.5, BLAU); krumm(c, sx + i * 104, sy + 62, sx + i * 104 + 92, sy + 62, r, 4.5, BLAU); krumm(c, sx + i * 104, sy - 62, sx + i * 104, sy + 62, r, 4.5, BLAU); krumm(c, sx + i * 104 + 92, sy - 62, sx + i * 104 + 92, sy + 62, r, 4.5, BLAU); schrift(c, '400', 100, 'hand'); text(c, '?', sx + i * 104 + 46, sy + 32, 'center'); }
      c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx + 22, sy - 62); c.bezierCurveTo(sx + 10, sy - 210, sx + n * 104 - 24, sy - 214, sx + n * 104 - 32, sy - 62); c.stroke(); c.beginPath(); c.moveTo(sx + 48, sy - 62); c.bezierCurveTo(sx + 40, sy - 176, sx + n * 104 - 54, sy - 180, sx + n * 104 - 60, sy - 62); c.stroke(); var ez = P.ende.replace('. ', '.\n').split('\n'), eg = 74; ez.forEach(function (s) { eg = Math.min(eg, passt(c, '400', 74, s, sx - 160, 'hand')); }); schrift(c, '400', eg, 'hand'); ez.forEach(function (s, z) { text(c, s, 90, sy - (ez.length - 1) * eg * .46 + z * eg * .95 + 12); });
      if (o.zeig) { var tt = teil(o.zeig, .1, 1.2); for (j2 = 0; j2 < d.zeilen.length; j2++) for (i = 0; i < n; i++) { var v = d.zeilen[j2].v[i], sitzt = +o.code[i] === v, da = o.code.indexOf(String(v)) >= 0; x = 90 + i * (kg + 12); y = y0 + j2 * ab; c.save(); c.globalAlpha = teil(tt, j2 * .7, d.zeilen.length * .7 + 1); if (sitzt) { c.strokeStyle = '#1d7a4c'; c.lineWidth = 10; c.strokeRect(x - 2, y - 2, kg + 4, kg + 4); } else if (!da) krumm(c, x + 14, y + kg - 16, x + kg - 14, y + 16, r, 7, ROT); else { c.strokeStyle = '#c07a12'; c.lineWidth = 8; c.beginPath(); c.arc(x + kg / 2, y + kg / 2, kg * .46, 0, 7); c.stroke(); } c.restore(); } }
      var j2;
    });
  }

  /* ==== Zimmer 8: Räderwerk, als Patentzeichnung ==== */
  function legeRaeder(d, B1, H1) {   // Räder der Reihe nach aneinandersetzen, größter Maßstab ohne Überschneidung
    var r = Z.zufall('rad' + d.raeder.map(function (q) { return q.z + '.' + q.start; }).join()), alle = [d.kurbel.z].concat(d.raeder.map(function (q) { return q.z; })), best = null, v, i, j;
    for (v = 0; v < 6000 && (v < 1500 || !best); v++) {
      var p = [[0, 0]], a = (r() - .5) * 2.6, ok = true; for (i = 1; i < alle.length && ok; i++) { a = a * .25 + (r() - .5) * 3.0; if (r() < .22) a += Math.PI * (r() < .5 ? .5 : -.5); var e = (alle[i - 1] + alle[i]) / 2; p.push([p[i - 1][0] + Math.cos(a) * e, p[i - 1][1] + Math.sin(a) * e]); for (j = 0; j < i - 1; j++) if (Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) < (alle[i] + alle[j]) / 2 + 3.2) { ok = false; break; } } if (ok) for (i = 0; i < p.length && ok; i++) for (j = 0; j < p.length && ok; j++) if (i !== j) { if (i) { var zy = p[i][1] - alle[i] / 2; if (Math.hypot(p[i][0] - p[j][0], zy - 1.4 - p[j][1]) < alle[j] / 2 + 2.0 || Math.hypot(p[i][0] - p[j][0], zy - 3.2 - p[j][1]) < alle[j] / 2 + 2.2) ok = false; } else { var fr = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) + Math.PI, w3; for (w3 = -1; w3 <= 1; w3 += .5) if (Math.hypot(p[0][0] + Math.cos(fr + w3) * (alle[0] / 2 + 2.6) - p[j][0], p[0][1] + Math.sin(fr + w3) * (alle[0] / 2 + 2.6) - p[j][1]) < alle[j] / 2 + 1.6) ok = false; } }
      if (!ok) continue; var x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity; p.forEach(function (q, k) { var ra = alle[k] / 2 + (k ? 1.4 : 3.4), oben = ra + 2.6; x1 = Math.min(x1, q[0] - ra); x2 = Math.max(x2, q[0] + ra); y1 = Math.min(y1, q[1] - (k ? oben : ra)); y2 = Math.max(y2, q[1] + ra + 2.2); }); var m = Math.min(B1 / (x2 - x1), H1 / (y2 - y1), 30); if (!best || m > best.m) best = { m: m, p: p, x: x1, y: y1, b: x2 - x1, h: y2 - y1 };
    }
    var m2 = best.m, dx = (B1 - best.b * m2) / 2, dy = (H1 - best.h * m2) / 2; return { m: m2, p: best.p.map(function (q) { return [(q[0] - best.x) * m2 + dx, (q[1] - best.y) * m2 + dy]; }) };
  }
  function zahnrad(c, x, y, z, m, dreh, fuellung, o) {
    var R = z * m / 2, i, a, s = Math.PI * 2 / z; c.save(); c.translate(x, y); c.rotate(dreh); c.beginPath(); for (i = 0; i < z; i++) { a = i * s; [[R - m * 1.05, -.31], [R - m * .1, -.25], [R + m * .82, -.13], [R + m * .82, .13], [R - m * .1, .25], [R - m * 1.05, .31]].forEach(function (q, k) { c[i || k ? 'lineTo' : 'moveTo'](Math.cos(a + q[1] * s) * q[0], Math.sin(a + q[1] * s) * q[0]); }); } c.closePath(); c.fillStyle = fuellung; c.fill(); c.strokeStyle = TINTE; c.lineWidth = 4; c.stroke(); c.restore();
    for (i = 0; i < 90; i++) { a = i / 90 * 6.2832; var q = Math.cos(a - .75); if (q > .05) linie(c, x + Math.cos(a) * (R - m * 1.25), y + Math.sin(a) * (R - m * 1.25), x + Math.cos(a) * (R - m * 1.25 - m * .9 * q), y + Math.sin(a) * (R - m * 1.25 - m * .9 * q), 1.7, TINTE); } c.beginPath(); c.arc(x, y, R - m * 1.2, 0, 7); c.strokeStyle = TINTE; c.lineWidth = 2.4; c.stroke();
  }
  function mittellinie(c, x, y, r) { linie(c, x - r, y, x + r, y, 1.6, 'rgba(29,23,19,.45)', [26, 7, 5, 7]); linie(c, x, y - r, x, y + r, 1.6, 'rgba(29,23,19,.45)', [26, 7, 5, 7]); }
  function raederwerk(c, D, d, o) {
    kopf(c, D, d, o); var P = D.blatt.raederwerk, L = legeRaeder(d, 1760, 1640), m = L.m, x0 = 60, y0 = 640, zt = o.zeig ? Math.min(1, o.zeig * 1.15) : 0, dreh = d.kurbel.sinn * d.kurbel.runden * 2 * Math.PI * (zt * zt * (3 - 2 * zt)); papier(c, 0, 500, W, 1915, '#f4ecd7', o, .5); c.strokeStyle = TINTE; c.lineWidth = 3; c.strokeRect(12, 512, W - 24, 1894); c.fillStyle = TINTE; schrift(c, '700', 46, 'alt'); text(c, P.titel, W / 2, 576, 'center'); schrift(c, 'italic 400', 36, 'alt'); text(c, P.fig, 50, 574); text(c, P.jahr, W - 50, 574, 'right');
    /* Zähne greifen ineinander: Drehlage jedes Rads aus der des vorigen */
    var lage = [0], i; for (i = 1; i < L.p.length; i++) { var za = i === 1 ? d.kurbel.z : d.raeder[i - 2].z, zb = d.raeder[i - 1].z, w = Math.atan2(L.p[i][1] - L.p[i - 1][1], L.p[i][0] - L.p[i - 1][0]); lage.push(w + Math.PI + Math.PI / zb - (lage[i - 1] - w) * za / zb * 1); lage[i] = w + Math.PI + Math.PI / zb + (w - lage[i - 1]) * za / zb; }
    var ton = o.weiss ? '#fff' : '#e2cf9d'; c.fillStyle = TINTE; d.raeder.forEach(function (q, k) {
      var p = L.p[k + 1], x = x0 + p[0], y = y0 + p[1], R = q.z * m / 2, w2 = (k % 2 ? dreh : -dreh) * d.kurbel.z / q.z; zahnrad(c, x, y, q.z, m, lage[k + 1] + w2, ton, o); var ri = R - m * 2.25, re = ri * .60, g = Math.min(76, ri * .36), z; c.fillStyle = o.weiss ? '#fff' : '#fbf5e4'; c.beginPath(); c.arc(x, y, ri, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = TINTE; c.stroke(); c.fillStyle = TINTE;
      for (z = 0; z < 10; z++) { var a = (z - q.start) * Math.PI / 5 + w2, gx = ri - g * .62; c.save(); c.translate(x, y); c.rotate(a); schrift(c, '700', g, 'alt'); text(c, String(z), 0, -gx + g * .34, 'center'); c.restore(); linie(c, x + Math.sin(a + Math.PI / 10) * ri, y - Math.cos(a + Math.PI / 10) * ri, x + Math.sin(a + Math.PI / 10) * (ri - g * 1.08), y - Math.cos(a + Math.PI / 10) * (ri - g * 1.08), 1.8); }
      c.beginPath(); c.arc(x, y, ri - g * 1.14, 0, 7); c.lineWidth = 2.4; c.stroke(); var in2 = ri - g * 1.14; mittellinie(c, x, y, R + m * 1.6); var bn = Math.min(46, in2 * .40); c.beginPath(); c.arc(x, y - in2 * .12, bn, 0, 7); c.fillStyle = TINTE; c.fill(); c.fillStyle = o.weiss ? '#fff' : '#fbf5e4'; schrift(c, '700', bn * 1.42, 'alt'); text(c, String(k + 1), x, y - in2 * .12 + bn * .48, 'center'); c.fillStyle = TINTE; var zt2 = fuell(P.zaehne, { n: q.z }), g2 = 40, tief; do { schrift(c, 'italic 400', g2, 'alt'); tief = Math.max(in2 * .56, bn - in2 * .12 + g2 * .8); if (breit(c, zt2) <= 2 * Math.sqrt(Math.max(0, in2 * in2 - tief * tief)) - 8) break; g2 *= .97; } while (g2 > 14); text(c, zt2, x, y + tief, 'center');
      /* Zeiger oben, fest am Gehäuse */
      var ty = y - R - m * 1.0; c.fillStyle = ROT; c.beginPath(); c.moveTo(x, ty + m * .2); c.lineTo(x - m * 1.15, ty - m * 1.9); c.lineTo(x + m * 1.15, ty - m * 1.9); c.closePath(); c.fill(); c.strokeStyle = TINTE; c.lineWidth = 3; c.stroke(); c.save(); c.beginPath(); var s1 = -Math.PI / 2 - Math.PI / 10, s2 = -Math.PI / 2 + Math.PI / 10; c.arc(x, y, ri - 3, s1, s2); c.arc(x, y, ri - g * 1.08, s2, s1, true); c.closePath(); c.strokeStyle = ROT; c.lineWidth = 7; c.stroke(); c.restore(); c.fillStyle = TINTE;
    });
    var k0 = L.p[0], kx = x0 + k0[0], ky = y0 + k0[1], KR = d.kurbel.z * m / 2; zahnrad(c, kx, ky, d.kurbel.z, m, lage[0] + dreh, o.weiss ? '#d9d4ca' : '#c08f4c', o); c.save(); c.translate(kx, ky); c.rotate(dreh); c.fillStyle = o.weiss ? '#fff' : '#8d6a3a'; c.strokeStyle = TINTE; c.lineWidth = 4; rund(c, -m * .9, -KR * .92, m * 1.8, KR * 1.06, m * .9); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -KR * .72, m * 1.35, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, m * .55, 0, 7); c.fillStyle = TINTE; c.fill(); c.restore();
    /* Drehrichtung der Kurbel */
    var sn = d.kurbel.sinn, ra = KR + m * 2.1, a0 = -Math.PI / 2 - sn * .15, a1 = a0 + sn * 1.9, frei = Math.atan2(L.p[1][1] - k0[1], L.p[1][0] - k0[0]), mitte = frei + Math.PI; a0 = mitte - sn * .85; a1 = mitte + sn * .85; c.save(); c.strokeStyle = ROT; c.fillStyle = ROT; c.lineWidth = 10; c.beginPath(); c.arc(kx, ky, ra, a0, a1, sn < 0); c.stroke(); var px = kx + Math.cos(a1) * ra, py = ky + Math.sin(a1) * ra, ri2 = a1 + sn * Math.PI / 2; c.translate(px, py); c.rotate(ri2); c.beginPath(); c.moveTo(34, 0); c.lineTo(-8, -24); c.lineTo(-8, 24); c.closePath(); c.fill(); c.restore();
    c.fillStyle = TINTE; var leg = fuell(P.kurbel, { z: d.kurbel.z, n: D.blatt.zahlwort[d.kurbel.runden] }), le = absatz(c, '400', 40, 'type', leg, 1760, 2, true); le.z.forEach(function (s, q) { text(c, s, W / 2, 2352 + (q - (le.z.length - 1)) * 48, 'center'); });
  }

  var ART = { buecherbrett: buecherbrett, kartei: kartei, lochkarten: lochkarten, falz: falz, uhren: uhren, plan: stadtplan, notizbuch: notizbuch, raederwerk: raederwerk }, FOLGE = Object.keys(ART);
  /* fertiges Rätsel: Art, Zahl, Saat */
  function raetsel(art, code, saat) { var d = Z.mach(art, code, saat); d.zimmer = FOLGE.indexOf(art) + 1; return d; }
  function male(c, D, d, o) { o.mass = o.mass || 1; c.save(); c.lineCap = 'butt'; c.lineJoin = 'miter'; ART[d.art](c, D, d, o); c.restore(); }
  window.TFBlatt = { B: B, W: W, H: H, folge: FOLGE, raetsel: raetsel, male: male, leinwand: leinwand, hilf: { schrift: schrift, text: text, passt: passt, absatz: absatz, linie: linie, rund: rund, achteck: achteck, papier: papier, auflage: auflage, note: note, anhaenger: anhaenger, qr: qr, fuell: fuell, uhrzeit: uhrzeit, kringel: kringel, umbruch: umbruch, breit: breit, losziffer: losziffer }, brettsatz: brettsatz };
})();
