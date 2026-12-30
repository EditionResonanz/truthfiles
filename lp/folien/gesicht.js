/* Sucht im gewählten Foto nach Gesichtern, damit der Ausschnitt gleich stimmt. Läuft nur im Browser, es wird nichts gespeichert oder verschickt.
   Verfahren und Daten: pico, (c) 2013 Nenad Markus, MIT-Lizenz (lizenz/pico-MIT.txt). gesicht.bin ist dieselbe Datei, nur kleiner gepackt. */
(function (w) {
  'use strict';
  var daten = null;
  function laden(ort) {
    return daten || (daten = fetch(ort + 'gesicht.bin').then(function (a) { if (!a.ok) throw new Error(a.status); return a.arrayBuffer(); }).then(function (p) {
      var n = new DataView(p).getUint32(0, true); return { n: n, s: new Float32Array(p.slice(4, 4 + 4 * n)), c: new Int8Array(p, 4 + 4 * n, 252 * n), b: new Int8Array(p, 4 + 256 * n, 64 * n) };
    }).catch(function (e) { daten = null; throw e; }));
  }
  /* Wie sehr sieht das Quadrat um (r, c) nach einem Gesicht aus? 0 heißt gar nicht */
  function pruefe(K, px, B, r, c, g) {
    var o = 0, w0 = 0, t, j, i, q; r *= 256; c *= 256;
    for (t = 0; t < K.n; t++, w0 += 252) {
      for (i = 1, j = 0; j < 6; j++) { q = w0 + 4 * (i - 1); i = 2 * i + (px[((r + K.c[q] * g) >> 8) * B + ((c + K.c[q + 1] * g) >> 8)] <= px[((r + K.c[q + 2] * g) >> 8) * B + ((c + K.c[q + 3] * g) >> 8)] ? 1 : 0); }
      o += K.b[64 * t + i - 64] / 127; if (o <= K.s[t]) return 0;
    }
    return o - K.s[K.n - 1];
  }
  function ueber(a, b) { var r = Math.max(0, Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2)), c = Math.max(0, Math.min(a[1] + a[2] / 2, b[1] + b[2] / 2) - Math.max(a[1] - a[2] / 2, b[1] - b[2] / 2)); return r * c / (a[2] * a[2] + b[2] * b[2] - r * c); }
  /* Gibt die Gesichter als [{x, y, g, wert}] zurück, x und y Mitte, g Kantenlänge, alles als Anteil der Bildbreite */
  function finde(ort, quelle, bw, bh) {
    return laden(ort).then(function (K) {
      var f = Math.min(1, 360 / Math.max(bw, bh)), B = Math.max(24, Math.round(bw * f)), H = Math.max(24, Math.round(bh * f)), c = document.createElement('canvas'), k, d, px = new Uint8Array(B * H), i, r, s, g, st, a, q, T = [], G = [], n;
      c.width = B; c.height = H; k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(quelle, 0, 0, B, H); d = k.getImageData(0, 0, B, H).data;
      for (i = 0; i < px.length; i++) px[i] = (d[4 * i] * 2 + d[4 * i + 1] * 7 + d[4 * i + 2]) / 10;
      for (g = Math.max(24, Math.min(B, H) * .09); g <= Math.min(B, H); g *= 1.1) { st = Math.max(1, g * .1 | 0); a = (g / 2 + 1) | 0; for (r = a; r <= H - a; r += st) for (s = a; s <= B - a; s += st) if ((q = pruefe(K, px, B, r, s, g)) > 0) T.push([r, s, g, q]); }
      T.sort(function (x, y) { return y[3] - x[3]; });
      while (T.length) { var e = T[0], m = [0, 0, 0, 0]; n = 0; T = T.filter(function (t) { if (t !== e && ueber(e, t) <= .2) return true; m[0] += t[0]; m[1] += t[1]; m[2] += t[2]; m[3] += t[3]; n++; return false; }); G.push({ x: m[1] / n / B, y: m[0] / n / B, g: m[2] / n / B, wert: m[3] }); }
      return G.filter(function (e) { return e.wert > 18; }).sort(function (x, y) { return y.wert - x.wert; });
    });
  }
  w.TFGesicht = { finde: finde };
})(window);
