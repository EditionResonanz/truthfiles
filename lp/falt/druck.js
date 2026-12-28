/* Der Ausdruck des Faltbriefs (lp/falt/falt.js lädt diese Datei erst, wenn jemand drucken will):
   Seite 1 = innen, Seite 2 = außen, beidseitig auf ein Blatt; darunter im Verschnitt kleine Karten für die Mitte des Päckchens; Seite 3 = die neun Faltschritte.
   Gezeichnet wird mit blatt.js auf eine Leinwand, der kleine PDF-Schreiber unten packt die Bilder ein. Nichts verlässt das Gerät. Maße in Zehntelmillimetern. */
(function () {
  'use strict';
  var PT = 72 / 254, BOGEN = 1950, OBEN = 120, KARTE = 550, LUFT = 50, PAPIER = { letter: [2159, 2794], a4: [2100, 2970] };
  var SERIF = '"Playfair Display", Georgia, serif', SANS = 'Inter, Arial, sans-serif', TINTE = '#33211a', ROT = '#a02a1c', GRAU = '#6d5b4a', FALZ = '#b8a68f';

  function leinwand(b, h) { var c = document.createElement('canvas'); c.width = Math.round(b); c.height = Math.round(h); return c; }
  function schrift(c, art, g, fam) { c.font = art + ' ' + g + 'px ' + (fam || SERIF); }
  function umbruch(c, text, breite) { var aus = [], z = ''; text.split(' ').forEach(function (w) { var n = z ? z + ' ' + w : w; if (z && c.measureText(n).width > breite) { aus.push(z); z = w; } else z = n; }); if (z) aus.push(z); return aus; }
  /* gleich lange Zeilen statt eines einzelnen Worts am Ende */
  function schoen(c, text, breite) { var a = umbruch(c, text, breite), n = a.length, r = a; for (var f = .96; f > .5 && n > 1; f -= .04) { var b = umbruch(c, text, breite * f); if (b.length > n) break; r = b; } return r; }
  function zeilen(c, z, x, y, hoehe, wo) { c.textAlign = wo || 'left'; c.textBaseline = 'alphabetic'; z.forEach(function (t, i) { c.fillText(t, x, y + i * hoehe); }); return y + z.length * hoehe; }
  function passt(c, art, g, text, breite, fam) { do { schrift(c, art, g, fam); if (c.measureText(text).width <= breite) break; g *= .97; } while (g > 12); return g; }
  function strich(c, x1, y1, x2, y2, farbe, dicke, muster) { c.save(); c.strokeStyle = farbe; c.lineWidth = dicke; c.setLineDash(muster || []); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
  /* „Breite:Hexzeilen“, Kanten auf ganze Bildpunkte gelegt, damit jedes Handy den Code liest */
  function qr(c, code, x, y, g) {
    var t = code.split(':'), n = +t[0], zz = t[1].split(','), m = c.getTransform(), k = m.a, px = function (v) { return Math.round(v * k) / k; }; c.fillStyle = '#1a120c';
    for (var j = 0; j < n; j++) { var bits = zz[j].split('').map(function (h) { return ('000' + parseInt(h, 16).toString(2)).slice(-4); }).join(''); bits = ('0'.repeat(n) + bits).slice(-n); for (var i = 0; i < n; i++) if (bits[i] === '1') { var a = px(x + i * g / n), b = px(y + j * g / n); c.fillRect(a, b, px(x + (i + 1) * g / n) - a, px(y + (j + 1) * g / n) - b); } }
  }

  /* D: Daten der Seite, bilder: { A, B } gemalter Schmuck beider Seiten, ort: Ordner von lp/falt/ */
  function Drucker(D, bilder, ort) {
    var K = D.karte, extra = {};
    function lade(u) { return extra[u] = extra[u] || new Promise(function (f, w) { var i = new Image(); i.onload = function () { f(i); }; i.onerror = w; i.src = ort + u; }); }
    var bereit = Promise.all([['900', 80, SERIF], ['700', 40, SERIF], ['italic 400', 40, SERIF], ['400', 30, SANS], ['600', 30, SANS]].map(function (s) { return document.fonts.load(s[0] + ' ' + s[1] + 'px ' + s[2].split(',')[0]); })).catch(function () {});
    var papier = function (w) { return PAPIER[w.papier] || PAPIER.a4; };

    /* ---- die Karten aus dem Verschnitt, 55 x 55 mm ---- */
    function vorne(c, art, hand) {
      var k = K[art], b = 410, m = KARTE / 2, y;
      if (art === 'antwort') {
        c.fillStyle = TINTE; passt(c, '900', 58, k[1], b); zeilen(c, [k[1]], m, 122, 0, 'center');
        var W = TFBlatt.wortweise, g = 50, breite = 0; for (;;) { W.nimm(c, hand, g / 100); breite = Math.max.apply(0, k[2].map(function (t) { return W.breit(c, '\u2610 ' + t) * 100; })); if (breite <= b || g < 24) break; g *= .96; }
        c.save(); c.scale(100, 100); c.fillStyle = TINTE; k[2].forEach(function (t, i) { W.setze(c, '\u2610 ' + t, (m - breite / 2 + W.breit(c, '\u2610 ' + t) * 50) / 100, (218 + i * 82) / 100); }); c.restore();
        c.fillStyle = GRAU; schrift(c, 'italic 400', 25); y = schoen(c, k[3], b); zeilen(c, y, m, 474 - (y.length - 1) * 31, 31, 'center'); return;
      }
      c.fillStyle = TINTE; schrift(c, '900', 50); var t = schoen(c, k[1], b); while (t.length > 2 || t.some(function (z) { return c.measureText(z).width > b; })) { schrift(c, '900', parseFloat(c.font.match(/([\d.]+)px/)[1]) * .95); t = schoen(c, k[1], b); }
      y = zeilen(c, t, m, 114, 52, 'center'); schrift(c, 'italic 400', 27); y = zeilen(c, schoen(c, k[2], b), m, y - 8, 33, 'center');
      var u = 346, zeig = art === 'krimi' ? k[4] : k[3]; qr(c, D.qr[art], 70, u, 142); c.fillStyle = ROT; c.textAlign = 'left';
      if (art === 'krimi') { passt(c, '700', 29, k[3], 244); c.fillText(k[3], 240, u + 40); }
      c.fillStyle = TINTE; schrift(c, '600', 23, SANS); c.fillText(zeig, 240, u + 108); var w = c.measureText(zeig).width + 10; if (w > 120) strich(c, 240, u + 141, 480, u + 141, GRAU, 2); else strich(c, 240 + w, u + 110, 480, u + 110, GRAU, 2);
    }
    async function karten(c, seite, w, hand) {   // Zeichenfläche steht auf der Seite, Null oben links
      var P = papier(w), n = w.karten.length; if (!n) return; var bild = await lade(seite === 1 ? 'karte_v.webp' : 'karte_r.webp'), x0 = (P[0] - n * KARTE - (n - 1) * LUFT) / 2, y0 = OBEN + BOGEN + (P[1] > 2900 ? 130 : 72);
      w.karten.forEach(function (art, i) {
        var x = x0 + (seite === 1 ? i : n - 1 - i) * (KARTE + LUFT); c.save(); c.translate(x, y0); c.drawImage(bild, 0, 0, KARTE, KARTE); if (seite === 1) { c.save(); c.strokeStyle = '#a79a8b'; c.lineWidth = 1.6; c.setLineDash([12, 12]); c.strokeRect(0, 0, KARTE, KARTE); c.restore(); vorne(c, art, hand); } c.restore();
      });
    }
    /* Unter dem Quadrat: auf Seite 1 die Druckzeile, auf Seite 2 die Adresse, dazu die Karten */
    async function streifen(c, seite, w, hand) {
      var P = papier(w), y = OBEN + BOGEN + 44; c.fillStyle = GRAU; c.textBaseline = 'alphabetic'; c.textAlign = 'center';
      if (seite === 1) { passt(c, '400', 27, D.pdf.oben, 1900, SANS); c.fillText(D.pdf.oben, P[0] / 2, y); } else { schrift(c, '400', 27, SANS); c.fillText(D.pdf.seite, P[0] / 2, y); }
      await karten(c, seite, w, hand);
    }

    /* ---- Seite 3: alle neun Schritte ---- */
    async function schritte(c, w) {
      var P = papier(w), R = 150, L = 60, b = (P[0] - 2 * R - 2 * L) / 3, bild = await Promise.all(D.schritte.map(function (s, i) { return lade(D.l + '/' + D.pdf.bild + (i + 1) + '.webp'); })), y = 235, reihen = [];
      c.fillStyle = TINTE; c.textAlign = 'left'; schrift(c, '900', 92); c.fillText(D.pdf.schritte, R, y); y += 60; var g = 27.5, z = 38, boden = P[1] - 420;
      for (var r = 0; r < 3; r++) { var hoch = 0, zellen = []; for (var i = 0; i < 3; i++) { var s = D.schritte[r * 3 + i]; schrift(c, '900', 38); var h = umbruch(c, (r * 3 + i + 1) + '  ' + s[0], b); schrift(c, '400', g, SANS); var t = umbruch(c, s[1], b); hoch = Math.max(hoch, 24 + h.length * 44 + t.length * z); zellen.push([h, t]); } reihen.push([hoch, zellen]); }
      var platz = (boden - y - reihen.reduce(function (a, r) { return a + r[0]; }, 0)) / 3 - 34, bh = Math.min(b * 560 / 640, platz), bb = bh * 640 / 560;
      reihen.forEach(function (rr, r) { rr[1].forEach(function (z2, i) { var x = R + i * (b + L), yy = y; c.drawImage(bild[r * 3 + i], x + (b - bb) / 2, yy, bb, bh); yy += bh + 48; c.fillStyle = TINTE; schrift(c, '900', 38); yy = zeilen(c, z2[0], x, yy, 44); schrift(c, '400', g, SANS); c.fillStyle = '#40332a'; zeilen(c, z2[1], x, yy + 2, z); }); y += bh + rr[0] + 34; });
      strich(c, R, P[1] - 352, P[0] - R, P[1] - 352, '#cbbda9', 2); qr(c, D.qr.falten, R, P[1] - 316, 190); c.fillStyle = TINTE; schrift(c, '700', 40); c.fillText(D.pdf.nochmal, R + 230, P[1] - 224); c.fillStyle = GRAU; schrift(c, '400', 30, SANS); c.fillText(D.pdf.seite, R + 230, P[1] - 172);
    }

    /* Vorschau einer ganzen Seite auf einer Leinwand */
    async function seite(nr, t, w, dpi, ziel) {
      await bereit; var P = papier(w), k = dpi / 254, c = leinwand(P[0] * k, P[1] * k), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      if (nr < 3) { var q = leinwand(BOGEN * k * 2, BOGEN * k * 2); TFBlatt.male(q.getContext('2d'), nr === 1 ? 'A' : 'B', q.width, nr === 1 ? bilder.A : bilder.B, t, { falz: w.linien && FALZ }); x.imageSmoothingQuality = 'high'; x.drawImage(q, (P[0] - BOGEN) / 2 * k, OBEN * k, BOGEN * k, BOGEN * k); }
      x.setTransform(k, 0, 0, k, 0, 0); if (nr === 1) schnitt(x, P); if (nr < 3) await streifen(x, nr, w, t.hand); else await schritte(x, w);
      if (ziel) { ziel.width = c.width; ziel.height = c.height; ziel.getContext('2d').drawImage(c, 0, 0); } return c;
    }
    function schnitt(x, P) { x.save(); x.strokeStyle = '#8b7a66'; x.lineWidth = 2.4; x.setLineDash([22, 16]); x.strokeRect((P[0] - BOGEN) / 2, OBEN, BOGEN, BOGEN); x.restore(); }

    async function pdf(t, w, dpi) {
      await bereit; dpi = dpi || 300; var P = papier(w), n = Math.round(BOGEN * dpi / 254 / 8) * 8, X = (P[0] - BOGEN) / 2, unten = OBEN + BOGEN + 12, seiten = [];
      for (var nr = 1; nr < 3; nr++) {
        var c = leinwand(n, n); TFBlatt.male(c.getContext('2d'), nr === 1 ? 'A' : 'B', n, nr === 1 ? bilder.A : bilder.B, t, { falz: w.linien && FALZ }); var a = await jpeg(c, .9), k = dpi / 254, s = leinwand((P[0] - 60) * k, (P[1] - unten - 40) * k), x = s.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, s.width, s.height); x.setTransform(k, 0, 0, k, -30 * k, -unten * k); await streifen(x, nr, w, t.hand);
        seiten.push({ bilder: [[a, X, OBEN, BOGEN, BOGEN], [await jpeg(s, .9), 30, unten, P[0] - 60, P[1] - unten - 40]], linie: nr === 1 && [X, OBEN, BOGEN, BOGEN] }); c.width = s.width = 0;
      }
      var d = await seite(3, t, w, 220); seiten.push({ bilder: [[await jpeg(d, .86), 0, 0, P[0], P[1]]] }); return schreibe(seiten, P, D.pdf.titel, D.l);
    }
    return { seite: seite, pdf: pdf };
  }

  function jpeg(c, guete) { return new Promise(function (f, w) { c.toBlob(function (b) { if (!b) return w(new Error('Bild zu groß')); b.arrayBuffer().then(function (a) { f({ d: new Uint8Array(a), b: c.width, h: c.height }); }, w); }, 'image/jpeg', guete); }); }

  /* Kleines PDF: je Seite ein paar JPEG-Bilder und höchstens ein gestricheltes Rechteck */
  function schreibe(seiten, P, titel, sprache) {
    var teile = [], lang = 0, orte = [0], zu = function (x) { if (typeof x === 'string') { var a = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) a[i] = x.charCodeAt(i) & 255; x = a; } teile.push(x); lang += x.length; }, nr = 1, f = function (v) { return (Math.round(v * PT * 1000) / 1000).toString(); };
    var objekt = function (n, kopf, strom) { orte[n] = lang; zu(n + ' 0 obj\n' + kopf); if (strom) { zu('\nstream\n'); zu(strom); zu('\nendstream'); } zu('\nendobj\n'); }, hex = function (t) { var s = 'FEFF'; for (var i = 0; i < t.length; i++) s += ('000' + t.charCodeAt(i).toString(16)).slice(-4); return '<' + s.toUpperCase() + '>'; };
    zu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); var KAT = 1, BAUM = 2, INFO = 3, kinder = []; nr = 4;
    seiten.forEach(function (s) {
      var namen = s.bilder.map(function (b, i) { var n = nr++; objekt(n, '<</Type/XObject/Subtype/Image/Width ' + b[0].b + '/Height ' + b[0].h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + b[0].d.length + '>>', b[0].d); return '/B' + i + ' ' + n + ' 0 R'; });
      var t = s.bilder.map(function (b, i) { return 'q ' + f(b[3]) + ' 0 0 ' + f(b[4]) + ' ' + f(b[1]) + ' ' + f(P[1] - b[2] - b[4]) + ' cm /B' + i + ' Do Q\n'; }).join(''); if (s.linie) t += 'q .55 .48 .4 RG .7 w [6 4.5] 0 d ' + f(s.linie[0]) + ' ' + f(P[1] - s.linie[1] - s.linie[3]) + ' ' + f(s.linie[2]) + ' ' + f(s.linie[3]) + ' re S Q\n';
      var i = nr++; objekt(i, '<</Length ' + t.length + '>>', t); var k = nr++; objekt(k, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + f(P[0]) + ' ' + f(P[1]) + ']/Resources<</XObject<<' + namen.join('') + '>>>>/Contents ' + i + ' 0 R>>'); kinder.push(k + ' 0 R');
    });
    objekt(KAT, '<</Type/Catalog/Pages 2 0 R/Lang(' + sprache + ')/ViewerPreferences<</PrintScaling/None/Duplex/DuplexFlipLongEdge>>>>'); objekt(BAUM, '<</Type/Pages/Count ' + kinder.length + '/Kids[' + kinder.join(' ') + ']>>'); objekt(INFO, '<</Title ' + hex(titel) + '/Producer(truthfiles.app)>>');
    var x = lang; zu('xref\n0 ' + nr + '\n0000000000 65535 f \n'); for (var i = 1; i < nr; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n'); zu('trailer\n<</Size ' + nr + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF\n'); return new Blob(teile, { type: 'application/pdf' });
  }
  window.TFDruck = { Drucker: Drucker };
})();
