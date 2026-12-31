/* Die Druckerei: setzt, stempelt und altert ein Fahndungsplakat.
   Alles läuft auf dem eigenen Gerät, kein Bild und kein Wort verlässt die Seite.
   Maße: Ein Plakat ist immer 1000 Einheiten breit, die Höhe folgt aus dem Papierformat. */
(function (w) {
  'use strict';

  /* ---------- Zufall mit Saat: gleiche Saat, gleiches Blatt ---------- */
  function wuerfel(n) {
    var a = n >>> 0;
    return function () {
      a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function streu(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---------- Rauschen: nahtlose Kacheln, 512 x 512 ---------- */
  var KN = 512, KM = 511;
  var lager = {};
  /* fx, fy: Gitterfelder je Kachel, okt: Stufen */
  function kachel(fx, fy, okt, s) {
    var name = [fx, fy, okt, s].join();
    if (lager[name]) return lager[name];
    var aus = new Float32Array(KN * KN), z = wuerfel(s * 7919 + 13), amp = 1, sum = 0;
    for (var o = 0; o < okt; o++) {
      var gx = Math.max(1, Math.min(KN, Math.round(fx * Math.pow(2, o)))), gy = Math.max(1, Math.min(KN, Math.round(fy * Math.pow(2, o))));
      var g = new Float32Array(gx * gy), i;
      for (i = 0; i < g.length; i++) g[i] = z();
      var xi = new Int32Array(KN), xj = new Int32Array(KN), xt = new Float32Array(KN);
      for (i = 0; i < KN; i++) { var u = i * gx / KN, k = Math.floor(u), t = u - k; xi[i] = k % gx; xj[i] = (k + 1) % gx; xt[i] = t * t * (3 - 2 * t); }
      for (var y = 0; y < KN; y++) {
        var v = y * gy / KN, l = Math.floor(v), q = v - l; q = q * q * (3 - 2 * q);
        var a = (l % gy) * gx, b = ((l + 1) % gy) * gx, p = y * KN;
        for (var x = 0; x < KN; x++) {
          var i0 = xi[x], i1 = xj[x], r = xt[x];
          var oben = g[a + i0] + (g[a + i1] - g[a + i0]) * r, unten = g[b + i0] + (g[b + i1] - g[b + i0]) * r;
          aus[p + x] += amp * (oben + (unten - oben) * q);
        }
      }
      sum += amp; amp *= 0.55;
    }
    var mi = 9, ma = -9;
    for (i = 0; i < aus.length; i++) { aus[i] /= sum; if (aus[i] < mi) mi = aus[i]; if (aus[i] > ma) ma = aus[i]; }
    for (i = 0; i < aus.length; i++) aus[i] = (aus[i] - mi) / (ma - mi);
    return lager[name] = aus;
  }
  /* Körnung in Einheiten des Plakats, unabhängig von der Auflösung */
  function koernung(einheiten, s, okt, saat, dehn) {
    var f = KN / (einheiten * s);
    return kachel(Math.max(2, f / (dehn || 1)), Math.max(2, f), okt, saat);
  }

  /* Läuft auf der Seite und im Hintergrund (Worker): dort gibt es kein document, aber OffscreenCanvas */
  function leinwand(b, h) { b = Math.max(1, Math.round(b)); h = Math.max(1, Math.round(h)); if (typeof document === 'undefined') return new OffscreenCanvas(b, h); var c = document.createElement('canvas'); c.width = b; c.height = h; return c; }
  function stift(c, lesen) { return c.getContext('2d', lesen ? { willReadFrequently: true } : undefined); }

  /* ---------- Weichzeichner: dreimal Kasten ---------- */
  function kasten(q, z, b, h, r) {
    var f = 1 / (2 * r + 1), x, y, s, i;
    for (y = 0; y < h; y++) {
      i = y * b; s = q[i] * (r + 1); for (x = 1; x <= r; x++) s += q[i + Math.min(x, b - 1)];
      for (x = 0; x < b; x++) { z[i + x] = s * f; s += q[i + Math.min(b - 1, x + r + 1)] - q[i + Math.max(0, x - r)]; }
    }
  }
  function kastenH(q, z, b, h, r) {
    var f = 1 / (2 * r + 1), sp = new Float32Array(b), x, y, a, c, i;
    for (x = 0; x < b; x++) { sp[x] = q[x] * (r + 1); }
    for (y = 1; y <= r; y++) { a = Math.min(y, h - 1) * b; for (x = 0; x < b; x++) sp[x] += q[a + x]; }
    for (y = 0; y < h; y++) {
      i = y * b; a = Math.min(h - 1, y + r + 1) * b; c = Math.max(0, y - r) * b;
      for (x = 0; x < b; x++) { z[i + x] = sp[x] * f; sp[x] += q[a + x] - q[c + x]; }
    }
  }
  function weich(q, b, h, r) {
    r = Math.max(1, Math.round(r));
    var a = new Float32Array(q.length), c = new Float32Array(q.length);
    kasten(q, a, b, h, r); kastenH(a, c, b, h, r); kasten(c, a, b, h, r); kastenH(a, c, b, h, r);
    return c;
  }

  /* ---------- Foto: Tonwerte wie auf einer alten Platte ---------- */
  /* quelle: Leinwand oder Bild; s: Ausschnitt {x, y, b, h} in Bildpunkten der Quelle */
  function tonwerte(quelle, s, b, h, o) {
    o = o || {};
    var c = leinwand(b, h), k = stift(c, true);
    k.fillStyle = '#d9d9d9'; k.fillRect(0, 0, b, h);
    k.imageSmoothingQuality = 'high';
    k.drawImage(quelle, s.x, s.y, s.b, s.h, 0, 0, b, h);
    var d = k.getImageData(0, 0, b, h).data, n = b * h, g = new Float32Array(n), i, x, y;
    /* Kollodiumplatten sahen vor allem blaues Licht, Filme um 1910 blaues und grünes */
    var W = o.platte === 'nass' ? [.18, .37, .45] : o.platte === 'film' ? [.26, .58, .16] : [.3, .58, .12];
    for (i = 0; i < n; i++) g[i] = (d[i * 4] * W[0] + d[i * 4 + 1] * W[1] + d[i * 4 + 2] * W[2]) / 255;
    strecken(g, .012, .012);
    g = oertlich(g, b, h, o.ortlich === undefined ? 2.6 : o.ortlich, .62);
    strecken(g, .01, .015);
    if (o.hell) for (i = 0; i < n; i++) g[i] = Math.pow(g[i], Math.pow(2, -o.hell));
    return { g: g, b: b, h: h, nr: ++tonzahl };
  }
  var tonzahl = 0;
  function strecken(g, u, o) {
    var H = new Uint32Array(256), n = g.length, i, z, a, e;
    for (i = 0; i < n; i++) H[Math.max(0, Math.min(255, g[i] * 255 | 0))]++;
    for (z = 0, a = 0; a < 255 && (z += H[a]) < n * u; a++);
    for (z = 0, e = 255; e > 0 && (z += H[e]) < n * o; e--);
    if (e - a < 12) return;
    var m = a / 255, f = 255 / (e - a);
    for (i = 0; i < n; i++) g[i] = Math.max(0, Math.min(1, (g[i] - m) * f));
  }
  /* Örtlicher Tonwertausgleich, damit Augen und Mund auch bei flauem Licht stehen */
  function oertlich(g, b, h, grenze, staerke) {
    var nx = 6, ny = Math.max(3, Math.round(6 * h / b)), kb = b / nx, kh = h / ny, T = [], i, x, y, kx, ky;
    for (ky = 0; ky < ny; ky++) for (kx = 0; kx < nx; kx++) {
      var H = new Float32Array(64), z = 0;
      for (y = Math.floor(ky * kh); y < Math.floor((ky + 1) * kh); y++) for (x = Math.floor(kx * kb); x < Math.floor((kx + 1) * kb); x++) { H[Math.min(63, g[y * b + x] * 64 | 0)]++; z++; }
      var lim = grenze * z / 64, rest = 0;
      for (i = 0; i < 64; i++) if (H[i] > lim) { rest += H[i] - lim; H[i] = lim; }
      var L = new Float32Array(65), s = 0; for (i = 0; i < 64; i++) { s += H[i] + rest / 64; L[i + 1] = s / z; }
      T.push(L);
    }
    var aus = new Float32Array(g.length);
    for (y = 0; y < h; y++) {
      var fy = Math.max(0, Math.min(ny - 1.0001, (y + .5) / kh - .5)), y0 = Math.floor(fy), y1 = Math.min(ny - 1, y0 + 1), ty = fy - y0;
      for (x = 0; x < b; x++) {
        var fx = Math.max(0, Math.min(nx - 1.0001, (x + .5) / kb - .5)), x0 = Math.floor(fx), x1 = Math.min(nx - 1, x0 + 1), tx = fx - x0;
        var v = g[y * b + x] * 64, j = Math.min(63, v | 0), r = v - j;
        var A = T[y0 * nx + x0], B = T[y0 * nx + x1], C = T[y1 * nx + x0], E = T[y1 * nx + x1];
        var o = (A[j] + (A[j + 1] - A[j]) * r) * (1 - tx) + (B[j] + (B[j + 1] - B[j]) * r) * tx;
        var u = (C[j] + (C[j + 1] - C[j]) * r) * (1 - tx) + (E[j] + (E[j + 1] - E[j]) * r) * tx;
        aus[y * b + x] = g[y * b + x] * (1 - staerke) + (o + (u - o) * ty) * staerke;
      }
    }
    return aus;
  }

  /* ---------- Holzstich: Striche folgen der Form ---------- */
  /* Liefert die Vorarbeit in kleiner Auflösung: Dunkelheit, Umrisse, Strichrichtung, Wölbung */
  function stichplan(ton, o) {
    o = o || {};
    var b = ton.b, h = ton.h, n = b * h, i, x, y;
    var g = ton.g, fein = weich(g, b, h, Math.max(1, b / 420));
    /* Umrisse: Unterschied zweier Weichzeichner */
    var e1 = weich(g, b, h, Math.max(1, b / 300)), e2 = weich(g, b, h, Math.max(2, b / 150)), kante = new Float32Array(n);
    for (i = 0; i < n; i++) { var u = e1[i] - e2[i] * .985; kante[i] = u < -.012 ? Math.min(1, (-.012 - u) * 17) : 0; }
    /* Strichrichtung aus dem geglätteten Strukturtensor */
    var xx = new Float32Array(n), yy = new Float32Array(n), xy = new Float32Array(n);
    for (y = 1; y < h - 1; y++) for (x = 1; x < b - 1; x++) {
      i = y * b + x;
      var gx = fein[i + 1] - fein[i - 1], gy = fein[i + b] - fein[i - b];
      xx[i] = gx * gx; yy[i] = gy * gy; xy[i] = gx * gy;
    }
    var rt = Math.max(2, b / 95);
    xx = weich(xx, b, h, rt); yy = weich(yy, b, h, rt); xy = weich(xy, b, h, rt);
    var tx = new Float32Array(n), ty = new Float32Array(n), ko = new Float32Array(n);
    var woelb = weich(g, b, h, b / 26);
    for (i = 0; i < n; i++) {
      var dd = Math.sqrt((xx[i] - yy[i]) * (xx[i] - yy[i]) + 4 * xy[i] * xy[i]), w0 = .5 * Math.atan2(2 * xy[i], xx[i] - yy[i]);
      tx[i] = -Math.sin(w0); ty[i] = Math.cos(w0);
      ko[i] = dd / (xx[i] + yy[i] + 1e-5);
    }
    var kraft = new Float32Array(n);
    for (i = 0; i < n; i++) kraft[i] = xx[i] + yy[i];
    var mk = 0; for (i = 0; i < n; i += 7) mk += kraft[i]; mk /= n / 7;
    for (i = 0; i < n; i++) ko[i] = Math.max(0, Math.min(1, (ko[i] - .34) * 2.1)) * Math.min(1, kraft[i] / (mk * .55 + 1e-6));
    ko = weich(ko, b, h, rt);
    return { b: b, h: h, g: fein, k: kante, tx: tx, ty: ty, ko: ko, w: woelb };
  }

  function probe(f, b, h, x, y) {
    x = x < 0 ? 0 : x > b - 1.001 ? b - 1.001 : x; y = y < 0 ? 0 : y > h - 1.001 ? h - 1.001 : y;
    var i = x | 0, j = y | 0, u = x - i, v = y - j, p = j * b + i;
    return (f[p] * (1 - u) + f[p + 1] * u) * (1 - v) + (f[p + b] * (1 - u) + f[p + b + 1] * u) * v;
  }

  /* Zeichnet den Stich. B, H: Größe des ganzen Bildfelds in Bildpunkten der Ausgabe, s = Bildpunkte je Einheit,
     f = Fenster {x, y, b, h}, falls nur ein Teil gebraucht wird (großes Plakat auf mehreren Blättern).
     maske(u, v) blendet zum Rand aus. Rückgabe: Farbdeckung 0 bis 1 im Fenster */
  function stich(plan, B, H, s, o, f) {
    o = o || {}; f = f || { x: 0, y: 0, b: B, h: H };
    var aus = new Float32Array(f.b * f.h), teilung = (o.teilung || 3.5) * s, mx = plan.b / B, my = plan.h / H, pb = plan.b, ph = plan.h;
    var N1 = koernung(1.4, s, 2, 5), x, y, i, wi = o.winkel === undefined ? -.12 : o.winkel;
    var cw = Math.cos(wi), sw = Math.sin(wi), c2 = Math.cos(wi + 1.02), s2 = Math.sin(wi + 1.02);
    var bieg = (o.biegung === undefined ? 8 : o.biegung) * teilung, L = Math.max(4, Math.round(9 * s)), stufe = Math.max(1, Math.round(s * .9));
    /* Haarstrich: Mittel des Rauschens entlang der Form */
    function strich(x, y, p) {
      var sum = N1[(y & KM) * KN + (x & KM)], cnt = 1;
      for (var r = -1; r <= 1; r += 2) {
        var ax = x, ay = y, lx = plan.tx[p] * r, ly = plan.ty[p] * r;
        for (var q = 0; q < L; q += stufe) {
          ax += lx * stufe; ay += ly * stufe;
          if (ax < 0 || ay < 0 || ax >= B || ay >= H) break;
          var pp = Math.min(ph - 1, ay * my | 0) * pb + Math.min(pb - 1, ax * mx | 0), nx = plan.tx[pp], ny = plan.ty[pp];
          if (nx * lx + ny * ly < 0) { nx = -nx; ny = -ny; }
          lx = nx; ly = ny;
          sum += N1[((ay | 0) & KM) * KN + ((ax | 0) & KM)]; cnt++;
        }
      }
      return sum / cnt;
    }
    /* Rangliste aus Stichproben über das ganze Feld, damit alle Teilstücke denselben Ton treffen */
    var name = [B, H, s, L].join('x'), rang = plan.rang && plan.rang.name === name ? plan.rang.werte : null;
    if (!rang) {
      var Z = new Uint32Array(1024), zahl = 0, zu = wuerfel(77), su = 0;
      for (i = 0; i < 9000; i++) { x = zu() * B | 0; y = zu() * H | 0; Z[Math.min(1023, strich(x, y, Math.min(ph - 1, y * my | 0) * pb + Math.min(pb - 1, x * mx | 0)) * 1024 | 0)]++; zahl++; }
      rang = new Float32Array(1025); for (i = 0; i < 1024; i++) { su += Z[i]; rang[i + 1] = su / zahl; }
      plan.rang = { name: name, werte: rang };
    }
    var weichheit = Math.max(.16, 1.15 / teilung);
    for (var j = 0; j < f.h; j++) for (var k = 0; k < f.b; k++) {
      x = k + f.x; y = j + f.y; i = j * f.b + k;
      if (x < 0 || y < 0 || x >= B || y >= H) continue;
      var m = o.maske ? o.maske(x / B, y / H) : 1;
      if (m <= 0) continue;
      var fx = x * mx, fy = y * my, p = Math.min(ph - 1, fy | 0) * pb + Math.min(pb - 1, fx | 0);
      var d = Math.pow(1 - probe(plan.g, pb, ph, fx, fy), 1.12) * 1.08 * m;
      var wo = probe(plan.w, pb, ph, fx, fy), ko = probe(plan.ko, pb, ph, fx, fy);
      var u = (y * cw + x * sw + bieg * (wo - .5)) / teilung, t = Math.abs(u - Math.floor(u) - .5) * 2;
      if (ko > .08) { var v = strich(x, y, p) * 1024, q = Math.min(1023, v | 0), r = rang[q] + (rang[q + 1] - rang[q]) * (v - q), a = Math.min(1, (ko - .08) * 1.9); t = t * (1 - a) + r * a; }
      var ink = (d * 1.02 - .055 - t) / weichheit + .5;
      if (d > .5) { var u2 = (y * c2 + x * s2 + bieg * (wo - .5)) / teilung, t2 = Math.abs(u2 - Math.floor(u2) - .5) * 2, k2 = ((d - .5) * 1.5 - t2) / weichheit + .5; if (k2 > ink) ink = k2; }
      var ka = probe(plan.k, pb, ph, fx, fy) * m; if (ka > .2) { ka = (ka - .2) * 1.6; if (ka > ink) ink = ka; }
      aus[i] = ink < 0 ? 0 : ink > 1 ? 1 : ink;
    }
    return aus;
  }

  /* ---------- Rasterpunkte wie in Zeitungen um 1910 ---------- */
  function raster(ton, B, H, s, o, f) {
    o = o || {}; f = f || { x: 0, y: 0, b: B, h: H };
    var aus = new Float32Array(f.b * f.h), z = (o.zelle || 4.4) * s, c = Math.SQRT1_2 / z, mx = ton.b / B, my = ton.h / H;
    var we = Math.max(.12, .9 / z), g = weich(ton.g, ton.b, ton.h, Math.max(1, ton.b / 420));
    for (var j = 0; j < f.h; j++) for (var k = 0; k < f.b; k++) {
      var x = k + f.x, y = j + f.y; if (x < 0 || y < 0 || x >= B || y >= H) continue;
      var m = o.maske ? o.maske(x / B, y / H) : 1; if (m <= 0) continue;
      var d = (.04 + (1 - probe(g, ton.b, ton.h, x * mx, y * my)) * .98) * m;
      var u = (x + y) * c, v = (x - y) * c;
      /* Punktform: von rund zu verkettet, wie beim Glasraster */
      var q = .5 + .25 * (Math.cos(6.28318 * u) + Math.cos(6.28318 * v));
      var ink = (d - (1 - q)) / we + .5;
      aus[j * f.b + k] = ink < 0 ? 0 : ink > 1 ? 1 : ink;
    }
    return aus;
  }

  /* ---------- Presse: aus sauberen Buchstaben wird Farbe auf Papier ---------- */
  /* k: Zeichenfläche mit schwarzem Satz auf durchsichtigem Grund. art: 'holz' (große Lettern) oder 'blei' (kleine Schrift) */
  function pressen(k, B, H, s, art, o, ox, oy) {
    var d = k.getImageData(0, 0, B, H).data, n = B * H, a = new Float32Array(n), i, x, y;
    for (i = 0; i < n; i++) a[i] = d[i * 4 + 3] / 255;
    var holz = art === 'holz', ab = o.abnutzung;
    var F = koernung(1.9, s, 2, 21), M = koernung(11, s, 3, 22), G = koernung(150, s, 2, 23), W = koernung(2.6, s, 2, 24, 26);
    /* Feine Haarlinien bleiben beim Weichzeichnen erhalten */
    var c = holz ? weich(a, B, H, Math.max(1, Math.round(.5 * s))) : a, aus = new Float32Array(n);
    if (holz) for (i = 0; i < n; i++) if (a[i] * .86 > c[i]) c[i] = a[i] * .86;
    var we = holz ? Math.max(.12, .34 / Math.max(1, s * .9)) : 1;
    for (y = 0; y < H; y++) {
      var r1 = ((y + oy) & KM) * KN, r2 = (((y + oy) >> 1) & KM) * KN;
      for (x = 0; x < B; x++) {
        i = y * B + x; var v = c[i]; if (v < .02) continue;
        var q = (x + ox) & KM, q2 = ((x + ox) >> 1) & KM, f = F[r1 + q], m = M[r1 + q2], g = G[r2 + q2];
        if (holz) {
          var t = (v + (f - .5) * .30 + (m - .5) * .16 - .5) / we + .5; t = t < 0 ? 0 : t > 1 ? 1 : t;
          /* Holzmaserung und Stellen ohne Farbe */
          var h = W[r1 + q], leer = f * .42 + m * .40 + h * .18 + (g - .5) * .30;
          var schw = .80 - ab * .20; if (leer > schw) t *= Math.max(0, 1 - (leer - schw) * 9);
          t *= .90 + .10 * g - (h > .72 ? (h - .72) * (.25 + ab * .7) : 0);
          aus[i] = t;
        } else {
          var l = v * (1 + (m - .5) * .28); var o2 = f * .5 + m * .5 + (g - .5) * .2; if (o2 > .84 - ab * .1) l *= Math.max(.25, 1 - (o2 - .84 + ab * .1) * 5);
          aus[i] = l > 1 ? 1 : l;
        }
      }
    }
    return aus;
  }

  /* ---------- Papier: Farbe, Flecken, Falten, Rand ---------- */
  var PAPIER = {
    extra: { ton: [231, 221, 196], rand: [160, 124, 74], falten: 'kreuz', flecken: .45, faser: 1.2 },
    blatt: { ton: [235, 227, 207], rand: [150, 118, 74], falten: 'haelfte', flecken: .4, faser: 1 },
    bild: { ton: [236, 222, 188], rand: [156, 112, 60], falten: 'haelfte', flecken: .6, faser: 1 },
    nacht: { ton: [29, 37, 60], rand: [13, 15, 27], falten: 'kreuz', flecken: .2, faser: 1.5 }
  };
  function papierkarte(art, W, H, alter, saat) {
    /* Wolken, Stockflecken, Wasserrand und Bräunung, klein gerechnet und weich vergrößert */
    var q = PAPIER[art] || PAPIER.extra, b = 200, h = Math.round(200 * H / W), c = leinwand(b, h), k = stift(c), bild = k.createImageData(b, h), d = bild.data, z = wuerfel(saat), i, x, y;
    var N = kachel(5, 5, 4, saat % 97 + 3), N2 = kachel(26, 26, 2, saat % 89 + 5), fl = [];
    var zahl = Math.round((5 + 16 * alter) * q.flecken);
    for (i = 0; i < zahl; i++) fl.push({ x: z() * b, y: z() * h, r: 1.2 + z() * z() * 7 * (0.5 + alter), t: .05 + z() * .16 * (.4 + alter), ring: z() < .22 });
    if (alter > .45) fl.push({ x: b * (.12 + .76 * z()), y: h * (.55 + .4 * z()), r: 17 + 6 * z(), t: .13, ring: true });
    for (y = 0; y < h; y++) for (x = 0; x < b; x++) {
      var n = N[(y * 2 & KM) * KN + (x * 2 & KM)], m = N2[(y * 2 & KM) * KN + (x * 2 & KM)];
      var e = Math.min(x, y, b - 1 - x, h - 1 - y) / b, r = Math.exp(-(e + (n - .5) * .05) / (.035 + .06 * alter)) * (.25 + .75 * alter);
      var f = (n - .5) * (.10 + .16 * alter) + r * .8, dk = 0;
      for (i = 0; i < fl.length; i++) {
        var p = fl[i], dx = x - p.x, dy = y - p.y, w2 = Math.sqrt(dx * dx + dy * dy) / p.r + (m - .5) * .35;
        if (w2 < 1.25) dk += p.t * (p.ring ? Math.exp(-(w2 - .92) * (w2 - .92) * 60) + (w2 < .92 ? .25 : 0) : Math.max(0, 1 - w2 * w2 * .8));
      }
      f = Math.max(0, Math.min(1, f + dk * .9));
      i = (y * b + x) * 4;
      for (var j = 0; j < 3; j++) d[i + j] = (q.ton[j] + (n - .5) * 10) * (1 - f) + q.rand[j] * f;
      d[i + 3] = 255;
    }
    k.putImageData(bild, 0, 0);
    return c;
  }
  function faltlinien(art, H) {
    var F = (PAPIER[art] || PAPIER.extra).falten;
    if (F === 'drittel') return { v: [], h: [H / 3, H * 2 / 3] };
    if (F === 'haelfte') return { v: [], h: [H / 2] };
    return { v: [500], h: [H / 2] };
  }

  /* Faltkanten, Fasern und Büttenrand als Faktoren je Bildpunkt */
  function blattmasse(satz, o, B, H, ox, oy) {
    var s = o.s, n = B * H, alter = o.alter, f = new Float32Array(n), ab = new Float32Array(n), rand = new Uint8Array(n), hell = new Float32Array(n), x, y, i;
    var F = koernung(1.3, s, 2, 31), Fa = koernung(2.2, s, 2, 32, 7), R = koernung(34, s, 4, 33), Kn = koernung(3.2, s, 3, 34), P = PAPIER[satz.stil] || PAPIER.extra, L = faltlinien(satz.stil, satz.h);
    var fv = new Float32Array(B), fk = new Float32Array(B), tief = .35 + .75 * alter;
    function knick(u) { return u > -9 && u < 9 ? (u < 0 ? -.075 : .07) * Math.exp(-u * u / 14) - .10 * Math.exp(-u * u / .5) : 0; }
    for (x = 0; x < B; x++) L.v.forEach(function (l) { var u = (x + ox) / s - l; fv[x] += knick(u); fk[x] = Math.max(fk[x], Math.exp(-u * u / 2.2)); });
    for (y = 0; y < H; y++) {
      var uy = (y + oy) / s, hv = 0, hk = 0, r1 = ((y + oy) & KM) * KN, r2 = (((y + oy) >> 1) & KM) * KN;
      for (var l = 0; l < L.h.length; l++) { var u = uy - L.h[l]; hv += knick(u); hk = Math.max(hk, Math.exp(-u * u / 2.2)); }
      for (x = 0; x < B; x++) {
        i = y * B + x; var q = (x + ox) & KM, kk = Math.max(hk, fk[x]) * alter;
        ab[i] = kk > .05 ? 1 - Math.min(1, kk * Math.max(0, Kn[r1 + q] - .30) * 2.6) : 1;
        f[i] = 1 + ((F[r1 + q] - .5) * .085 + (Fa[r1 + q] - .5) * .06) * P.faser + (hv + fv[x]) * tief;
        rand[i] = 255;
        var ux = (x + ox) / s, e = Math.min(ux, 1000 - ux, uy, satz.h - uy);
        if (e < 26) {
          var g = (e - 3.5 - (R[r2 + (((x + ox) >> 1) & KM)] * 11 + F[r1 + q] * 2.2) * (.35 + .8 * alter)) * s;
          if (g < 0) rand[i] = g > -1 ? 255 * (1 + g) : 0; else if (g < 2.6 * s) hell[i] = .28 * (1 - g / (2.6 * s));
        }
      }
    }
    return { f: f, ab: ab, rand: rand, hell: hell };
  }

  /* ---------- Alles zusammen ----------
     satz: Ergebnis von TFSatz.setze (Maße in Einheiten)
     o: {s: Bildpunkte je Einheit, papier: 'alt' | 'weiss', alter: 0 bis 1, saat, fenster: {x, y, b, h} in Bildpunkten, lager: Zwischenspeicher für die Vorschau} */
  function drucke(satz, o) {
    var s = o.s, T = o.fenster || { x: 0, y: 0, b: Math.round(1000 * s), h: Math.round(satz.h * s) }, B = T.b, H = T.h, ox = T.x, oy = T.y, n = B * H, i, lager = o.lager || {};
    var weiss = o.papier === 'weiss', alter = o.alter === undefined ? .5 : o.alter, ab = weiss ? .12 + alter * .4 : .2 + alter * .8, saat = o.saat || 7;
    o = { s: s, alter: alter };
    var c1 = leinwand(B, H), k1 = stift(c1, true), c2 = leinwand(B, H), k2 = stift(c2, true), c3 = null, k3 = null;
    /* Aufgeklebtes und Handschrift liegen auf dem Papier, gedruckt wird darüber */
    function auf() { if (!c3) { c3 = leinwand(B, H); k3 = stift(c3, true); } k3.setTransform(s, 0, 0, s, -ox, -oy); return k3; }
    k1.setTransform(s, 0, 0, s, -ox, -oy); k2.setTransform(s, 0, 0, s, -ox, -oy);
    satz.befehle.forEach(function (b) { if (b.e === 'holz' || b.e === 'blei') b.z(b.e === 'holz' ? k1 : k2, s); else if (b.e === 'auf') b.z(auf(), s); });
    var farbe = pressen(k1, B, H, s, 'holz', { abnutzung: ab }, ox, oy), klein = pressen(k2, B, H, s, 'blei', { abnutzung: ab }, ox, oy);
    for (i = 0; i < n; i++) if (klein[i] > farbe[i]) farbe[i] = klein[i];
    c1.width = c2.width = 0;

    /* Bilder: Stich und Raster sind Druckfarbe, ein Abzug wird aufgeklebt */
    var deck = satz.deck && !weiss;
    satz.bilder.forEach(function (b0, nr) {
      if (!b0.ton || (b0.nurdeck && !deck)) return; var b = b0;
      /* Helle Farbe auf dunklem Papier: Gedruckt wird das Licht, nicht der Schatten */
      if (deck && b.art !== 'abzug') { if (!b.ton.um) { var um = new Float32Array(b.ton.g.length); for (var u = 0; u < um.length; u++) um[u] = 1 - b.ton.g[u]; b.ton.um = { g: um, b: b.ton.b, h: b.ton.h, nr: b.ton.nr + .5 }; } b = Object.assign({}, b0, { ton: b.ton.um }); }
      var bx = Math.round(b.x * s), by = Math.round(b.y * s), BB = Math.round(b.b * s), BH = Math.round(b.h * s);
      if (b.art === 'abzug') { var r0 = 60 * s; if (by - oy < H + r0 && by + BH - oy > -r0) { auf(); k3.setTransform(1, 0, 0, 1, 0, 0); abzug(k3, b, BB, BH, s, bx - ox, by - oy); } return; }
      var f = { x: Math.max(0, ox - bx), y: Math.max(0, oy - by) }; f.b = Math.min(BB, ox + B - bx) - f.x; f.h = Math.min(BH, oy + H - by) - f.y;
      if (f.b <= 0 || f.h <= 0) return;
      var schl = [b.art, b.ton.nr, BB, BH, f.x, f.y, f.b, f.h, b.teilung, b.zelle].join(), alt = lager['b' + nr], q;
      if (alt && alt.name === schl) q = alt.q;
      else { q = b.art === 'raster' ? raster(b.ton, BB, BH, s, b, f) : stich(b.ton.plan || (b.ton.plan = stichplan(b.ton)), BB, BH, s, b, f); lager['b' + nr] = { name: schl, q: q }; }
      var M = koernung(11, s, 3, 22), G = koernung(150, s, 2, 23), zx = bx + f.x, zy = by + f.y;
      var frei = (b.frei || []).map(function (r) { return [r.x * s - ox, r.y * s - oy, (r.x + r.b) * s - ox, (r.y + r.h) * s - oy]; });
      for (var j = 0; j < f.h; j++) {
        var Y = zy + j, y = Y - oy, r1 = (Y & KM) * KN, r2 = ((Y >> 1) & KM) * KN;
        for (var k = 0; k < f.b; k++) {
          var v = q[j * f.b + k]; if (!v) continue;
          var X = zx + k, x = X - ox, aus = false;
          for (var r = 0; r < frei.length; r++) { var F = frei[r]; if (x >= F[0] && x < F[2] && y >= F[1] && y < F[3]) aus = true; }
          if (aus) continue;
          var m = (X >> 1) & KM;
          v *= .95 - Math.max(0, M[r1 + m] * .7 + G[r2 + m] * .3 - (.80 - ab * .16)) * 2.2;
          i = y * B + x; if (v > farbe[i]) farbe[i] = v;
        }
      }
    });
    satz.befehle.forEach(function (b) { if (b.e === 'tinte') b.z(auf(), s); });
    /* Zweite Druckfarbe: eigener Lauf durch die Presse, einen Hauch versetzt */
    var farbe2 = null, I2 = satz.deck && weiss ? [30, 21, 15] : satz.farbe2;
    if (I2 && satz.befehle.some(function (b) { return b.e === 'rot'; })) { var c4 = leinwand(B, H), k4 = stift(c4, true); k4.setTransform(s, 0, 0, s, -ox + 1.1 * s, -oy - .7 * s); satz.befehle.forEach(function (b) { if (b.e === 'rot') b.z(k4, s); }); farbe2 = pressen(k4, B, H, s, 'holz', { abnutzung: ab }, ox, oy); c4.width = 0; }

    /* Papier und Farbe zusammenbringen */
    var aus = leinwand(B, H), ka = stift(aus, true), I = !satz.deck || deck ? satz.farbe || [30, 21, 15] : [30, 21, 15], fr = 1 - I[0] / 255, fg = 1 - I[1] / 255, fb = 1 - I[2] / 255, g = null;
    if (weiss) { ka.fillStyle = '#fff'; ka.fillRect(0, 0, B, H); }
    else {
      var pn = [satz.stil, satz.h, alter, saat, B, H, ox, oy, s].join();
      if (!lager.papier || lager.papier.name !== pn) { lager.papier = { name: pn, masse: blattmasse(satz, o, B, H, ox, oy), karte: papierkarte(satz.stil, 1000, satz.h, alter, saat) }; }
      g = lager.papier.masse; ka.imageSmoothingQuality = 'high'; ka.drawImage(lager.papier.karte, -ox, -oy, 1000 * s, satz.h * s);
    }
    if (c3) ka.drawImage(c3, 0, 0);
    var st = satz.stempel ? stempel(satz, B, H, s, ox, oy, ab) : null;
    var bild = ka.getImageData(0, 0, B, H), d = bild.data;
    for (i = 0; i < n; i++) {
      var j4 = i * 4, a = farbe[i], f = 1;
      if (g) { a *= g.ab[i]; f = g.f[i]; }
      var R = d[j4] * f * (1 - a * fr), Gn = d[j4 + 1] * f * (1 - a * fg), Bl = d[j4 + 2] * f * (1 - a * fb);
      if (deck) { R = d[j4] * f; Gn = d[j4 + 1] * f; Bl = d[j4 + 2] * f; a *= .94; var fl = .9 + f * .1; R += (I[0] * fl - R) * a; Gn += (I[1] * fl - Gn) * a; Bl += (I[2] * fl - Bl) * a; if (farbe2 && farbe2[i]) { var a3 = farbe2[i] * (g ? g.ab[i] : 1) * .95; R += (I2[0] * fl - R) * a3; Gn += (I2[1] * fl - Gn) * a3; Bl += (I2[2] * fl - Bl) * a3; } }
      else if (farbe2 && farbe2[i]) { var a2 = farbe2[i] * (g ? g.ab[i] : 1) * .93; R *= 1 - a2 * (1 - I2[0] / 255); Gn *= 1 - a2 * (1 - I2[1] / 255); Bl *= 1 - a2 * (1 - I2[2] / 255); }
      if (st && st[i]) { var z = st[i] * .9; R *= 1 - z * .30; Gn *= 1 - z * .92; Bl *= 1 - z * .90; }
      if (g) { var h = g.hell[i]; if (h) { R += (236 - R) * h; Gn += (236 - Gn) * h; Bl += (236 - Bl) * h; } d[j4 + 3] = g.rand[i]; }
      d[j4] = R; d[j4 + 1] = Gn; d[j4 + 2] = Bl;
    }
    ka.putImageData(bild, 0, 0);
    return aus;
  }

  /* Gummistempel in Rot, ungleichmäßig aufgedrückt */
  function stempel(satz, B, H, s, ox, oy, ab) {
    var c = leinwand(B, H), k = stift(c, true); k.setTransform(s, 0, 0, s, -ox, -oy); satz.stempel(k, s);
    var d = k.getImageData(0, 0, B, H).data, n = B * H, aus = new Float32Array(n), F = koernung(2.4, s, 2, 61), G = koernung(60, s, 3, 62);
    for (var i = 0; i < n; i++) { var v = d[i * 4 + 3] / 255; if (!v) continue; var x = i % B + ox, y = (i / B | 0) + oy, f = F[(y & KM) * KN + (x & KM)], g = G[((y >> 1) & KM) * KN + ((x >> 1) & KM)]; aus[i] = Math.max(0, Math.min(1, v * (1.25 - Math.max(0, f * .55 + g * .75 - .62) * 3.4))); }
    return aus;
  }

  /* Eingeklebtes Foto: Albuminabzug (braun) oder Silberabzug (schwarzweiß) */
  function abzug(k, b, B, H, s, zx, zy) {
    var name = [B, H, b.toenung].join(), c = b.ton.abzug && b.ton.abzug.name === name ? b.ton.abzug.c : null;
    if (!c) {
      c = leinwand(B, H); var kk = stift(c), bild = kk.createImageData(B, H), d = bild.data, t = b.ton, mx = t.b / B, my = t.h / H, x, y, i;
      var F = koernung(1.2, s, 2, 41), G = koernung(120, s, 3, 42), g = weich(t.g, t.b, t.h, 1);
      for (y = 0; y < H; y++) for (x = 0; x < B; x++) {
        i = (y * B + x) * 4;
        var u = x / B, v = y / H, ra = Math.min(u, 1 - u, v * H / B, (1 - v) * H / B), bl = Math.max(0, 1 - ra / .16), l = probe(g, t.b, t.h, x * mx, y * my);
        l = l * l * (3 - 2 * l) * .45 + l * .55; l = .10 + .82 * l + (F[(y & KM) * KN + (x & KM)] - .5) * .05 + (G[(y & KM) * KN + (x & KM)] - .5) * .08; l += (.86 - l) * bl * bl * .45;
        if (b.toenung !== 'silber') { d[i] = 58 + 184 * l; d[i + 1] = 34 + 186 * l; d[i + 2] = 20 + 164 * l; } else { d[i] = 26 + 214 * l; d[i + 1] = 23 + 210 * l; d[i + 2] = 20 + 196 * l; }
        d[i + 3] = 255;
      }
      kk.putImageData(bild, 0, 0); b.ton.abzug = { name: name, c: c };
    }
    k.save(); k.translate(zx + B / 2, zy + H / 2); k.rotate(b.dreh || 0);
    k.shadowColor = 'rgba(40,22,8,.55)'; k.shadowBlur = 7 * s; k.shadowOffsetX = 2 * s; k.shadowOffsetY = 3 * s;
    k.fillStyle = b.toenung !== 'silber' ? '#d9c39a' : '#e9e2d2'; var r = (b.passe === undefined ? 9 : b.passe) * s;
    k.fillRect(-B / 2 - r, -H / 2 - r, B + 2 * r, H + 2 * r);
    k.shadowColor = 'transparent'; k.drawImage(c, -B / 2, -H / 2); k.restore();
  }

  w.TFDruck = { wuerfel: wuerfel, streu: streu, kachel: kachel, koernung: koernung, leinwand: leinwand, stift: stift, weich: weich, tonwerte: tonwerte, stichplan: stichplan, stich: stich, raster: raster, pressen: pressen, papierkarte: papierkarte, drucke: drucke, PAPIER: PAPIER, KN: KN, KM: KM };
})(typeof window === 'undefined' ? self : window);
/* Der Setzer: baut aus den Angaben ein Plakat zusammen.
   Jede große Zeile bekommt die Schrift, die den Satzspiegel am besten füllt. So arbeiteten auch die Drucker,
   die für jede Breite einen eigenen Kasten Holzlettern hatten.
   Maße in Einheiten, das Blatt ist 1000 breit. Die acht Plakatstile stehen in stile.js. */
(function (w) {
  'use strict';
  var T = w.TFDruck, mess = T.leinwand(8, 8).getContext('2d'), KAP = {}, LANG = {}, RAUM = {};
  var FAM = {
    ultra: 'FP Ultra', sancreek: 'FP Sancreek', smokum: 'FP Smokum', arbutus: 'FP Arbutus', abril: 'FP Abril', besley9: 'FP Besley Neun',
    besley7: 'FP Besley Sieben', goblin: 'FP Goblin', gravitas: 'FP Gravitas', stint: 'FP Stint', sechs: 'FP Sechs', league: 'FP League',
    anton: 'FP Anton', bodoni: 'FP Bodoni', diplomata: 'FP Diplomata', standard4: 'FP Standard Vier', standard7: 'FP Standard Sieben',
    fell: 'FP Fell', fraktur: 'FP Fraktur', elite: 'FP Elite', caslon7: 'FP Caslon Sieben', caslon4: 'FP Caslon Vier', garamond: 'FP Garamond',
    hand: 'La Belle Aurore', anglo: 'ZG Anglo', kursiv: 'ZG Kursiv', cook: 'ZG Cook', rozha: 'ZG Rozha', play: 'ZG Play'
  };
  function font(f, g) { return g + 'px "' + FAM[f] + '", serif'; }
  function laden(namen, text) {
    var F = typeof document === 'undefined' ? w.fonts : document.fonts; if (!F || !F.load) return Promise.resolve();
    return Promise.all(namen.map(function (f) { return F.load('40px "' + FAM[f] + '"', text || 'Aa0').catch(function () {}); })).then(function () { KAP = {}; LANG = {}; RAUM = {}; });
  }
  /* Versalhöhe, Laufweite und Überstand in Geviert */
  function kap(f) { if (KAP[f]) return KAP[f]; mess.font = font(f, 200); return KAP[f] = mess.measureText('H').actualBoundingBoxAscent / 200 || .7; }
  function lang(t, f) { var k = f + '|' + t; if (LANG[k] !== undefined) return LANG[k]; mess.font = font(f, 200); return LANG[k] = mess.measureText(t).width / 200; }
  function raum(t, f) { var k = f + '|' + t; if (RAUM[k]) return RAUM[k]; mess.font = font(f, 200); var m = mess.measureText(t), o = m.actualBoundingBoxAscent / 200 - kap(f), u = m.actualBoundingBoxDescent / 200, g = kap(f) * .09; return RAUM[k] = { o: o > g ? o : 0, u: u > g ? u : 0 }; }

  /* ---------- Zeichnen ---------- */
  /* Einzelne Lettern, leicht unruhig wie echte Holzbuchstaben */
  function lettern(k, t, f, g, x, y, o) {
    o = o || {};
    var z = T.wuerfel(T.streu(t + f)), z2 = Array.from(t), dehn = o.dehn || 1, sp = o.sperr || 0, vor = '', wa = o.wackel === undefined ? 1 : o.wackel;
    k.textAlign = 'left'; k.textBaseline = 'alphabetic';
    for (var i = 0; i < z2.length; i++) {
      var c = z2[i], px = (lang(vor + c, f) - lang(c, f)) * g * dehn + sp * i; vor += c;
      if (c === ' ') continue;
      k.save();
      k.translate(x + px, y + (z() - .5) * g * .010 * wa); k.rotate((z() - .5) * .010 * wa); k.scale(dehn, 1);
      k.font = font(o.schwer && o.schwer[i] ? o.schwerf : f, g); k.fillText(c, 0, 0);
      k.restore();
    }
  }
  function stern(k, x, y, r) { k.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; k[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); k.fill(); }
  function raute(k, x, y, b, h) { k.beginPath(); k.moveTo(x - b, y); k.lineTo(x, y - h); k.lineTo(x + b, y); k.lineTo(x, y + h); k.closePath(); k.fill(); }
  function feld(S, id, x, y, b, h) { if (id) S.felder.push({ id: id, x: x, y: y, b: b, h: h }); }
  function schwarz(S, ebene, fkt) { S.befehle.push({ e: ebene, z: function (k, s) { k.fillStyle = k.strokeStyle = '#000'; fkt(k, s); } }); }

  /* ---------- Leere Vorlage: statt der Angaben stehen Linien zum Ausfüllen ---------- */
  var LEER = null, SCHREIB = { name: 1, alias: 1, tat: 2, gross: 1, haar: 1, schwach: 1, merk: 1, zuletzt: 1, lohn: 1, wer: 1, ort: 1, drahte: 1 };
  function schreibbar(id) { return LEER && id && SCHREIB[id]; }
  /* ids nebeneinander, je Feld ein kleines Stichwort und eine Linie */
  function schreibzeile(ids, B, hoch, zeilen) {
    var l = 24, b = (B - l * (ids.length - 1)) / ids.length; zeilen = zeilen || 1;
    return { h: hoch * zeilen, g: hoch, breite: B, zeilen: zeilen, z: function (S, x, y) {
      schwarz(S, 'blei', function (k) {
        ids.forEach(function (id, i) {
          var X = x + i * (b + l), t = LEERTEXT[id] || '', g = Math.min(19, hoch * .42), w2 = lang(t, 'standard7') * g; k.font = font('standard7', g);
          for (var n = 0; n < zeilen; n++) { var Y = y + hoch * (n + 1) - 3, ab = n || !t ? 0 : w2 + 9; if (!n && t) k.fillText(t, X, Y); k.fillRect(X + ab, Y, b - ab, 1.5); }
        });
      });
    } };
  }
  var LEERTEXT = {};
  /* Große Zeile mit freiem Platz davor: ______ REWARD */
  function leerzeile(wort, f, ziel, B) {
    var l = lang(wort, f), g = Math.min(ziel / kap(f), B * .62 / l), h = g * kap(f), frei = B - l * g - 22;
    return { h: h, z: function (S, x, y) {
      schwarz(S, 'holz', function (k) { lettern(k, wort, f, g, x + B - l * g, y + h, {}); });
      schwarz(S, 'blei', function (k) { k.fillRect(x, y + h - 2.4, frei, 2.4); });
    } };
  }
  function schreibfelder(ids, B, hoch) {
    if (ids.length === 1) return schreibzeile(ids, B, hoch, SCHREIB[ids[0]]);
    var R = []; for (var i = 0; i < ids.length; i += 2) R.push(schreibzeile(ids.slice(i, i + 2), B, hoch, 1));
    return { h: hoch * R.length, g: hoch, zeilen: R.length, breite: B, z: function (S, x, y) { R.forEach(function (r, i) { r.z(S, x, y + i * hoch); }); } };
  }

  /* ---------- Bausteine: jeder kennt seine Höhe h und zeichnet sich mit z(S, x, y) ab der Oberkante ---------- */
  /* Eine Zeile über die ganze Breite. kand: mögliche Schriften, ziel: gewünschte Versalhöhe */
  function Z(t, kand, ziel, o) {
    o = o || {}; if (schreibbar(o.feld)) return schreibzeile([o.feld], o.B, Math.max(46, ziel * .9), 1);
    t = (t || '').replace(/[ \n\t]+/g, ' ').trim(); if (!t) return null;
    var n = Array.from(t).length, B = o.B, neben = o.neben ? ziel * o.neben : 0, best = null, platz = B - 2 * neben, max = o.max || ziel * 1.2, min = o.min || ziel * .5;
    kand.forEach(function (f, i) {
      var l = lang(t, f), g = platz / l, h = g * kap(f), sp = 0, dehn = 1, st;
      if (h > max) { g = max / kap(f); h = max; var rest = platz - l * g; sp = n > 1 ? Math.min(rest / (n - 1), g * (o.sperr === undefined ? .14 : o.sperr)) : 0; st = Math.abs(Math.log(max / ziel)) + (platz - l * g - sp * (n - 1)) / platz * .9 + sp / g * 1.2; }
      else if (h < min) { dehn = Math.max(.74, h / min); g = platz / (l * dehn); h = g * kap(f); st = Math.abs(Math.log(h / ziel)) + (1 - dehn) * 1.5; }
      else st = Math.abs(Math.log(h / ziel));
      st += i * (o.treu || .035);
      if (!best || st < best.st) best = { f: f, g: g, h: h, sp: sp, dehn: dehn, st: st, l: l * g * dehn + sp * (n - 1) };
    });
    var r = raum(t, best.f), ob = r.o * best.g, un = r.u * best.g;
    return { h: ob + best.h + un, f: best.f, g: best.g, z: function (S, x, y) {
      var bx = o.a === 'links' ? x : x + (B - best.l) / 2, by = y + ob + best.h;
      schwarz(S, o.ebene || (best.h > 34 ? 'holz' : 'blei'), function (k) {
        lettern(k, t, best.f, best.g, bx, by, { dehn: best.dehn, sperr: best.sp });
        if (o.neben) { var q = best.h * .36, m = by - best.h / 2, d = neben * .5; if (bx - x > q) { (o.zier === 'raute' ? raute : stern)(k, x + d, m, q, q); (o.zier === 'raute' ? raute : stern)(k, x + B - d, m, q, q); } }
      });
      feld(S, o.feld, x, y - 6, B, ob + best.h + un + 12);
    } };
  }

  /* Absatz mit gemischten Schriften. teile: [[text, schrift, feld], …], o.a: 'mitte' | 'block' | 'links' | 'pyramide' */
  function P(teile, g, o) {
    o = o || {};
    if (LEER) { var ids = []; teile.forEach(function (t) { if (t && schreibbar(t[2]) && ids.indexOf(t[2]) < 0) ids.push(t[2]); }); if (ids.length) return o.ebene === 'tinte' ? { h: g * .8, g: g, z: function () {} } : schreibfelder(ids, o.B, Math.max(38, g * 1.35)); }
    var B = o.B, W = [], v = 0, max = o.zeilen || 99, a = o.a || 'mitte', zl, i, lauf = 0;
    teile.forEach(function (t) {
      if (!t || !t[0]) return;
      String(t[0]).replace(/[ \n\t]+/g, ' ').trim().split(' ').forEach(function (q) { if (q) { W.push({ t: q, f: t[1], feld: t[2], p: lauf }); lauf += q.length + 1; } });
    });
    if (!W.length) return null;
    var luecke = function (q) { return lang(' ', q.f) * (o.luecke || 1); };
    function brich(breite) {
      var z = [], c = [], l = 0;
      W.forEach(function (q) {
        var b = lang(q.t, q.f) * g, le = c.length ? luecke(c[c.length - 1]) * g : 0, br = typeof breite === 'function' ? breite(z.length) : breite;
        if (c.length && l + le + b > br) { z.push({ w: c, l: l }); c = []; l = 0; le = 0; }
        c.push({ t: q.t, f: q.f, feld: q.feld, p: q.p, x: l + le, b: b }); l += le + b;
      });
      if (c.length) z.push({ w: c, l: l });
      return z;
    }
    zl = brich(B);
    while ((zl.length > max || zl.some(function (z) { return z.l > B * 1.002; })) && v++ < 90) { g *= .975; zl = brich(B); }
    /* Mittig gesetzte Zeilen werden etwa gleich lang; linksbündige nur, wenn sonst ein kurzer Rest übrig bliebe */
    if (a !== 'block' && zl.length > 1 && (a !== 'links' || zl[zl.length - 1].l < B * .24)) {
      var ruhe = function (stufe) {
        var u = B * .4, ob = B, m, form = function (m) { return stufe ? function (n) { return m * (1 - n * stufe); } : m; };
        for (i = 0; i < 10; i++) { m = (u + ob) / 2; var pr = brich(form(m)); if (pr.length <= zl.length && !pr.some(function (z) { return z.l > B; })) ob = m; else u = m; }
        return brich(form(ob));
      }, neu = ruhe(a === 'pyramide' ? .13 : 0);
      /* Passt die Pyramide nicht in dieselbe Zeilenzahl, bliebe unten ein einzelnes Wort stehen: dann gleich lange Zeilen */
      zl = neu.length > zl.length ? ruhe(0) : neu;
    }
    /* Ein einzelnes Wort am Ende holt eine Spur kleinere Schrift zurück in die Zeile darüber */
    if (a === 'block' && zl.length > 1 && zl[zl.length - 1].l < B * .2) for (i = 1; i < 5; i++) { var g0 = g, z0; g = g0 * (1 - i * .012); z0 = brich(B); if (z0.length < zl.length) { zl = z0; break; } g = g0; }
    /* Hilft das nicht, gibt die vorletzte Zeile Wörter ab */
    if (a === 'block' && zl.length > 1) for (var le = zl[zl.length - 1], vl = zl[zl.length - 2]; le.l < B * .16 && vl.w.length > 4;) { le.w.unshift(vl.w.pop()); [vl, le].forEach(function (z) { var l = 0; z.w.forEach(function (q, j) { if (j) l += luecke(z.w[j - 1]) * g; q.x = l; l += q.b; }); z.l = l; }); }
    /* Block nur, wenn die Lücken nicht zu groß werden */
    var ab = g * (o.zl || 1.2), kh = kap(W[0].f) * g, hh = kh + ab * (zl.length - 1);
    return { h: hh + g * .2, zeilen: zl.length, breite: Math.max.apply(null, zl.map(function (z) { return z.l; })), g: g, z: function (S, x, y) {
      var F = {};
      zl.forEach(function (z, n) {
        var luft = B - z.l, voll = a === 'block' && n < zl.length - 1 && z.w.length > 1 && luft < B * .16;
        z.dicht = voll ? luft / (z.w.length - 1) : 0; z.x0 = a === 'block' || a === 'links' ? x : x + luft / 2; z.y0 = y + kh + n * ab;
        z.w.forEach(function (q, j) {
          q.X = z.x0 + q.x + z.dicht * j; if (!q.feld) return;
          var e = F[q.feld] || (F[q.feld] = [1e9, 1e9, -1e9, -1e9]);
          e[0] = Math.min(e[0], q.X); e[1] = Math.min(e[1], z.y0 - kh); e[2] = Math.max(e[2], q.X + q.b); e[3] = Math.max(e[3], z.y0 + g * .25);
        });
      });
      S.befehle.push({ e: o.ebene || 'blei', z: function (k) {
        k.fillStyle = o.farbe || '#000'; k.textBaseline = 'alphabetic'; k.textAlign = 'left';
        zl.forEach(function (z) {
          z.w.forEach(function (q) {
            if (o.schwer) { var s = [], da = false; for (var j = 0; j < q.t.length; j++) { s.push(!!o.schwer[q.p + j]); da = da || s[j]; } if (da) { lettern(k, q.t, q.f, g, q.X, z.y0, { schwer: s, schwerf: 'standard7', wackel: 0 }); return; } }
            k.font = font(q.f, g); k.fillText(q.t, q.X, z.y0);
          });
        });
      } });
      Object.keys(F).forEach(function (id) { feld(S, id, F[id][0] - 8, F[id][1] - 7, F[id][2] - F[id][0] + 16, F[id][3] - F[id][1] + 14); });
    } };
  }
  function A(t, f, g, o) { return t ? P([[t, f, o && o.feld]], g, o) : null; }

  /* Zeile mit linkem, mittlerem und rechtem Text */
  function DREI(l, m, r, f, g, B) {
    var br = lang(l || '', f) + lang(m || '', f) + lang(r || '', f) + 2; if (br * g > B) g = B / br;
    return { h: kap(f) * g + g * .12, z: function (S, x, y) { schwarz(S, 'blei', function (k) { k.font = font(f, g); var yy = y + kap(f) * g; if (l) k.fillText(l, x, yy); if (m) k.fillText(m, x + (B - lang(m, f) * g) / 2, yy); if (r) k.fillText(r, x + B - lang(r, f) * g, yy); }); } };
  }

  /* Linien */
  function L(art, o) {
    if (o.mitte) { var i = L(art, { B: o.B }); return { h: i.h, z: function (S, x, y) { i.z(S, 500 - o.B / 2, y); } }; }
    var B = o.B, h = { fein: 1.6, voll: 5, doppel: 11, schwell: 9, sterne: 18, perlen: 9, welle: 12, kurz: 3, strich: 1.6 }[art] || 2;
    return { h: h, z: function (S, x, y) {
      schwarz(S, 'blei', function (k) {
        var m = y + h / 2, i;
        if (art === 'fein' || art === 'voll') k.fillRect(x, y, B, h);
        else if (art === 'kurz') k.fillRect(x + B / 2 - 55, y, 110, 2.4);
        else if (art === 'strich') k.fillRect(x + B * .36, y, B * .28, 1.4);
        else if (art === 'doppel') { k.fillRect(x, y, B, 6); k.fillRect(x, y + 9, B, 1.6); }
        else if (art === 'schwell') { k.beginPath(); k.moveTo(x + B * .08, m); k.quadraticCurveTo(x + B * .4, m - h * .42, x + B / 2, m - h * .42); k.quadraticCurveTo(x + B * .6, m - h * .42, x + B * .92, m); k.quadraticCurveTo(x + B * .6, m + h * .42, x + B / 2, m + h * .42); k.quadraticCurveTo(x + B * .4, m + h * .42, x + B * .08, m); k.fill(); raute(k, x + B / 2, m, 15, 8); raute(k, x + B * .08, m, 7, 4); raute(k, x + B * .92, m, 7, 4); }
        else if (art === 'sterne') { for (i = -2; i <= 2; i++) stern(k, x + B / 2 + i * 34, m, i ? 7 : 10); k.fillRect(x, m - .8, B / 2 - 96, 1.6); k.fillRect(x + B / 2 + 96, m - .8, B / 2 - 96, 1.6); }
        else if (art === 'perlen') { var z = Math.round(B / 17); for (i = 0; i <= z; i++) { k.beginPath(); k.arc(x + B * i / z, m, i % 2 ? 2 : 3.6, 0, 7); k.fill(); } }
        else if (art === 'welle') { k.beginPath(); k.lineWidth = 2.2; for (i = 0; i <= B; i += 2) k[i ? 'lineTo' : 'moveTo'](x + i, m + Math.sin(i / 7.2) * h * .32); k.stroke(); k.fillRect(x, y - 3, B, 1.4); k.fillRect(x, y + h + 2, B, 1.4); }
      });
    } };
  }

  /* Rahmen aus Messinglinien */
  function rahmen(S, r, H, art) {
    schwarz(S, 'blei', function (k) {
      var ln = function (a, d, l) { l = l || 0; k.fillRect(a + l, a, 1000 - 2 * a - 2 * l, d); k.fillRect(a + l, H - a - d, 1000 - 2 * a - 2 * l, d); k.fillRect(a, a + l, d, H - 2 * a - 2 * l); k.fillRect(1000 - a - d, a + l, d, H - 2 * a - 2 * l); }, i, j;
      if (art === 'oxford') { ln(r, 7); ln(r + 12, 1.8); }
      else if (art === 'trauer') { ln(r, 15); ln(r + 21, 2); }
      else if (art === 'fein') ln(r, 2.4);
      else if (art === 'dreifach') { ln(r, 2); ln(r + 6, 7); ln(r + 17, 2); }
      else if (art === 'kerbe') { ln(r, 8, 26); ln(r + 13, 2, 15); [[r, r, 1, 1], [1000 - r, r, -1, 1], [r, H - r, 1, -1], [1000 - r, H - r, -1, -1]].forEach(function (e) { k.lineWidth = 8; k.beginPath(); k.moveTo(e[0] + 26 * e[2], e[1] + 4 * e[3]); k.quadraticCurveTo(e[0] + 22 * e[2], e[1] + 22 * e[3], e[0] + 4 * e[2], e[1] + 26 * e[3]); k.stroke(); stern(k, e[0] + 8 * e[2], e[1] + 8 * e[3], 8); }); }
      else if (art === 'perlen') {
        ln(r, 2.2); ln(r + 24, 2.2);
        var m = r + 13, nx = Math.round((1000 - 2 * m) / 48) * 2, ny = Math.round((H - 2 * m) / 48) * 2;
        for (i = 0; i <= nx; i++) for (j = 0; j < 2; j++) raute(k, m + (1000 - 2 * m) * i / nx, j ? H - m : m, i % 2 ? 3 : 7.5, i % 2 ? 3 : 7.5);
        for (i = 1; i < ny; i++) for (j = 0; j < 2; j++) raute(k, j ? 1000 - m : m, m + (H - 2 * m) * i / ny, i % 2 ? 3 : 7.5, i % 2 ? 3 : 7.5);
      }
    });
  }

  /* ---------- Bildfelder ---------- */
  function bild(S, x, y, b, h, o) {
    var r = o.rand === undefined ? 5 : o.rand, art = S.technik || o.art || 'stich', fremd = art !== o.art, dreh = fremd ? 0 : o.dreh, passe = fremd ? 0 : o.passe;
    if (!r && (LEER || (o.art === 'abzug' && fremd))) r = 4;
    if (LEER) schwarz(S, 'blei', function (k) { var t = LEERTEXT.foto || '', g = Math.min(22, b * .8 / Math.max(1, lang(t, 'fell'))); k.font = font('fell', g); k.globalAlpha = .55; k.fillText(t, x + (b - lang(t, 'fell') * g) / 2, y + h / 2); k.globalAlpha = 1; });
    if (r && !o.oval) schwarz(S, 'blei', function (k) { k.lineWidth = r; k.strokeRect(x + r / 2, y + r / 2, b - r, h - r); if (o.innen) { k.lineWidth = 1.6; k.strokeRect(x + r + 4.5, y + r + 4.5, b - 2 * r - 9, h - 2 * r - 9); } });
    if (o.oval) schwarz(S, 'blei', function (k) { [[0, r], [r + 4, 1.6]].forEach(function (q) { k.lineWidth = q[1]; k.beginPath(); k.ellipse(x + b / 2, y + h / 2, b / 2 - q[0] - q[1] / 2, h / 2 - q[0] - q[1] / 2, 0, 0, 7); k.stroke(); }); });
    var i = r + (o.innen || o.oval ? 6.5 : 0);
    S.bilder.push({ x: x + i, y: y + i, b: b - 2 * i, h: h - 2 * i, art: art, maske: o.oval ? oval : null, teilung: o.teilung, zelle: o.zelle, winkel: o.winkel, dreh: dreh, passe: passe, toenung: o.toenung || (o.platte === 'film' ? 'silber' : ''), frei: o.frei, nr: o.nr || 0, spiegel: o.spiegel, platte: o.platte || 'nass' });
    feld(S, o.nr ? 'foto2' : 'foto', x, y, b, h);
  }
  /* Bild im Stapel: nimmt den Platz, der übrig bleibt */
  function BILD(o) { return { flex: true, min: o.min, max: o.max || 9999, h: 0, z: function (S, x, y) {
    var h = this.h, B = o.B, b = Math.min(o.breite || B, h * (o.quot || .9)), bx = x + (B - b) / 2;
    bild(S, bx, y, b, h, o); if (o.seiten) o.seiten(S, x, y, bx - x, h, bx + b);
  } }; }
  /* Freie Fläche im Stapel, die der Stil selbst füllt */
  function RAUM_(min, max, z) { return { flex: true, min: min, max: max || 9999, h: 0, z: function (S, x, y) { z(S, x, y, this.h); } }; }

  function sauber(teile) {
    teile = teile.filter(function (t) { return t !== null && t !== undefined && t !== false; });
    for (var i = teile.length - 1; i > 0; i--) if (typeof teile[i] === 'number' && typeof teile[i - 1] === 'number') { teile[i - 1] = Math.max(teile[i], teile[i - 1]); teile.splice(i, 1); }
    while (typeof teile[0] === 'number') teile.shift();
    while (typeof teile[teile.length - 1] === 'number') teile.pop();
    return teile;
  }
  /* Stapelt die Bausteine von y0 bis y1 und gibt den Rest dem Bild. Zahlen sind Abstände */
  function stapel(S, teile, x, y0, y1, o) {
    o = o || {}; teile = sauber(teile);
    var fest = 0, flex = null, zahl = 0;
    teile.forEach(function (t) { if (typeof t === 'number') { fest += t; zahl += t; } else if (t.flex) flex = t; else fest += t.h; });
    var rest = y1 - y0 - fest, dazu = 0;
    if (rest < 0 && rest > -.01) rest = 0;
    if (flex) { if (rest < flex.min) return false; flex.h = Math.min(flex.max, rest); dazu = rest - flex.h; }
    else { if (rest < 0) return false; dazu = o.oben ? 0 : Math.min(rest, zahl * (o.dehn || 1.6)); }
    var y = y0 + (o.mitte && !flex ? (rest - dazu) / 2 : 0);
    teile.forEach(function (t) { if (typeof t === 'number') { y += t * (1 + (zahl ? dazu / zahl : 0)); return; } t.z(S, x, y); y += t.h; });
    S.ende = y; return true;
  }
  function hoehe(teile) { return sauber(teile).reduce(function (s, t) { return s + (typeof t === 'number' ? t : t.h || 0); }, 0); }

  /* Text läuft durch mehrere Spalten, ohne Worttrennung. Absätze sind Texte oder {t, s: {Stelle: true}}: diese Lettern kommen aus einem anderen Kasten.
     o: {ende: Fortsetzungszeile, messen: true, f: Schrift der falschen Lettern, initial: {zeilen, f}} */
  function fluss(S, absaetze, f, g, zeile, spalten, o) {
    /* Umbruch über den ganzen Absatz gerechnet (kleinste Summe der Lücken), weil in den schmalen Spalten kein Wort getrennt wird */
    o = o || {};
    var Zl = [], B = spalten[0].b, sp = lang(' ', f) * g, ENG = .25, ini = null, ende = o.ende;
    absaetze.forEach(function (ab, nr) {
      var t = String(ab && ab.t !== undefined ? ab.t : ab || '').replace(/[ \n\t]+/g, ' ').trim(), sw = ab && ab.s, vor = 0, ein = nr || o.einzug ? g * 1.1 : 0, ni = 0, bi = 0; if (!t) return;
      if (!nr && o.initial && t.length > 60) {
        var c = /^[«“„¿¡]?./.exec(t)[0], ih = (o.initial.zeilen - 1) * zeile + kap(f) * g, ig = ih / kap(o.initial.f);
        ini = { t: c.toLocaleUpperCase(), g: ig, f: o.initial.f }; bi = lang(ini.t, ini.f) * ig + g * .42; ni = o.initial.zeilen; t = t.slice(c.length); vor = c.length; ein = 0;
      }
      var W = t.split(' '), n = W.length, b = W.map(function (q) { return lang(q, f) * g; }), stelle = [], M = {}, p = vor;
      W.forEach(function (q, i) { stelle[i] = p; p += q.length + 1; });
      function rand(k) { return k < ni ? bi : k ? 0 : ein; }
      function weg(i, k) {
        var kk = Math.min(k, ni + 1), id = i * 9 + kk; if (i === n) return { w: 0 }; if (M[id]) return M[id];
        var best = { w: 1e9, j: i + 1 }, ziel = B - rand(k), l = -sp;
        for (var j = i + 1; j <= n; j++) {
          l += sp + b[j - 1]; var lu = j - i - 1, frei = ziel - l, eng = lu * sp * ENG + (l - lu * sp) * (k < ni ? .09 : .022), r; if (lu && frei < -eng) break;
          if (j === n) r = frei < 0 ? 1 : n > 3 && lu < 1 ? 2 : 0; else r = Math.pow(frei < 0 ? lu ? -frei / eng : 9 : frei / ((lu || .6) * sp), 3);
          r += .05 + weg(j, k + 1).w; if (r < best.w) best = { w: r, j: j };
        }
        return M[id] = best;
      }
      for (var a = 0, k = 0; a < n; k++) { var j = weg(a, k).j; Zl.push({ w: W.slice(a, j), p: stelle.slice(a, j), s: sw, l: b.slice(a, j).reduce(function (s, x) { return s + x; }, 0) + sp * (j - a - 1), ein: rand(k), letzte: j === n }); a = j; }
      while (k++ < ni) Zl.push({ w: [], p: [], l: 0, ein: 0, letzte: true });
    });
    function passt(s) { return Math.max(0, Math.floor((s.h - kap(f) * g) / zeile + .001) + 1); }
    if (o.messen) { o.weit = Zl.reduce(function (a, z) { var lu = z.w.length - 1; return z.letzte || lu < 0 ? a : Math.max(a, (B - z.ein - z.l) / ((lu || .5) * sp)); }, 0); return spalten.reduce(function (a, s) { return a + passt(s); }, 0) - Zl.length; }
    var i = 0, bef = [], rest = null;
    spalten.forEach(function (s, nr) {
      var n = passt(s), y = s.y + kap(f) * g;
      if (nr === spalten.length - 1 && Zl.length - i > n && ende) n--;
      for (var j = 0; j < n && i < Zl.length; j++, i++) bef.push({ z: Zl[i], x: s.x, y: y + j * zeile });
      if (nr === spalten.length - 1 && i < Zl.length && ende) { var eb = Math.min(1, B / (lang(ende, 'kursiv') * g)); bef.push({ z: { w: [ende], p: [0], l: lang(ende, 'kursiv') * g * eb, ein: B - lang(ende, 'kursiv') * g * eb, letzte: true, f: 'kursiv', g: g * eb }, x: s.x, y: y + n * zeile }); S.fort = true; }
      if (i >= Zl.length && !rest) rest = { nr: nr, y: s.y + j * zeile, h: s.h - j * zeile };
    });
    /* Wie viele Lettern aus dem falschen Kasten wirklich auf der Seite stehen */
    bef.forEach(function (e) { if (e.z.s) e.z.w.forEach(function (q, nr) { for (var i = 0; i < q.length; i++) if (e.z.s[e.z.p[nr] + i]) S.falsche = (S.falsche || 0) + 1; }); });
    schwarz(S, 'blei', function (k) {
      k.textBaseline = 'alphabetic'; k.textAlign = 'left';
      if (ini) { k.font = font(ini.f, ini.g); k.fillText(ini.t, spalten[0].x, spalten[0].y + ini.g * kap(ini.f)); }
      bef.forEach(function (e) {
        /* Auf volle Breite treiben: ein wenig breitere Lettern, dann die Lücken, dann ein Hauch Sperrung */
        var z = e.z, X = e.x + z.ein, frei = B - z.ein - z.l, lu = z.w.length - 1, tb = z.l - lu * sp, d = 0, sx = 1, ls = 0, zf = z.f || f, G = z.g || g;
        if (!lu && frei < 0) { sx = (B - z.ein) / z.l; if (sx < .66) { G = G * sx / .66; sx = .66; } }   // ein Name, der breiter ist als die Spalte, läuft schmal
        k.font = font(zf, G);
        if (lu > 0 && (frei < 0 || !z.letzte)) {
          if (frei > 0) {
            sx = 1 + Math.min(.03, frei * .35 / tb); frei -= tb * (sx - 1); d = Math.min(frei / lu, sp * .9); frei -= d * lu;
            if (frei > .2) { var bu = z.w.join('').length - 1; ls = Math.min(frei / bu, g * (lu < 2 ? .13 : lu < 3 ? .11 : .075)); d += (frei - ls * bu) / lu; }
          } else { var em = lu * sp * ENG; if (-frei > em) { sx = 1 - (-frei - em) / tb; frei = -em; } d = frei / lu; }   // eine Spur schmaler, wie es Setzer mit engeren Lettern taten
        }
        z.w.forEach(function (q, nr) {
          var br = lang(q, zf) * G * sx, da = false, i; if (z.s) for (i = 0; i < q.length; i++) da = da || z.s[z.p[nr] + i];
          (ls || da ? Array.from(q) : [q]).forEach(function (c, i) {
            var falsch = da && z.s[z.p[nr] + i]; k.save(); k.translate(X + (i ? lang(q.slice(0, i), zf) * G * sx + ls * i : 0), e.y); if (falsch) { k.font = font(o.f || 'standard7', G); k.scale(sx * lang(c, zf) / lang(c, o.f || 'standard7'), 1); } else k.scale(sx, 1); k.fillText(c, 0, 0); k.restore();
          });
          X += br + ls * q.length + sp + d;
        });
      });
    });
    return rest;
  }

  /* ---------- Geheime Botschaft: einzelne Buchstaben im Kleingedruckten sind fetter ---------- */
  function schlicht(c) { return c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace('ß', 'S'); }
  function verstecke(text, geheim, vorrat) {
    var g = Array.from(geheim || '').map(schlicht).join('').replace(/[^A-Z0-9]/g, ''), voll = text, v = 0;
    if (!g) return { text: text, schwer: null };
    for (;;) {
      var Q = Array.from(voll).map(schlicht), spaet = [], p = Q.length - 1, i, ok = true;
      for (i = g.length - 1; i >= 0; i--) { while (p >= 0 && Q[p] !== g[i]) p--; if (p < 0) { ok = false; break; } spaet[i] = p--; }
      if (ok) {
        var s = {}, a = -1;
        for (i = 0; i < g.length; i++) {
          var soll = Math.round((i + .5) * Q.length / g.length), gut = -1;
          for (p = a + 1; p <= spaet[i]; p++) if (Q[p] === g[i]) { if (gut < 0 || Math.abs(p - soll) < Math.abs(gut - soll)) gut = p; }
          s[gut] = true; a = gut;
        }
        return { text: voll, schwer: s };
      }
      if (!vorrat || v >= vorrat.length * 3) return { text: text, schwer: null, fehlt: true };
      voll += ' ' + vorrat[v++ % vorrat.length];
    }
  }

  function oval(u, v) { var a = Math.sqrt(Math.pow((u - .5) / .5, 2) + Math.pow((v - .5) / .5, 2)); return a < .985 ? 1 : a > 1 ? 0 : (1 - a) / .015; }

  /* Gummistempel quer über dem Bild */
  function stempel(S, t) {
    var b = S.bilder[0] || { x: 300, y: S.h / 2, b: 400, h: 200 }, X = Math.min(690, b.x + b.b * .72), Y = b.y + b.h * .74; t = t.toUpperCase();
    return function (k) {
      var g = Math.min(110, 430 / lang(t, 'league')), br = lang(t, 'league') * g, h = kap('league') * g, p = g * .30;
      k.save(); k.translate(X, Y); k.rotate(-.21); k.fillStyle = k.strokeStyle = '#000'; k.font = font('league', g); k.textAlign = 'left'; k.fillText(t, -br / 2, h / 2);
      k.lineWidth = g * .075; k.strokeRect(-br / 2 - p, -h / 2 - p, br + 2 * p, h + 2 * p); k.lineWidth = g * .022; var i = p - g * .10; k.strokeRect(-br / 2 - i, -h / 2 - i, br + 2 * i, h + 2 * i); k.restore();
    };
  }

  /* Setzt ein Plakat und verkleinert so lange, bis alles passt */
  function setze(stil, D, H, technik) {
    var st = w.TFStile[stil], q = st.start ? st.start(D) : 1.12, S;
    LEER = !!D.leer; LEERTEXT = D.leer ? D.L : {};
    for (var i = 0; i < 40; i++) {
      S = { stil: stil, h: H, befehle: [], bilder: [], felder: [], q: q, technik: technik || '' };
      if (w.TFStile[stil].satz(S, D, H, q) !== false && !S.zueng) { if (D.stempel && !D.leer) S.stempel = stempel(S, D.stempel); return S; }
      q *= .965;
    }
    S.eng = true; return S;
  }
  w.TFSatz = { leerzeile: leerzeile, setze: setze, laden: laden, FAM: FAM, verstecke: verstecke, Z: Z, P: P, A: A, L: L, DREI: DREI, BILD: BILD, RAUM: RAUM_, bild: bild, stapel: stapel, hoehe: hoehe, rahmen: rahmen, fluss: fluss, lettern: lettern, lang: lang, kap: kap, font: font, stern: stern, raute: raute, feld: feld, schwarz: schwarz };
})(typeof window === 'undefined' ? self : window);
/* Drei Titelseiten: Extrablatt der zwanziger Jahre, Morgenblatt um 1912, Sonntagsblatt mit Stich um 1899 */
(function (w) {
  'use strict';
  var Q = w.TFSatz, T = w.TFDruck, Z = Q.Z, P = Q.P, A = Q.A, L = Q.L, DREI = Q.DREI, RAUM = Q.RAUM, stapel = Q.stapel, schwarz = Q.schwarz;
  function V(t, D) { return (t || '').toLocaleUpperCase(D.sprache || 'en'); }
  function langesS(t, D) { return D.sprache === 'de' ? (t || '').replace(/s(?!sch|tag(?![a-zäöüß]))(?=[aeiouyäöütpsß]|ch)/g, '\u017F') : t; }
  function klemm(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function strich(S, x, y, b, h) { schwarz(S, 'blei', function (k) { k.fillRect(x, y, b, h); }); }
  /* Kleiner Absatz in einer Spalte, im Blocksatz, mit fester Höhe */
  function absatz(t, f, g, zl, b, o) {
    o = o || {}; var T1 = Array.isArray(t) ? t : [t], n = -Q.fluss(null, T1, f, g, zl, [{ x: 0, y: 0, b: b, h: -1e6 }], { messen: true, einzug: o.einzug });
    return { h: Q.kap(f) * g + (n - 1) * zl + g * .24, zeilen: n, z: function (S, x, y) { Q.fluss(S, T1, f, g, zl, [{ x: x, y: y, b: b, h: this.h + zl * .5 }], { f: o.falsch, einzug: o.einzug }); if (o.feld) Q.feld(S, o.feld, x - 4, y - 4, b + 8, this.h + 8); } };
  }
  /* Titel der Zeitung zwischen den beiden Kästchen, die Zeitungsleute Ohren nennen */
  function titel(D, B, q, f, hoch, o) {
    o = o || {}; var ob = o.ohr || 150, m = B - 2 * ob - 40, t = Z(o.lang ? langesS(D.blatt, D) : o.gross ? V(D.blatt, D) : D.blatt, f, hoch, { B: m, max: hoch * 1.15, min: hoch * .4, sperr: .03, feld: 'blatt', ebene: o.ebene }), h = Math.max(t.h, 82);
    function ohr(S, x, y, kopf, text, id) {
      var i = ob - 18, T1 = [kopf ? A(V(kopf, D), 'standard7', 13.5, { B: i, zeilen: 1 }) : null, 4, A(text, o.ohrf || 'standard4', 13.4, { B: i, zeilen: kopf ? 4 : 5, zl: 1.16 })], hh = Q.hoehe(T1);
      if (o.rahmen !== false) schwarz(S, 'blei', function (k) { k.lineWidth = 1.5; k.strokeRect(x + .75, y + .75, ob - 1.5, h - 1.5); });
      stapel(S, T1, x + 9, y + Math.max(5, (h - hh) / 2 + 1), y + h + 40, { oben: true }); Q.feld(S, id, x, y, ob, h);
    }
    return { h: h, z: function (S, x, y) { ohr(S, x, y, '', D.ohr, 'ohr'); t.z(S, x + ob + 20, y + (h - t.h) / 2); ohr(S, x + B - ob, y, D.wetterkopf, D.wetter, 'wetter'); } };
  }
  function folge(D, B, f) { var z = DREI(D.nummer, D.datum, D.preis, f || 'standard7', 16.5, B), alt = z.z; z.z = function (S, x, y) { alt.call(z, S, x, y); Q.feld(S, 'datum', x + B * .25, y - 6, B * .5, 28); }; return z; }

  /* Kleine Meldung mit eigener Überschrift */
  function meldung(m, D, b, g, o) {
    o = o || {}; var f = o.kopf || ['league'], T1 = [P([[V(m.h, D), f[0], m.id]], o.kg || 23, { B: b, zeilen: 2, zl: 1.1 }), 6, L('strich', { B: b }), 7, absatz({ t: m.t, s: m.s }, o.f || 'standard4', g, g * (o.zl || 1.18), b, { falsch: 'standard7', feld: m.id })];
    return { h: Q.hoehe(T1), z: function (S, x, y) { stapel(S, T1, x, y, y + this.h + 1, { oben: true }); } };
  }
  function anzeige(D, b) {
    if (!D.anzeige) return null; var i = b - 26, a = D.anzeige, T1 = [A(V(a[0], D), 'standard7', 14.5, { B: i, zeilen: 2 }), 7, Z(V(a[1], D), ['abril', 'league'], 22, { B: i, max: 27, sperr: .1 }), 8, A(a[2], 'standard4', 13.6, { B: i, zeilen: 9, zl: 1.2 }), 8, A(a[3], 'standard7', 15.5, { B: i, zeilen: 1 })], h = Q.hoehe(T1) + 29;
    return { h: h, z: function (S, x, y) { schwarz(S, 'blei', function (k) { k.lineWidth = 3; k.strokeRect(x + 1.5, y + 1.5, b - 3, h - 3); k.lineWidth = 1; k.strokeRect(x + 6, y + 6, b - 12, h - 12); }); stapel(S, T1, x + 13, y + 15, y + h - 6, { oben: true }); Q.feld(S, 'anzeige', x, y, b, h); } };
  }
  /* Spalte aus Meldungen, unten die Anzeige. Was nicht passt, bleibt weg, der Rest wird als Luft verteilt */
  function randspalte(S, D, x, y, b, h, g, o, luecke) {
    /* Von allen Reihen, die passen, gewinnt die mit dem wenigsten Leerraum. Meldungen des kleinen Falls (s) müssen alle hinein */
    var an = luecke ? null : anzeige(D, b), frei = h - (an ? an.h + 20 : 0), M = [], hh = 0, A1 = D.meldungen.filter(function (m) { if (luecke) return !m.da && !m.s && !m.mu; m.da = false; return true; }), gut = null, gr, pflicht = A1.filter(function (m) { return m.s || m.mu; }).length;
    function reihe(H1, abzug) {
      (function suche(i, w, su, pf) {
        if (su > frei + .01) return; var wert = frei - su + abzug + (pflicht - pf) * 1e4 + (w[0] || 0) * 2;
        if (!gut || wert < gut.wert) gut = { wert: wert, w: w.slice(), H: H1, su: su };
        if (w.length < 6) for (var j = i; j < A1.length; j++) suche(j + 1, w.concat(j), su + H1[j].h + (w.length ? 25 : 0), pf + (A1[j].s || A1[j].mu ? 1 : 0));
      })(0, [], 0, 0);
    }
    for (gr = g; gr > g - 1.3; gr -= .3) reihe(A1.map(function (m) { return meldung(m, D, b, gr, o); }), (g - gr) * 26);
    if (gut) { M = gut.w.map(function (j) { A1[j].da = true; if (A1[j].s) S.fall = true; return gut.H[j]; }); hh = gut.su; }
    var luft = Math.min(24, (frei - hh) / Math.max(1, M.length - 1)), Y = y;
    M.forEach(function (m, n) {
      if (n) { strich(S, x, Y + 12 + luft / 2, b, 1.2); Y += 25 + luft; }
      m.z(S, x, Y); Y += m.h;
    });
    if (an) an.z(S, x, y + h - an.h);
    return M.length;
  }
  /* Haupttext: Schriftgrad und Durchschuss so wählen, dass er die Spalten füllt. Kurze Texte bekommen am Ende eine Meldung dazu */
  function haupttext(S, D, sp, o) {
    o = o || {}; var f = o.f || 'standard4', ab = D.text.filter(function (t) { return t; }), g, zl, M = { messen: true, initial: o.initial };
    /* Größter Grad, der passt. Unter den nächst kleineren gewinnt der mit den ruhigsten Lücken */
    var gut = null, ab1 = null;
    for (g = o.gross || GROSS; g > 13.6; g -= .15) { var fr = Q.fluss(S, ab, f, g, g * 1.18, sp, M); if (fr < 0 && g > 13.9) continue; if (ab1 === null) ab1 = g; if (ab1 - g > 1.6) break; var we = M.weit + (ab1 - g) * 1.1; if (!gut || we < gut.w) gut = { w: we, g: g }; }
    g = gut.g; zl = g * 1.18; while (zl < g * 1.42 && Q.fluss(S, ab, f, g, zl + .1, sp, M) >= 0) zl += .1;
    var r = Q.fluss(S, ab, f, g, zl, sp, { ende: D.weiter, initial: o.initial });
    sp.forEach(function (s, i) { Q.feld(S, 'text', s.x - 5, s.y - 5, s.b + 10, s.h + 5); });
    if (r) { /* übrig gebliebener Platz */
      var X = sp[r.nr], y = r.y + 14, h = X.y + X.h - y;
      if (h > 100) { strich(S, X.x, y - 5, X.b, 1.2); randspalte(S, D, X.x, y + 9, X.b, h - 9, 15, o.meldung, true); }
      for (var i = r.nr + 1; i < sp.length; i++) randspalte(S, D, sp[i].x, sp[i].y, sp[i].b, sp[i].h, 15.2, o.meldung, true);
    }
    return g;
  }
  /* Kurzer Text: Das Bild wächst, bis der Text die Spalten darunter füllt */
  var GROSS = 17.6;
  function bildhoehe(D, h0, h1, spalten, initial) { for (var h = h0; h < h1; h += 10) if (Q.fluss(null, D.text, 'standard4', GROSS, GROSS * 1.3, spalten(h), { messen: true, initial: initial }) <= 2) break; return Math.min(h, h1); }
  function foto(S, D, x, y, b, h, o) { Q.bild(S, x, y, b, h, o); }

  /* Linie mit Ornament in der Mitte */
  function zierlinie(B) { return { h: 16, z: function (S, x, y) { schwarz(S, 'blei', function (k) { var m = x + B / 2, yy = y + 8, i; [-1, 1].forEach(function (r) { k.fillRect(r < 0 ? x : m + 74, yy - 2.6, B / 2 - 74, 1.4); k.fillRect(r < 0 ? x : m + 74, yy + 1.4, B / 2 - 74, 3); Q.raute(k, m + r * 60, yy, 5, 5); k.lineWidth = 2.2; k.beginPath(); k.moveTo(m + r * 50, yy); k.bezierCurveTo(m + r * 36, yy - 13, m + r * 24, yy + 12, m + r * 12, yy); k.stroke(); }); Q.raute(k, m, yy, 9, 8); }); } }; }
  /* Rahmen des Sonntagsblatts: rote und schwarze Linie, Kreise in den Ecken */
  function rahmenrot(S, r, H) {
    function ln(k, a, d) { k.fillRect(a, a, 1000 - 2 * a, d); k.fillRect(a, H - a - d, 1000 - 2 * a, d); k.fillRect(a, a, d, H - 2 * a); k.fillRect(1000 - a - d, a, d, H - 2 * a); }
    S.befehle.push({ e: 'rot', z: function (k) { k.fillStyle = '#000'; ln(k, r, 6); } }); schwarz(S, 'blei', function (k) { ln(k, r + 10, 1.6); });
  }
  /* Rahmen der Nachtausgabe: zwei Linien, die Ecken in Stufen wie an den Hochhäusern der Zeit */
  function rahmendeko(S, r, H) {
    S.befehle.push({ e: 'rot', z: function (k) {
      k.strokeStyle = '#000';
      function weg(a, st) { var x0 = a, x1 = 1000 - a, y0 = a, y1 = H - a; k.beginPath(); [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(function (e, i) { var P1 = [[0, 3], [1, 3], [1, 2], [2, 2], [2, 1], [3, 1], [3, 0]]; if (i % 2) P1.reverse(); P1.forEach(function (p) { k.lineTo(e[0] + e[2] * p[0] * st, e[1] + e[3] * p[1] * st); }); }); k.closePath(); k.stroke(); }
      k.lineWidth = 4.5; weg(r, 13); k.lineWidth = 1.4; weg(r + 9, 13);
    } });
  }
  /* Das Foto als Mond, davor die Dächer der Stadt, in den Fenstern brennt noch Licht */
  var DAECHER = null;
  function daecher() {
    if (DAECHER) return DAECHER; var z = T.wuerfel(1929), H1 = [], x = -20;
    /* Form: 0 flach, 1 Giebel, 2 Stufen, 3 Kirchturm, 4 Kuppel, 5 Schornstein, 6 Wassertank */
    var F = [0, 1, 2, 0, 5, 1, 3, 0, 2, 0, 1, 6, 0, 4, 1, 0, 2, 5, 0, 1, 0, 3, 1, 0];
    F.forEach(function (f) { var b = [46, 50, 66, 30, 62, 15, 44][f] + z() * 16, h = [.40, .34, .74, .80, .56, .52, .46][f] * (.78 + z() * .4); H1.push({ f: f, x: x, b: b, h: h }); x += b + (z() < .3 ? 4 + z() * 8 : -1); });
    var m = 1040 / (x + 20); H1.forEach(function (e) { e.x = (e.x + 20) * m - 20; e.b *= m; }); return DAECHER = H1;
  }
  /* Höhe der Dachlinie an der Stelle x, als Anteil der Stadthöhe */
  function dach(x) {
    var m = .27; daecher().forEach(function (e) {
      var u = (x - e.x) / e.b, v = Math.abs(u - .5) * 2, h = 0; if (u < 0 || u > 1) return;
      if (e.f === 0) h = e.h; else if (e.f === 1) h = e.h * (1 - .34 * v); else if (e.f === 2) h = e.h * (v < .1 ? 1.16 : v < .34 ? 1 : v < .66 ? .84 : .66);
      else if (e.f === 3) h = v < .62 ? e.h * (1.08 - v * .72) : e.h * .5; else if (e.f === 4) h = v < .06 ? e.h * 1.24 : v < .8 ? e.h * (.7 + .34 * Math.sqrt(1 - v * v / .64)) : e.h * .7;
      else if (e.f === 5) h = e.h * (v > .7 ? 1 : .97); else h = v < .52 ? e.h * (1.3 - v * .16) : e.h;
      if (h > m) m = h;
    });
    return m;
  }
  function mondstadt(S, D, x, y, B, h) {
    var d = Math.min(h - 8, B * .72), cx = 500, cy = y + d / 2 + 2, st = Math.min(230, h * .42), u0 = y + h, x0 = cx - d / 2, y0 = cy - d / 2, L0 = 40, BR = 920;
    function frei(X, Y) { return Y < u0 - dach(X) * st; }
    /* Himmelslicht über den Dächern, nur auf dunklem Papier gedruckt */
    var gh = st * 1.55, g = new Float32Array(120 * 60); for (var j = 0; j < 60; j++) for (var i = 0; i < 120; i++) g[j * 120 + i] = Math.pow(j / 59, 1.7) * .40;
    S.bilder.push({ x: L0, y: u0 - gh, b: BR, h: gh, art: 'raster', zelle: 2.7, nurdeck: true, fest: true, nr: 9, ton: { g: g, b: 120, h: 60, nr: -9 }, maske: function (u, v) { var X = L0 + u * BR, Y = u0 - gh + v * gh; if (!frei(X, Y)) return 0; var a = Math.hypot(X - cx, Y - cy) / (d / 2); return a < 1.035 ? 0 : Math.min(1, v * 2.6); } });
    S.bilder.push({ x: x0, y: y0, b: d, h: d, art: 'raster', zelle: 2.7, nr: 0, maske: function (u, v) { var a = Math.hypot(u - .5, v - .5) * 2; if (a > 1 || !frei(x0 + u * d, y0 + v * d)) return 0; return a > .985 ? (1 - a) / .015 : 1; } });
    var z = T.wuerfel(77), W = [], ST = [];
    daecher().forEach(function (e) { if (e.f === 5) return; var n = Math.max(2, Math.round((e.b - 8) / 13)), dx = e.b / n; for (var r = 0; r < 14; r++) for (var c = 0; c < n; c++) { var X = e.x + (c + .5) * dx, Y = u0 - 12 - r * 15; if (X < L0 + 8 || X > L0 + BR - 8 || z() > .34 || !frei(X - 4, Y + 9)) { if (!(X < L0 + 8 || X > L0 + BR - 8) && !frei(X - 6, Y - 9) && !frei(X + 6, Y - 9) && z() < .28) W.push([X, Y]); } } });
    for (var t = 0; t < 300 && ST.length < 34; t++) { var X = 62 + z() * 876, Y = y + z() * h * .8, a = Math.hypot(X - cx, Y - cy); if (a < d / 2 + 24 || !frei(X, Y + 60) || ST.some(function (s) { return Math.hypot(s[0] - X, s[1] - Y) < 46; })) continue; ST.push([X, Y, z() < .24 ? 7 + z() * 4 : 1.6 + z() * 1.3]); }
    S.befehle.push({ e: 'rot', z: function (k) {
      k.fillStyle = '#000'; W.forEach(function (f) { k.fillRect(f[0] - 2.6, f[1] - 4, 5.2, 8); });
      ST.forEach(function (s) { var r = s[2]; k.beginPath(); if (r < 4) k.arc(s[0], s[1], r, 0, 7); else for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; k[i ? 'lineTo' : 'moveTo'](s[0] + Math.cos(a) * q, s[1] + Math.sin(a) * q); } k.fill(); });
    } });
    Q.feld(S, 'foto', x0, y0, d, Math.min(d, u0 - y0));
  }

  /* Drei Spalten Text unter dem Bild, die letzte trägt die Anzeige */
  function spaltenblock(S, D, B, hoch) {
    return { h: hoch, z: function (S, x, y) {
      var l = 24, b = (B - 3 * l) / 4, X = [0, 1, 2, 3].map(function (i) { return x + i * (b + l); }), an = anzeige(D, b), u = y + hoch;
      haupttext(S, D, [0, 1, 2].map(function (i) { return { x: X[i], y: y, b: b, h: hoch }; }), { initial: { zeilen: 2, f: 'bodoni' }, gross: 17.5 });
      if (an) an.z(S, X[3], y + Math.max(0, (hoch - an.h) / 2)); else randspalte(S, D, X[3], y, b, hoch, 15);
      [1, 2, 3].forEach(function (i) { strich(S, X[i] - l / 2 - .6, y, 1.2, hoch); });
    } };
  }

  var ST = {
    /* ---------- Extrablatt um 1925: riesige Schlagzeile über die ganze Seite ---------- */
    extra: { jahr: 1925, schriften: ['anglo', 'fraktur', 'league', 'stint', 'sechs', 'anton', 'ultra', 'abril', 'standard4', 'standard7', 'kursiv'], start: function () { return 1.1; },
      satz: function (S, D, H, q) {
        var B = 900, x = 50;
        return stapel(S, [
          titel(D, B, q, [D.sprache === 'de' ? 'fraktur' : 'anglo'], 72, { lang: true }), 9, L('doppel', { B: B }), 6, folge(D, B), 5, L('fein', { B: B }), 15,
          Z(V(D.kicker, D), ['standard7'], 21 * q, { B: B, max: 23 * q, min: 12, sperr: .16, neben: 1.4, feld: 'kicker' }), 13,
          Z(V(D.kopf1, D), ['league', 'stint', 'sechs', 'anton', 'ultra'], 178 * q, { B: B, max: 214 * q, min: 84, sperr: .1, treu: .05, feld: 'kopf1' }), 14,
          Z(V(D.kopf2, D), ['league', 'stint', 'sechs'], 96 * q, { B: B, max: 112 * q, min: 44, sperr: .1, treu: .05, feld: 'kopf2' }), 15, L('kurz', { B: B }), 13,
          P([[D.unter, 'standard7', 'unter']], 27, { B: B * .97, zeilen: 3, a: 'pyramide', zl: 1.22 }), 9, L('fein', { B: B }), 12,
          RAUM(520, 0, function (S, x, y, h) {
            var l = 22, b = (B - 3 * l) / 4, X = [0, 1, 2, 3].map(function (i) { return x + i * (b + l); }), v = D.verhaeltnis || 1.5, quer = v > 1.12;
            var bb = quer ? 3 * b + 2 * l : 2 * b + l, bx = quer ? X[0] : X[1], bh = Math.min(bb / (quer ? klemm(v, 1.38, 1.9) : klemm(v, .74, 1)), h * (quer ? .56 : .62)), u = y + h;
            var un = P([[D.bildtext, 'kursiv', 'bildtext']], 18, { B: bb - 10, zeilen: 2, zl: 1.18 }) || { h: 0, z: function () {} }, von = P([[V(D.von, D), 'standard7', 'von']], 14.5, { B: b, zeilen: 2, zl: 1.2 }) || { h: 0, z: function () {} };
            var sp = function (bh) { var y2 = y + bh + 33 + un.h, y0 = (quer ? y2 : y) + von.h + 18; return [{ x: X[0], y: y0, b: b, h: u - y0 }, { x: X[1], y: y2, b: b, h: u - y2 }, { x: X[2], y: y2, b: b, h: u - y2 }]; };
            bh = bildhoehe(D, bh, Math.min(bb / (quer ? 1.12 : .66), h * .7), sp); foto(S, D, bx, y, bb, bh, { rand: 1.6, art: 'raster', zelle: 2.7 }); var y2 = y + bh + 18 + un.h;
            un.z(S, bx + 5, y + bh + 10); strich(S, bx, y2, bb, 1.2); y2 += 15;
            var y0 = quer ? y2 : y; von.z(S, X[0], y0); if (von.h) strich(S, X[0] + b * .3, y0 + von.h + 6, b * .4, 1.3);
            randspalte(S, D, X[3], y, b, h, 15.2); haupttext(S, D, sp(bh));
            strich(S, X[3] - l / 2 - .6, y, 1.2, h); strich(S, X[1] - l / 2 - .6, quer ? y2 : y, 1.2, u - (quer ? y2 : y)); strich(S, X[2] - l / 2 - .6, y2, 1.2, u - y2);
          }), 9, L('fein', { B: B }), 7, P([[D.klein, 'standard4', 'klein']], 13, { B: B, zeilen: 2, zl: 1.2 })
        ], x, 40, H - 34);
      } },

    /* ---------- Morgenblatt um 1912: ruhige Antiqua, Ornament, Bild im Oval oder Rechteck in der Mitte ---------- */
    blatt: { jahr: 1912, schriften: ['bodoni', 'rozha', 'abril', 'play', 'stint', 'league', 'standard4', 'standard7', 'kursiv'], start: function () { return 1.1; },
      satz: function (S, D, H, q) {
        var B = 896, x = 52;
        return stapel(S, [
          Z(V(D.blatt, D), ['rozha', 'bodoni', 'stint'], 76, { B: B, max: 92, min: 44, sperr: .12, feld: 'blatt' }), 12, zierlinie(B), 9,
          folge(D, B), 6, L('doppel', { B: B }), 17,
          Z(V(D.kicker, D), ['standard7'], 19 * q, { B: B, max: 21 * q, min: 12, sperr: .3, neben: 1.4, zier: 'raute', feld: 'kicker' }), 15,
          Z(V(D.kopf1, D), ['abril', 'bodoni', 'stint', 'league'], 104 * q, { B: B, max: 124 * q, min: 58, sperr: .1, treu: .05, feld: 'kopf1' }), 17,
          Z(D.kopf2, ['play', 'kursiv', 'stint'], 62 * q, { B: B, max: 66 * q, min: 30, sperr: .02, treu: .05, feld: 'kopf2' }), 15, L('schwell', { B: B * .5, mitte: true }), 13,
          P([[D.unter, 'standard7', 'unter']], 24, { B: B * .86, zeilen: 3, a: 'pyramide', zl: 1.24 }), 11, L('fein', { B: B }), 13,
          RAUM(560, 0, function (S, x, y, h) {
            var l = 24, b = (B - 3 * l) / 4, X = [0, 1, 2, 3].map(function (i) { return x + i * (b + l); }), v = D.verhaeltnis || 1.5, quer = v > 1.12, bb = 2 * b + l, u = y + h;
            var bh = Math.min(bb / (quer ? klemm(v, 1.12, 1.5) : klemm(v, .78, .9)), h * .6);
            var un = P([[D.bildtext, 'kursiv', 'bildtext']], 18, { B: bb - 10, zeilen: 3, zl: 1.18 }) || { h: 0, z: function () {} }, von = P([[V(D.von, D), 'standard7', 'von']], 14.5, { B: b, zeilen: 2, zl: 1.2 }) || { h: 0, z: function () {} }, ini = { zeilen: 2, f: 'bodoni' };
            var sp = function (bh) { var y2 = y + bh + 34 + un.h, y0 = y + von.h + 20; return [{ x: X[0], y: y0, b: b, h: u - y0 }, { x: X[1], y: y2, b: b, h: u - y2 }, { x: X[2], y: y2, b: b, h: u - y2 }]; };
            bh = bildhoehe(D, bh, Math.min(bb / (quer ? .94 : .72), h * .72), sp, ini); foto(S, D, X[1], y, bb, bh, quer ? { rand: 3, innen: true, art: 'raster', zelle: 2.6 } : { rand: 4, oval: true, art: 'raster', zelle: 2.6 }); var y2 = y + bh + 19 + un.h;
            un.z(S, X[1] + 5, y + bh + 11); strich(S, X[1], y2, bb, 1.2); y2 += 15;
            von.z(S, X[0], y); if (von.h) strich(S, X[0] + b * .3, y + von.h + 6, b * .4, 1.3);
            randspalte(S, D, X[3], y, b, h, 15.2, { kopf: ['stint'], kg: 25 }); haupttext(S, D, sp(bh), { initial: ini, meldung: { kopf: ['stint'], kg: 25 } });
            strich(S, X[1] - l / 2 - .6, y, 1.2, h); strich(S, X[3] - l / 2 - .6, y, 1.2, h); strich(S, X[2] - l / 2 - .6, y2, 1.2, u - y2);
          }), 9, L('fein', { B: B }), 7, P([[D.klein, 'standard4', 'klein']], 13, { B: B, zeilen: 2, zl: 1.2 })
        ], x, 44, H - 34);
      } },

    /* ---------- Sonntagsblatt um 1899: großer Stich im Rahmen, zweite Farbe ---------- */
    bild: { jahr: 1899, schriften: ['rozha', 'gravitas', 'bodoni', 'abril', 'stint', 'caslon7', 'standard4', 'standard7', 'kursiv'], start: function () { return 1.1; },
      satz: function (S, D, H, q) {
        var B = 872, x = 64; S.farbe2 = [158, 34, 26];
        rahmenrot(S, 30, H);
        return stapel(S, [
          DREI(D.nummer, '', D.preis, 'standard7', 16, B), 12,
          Z(V(D.blatt, D), ['gravitas', 'rozha', 'bodoni', 'stint'], 66, { B: B, max: 84, min: 40, sperr: .1, ebene: 'rot', feld: 'blatt' }), 10,
          Z(V(D.beilage, D), ['standard7'], 17, { B: B, max: 18, min: 10, sperr: .34, neben: 1.4, zier: 'raute', feld: 'beilage' }), 9, L('doppel', { B: B }), 7,
          (function () { var z = DREI('', D.datum, '', 'standard7', 16.5, B), alt = z.z; z.z = function (S, x, y) { alt.call(z, S, x, y); Q.feld(S, 'datum', x + B * .2, y - 6, B * .6, 28); }; return z; })(), 7, L('fein', { B: B }), 13,
          RAUM(430, 800, function (S, x, y, h) { foto(S, D, x, y, B, h, { rand: 4, innen: true, art: 'stich', teilung: 3.5 }); }), 10,
          P([[D.bildtext, 'kursiv', 'bildtext']], 18.5, { B: B * .96, zeilen: 2, zl: 1.18 }), 14,
          Z(V(D.kopf1, D), ['abril', 'bodoni', 'stint'], 84 * q, { B: B, max: 98 * q, min: 46, sperr: .1, treu: .06, feld: 'kopf1' }), 13,
          Z(V(D.kopf2, D), ['stint', 'bodoni', 'abril'], 50 * q, { B: B, max: 56 * q, min: 26, sperr: .14, treu: .06, ebene: 'rot', feld: 'kopf2' }), 12, L('schwell', { B: B * .5, mitte: true }), 12,
          spaltenblock(S, D, B, 250), 9, L('fein', { B: B }), 7, P([[D.klein, 'standard4', 'klein']], 12.6, { B: B, zeilen: 2, zl: 1.2 })
        ], x, 56, H - 50);
      } },

    /* ---------- Mitternachtsausgabe um 1929: helle Farbe auf nachtblauem Papier, das Foto steht als Mond über der Stadt ---------- */
    nacht: { jahr: 1929, schriften: ['anglo', 'fraktur', 'league', 'stint', 'sechs', 'anton', 'ultra', 'abril', 'bodoni', 'standard4', 'standard7', 'kursiv'], start: function () { return 1.1; },
      satz: function (S, D, H, q) {
        var B = 868, x = 66; S.deck = true; S.farbe = [240, 233, 216]; S.farbe2 = [229, 181, 92];
        rahmendeko(S, 28, H);
        return stapel(S, [
          Z(V(D.nacht, D), ['standard7'], 17, { B: B - 40, max: 17, min: 10, sperr: .5, neben: 1.6, ebene: 'rot' }), 12,
          Z(langesS(D.blatt, D), [D.sprache === 'de' ? 'fraktur' : 'anglo'], 66, { B: B, max: 74, min: 34, sperr: .03, feld: 'blatt' }), 12, L('fein', { B: B }), 6, folge(D, B), 5, L('fein', { B: B }), 16,
          RAUM(430, 640, function (S, x, y, h) { mondstadt(S, D, x, y, B, h); }), 13,
          P([[D.bildtext, 'kursiv', 'bildtext']], 18.5, { B: B * .9, zeilen: 2, zl: 1.18 }), 15,
          Z(V(D.kopf1, D), ['league', 'stint', 'sechs', 'anton', 'ultra'], 122 * q, { B: B, max: 148 * q, min: 60, sperr: .1, treu: .05, feld: 'kopf1' }), 13,
          Z(V(D.kopf2, D), ['league', 'stint', 'sechs'], 66 * q, { B: B, max: 78 * q, min: 32, sperr: .12, treu: .05, ebene: 'rot', feld: 'kopf2' }), 13,
          P([[D.unter, 'standard7', 'unter']], 22, { B: B * .92, zeilen: 2, a: 'pyramide', zl: 1.22 }), 11, L('fein', { B: B }), 12,
          spaltenblock(S, D, B, 214), 9, L('fein', { B: B }), 7, P([[D.klein, 'standard4', 'klein']], 12.6, { B: B, zeilen: 2, zl: 1.2 })
        ], x, 58, H - 52);
      } }
  };
  w.TFStile = ST;
})(typeof window === 'undefined' ? self : window);
/* Die Redaktion: macht aus wenigen Angaben (Name, Anlass, Datum, Ort) den Inhalt einer ganzen Titelseite.
   Datum, Mondphase, Stadt und Preis stimmen für das Land, in dem die Zeitung erscheint. */
(function (w) {
  'use strict';
  var T0 = w.TFDruck, Q = w.TFSatz, TAG = 864e5, NB = '\u00a0';

  /* ---------- Kalender ---------- */
  function tag(t) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t || ''); if (!m) return null; var d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], 12)); return d.getUTCDate() === +m[3] ? d : null; }
  function text(d) { return d.toISOString().slice(0, 10); }
  function heute() { var d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12)); }
  function tagImJahr(d) { return Math.round((d - Date.UTC(d.getUTCFullYear(), 0, 0, 12)) / TAG); }
  /* Winkel zwischen Sonne und Mond in Grad, 0 = Neumond, 180 = Vollmond (Reihen nach Meeus, auf rund ein halbes Grad genau) */
  function winkel(d) {
    var t = (d / TAG + 2440587.5 - 2451545) / 36525, r = Math.PI / 180, D = 297.8501921 + 445267.1114034 * t, M = 357.5291092 + 35999.0502909 * t, m = 134.9633964 + 477198.8675055 * t, F = 93.272095 + 483202.0175233 * t;
    function s(x) { return Math.sin(x * r); }
    var e = D + 6.288774 * s(m) + 1.274027 * s(2 * D - m) + .658314 * s(2 * D) + .213618 * s(2 * m) - .185116 * s(M) - .114332 * s(2 * F) + .058793 * s(2 * D - 2 * m) + .057066 * s(2 * D - M - m) + .053322 * s(2 * D + m) - 1.914602 * s(M) - .019993 * s(2 * M);
    return (e % 360 + 360) % 360;
  }
  /* 0 Neumond, 1 Sichel, 2 Halbmond, 3 zunehmend, 4 Vollmond, 5 abnehmend, 6 Halbmond, 7 letzte Sichel */
  function phase(d) { var e = winkel(d), i; for (i = 0; i < 4; i++) { var a = Math.abs((e - i * 90 + 540) % 360 - 180); if (a <= 9) return i * 2; } return Math.floor(e / 90) * 2 + 1; }

  /* ---------- Land und Sprache ---------- */
  var ZONEN = { 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH', 'Europe/Luxembourg': 'LU', 'Europe/Brussels': 'BE', 'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Dublin': 'IE', 'Pacific/Auckland': 'NZ', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Africa/Johannesburg': 'ZA', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Montreal': 'CA', 'America/Halifax': 'CA', 'America/Winnipeg': 'CA', 'America/Edmonton': 'CA', 'America/Mexico_City': 'MX', 'America/Monterrey': 'MX', 'America/Tijuana': 'MX', 'America/Cancun': 'MX', 'America/Merida': 'MX', 'America/Bogota': 'CO', 'America/Santiago': 'CL', 'America/Lima': 'PE', 'America/Montevideo': 'UY', 'America/Guayaquil': 'EC', 'America/Guatemala': 'GT', 'America/Costa_Rica': 'CR' };
  function land(l) {
    var z = '', i, L = navigator.languages || [navigator.language || ''], m; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (ZONEN[z]) return ZONEN[z]; if (/^America\/(Argentina|Buenos_Aires)/.test(z)) return 'AR'; if (/^Australia\//.test(z)) return 'AU'; if (l !== 'en' && l !== 'es' && /^America\/(New_York|Chicago|Denver|Los_Angeles)/.test(z)) return '';
    for (i = 0; i < L.length; i++) if ((m = /^([a-z]{2})[-_](?:[A-Z][a-z]{3}-)?([A-Z]{2}|419)/.exec(L[i])) && m[1] === l) return m[2];
    return '';
  }
  function form(l, r, d, o) { o.timeZone = 'UTC'; var a = r && r !== '419' && r.length === 2 ? l + '-' + r : { de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES' }[l]; try { return new Intl.DateTimeFormat(a, o).format(d); } catch (e) { return new Intl.DateTimeFormat(l, o).format(d); } }
  function erster(l, t) { return l === 'fr' ? t.replace(/(^|\s)1(?=\s[a-zéû])/, '$11er') : l === 'it' ? t.replace(/(^|\s)1(?=\s[a-z])/, '$11\u00ba') : t; }
  function kurz(l, r, d) { return erster(l, form(l, r, d, { day: 'numeric', month: 'long' })); }
  function lang(l, r, d) { var t = erster(l, form(l, r, d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); return l === 'es' ? t.replace(',', '') : t; }
  function zahl(l, n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, l === 'en' ? ',' : l === 'de' || l === 'it' ? '.' : NB); }

  /* ---------- Namen echter Zeitungen nimmt die Setzerei nicht an ---------- */
  var ECHT = 'new york times|washington post|wall street journal|usa today|los angeles times|chicago tribune|boston globe|new york post|daily news|daily mail|daily mirror|daily express|daily telegraph|the guardian|financial times|evening standard|frankfurter allgemeine|suddeutsche|suedeutsche|bild zeitung|bildzeitung|bild am sonntag|welt am sonntag|handelsblatt|tagesspiegel|der spiegel|berliner zeitung|berliner morgenpost|hamburger abendblatt|kolner stadt|koelner stadt|rheinische post|kronen zeitung|kronenzeitung|der standard|kleine zeitung|neue zurcher|neue zuercher|tages anzeiger|le monde|le figaro|liberation|le parisien|l equipe|la croix|les echos|ouest france|nice matin|le soir|corriere della sera|la repubblica|la stampa|gazzetta dello sport|corriere dello sport|sole 24 ore|il messaggero|il giornale|il fatto quotidiano|el pais|el mundo|la vanguardia|el periodico de catalunya|el universal|la jornada|excelsior|el financiero|clarin|la nacion|pagina 12|el tiempo|el espectador|el mercurio|la tercera|el comercio', GENAU = 'bild|die zeit|zeit|die welt|welt|faz|taz|nzz|the sun|sun|the times|times|the independent|metro|blick|standard|kurier|die presse|abc|marca|as|reforma|milenio|la razon|el diario|ole|sport|avvenire|libero|la croix';
  function glatt(t) { return (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function echt(t) { t = glatt(t); return (' ' + GENAU.split('|').join(' | ') + ' ').indexOf(' ' + t + ' ') >= 0 && GENAU.split('|').indexOf(t) >= 0 || ECHT.split('|').some(function (e) { return (' ' + t + ' ').indexOf(' ' + e + ' ') >= 0; }); }

  /* ---------- Titelseite ----------
     Z: {g Geschichte, v Fassung, n Name, p zweiter Name, d Tag der Zeitung, b Geburtstag, t Uhrzeit, o Ort des Abends, r Land, c eigene Stadt, s Gestaltung, e {Feld: eigener Text}, k '' kleiner Fall | 'e' eigene Botschaft | 'a' aus, q Botschaft, a '' unsere Anzeige | 'e' eigene | 'k' keine, x Mischung der Meldungen, foto} */
  function wann(Z) {
    var d = tag(Z.d); if (d) return d; var h = heute(), b = Z.g === 'geburtstag' && tag(Z.b); if (!b) return h;
    for (var i = -1; i < 2; i++) { var g = new Date(Date.UTC(h.getUTCFullYear() + i, b.getUTCMonth(), b.getUTCDate(), 12)), u = (g - h) / TAG; if (u >= -14 && u <= 75 && g > b) return g; }
    return h;
  }
  function geschichte(Z, T) { return T.geschichten.filter(function (g) { return g.id === Z.g; })[0] || T.geschichten[0]; }
  function seite(Z, T, l, o) {
    o = o || {}; var G = geschichte(Z, T), v = (Z.v || 0) % G.koepfe.length, K = G.koepfe[v], E = Z.e || {}, d = wann(Z), r = Z.r || '', LA = T.laender[r] || [], ort = Z.c || LA[0] || T.ort, n = (Z.n || '').trim() || T.name, p = (Z.p || '').trim() || T.name2, ph = phase(d), nr = tagImJahr(d), b = Z.g === 'geburtstag' ? tag(Z.b) : null, tage = b ? Math.round((d - b) / TAG) : 0, alter = Math.round(tage / 365.2425);
    var W = { name: n, name2: p, ORT: ort.toLocaleUpperCase(l), datum: kurz(l, r, d), lang: lang(l, r, d), nr: nr, wann: (Z.t || '').trim() || T.wann, wo: (Z.o || '').trim() || T.wo };
    /* „y“ wird vor einem i-Laut zu „e“ (spanisch), „e“ vor E zu „ed“ (italienisch) */
    function voll(t) {
      t = String(t).replace('{kurz}', T.kurz); if (l === 'es' && /^h?i(?![aeo])/i.test(glatt(p))) t = t.replace(/ y \{name2\}/g, ' e {name2}'); if (l === 'it' && /^e/i.test(glatt(p))) t = t.replace(/ e \{name2\}/g, ' ed {name2}');
      t = t.replace(/\{(\w+)\}/g, function (a, k) { return W[k] === undefined ? a : W[k]; });
      return l === 'fr' ? t.replace(/ ([:;?!»])/g, NB + '$1').replace(/« /g, '«' + NB) : t;
    }
    function f(id, t) { return E[id] !== undefined ? voll(E[id]) : voll(t || ''); }
    var kopf2 = K[1]; if (b && v === 0 && alter > 0 && G.mit_alter) { W.alter = alter; kopf2 = alter === 1 ? G.mit_alter1 : G.mit_alter; }
    var D = { sprache: l, blatt: f('blatt', T.blatt), ohr: f('ohr', T.ohr), wetterkopf: T.wetterkopf, wetter: f('wetter', T.wetter[nr % T.wetter.length] + ' ' + T.mond[ph]), nummer: f('nummer', T.nummer), datum: f('datum', T.folge), preis: f('preis', LA[1] || T.preis), beilage: f('beilage', T.beilage), nacht: T.nacht,
      kicker: f('kicker', G.kicker), kopf1: f('kopf1', K[0]), kopf2: f('kopf2', kopf2), unter: f('unter', K[2]), bildtext: f('bildtext', Z.foto && G.bt2 || G.bildtext), von: f('von', G.von), verhaeltnis: Z.verhaeltnis || 1.5, weiter: T.weiter, klein: T.klein, mond: ph, geheim: '', fehlt: '', text: f('text', G.text.join('\n')).split(/\n+/).filter(function (t) { return t.trim(); }) };
    if (echt(D.blatt)) { D.blatt = T.blatt; D.echt = true; }
    /* Kurzmeldungen: jeden Tag und zu jeder Geschichte anders gemischt */
    var z = T0.wuerfel(T0.streu(text(d) + D.kicker + (Z.x || 0))), M = T.meldungen.map(function (m, i) { var e = E['m' + i], q = (e === undefined ? m : [e.split('\n')[0], e.split('\n').slice(1).join(' ')]); return { id: 'm' + i, h: voll(q[0]), t: voll(q[1]), mu: e !== undefined, r: z() }; }).sort(function (a, c) { return (c.mu - a.mu) || a.r - c.r; }), F = [];
    if (b && tage > 60) { W.tag = form(l, r, b, { weekday: 'long' }); W.mondbei = T.mondbei[phase(b)]; W.tage = zahl(l, tage); W.schlag = zahl(l, Math.round(tage / 10)); F.push({ id: 'fakten', h: T.fakten[0], t: voll(T.fakten[1]), mu: true }); }
    if (E.fakten !== undefined && F.length) { F[0].h = E.fakten.split('\n')[0]; F[0].t = voll(E.fakten.split('\n').slice(1).join(' ')); }
    var S = [];   // die Meldungen, die mit müssen
    if (!o.ohne && !Z.k) {
      /* Der kleine Fall: Die Lettern aus dem falschen Kasten stehen in zwei Meldungen, der Reihe nach */
      var a = T.fall[0][1], gz = T.geheim, h = Q.verstecke(a + ' ' + T.fall[1][1], gz), s1 = {}, s2 = {};
      Object.keys(h.schwer || {}).forEach(function (i) { i = +i; if (i < a.length) s1[i] = true; else s2[i - a.length - 1] = true; });
      S = [{ id: 'fall', h: T.fall[0][0], t: a, s: s1 }, { id: 'fall', h: T.fall[1][0], t: T.fall[1][1], s: s2 }]; D.geheim = gz; D.klein = T.klein_fall;
    } else if (!o.ohne && Z.k === 'e' && (Z.q || '').trim()) {
      /* Eigene Botschaft: Sie läuft durch den Haupttext, eine Meldung verrät, dass es sie gibt */
      var ganz = D.text.join('\n'), bis = Math.round(ganz.length * (o.bis || 1)), e = Q.verstecke(ganz.slice(3, bis), Z.q), stelle = 0;
      if (e.schwer) {
        D.geheim = Z.q; D.text = D.text.map(function (t) { var s = {}, da = false; for (var i = 0; i < t.length; i++) if (e.schwer[stelle + i - 3]) s[i] = da = true; stelle += t.length + 1; return da ? { t: t, s: s } : t; }); S = [{ id: 'fall', h: T.fall_eigen[0], t: T.fall_eigen[1], mu: true }];
      } else { D.fehlt = fehlt(ganz, Z.q); }
    }
    D.lettern = D.geheim ? D.geheim.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/ß/g, 'S').replace(/[^A-Z0-9]/g, '').length : 0;
    D.meldungen = F.concat(M.slice(0, 1), S, M.slice(1));
    D.anzeige = Z.a === 'k' ? null : Z.a === 'e' && E.anzeige !== undefined ? E.anzeige.split('\n').concat(['', '', '', '']).slice(0, 4).map(voll) : T.anzeige;
    return D;
  }
  /* Buchstaben, die im Text zu selten vorkommen */
  function fehlt(t, q) { var a = glatt(t).toUpperCase(), aus = []; Array.from(glatt(q).toUpperCase().replace(/ /g, '')).forEach(function (c) { if (a.indexOf(c) < 0 && aus.indexOf(c) < 0) aus.push(c); }); return aus.join(' ') || '?'; }

  /* Setzt die Seite. Passt der kleine Fall oder die Botschaft nicht ganz aufs Blatt, fällt sie weg, statt halb dazustehen */
  function setzen(Z, T, l, H, technik) {
    var stil = Z.s || 'extra', D, S, B = [1, .9, .8, .7, .6, .5], i;
    for (i = 0; i < (Z.k === 'e' ? B.length : 1); i++) { D = seite(Z, T, l, { bis: B[i] }); S = Q.setze(stil, D, H, technik); if (!D.lettern || (S.falsche || 0) === D.lettern) return { D: D, S: S, fall: !!D.lettern }; }
    var f = D.fehlt; D = seite(Z, T, l, { ohne: true }); D.fehlt = f; S = Q.setze(stil, D, H, technik);
    return { D: D, S: S, fall: false, zueng: !f && Z.k !== 'a' };
  }
  w.TFRedaktion = { tag: tag, text: text, heute: heute, phase: phase, winkel: winkel, land: land, kurz: kurz, lang: lang, zahl: zahl, echt: echt, wann: wann, geschichte: geschichte, seite: seite, setzen: setzen, form: form };
})(typeof window === 'undefined' ? self : window);
/* Ausgabe in Druckgröße: rechnet das Plakat in Streifen (spart Speicher auf dem Handy), schreibt JPEG und PDF */
(function (w) {
  'use strict';
  var T = w.TFDruck, ZOLL = 72, PAPIER = { letter: { b: 612, h: 792, einheit: 1294 }, a4: { b: 595.276, h: 841.89, einheit: 1414 } };
  function pause() { return new Promise(function (r) { setTimeout(r, 0); }); }
  /* Ausschnitt f {x, y, b, h} in Bildpunkten des ganzen Blatts, das 1000 * s breit ist */
  async function male(satz, o, f, schritt) {
    var ziel = T.leinwand(f.b, f.h), k = T.stift(ziel), hoch = 420, rand = 8;
    if (o.papier !== 'png') { k.fillStyle = '#fff'; k.fillRect(0, 0, f.b, f.h); }
    for (var y = 0; y < f.h; y += hoch) {
      var h = Math.min(hoch, f.h - y), t = T.drucke(satz, { s: o.s, papier: o.papier, alter: o.alter, saat: o.saat, fenster: { x: f.x, y: f.y + y - rand, b: f.b, h: h + 2 * rand } });
      k.drawImage(t, 0, rand, f.b, h, 0, y, f.b, h); t.width = 0;
      if (schritt) schritt((y + h) / f.h); await pause();
    }
    return ziel;
  }
  function blob(c, art, q) { if (c.convertToBlob) return c.convertToBlob({ type: art, quality: q }); return new Promise(function (gut, schlecht) { c.toBlob(function (b) { b ? gut(b) : schlecht(new Error('leer')); }, art, q); }); }
  async function jpeg(c, q) { var b = await blob(c, 'image/jpeg', q || .88), d = new Uint8Array(await b.arrayBuffer()); return { d: d, b: c.width, h: c.height }; }

  /* PDF aus Bildern. seiten: [{b, h, bilder: [{j, x, y, b, h}], linien: [[x1, y1, x2, y2]], text: [x, y, t]}], Maße in Punkt, Ursprung oben links */
  function pdf(seiten, titel, sprache) {
    var teile = [], lang = 0, orte = [], nr = 5, kinder = [];
    function zu(x) { if (typeof x === 'string') { var a = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) a[i] = x.charCodeAt(i) & 255; x = a; } teile.push(x); lang += x.length; }
    function objekt(n, kopf, strom) { orte[n] = lang; zu(n + ' 0 obj\n' + kopf); if (strom) { zu('\nstream\n'); zu(strom); zu('\nendstream'); } zu('\nendobj\n'); }
    function z(v) { return (Math.round(v * 1000) / 1000).toString(); }
    function hex(t) { var s = 'FEFF'; for (var i = 0; i < t.length; i++) s += ('000' + t.charCodeAt(i).toString(16)).slice(-4); return '<' + s.toUpperCase() + '>'; }
    function win(t) { return Array.from(t).map(function (c) { var n = { '\u2019': 146, '\u201c': 147, '\u201d': 148, '\u202f': 160 }[c] || c.charCodeAt(0); if (n > 255) n = 63; c = String.fromCharCode(n); return '()\\'.indexOf(c) >= 0 ? '\\' + c : c; }).join(''); }
    zu('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); objekt(4, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
    seiten.forEach(function (s) {
      var namen = s.bilder.map(function (b, i) { var n = nr++; objekt(n, '<</Type/XObject/Subtype/Image/Width ' + b.j.b + '/Height ' + b.j.h + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + b.j.d.length + '>>', b.j.d); return '/B' + i + ' ' + n + ' 0 R'; }).join('');
      var t = s.bilder.map(function (b, i) { return 'q ' + z(b.b) + ' 0 0 ' + z(b.h) + ' ' + z(b.x) + ' ' + z(s.h - b.y - b.h) + ' cm /B' + i + ' Do Q\n'; }).join('');
      if (s.linien) t += '.5 w .55 G\n' + s.linien.map(function (l) { return z(l[0]) + ' ' + z(s.h - l[1]) + ' m ' + z(l[2]) + ' ' + z(s.h - l[3]) + ' l S\n'; }).join('');
      if (s.text) t += 'BT .4 g /F 8 Tf ' + z(s.text[0]) + ' ' + z(s.h - s.text[1]) + ' Td (' + win(s.text[2]) + ') Tj ET\n';
      var i = nr++; objekt(i, '<</Length ' + t.length + '>>', t);
      var k = nr++; objekt(k, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + z(s.b) + ' ' + z(s.h) + ']/Resources<</Font<</F 4 0 R>>/XObject<<' + namen + '>>>>/Contents ' + i + ' 0 R>>'); kinder.push(k + ' 0 R');
    });
    objekt(1, '<</Type/Catalog/Pages 2 0 R/Lang(' + sprache + ')/ViewerPreferences<</PrintScaling/None>>>>'); objekt(2, '<</Type/Pages/Count ' + kinder.length + '/Kids[' + kinder.join(' ') + ']>>'); objekt(3, '<</Title ' + hex(titel) + '/Producer(truthfiles.app)>>');
    var x = lang; zu('xref\n0 ' + nr + '\n0000000000 65535 f \n'); for (var i = 1; i < nr; i++) zu(('000000000' + orte[i]).slice(-10) + ' 00000 n \n');
    zu('trailer\n<</Size ' + nr + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF\n'); return new Blob(teile, { type: 'application/pdf' });
  }

  /* Druckdatei: auf ein Blatt oder als großes Plakat auf n x n Blätter.
     o: {papier: 'alt' | 'weiss', alter, saat, blatt: 'letter' | 'a4', teile: 1 | 2 | 3, dpi, titel, sprache, seite: 'Blatt {i} von {n}'} */
  async function druckdatei(satz, o, schritt) {
    var P = PAPIER[o.blatt] || PAPIER.a4, n = o.teile || 1, dpi = o.dpi || 300, seiten = [], anz = n * n;
    /* Auf einem Blatt bleibt rundum Platz für den Rand, den Drucker nicht bedrucken. Beim großen Plakat wird er abgeschnitten */
    var m = n > 1 ? 26 : o.papier === 'weiss' ? 0 : 14, fb = (P.b - 2 * m) * n, fh = fb * satz.h / 1000, max = (P.h - 2 * m) * n; if (fh > max) { fb *= max / fh; fh = max; }
    var s = fb / ZOLL * dpi / 1000; if (n > 1) s = Math.min(s, n * 1.75);
    var B = Math.round(1000 * s), H = Math.round(satz.h * s);
    for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
      var x0 = Math.round(B * i / n), x1 = Math.round(B * (i + 1) / n), y0 = Math.round(H * j / n), y1 = Math.round(H * (j + 1) / n), nr = j * n + i;
      var c = await male(satz, { s: s, papier: o.papier, alter: o.alter, saat: o.saat }, { x: x0, y: y0, b: x1 - x0, h: y1 - y0 }, function (q) { if (schritt) schritt((nr + q) / anz); });
      var bb = fb / n, bh = fh / n, X = (P.b - bb) / 2, Y = (P.h - bh) / 2, L = 14, li = n > 1 ? [[X, Y, 1, 1], [X + bb, Y, -1, 1], [X, Y + bh, 1, -1], [X + bb, Y + bh, -1, -1]].reduce(function (a, e) { return a.concat([[e[0], e[1] - e[3] * 4, e[0], e[1] - e[3] * L], [e[0] - e[2] * 4, e[1], e[0] - e[2] * L, e[1]]]); }, []) : null;
      seiten.push({ b: P.b, h: P.h, bilder: [{ j: await jpeg(c, n > 1 ? .84 : .88), x: X, y: Y, b: bb, h: bh }], linien: li, text: n > 1 ? [X + 24, P.h - 10, (o.seite || '{i}/{n}').replace('{i}', nr + 1).replace('{n}', anz)] : null });
      c.width = 0;
    }
    return pdf(seiten, o.titel || 'Truth Files', o.sprache || 'en');
  }
  async function bilddatei(satz, o, breite, schritt) {
    var s = breite / 1000, c = await male(satz, { s: s, papier: o.papier === 'weiss' ? 'weiss' : o.art === 'png' ? 'png' : 'alt', alter: o.alter, saat: o.saat }, { x: 0, y: 0, b: breite, h: Math.round(satz.h * s) }, schritt);
    return blob(c, o.art === 'png' ? 'image/png' : 'image/jpeg', .9);
  }
  w.TFAusgabe = { male: male, blob: blob, jpeg: jpeg, pdf: pdf, druckdatei: druckdatei, bilddatei: bilddatei, PAPIER: PAPIER };
})(typeof window === 'undefined' ? self : window);
/* Die Setzerei im Hintergrund: setzt, druckt und schreibt Dateien, während vorn die Presse läuft.
   Läuft als Worker. Kann ein Browser dort keine Schriften laden oder keine Leinwand bemalen, macht dieselbe Datei die Arbeit auf der Seite (TFWerk.tu). */
(function (w) {
  'use strict';
  var F = w.TFDruck, Q = w.TFSatz, R = w.TFRedaktion, A = w.TFAusgabe, IM = typeof document === 'undefined', HOCH = { letter: 1294, a4: 1414 };
  /* p: Schriften des Fahndungsplakats (lp/plakat/schrift/), z: eigene */
  var ORT = { league: 'p', stint: 'p', sechs: 'p', anton: 'p', ultra: 'p', abril: 'p', bodoni: 'p', fraktur: 'p', standard4: 'p', standard7: 'p', caslon7: 'p', gravitas: 'p', anglo: 'z', kursiv: 'z', rozha: 'z', play: 'z' };
  /* Wo bei den geliehenen Bildern das Gesicht sitzt, als Anteil von Breite und Höhe */
  var MITTE = { bett: [.5, .45], geburtstag: [.44, .56], hochzeit: [.5, .5], baby: [.46, .5], bestanden: [.5, .42], ruhestand: [.5, .5], umzug: [.44, .55], coup: [.5, .5], geloest: [.45, .42], abend: [.56, .42], eigen: [.42, .55] };
  var O = null, T = null, L = 'en', da = {}, fotos = {}, toene = [], LAGER = {};

  function schrift(n) { return da[n] || (da[n] = new FontFace(Q.FAM[n], 'url("' + O[ORT[n]] + n + '.woff2")').load().then(function (f) { (IM ? w.fonts : document.fonts).add(f); }).catch(function (e) { delete da[n]; throw e; })); }
  function schriften(N) { var neu = N.some(function (n) { return !da[n]; }); return Promise.all(N.map(schrift)).then(function () { return neu ? Q.laden([]) : 0; }); }
  function start(a) {
    O = a.o; T = a.T; L = a.l;
    return schriften(['league']).then(function () {
      var c = F.leinwand(8, 8), k = c.getContext('2d'), m; k.font = '80px "FP League", monospace'; m = k.measureText('WWiill').width; k.font = '80px monospace';
      if (Math.abs(m - k.measureText('WWiill').width) < 2 || IM && (!c.transferToImageBitmap || !c.convertToBlob)) throw new Error('kein Satz im Hintergrund'); return { land: R.land(L) };
    });
  }
  function leih(id) {
    if (fotos[id]) return Promise.resolve(fotos[id]); var u = O.f + id + '.webp';
    return (IM ? fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.blob(); }).then(function (b) { return createImageBitmap(b); }) : new Promise(function (gut, schlecht) { var i = new Image(); i.onload = function () { gut(i); }; i.onerror = schlecht; i.src = u; })).then(function (b) { var m = MITTE[id] || [.5, .5]; return fotos[id] = { c: b, b: b.naturalWidth || b.width, h: b.naturalHeight || b.height, x: m[0], y: m[1] }; });
  }
  /* Ausschnitt im Seitenverhältnis v, immer ganz im Bild. z: Vergrößerung */
  function ausschnitt(f, q, v) { var b = Math.min(f.b, f.h * v) / (q.z || 1), h = b / v; return { x: Math.max(0, Math.min(f.b - b, (q.x === undefined ? f.x : q.x) * f.b - b / 2)), y: Math.max(0, Math.min(f.h - h, (q.y === undefined ? f.y : q.y) * f.h - h / 2)), b: b, h: h }; }
  function ton(f, q, b) {
    var v = b.b / b.h, name = [q.id, q.x, q.y, q.z, q.hell, v.toFixed(3)].join(), i; for (i = 0; i < toene.length; i++) if (toene[i].name === name) return toene[i].ton;
    var t = { name: name, ton: F.tonwerte(f.c, ausschnitt(f, q, v), 760, Math.round(760 / v), { platte: 'film', hell: (q.hell || 0) / 10 }) }; toene.unshift(t); toene.length = Math.min(toene.length, 5); return t.ton;
  }
  /* a: {Z Stand, blatt 'letter' | 'a4', q {id, x, y, z, hell} Foto, eigen: ist es ein eigenes Foto} */
  async function satz(a) {
    await schriften(w.TFStile[a.Z.s || 'extra'].schriften); var q = a.q, f = fotos[q.id] || await leih(q.id), Z = Object.assign({}, a.Z, { foto: a.eigen || q.id !== (a.Z.g || 'bett'), verhaeltnis: f.b / f.h }), E = R.setzen(Z, T, L, HOCH[a.blatt] || 1294, '');
    E.S.bilder.forEach(function (b) { if (!b.fest) b.ton = ton(f, q, b); }); return E;
  }
  /* Was gerade in jeder Zeile steht, für die Leiste zum Ändern */
  function texte(D) {
    var X = {}; ['blatt', 'ohr', 'wetter', 'nummer', 'datum', 'preis', 'beilage', 'kicker', 'kopf1', 'kopf2', 'unter', 'bildtext', 'von'].forEach(function (k) { X[k] = D[k]; });
    X.text = D.text.map(function (t) { return t.t || t; }).join('\n'); if (D.anzeige) X.anzeige = D.anzeige.join('\n').replace(/\n+$/, ''); D.meldungen.forEach(function (m) { if (m.da && !m.s) X[m.id] = m.h + '\n' + m.t; }); return X;
  }
  async function tu(a, melde) {
    if (a.art === 'start') return start(a);
    if (a.art === 'foto') { fotos[a.id] = { c: a.c, b: a.c.width, h: a.c.height, x: .5, y: .5 }; return true; }
    var E = await satz(a), S = E.S, D = E.D, o = { papier: a.papier || 'alt', alter: a.alter === undefined ? .45 : a.alter, saat: 7 };
    if (a.art === 'pdf') return A.druckdatei(S, Object.assign(o, { blatt: a.blatt, titel: a.titel, sprache: L, dpi: a.dpi }), melde);
    if (a.art === 'datei') return A.bilddatei(S, Object.assign(o, { art: a.als }), a.breite, melde);
    var g = a.s < .5 ? 'grob' : 'fein'; o.s = a.s; o.lager = LAGER[g] || (LAGER[g] = {});
    var c = F.drucke(S, o), b = S.bilder.filter(function (b) { return !b.fest; })[0];
    return { bild: IM ? c.transferToImageBitmap() : c, b: c.width, h: c.height, H: S.h, felder: S.felder, foto: b ? { x: b.x, y: b.y, b: b.b, h: b.h, rund: !!b.maske } : null, texte: texte(D), fall: E.fall, tag: R.text(R.wann(a.Z)), zueng: !!E.zueng, fehlt: D.fehlt, echt: !!D.echt, eng: !!S.eng };
  }
  w.TFWerk = { tu: tu };

  if (IM) {
    var schlange = [], dran = false;
    w.onmessage = function (e) { schlange.push(e.data); if (!dran) lauf(); };
    async function lauf() {
      dran = true;
      while (schlange.length) {
        await new Promise(function (r) { setTimeout(r, 0); }); var a = schlange.shift();
        /* Beim Tippen zählt nur der neueste Auftrag */
        if (a.kanal && schlange.some(function (x) { return x.kanal === a.kanal; })) { w.postMessage({ nr: a.nr, alt: true }); continue; }
        try { var r = await tu(a, function (q) { w.postMessage({ nr: a.nr, p: q }); }); w.postMessage({ nr: a.nr, r: r }, r && r.bild ? [r.bild] : []); } catch (x) { w.postMessage({ nr: a.nr, f: String(x && x.message || x) }); }
      }
      dran = false;
    }
  }
})(typeof window === 'undefined' ? self : window);
