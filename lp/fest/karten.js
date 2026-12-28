/* Druckset „Krimiabend“ (lp/fest/): zeichnet Einladungen, Platzkarten, Menü, Verdachtszettel, Orden und Ablaufplan auf eine Leinwand.
   Maße in Zehntelmillimetern, Einladung hoch 1200 x 1680, quer 1680 x 1200. Nichts verlässt das Gerät.
   D = Texte der Sprache, w = Angaben zum Abend { gast, nr, gaeste, gastgeber, tag, tagkurz, zeit, ort, fall }, o = { weiss: Tinte sparen } */
(function () {
  'use strict';
  var SCHWARZ = '#1d1713', B = {}, ORT = '';
  var FAM = { abril: 'FE Abril', sancreek: 'FE Sancreek', diplomata: 'FE Diplomata', lime: 'FE Limelight', poiret: 'FE Poiret', federo: 'FE Federo', amarante: 'FE Amarante', fraktur: 'FE Maguntia', gothic: 'FE Gothic', alt: 'FE Alt', hand: 'La Belle Aurore', type: 'Special Elite', playfair: 'Playfair Display', sans: 'Inter' };

  /* ---- Handwerkszeug ---- */
  function leinwand(b, h) { var c = document.createElement('canvas'); c.width = Math.round(b); c.height = Math.round(h); return c; }
  function schrift(c, art, g, fam) { c.font = (art || '400') + ' ' + g + 'px "' + (FAM[fam] || fam) + '", Georgia, serif'; }
  function breit(c, t, sp) { return c.measureText(t).width + (sp ? sp * (t.length - 1) : 0); }
  /* Text mit Sperrung; wo = left, center, right */
  function text(c, t, x, y, wo, sp) {
    c.textBaseline = 'alphabetic'; if (!sp) { c.textAlign = wo || 'left'; c.fillText(t, x, y); return c.measureText(t).width; }
    var b = breit(c, t, sp), a = wo === 'center' ? x - b / 2 : wo === 'right' ? x - b : x; c.textAlign = 'left';
    for (var i = 0; i < t.length; i++) { c.fillText(t[i], a + c.measureText(t.slice(0, i)).width + i * sp, y); } return b;
  }
  /* größte Schrift bis g, bei der der Text in die Breite passt */
  /* Schrift kleiner stellen, bis auch É, Ü oder Å unter der Höhe bleiben; gibt Schriftgröße und wirkliche Höhe zurück */
  function deckel(c, a, g, t, f, hoch) { schrift(c, a, g, f); var h = c.measureText(t).actualBoundingBoxAscent; if (h > hoch) { g *= hoch / h; h = hoch; schrift(c, a, g, f); } return [g, h]; }
  function passt(c, art, g, t, b, fam, spf) { do { schrift(c, art, g, fam); if (breit(c, t, (spf || 0) * g) <= b) break; g *= .97; } while (g > 14); return g; }
  function umbruch(c, t, b) { var aus = [], z = ''; t.split(' ').forEach(function (w) { var n = z ? z + ' ' + w : w; if (z && c.measureText(n).width > b) { aus.push(z); z = w; } else z = n; }); if (z) aus.push(z); return aus; }
  function schoen(c, t, b) { var a = umbruch(c, t, b), n = a.length, r = a; for (var f = .96; f > .5 && n > 1; f -= .04) { var x = umbruch(c, t, b * f); if (x.length > n) break; r = x; } return r; }
  /* Absatz, der in Breite und Zeilenzahl passen muss: gibt { z, g } zurück */
  function absatz(c, art, g, fam, t, b, max, ruhig) { var z; do { schrift(c, art, g, fam); z = (ruhig === false ? umbruch : schoen)(c, t, b); if (z.length <= max && z.every(function (s) { return c.measureText(s).width <= b * 1.005; })) break; g *= .965; } while (g > 14); return { z: z, g: g }; }
  function linie(c, x1, y1, x2, y2, d, farbe, muster) { c.save(); c.strokeStyle = farbe || c.fillStyle; c.lineWidth = d || 2; c.setLineDash(muster || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
  function rahmen(c, x, y, b, h, d) { c.save(); c.strokeStyle = c.fillStyle; c.lineWidth = d; c.strokeRect(x, y, b, h); c.restore(); }
  function raute(c, x, y, r) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fill(); }
  /* Zierlinie: dünn, Raute in der Mitte, dünn */
  function zier(c, x, y, b, r) { r = r || 9; linie(c, x - b / 2, y, x - r * 2.2, y, 2.2); linie(c, x + r * 2.2, y, x + b / 2, y, 2.2); raute(c, x, y, r); raute(c, x - b / 2, y, r * .5); raute(c, x + b / 2, y, r * .5); }
  /* Zierecken: Viertelkreise mit Raute */
  function ecken(c, x, y, b, h) { [[x, y, 0], [x + b, y, 1], [x + b, y + h, 2], [x, y + h, 3]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(p[2] * Math.PI / 2); c.strokeStyle = c.fillStyle; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 62, 0, Math.PI / 2); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 52, 0, Math.PI / 2); c.stroke(); raute(c, 22, 22, 11); raute(c, 60, 60, 7); c.restore(); }); }
  /* fester Zufall, damit dieselbe Karte immer gleich aussieht */
  function zufall(s) { var a = 2166136261; for (var i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619); } return function () { a = Math.imul(a ^ a >>> 15, 2246822507); a = Math.imul(a ^ a >>> 13, 3266489909); a ^= a >>> 16; return (a >>> 0) / 4294967296; }; }
  function bogen(c, t, x, y, r, mitte, sp, innen) {   // Text auf einem Kreis, z. B. im Poststempel
    var ges = 0, i, w = []; for (i = 0; i < t.length; i++) { w[i] = c.measureText(t[i]).width + sp; ges += w[i]; } var a = mitte - (innen ? -1 : 1) * ges / r / 2;
    c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; for (i = 0; i < t.length; i++) { var d = w[i] / r / 2; a += innen ? -d : d; c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a + (innen ? -Math.PI / 2 : Math.PI / 2)); c.fillText(t[i], 0, 0); c.restore(); a += innen ? -d : d; } c.restore();
  }
  function gross(t, l) { return t.toLocaleUpperCase(l); }
  function fuell(t, w) { return t.replace(/\{(\w+)\}/g, function (_, k) { return w[k] == null ? '' : w[k]; }); }
  /* Papier: Ton und Korn; bei „Tinte sparen“ bleibt es weiß */
  function papier(c, b, h, farbe, o, kraft) {
    c.fillStyle = o.weiss ? '#fff' : farbe; c.fillRect(0, 0, b, h); if (o.weiss || !B.korn) return;
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = kraft || .8; if (b > h) { c.translate(b, 0); c.rotate(Math.PI / 2); c.drawImage(B.korn, 0, 0, h, b); } else c.drawImage(B.korn, 0, 0, b, h); c.restore();
  }
  /* Stich in einer Farbe: das Bild ist schwarz auf weiß, gezeichnet wird mit „multiply“ auf den Ton des Papiers */
  function stich(c, name, x, y, b, h) { var i = B[name]; if (!i) return; c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(i, x, y, b, h || b * i.height / i.width); c.restore(); }
  function stempel(c, x, y, r, oben, mitte, unten, farbe, dreh) {
    c.save(); c.translate(x, y); c.rotate(dreh || 0); c.globalAlpha = .82; c.fillStyle = farbe; c.strokeStyle = farbe; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, r * .66, 0, 7); c.stroke();
    schrift(c, '600', r * .2, 'sans'); bogen(c, oben, 0, 0, r * .765, -Math.PI / 2, r * .035); if (unten) bogen(c, unten, 0, 0, r * .905, Math.PI / 2, r * .03, true);
    c.fillRect(-r * .97, -r * .2, r * 1.94, 3); c.fillRect(-r * .97, r * .2, r * 1.94, 3); passt(c, '600', r * .27, mitte, r * 1.25, 'sans'); text(c, mitte, 0, r * .095, 'center'); c.restore();
  }

  /* ---- 1907, Silberberg: Telegramm ---- */
  function ohneZeichen(t, l) { if (l === 'de') t = t.replace(/[äÄ]/g, 'AE').replace(/[öÖ]/g, 'OE').replace(/[üÜ]/g, 'UE').replace(/ß/g, 'SS'); return gross(t, l).replace(/[Œ]/g, 'OE').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘']/g, ' ').replace(/[„“”«»"]/g, '').replace(/\s+/g, ' ').trim(); }
  function telegramm(c, D, w, o) {
    var T = D.stil[1], b = 1680, h = 1200, r = zufall(w.gast + w.ort), blau = '#3b3f86'; papier(c, b, h, '#e9e0c4', o); c.fillStyle = SCHWARZ;
    var t = ohneZeichen(fuell(T.text, w), D.l), woerter = t.split(' ').filter(function (x) { return x !== '='; }).length, geld = Math.max(50, woerter * 5);
    rahmen(c, 46, 46, b - 92, h - 92, 3); rahmen(c, 56, 56, b - 112, h - 112, 1.4);
    schrift(c, '400', 84, 'fraktur'); text(c, 'Telegraphie des Deutschen Reiches.', b / 2, 158, 'center'); linie(c, 330, 186, b - 330, 186, 2);
    /* linker Kopf: aufgenommen */
    var fr = function (s, x, y, g) { schrift(c, '400', g || 33, 'fraktur'); return x + text(c, s, x, y); }, hand = function (s, x, y, g, b2) { c.save(); c.fillStyle = blau; if (b2) passt(c, '400', g || 50, s, b2, 'hand'); else schrift(c, '400', g || 50, 'hand'); text(c, s, x, y); c.restore(); }, punkte = function (x1, x2, y) { linie(c, x1, y, x2, y, 2, '#1d1713aa', [2, 7]); };
    var x = fr('Aufgenommen den', 96, 256); punkte(x + 10, 640, 260); hand(w.tagkurz, x + 24, 252, 52, 610 - x); x = fr('um', 96, 310); punkte(x + 10, 330, 314); hand(w.zeit24, x + 24, 306, 50, 290 - x); x = fr('Uhr durch', 342, 310); punkte(x + 10, 1060, 314); hand(w.gastgeber, x + 24, 304, 50, 1040 - x);
    c.save(); c.textAlign = 'right'; schrift(c, '400', 33, 'fraktur'); text(c, 'Amt Silberberg.', b - 96, 256, 'right'); schrift(c, '400', 30, 'fraktur'); text(c, 'Gebühr', b - 330, 310, 'right'); c.restore(); punkte(b - 318, b - 96, 314); hand(Math.floor(geld / 100) ? Math.floor(geld / 100) + ' M ' + (geld % 100 ? ('0' + geld % 100).slice(-2) : '') : geld + ' Pf', b - 290, 306, 50, 180);
    linie(c, 56, 346, b - 56, 346, 3); linie(c, 56, 352, b - 56, 352, 1.2);
    x = fr('Telegramm an', 96, 416, 42); punkte(x + 12, 1010, 420); hand(w.gast, x + 34, 410, 68, 960 - x); x = fr('Nr.', 1036, 416, 42); punkte(x + 8, 1250, 420); hand(String(100 + w.nr * 7), x + 30, 410, 58); x = fr('Wörter', 1274, 416, 42); punkte(x + 8, b - 96, 420); hand(String(woerter), x + 34, 410, 58); linie(c, 56, 452, b - 56, 452, 2);
    stempel(c, b - 226, 988, 122, 'SILBERBERG', w.tagkurz, '\u2022 TELEGRAPHENAMT \u2022', '#5a2430', -.16);   // liegt unter den Streifen, damit jedes Wort lesbar bleibt
    /* Klebestreifen des Typendruckers */
    var g = 58, zz, u = t.replace(/ = /g, '\u00a0= '); do { schrift(c, '400', g, 'type'); zz = umbruch(c, u, 1390); if (zz.length * g * 1.62 <= 560) break; g *= .96; } while (g > 24);   // das „=“ hängt am Wort davor
    var sh = g * 1.32, luft = Math.min(g * .42, (580 - zz.length * sh) / Math.max(1, zz.length)), y = 500 + Math.max(0, (560 - zz.length * (sh + luft)) / 2);
    zz.forEach(function (s, i) {
      schrift(c, '400', g, 'type'); var sb = c.measureText(s).width + 66, sx = 104 + r() * 16, dreh = (r() - .5) * .0065; c.save(); c.translate(sx, y + i * (sh + luft)); c.rotate(dreh);
      c.save(); c.shadowColor = 'rgba(60,40,20,.42)'; c.shadowBlur = 9 * (c.getTransform().a || 1); c.shadowOffsetY = 3.4 * (c.getTransform().a || 1); c.fillStyle = o.weiss ? '#fff' : '#f6efda'; c.beginPath(); c.moveTo(0, r() * 3); c.lineTo(sb + r() * 5, r() * 3); c.lineTo(sb - r() * 5, sh); c.lineTo(r() * 5, sh - r() * 2); c.closePath(); c.fill(); c.restore(); if (o.weiss) { c.strokeStyle = '#9a8f80'; c.lineWidth = 1.4; c.stroke(); }
      c.fillStyle = '#2a211c'; var px = 32; s.split('').forEach(function (z) { var cb = c.measureText(z).width; c.save(); c.globalAlpha = .84 + r() * .16; c.fillText(z, px, sh * .72 + (r() - .5) * 1.6); c.restore(); px += cb; }); c.restore();
    });
    c.fillStyle = SCHWARZ; schrift(c, '400', 27, 'alt'); text(c, D.fuss1.replace('{titel}', D.faelle[1]), 96, h - 74, 'left');
  }

  /* ---- 1910, London: Theaterzettel ---- */
  function zettel(c, D, w, o) {
    var T = D.stil[2], b = 1200, m = 600, rot = '#a3231c', L = D.l; papier(c, b, 1680, '#efe2bf', o); c.fillStyle = SCHWARZ; rahmen(c, 40, 40, b - 80, 1600, 7); rahmen(c, 54, 54, b - 108, 1572, 2);
    ecken(c, 54, 54, b - 108, 1572);
    passt(c, '400', 32, fuell(T.oben, w), 860, 'alt'); text(c, fuell(T.oben, w), m, 97, 'center');
    /* PALACE mit rotem Schatten */
    var g = passt(c, '400', 196, 'PALACE', 940, 'sancreek', .03); c.fillStyle = rot; text(c, 'PALACE', m + 7, 279, 'center', g * .03); c.fillStyle = SCHWARZ; text(c, 'PALACE', m, 272, 'center', g * .03);
    schrift(c, '400', 44, 'diplomata'); text(c, 'OF VARIETIES', m, 337, 'center', 3);
    c.fillRect(54, 354, b - 108, 74); c.fillStyle = o.weiss ? '#fff' : '#f3e8c9'; var ta = gross(w.tag + '  \u2022  ' + w.zeitlang, L); passt(c, '400', 50, ta, 1030, 'gothic', .05); text(c, ta, m, 409, 'center', parseFloat(c.font.split(' ')[1]) * .05);
    /* Stern des Abends: wer die Karte bekommt */
    c.fillStyle = SCHWARZ; stich(c, 'stella', 78, 442, 372, 413); var rx = 795, rb = 620; schrift(c, 'italic 400', 32, 'alt'); text(c, T.stern, rx, 482, 'center');
    var n = gross(w.gast, L), gg = deckel(c, '400', passt(c, '400', 186, n, rb, 'abril'), n, 'abril', 150); c.fillStyle = rot; var y = 482 + 34 + Math.max(110 * .72, gg[0] * .72, gg[1]); text(c, n, rx, y, 'center'); c.fillStyle = SCHWARZ; y += 40; zier(c, rx, y, 420);
    var a = absatz(c, '700', 48, 'alt', T.nummern[w.nr % T.nummern.length], rb - 20, 3); y += 26 + (850 - y - 26 - a.z.length * a.g * 1.12) / 2 + a.g * .8; a.z.forEach(function (s) { text(c, s, rx, y, 'center'); y += a.g * 1.12; });
    var wo = absatz(c, 'italic 400', 29, 'alt', T.wo, 372, 1); text(c, wo.z[0], 264, 884, 'center');
    /* der Fall */
    y = 908; c.fillRect(54, y, b - 108, 4); c.fillRect(54, y + 10, b - 108, 2); var f = gross(D.faelle[2], L); c.fillStyle = rot; var fg = passt(c, '400', 100, f, 1040, 'gothic', .02); y += 34 + fg * .78; text(c, f, m, y, 'center', fg * .02); c.fillStyle = SCHWARZ;
    var z = absatz(c, 'italic 400', 33, 'alt', T.fall, 1010, 2); y += 48; z.z.forEach(function (s) { text(c, s, m, y, 'center'); y += z.g * 1.18; }); y -= 12; c.fillRect(54, y, b - 108, 2); c.fillRect(54, y + 8, b - 108, 4); y += 12;
    /* die übrigen Nummern */
    var andere = w.gaeste.map(function (n2, i) { return [n2, i]; }).filter(function (p) { return p[1] !== w.nr; }), unten = 1384, sp = andere.length > 5 ? 2 : 1, je = Math.ceil(andere.length / sp);
    if (andere.length) {
      var hoch = Math.min(je < 3 ? 86 : 62, (unten - y - 20) / je), start = y + (unten - y - je * hoch) / 2 + hoch * .7;
      andere.forEach(function (p, i) {
        var links = i < je, sy = start + (i % je) * hoch, br = sp === 1 ? 980 : 500, ng = Math.min(je < 3 ? 64 : 50, hoch * .86), nn = gross(p[0], L), tt = T.nummern[p[1] % T.nummern.length], gn, gt; do { schrift(c, '400', ng, 'gothic'); gn = breit(c, nn, ng * .03); schrift(c, 'italic 400', ng * .72, 'alt'); gt = c.measureText(tt).width; if (gn + gt + 20 <= br) break; ng *= .96; } while (ng > 13);
        var x0 = sp === 1 ? m - (gn + gt + 20) / 2 : links ? 84 : 616; schrift(c, '400', ng, 'gothic'); text(c, nn, x0, sy, 'left', ng * .03); schrift(c, 'italic 400', ng * .72, 'alt'); text(c, tt, x0 + gn + 20, sy);
      }); if (sp === 2) c.fillRect(m - 1, y + 12, 2, unten - y - 24);
    }
    /* Abriss: der Platz */
    c.save(); c.strokeStyle = SCHWARZ; c.lineWidth = 3; c.setLineDash([3, 13]); c.lineCap = 'round'; c.beginPath(); c.moveTo(54, 1392); c.lineTo(b - 54, 1392); c.stroke(); c.restore();
    schrift(c, '400', 30, 'gothic'); text(c, gross(T.platz, L), 96, 1452, 'left', 2.4); g = passt(c, '400', 92, String(w.nr + 1), 150, 'abril'); c.fillStyle = rot; text(c, String(w.nr + 1), 96, 1540, 'left'); c.fillStyle = SCHWARZ; linie(c, 256, 1420, 256, 1600, 2);
    var or = absatz(c, '700', 50, 'alt', w.ort, 800, 2); y = 1470 + (or.z.length === 1 ? 14 : 0); or.z.forEach(function (s) { text(c, s, 292, y); y += or.g * 1.1; }); schrift(c, '400', 33, 'alt'); var sz = absatz(c, '400', 33, 'alt', T.mit, 810, 2); y += 6; sz.z.forEach(function (s) { text(c, s, 292, y); y += sz.g * 1.16; });
    schrift(c, '400', 23, 'alt'); text(c, 'truthfiles.app', b - 150, 1606, 'right', 1);
  }

  /* ---- 1924, Chicago: die Karte zur Seitentür ---- */
  function tuer(c, D, w, o) {
    var T = D.stil[3], b = 1200, h = 1680, m = 600, L = D.l, hell = o.weiss, grund = hell ? '#fff' : '#14100d', gold = hell ? '#1d1713' : '#d2a95f', licht = hell ? '#1d1713' : '#f3dfae', i; c.fillStyle = grund; c.fillRect(0, 0, b, h);
    if (!hell) { var v = c.createRadialGradient(m, 720, 60, m, 760, 1100); v.addColorStop(0, '#3a2a1b'); v.addColorStop(.45, '#1f1711'); v.addColorStop(1, '#0d0a08'); c.fillStyle = v; c.fillRect(0, 0, b, h); }
    c.strokeStyle = gold; c.fillStyle = gold; c.lineJoin = 'miter';
    /* Rahmen mit gestuften Ecken */
    var stufe = function (r, s, d) { c.lineWidth = d; c.beginPath(); var x1 = r, y1 = r, x2 = b - r, y2 = h - r; c.moveTo(x1 + 2 * s, y1); c.lineTo(x2 - 2 * s, y1); c.lineTo(x2 - 2 * s, y1 + s); c.lineTo(x2 - s, y1 + s); c.lineTo(x2 - s, y1 + 2 * s); c.lineTo(x2, y1 + 2 * s); c.lineTo(x2, y2 - 2 * s); c.lineTo(x2 - s, y2 - 2 * s); c.lineTo(x2 - s, y2 - s); c.lineTo(x2 - 2 * s, y2 - s); c.lineTo(x2 - 2 * s, y2); c.lineTo(x1 + 2 * s, y2); c.lineTo(x1 + 2 * s, y2 - s); c.lineTo(x1 + s, y2 - s); c.lineTo(x1 + s, y2 - 2 * s); c.lineTo(x1, y2 - 2 * s); c.lineTo(x1, y1 + 2 * s); c.lineTo(x1 + s, y1 + 2 * s); c.lineTo(x1 + s, y1 + s); c.lineTo(x1 + 2 * s, y1 + s); c.closePath(); c.stroke(); };
    stufe(44, 30, 6); stufe(58, 30, 2); stufe(66, 30, 1.4);
    /* Strahlen über der Tür */
    var ty = 372, tb = 430, th = 560, cx = m, cy = ty + 170; c.save(); c.beginPath(); c.rect(80, 80, b - 160, 470); c.clip(); c.globalAlpha = hell ? .5 : .62; for (i = -9; i <= 9; i++) { var a = -Math.PI / 2 + i * .155; c.lineWidth = i % 3 ? 1.6 : 4.4; c.beginPath(); c.moveTo(cx + Math.cos(a) * 290, cy + Math.sin(a) * 290); c.lineTo(cx + Math.cos(a) * (i % 3 ? 620 : 700), cy + Math.sin(a) * (i % 3 ? 620 : 700)); c.stroke(); } c.restore();
    /* Schrift oben, freigestellt */
    c.fillStyle = grund === '#fff' ? '#fff' : '#1b1410'; c.fillRect(150, 116, 900, 164); c.fillStyle = licht; var g = passt(c, '400', 124, 'THE SIDE DOOR', 880, 'lime', .03); text(c, 'THE SIDE DOOR', m, 212, 'center', g * .03); schrift(c, '400', 38, 'federo'); c.fillStyle = gold; text(c, 'CHICAGO', m, 262, 'center', 22); linie(c, 170, 250, 386, 250, 2.4, gold); linie(c, 814, 250, 1030, 250, 2.4, gold); raute(c, 406, 250, 7); raute(c, 794, 250, 7);
    /* Tür: gestufter Sturz, Füllungen mit Winkeln */
    var tx = m - tb / 2; c.fillStyle = hell ? '#fff' : '#19120d'; c.beginPath(); c.moveTo(tx - 74, ty + th); c.lineTo(tx - 74, ty + 74); c.lineTo(tx - 38, ty + 74); c.lineTo(tx - 38, ty + 34); c.lineTo(tx + 40, ty + 34); c.lineTo(tx + 40, ty - 6); c.lineTo(tx + tb - 40, ty - 6); c.lineTo(tx + tb - 40, ty + 34); c.lineTo(tx + tb + 38, ty + 34); c.lineTo(tx + tb + 38, ty + 74); c.lineTo(tx + tb + 74, ty + 74); c.lineTo(tx + tb + 74, ty + th); c.closePath(); c.fill(); c.strokeStyle = gold; c.lineWidth = 5; c.stroke();
    if (!hell) { var tv = c.createLinearGradient(tx, 0, tx + tb, 0); tv.addColorStop(0, '#4b1518'); tv.addColorStop(.5, '#6d2022'); tv.addColorStop(1, '#3a1013'); c.fillStyle = tv; } c.fillRect(tx, ty + 84, tb, th - 84); c.lineWidth = 3; c.strokeRect(tx, ty + 84, tb, th - 84); c.lineWidth = 1.6; c.strokeRect(tx + 12, ty + 96, tb - 24, th - 108);
    c.save(); c.beginPath(); c.rect(tx + 12, ty + 280, tb - 24, th - 292); c.clip(); for (i = 0; i < 9; i++) { c.lineWidth = i % 3 ? 1.6 : 4.6; c.beginPath(); c.moveTo(tx - 10, ty + 262 + i * 40); c.lineTo(m, ty + 262 + i * 40 + 130); c.lineTo(tx + tb + 10, ty + 262 + i * 40); c.stroke(); } c.restore();
    /* Guckloch: Schieber halb offen, dahinter zwei Augen */
    var gx = m - 128, gy = ty + 136, gb = 256, gh = 104; c.fillStyle = hell ? '#fff' : '#080605'; c.fillRect(gx, gy, gb, gh); if (!hell) { var gl = c.createLinearGradient(0, gy, 0, gy + gh); gl.addColorStop(0, '#e8b65c'); gl.addColorStop(1, '#8f5a22'); c.fillStyle = gl; c.fillRect(gx + 8, gy + 8, gb - 16, gh - 16); }
    c.save(); c.beginPath(); c.rect(gx + 8, gy + 8, gb - 16, gh - 16); c.clip(); augen(c, m, gy + gh / 2 + 6, hell); c.restore();
    c.strokeStyle = gold; c.lineWidth = 7; c.strokeRect(gx, gy, gb, gh); c.lineWidth = 1.6; c.strokeRect(gx - 12, gy - 12, gb + 24, gh + 24); [[gx - 6, gy - 6], [gx + gb + 6, gy - 6], [gx - 6, gy + gh + 6], [gx + gb + 6, gy + gh + 6]].forEach(function (p) { c.fillStyle = gold; c.beginPath(); c.arc(p[0], p[1], 5, 0, 7); c.fill(); });
    c.lineWidth = 7; c.beginPath(); c.arc(tx + tb - 52, ty + 332, 17, 0, 7); c.fillStyle = grund; c.fill(); c.stroke(); linie(c, tx - 150, ty + th, tx + tb + 150, ty + th, 6, gold); linie(c, tx - 210, ty + th + 14, tx + tb + 210, ty + th + 14, 2, gold);
    /* links und rechts der Tür: gestaffelte Streifen */
    [-1, 1].forEach(function (s) { for (var k = 0; k < 4; k++) linie(c, m + s * (330 + k * 34), ty + 160 + k * 66, m + s * (330 + k * 34), ty + th, k ? 2 : 5, gold); });
    /* Losung, Tag, Ort: die Abstände richten sich nach der Zahl der Zeilen */
    var y = 1000, los = D.zeichen[0] + w.losung + D.zeichen[1], lg = absatz(c, '400', 78, 'lime', los, 960, 1); if (lg.g < 60) lg = absatz(c, '400', 68, 'lime', los, 960, 2);
    var ab = absatz(c, '400', 46, 'federo', w.zeitlang + ', ' + w.ort, 960, 2), gg = absatz(c, '400', 36, 'federo', T.gibt, 940, 2), rest = 1440 - 1000 - (lg.z.length * lg.g * 1.06 + 60 + ab.z.length * ab.g * 1.14 + gg.z.length * gg.g * 1.2), l1 = Math.max(12, rest / 4.4);
    c.fillStyle = gold; var kl = gross(T.klopfen, L); passt(c, '400', 36, kl, 900, 'federo', .2); text(c, kl, m, y, 'center', parseFloat(c.font.split(' ')[1]) * .2);
    c.fillStyle = licht; schrift(c, '400', lg.g, 'lime'); y += l1 * .8 + lg.g * .78; lg.z.forEach(function (s) { text(c, s, m, y, 'center'); y += lg.g * 1.06; }); y += -lg.g * 1.06 + lg.g * .22 + l1; zier2(c, m, y, 760, gold);
    c.fillStyle = licht; var tg = passt(c, '400', 60, w.tag, 960, 'federo'); y += l1 + tg * .74; text(c, w.tag, m, y, 'center'); c.fillStyle = gold; schrift(c, '400', ab.g, 'federo'); y += 14; ab.z.forEach(function (s) { y += ab.g * 1.14; text(c, s, m, y, 'center'); });
    schrift(c, '400', gg.g, 'federo'); y += l1 * .5; c.globalAlpha = .9; gg.z.forEach(function (s) { y += gg.g * 1.2; text(c, s, m, y, 'center'); }); c.globalAlpha = 1;
    /* Mitgliedskarte */
    c.lineWidth = 2; schrift(c, '400', 25, 'federo'); c.fillStyle = gold; var ad = breit(c, 'truthfiles.app', 3) / 2 + 22; linie(c, 130, 1476, m - ad, 1476, 2, gold); linie(c, m + ad, 1476, b - 130, 1476, 2, gold); text(c, 'truthfiles.app', m, 1484, 'center', 3); schrift(c, '400', 32, 'federo'); text(c, T.gilt, 140, 1528); passt(c, '400', 32, fuell(T.haus, w), 520, 'federo'); text(c, fuell(T.haus, w), b - 140, 1528, 'right'); c.fillStyle = licht; var wn = gross(w.gast, L); deckel(c, '400', passt(c, '400', 74, wn, 700, 'lime'), wn, 'lime', 60); text(c, wn, 140, 1596); schrift(c, '400', 50, 'lime'); text(c, 'N\u00ba ' + ('00' + (w.nr + 1)).slice(-3), b - 140, 1592, 'right');
  }
  function zier2(c, x, y, b, f) { c.save(); c.fillStyle = f; for (var i = -3; i <= 3; i++) raute(c, x + i * 26, y, i ? 6 : 10); linie(c, x - b / 2, y, x - 100, y, 2, f); linie(c, x + 100, y, x + b / 2, y, 2, f); c.restore(); }
  /* zwei Augen hinter dem Guckloch, Blick nach links unten auf den Gast */
  function augen(c, x, y, hell) {
    if (!hell) { var v = c.createLinearGradient(0, y - 60, 0, y + 60); v.addColorStop(0, '#1d0f08'); v.addColorStop(.45, '#5b341d'); v.addColorStop(1, '#8a5a34'); c.fillStyle = v; c.fillRect(x - 130, y - 70, 260, 140); c.fillStyle = 'rgba(226,170,108,.5)'; c.beginPath(); c.moveTo(x - 9, y - 26); c.quadraticCurveTo(x - 5, y + 20, x - 17, y + 60); c.lineTo(x + 15, y + 60); c.quadraticCurveTo(x + 5, y + 20, x + 8, y - 26); c.closePath(); c.fill(); }
    [-1, 1].forEach(function (s) {
      c.save(); c.translate(x + s * 62, y); c.scale(s, 1);   // gezeichnet von der Nase nach außen
      if (!hell) { c.fillStyle = 'rgba(20,9,4,.5)'; c.beginPath(); c.moveTo(-50, 2); c.quadraticCurveTo(-14, -52, 58, -26); c.quadraticCurveTo(40, 0, 44, 6); c.quadraticCurveTo(0, 30, -50, 2); c.fill(); }
      c.beginPath(); c.moveTo(-36, 7); c.quadraticCurveTo(-8, -23, 40, -8); c.quadraticCurveTo(14, 18, -36, 7); c.closePath(); c.fillStyle = hell ? '#fff' : '#efe0bf'; c.fill(); c.save(); c.clip(); c.fillStyle = '#17110d'; c.beginPath(); c.arc(-s * 7, -3, 15, 0, 7); c.fill(); if (!hell) { c.fillStyle = '#6b431f'; c.beginPath(); c.arc(-s * 7, -3, 11, 0, 7); c.fill(); c.fillStyle = '#120b07'; c.beginPath(); c.arc(-s * 7, -3, 6.4, 0, 7); c.fill(); } c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(-s * 7 + s * 5, -8, 3.4, 0, 7); c.fill(); c.restore();
      c.strokeStyle = '#120b07'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(-37, 7); c.quadraticCurveTo(-8, -26, 43, -10); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-34, 8); c.quadraticCurveTo(12, 19, 39, -7); c.stroke();
      c.lineWidth = 9; c.beginPath(); c.moveTo(-42, -19); c.quadraticCurveTo(-6, -47, 54, -28); c.stroke(); c.restore(); });
  }

  /* ---- 1919, Paris: Rohrpostkarte, „petit bleu“ ---- */
  function rohrpost(c, D, w, o) {
    var T = D.stil[4], b = 1680, h = 1200, L = D.l, druck = '#25406b', tinte = '#241d45', i; papier(c, b, h, '#b6cdd6', o, .9);
    c.save(); c.fillStyle = o.weiss ? '#c9c9c9' : '#eef3f3'; for (i = 0; i <= 78; i++) { var px = 30 + i * (b - 60) / 78; [30, h - 30].forEach(function (y) { c.beginPath(); c.arc(px, y, 4.6, 0, 7); c.fill(); }); } for (i = 1; i < 55; i++) { var py = 30 + i * (h - 60) / 55; [30, b - 30].forEach(function (x) { c.beginPath(); c.arc(x, py, 4.6, 0, 7); c.fill(); }); } c.restore();
    c.fillStyle = druck; rahmen(c, 74, 74, b - 148, h - 148, 3.4); rahmen(c, 84, 84, b - 168, h - 168, 1.3);
    schrift(c, '700', 62, 'alt'); text(c, 'CARTE PNEUMATIQUE', 128, 168, 'left', 5); schrift(c, 'italic 400', 32, 'alt'); text(c, 'Tubes pneumatiques de Paris. \u00c0 remettre en mains propres.', 130, 214); linie(c, 128, 238, 1052, 238, 2.4, druck);
    /* rechts: Marke, Stempel, Anschrift */
    linie(c, 1084, 118, 1084, h - 118, 1.6, druck); marke(c, 1398, 112, druck); stempel(c, 1316, 262, 116, 'PARIS \u2022 MONTMARTRE', w.tagkurz, 'R. DES ABBESSES', '#2a2430', -.12);
    c.fillStyle = druck; var az = function (y) { linie(c, 1128, y, b - 128, y, 2, druck + 'bb', [2, 7]); }; [520, 610, 700].forEach(az); c.fillStyle = tinte; passt(c, '400', 104, w.gast, 420, 'hand'); text(c, w.gast, 1146, 506); var hz = absatz(c, '400', 56, 'hand', T.haendig, 410, 2, false); hz.z.forEach(function (s, k) { text(c, s, 1146, 598 + k * 90); });
    /* Rotstift */
    c.save(); c.translate(1350, 842); c.rotate(-.09); c.fillStyle = '#b3261e'; c.globalAlpha = .86; var ug = passt(c, '400', 108, T.eilt, 380, 'hand'); text(c, T.eilt, 0, 0, 'center'); c.strokeStyle = '#b3261e'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-170, 34); c.quadraticCurveTo(0, 16, 178, 30); c.stroke(); c.beginPath(); c.moveTo(-150, 52); c.quadraticCurveTo(10, 36, 150, 50); c.stroke(); c.restore();
    c.fillStyle = druck; var f = absatz(c, 'italic 400', 27, 'alt', T.fuss.replace('{titel}', D.faelle[4]), 430, 4); f.z.forEach(function (s, k) { text(c, s, 1128, h - 124 - (f.z.length - 1 - k) * 33); });
    /* links: die Nachricht */
    c.fillStyle = tinte; var teile = T.text.map(function (t) { return fuell(t, w); }), g = 70, zz; do { schrift(c, '400', g, 'hand'); zz = []; teile.forEach(function (t, k) { umbruch(c, t, 890).forEach(function (s) { zz.push([s, k]); }); }); if (zz.length * g * 1.16 + (teile.length - 1) * 14 <= 800) break; g *= .965; } while (g > 26);
    var y = 262 + g * 1.05, r = zufall(w.gast), kv = 0; zz.forEach(function (s) { if (s[1] !== kv) { y += 14; kv = s[1]; } c.save(); c.translate(136 + r() * 8, y); c.rotate(-.006 + r() * .004); c.globalAlpha = .9 + r() * .1; if (kv === teile.length - 1) { passt(c, '400', g * 1.08, teile[kv], 560, 'hand'); if (s[0] !== teile[kv] && zz.indexOf(s) !== zz.length - 1) { c.restore(); return; } text(c, teile[kv], 890 - Math.min(560, c.measureText(teile[kv]).width) - 10, 0); schrift(c, '400', g, 'hand'); } else text(c, s[0], 0, 0); c.restore(); y += g * 1.16; });
  }
  function marke(c, x, y, f) {   // eingedruckte Marke: Kapsel im Oval
    c.save(); c.translate(x, y); c.strokeStyle = f; c.fillStyle = f; c.lineWidth = 4; c.strokeRect(0, 0, 164, 196); c.lineWidth = 1.4; c.strokeRect(8, 8, 148, 180); c.lineWidth = 3; c.beginPath(); c.ellipse(82, 88, 60, 66, 0, 0, 7); c.stroke(); c.save(); c.clip(); c.lineWidth = 1.3; for (var i = -8; i < 26; i++) { c.beginPath(); c.moveTo(0, i * 8); c.lineTo(164, i * 8 + 30); c.stroke(); } c.restore();
    c.save(); c.translate(82, 88); c.rotate(-.5); c.fillStyle = '#dfe9ea'; c.fillRect(-42, -17, 84, 34); c.strokeStyle = f; c.lineWidth = 3; c.strokeRect(-42, -17, 84, 34); c.fillStyle = f; c.fillRect(-50, -22, 14, 44); c.fillRect(36, -22, 14, 44); c.fillRect(-20, -17, 4, 34); c.fillRect(16, -17, 4, 34); c.restore(); schrift(c, '700', 24, 'alt'); text(c, 'TUBES', 82, 178, 'center', 5); c.restore();
  }

  /* ---- 1902, Bologna: Plakat im Stil des Liberty ---- */
  function plakat(c, D, w, o) {
    var T = D.stil[5], b = 1200, h = 1680, m = 600, L = D.l, gruen = '#2f4a3c', rot = '#b8321f', creme = o.weiss ? '#fff' : '#f0e3c0', i = o.weiss && B.hof || B.plakat; c.fillStyle = creme; c.fillRect(0, 0, b, h); if (i) c.drawImage(i, 0, 0, i.width, i.height * 1056 / 1090, 60, 60, b - 120, 1056); c.fillStyle = creme; c.fillRect(60, 1116, b - 120, 504); c.fillStyle = gruen; rahmen(c, 36, 36, b - 72, h - 72, 12); rahmen(c, 58, 58, b - 116, h - 116, 3); c.fillRect(60, 1112, b - 120, 8);
    var t = gross(D.faelle[5], L), a = absatz(c, '400', 104, 'amarante', t, 1010, 2), y = 1120 + 30 + a.g * .76 + (a.z.length === 1 ? 40 : 0); c.fillStyle = rot; a.z.forEach(function (s) { text(c, s, m, y, 'center'); y += a.g * .98; }); c.fillStyle = gruen;
    var z = absatz(c, '400', 38, 'amarante', T.unter, 1000, 1); y += -a.g * .98 + 60; z.z.forEach(function (s) { text(c, s, m, y, 'center'); y += z.g * 1.2; });
    var d = w.tag + ', ' + w.zeitlang; passt(c, '400', 50, d, 1000, 'amarante'); c.fillStyle = rot; y += 20; text(c, d, m, y, 'center'); c.fillStyle = gruen; passt(c, '400', 40, w.ort, 1010, 'amarante'); y += 52; text(c, w.ort, m, y, 'center');
    c.fillRect(60, h - 130, b - 120, 70); c.fillStyle = creme; var r = fuell(T.platz, w); passt(c, '400', 42, r, 1000, 'amarante'); text(c, r, m, h - 82, 'center');
  }

  /* ---- 1897, Manhattan: Extrablatt ---- */
  function extrablatt(c, D, w, o) {
    var T = D.stil[6], b = 1200, h = 1680, m = 600, L = D.l, x1 = 56, x2 = b - 56; papier(c, b, h, '#eae1cb', o); c.fillStyle = SCHWARZ;
    /* Kopf */
    var ohr = function (x, t) { rahmen(c, x, 62, 158, 112, 3); rahmen(c, x + 7, 69, 144, 98, 1.2); var a = absatz(c, '700', 27, 'alt', t, 128, 3); a.z.forEach(function (s, i) { text(c, s, x + 79, 122 - (a.z.length - 1) * a.g * .56 + i * a.g * 1.12 + a.g * .32, 'center'); }); };
    ohr(x1, T.ohr1); ohr(x2 - 158, T.ohr2); passt(c, '400', 128, 'The Midnight Extra', 720, 'fraktur'); text(c, 'The Midnight Extra', m, 156, 'center'); linie(c, x1, 196, x2, 196, 5, SCHWARZ); linie(c, x1, 204, x2, 204, 1.6, SCHWARZ);
    schrift(c, '400', 27, 'alt'); text(c, T.nr, x1 + 6, 236); text(c, 'NEW YORK, ' + gross(w.tag, L), m, 236, 'center', 1); text(c, T.preis, x2 - 6, 236, 'right'); linie(c, x1, 252, x2, 252, 1.6, SCHWARZ);
    /* Schlagzeile mit dem Namen des Gasts */
    var sz = fuell(T.schlag[w.nr % T.schlag.length], { gast: gross(w.gast, L) }), y = 252, g; schrift(c, '400', 100, 'gothic'); var eine = passt(c, '400', 300, sz, x2 - x1, 'gothic'); if (eine > 215) { var ho = deckel(c, '400', Math.min(eine, 262), sz, 'gothic', 226); g = ho[0]; y += 24 + Math.max(g * .74, ho[1]); text(c, sz, m, y, 'center'); } else { var za = absatz(c, '400', 190, 'gothic', sz, x2 - x1, 2); g = za.g; za.z.forEach(function (s, i) { y += 20 + Math.max(g * .74, i ? 0 : c.measureText(s).actualBoundingBoxAscent); text(c, s, m, y, 'center'); }); }
    y += 40; linie(c, m - 150, y, m + 150, y, 2.4, SCHWARZ); var un = absatz(c, '700', 46, 'alt', fuell(T.unter, w), 1040, 2); y += 20 + un.g * .8; un.z.forEach(function (s) { text(c, s, m, y, 'center'); y += un.g * 1.12; }); y += 4 - un.g * .3; linie(c, x1, y, x2, y, 2.4, SCHWARZ); linie(c, x1, y + 7, x2, y + 7, 1.2, SCHWARZ);
    /* Bild über zwei Spalten, darunter der Bericht, rechts die Stimmen */
    var oben = y + 24, unten = 1306, sp = 340, l = 34, bb = 2 * sp + l, bh = Math.min(380, (unten - oben) * .56); stich2(c, 'pier', x1, oben, bb, bh); rahmen(c, x1, oben, bb, bh, 2.4); schrift(c, 'italic 400', 25, 'alt'); text(c, T.bild, x1 + bb / 2, oben + bh + 30, 'center');
    var ty = oben + bh + 48, art = fuell(T.bericht, w); spalten(c, art, x1, ty, sp, l, unten - ty, 29); linie(c, x1 + sp + l / 2, ty + 6, x1 + sp + l / 2, unten, 1.2, SCHWARZ);
    var rx = x1 + bb + l, rb = x2 - rx; linie(c, rx - l / 2, oben, rx - l / 2, unten, 1.2, SCHWARZ); var st = absatz(c, '400', 58, 'gothic', gross(T.stimmen, L), rb, 2); var ry = oben + st.g * .78; st.z.forEach(function (s) { text(c, s, rx + rb / 2, ry, 'center'); ry += st.g; }); ry += 14 - st.g; linie(c, rx + 60, ry + 6, rx + rb - 60, ry + 6, 1.6, SCHWARZ); ry += 16;
    var leute = w.gaeste.map(function (n, i) { return [n, i]; }).filter(function (p) { return p[1] !== w.nr; }), viele = leute.slice(6).map(function (p) { return p[0]; }), zg = leute.length < 3 ? 36 : 30, plan, sum, dazu = [], anz = null; leute = leute.slice(0, 6);
    do { plan = []; sum = 0; leute.forEach(function (p) { schrift(c, 'italic 400', zg, 'alt'); var q = umbruch(c, T.zitate[p[1] % T.zitate.length], rb); plan.push([p[0], q]); sum += zg * 1.12 + q.length * zg * 1.14 + zg * .5; }); if (viele.length) { schrift(c, '400', zg * .94, 'alt'); dazu = umbruch(c, T.auch + ' ' + viele.join(', '), rb); sum += 24 + dazu.length * zg * 1.1; } if (sum <= unten - ry) break; zg *= .96; } while (zg > 13);
    if (unten - ry - sum > 210) { schrift(c, '400', 28, 'alt'); anz = umbruch(c, T.anzeige[1], rb - 48); sum += 104 + anz.length * 33; }
    var frei = Math.min(26, Math.max(0, (unten - ry - sum) / Math.max(1, plan.length))); ry += frei / 2; plan.forEach(function (p) { ry += zg * .92; passt(c, '700', zg, gross(p[0], L), rb, 'alt'); text(c, gross(p[0], L), rx, ry); schrift(c, 'italic 400', zg, 'alt'); p[1].forEach(function (s) { ry += zg * 1.14; text(c, s, rx, ry); }); ry += zg * .7 + frei; });
    if (dazu.length) { ry += 4; linie(c, rx, ry, rx + rb, ry, 1.2, SCHWARZ); ry += 6; schrift(c, '400', zg * .94, 'alt'); dazu.forEach(function (s) { ry += zg * 1.1; text(c, s, rx, ry); }); }
    if (anz) { var ah = 88 + anz.length * 33, ay = unten - ah; rahmen(c, rx + 2, ay, rb - 4, ah, 3); rahmen(c, rx + 9, ay + 7, rb - 18, ah - 14, 1.2); passt(c, '400', 48, gross(T.anzeige[0], L), rb - 50, 'gothic'); text(c, gross(T.anzeige[0], L), rx + rb / 2, ay + 58, 'center', 2); schrift(c, '400', 28, 'alt'); anz.forEach(function (s, i) { text(c, s, rx + rb / 2, ay + 92 + i * 33, 'center'); }); }
    /* Anzeige unten: alles, was man wissen muss */
    y = 1330; c.fillRect(x1, y, x2 - x1, 6); rahmen(c, x1 + 5, y + 26, x2 - x1 - 10, 250, 6); rahmen(c, x1 + 17, y + 38, x2 - x1 - 34, 226, 1.6); var fakt = [[T.wann, w.tag + ', ' + w.zeitlang], [T.wo, w.ort], [T.wer, w.gastgeber], [T.mit, T.mitwas]], wb = 0; schrift(c, '400', 42, 'gothic'); fakt.forEach(function (f) { wb = Math.max(wb, breit(c, gross(f[0], L), 2)); });
    fakt.forEach(function (f, i) { var fy = y + 88 + i * 50; schrift(c, '400', 42, 'gothic'); text(c, gross(f[0], L), 96, fy, 'left', 2); passt(c, i < 2 ? '700' : '400', 38, f[1], x2 - 96 - wb - 40 - 40, 'alt'); text(c, f[1], 96 + wb + 36, fy); });
    schrift(c, '400', 23, 'alt'); text(c, D.fuss1.replace('{titel}', D.faelle[6]), m, h - 30, 'center');
  }
  function stich2(c, name, x, y, b, h) { var i = B[name]; if (!i) return; var f = Math.max(b / i.width, h / i.height), sb = b / f, sh = h / f; c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(i, (i.width - sb) / 2, (i.height - sh) * .62, sb, sh, x, y, b, h); c.restore(); }
  /* Blocksatz in zwei Spalten */
  function spalten(c, t, x, y, b, l, h, g) {
    var z, gut = null; do { schrift(c, '400', g, 'alt'); z = umbruch(c, t, b); if (Math.ceil(z.length / 2) * g * 1.2 <= h) { var arg = 0; z.slice(0, -1).forEach(function (s) { var n = s.split(' ').length - 1; arg = Math.max(arg, n ? (b - c.measureText(s).width) / n / g : 9); }); if (!gut || arg < gut[0] - .04) gut = [arg, g, z]; if (g < gut[1] * .9 || arg < .3) break; } g *= .985; } while (g > 13); if (gut) { g = gut[1]; z = gut[2]; schrift(c, '400', g, 'alt'); } var je = Math.ceil(z.length / 2), zh = Math.min(g * 1.36, h / je);
    z.forEach(function (s, i) { var sx = x + (i < je ? 0 : b + l), sy = y + (i % je) * zh + g * .92, w = s.split(' '), rest = b - c.measureText(s.replace(/ /g, '')).width; if (w.length < 2 || i === z.length - 1 || rest / (w.length - 1) > g * 1.5) return text(c, s, sx, sy); var lu = rest / (w.length - 1); c.textAlign = 'left'; w.forEach(function (v) { c.fillText(v, sx, sy); sx += c.measureText(v).width + lu; }); });
  }

  /* ==== Die übrigen Teile des Sets, je Fall in derselben Handschrift wie die Einladung ==== */
  var STIL = {
    1: { ton: '#ece4cb', tinte: SCHWARZ, zwei: '#5a2430', name: 'fraktur', kopf: 'fraktur', text: 'alt' }, 2: { ton: '#efe2bf', tinte: SCHWARZ, zwei: '#a3231c', name: 'abril', kopf: 'sancreek', text: 'alt', gross: 1 },
    3: { ton: '#15100d', tinte: '#f3dfae', zwei: '#d2a95f', name: 'lime', kopf: 'lime', text: 'federo', dunkel: 1 }, 4: { ton: '#b6cdd6', tinte: '#241d45', zwei: '#25406b', name: 'hand', kopf: 'alt', text: 'alt' },
    5: { ton: '#f0e3c0', tinte: '#2f4a3c', zwei: '#b8321f', name: 'amarante', kopf: 'amarante', text: 'amarante' }, 6: { ton: '#eae1cb', tinte: SCHWARZ, zwei: SCHWARZ, name: 'gothic', kopf: 'fraktur', text: 'alt', gross: 1 } };
  /* Grund und Rahmen eines Stücks; gibt die Farben zurück. o.hell: auch im dunklen Stil Papier zum Beschreiben */
  function stueck(c, n, x, y, b, h, o) {
    var S = STIL[n], hell = S.dunkel && (o.hell || o.weiss), F = { ton: o.weiss ? '#fff' : hell ? '#f1e6cd' : S.ton, tinte: hell ? '#1d1713' : S.tinte, zwei: hell ? '#80581b' : S.zwei, S: S }, i;
    c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, b, h); c.clip(); if (S.dunkel && !hell) { c.fillStyle = F.ton; c.fillRect(0, 0, b, h); } else papier(c, b, h, F.ton, o, .8); c.fillStyle = c.strokeStyle = F.zwei;
    if (n === 1) { c.fillStyle = F.tinte; rahmen(c, 26, 26, b - 52, h - 52, 3); rahmen(c, 35, 35, b - 70, h - 70, 1.3); }
    if (n === 2) { c.fillStyle = F.tinte; rahmen(c, 24, 24, b - 48, h - 48, 6); rahmen(c, 36, 36, b - 72, h - 72, 1.8); c.save(); c.translate(36, 36); c.scale(.62, .62); ecken(c, 0, 0, (b - 72) / .62, (h - 72) / .62); c.restore(); }
    if (n === 3) [[24, 5], [35, 1.8], [42, 1.2]].forEach(function (r) { var q = r[0], s = 20; c.lineWidth = r[1]; c.beginPath(); c.moveTo(q + s, q); c.lineTo(b - q - s, q); c.lineTo(b - q - s, q + s); c.lineTo(b - q, q + s); c.lineTo(b - q, h - q - s); c.lineTo(b - q - s, h - q - s); c.lineTo(b - q - s, h - q); c.lineTo(q + s, h - q); c.lineTo(q + s, h - q - s); c.lineTo(q, h - q - s); c.lineTo(q, q + s); c.lineTo(q + s, q + s); c.closePath(); c.stroke(); });
    if (n === 4) { c.fillStyle = o.weiss ? '#c9c9c9' : '#eef3f3'; var k = Math.round((b - 36) / 20), m = Math.round((h - 36) / 20); for (i = 0; i <= k; i++) [18, h - 18].forEach(function (v) { c.beginPath(); c.arc(18 + i * (b - 36) / k, v, 4, 0, 7); c.fill(); }); for (i = 1; i < m; i++) [18, b - 18].forEach(function (v) { c.beginPath(); c.arc(v, 18 + i * (h - 36) / m, 4, 0, 7); c.fill(); }); c.fillStyle = F.zwei; rahmen(c, 42, 42, b - 84, h - 84, 3); rahmen(c, 50, 50, b - 100, h - 100, 1.2); }
    if (n === 5) { c.fillStyle = F.tinte; rahmen(c, 26, 26, b - 52, h - 52, 9); [[40, 2.4, 46]].forEach(function (r) { c.strokeStyle = F.tinte; c.lineWidth = r[1]; c.beginPath(); if (c.roundRect) c.roundRect(r[0], r[0], b - 2 * r[0], h - 2 * r[0], r[2]); else c.rect(r[0], r[0], b - 2 * r[0], h - 2 * r[0]); c.stroke(); }); [[52, 52], [b - 52, 52], [52, h - 52], [b - 52, h - 52]].forEach(function (p) { c.fillStyle = F.zwei; c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); }); }
    if (n === 6) { c.fillStyle = F.tinte; [26, h - 32].forEach(function (v) { c.fillRect(30, v, b - 60, 6); }); c.fillRect(30, 37, b - 60, 1.8); c.fillRect(30, h - 38, b - 60, 1.8); }
    c.restore(); return F;
  }
  function name(t, F, l) { return F.S.gross ? gross(t, l) : t; }
  /* Platzkarte zum Falten, 90 x 88 mm: unten der Name für die Runde, oben auf dem Kopf die Mappe für den Gast */
  function platzkarte(c, D, w, o) {
    var n = w.stil, T = D.set, L = D.l, b = 900, h = 440, F = stueck(c, n, 0, h, b, h, o), m = b / 2; c.fillStyle = F.zwei; var kopf = T.karte[n]; schrift(c, n === 4 || n === 5 || n === 3 ? '400' : 'italic 400', 32, F.S.text); text(c, kopf, m, h + 104, 'center', n === 3 ? 3 : 0);
    var t = name(w.gast, F, L), g = passt(c, '400', n === 6 ? 210 : n === 4 ? 200 : 176, t, 760, F.S.name); c.fillStyle = n === 2 ? F.zwei : F.tinte; text(c, t, m, h + 238 + g * .3, 'center'); c.fillStyle = F.zwei; if (n === 3) zier2(c, m, h + 366, 520, F.zwei); else if (n === 6) { schrift(c, 'italic 400', 30, 'alt'); text(c, T.zeile6, m, h + 374, 'center'); } else zier(c, m, h + 356, 420, 8);
    c.save(); c.translate(b, h); c.rotate(Math.PI); stueck(c, n, 0, 0, b, h, o); c.fillStyle = F.zwei; schrift(c, n === 3 || n === 5 ? '400' : 'italic 400', 30, F.S.text); text(c, T.deine, m, 96, 'center'); c.fillStyle = F.tinte; g = passt(c, F.S.text === 'alt' ? '700' : '400', 62, w.rolle[0], 760, F.S.text); text(c, w.rolle[0], m, 164, 'center');
    var tx = w.rolle[1] + (w.teilt ? ' ' + fuell(T.teilt, { name: w.teilt }) : ''), a = absatz(c, '400', 33, F.S.text, tx, 750, 6), hz = a.g * 1.24, y = 164 + 24 + (h - 60 - 188 - a.z.length * hz) / 2 + a.g * .9; a.z.forEach(function (s) { text(c, s, m, y, 'center'); y += hz; }); c.restore();
    linie(c, 0, h, b, h, 1.4, '#9a8f8066', [10, 10]);
  }
  /* Menükarte 120 x 168 mm: Gänge und Akte im Wechsel */
  function menue(c, D, w, o) {
    var n = w.stil, T = D.set, L = D.l, b = 1200, h = 1680, m = 600, F = stueck(c, n, 0, 0, b, h, o), y; c.fillStyle = n === 2 || n === 5 ? F.zwei : F.tinte; var g = passt(c, F.S.kopf === 'alt' ? '700' : '400', 150, T.menue, 900, F.S.kopf, .02); text(c, T.menue, m, 122 + g * .72, 'center', g * .02); y = 122 + g * .72 + g * .25 + 58; c.fillStyle = F.zwei; var ft = absatz(c, n === 3 || n === 5 ? '400' : 'italic 400', 42, F.S.text, w.fall, 940, 1); text(c, ft.z[0], m, y, 'center'); y += 50; (n === 3 ? zier2 : zier)(c, m, y, 620, n === 3 ? F.zwei : 9); y += 14;
    var teile = w.menue, frei = h - 150 - y, hoch = frei / teile.length, gi = Math.min(58, hoch * .32);
    teile.forEach(function (t, i) {
      var my = y + hoch * (i + .5) + 6; if (t.akt) { c.fillStyle = F.zwei; var ab = passt(c, F.S.text === 'alt' ? '700' : '400', gi * .82, t.akt, 640, F.S.text); text(c, t.akt, m, my + ab * .34, 'center', 1); var tw = c.measureText(t.akt).width / 2 + 50; [-1, 1].forEach(function (s) { linie(c, m + s * tw, my, m + s * Math.max(tw + 60, 430), my, 2, F.zwei); }); return; }
      c.fillStyle = F.zwei; schrift(c, F.S.text === 'alt' ? 'italic 400' : '400', gi * .6, F.S.text); text(c, t.gang, m, my - gi * .5, 'center'); c.fillStyle = F.tinte; var a = absatz(c, '400', gi * 1.06, F.S.text === 'alt' && n === 4 ? 'hand' : F.S.text, t.text, 960, 2); a.z.forEach(function (s, k) { text(c, s, m, my + a.g * (.62 + k * 1.02), 'center'); });
    });
    c.fillStyle = F.zwei; passt(c, F.S.text === 'alt' ? 'italic 400' : '400', 34, fuell(T.bei, w), 940, F.S.text); text(c, fuell(T.bei, w), m, h - 92, 'center');
  }
  /* Verdachtszettel 99 x 131 mm: nach Akt I ausfüllen, falten, erst nach dem Urteil öffnen */
  function verdacht(c, D, w, o) {
    var T = D.set, b = 990, h = 1310, m = b / 2, F = stueck(c, w.stil, 0, 0, b, h, Object.assign({}, o, { hell: 1 })), L = D.l; c.fillStyle = w.stil === 2 || w.stil === 5 ? F.zwei : F.tinte; var g = passt(c, F.S.kopf === 'alt' ? '700' : '400', 104, T.verdacht, 800, F.S.kopf); text(c, T.verdacht, m, 176, 'center'); c.fillStyle = F.zwei; passt(c, F.S.text === 'alt' ? 'italic 400' : '400', 36, fuell(T.von, w), 800, F.S.text); text(c, fuell(T.von, w), m, 176 + g * .25 + 44, 'center'); var y = 360;
    T.saetze.forEach(function (s, i) { c.fillStyle = F.tinte; schrift(c, '400', 38, F.S.text); text(c, s, 96, y); var z = i === 1 ? 3 : 1; for (var k = 0; k < z; k++) { y += 86; linie(c, 96, y, b - 96, y, 2, F.tinte, [3, 8]); } y += 80; });
    schrift(c, '400', 36, F.S.text); text(c, T.sicher, 96, y); y += 62; T.stufen.forEach(function (s) { c.strokeStyle = F.tinte; c.lineWidth = 2.6; c.strokeRect(98, y - 28, 32, 32); var q = passt(c, '400', 36, s, b - 260, F.S.text); text(c, s, 152, y); y += 58; });
    c.fillStyle = F.zwei; var a = absatz(c, F.S.text === 'alt' ? 'italic 400' : '400', 31, F.S.text, T.falten, 760, 2); a.z.forEach(function (s, k) { text(c, s, m, h - 92 - (a.z.length - 1 - k) * 36, 'center'); });
  }
  /* Urkunde 168 x 120 mm */
  function urkunde(c, D, w, o) {
    var T = D.set, U = T.urkunden[w.nr], b = 1680, h = 1200, m = b / 2, F = stueck(c, w.stil, 0, 0, b, h, Object.assign({}, o, { hell: 1 })), L = D.l; c.fillStyle = F.zwei; schrift(c, F.S.text === 'alt' ? 'italic 400' : '400', 46, F.S.text); text(c, T.verliehen, m, 168, 'center'); c.save(); c.translate(m, 300); lorbeer(c, 92, F.zwei); c.fillStyle = F.tinte; zeichen(c, w.nr, F.tinte); c.restore();
    c.fillStyle = w.stil === 2 || w.stil === 5 ? F.zwei : F.tinte; var g = passt(c, F.S.kopf === 'alt' ? '700' : '400', 140, U[0], 1380, F.S.kopf); text(c, U[0], m, 480 + g * .55, 'center'); c.fillStyle = F.tinte; var a = absatz(c, '400', 48, F.S.text, U[1], 1240, 2); a.z.forEach(function (s, k) { text(c, s, m, 646 + k * a.g * 1.2, 'center'); });
    linie(c, m - 480, 884, m + 480, 884, 3, F.tinte); c.fillStyle = F.zwei; schrift(c, '400', 34, F.S.text); text(c, T.name, m, 928, 'center'); text(c, w.tag, 130, 1072); passt(c, '400', 34, fuell(T.bei2, w), 760, F.S.text); text(c, fuell(T.bei2, w), b - 130, 1072, 'right');
  }
  /* „Breite:Hexzeilen“, Kanten auf ganze Bildpunkte gelegt, damit jedes Handy den Code liest */
  function qr(c, code, x, y, g, farbe) {
    var t = code.split(':'), n = +t[0], zz = t[1].split(','), m = c.getTransform(), k = m.a || 1, px = function (v) { return Math.round(v * k) / k; }; c.fillStyle = farbe || '#1a120c';
    for (var j = 0; j < n; j++) { var bits = zz[j].split('').map(function (h) { return ('000' + parseInt(h, 16).toString(2)).slice(-4); }).join(''); bits = ('0'.repeat(n) + bits).slice(-n); for (var i = 0; i < n; i++) if (bits[i] === '1') { var a = px(x + i * g / n), b = px(y + j * g / n); c.fillRect(a, b, px(x + (i + 1) * g / n) - a, px(y + (j + 1) * g / n) - b); } }
  }
  /* Ablaufplan für die Person, die einlädt: eine Seite, 186 x 256 mm. w.schritte = [{ zeit, name, text, akt }], w.mappen = [[Gast, Mappe]], w.qr */
  function ablaufplan(c, D, w, o) {
    var P = D.plan, b = 1860, h = 2560, L = D.l, F = stueck(c, w.stil, 0, 0, b, h, Object.assign({}, o, { hell: 1 })), S = F.S, x0 = 120, x1 = b - 120, kunst = w.stil === 2 || w.stil === 5 ? F.zwei : F.tinte, kursiv = S.text === 'alt' ? 'italic 400' : '400', fett = S.text === 'alt' ? '700' : '400', y;
    var titel = fuell(P.h, w); c.fillStyle = kunst; var g = passt(c, S.kopf === 'alt' ? '700' : '400', 128, titel, x1 - x0 - 60, S.kopf); text(c, titel, b / 2, 112 + g * .74, 'center'); y = 112 + g * .74 + g * .25 + 48;
    c.fillStyle = F.zwei; var u = w.fall + ', ' + w.tagsatz + ', ' + w.ort, a = absatz(c, kursiv, 40, S.text, u, x1 - x0 - 40, 2); a.z.forEach(function (s) { text(c, s, b / 2, y, 'center'); y += a.g * 1.2; }); y += 8;
    /* Vorher: vier Kästchen nebeneinander */
    var sp = (x1 - x0) / 4, oben = y; linie(c, x0, y, x1, y, 2.4, F.zwei); var tief = 0, vg = 33; P.vorher.forEach(function (v) { vg = Math.min(vg, absatz(c, '400', 33, S.text, v[1], sp - 90, 3, false).g); }); P.vorher.forEach(function (v, i) {
      var x = x0 + i * sp; c.fillStyle = kunst; schrift(c, fett, 40, S.text); text(c, v[0], x + 62, oben + 62); kasten(c, x + 10, oben + 32, 32, F.tinte); c.fillStyle = F.tinte; var z = absatz(c, '400', vg, S.text, v[1], sp - 90, 3, false); z.z.forEach(function (s, k) { text(c, s, x + 62, oben + 108 + k * z.g * 1.18); }); tief = Math.max(tief, 108 + z.z.length * z.g * 1.18); }); y = oben + tief + 6; linie(c, x0, y, x1, y, 2.4, F.zwei);
    /* Der Abend: links die Uhrzeiten an einer Linie, rechts Mappen und Dinge in Griffweite */
    var links = 1190, start = y + 46, ende = h - 120, n = w.schritte.length, hoch = (ende - start) / n, lx = x0 + 268, zg = Math.min(62, hoch * .42); w.schritte.forEach(function (s) { zg = Math.min(zg, passt(c, '400', 62, s.zeit, 212, S.name === 'hand' || S.name === 'fraktur' ? 'alt' : S.name)); });
    linie(c, lx, start + hoch * .3, lx, start + hoch * (n - 1) + hoch * .3, 2.4, F.zwei);
    w.schritte.forEach(function (s, i) {
      var my = start + hoch * i + hoch * .3; c.fillStyle = kunst; schrift(c, '400', zg, S.name === 'hand' || S.name === 'fraktur' ? 'alt' : S.name); text(c, s.zeit, lx - 44, my + zg * .34, 'right');
      c.fillStyle = s.akt ? kunst : F.ton; c.strokeStyle = s.akt ? kunst : F.zwei; c.lineWidth = 3; c.beginPath(); c.arc(lx, my, s.akt ? 15 : 11, 0, 7); c.fill(); c.stroke();
      c.fillStyle = F.tinte; passt(c, fett, 46, s.name, links - lx - 60, S.text); text(c, s.name, lx + 48, my + 15); var z = absatz(c, '400', Math.min(33, hoch * .235), S.text, s.text, links - lx - 60, 3, false); c.globalAlpha = .86; z.z.forEach(function (t, k) { text(c, t, lx + 48, my + 15 + z.g * 1.28 + k * z.g * 1.17); }); c.globalAlpha = 1; });
    var rx = links + 70, rb = x1 - rx; linie(c, links + 20, y + 40, links + 20, h - 130, 2, F.zwei, [3, 9]); var ry = y + 92, kopf = function (t) { c.fillStyle = kunst; var q = passt(c, S.kopf === 'alt' || S.kopf === 'fraktur' && 0 ? '700' : '400', 62, t, rb, S.kopf); text(c, t, rx, ry); ry += q * .3 + 38; };
    kopf(P.wer_h); var m = w.mappen, mh = Math.min(52, 640 / Math.max(6, m.length)), eng = 1.03, reicht; do { eng -= .03; reicht = m.every(function (p) { schrift(c, fett, Math.min(35, mh * .72) * eng, S.text); var nb = c.measureText(p[0]).width; schrift(c, kursiv, Math.min(33, mh * .7) * eng, S.text); return nb + c.measureText(p[1]).width + 20 <= rb; }); } while (!reicht && eng > .72);
    m.forEach(function (p) { c.fillStyle = F.tinte; passt(c, fett, Math.min(35, mh * .72) * eng, p[0], rb * .58, S.text); var nb = text(c, p[0], rx, ry); passt(c, kursiv, Math.min(33, mh * .7) * eng, p[1], rb - nb - 20, S.text); c.fillStyle = F.zwei; text(c, p[1], x1, ry, 'right'); ry += mh; }); ry += 62;
    kopf(P.griff_h); P.griff.forEach(function (t) { c.fillStyle = F.tinte; var z = absatz(c, '400', 33, S.text, t, rb - 56, 2, false); kasten(c, rx + 2, ry - 27, 30, F.tinte); z.z.forEach(function (s, k) { text(c, s, rx + 54, ry + k * z.g * 1.16); }); ry += z.z.length * z.g * 1.16 + 18; }); ry += 48;
    if (w.qr) { var qg = Math.min(300, h - 150 - ry - 150); if (qg > 150) { kopf(P.qr); c.fillStyle = '#fff'; c.fillRect(rx - 4, ry - 34, qg + 8, qg + 8); qr(c, w.qr, rx + 8, ry - 22, qg - 16); c.fillStyle = F.tinte; var bei = rb - qg - 34, seit = bei > 190, z = absatz(c, '400', 32, S.text, P.qr_p, seit ? bei : rb, seit ? 7 : 3, false); z.z.forEach(function (s, k) { text(c, s, seit ? rx + qg + 32 : rx, (seit ? ry + 2 : ry + qg + 24) + k * z.g * 1.18); }); ry += qg + (seit ? 30 : 30 + z.z.length * z.g * 1.18); } }
    if (h - 130 - ry > 190) { c.fillStyle = F.tinte; schrift(c, fett, 34, S.text); ry += 40; text(c, P.code, rx, ry); ry += 24; for (var q = 0; q < 4; q++) { c.save(); c.strokeStyle = F.tinte; c.lineWidth = 2.6; c.strokeRect(rx + q * 96 + 1, ry, 82, 92); c.restore(); } ry += 92; if (h - 130 - ry > 130) { ry += 78; schrift(c, fett, 34, S.text); var wb = text(c, P.wlan, rx, ry); linie(c, rx + wb + 16, ry + 6, x1, ry + 6, 2, F.tinte, [3, 8]); } }
    c.fillStyle = F.zwei; schrift(c, '400', 28, S.text); text(c, P.seite, x1, h - 74, 'right');
  }
  function kasten(c, x, y, g, f) { c.save(); c.strokeStyle = f; c.lineWidth = 2.6; c.strokeRect(x, y, g, g); c.restore(); }
  function lorbeer(c, r, f) { c.save(); c.fillStyle = f; c.strokeStyle = f; [-1, 1].forEach(function (s) { c.save(); c.scale(s, 1); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, -.95, Math.PI / 2); c.stroke(); for (var i = 0; i < 9; i++) { var a = Math.PI / 2 - .12 - i * .285; [-1, 1].forEach(function (k) { c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(a - Math.PI / 2 + k * .62); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(17, k * 13 + 3, 38 - i, 0); c.quadraticCurveTo(17, k * 13 - 11, 0, 0); c.fill(); c.restore(); }); } c.restore(); }); c.restore(); }
  /* vier kleine Zeichen: Lupe, Blitz der Idee, Frage, Maske */
  function zeichen(c, n, f) {
    c.save(); c.strokeStyle = f; c.fillStyle = f; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 8; c.beginPath();
    if (n === 0) { c.arc(-8, -8, 28, 0, 7); c.stroke(); c.lineWidth = 13; c.beginPath(); c.moveTo(14, 14); c.lineTo(38, 38); c.stroke(); }
    if (n === 1) { c.moveTo(12, -46); c.lineTo(-22, 6); c.lineTo(0, 6); c.lineTo(-12, 46); c.lineTo(26, -10); c.lineTo(4, -10); c.closePath(); c.fill(); }
    if (n === 2) { schrift(c, '700', 108, 'alt'); text(c, '?', 0, 38, 'center'); }
    if (n === 3) { c.moveTo(-50, -16); c.quadraticCurveTo(-24, -30, 0, -14); c.quadraticCurveTo(24, -30, 50, -16); c.quadraticCurveTo(48, 22, 20, 22); c.quadraticCurveTo(6, 20, 0, 6); c.quadraticCurveTo(-6, 20, -20, 22); c.quadraticCurveTo(-48, 22, -50, -16); c.closePath(); c.moveTo(-38, -4); c.quadraticCurveTo(-24, 14, -10, -2); c.quadraticCurveTo(-24, -14, -38, -4); c.closePath(); c.moveTo(38, -4); c.quadraticCurveTo(24, 14, 10, -2); c.quadraticCurveTo(24, -14, 38, -4); c.closePath(); c.fill('evenodd'); }
    c.restore();
  }

  window.TFKarten = { B: B, FAM: FAM, leinwand: leinwand, stile: { 1: { b: 1680, h: 1200, male: telegramm, schriften: ['fraktur', 'type', 'hand', 'alt'], bilder: [] }, 2: { b: 1200, h: 1680, male: zettel, schriften: ['alt', 'sancreek', 'diplomata', 'gothic', 'abril'], bilder: ['stella'] },
    3: { b: 1200, h: 1680, male: tuer, schriften: ['lime', 'federo'], bilder: [] }, 4: { b: 1680, h: 1200, male: rohrpost, schriften: ['alt', 'hand'], bilder: [] }, 5: { b: 1200, h: 1680, male: plakat, schriften: ['amarante'], bilder: ['plakat'] }, 6: { b: 1200, h: 1680, male: extrablatt, schriften: ['fraktur', 'gothic', 'alt'], bilder: ['pier'] } },
    teile: { platz: { b: 900, h: 880, male: platzkarte }, menue: { b: 1200, h: 1680, male: menue }, verdacht: { b: 990, h: 1310, male: verdacht }, urkunde: { b: 1680, h: 1200, male: urkunde }, plan: { b: 1860, h: 2560, male: ablaufplan } }, STIL: STIL,
    hilf: { schrift: schrift, breit: breit, text: text, passt: passt, umbruch: umbruch, schoen: schoen, absatz: absatz, linie: linie, rahmen: rahmen, raute: raute, zier: zier, zufall: zufall, bogen: bogen, gross: gross, fuell: fuell, papier: papier, stich: stich, stempel: stempel } };
})();
