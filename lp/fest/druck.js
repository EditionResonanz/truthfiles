/* Das Druckset als PDF (lp/fest/fest.js lädt diese Datei erst, wenn jemand drucken will).
   Jedes Stück aus karten.js wird einzeln gezeichnet und als Bild eingepackt, dazu Schnittlinien und eine Zeile Text je Blatt. Nichts verlässt das Gerät. Maße in Zehntelmillimetern. */
(function () {
  'use strict';
  var PT = 72 / 254, PAPIER = { letter: [2159, 2794], a4: [2100, 2970] }, DPI = 250;

  function jpeg(c, guete) { return new Promise(function (f, w) { c.toBlob(function (b) { if (!b) return w(new Error('Bild zu groß')); b.arrayBuffer().then(function (a) { f({ d: new Uint8Array(a), b: c.width, h: c.height }); }, w); }, 'image/jpeg', guete); }); }
  function pause() { return new Promise(function (f) { setTimeout(f, 0); }); }

  /* boegen: aus TFZeit.boegen; karte(art, i): Angaben zum Stück; was(art): Text am Rand des Blatts; schritt(i, n): Fortschritt */
  async function pdf(boegen, papier, karte, was, o, titel, sprache, schritt) {
    var K = TFKarten, P0 = PAPIER[papier] || PAPIER.a4, seiten = [];
    for (var i = 0; i < boegen.length; i++) {
      var B = boegen[i], P = B.quer ? [P0[1], P0[0]] : P0, b = B.masse[0], h = B.masse[1], x0 = (P[0] - B.raster[0] * b) / 2, y0 = (P[1] - B.raster[1] * h) / 2, s = { P: P, bilder: [], linien: [], text: null };
      if (schritt) schritt(i + 1, boegen.length); await pause();
      for (var j = B.von; j < B.bis; j++) {
        var n = j - B.von, x = x0 + (n % B.raster[0]) * b, y = y0 + Math.floor(n / B.raster[0]) * h, w = karte(B.art, j), teil = B.art === 'einladung' ? K.stile[w.stil] : K.teile[B.art], k = DPI / 254, c = K.leinwand(b * k, h * k), t = c.getContext('2d'); t.fillStyle = '#fff'; t.fillRect(0, 0, c.width, c.height); t.imageSmoothingQuality = 'high'; t.scale(k, k);
        teil.male(t, w.D, w, o); s.bilder.push([await jpeg(c, .84), x, y, b, h]); s.linien.push([x, y, b, h]); c.width = c.height = 0;   // Speicher gleich wieder frei, wichtig auf dem Handy
      }
      if (B.art === 'plan') s.linien = []; s.text = [x0, Math.max(46, y0 - 26), was(B.art, i + 1)]; seiten.push(s);
    }
    return schreibe(seiten, titel, sprache);
  }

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
      /* Schnittlinien laufen über die Ecken hinaus bis in den Rand, damit man das Lineal anlegen kann */
      if (s.linien.length) { t += 'q .62 .56 .48 RG .5 w\n'; var xs = {}, ys = {}; s.linien.forEach(function (l) { xs[l[0]] = xs[l[0] + l[2]] = 1; ys[l[1]] = ys[l[1] + l[3]] = 1; }); xs = Object.keys(xs).map(Number); ys = Object.keys(ys).map(Number); var x1 = Math.min.apply(0, xs), x2 = Math.max.apply(0, xs), y1 = Math.min.apply(0, ys), y2 = Math.max.apply(0, ys); xs.forEach(function (x) { t += f(x) + ' ' + f(P[1] - y1 + 40) + ' m ' + f(x) + ' ' + f(P[1] - y2 - 40) + ' l S\n'; }); ys.forEach(function (y) { t += f(x1 - 40) + ' ' + f(P[1] - y) + ' m ' + f(x2 + 40) + ' ' + f(P[1] - y) + ' l S\n'; }); t += 'Q\n'; }
      if (s.text) t += 'BT .42 .36 .30 rg /F 7.4 Tf ' + f(s.text[0] + 12) + ' ' + f(P[1] - s.text[1]) + ' Td (' + win(s.text[2]) + ') Tj ET\n';
      var i = nr++; objekt(i, '<</Length ' + t.length + '>>', t); var k = nr++; objekt(k, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + f(P[0]) + ' ' + f(P[1]) + ']/Resources<</Font<</F 4 0 R>>/XObject<<' + namen.join('') + '>>>>/Contents ' + i + ' 0 R>>'); kinder.push(k + ' 0 R');
    });
    objekt(1, '<</Type/Catalog/Pages 2 0 R/Lang(' + sprache + ')/ViewerPreferences<</PrintScaling/None>>>>'); objekt(2, '<</Type/Pages/Count ' + kinder.length + '/Kids[' + kinder.join(' ') + ']>>'); objekt(3, '<</Title ' + hex(titel) + '/Producer(truthfiles.app)>>');
    var x = lang; zu('xref\n0 ' + nr + '\n0000000000 65535 f \n'); for (var i = 1; i < nr; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n'); zu('trailer\n<</Size ' + nr + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF\n'); return new Blob(teile, { type: 'application/pdf' });
  }
  window.TFFestDruck = { pdf: pdf, schreibe: schreibe };
})();
