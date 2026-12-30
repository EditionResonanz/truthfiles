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

  function leinwand(b, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h)); return c; }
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
    west: { ton: [222, 196, 148], rand: [122, 78, 34], falten: 'kreuz', flecken: 1, faser: 1 },
    echt: { ton: [228, 214, 180], rand: [150, 112, 62], falten: 'drittel', flecken: .7, faser: 1 },
    newyork: { ton: [226, 214, 186], rand: [160, 124, 74], falten: 'haelfte', flecken: .5, faser: 1.2 },
    bologna: { ton: [232, 218, 184], rand: [156, 110, 58], falten: 'kreuz', flecken: .7, faser: .9 },
    sachsen: { ton: [211, 114, 88], rand: [126, 56, 40], falten: 'kreuz', flecken: .8, faser: 1.2 },
    london: { ton: [226, 219, 200], rand: [120, 108, 88], falten: 'haelfte', flecken: .8, faser: .8 },
    paris: { ton: [234, 229, 214], rand: [150, 136, 106], falten: 'kreuz', flecken: .6, faser: .8 },
    chicago: { ton: [229, 208, 160], rand: [150, 116, 62], falten: 'drittel', flecken: .5, faser: .7 }
  };
  function papierkarte(art, W, H, alter, saat) {
    /* Wolken, Stockflecken, Wasserrand und Bräunung, klein gerechnet und weich vergrößert */
    var q = PAPIER[art] || PAPIER.west, b = 200, h = Math.round(200 * H / W), c = leinwand(b, h), k = stift(c), bild = k.createImageData(b, h), d = bild.data, z = wuerfel(saat), i, x, y;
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
    var F = (PAPIER[art] || PAPIER.west).falten;
    if (F === 'drittel') return { v: [], h: [H / 3, H * 2 / 3] };
    if (F === 'haelfte') return { v: [], h: [H / 2] };
    return { v: [500], h: [H / 2] };
  }

  /* Faltkanten, Fasern und Büttenrand als Faktoren je Bildpunkt */
  function blattmasse(satz, o, B, H, ox, oy) {
    var s = o.s, n = B * H, alter = o.alter, f = new Float32Array(n), ab = new Float32Array(n), rand = new Uint8Array(n), hell = new Float32Array(n), x, y, i;
    var F = koernung(1.3, s, 2, 31), Fa = koernung(2.2, s, 2, 32, 7), R = koernung(34, s, 4, 33), Kn = koernung(3.2, s, 3, 34), P = PAPIER[satz.stil] || PAPIER.west, L = faltlinien(satz.stil, satz.h);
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
    satz.bilder.forEach(function (b, nr) {
      if (!b.ton) return;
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

    /* Papier und Farbe zusammenbringen */
    var aus = leinwand(B, H), ka = stift(aus, true), I = satz.farbe || [30, 21, 15], fr = 1 - I[0] / 255, fg = 1 - I[1] / 255, fb = 1 - I[2] / 255, g = null;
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
})(window);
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
    hand: 'La Belle Aurore'
  };
  function font(f, g) { return g + 'px "' + FAM[f] + '", serif'; }
  function laden(namen, text) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(namen.map(function (f) { return document.fonts.load('40px "' + FAM[f] + '"', text || 'Aa0').catch(function () {}); })).then(function () { KAP = {}; LANG = {}; RAUM = {}; });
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
    var B = o.B, h = { fein: 1.6, voll: 5, doppel: 11, schwell: 9, sterne: 18, perlen: 9, welle: 12, kurz: 3 }[art] || 2;
    return { h: h, z: function (S, x, y) {
      schwarz(S, 'blei', function (k) {
        var m = y + h / 2, i;
        if (art === 'fein' || art === 'voll') k.fillRect(x, y, B, h);
        else if (art === 'kurz') k.fillRect(x + B / 2 - 55, y, 110, 2.4);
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

  /* Text läuft durch mehrere Spalten. rahmenliste: [{x, y, b, h}], Silbentrennung über weiche Trennzeichen */
  function fluss(S, absaetze, f, g, zeile, spalten, ende, nurMessen) {
    /* Umbruch über den ganzen Absatz gerechnet (kleinste Summe der Lücken), weil in den schmalen Spalten kein Wort getrennt wird */
    var Zl = [], B = spalten[0].b, sp = lang(' ', f) * g, ENG = .25;
    absaetze.forEach(function (t, nr) {
      var W = t.replace(/[ \n\t]+/g, ' ').trim().split(' '), n = W.length, b = W.map(function (q) { return lang(q, f) * g; }), ein = nr || absaetze.kopf ? g * 1.1 : 0, gut = [], nach = []; gut[n] = 0;
      for (var i = n - 1; i >= 0; i--) {
        var ziel = B - (i ? 0 : ein), l = -sp; gut[i] = 1e9;
        for (var j = i + 1; j <= n; j++) {
          l += sp + b[j - 1]; var lu = j - i - 1, frei = ziel - l, r; if (lu && frei < -lu * sp * ENG) break;
          if (j === n) r = frei < 0 ? 1 : n > 3 && lu < 1 ? 2 : 0; else r = Math.pow(frei < 0 ? lu ? -frei / (lu * sp * ENG) : 9 : frei / ((lu || .6) * sp), 3);
          if (r + .05 + gut[j] < gut[i]) { gut[i] = r + .05 + gut[j]; nach[i] = j; }
        }
      }
      for (var a = 0; a < n; a = nach[a]) Zl.push({ w: W.slice(a, nach[a]), l: b.slice(a, nach[a]).reduce(function (s, x) { return s + x; }, 0) + sp * (nach[a] - a - 1), ein: a ? 0 : ein, letzte: nach[a] === n });
    });
    var i = 0, bef = [], rest = null;
    if (nurMessen) return spalten.reduce(function (a, s) { return a + Math.max(0, Math.floor((s.h - kap(f) * g) / zeile) + 1); }, 0) - Zl.length;
    spalten.forEach(function (s, nr) {
      var n = Math.floor((s.h - kap(f) * g) / zeile) + 1, y = s.y + kap(f) * g;
      if (nr === spalten.length - 1 && Zl.length - i > n && ende) n--;
      for (var j = 0; j < n && i < Zl.length; j++, i++) bef.push({ z: Zl[i], x: s.x, y: y + j * zeile });
      if (nr === spalten.length - 1 && i < Zl.length && ende) bef.push({ z: { w: [ende], l: lang(ende, 'fell') * g, ein: B - lang(ende, 'fell') * g, letzte: true, f: 'fell' }, x: s.x, y: y + n * zeile });
      if (i >= Zl.length && !rest) rest = { nr: nr, y: s.y + j * zeile, h: s.h - j * zeile };
    });
    schwarz(S, 'blei', function (k) {
      k.textBaseline = 'alphabetic'; k.textAlign = 'left';
      bef.forEach(function (e) {
        /* Auf volle Breite treiben: ein wenig breitere Lettern, dann die Lücken, dann ein Hauch Sperrung */
        var z = e.z, X = e.x + z.ein, frei = B - z.ein - z.l, lu = z.w.length - 1, tb = z.l - lu * sp, d = 0, sx = 1, ls = 0, zf = z.f || f, G = g;
        if (!lu && frei < 0) { sx = (B - z.ein) / z.l; if (sx < .66) { G = g * sx / .66; sx = .66; } }   // ein Name, der breiter ist als die Spalte, läuft schmal
        k.font = font(zf, G);
        if (lu && (frei < 0 || !z.letzte)) {
          if (frei > 0) {
            sx = 1 + Math.min(.03, frei * .35 / tb); frei -= tb * (sx - 1); d = Math.min(frei / lu, sp * .9); frei -= d * lu;
            if (frei > .2) { var bu = z.w.join('').length - 1; ls = Math.min(frei / bu, g * (lu < 2 ? .13 : lu < 3 ? .11 : .075)); d += (frei - ls * bu) / lu; }
          } else d = frei / lu;
        }
        z.w.forEach(function (q) {
          var br = lang(q, zf) * G * sx;
          (ls ? Array.from(q) : [q]).forEach(function (c, i) { k.save(); k.translate(X + (i ? lang(q.slice(0, i), zf) * G * sx + ls * i : 0), e.y); k.scale(sx, 1); k.fillText(c, 0, 0); k.restore(); });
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
})(window);
/* Die acht Plakatstile, von Arizona 1881 bis Chicago 1924 */
(function (w) {
  'use strict';
  var Q = w.TFSatz, T = w.TFDruck, Z = Q.Z, P = Q.P, A = Q.A, L = Q.L, DREI = Q.DREI, BILD = Q.BILD, RAUM = Q.RAUM, stapel = Q.stapel, schwarz = Q.schwarz;

  /* Leere Vorlage: das Wort „Belohnung“ bleibt groß stehen, davor ist Platz für die Summe */
  function lohn(D, f, ziel, o, gross) { return D.leer && gross ? Q.leerzeile(V(D.L.lohn, D), f[0], ziel * .9, o.B) : Z(V(D.lohn, D), f, ziel, o); }
  function V(t, D) { return (t || '').toLocaleUpperCase(D.sprache || 'en'); }
  /* Deutsche Fraktur hat zwei s: das lange im Wort, das runde am Ende einer Silbe. Der Name bleibt, wie er eingegeben wurde, damit ihn jeder lesen kann */
  function langesS(t, D) { return D.sprache === 'de' ? (t || '').replace(/s(?!sch|tag(?![a-zäöüß]))(?=[aeiouyäöütpsß]|ch)/g, '\u017F') : t; }
  function punkt(t) { var u = (t || '').trim(); return u ? /[.!?…]["”“»]?$/.test(u) ? u : u + '.' : t; } /* ein bloßes Leerzeichen steht in der leeren Vorlage für „hier Linien“ */
  /* Angaben zur Person als laufender Text: fettes Stichwort, dann der Wert */
  function angaben(D, fett, normal, ids, fest) { /* fest: Stichwörter aus zwei Wörtern bleiben in einer Zeile, wenn die Spalte breit genug ist */
    var r = []; ids.forEach(function (i) { if (D[i]) r.push([(fest ? D.L[i].replace(/ /g, '\u00A0') : D.L[i]) + (D.sprache === 'fr' ? '\u00A0:' : ':'), fett, i], [punkt(D[i]), normal, i]); }); return r;
  }
  function klein(D, B, g) {
    var t = (D.klein || '').replace(/[ \n\t]+/g, ' ').trim(); if (!t) return null;
    var v = Q.verstecke(t, D.geheim, D.vorrat); return P([[v.text, 'standard4', 'klein']], g || 14.6, { B: B, a: 'block', zeilen: 6, schwer: v.schwer, zl: 1.22 });
  }
  function druck(D, B, g) { return P([[D.druck, 'standard4']], g || 12.6, { B: B, zeilen: 1 }); }
  function ein(block, links) { if (!block) return null; var z = block.z; block.z = function (S, x, y) { z.call(block, S, x + links, y); }; return block; }

  /* Zeigende Hände links und rechts vom Bild */
  function haende(S, x, y, b, h, xr) {
    if (b < 70) return;
    var g = Math.min((b - 26) / Q.lang('\u261E', 'garamond'), 150), br = Q.lang('\u261E', 'garamond') * g, m = y + h / 2 + g * .22;
    schwarz(S, 'blei', function (k) { k.font = Q.font('garamond', g); k.textAlign = 'left'; k.fillText('\u261E', x + (b - br) / 2, m); k.save(); k.translate(xr + b - (b - br) / 2, m); k.scale(-1, 1); k.fillText('\u261E', 0, 0); k.restore(); });
  }
  /* Zeile mit zeigender Hand */
  function faust(t, id, f, g, B) {
    var p = A(t, f, g, { B: B - g * 2.5, zeilen: 3, a: 'links', feld: id }); if (!p) return null;
    var br = p.breite + g * 2.5, v = (B - br) / 2; if (p.zeilen > 1) v = 0;
    return { h: p.h, z: function (S, x, y) { schwarz(S, 'blei', function (k) { k.font = Q.font('garamond', p.g * 2.1); k.fillText('\u261E', x + v - g * .1, y + p.g * 1.02); }); p.z(S, x + v + g * 2.5, y); } };
  }

  /* Fingerabdruck aus Rillen, Verzweigungen und ungleichem Druck. Jeder Name hat seine eigenen */
  function abdruck(k, s, x, y, b, h, saat) {
    var B = Math.round(b * s), H = Math.round(h * s), c = T.leinwand(B, H), kk = T.stift(c), im = kk.createImageData(B, H), d = im.data, z = T.wuerfel(saat), i, j, m;
    var cx = .5 + (z() - .5) * .14, cy = .42 + (z() - .5) * .1, neig = (z() - .5) * .9, wirbel = z() < .4, v = H / B, dicht = 21 + z() * 5, dreh = (z() - .5) * .3, M = [];
    for (i = 0; i < 9; i++) M.push([z(), z() * v, z() < .5 ? 1 : -1]);
    var N = T.koernung(26, s, 2, saat % 61 + 50), F = T.koernung(2.1, s, 2, saat % 53 + 120), D = T.koernung(38, s, 3, saat % 47 + 180), ox = saat % 400, co = Math.cos(dreh), si = Math.sin(dreh);
    for (j = 0; j < H; j++) for (i = 0; i < B; i++) {
      var q = ((j + ox) & T.KM) * T.KN + ((i + ox) & T.KM), a = i / B - cx, e = (j / B - cy * v), u = a * co - e * si, t = a * si + e * co, r;
      if (wirbel) r = Math.sqrt(u * u * 1.55 + t * t * .8);
      else { var u2 = u - Math.max(0, t) * neig * .55; r = t < 0 ? Math.sqrt(u2 * u2 * 1.25 + t * t * .8) : Math.sqrt(u2 * u2 * 1.25 + t * t * .06); }
      var grund = (v * .60 - t) * .95 + u * u * .5 + .06; /* waagerechte Rillen am unteren Rand */
      var n = Math.min(r, grund), w2 = r - grund; if (Math.abs(w2) < .08) n -= (.08 - Math.abs(w2)) * (.08 - Math.abs(w2)) * 3;
      var ph = (n + (N[q] - .5) * .07) * dicht * 6.283;
      for (m = 0; m < 9; m++) ph += M[m][2] * Math.atan2(j / B - M[m][1], i / B - M[m][0]);
      var el = Math.sqrt(Math.pow((i / B - .5) / .47, 2) + Math.pow((j / H - .5) / .485, 2)) + (N[q] - .5) * .2;
      var ink = (Math.sin(ph) + .15 + (D[q] - .5) * 2.1) * 1.9 + .3 - (F[q] > .70 ? (F[q] - .70) * 6 : 0);
      ink = Math.max(0, Math.min(1, ink)) * Math.max(0, Math.min(1, (1 - el) * 7));
      d[(j * B + i) * 4 + 3] = 235 * ink;
    }
    kk.putImageData(im, 0, 0); k.drawImage(c, x, y, b, h);
  }

  var ST = {
    /* ---------- Wilder Westen, wie ihn der Film erfunden hat ---------- */
    west: { jahr: 1881, schriften: ['ultra', 'sancreek', 'smokum', 'abril', 'goblin', 'arbutus', 'besley7', 'fell', 'league', 'standard4', 'standard7', 'garamond'],
      satz: function (S, D, H, q) {
        var B = 838, x = 81;
        Q.rahmen(S, 34, H, 'kerbe');
        return stapel(S, [
          Z(V(D.kopf, D), ['sancreek', 'ultra', 'smokum', 'abril', 'league'], 170 * q, { B: B, max: 200 * q, feld: 'kopf', treu: .16 }), 15 * q, L('schwell', { B: B }), 13 * q,
          Z(V(D.unter, D), ['smokum', 'sancreek', 'league', 'goblin'], 56 * q, { B: B, max: 66 * q, feld: 'unter', neben: 1.1 }), 20 * q,
          BILD({ B: B, min: D.leer ? 350 : 420, max: 660, quot: .98, breite: 640, rand: 6, innen: true, art: 'stich', seiten: haende }), 21 * q,
          Z(V(D.name, D), ['abril', 'goblin', 'sancreek', 'league', 'smokum'], 80 * q, { B: B, max: 96 * q, feld: 'name' }), 17 * q,
          A(D.alias, 'fell', 37 * q, { B: B, zeilen: 1, feld: 'alias' }), 16 * q,
          A(punkt(D.tat), 'besley7', 33 * q, { B: B, zeilen: 3, feld: 'tat', zl: 1.2 }), 13 * q,
          P(angaben(D, 'standard7', 'standard4', ['gross', 'haar', 'schwach', 'merk', 'zuletzt'], true), 22.5 * q, { B: B * .97, zeilen: 3, zl: 1.26 }), 13 * q, L('fein', { B: B }), 16 * q,
          lohn(D, ['arbutus', 'goblin', 'ultra', 'sancreek', 'smokum'], 94 * q, { B: B, max: 122 * q, feld: 'lohn' }, true), 13 * q,
          A(D.wer, 'smokum', 31 * q, { B: B, zeilen: 1, feld: 'wer' }), 13 * q,
          klein(D, B), 8, druck(D, B)
        ], x, 80, H - 60);
      } },

    /* ---------- Arizona 1881, wie ein Steckbrief wirklich aussah: Handzettel an die Sheriffs, viel Text, höchstens ein eingeklebtes Foto ---------- */
    echt: { jahr: 1881, schriften: ['besley9', 'abril', 'stint', 'league', 'ultra', 'fell', 'standard4', 'standard7', 'garamond'], start: function (D) { return D.mitfoto ? 1.12 : 1.55; },
      satz: function (S, D, H, q) {
        var B = 790, x = 105, foto = D.mitfoto;
        return stapel(S, [
          lohn(D, ['abril', 'besley9', 'ultra', 'league'], 150 * q, { B: B, max: 172 * q, feld: 'lohn' }, true), 17 * q, L('doppel', { B: B }), 18 * q,
          A(D.unter, 'fell', 39 * q, { B: B, zeilen: 2, feld: 'unter' }), 17 * q,
          Z(V(D.name, D), ['besley9', 'ultra', 'abril', 'league', 'stint'], 88 * q, { B: B, max: 106 * q, feld: 'name' }), 17 * q,
          A(D.alias, 'fell', 36 * q, { B: B, zeilen: 1, feld: 'alias' }), foto ? 26 * q : 20 * q,
          foto ? BILD({ B: B, min: 290, max: 430, quot: .78, rand: 0, art: 'abzug', dreh: -.018, passe: 9 }) : null, foto ? 26 * q : null,
          A(punkt(D.tat), 'standard7', 35 * q, { B: B, zeilen: 4, feld: 'tat', zl: 1.24 }), 16 * q, L('schwell', { B: B }), 16 * q,
          P(angaben(D, 'standard7', 'standard4', ['gross', 'haar', 'schwach', 'merk', 'zuletzt']), 29 * q, { B: B, zeilen: 8, a: 'block', zl: 1.3 }), 18 * q,
          faust(D.drahte, 'drahte', 'standard7', 30 * q, B), 18 * q, L('fein', { B: B }), 15 * q,
          A(D.wer, 'besley9', 32 * q, { B: B, zeilen: 1, feld: 'wer' }), 9 * q,
          A(D.ort, 'fell', 27 * q, { B: B, zeilen: 1, feld: 'ort' }), 17 * q,
          klein(D, B), 8, druck(D, B)
        ], x, 74, H - 50);
      } },

    /* ---------- New York 1897: Titelseite einer Extraausgabe ---------- */
    newyork: { jahr: 1897, schriften: ['fraktur', 'bodoni', 'league', 'abril', 'stint', 'standard4', 'standard7', 'fell'],
      satz: function (S, D, H, q) {
        var B = 888, x = 56;
        return stapel(S, [
          DREI(D.nummer, D.extra, D.preis, 'standard7', 17, B), 9,
          Z(langesS(D.blatt, D), ['fraktur'], 70 * q, { B: B, max: 82 * q, sperr: .03, feld: 'blatt' }), 11,
          L('doppel', { B: B }), 7, A(D.ort, 'standard7', 17.5, { B: B, zeilen: 1, feld: 'ort' }), 5, L('fein', { B: B }), 17 * q,
          Z(V(D.kopf, D), ['league', 'stint', 'bodoni'], 104 * q, { B: B, max: 122 * q, feld: 'kopf' }), 13 * q, L('kurz', { B: B }), 13 * q,
          Z(V((D.unter || '{name}').replace('{name}', D.name || ''), D), ['bodoni', 'abril', 'stint', 'league'], 54 * q, { B: B, max: 62 * q, feld: 'name', sperr: .1 }), 12 * q, L('kurz', { B: B }), 11 * q,
          P([[punkt(D.tat), 'standard7', 'tat']], 31 * q, { B: B * .94, zeilen: 4, a: 'pyramide', zl: 1.22 }), 12 * q, L('fein', { B: B }), 12 * q,
          RAUM(500, 0, function (S, x, y, h) { spalten(S, D, x, y, B, h); }), 10, L('fein', { B: B }), 8,
          klein(D, B, 13.6), 6, druck(D, B)
        ].map(function (b) { return b; }), x, 46, H - 40);
      } },

    /* ---------- Bologna 1902: Bodoni, Perlenrahmen, Medaillon ---------- */
    bologna: { jahr: 1902, schriften: ['bodoni', 'diplomata', 'stint', 'abril', 'fell', 'standard4', 'standard7'],
      satz: function (S, D, H, q) {
        var B = 808, x = 96;
        Q.rahmen(S, 30, H, 'perlen');
        return stapel(S, [
          ein(Z(V(D.wer, D), ['bodoni'], 20 * q, { B: B * .8, max: 22 * q, sperr: .4, feld: 'wer' }), B * .1), 18 * q,
          Z(V(D.kopf, D), ['diplomata', 'bodoni', 'abril'], 92 * q, { B: B, max: 116 * q, feld: 'kopf' }), 20 * q, L('welle', { B: B }), 20 * q,
          RAUM(440, 640, function (S, x, y, h) { medaillon(S, D, x, y, B, h, q); }), 20 * q,
          Z(V(D.name, D), ['bodoni', 'stint', 'abril'], 72 * q, { B: B, max: 88 * q, feld: 'name', sperr: .1 }), 17 * q,
          A(D.alias, 'fell', 36 * q, { B: B, zeilen: 1, feld: 'alias' }), 16 * q,
          A(punkt(D.tat), 'standard7', 33 * q, { B: B * .96, zeilen: 4, feld: 'tat', zl: 1.24 }), 15 * q, L('schwell', { B: B }), 16 * q,
          lohn(D, ['abril', 'bodoni', 'stint'], 74 * q, { B: B, max: 92 * q, feld: 'lohn' }, true), 13 * q,
          A(D.drahte, 'fell', 26 * q, { B: B, zeilen: 2, feld: 'drahte' }), 9 * q,
          A(D.ort, 'standard7', 22 * q, { B: B, zeilen: 1, feld: 'ort' }), 15 * q,
          klein(D, B, 14.2), 7, druck(D, B)
        ], x, 84, H - 72);
      } },

    /* ---------- Sachsen 1907: Fraktur auf rötlichem Papier ---------- */
    sachsen: { jahr: 1907, schriften: ['fraktur', 'besley7', 'standard4', 'standard7'],
      satz: function (S, D, H, q) {
        var B = 836, x = 82;
        Q.rahmen(S, 30, H, 'dreifach');
        return stapel(S, [
          Z(langesS(D.kopf, D), ['fraktur'], 132 * q, { B: B, max: 156 * q, min: 40, feld: 'kopf', sperr: .06 }), 12 * q, L('schwell', { B: B }), 16 * q,
          Z(langesS(D.lohn, D), ['fraktur'], 54 * q, { B: B, max: 64 * q, min: 20, feld: 'lohn', neben: 1.25, zier: 'raute', sperr: .04 }), 22 * q,
          RAUM(430, 640, function (S, x, y, h) { liste(S, D, x, y, B, h, q); }), 22 * q,
          A(punkt(D.tat), 'besley7', 33 * q, { B: B, zeilen: 4, feld: 'tat', zl: 1.24 }), 16 * q, L('fein', { B: B }), 14 * q,
          A(D.drahte, 'besley7', 24 * q, { B: B, zeilen: 2, feld: 'drahte' }), 14 * q,
          A(D.ort, 'standard7', 24 * q, { B: B, zeilen: 1, feld: 'ort' }), 7 * q,
          Z(langesS(D.wer, D), ['fraktur'], 27 * q, { B: B, max: 27 * q, sperr: 0, feld: 'wer' }), 16 * q,
          klein(D, B), 8, druck(D, B)
        ], x, 78, H - 62);
      } },

    /* ---------- London 1910: Caslon, Trauerrand, Rasterfoto ---------- */
    london: { jahr: 1910, schriften: ['caslon7', 'caslon4', 'gravitas', 'league', 'abril', 'standard4', 'standard7'],
      satz: function (S, D, H, q) {
        var B = 822, x = 89;
        Q.rahmen(S, 30, H, 'trauer');
        return stapel(S, [
          Z(V(D.kopf, D), ['caslon7'], 60 * q, { B: B, max: 66 * q, sperr: .3, feld: 'kopf' }), 16 * q, L('fein', { B: B }), 16 * q,
          lohn(D, ['gravitas', 'abril', 'league'], 120 * q, { B: B, max: 146 * q, feld: 'lohn' }, true), 17 * q, L('doppel', { B: B }), 20 * q,
          RAUM(450, 660, function (S, x, y, h) { anzeige(S, D, x, y, B, h, q); }), 20 * q, L('fein', { B: B }), 16 * q,
          Z(V(D.name, D), ['caslon7', 'league'], 60 * q, { B: B, max: 72 * q, feld: 'name', sperr: .1 }), 17 * q,
          A(D.alias, 'caslon4', 32 * q, { B: B, zeilen: 1, feld: 'alias' }), 16 * q, L('fein', { B: B }), 14 * q,
          A(D.drahte, 'caslon7', 26 * q, { B: B, zeilen: 2, feld: 'drahte' }), 11 * q,
          A(D.wer, 'caslon7', 23 * q, { B: B, zeilen: 1, feld: 'wer' }), 5 * q, A(D.ort, 'caslon4', 21 * q, { B: B, zeilen: 1, feld: 'ort' }), 15 * q,
          klein(D, B), 8, druck(D, B)
        ], x, 88, H - 74);
      } },

    /* ---------- Paris 1919: Karte des Erkennungsdienstes auf weißem Plakat ---------- */
    paris: { jahr: 1919, schriften: ['bodoni', 'league', 'sechs', 'hand', 'standard4', 'standard7', 'fell'],
      satz: function (S, D, H, q) {
        var B = 850, x = 75;
        return stapel(S, [
          Z(V(D.kopf, D), ['league', 'bodoni', 'sechs'], 104 * q, { B: B, max: 122 * q, feld: 'kopf' }), 15 * q, L('voll', { B: B }), 12 * q,
          Z(V(D.lohn, D), ['bodoni', 'league'], 40 * q, { B: B, max: 46 * q, feld: 'lohn', neben: 1, zier: 'raute' }), 20 * q,
          RAUM(500, 680, function (S, x, y, h) { karte(S, D, x, y, B, h, q); }), 24 * q,
          Z(V(D.name, D), ['bodoni', 'league', 'sechs'], 72 * q, { B: B, max: 90 * q, feld: 'name' }), 17 * q,
          A(D.alias, 'fell', 35 * q, { B: B, zeilen: 1, feld: 'alias' }), 16 * q,
          A(punkt(D.tat), 'standard7', 33 * q, { B: B, zeilen: 4, feld: 'tat', zl: 1.24 }), 14 * q, L('kurz', { B: B }), 14 * q,
          A(D.drahte, 'standard4', 25 * q, { B: B, zeilen: 2, feld: 'drahte' }), 12 * q,
          A(D.wer, 'standard7', 23 * q, { B: B, zeilen: 1, feld: 'wer' }), 5 * q, A(D.ort, 'standard4', 21 * q, { B: B, zeilen: 1, feld: 'ort' }), 15 * q,
          klein(D, B), 8, druck(D, B)
        ], x, 66, H - 48);
      } },

    /* ---------- Chicago 1924: Rundschreiben mit Fingerabdrücken und Schreibmaschine ---------- */
    chicago: { jahr: 1924, schriften: ['league', 'anton', 'elite', 'standard4', 'standard7'],
      satz: function (S, D, H, q) {
        var B = 850, x = 75, zwei = D.zweifotos, sp = (B - 40) / 2, li = [], re = [];
        var zeile = function (i, br) { return D[i] ? P([[D.L[i] + (D.sprache === 'fr' ? '\u00A0:' : ':'), 'elite', i], [D[i], 'elite', i]], 21 * q, { B: br, a: 'links', zl: 1.3, luecke: 1 }) : null; };
        ['gross', 'haar', 'zuletzt'].forEach(function (i) { li.push(zeile(i, sp), 7 * q); }); ['schwach', 'merk'].forEach(function (i) { re.push(zeile(i, sp), 7 * q); });
        var hl = Math.max(Q.hoehe(li), Q.hoehe(re));
        return stapel(S, [
          DREI(D.nummer, '', D.ort, 'elite', 19, B), 10, L('voll', { B: B }), 17 * q,
          Z(V(D.kopf, D), ['anton', 'league'], 128 * q, { B: B, max: 146 * q, sperr: .42, feld: 'kopf' }), 16 * q,
          A(punkt(D.tat), 'elite', 27 * q, { B: B, zeilen: 4, feld: 'tat', zl: 1.3 }), 18 * q,
          RAUM(zwei ? 300 : 350, zwei ? 330 : 560, function (S, x, y, h) { kartei(S, D, x, y, B, h, q); }), 20 * q,
          Z(V(D.name, D), ['league', 'anton'], 70 * q, { B: B, max: 84 * q, feld: 'name', sperr: .1 }), 17 * q,
          A(D.alias, 'elite', 25 * q, { B: B, zeilen: 1, feld: 'alias' }), 16 * q,
          hl ? { h: hl, z: function (S, x, y) { stapel(S, li, x, y, y + hl, { oben: true }); stapel(S, re, x + sp + 40, y, y + hl, { oben: true }); schwarz(S, 'blei', function (k) { k.fillRect(x + sp + 19, y, 1.6, hl); }); } } : null, 16 * q, L('voll', { B: B }), 15 * q,
          lohn(D, ['anton', 'league'], 66 * q, { B: B, max: 80 * q, feld: 'lohn', sperr: .2 }, true), 13 * q,
          A(D.drahte, 'elite', 21 * q, { B: B, zeilen: 2, feld: 'drahte' }), 8 * q, A(D.wer, 'elite', 21 * q, { B: B, zeilen: 1, feld: 'wer' }), 15 * q,
          klein(D, B), 8, druck(D, B)
        ], x, 52, H - 46);
      } }
  };

  /* Vier Spalten, das Bild in der Mitte, rechts unten eine kleine Anzeige */
  function spalten(S, D, x, y, B, h) {
    var l = 22, b = (B - 3 * l) / 4, bb = 2 * b + l, g, bh = Math.min(bb / .92, h - 96), X = [0, 1, 2, 3].map(function (i) { return x + i * (b + l); });
    Q.bild(S, X[1], y, bb, bh, { rand: 1.8, art: 'stich', teilung: 3.2 });
    var un = P([[V(D.name, D), 'standard7', 'name'], [D.alias, 'fell', 'alias']], 17, { B: bb, zeilen: 2 }), y2 = y + bh + 10 + un.h + 8;
    un.z(S, X[1], y + bh + 10);
    var an = inserat(D, b), ha = an ? an.h + 14 : 0, u = y + h;
    var absatz = (D.bericht || []).map(function (t) { return t.replace(/\{name\}/g, D.name || '').replace(/\{alias\}/g, D.alias || ''); });
    /* Schriftgrad so wählen, dass der Bericht die Spalten füllt */
    var sp = [{ x: X[0], y: y, b: b, h: h }, { x: X[1], y: y2, b: b, h: u - y2 }, { x: X[2], y: y2, b: b, h: u - y2 }, { x: X[3], y: y, b: b, h: h - ha }];
    for (g = 19; g > 13.4 && Q.fluss(S, absatz, 'standard4', g, g * 1.2, sp, '', true) < 0; g -= .15);
    /* Auf dem höheren A4-Blatt bleibt Platz: mehr Durchschuss, bis die letzte Spalte voll ist */
    var zh = g * 1.2; if (!D.leer) while (zh < g * 1.42 && Q.fluss(S, absatz, 'standard4', g, zh + .15, sp, '', true) >= 0) zh += .15;
    if (D.leer) schwarz(S, 'blei', function (k) { sp.forEach(function (s) { for (var y3 = s.y + 30; y3 < s.y + s.h; y3 += 30) k.fillRect(s.x, y3, s.b, 1.1); }); });
    else Q.fluss(S, absatz, 'standard4', g, zh, sp, D.weiter);
    if (an) an.z(S, X[3], u - an.h);
    schwarz(S, 'blei', function (k) { k.fillRect(X[1] - l / 2 - .6, y, 1.2, h); k.fillRect(X[3] - l / 2 - .6, y, 1.2, h); k.fillRect(X[2] - l / 2 - .6, y2, 1.2, u - y2); });
  }
  function inserat(D, b) {
    if (!D.inserat) return null;
    var i = b - 26, t = [A(V(D.inserat[0], D), 'standard7', 15, { B: i, zeilen: 2 }), 7, Z(V(D.inserat[1], D), ['abril'], 21, { B: i, max: 24 }), 8, A(D.inserat[2], 'standard4', 13.4, { B: i, zeilen: 8, zl: 1.2 }), 8, A(D.inserat[3], 'standard7', 15.5, { B: i, zeilen: 1 })], h = Q.hoehe(t) + 28;
    return { h: h, z: function (S, x, y) { schwarz(S, 'blei', function (k) { k.lineWidth = 3; k.strokeRect(x + 1.5, y + 1.5, b - 3, h - 3); k.lineWidth = 1; k.strokeRect(x + 6, y + 6, b - 12, h - 12); }); stapel(S, t, x + 13, y + 14, y + h - 8, { oben: true }); } };
  }
  /* Ovales Medaillon mit vier Angaben in den Ecken */
  function medaillon(S, D, x, y, B, h, q) {
    var b = h * .77, bx = x + (B - b) / 2, br = (B - b) / 2 + b * .055;
    Q.bild(S, bx, y, b, h, { oval: true, rand: 6, art: 'stich', teilung: 3.3 });
    [['gross', 0, 0], ['haar', 0, 1], ['schwach', 1, 0], ['merk', 1, 1]].forEach(function (e) {
      var i = e[0]; if (!D[i]) return;
      var t = D.leer ? [A(V(D.L[i], D), 'standard7', 16 * q, { B: br, zeilen: 2 }), 34, L('fein', { B: br }), 32, L('fein', { B: br })] : [A(V(D.L[i], D), 'standard7', 16 * q, { B: br, zeilen: 2, feld: i }), 7 * q, A(D[i], 'fell', 27 * q, { B: br, zeilen: 5, feld: i, zl: 1.12 })], hh = Q.hoehe(t);
      if (hh > h * .42) S.zueng = true;
      var X = e[1] ? x + B - br : x, Y = e[2] ? y + h - hh - 4 : y + 4;
      stapel(S, t, X, Y, Y + hh + 1, { oben: true });
      schwarz(S, 'blei', function (k) { var m = X + br / 2, yy = e[2] ? Y - 17 : Y + hh + 15; Q.raute(k, m, yy, 9, 5); k.fillRect(m - 48, yy - .7, 32, 1.4); k.fillRect(m + 16, yy - .7, 32, 1.4); });
    });
  }
  /* Bild links, Beschreibung als Liste rechts */
  function liste(S, D, x, y, B, h, q) {
    var b = Math.min(h * .8, B * .5), l = 30, br = B - b - l, X = x + b + l, t;
    Q.bild(S, x, y, b, h, { rand: 4, innen: true, art: 'raster', zelle: 3.7 });
    t = [Z(D.name, ['fraktur'], 48 * q, { B: br, max: 60 * q, min: 24 * q, feld: 'name', sperr: .02 }), 9 * q, A(D.alias, 'standard7', 25 * q, { B: br, zeilen: 2, feld: 'alias' }), 16 * q];
    ['gross', 'haar', 'schwach', 'merk', 'zuletzt'].forEach(function (i) { if (D[i]) t.push(L('fein', { B: br }), 9 * q, P([[langesS(D.L[i], D) + (D.sprache === 'fr' ? '\u00A0:' : ':'), 'fraktur', i], [punkt(D[i]), 'besley7', i]], 25 * q, { B: br, a: 'links', zeilen: 4, zl: 1.18 }), 9 * q); });
    t.push(L('fein', { B: br }));
    if (!stapel(S, t, X, y, y + h, { dehn: 1.2 })) S.zueng = true;
  }
  /* London: Text links, Rasterfoto rechts */
  function anzeige(S, D, x, y, B, h, q) {
    var b = Math.min(h * .76, B * .5), l = 28, br = B - b - l, t;
    Q.bild(S, x + B - b, y, b, h, { rand: 3, art: 'raster', zelle: 4.2 });
    t = [A(punkt(D.tat), 'caslon7', 33 * q, { B: br, a: 'links', feld: 'tat', zl: 1.2 }), 16 * q, ein(L('kurz', { B: 110 }), 0), 14 * q];
    ['gross', 'haar', 'schwach', 'merk', 'zuletzt'].forEach(function (i) { if (D[i]) t.push(P([[V(D.L[i], D) + (D.sprache === 'fr' ? '\u00A0:' : '.'), 'caslon7', i], [punkt(D[i]), 'caslon4', i]], 22.5 * q, { B: br, a: 'links', zl: 1.24 }), 8 * q); });
    if (!stapel(S, t, x, y, y + h, { dehn: 1.3 })) S.zueng = true;
  }
  /* Karte des Erkennungsdienstes: Maße, Foto, Handschrift */
  function karte(S, D, x, y, B, h, q) {
    var r = T.wuerfel(T.streu((D.name || '') + 'maße')), z = function (a, b) { return (a + r() * (b - a)); }, komma = function (v) { return v.toFixed(1).replace('.', ','); };
    var M = [['Taille', '1 m ' + Math.round(z(48, 84))], ['Voûte', String(Math.round(z(1, 9)))], ['Enverg.', '1 m ' + Math.round(z(46, 88))], ['Buste', '0,' + Math.round(z(82, 96))], ['Tête long.', komma(z(17.4, 19.8))], ['Tête larg.', komma(z(14.4, 16.2))], ['Oreille dr.', komma(z(5.4, 6.9))], ['Pied g.', komma(z(23.4, 28.2))], ['Médius g.', komma(z(10.4, 12.3))], ['Coudée g.', komma(z(41, 48.8))]];
    var X = x + 6, Y = y + 4, b = B - 12, hh = h - 8, i, p = 20, tb = b - 2 * p, zh = 50, ty = Y + 44, fy = ty + 2 * zh + 18, fh = Y + hh - p - fy, zwei = D.zweifotos, fb = zwei ? Math.min(fh * .74, tb * .31) : Math.min(fh * .76, tb * .45);
    if (!D.leer) S.befehle.push({ e: 'auf', z: function (k, s) { k.save(); k.shadowColor = 'rgba(40,28,12,.42)'; k.shadowBlur = 10 * s; k.shadowOffsetY = 4 * s; k.shadowOffsetX = 2 * s; k.fillStyle = '#e6d6ae'; k.fillRect(X, Y, b, hh); k.restore(); } });
    schwarz(S, 'blei', function (k) {
      k.lineWidth = 1.4; k.strokeRect(X + p - 8, Y + p - 8, b - 2 * p + 16, hh - 2 * p + 16);
      k.font = Q.font('standard7', 17); k.textAlign = 'center'; k.fillText('OBSERVATIONS ANTHROPOMÉTRIQUES', X + b / 2, Y + 33); k.textAlign = 'left';
      k.fillRect(X + p, ty, tb, 1.4); k.fillRect(X + p, ty + zh, tb, 1); k.fillRect(X + p, ty + 2 * zh, tb, 1.4);
      for (i = 1; i < 5; i++) k.fillRect(X + p + tb * i / 5, ty, 1, 2 * zh);
      k.font = Q.font('standard4', 13.5); M.forEach(function (m, j) { k.fillText(m[0], X + p + 6 + (j % 5) * tb / 5, ty + 16 + (j > 4 ? zh : 0)); });
    });
    if (!D.leer) S.befehle.push({ e: 'tinte', z: function (k) { k.fillStyle = 'rgba(30,34,66,.92)'; k.font = Q.font('hand', 31); k.textAlign = 'right'; M.forEach(function (m, j) { k.save(); k.translate(X + p - 9 + (j % 5 + 1) * tb / 5, ty + 41 + (j > 4 ? zh : 0)); k.rotate(-.02); k.fillText(m[1], 0, 0); k.restore(); }); k.textAlign = 'left'; } });
    Q.bild(S, X + p + 4, fy + 4, fb, fh - 8, { rand: 0, art: 'abzug', toenung: 'silber', passe: 5, dreh: .006 });
    if (zwei) Q.bild(S, X + p + fb + 22, fy + 4, fb, fh - 8, { rand: 0, art: 'abzug', toenung: 'silber', passe: 5, dreh: -.008, nr: 1 });
    var lx = X + p + (zwei ? 2 * fb + 48 : fb + 36), lb = X + b - p - lx, ids = ['name', 'gross', 'haar', 'schwach', 'merk', 'zuletzt'].filter(function (i) { return D[i]; }), teile = [];
    var lw = Math.max.apply(null, ids.map(function (i) { return Q.lang(D.L[i], 'standard4'); })) * 15 + 12;
    ids.forEach(function (i) {
      var st = A(D.L[i], 'standard4', 15, { B: lw, a: 'links', zeilen: 1, feld: D.leer ? '' : i }), ha = A(D[i], 'hand', 33 * Math.min(1, q), { B: lb - lw, a: 'links', zeilen: 3, feld: i, ebene: 'tinte', farbe: 'rgba(30,34,66,.92)', zl: .96 });
      teile.push({ h: ha.h + 13, z: function (S, x, y) { st.z(S, x, y + Q.kap('hand') * ha.g - Q.kap('standard4') * 15 + 3); ha.z(S, x + lw, y + 3); schwarz(S, 'blei', function (k) { for (var p = 0; p < lb; p += 5) k.fillRect(x + p, y + ha.h + 6, 2, 1.3); }); } }, 7);
    });
    if (!stapel(S, teile, lx, fy + 6, fy + fh - 2, { dehn: .9 })) S.zueng = true;
  }
  /* Karteifotos mit Nummerntafel und Fingerabdrücken */
  function kartei(S, D, x, y, B, h, q) {
    var saat = T.streu(V(D.name, D) || 'X'), nr = 'C-' + (4000 + saat % 5900), zwei = D.zweifotos, FE = D.finger || ['', '', '', '', ''], i;
    var th = 54, l = 10, b = zwei ? Math.min(h * .84, (B - 226 - 2 * l) / 2) : Math.min(h * .88, B * .56), n = zwei ? 2 : 1;
    var foto = function (X, text, nr2) {
      var t = { x: X + b / 2 - 92, y: y + h - th - 12, b: 184, h: th };
      Q.bild(S, X, y, b, h, { rand: 3, art: 'raster', zelle: 4.2, nr: nr2, frei: [t], platte: 'film' });
      schwarz(S, 'blei', function (k) { if (D.leer) { k.lineWidth = 1.6; k.strokeRect(t.x, t.y, t.b, t.h); return; } k.fillRect(t.x, t.y, t.b, t.h); k.save(); k.globalCompositeOperation = 'destination-out'; k.lineWidth = 1.6; k.strokeRect(t.x + 5, t.y + 5, t.b - 10, t.h - 10); k.font = Q.font('league', 38); k.textAlign = 'center'; k.fillText(text, t.x + t.b / 2, t.y + th / 2 + 38 * Q.kap('league') / 2); k.restore(); k.textAlign = 'left'; });
    };
    foto(x, nr, 0); if (zwei) foto(x + b + l, String(D.jahr || '1924'), 1);
    var X = x + n * (b + l) + 4, br = x + B - X, zb = (br - 6) / 2, zh = (h - 12) / 3;
    [0, 1, 2, 3, 4].forEach(function (i) {
      var x0 = X + (i % 2) * (zb + 6), y0 = y + Math.floor(i / 2) * (zh + 6);
      schwarz(S, 'blei', function (k, s) { k.lineWidth = 1.4; k.strokeRect(x0, y0, zb, zh); k.font = Q.font('elite', 12.5); k.fillText((i + 1) + ' ' + FE[i], x0 + 6, y0 + 15); if (D.leer) return; var ph = zh - 24, pb = Math.min(ph * .82, zb - 10); ph = pb / .82; abdruck(k, s, x0 + (zb - pb) / 2, y0 + 20 + (zh - 24 - ph) / 2, pb, ph, saat % 9973 + i * 131); });
    });
    var ax = X + zb + 6, ay = y + 2 * (zh + 6), kl = zh > 105;
    var u = Math.min(1, zh / 118), t = [kl ? A(D.L.akte, 'elite', 12.5, { B: zb - 10, zeilen: 1 }) : null, 8 * u, Z(nr, ['league'], 32 * u, { B: zb - 14, max: 36 * u, ebene: 'blei' }), 8 * u, A((saat % 28 + 4) + ' O ' + (saat % 25 + 2) + ' U', 'elite', 15 * u, { B: zb - 10 }), 1, L('fein', { B: zb - 10 }), 4 * u, A((saat % 17 + 1) + ' R ' + (saat % 13 + 3) + ' OI', 'elite', 15 * u, { B: zb - 10 })];
    schwarz(S, 'blei', function (k) { k.lineWidth = 1.4; k.strokeRect(ax, ay, zb, zh); if (D.leer) { k.font = Q.font('elite', 12.5); k.fillText(D.L.akte, ax + 6, ay + 15); } });
    if (D.leer) return;
    stapel(S, t, ax + 5, ay + 5, ay + zh - 5, { mitte: true });
  }
  w.TFStile = ST;
})(window);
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
  function blob(c, art, q) { return new Promise(function (gut, schlecht) { c.toBlob(function (b) { b ? gut(b) : schlecht(new Error('leer')); }, art, q); }); }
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
})(window);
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
