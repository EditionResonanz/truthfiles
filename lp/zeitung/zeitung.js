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
})(typeof window === 'undefined' ? self : window);
/* Die Rotationspresse: Das Gemälde läuft an, bedruckt die Papierbahn, dann dreht sich das fertige Blatt aus dem Dunkel wie im alten Kino.
   Maße in Bildpunkten des Gemäldes (1600 x 900). Dieselben Zeichner malen die Seite, die Vorschau und den Film. Alle Geräusche sind gerechnet. */
(function (w) {
  'use strict';
  var OBEN = 140, UNTEN = 785, KNICK = 460, X0 = 570, BR = 460, BAHN = 439;
  var LI = [[140, 598], [200, 595], [300, 590], [400, 584], [460, 580], [700, 579], [785, 578]], RE = [[140, 1002], [200, 1005], [300, 1010], [400, 1016], [460, 1019], [700, 1021], [785, 1024]];
  var RAEDER = [264, 156, 1081, 724], LAMPEN = [[357, 292, 70], [1232, 292, 70], [1415, 245, 110], [183, 240, 90]];
  function bei(L, y) { for (var i = 1; i < L.length; i++) if (y <= L[i][0]) { var a = L[i - 1], b = L[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return L[L.length - 1][1]; }
  /* Oben kippt die Bahn nach hinten, dort liegen die Zeilen enger. WEG: wie weit die Bahn bis zur Höhe y schon gelaufen ist */
  var WEG = (function () { var a = [0], y; for (y = OBEN; y < UNTEN; y++) a.push(a[a.length - 1] + (y < KNICK ? BAHN / (bei(RE, y) - bei(LI, y)) / .95 : 1)); return a; })();
  function weg(y) { return WEG[Math.round(y) - OBEN]; }
  var ANFANG = 171, RUHE = weg(ANFANG);   // so steht die Bahn still: die Seite beginnt gleich unter der oberen Walze
  function klemm(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function leinwand(b, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b)); c.height = Math.max(1, Math.round(h)); return c; }

  /* Bahn aus einer gedruckten Seite (weißes Papier). Unten hängt der Anfang der nächsten Seite an, damit kein Streifen über die Naht läuft */
  function bahn(seite, H) {
    var b = seite.width, h = b * H / 1000, zu = Math.ceil(b * .06), c = leinwand(b, h + zu), k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(seite, 0, 0, b, h); k.drawImage(seite, 0, 0, seite.width, seite.height * zu / h, 0, h, b, zu);
    /* Dieselbe Bahn in voller Fahrt: nur noch graue Schlieren */
    var s = leinwand(b / 2, c.height / 2), ks = s.getContext('2d'), n = 26, i, sh = s.height, d; ks.imageSmoothingQuality = 'high';
    for (i = 0; i < n; i++) { d = (i / (n - 1) - .5) * b * .125; ks.globalAlpha = 1 / (i + 1); ks.drawImage(c, 0, d, s.width, sh); ks.drawImage(c, 0, d + (d < 0 ? h / 2 : -h / 2), s.width, sh); }
    return { c: c, s: s, b: b, h: h, p: BAHN * H / 1000 };
  }
  /* Zeichnet die Bahn in ein eigenes Blatt (Ausschnitt X0, OBEN, BR x 645). o: Versatz, v: 0 steht, 1 volle Fahrt */
  function bahnbild(T, ziel, o, v) {
    var k = ziel.getContext('2d'), f = ziel.width / BR, y, st = v > .1 ? 16 : 5; k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.fillStyle = '#fff'; k.fillRect(0, 0, ziel.width, ziel.height); k.setTransform(f, 0, 0, f, -X0 * f, -OBEN * f); k.imageSmoothingQuality = 'high';
    function lage(q, qh, alpha) {   // q: Bild der Bahn, qh: Höhe einer Seite darin
      k.globalAlpha = alpha; for (y = OBEN; y < UNTEN; y += st) { var y1 = Math.min(UNTEN, y + st), a = weg(y) - RUHE + o, l = weg(y1) - weg(y), s = (a % T.p + T.p) % T.p / T.p * qh, m = (y + y1) / 2, x = bei(LI, m); k.drawImage(q, 0, s, q.width, l / T.p * qh, x, y, bei(RE, m) - x, y1 - y + .6); }
    }
    var u = klemm(v * 1.7, 0, 1); if (u < 1) lage(T.c, T.h, 1); if (u > 0) lage(T.s, T.s.height * T.h / T.c.height, u); k.globalAlpha = 1; return ziel;
  }
  /* Das ganze Gemälde mit laufender Maschine. A: {bild, raeder, T, W}, z: {o, v, t} */
  function szene(k, A, z) {
    k.imageSmoothingQuality = 'high'; k.drawImage(A.bild, 0, 0, 1600, 900);
    if (z.v > .02 && A.raeder) { k.globalAlpha = klemm(z.v * 1.8, 0, 1) * (.95 + .05 * Math.sin(z.t * 61)); k.drawImage(A.raeder, RAEDER[0], RAEDER[1], RAEDER[2], RAEDER[3]); k.globalAlpha = 1; }
    if (A.T) { bahnbild(A.T, A.W, z.o, z.v); k.globalCompositeOperation = 'multiply'; k.drawImage(A.W, X0, OBEN, BR, UNTEN - OBEN); k.globalCompositeOperation = 'source-over'; }
    k.globalCompositeOperation = 'lighter'; LAMPEN.forEach(function (l, i) { var a = (.10 + .05 * Math.sin(z.t * (7 + i * 1.7) + i * 2) + .04 * Math.sin(z.t * 23 + i)) * (.5 + z.v * .5), g = k.createRadialGradient(l[0], l[1], 2, l[0], l[1], l[2]); g.addColorStop(0, 'rgba(255,176,92,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,140,50,0)'); k.fillStyle = g; k.fillRect(l[0] - l[2], l[1] - l[2], 2 * l[2], 2 * l[2]); }); k.globalCompositeOperation = 'source-over';
  }
  /* Tempo der Presse zur Zeit t: läuft an und bleibt in Fahrt. Rückgabe [Tempo 0..1, gelaufener Weg] */
  var FAHRT = 2600;
  function tempo(t, an) { an = an || 1.1; if (t <= 0) return [0, 0]; var p = Math.min(1, t / an), v = p * p * (3 - 2 * p), s = an * (p * p * p - p * p * p * p / 2); return [v, FAHRT * (t > an ? an / 2 + t - an : s)]; }
  function zittern(t, v) { return [Math.sin(t * 71) * .9 * v + Math.sin(t * 113) * .5 * v, Math.sin(t * 83 + 1) * 1.1 * v]; }

  /* ---------- Das Blatt dreht sich aus dem Dunkel ---------- */
  var DREH = 1.35, WINKEL = -.032;
  function lage(t) {   // Größe und Winkel zur Zeit t
    var p = klemm(t / DREH, 0, 1), e = 1 - Math.pow(1 - p, 2.3), n = t - DREH; return { g: .015 + .985 * Math.pow(e, 1.5) + (n > 0 ? .03 * Math.exp(-n * 9) * Math.cos(n * 34) : 0), w: WINKEL - (1 - e) * Math.PI * 7 };
  }
  /* k zeichnet in Bildpunkten der Fläche B x H. A: {dunkel, blatt, klein}, r: {x, y, b, h} Lage des fertigen Blatts, t: Zeit seit dem Auftritt */
  function wirbel(k, B, H, A, r, t, o) {
    o = o || {}; k.globalAlpha = 1; k.fillStyle = '#070504'; k.fillRect(0, 0, B, H);
    if (A.dunkel) { var f = Math.max(B / A.dunkel.width, H / A.dunkel.height) * 1.08; k.globalAlpha = .30 * klemm(1.25 - t * .35, .62, 1); k.imageSmoothingQuality = 'high'; k.drawImage(A.dunkel, (B - A.dunkel.width * f) / 2, (H - A.dunkel.height * f) / 2, A.dunkel.width * f, A.dunkel.height * f); k.globalAlpha = 1; }
    if (t > 0) {
      var n = t < DREH ? 12 : 1, cx = r.x + r.b / 2, cy = r.y + r.h / 2, i, q, L = lage(t), stoss = t > DREH ? Math.exp(-(t - DREH) * 11) * Math.sin((t - DREH) * 60) * B * .006 : 0, zoom = o.zoom || 1, fx = o.fx === undefined ? .5 : o.fx, fy = o.fy === undefined ? .5 : o.fy;
      for (i = 0; i < n; i++) {
        q = i ? lage(Math.max(0, t - i * .0022)) : L; k.save(); k.translate(cx + stoss, cy + stoss * .6); k.rotate(q.w); k.scale(q.g * zoom, q.g * zoom); k.translate(-r.b * (fx - .5) * (1 - 1 / zoom), -r.h * (fy - .5) * (1 - 1 / zoom));
        if (!i) { k.fillStyle = 'rgba(0,0,0,.34)'; [[.012, .02], [.02, .034], [.03, .05]].forEach(function (s) { k.fillRect(-r.b / 2 + r.b * s[0] - r.b * .008, -r.h / 2 + r.b * s[1] - r.b * .004, r.b * 1.016, r.h * 1.008); }); }
        k.globalAlpha = 1 / (i + 1); k.imageSmoothingQuality = 'high'; k.drawImage(n > 1 && A.klein ? A.klein : A.blatt, -r.b / 2, -r.h / 2, r.b, r.h); k.restore();
      }
      k.globalAlpha = 1; var bl = t - DREH - .12; if (bl > 0 && bl < .7 && !o.ohneblitz) { k.fillStyle = 'rgba(255,250,238,' + (.92 * Math.exp(-bl * 8.5)).toFixed(3) + ')'; k.fillRect(0, 0, B, H); }
    }
    var g = k.createRadialGradient(B / 2, H / 2, Math.min(B, H) * .35, B / 2, H / 2, Math.hypot(B, H) * .56); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + (t > DREH ? .5 : .75) + ')'); k.fillStyle = g; k.fillRect(0, 0, B, H);
  }

  /* ---------- Geräusche, alle gerechnet ---------- */
  var KL = null;
  function klang() { if (KL) return KL; var A = w.AudioContext || w.webkitAudioContext; if (!A) return null; try { KL = new A(); } catch (e) { return null; } return KL; }
  function rausch(a, s) { var n = Math.round(a.sampleRate * s), p = a.createBuffer(1, n, a.sampleRate), d = p.getChannelData(0), i, x = 1234567; for (i = 0; i < n; i++) { x = Math.imul(x, 1103515245) + 12345 | 0; d[i] = x / 2147483648; } return p; }
  function spiele(a, b, t, s) { var q = a.createBufferSource(); q.buffer = b; q.start(t, 0, s); return q; }
  function huelle(a, t, P) { var g = a.createGain(); g.gain.setValueAtTime(P[0][1], t + P[0][0]); P.slice(1).forEach(function (p) { g.gain.linearRampToValueAtTime(p[1], t + p[0]); }); return g; }
  function filter(a, art, f, q) { var k = a.createBiquadFilter(); k.type = art; k.frequency.value = f; if (q) k.Q.value = q; return k; }
  /* Presse von t bis t + s: Rumpeln, Schläge der Walzen, Rauschen des Papiers. an: Anlauf in Sekunden */
  function tonpresse(a, z, t, s, an) {
    an = an || 1.1; var ra = rausch(a, 2), g = huelle(a, t, [[0, 0], [an * .6, .5], [an, .8], [s - .25, .8], [s, 0]]), q, i; g.connect(z);
    q = a.createBufferSource(); q.buffer = ra; q.loop = true; q.start(t); q.stop(t + s + .05); var tief = filter(a, 'lowpass', 190, .7), gt = a.createGain(); gt.gain.value = 1.1; q.connect(tief).connect(gt).connect(g);
    q = a.createBufferSource(); q.buffer = ra; q.loop = true; q.start(t, .7); q.stop(t + s + .05); var pa = filter(a, 'bandpass', 3600, .6), gp = a.createGain(); gp.gain.setValueAtTime(0, t); gp.gain.linearRampToValueAtTime(.055, t + an); q.connect(pa).connect(gp).connect(g);
    var o = a.createOscillator(), go = a.createGain(), fo = filter(a, 'lowpass', 420, 2); o.type = 'sawtooth'; o.frequency.setValueAtTime(24, t); o.frequency.exponentialRampToValueAtTime(74, t + an); go.gain.value = .085; o.connect(fo).connect(go).connect(g); o.start(t); o.stop(t + s + .05);
    /* Schläge: anfangs langsam, dann gleichmäßig */
    var u = .02, n = 0; while (u < s - .08) {
      var p = Math.min(1, u / an), v = p * p * (3 - 2 * p), ab = 1 / (2.2 + 7.4 * v), l = n % 2 ? .75 : 1, T0 = t + u, h = huelle(a, T0, [[0, 0], [.003, .62 * l], [.05, .12 * l], [.1, 0]]), b1 = spiele(a, ra, T0, .12), k1 = filter(a, 'bandpass', n % 2 ? 1250 : 820, 1.6); b1.connect(k1).connect(h).connect(g);
      var d = a.createOscillator(), hd = huelle(a, T0, [[0, 0], [.004, .55 * l], [.09, 0]]); d.frequency.setValueAtTime(130, T0); d.frequency.exponentialRampToValueAtTime(52, T0 + .08); d.connect(hd).connect(g); d.start(T0); d.stop(T0 + .11);
      if (n % 4 === 3) { var m = a.createOscillator(), hm = huelle(a, T0, [[0, 0], [.002, .05], [.16, 0]]); m.type = 'triangle'; m.frequency.value = 2140; m.connect(hm).connect(g); m.start(T0); m.stop(T0 + .18); }
      u += ab / 2; n++;
    }
  }
  /* Das Blatt wirbelt heran: Luftzug im Takt der Drehung, dann der Aufschlag und der Blitz */
  function tonwirbel(a, z, t, ohneblitz) {
    var ra = rausch(a, 2), N = 60, K = new Float32Array(N + 1), FR = new Float32Array(N + 1), i; for (i = 0; i <= N; i++) { var L = lage(i / N * DREH); K[i] = (.10 + .34 * Math.pow(Math.abs(Math.sin(L.w)), 1.4)) * Math.pow(L.g, .7); FR[i] = 380 + 1500 * L.g * (.6 + .4 * Math.abs(Math.sin(L.w))); } K[N] = 0;
    var q = a.createBufferSource(); q.buffer = ra; q.loop = true; q.start(t); q.stop(t + DREH + .02); var f = filter(a, 'bandpass', 500, .9), g = a.createGain(); g.gain.setValueAtTime(0, t); try { g.gain.setValueCurveAtTime(K, t + .001, DREH - .01); f.frequency.setValueCurveAtTime(FR, t + .001, DREH - .01); } catch (e) {} q.connect(f).connect(g).connect(z);
    var T1 = t + DREH, o = a.createOscillator(), h = huelle(a, T1, [[0, 0], [.004, .95], [.12, .3], [.28, 0]]); o.frequency.setValueAtTime(150, T1); o.frequency.exponentialRampToValueAtTime(42, T1 + .2); o.connect(h).connect(z); o.start(T1); o.stop(T1 + .3);
    var b = spiele(a, ra, T1, .2), hb = huelle(a, T1, [[0, 0], [.002, .5], [.035, .12], [.16, 0]]); b.connect(filter(a, 'lowpass', 2400, .5)).connect(hb).connect(z);
    if (ohneblitz) return; var T2 = T1 + .12, c = spiele(a, ra, T2, .3), hc = huelle(a, T2, [[0, 0], [.003, .34], [.04, .12], [.24, 0]]); c.connect(filter(a, 'highpass', 1500, .6)).connect(hc).connect(z);
  }

  /* ---------- Film: 9 zu 16, mit Ton ---------- */
  var PLAN = { presse: 2.7, dunkel: .35, ende: 8.4 };
  /* Ein Bild des Films zur Zeit t. A: {bild, raeder, T, W, dunkel, blatt, klein}, F: {ruf, schrift, fuss, zoomauf {x, y}} */
  function filmbild(k, B, H, A, F, t) {
    var P = PLAN.presse, g; k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = 'source-over';
    if (t < P + PLAN.dunkel) {
      var T = tempo(t + .12, 1), z = zittern(t, T[0]), f = B / 690 * (1 + t * .035), my = H * .53; k.fillStyle = '#070504'; k.fillRect(0, 0, B, H); k.save(); k.translate(B / 2 + z[0] * f, my + z[1] * f); k.scale(f, f); k.translate(-800, -455); szene(k, A, { o: -T[1], v: T[0], t: t }); k.restore();
      var y0 = my - 455 * f, y1 = my + 445 * f; g = k.createLinearGradient(0, y0 - 1, 0, y0 + H * .17); g.addColorStop(0, '#070504'); g.addColorStop(1, 'rgba(7,5,4,0)'); k.fillStyle = g; k.fillRect(0, 0, B, y0 + H * .17); g = k.createLinearGradient(0, y1 - H * .15, 0, y1 + 1); g.addColorStop(0, 'rgba(7,5,4,0)'); g.addColorStop(1, '#070504'); k.fillStyle = g; k.fillRect(0, y1 - H * .15, B, H);
      if (y0 > 0) { k.fillStyle = '#070504'; k.fillRect(0, 0, B, y0); }
      /* Titel wie im Stummfilm, leicht zitternd */
      var N = F.ruf, gr = H * .06, br; k.font = gr + 'px ' + F.schrift; br = Math.max.apply(null, N.map(function (x) { return k.measureText(x).width; })); if (br > B * .86) { gr *= B * .86 / br; k.font = gr + 'px ' + F.schrift; } k.textAlign = 'center'; k.textBaseline = 'alphabetic'; k.fillStyle = 'rgba(238,228,210,' + (.93 + .07 * Math.sin(t * 47)).toFixed(3) + ')'; N.forEach(function (x, i) { k.fillText(x, B / 2 + Math.sin(t * 19) * .6, H * (N.length > 1 ? .075 : .1) + i * gr * 1.12); });
      var ein = 1 - klemm(t / .35, 0, 1), aus = klemm((t - P) / PLAN.dunkel, 0, 1); if (ein || aus) { k.fillStyle = 'rgba(7,5,4,' + Math.max(ein, aus) + ')'; k.fillRect(0, 0, B, H); } return;
    }
    var u = t - P - PLAN.dunkel, v = A.blatt.height / A.blatt.width, b = Math.min(B * .86, H * .84 / v), h = b * v, zu = klemm((u - DREH - .5) / 3.4, 0, 1), e = zu * zu * (3 - 2 * zu); wirbel(k, B, H, A, { x: (B - b) / 2, y: (H - h) / 2 - H * .012, b: b, h: h }, u, { zoom: 1 + e * .065, fx: .5, fy: F.fy === undefined ? .2 : F.fy });
    if (u > DREH + .4) { k.globalAlpha = klemm((u - DREH - .4) * 2, 0, 1); k.font = H * .0185 + 'px ' + F.schrift2; k.textAlign = 'center'; k.fillStyle = '#c9a25c'; k.shadowColor = '#000'; k.shadowBlur = 8; k.fillText(F.fuss, B / 2, H * .985); k.shadowBlur = 0; k.globalAlpha = 1; }
  }
  function filmart() { var M = w.MediaRecorder; if (!M || !M.isTypeSupported || !HTMLCanvasElement.prototype.captureStream) return null; var L = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/mp4;codecs=avc1.4D401F,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']; for (var i = 0; i < L.length; i++) if (M.isTypeSupported(L[i])) return L[i]; return null; }
  /* Nimmt den Film auf, in Echtzeit. o: {c Leinwand, ton: hörbar} */
  function film(A, F, o) {
    return new Promise(function (gut, schlecht) {
      var c = o.c, k = c.getContext('2d'), art = filmart(), a = klang(), S, R, teile = [], t0 = 0, aus = false; if (!art) return schlecht(new Error('kein Film')); filmbild(k, c.width, c.height, A, F, 0); S = c.captureStream(30);
      if (a) { try { a.resume(); var z = a.createMediaStreamDestination(), m = a.createGain(), be = a.createDynamicsCompressor(); m.gain.value = .8; be.threshold.value = -9; be.ratio.value = 8; m.connect(be); be.connect(z); if (o.ton) be.connect(a.destination); var T0 = a.currentTime + .15; tonpresse(a, m, T0, PLAN.presse + PLAN.dunkel, 1); tonwirbel(a, m, T0 + PLAN.presse + PLAN.dunkel); z.stream.getAudioTracks().forEach(function (s) { S.addTrack(s); }); } catch (e) {} }
      R = new w.MediaRecorder(S, { mimeType: art, videoBitsPerSecond: 7e6, audioBitsPerSecond: 128e3 }); R.ondataavailable = function (e) { if (e.data && e.data.size) teile.push(e.data); }; R.onerror = function (e) { aus = true; schlecht(e.error || new Error('Aufnahme')); };
      /* Fenster verlassen oder Bildschirm aus: Aufnahme und Ton anhalten, danach ohne Lücke weiter */
      var fort = 0, blick = function () { if (aus) return; if (document.hidden) { if (!fort) { fort = performance.now(); if (R.state === 'recording') R.pause(); if (a) a.suspend(); } } else if (fort) { if (t0) t0 += performance.now() - fort; fort = 0; if (a) a.resume(); if (R.state === 'paused') R.resume(); } }; document.addEventListener('visibilitychange', blick);
      R.onstop = function () { document.removeEventListener('visibilitychange', blick); S.getTracks().forEach(function (s) { s.stop(); }); if (aus) return; var b = new Blob(teile, { type: art.split(';')[0] }); if (b.size < 20000) schlecht(new Error('leer')); else gut({ b: b, art: art.indexOf('mp4') > 0 ? 'mp4' : 'webm' }); };
      R.start(500); (function lauf(j) { if (aus) return; if (fort) return requestAnimationFrame(lauf); if (!t0) t0 = j + 150; var t = (j - t0) / 1000; if (o.halt && o.halt()) { aus = true; R.stop(); return schlecht(new Error('abgebrochen')); } filmbild(k, c.width, c.height, A, F, Math.max(0, Math.min(PLAN.ende, t))); if (o.schritt) o.schritt(klemm(t / PLAN.ende, 0, 1)); if (t < PLAN.ende + .1) requestAnimationFrame(lauf); else R.stop(); })(performance.now());
    });
  }
  w.TFPresse = { X0: X0, OBEN: OBEN, BR: BR, HOCH: UNTEN - OBEN, bahn: bahn, bahnbild: bahnbild, szene: szene, tempo: tempo, zittern: zittern, wirbel: wirbel, DREH: DREH, WINKEL: WINKEL, klang: klang, tonpresse: tonpresse, tonwirbel: tonwirbel, filmbild: filmbild, film: film, filmart: filmart, PLAN: PLAN, leinwand: leinwand };
})(window);
/* Eigene Zeitung (tools/themen.py zeitung()): Name eintippen, die Presse läuft an, das fertige Blatt dreht sich aus dem Dunkel. Darunter die Setzerei: Zeile antippen, Foto, Gestaltung, drucken, filmen, verschicken.
   Setzen und Drucken macht druck.js. Es läuft als Worker und lädt erst, wenn jemand etwas tut. Bis dahin liegen fertig gedruckte Beispiele auf der Seite.
   Namen, Texte und Foto bleiben im Browser. Die Texte merkt sich der localStorage (tf_zeitung_<sprache>), das Foto nicht. */
(() => {
  'use strict';
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], kopf = $('.zg-kopf'), werk = $('.zg-werk'), daten = $('#zeitung-daten'), PR = window.TFPresse; if (!kopf || !werk || !daten || !PR) return;
  const D = JSON.parse(daten.textContent), l = D.l, U = D.ui, ORT = document.currentScript.src.replace(/[^/]*$/, '');
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]), klemme = (v, a, b) => Math.max(a, Math.min(b, v)), warte = ms => new Promise(r => setTimeout(r, ms));
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }, melde = (e, t) => { if (e) e.textContent = t || ''; };
  const zeichen = (d, t, k) => { const b = neu('button', k); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; if (t) b.setAttribute('aria-label', t); return b; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, zweispaltig = () => getComputedStyle(werk).display === 'grid', dichte = n => Math.min(window.devicePixelRatio || 1, n);
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Zeitung', a, l + (w ? ' ' + w : '')]); } catch (e) {} };
  const hin = (e, b) => e.scrollIntoView({ block: b || 'start', behavior: ruhig() ? 'auto' : 'smooth' });

  /* ---------- Stand ----------
     g Anlass, v Schlagzeile, n Name, p zweiter Name, d Datum der Zeitung, b Geburtstag, t wann, o wo, c Stadt, r Land, s Gestaltung, e eigene Zeilen, je eigene Zeilen anderer Anlässe, k Kleingedrucktes, q Botschaft, a Anzeige, x Mischung der Meldungen, f geliehenes Bild */
  const HOCH = { letter: 1294, a4: 1414 }, HAUS = l === 'en' ? 'letter' : 'a4', TIERE = Object.keys(D.tiere), STILE = Object.keys(D.stile), FACH = 'tf_zeitung_' + l, GELOEST = 'tf_zeitung_fall';
  const GALERIE = { geburtstag: 'bild', hochzeit: 'blatt', baby: 'bild', bestanden: 'extra', ruhestand: 'blatt', umzug: 'extra', coup: 'extra', geloest: 'blatt', abend: 'bild', eigen: 'blatt' };
  const NUR = ['kicker', 'kopf1', 'kopf2', 'unter', 'bildtext', 'von', 'text'], FELD = /^(blatt|ohr|wetter|nummer|datum|preis|beilage|kicker|kopf1|kopf2|unter|bildtext|von|text|fakten|anzeige|m\d{1,2})$/, MEHR = /^(text|fakten|anzeige|m\d+)$/, LAENGE = { n: 40, p: 40, t: 50, o: 60, c: 30, q: 60 };
  const region = () => { const s = navigator.language || ''; return /-(US|CA|MX|CO|CL|VE|PR|PH)$/i.test(s) ? 'letter' : /-[A-Z]{2}$/i.test(s) ? 'a4' : HAUS; };
  const ANFANG = () => ({ g: 'bett', v: 0, n: '', p: '', d: '', b: '', t: '', o: '', c: '', s: 'extra', e: {}, je: {}, k: '', q: '', a: '', x: 0, f: '', blatt: region(), grund: 'alt' });
  /* Nimmt aus einem fremden Stand (Speicher oder Link) nur, was hierher gehört */
  function pruefe(o) {
    const z = ANFANG(); o = o && typeof o === 'object' ? o : {}; const texte = q => { const e = {}; Object.keys(q || {}).forEach(k => { if (FELD.test(k) && typeof q[k] === 'string') e[k] = q[k].slice(0, k === 'text' ? 2400 : 400); }); return e; };
    if (TIERE.includes(o.g)) z.g = o.g; if (STILE.includes(o.s)) z.s = o.s; if (TIERE.includes(o.f)) z.f = o.f; Object.keys(LAENGE).forEach(k => { if (typeof o[k] === 'string') z[k] = o[k].slice(0, LAENGE[k]); }); ['d', 'b'].forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(o[k])) z[k] = o[k]; });
    z.v = klemme(o.v | 0, 0, 2); z.x = klemme(o.x | 0, 0, 9999); if (o.k === 'e' || o.k === 'a') z.k = o.k; if (o.a === 'e' || o.a === 'k') z.a = o.a; if (o.blatt === 'letter' || o.blatt === 'a4') z.blatt = o.blatt; if (o.grund === 'weiss') z.grund = 'weiss'; z.e = texte(o.e); TIERE.forEach(g => { if (o.je && o.je[g]) z.je[g] = texte(o.je[g]); }); if (/^([A-Z]{2}|419)$/.test(o.r)) z.r = o.r; return z;
  }
  const lager = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, merken = (k, w) => { try { localStorage.setItem(k, w); } catch (e) {} };
  const eigener = () => { try { return pruefe(JSON.parse(lager(FACH))); } catch (e) { return ANFANG(); } };
  let Z = eigener(), gast = false, geloest = lager(GELOEST) === '1', land = '', T = null; const hatStand = !!lager(FACH); if (Z.s === 'nacht' && !geloest) Z.s = 'extra';
  const sichern = () => { if (gast) gastWeg(); merken(FACH, JSON.stringify(Z)); };
  /* Ganz klein geschriebene Namen bekommen große Anfangsbuchstaben */
  const KLEIN = /^(von|van|de|del|della|di|da|du|la|le|zu|der|den|y|e|und|and|et|of|the)$/, schoen = n => { n = n.trim().replace(/\s+/g, ' '); return n && n === n.toLowerCase() ? n.replace(/[^\s-]+/g, (w, i) => i && KLEIN.test(w) ? w : w[0].toUpperCase() + w.slice(1)) : n; };
  const stand = () => { const s = {}; ['g', 'v', 'd', 'b', 't', 'o', 'c', 's', 'k', 'q', 'a', 'x'].forEach(k => { s[k] = Z[k]; }); s.n = schoen(Z.n); s.p = schoen(Z.p); s.e = Object.assign({}, Z.e); s.r = Z.r || land; return s; };
  const geschichte = () => T && T.geschichten.find(g => g.id === Z.g), name = () => schoen(Z.n) || (T ? T.name : $('#zg-n0').placeholder), name2 = () => schoen(Z.p) || (T ? T.name2 : '');

  /* ---------- Setzerei: als Worker, sonst auf der Seite ---------- */
  let foto = null, motor = null;   // foto: eigenes Bild { nr, c, b, h, x, y, z, hell }, Mitte des Ausschnitts als Anteil, z Vergrößerung
  const quelle = () => foto ? { id: foto.nr, x: foto.x, y: foto.y, z: foto.z, hell: foto.hell } : { id: Z.f || Z.g };
  const holeSatz = () => holeSatz.p || (holeSatz.p = fetch(`${ORT}${l}/satz.json?v=${D.v}`).then(r => { if (!r.ok) throw new Error('satz.json ' + r.status); return r.json(); }).then(t => (T = t)).catch(e => { holeSatz.p = null; throw e; }));
  function hinten() {
    const w = new Worker(ORT + 'druck.js?v=' + D.v), offen = new Map(); let nr = 0;
    w.onmessage = e => { const d = e.data, a = offen.get(d.nr); if (!a) return; if ('p' in d) { if (a.melde) a.melde(d.p); return; } offen.delete(d.nr); if (d.alt) a.gut(null); else if ('f' in d) a.schlecht(new Error(d.f)); else a.gut(d.r); };
    w.onerror = e => { e.preventDefault(); const f = new Error('Setzerei: ' + (e.message || 'lädt nicht')); offen.forEach(a => a.schlecht(f)); offen.clear(); };
    return { art: 'hinten', tu: (a, melde, mit) => new Promise((gut, schlecht) => { a.nr = ++nr; offen.set(nr, { gut, schlecht, melde }); w.postMessage(a, mit || []); }), zu: () => w.terminate() };
  }
  async function vorn() {
    if (!window.TFWerk) await new Promise((gut, schlecht) => { const s = neu('script'); s.src = ORT + 'druck.js?v=' + D.v; s.onload = gut; s.onerror = () => { s.remove(); schlecht(new Error('druck.js')); }; document.head.append(s); });
    let kette = Promise.resolve(), nr = 0; const neuste = {};
    return { art: 'vorn', tu: (a, melde) => { const n = ++nr; if (a.kanal) neuste[a.kanal] = n; const p = kette.then(() => warte(0)).then(() => a.kanal && neuste[a.kanal] !== n ? null : TFWerk.tu(a, melde)); kette = p.catch(() => {}); return p; }, zu() {} };
  }
  const fotoHin = async m => { if (!foto) return; if (m.art === 'vorn') return m.tu({ art: 'foto', id: foto.nr, c: foto.c }); const b = await createImageBitmap(foto.c); await m.tu({ art: 'foto', id: foto.nr, c: b }, null, [b]); };
  const setzerei = () => motor || (motor = (async () => {
    await holeSatz(); const start = () => ({ art: 'start', l, T, o: { p: new URL('../plakat/schrift/', ORT).href, z: ORT + 'schrift/', f: ORT + 'foto/' } }); let m = null;
    try { if (/[?&]vorn\b/.test(location.search)) throw new Error('Probe ohne Worker'); m = hinten(); land = (await Promise.race([m.tu(start()), warte(9000).then(() => { throw new Error('zu langsam'); })])).land; } catch (e) { if (m) m.zu(); m = await vorn(); land = (await m.tu(start())).land; }
    await fotoHin(m); return m;
  })().catch(e => { motor = null; throw e; }));
  const tu = async (o, melde) => (await setzerei()).tu(Object.assign({ Z: stand(), blatt: Z.blatt, papier: Z.grund, q: quelle(), eigen: !!foto }, o), melde);

  /* ---------- Das Blatt auf dem Tisch ---------- */
  const buehne = $('.zg-buehne'), platz = $('.zg-platz'), blatt = $('.zg-blatt'), druck = $('.zg-druck'), rand = neu('i', 'zg-rand'), tipp = neu('p', 'zg-tipp', U.tipp), zettel = $('.zg-zettel');
  let E = null, leinen = null, dauer = 0, uhr1 = 0, uhr2 = 0, frischer = '', gezeigt = ''; rand.hidden = true; const deck = neu('i', 'zg-deck'), voll = zeichen('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', $('.zg-zettel [data-tu=gross]').textContent, 'zg-voll'); deck.setAttribute('role', 'button'); deck.setAttribute('aria-hidden', 'true');   // Am Knopf auf dem klebenden Blatt erkennt menue.js, dass der lose Menüknopf hier weichen soll
  voll.dataset.tu = 'gross'; blatt.append(deck, rand); buehne.append(tipp, voll);
  const lesbar = () => setze(U.gelesen, { k: [E.texte.kopf1, E.texte.kopf2].join(' ') }), masstab = () => klemme(blatt.clientWidth * dichte(3) / 1000, .8, 1.3), kennung = () => JSON.stringify([stand(), quelle(), Z.blatt, Z.grund]);
  function haenge(r) {
    if (!r) return false; E = r; if (!leinen) { leinen = neu('canvas'); leinen.setAttribute('role', 'img'); blatt.insertBefore(leinen, druck); druck.hidden = true; }
    leinen.width = r.b; leinen.height = r.h; leinen.getContext('2d').drawImage(r.bild, 0, 0); if (r.bild.close) r.bild.close(); E.bild = null; leinen.setAttribute('aria-label', lesbar()); blatt.style.setProperty('--h', r.H);
    if (frischer && !ruhig()) { leinen.animate({ opacity: [.25, 1] }, { duration: 260, easing: 'ease-out' }); } frischer = ''; nachDruck(); return true;
  }
  async function drucken(grob) {
    const t = performance.now(), k = kennung(), v = Z.g + Z.v, r = await tu({ art: 'blatt', s: grob ? .42 : masstab(), kanal: 'vorschau' }); if (r) r.zu = v; if (!haenge(r)) return false; if (!grob) { dauer = performance.now() - t; gezeigt = k; } return true;
  }
  const panne = e => { console.error(e); tipp.textContent = U.fehler; buehne.classList.remove('zg-still'); }, sagStill = () => { buehne.classList.add('zg-still'); if (tipp.textContent === U.fehler) tipp.textContent = U.tipp; };
  /* Beim Schreiben erst ein grober Andruck, in Ruhe der saubere. Wo der saubere schnell genug ist, gleich der */
  function gleich() { sichern(); clearTimeout(uhr1); clearTimeout(uhr2); const flott = dauer && dauer < 260; if (!flott) uhr1 = setTimeout(() => drucken(true).catch(panne), 40); uhr2 = setTimeout(() => drucken().catch(panne), flott ? 70 : 430); }
  const sofort = () => { sichern(); clearTimeout(uhr1); clearTimeout(uhr2); return drucken().catch(panne); };
  function nachDruck() {
    const g = geschichte(), ohne = Z.e.kopf1 === undefined && Z.e.kopf2 === undefined; if (g && ohne && E.zu === Z.g + Z.v) { const s = $$('.zg-kopfw span')[Z.v % g.koepfe.length]; if (s) s.replaceChildren(neu('b', '', E.texte.kopf1), ' ' + E.texte.kopf2); }
    melde($('.zg-botmeld'), Z.k === 'e' && Z.q ? E.fehlt ? setze(U.fehlt, { b: E.fehlt }) : E.zueng ? U.zueng : '' : ''); melde($('.zg-blattmeld'), E.echt ? U.echt : ''); liste(); zeigeRand(); hakenAuf(); griffAuf();
  }

  /* ---------- Zeilen finden ---------- */
  let aktiv = '', unterMaus = '';
  const NEBEN = { nummer: f => ({ x: f.x - f.b * .5, y: f.y, b: f.b * .5, h: f.h }), preis: f => ({ x: f.x + f.b, y: f.y, b: f.b * .5, h: f.h }) }, WOHIN = { name: 'kopf1', name2: 'kopf1', zeit: 'unter', ort: 'text', stadt: 'datum', bot: 'text' };
  function flaeche(id) { if (!E) return null; id = WOHIN[id] || id; if (NEBEN[id]) { const d = flaeche('datum'); return d && NEBEN[id](d); } if (id === 'foto') return E.foto; const F = E.felder.filter(f => f.id === id); if (!F.length) return null; if (id === 'text' || id === 'fall') return F[0]; const x = Math.min(...F.map(f => f.x)), y = Math.min(...F.map(f => f.y)); return { x, y, b: Math.max(...F.map(f => f.x + f.b)) - x, h: Math.max(...F.map(f => f.y + f.h)) - y }; }
  const lege = (e, f, luft) => { const p = luft || 0; e.style.left = (f.x - p) / 10 + '%'; e.style.top = (f.y - p) / E.H * 100 + '%'; e.style.width = (f.b + 2 * p) / 10 + '%'; e.style.height = (f.h + 2 * p) / E.H * 100 + '%'; };
  function zeigeRand() { const f = flaeche(aktiv || unterMaus); rand.hidden = !f; if (f) lege(rand, f, 5); }
  function feldBei(e, luft) { if (!E) return null; const r = blatt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * E.H; let gut = null, weit = luft; E.felder.forEach(f => { const d = Math.hypot(Math.max(f.x - x, 0, x - f.x - f.b), Math.max(f.y - y, 0, y - f.y - f.h)); if (d < weit || d === weit && gut && f.b * f.h < gut.b * gut.h) { gut = f; weit = d; } }); if (gut && gut.id === 'datum') { if (x < gut.x) return { id: 'nummer' }; if (x > gut.x + gut.b) return { id: 'preis' }; } return gut; }
  an(blatt, 'click', async e => { if (e.target.closest('.zg-griff')) return; sagStill(); if (!E) await drucken().catch(panne); const f = feldBei(e, matchMedia('(hover:none)').matches ? 40 : 16); if (f) oeffne(f.id); });
  an(blatt, 'pointermove', e => { if (e.pointerType !== 'mouse') return; const f = feldBei(e, 6), id = f ? f.id : ''; if (id !== unterMaus) { unterMaus = id; zeigeRand(); } blatt.classList.toggle('zg-hand', !!f); });
  an(blatt, 'pointerleave', () => { unterMaus = ''; zeigeRand(); });
  function oeffne(id) {
    if (id === 'fall' || id === 'klein') { hakenZu(); const d = $('.zg-geheim'); d.open = true; hin(d, zweispaltig() ? 'center' : 'start'); return; }
    if (id === 'foto') { hakenZu(); if (!foto) datei.click(); return; } haken_(id);
  }

  /* ---------- Der Winkelhaken: eine Zeile neu setzen ---------- */
  const haken = neu('div', 'zg-haken'), streif = neu('canvas'), hName = neu('label'), hZeile = neu('textarea'), hTipp = neu('p', 'zg-tippzeile'), hReihe = neu('div', 'zg-hreihe'), hVor = zeichen('M14 5l-7 7 7 7', U.vorige), hNach = zeichen('M10 5l7 7-7 7', U.naechste), hAlt = neu('button', '', U.original), hOk = neu('button', 'zg-ok', U.fertig);
  haken.hidden = true; haken.setAttribute('role', 'dialog'); haken.setAttribute('aria-labelledby', 'zg-hn'); hName.id = 'zg-hn'; hName.htmlFor = hZeile.id = 'zg-hz'; hZeile.rows = 1; hZeile.spellcheck = false; streif.setAttribute('aria-hidden', 'true'); hTipp.setAttribute('aria-live', 'polite'); hReihe.append(hVor, hNach, hAlt, hOk); haken.append(streif, hName, hZeile, hTipp, hReihe); document.body.append(haken);
  /* Felder des Auftragszettels: Kennung und Platz im Stand */
  const ZETTEL = { name: 'n', name2: 'p', zeit: 't', ort: 'o', stadt: 'c', blatt: 'blatt', ohr: 'ohr', bot: 'q' }, feld = k => $('#zg-' + k), istName = id => { const g = geschichte(); return id === 'kopf1' && Z.e.kopf1 === undefined && g && g.koepfe[Z.v % g.koepfe.length][0] === '{name}'; };
  const REIHE = ['blatt', 'ohr', 'wetter', 'nummer', 'datum', 'preis', 'beilage', 'kicker', 'kopf1', 'kopf2', 'unter', 'bildtext', 'von', 'text'];
  const zeilen = () => { if (!E) return []; const da = new Set(E.felder.map(f => f.id)); return REIHE.filter(k => typeof E.texte[k] === 'string' && (da.has(k) || NEBEN[k] && da.has('datum'))).concat([...da].filter(k => /^(m\d+|fakten)$/.test(k) && typeof E.texte[k] === 'string'), E.texte.anzeige && da.has('anzeige') ? ['anzeige'] : []); };
  const marke = id => ZETTEL[id] && !U.f[id] ? $(`label[for=zg-${id}]`).textContent : U.f[id] || U.f.m, hilfe = id => U.h[/^m\d/.test(id) ? 'm' : id] || '';
  const wert = id => id === 'name' || istName(id) ? Z.n : ZETTEL[id] && !U.f[id] ? Z[ZETTEL[id]] : E ? E.texte[id] || '' : '';
  /* Kommt der Name in einer eigenen Zeile vor, bleibt er austauschbar */
  const BU = /[\p{L}\d]/u, austausch = (t, w, k) => { if (!w || w.length < 2) return t; let i = 0, aus = ''; for (;;) { const j = t.indexOf(w, i); if (j < 0) return aus + t.slice(i); const v = t[j - 1], n = t[j + w.length]; aus += t.slice(i, j) + (v && BU.test(v) || n && BU.test(n) ? w : k); i = j + w.length; } }, merke = t => austausch(austausch(t, schoen(Z.n), '{name}'), schoen(Z.p), '{name2}');
  const wachse = () => { hZeile.style.height = 'auto'; hZeile.style.height = hZeile.scrollHeight + 4 + 'px'; };
  function schreibe(id, w) {
    if (id === 'name' || istName(id)) { Z.n = w.slice(0, LAENGE.n); namen(); }
    else if (ZETTEL[id] && !U.f[id]) { Z[ZETTEL[id]] = w.slice(0, LAENGE[ZETTEL[id]]); if (feld(id).value !== Z[ZETTEL[id]]) feld(id).value = Z[ZETTEL[id]]; }
    else { if (id === 'anzeige') { Z.a = 'e'; radio('a', 'e'); } const t = merke(w); if (w.trim() || MEHR.test(id)) Z.e[id] = t.slice(0, id === 'text' ? 2400 : 400); else if (id === 'blatt') delete Z.e[id]; else Z.e[id] = ''; if (id === 'blatt' || id === 'ohr') feld(id).value = Z.e[id] ? w : ''; }
    $('.zg-leeren').hidden = !eigene(); koepfe(); gleich();
  }
  async function haken_(id) {
    sagStill(); if (!E) { try { await drucken(); } catch (e) { panne(e); return; } } aktiv = id; const war = haken.hidden; haken.hidden = false; haken.dataset.id = id; document.documentElement.classList.add('zg-offen');
    melde(hName, marke(id)); hZeile.value = wert(id); hZeile.maxLength = id === 'text' ? 2400 : ZETTEL[id] && !U.f[id] ? LAENGE[ZETTEL[id]] : istName(id) ? LAENGE.n : 400; hZeile.enterKeyHint = MEHR.test(id) ? 'enter' : 'done'; hZeile.autocapitalize = id === 'name' || istName(id) ? 'words' : 'sentences'; const L = zeilen(), i = L.indexOf(id); hVor.hidden = hNach.hidden = i < 0; hVor.disabled = i < 1; hNach.disabled = i === L.length - 1;
    hakenAuf(); wachse(); setzeHaken(); zeigeRand(); hZeile.focus({ preventScroll: true }); if (id !== 'text' && !matchMedia('(hover:none)').matches) hZeile.select(); else if (war) hZeile.setSelectionRange(hZeile.value.length, hZeile.value.length); if (war) zaehl('Zeile', /^m\d/.test(id) ? 'm' : id);
  }
  function hakenAuf() {   // Hinweis, Lupe und Knopf „Original“ nach jedem Druck
    if (haken.hidden) return; const id = haken.dataset.id, warn = id === 'blatt' && E && E.echt ? U.echt : id === 'bot' ? $('.zg-botmeld').textContent : ''; melde(hTipp, warn || (id === 'bot' ? $('.zg-bot .zg-kl').textContent : hilfe(id))); hTipp.classList.toggle('zg-warn', !!warn); hTipp.hidden = !hTipp.textContent; hAlt.hidden = !(Z.e[id] !== undefined || istName(id) && Z.n); lupe();
  }
  function setzeHaken() { if (haken.hidden || !zweispaltig()) return; const f = flaeche(haken.dataset.id); if (!f) return; const r = blatt.getBoundingClientRect(), y = r.top + f.y / E.H * r.height; haken.style.setProperty('--ho', klemme(y - 46, 14, Math.max(14, innerHeight - haken.offsetHeight - 14)) + 'px'); }
  function lupe() {
    if (haken.hidden || !leinen || !E || !streif.clientWidth) return; const f = flaeche(haken.dataset.id); if (!f) return; const W = streif.clientWidth, H = streif.clientHeight, d = dichte(2), q = leinen.width / 1000; let b = klemme(f.b * 1.06, 340, 1000), h = b * H / W; const x = klemme(f.x + f.b / 2 - b / 2, 0, 1000 - b), y = klemme(f.h > h ? f.y - 10 : f.y + f.h / 2 - h / 2, 0, E.H - h);
    if (streif.width !== W * d) { streif.width = W * d; streif.height = H * d; } const k = streif.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(leinen, x * q, y * q, b * q, h * q, 0, 0, streif.width, streif.height);
  }
  function hakenZu(fokus) { if (haken.hidden) return; haken.hidden = true; aktiv = ''; document.documentElement.classList.remove('zg-offen'); if (haken.contains(document.activeElement)) document.activeElement.blur(); zeigeRand(); if (fokus && !zweispaltig()) return; }
  an(hZeile, 'input', () => { const id = haken.dataset.id; if (!MEHR.test(id) && /\n/.test(hZeile.value)) hZeile.value = hZeile.value.replace(/\s*\n\s*/g, ' '); wachse(); schreibe(id, hZeile.value); setzeHaken(); });
  an(hZeile, 'keydown', e => { if (e.key === 'Enter' && !e.isComposing && (!MEHR.test(haken.dataset.id) || e.ctrlKey || e.metaKey)) { e.preventDefault(); hakenZu(true); } });
  const weiter = n => { const L = zeilen(), i = L.indexOf(haken.dataset.id) + n; if (L[i]) haken_(L[i]); }; an(hVor, 'click', () => weiter(-1)); an(hNach, 'click', () => weiter(1)); an(hOk, 'click', () => hakenZu(true));
  an(hAlt, 'click', async () => { const id = haken.dataset.id; if (istName(id)) Z.n = ''; delete Z.e[id]; if (id === 'anzeige') { Z.a = ''; radio('a', ''); } namen(); fuelle(); await sofort(); hZeile.value = wert(id); wachse(); hZeile.focus({ preventScroll: true }); });
  an(document, 'keydown', e => { if (e.key === 'Escape' && !haken.hidden) { e.preventDefault(); hakenZu(true); } }); an(document, 'pointerdown', e => { if (!haken.hidden && !haken.contains(e.target) && !blatt.contains(e.target)) hakenZu(); });
  const sicht = window.visualViewport, sichtAuf = () => haken.style.setProperty('--vv', Math.max(0, sicht.offsetTop) + 'px'); if (sicht) { an(sicht, 'resize', sichtAuf); an(sicht, 'scroll', sichtAuf); }

  /* ---------- Auftragszettel ---------- */
  const radio = (n, w) => $$(`input[name=zg-${n}]`).forEach(e => { e.checked = e.value === String(w); }), eigene = () => Object.keys(Z.e).length > 0, wahl = $('#zg-g');
  function namen() { const a = $('#zg-n0'), b = feld('name'); [a, b].forEach(e => { if (e !== document.activeElement && e.value !== Z.n) e.value = Z.n; }); koepfe(); }
  let koepfeVon = 'bett';
  function koepfe() {   // drei Schlagzeilen zum Anlass
    const g = geschichte(); if (!g) return; const kiste = $('.zg-koepfe'), eig = Z.e.kopf1 !== undefined || Z.e.kopf2 !== undefined, W = { name: name(), name2: name2() };
    if (koepfeVon !== Z.g) { koepfeVon = Z.g; kiste.replaceChildren(...g.koepfe.map((k, i) => { const L = neu('label', 'zg-kopfw'), e = neu('input'); e.type = 'radio'; e.name = 'zg-v'; e.value = i; L.append(e, neu('span')); return L; })); }
    $$('.zg-kopfw', kiste).forEach((L, i) => { const e = $('input', L), k = g.koepfe[i]; e.checked = !eig && i === Z.v % g.koepfe.length; if (!e.checked || !E || E.texte.kopf1 === undefined || eig) $('span', L).replaceChildren(neu('b', '', setze(k[0], W)), ' ' + setze(k[1], W)); });
  }
  function fuelle() {
    wahl.value = Z.g; namen(); $$('[data-wenn]', zettel).forEach(p => { p.hidden = p.dataset.wenn !== { hochzeit: 'name2', geburtstag: 'geb', abend: 'wann' }[Z.g]; });
    [['name2', Z.p], ['geb', Z.b], ['zeit', Z.t], ['ort', Z.o], ['datum', Z.d], ['stadt', Z.c], ['blatt', setze(Z.e.blatt || '', { name: name(), name2: name2() })], ['ohr', setze(Z.e.ohr || '', { name: name(), name2: name2() })], ['bot', Z.q]].forEach(([k, w]) => { const e = feld(k); if (e !== document.activeElement && e.value !== w) e.value = w; });
    ['s', 'k', 'a'].forEach(k => radio(k, Z[k])); radio('blattart', Z.blatt); radio('grund', Z.grund); $('.zg-bot').hidden = Z.k !== 'e'; $('.zg-leeren').hidden = !eigene(); leihAuf(); stilAuf();
    const nurLesen = !zweispaltig(); Object.keys(ZETTEL).forEach(k => { feld(k).readOnly = nurLesen; });
  }
  const leihAuf = () => $$('[data-leih]').forEach(b => b.setAttribute('aria-pressed', !foto && b.dataset.leih === (Z.f || Z.g))), stilAuf = () => { const L = $('.zg-stil [value=nacht]').parentNode; if (geloest) L.removeAttribute('data-zu'); else L.dataset.zu = ''; };
  /* Neuer Anlass: Eigene Zeilen des alten bleiben aufgehoben */
  async function anlass(g, stil) {
    if (g !== Z.g) { const alt = {}; NUR.forEach(k => { if (Z.e[k] !== undefined) { alt[k] = Z.e[k]; delete Z.e[k]; } }); if (Object.keys(alt).length) Z.je[Z.g] = alt; else delete Z.je[Z.g]; Object.assign(Z.e, Z.je[g] || {}); delete Z.je[g]; Z.g = g; Z.v = 0; Z.f = ''; }
    if (stil && Z.s !== 'nacht') Z.s = stil; frischer = 'x'; hakenZu(); sagStill(); zaehl('Geschichte', g); try { await holeSatz(); } catch (e) { panne(e); return; } fuelle(); return sofort();
  }
  an(zettel, 'submit', e => e.preventDefault()); an(wahl, 'change', () => anlass(wahl.value));
  an($('.zg-koepfe'), 'change', e => { Z.v = +e.target.value; ['kopf1', 'kopf2', 'unter'].forEach(k => delete Z.e[k]); $('.zg-leeren').hidden = !eigene(); sagStill(); sofort().then(koepfe); });
  an($('.zg-eigen'), 'click', () => haken_('kopf1'));
  /* Am Rechner schreibt man gleich auf dem Zettel, am Telefon im Winkelhaken über der Tastatur */
  Object.keys(ZETTEL).forEach(k => { const e = feld(k); an(e, 'input', () => { if (haken.hidden) schreibeZettel(k, e.value); }); an(e, 'focus', () => { if (e.readOnly) return; aktiv = k; if (E) zeigeRand(); else drucken().then(zeigeRand).catch(panne); }); an(e, 'blur', () => { if (haken.hidden) { aktiv = ''; zeigeRand(); } }); an(e, 'click', () => { if (e.readOnly) haken_(k); }); an(e, 'keydown', x => { if (x.key === 'Enter') { x.preventDefault(); if (e.readOnly) haken_(k); else e.blur(); } }); });
  function schreibeZettel(k, w) { if (k === 'blatt' || k === 'ohr') { if (w.trim()) Z.e[k] = merke(w); else delete Z.e[k]; $('.zg-leeren').hidden = !eigene(); gleich(); } else schreibe(k, w); }
  [['geb', 'b'], ['datum', 'd']].forEach(([k, z]) => an(feld(k), 'change', () => { Z[z] = feld(k).value; sofort(); })); feld('geb').max = new Date().toISOString().slice(0, 10);
  $$('input[name=zg-s]').forEach(e => an(e, 'change', () => { const zu = e.value === 'nacht' && !geloest; $('.zg-gesperrt').hidden = !zu; if (zu) { radio('s', Z.s); return; } Z.s = e.value; frischer = 'x'; hakenZu(); sagStill(); zaehl('Stil', Z.s); sofort(); }));
  $$('input[name=zg-k]').forEach(e => an(e, 'change', () => { Z.k = e.value; $('.zg-bot').hidden = Z.k !== 'e'; sofort(); if (Z.k === 'e' && zweispaltig()) feld('bot').focus(); }));
  $$('input[name=zg-a]').forEach(e => an(e, 'change', () => { Z.a = e.value; sofort().then(() => { if (Z.a === 'e') haken_('anzeige'); }); }));
  an($('.zg-mischen'), 'click', () => { Z.x++; sofort(); });
  $$('input[name=zg-blattart]').forEach(e => an(e, 'change', () => { Z.blatt = e.value; melde($('.zg-aus')); sofort(); })); $$('input[name=zg-grund]').forEach(e => an(e, 'change', () => { Z.grund = e.value; melde($('.zg-aus')); sofort(); }));
  /* Alle Zeilen als Liste, auch für Tastatur und Vorleser */
  const alle = $('.zg-alle');
  function liste() { if (!alle.open || !E) return; const fokus = alle.contains(document.activeElement) && document.activeElement.dataset.id; $('ul', alle).replaceChildren(...zeilen().map(id => { const li = neu('li'), b = neu('button'); b.dataset.id = id; b.append(neu('b', '', marke(id)), neu('span', '', E.texte[id].replace(/\n/g, ' '))); li.append(b); return li; })); if (fokus) { const b = $(`[data-id=${fokus}]`, alle); if (b) b.focus({ preventScroll: true }); } }
  an(alle, 'toggle', () => { if (alle.open) (E ? Promise.resolve() : drucken()).then(liste).catch(panne); }); an(alle, 'click', e => { const b = e.target.closest('[data-id]'); if (b) haken_(b.dataset.id); });
  an($('.zg-leeren'), 'click', () => { Z.e = {}; Z.je = {}; if (Z.a === 'e') Z.a = ''; hakenZu(); fuelle(); sofort(); });
  $$('[data-nimm]').forEach(b => an(b, 'click', () => { hin(zweispaltig() ? werk : buehne); setTimeout(() => anlass(b.dataset.nimm, GALERIE[b.dataset.nimm]).then(() => hin(zweispaltig() ? werk : buehne)), ruhig() ? 0 : 350); }));
  $$('[data-kopf]').forEach(b => an(b, 'click', async () => { const k = D.kopf[+b.dataset.kopf]; Z.e.kopf1 = k[0]; Z.e.kopf2 = k[1]; hin(zweispaltig() ? werk : buehne); frischer = 'x'; try { await holeSatz(); } catch (e) { panne(e); return; } fuelle(); await sofort(); zaehl('Schlagzeile', b.dataset.kopf); }));

  /* ---------- Foto ---------- */
  const datei = $('.zg-datei'), regler = $('.zg-regler'), nah = $('#zg-nah'), hell = $('#zg-hell'), fotomeld = $('.zg-fotomeld'), roh = neu('div', 'zg-roh'), rohbild = neu('canvas'), griff = neu('button', 'zg-griff'); let fotonr = 0;
  roh.append(rohbild); roh.hidden = griff.hidden = true; griff.setAttribute('aria-label', U.foto_schieb); blatt.append(roh, griff);
  function griffAuf() { const b = E && E.foto; griff.hidden = !foto || !b; if (!griff.hidden) { lege(griff, b); griff.style.borderRadius = b.rund ? '50%' : ''; } }
  function ausschnitt(q, v) { const b = Math.min(q.b, q.h * v) / q.z, h = b / v; return { x: klemme(q.x * q.b - b / 2, 0, q.b - b), y: klemme(q.y * q.h - h / 2, 0, q.h - h), b, h }; }
  function zeigeRoh(q) {   // das Foto selbst, bis der neue Druck da ist
    const b = E && E.foto; if (!b) return; const s = ausschnitt(q, b.b / b.h), w = Math.round(blatt.clientWidth * b.b / 1000 * dichte(2)), h = Math.round(w * b.h / b.b); if (rohbild.width !== w || rohbild.height !== h) { rohbild.width = w; rohbild.height = h; } const k = rohbild.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(q.c, s.x, s.y, s.b, s.h, 0, 0, w, h); lege(roh, b); roh.style.borderRadius = b.rund ? '50%' : ''; roh.style.opacity = ''; roh.hidden = false;
  }
  async function lies(f) {
    const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const m = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = neu('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * m)); c.height = Math.max(1, Math.round(i.naturalHeight * m)); const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.fillStyle = '#d9d9d9'; k.fillRect(0, 0, c.width, c.height); k.drawImage(i, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(u); }
  }
  /* Gesichter suchen und den Ausschnitt darauf legen. Wird keins gefunden, bleibt die Mitte */
  async function rahme(q, v) {
    const G = (await Promise.race([TFGesicht.finde(new URL('../plakat/', ORT).href, q.c, q.b, q.h), warte(3500).then(() => [])]).catch(() => [])).slice(0, 8); if (!G.length) return null;
    const gross = Math.max(...G.map(g => g.g)), dabei = G.filter(g => g.g > gross * .5), a = q.b / q.h, x0 = Math.min(...dabei.map(g => g.x - g.g / 2)), x1 = Math.max(...dabei.map(g => g.x + g.g / 2)), y0 = Math.min(...dabei.map(g => g.y - g.g / 2)) * a, y1 = Math.max(...dabei.map(g => g.y + g.g / 2)) * a;
    const hoch = Math.max((y1 - y0) / .40, (x1 - x0) * a / (dabei.length > 1 ? .74 : .34) / v), voll = Math.min(q.b, q.h * v) / v / q.h; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + hoch * .045, z: klemme(voll / hoch, 1, 6) };
  }
  const nahAus = z => Math.round(Math.log(z) / Math.log(6) * 100), nahIn = v => Math.pow(6, v / 100);
  function fotoAuf() { regler.hidden = $('.zg-weg').hidden = !foto; $('[data-foto]').textContent = D.los[foto ? 1 : 0]; leihAuf(); griffAuf(); }
  async function nimm(f) {
    if (!f) return; melde(fotomeld, U.laedt); let c; try { c = await lies(f); } catch (e) { melde(fotomeld, U.foto_fehler); return; }
    sagStill(); zaehl('Foto'); const q = foto = { nr: 'f' + ++fotonr, c, b: c.width, h: c.height, x: .5, y: c.height > c.width ? .42 : .5, z: 1, hell: 0 }; Z.f = ''; hell.value = 0;
    try {
      const m = await setzerei(); if (q !== foto) return; await fotoHin(m); if (E && E.foto) zeigeRoh(q); if (!await drucken(true) && !E || q !== foto) return; zeigeRoh(q); const z = E.foto && await rahme(q, E.foto.b / E.foto.h); if (q !== foto) return;
      if (z) { const a = { x: q.x, y: q.y, z: q.z }, n = ruhig() ? 1 : 18; for (let i = 1; i <= n; i++) { const e = 1 - Math.pow(1 - i / n, 3); q.x = a.x + (z.x - a.x) * e; q.y = a.y + (z.y - a.y) * e; q.z = a.z * Math.pow(z.z / a.z, e); zeigeRoh(q); await new Promise(requestAnimationFrame); if (q !== foto) return; } }
      nah.value = nahAus(q.z); fotoAuf(); await drucken(); melde(fotomeld, ''); rohWeg();
    } catch (e) { console.error(e); roh.hidden = true; melde(fotomeld, U.fehler); }
  }
  const rohWeg = () => { if (roh.hidden || finger.size) return; if (ruhig()) { roh.hidden = true; return; } const nr = rohWeg.nr = (rohWeg.nr || 0) + 1; roh.animate({ opacity: [1, 0] }, 320).finished.then(() => { if (nr === rohWeg.nr && !finger.size) roh.hidden = true; }, () => {}); };
  an($('[data-foto]'), 'click', () => datei.click()); an(datei, 'change', () => { const f = datei.files[0]; datei.value = ''; if (!zweispaltig() && f && buehne.getBoundingClientRect().top > 60) hin(buehne); nimm(f); });
  an($('.zg-weg'), 'click', () => { foto = null; roh.hidden = true; fotoAuf(); sofort(); $('[data-foto]').focus({ preventScroll: true }); });
  let nachher = 0; const spaeter = ms => { clearTimeout(nachher); nachher = setTimeout(() => drucken().then(ok => { if (ok) rohWeg(); }).catch(panne), ms); };
  an(nah, 'input', () => { if (!foto) return; foto.z = nahIn(+nah.value); zeigeRoh(foto); spaeter(320); }); an(hell, 'input', () => { if (!foto) return; foto.hell = +hell.value; spaeter(160); });
  /* Schieben, auch mit zwei Fingern und mit den Pfeiltasten */
  const finger = new Map(); let greif = null;
  const halten = () => { const P = [...finger.values()]; greif = P.length ? { x: P.reduce((s, p) => s + p.x, 0) / P.length, y: P.reduce((s, p) => s + p.y, 0) / P.length, d: P.length > 1 ? Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) : 0, fx: foto.x, fy: foto.y, fz: foto.z } : null; };
  function ruecke(q, dx, dy, px) { const v = E.foto.b / E.foto.h, s = ausschnitt(q, v), m = s.b / px; q.x = (s.x + s.b / 2 - dx * m) / q.b; q.y = (s.y + s.h / 2 - dy * m) / q.h; const n = ausschnitt(q, v); q.x = (n.x + n.b / 2) / q.b; q.y = (n.y + n.h / 2) / q.h; }
  an(griff, 'pointerdown', e => { if (!foto) return; griff.setPointerCapture(e.pointerId); finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); halten(); zeigeRoh(foto); blatt.classList.add('zg-zieht'); clearTimeout(nachher); });
  an(griff, 'pointermove', e => { if (!finger.has(e.pointerId) || !greif) return; finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); const P = [...finger.values()], x = P.reduce((s, p) => s + p.x, 0) / P.length, y = P.reduce((s, p) => s + p.y, 0) / P.length; foto.x = greif.fx; foto.y = greif.fy; foto.z = greif.fz; if (P.length > 1 && greif.d) { foto.z = klemme(greif.fz * Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) / greif.d, 1, 6); nah.value = nahAus(foto.z); } ruecke(foto, x - greif.x, y - greif.y, griff.clientWidth); zeigeRoh(foto); });
  const lassen = e => { if (!finger.delete(e.pointerId)) return; if (finger.size) return halten(); greif = null; blatt.classList.remove('zg-zieht'); spaeter(40); }; an(griff, 'pointerup', lassen); an(griff, 'pointercancel', lassen);
  an(griff, 'keydown', e => { const R = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], N = { '+': 1.1, '-': 1 / 1.1 }[e.key]; if (!foto || !R && !N) return; e.preventDefault(); if (R) ruecke(foto, R[0] * 14, R[1] * 14, griff.clientWidth); else { foto.z = klemme(foto.z * N, 1, 6); nah.value = nahAus(foto.z); } zeigeRoh(foto); spaeter(420); });
  an(griff, 'wheel', e => { if (!foto || !e.ctrlKey) return; e.preventDefault(); foto.z = klemme(foto.z * Math.exp(-e.deltaY * .01), 1, 6); nah.value = nahAus(foto.z); zeigeRoh(foto); spaeter(300); }, { passive: false });
  const bilddatei = L => [...(L || [])].find(f => /^image\//.test(f.type)); ['dragenter', 'dragover'].forEach(t => an(buehne, t, e => { if (![...(e.dataTransfer || {}).types || []].includes('Files')) return; e.preventDefault(); buehne.classList.add('zg-drop'); }));
  an(buehne, 'dragleave', e => { if (!buehne.contains(e.relatedTarget)) buehne.classList.remove('zg-drop'); }); an(buehne, 'drop', e => { e.preventDefault(); buehne.classList.remove('zg-drop'); const f = bilddatei(e.dataTransfer.files); if (f) nimm(f); else melde(fotomeld, U.foto_fehler); });
  an(document, 'paste', e => { const f = bilddatei((e.clipboardData || {}).files); if (f) { e.preventDefault(); nimm(f); } });
  $$('[data-leih]').forEach(b => an(b, 'click', () => { foto = null; roh.hidden = true; Z.f = b.dataset.leih === Z.g ? '' : b.dataset.leih; fotoAuf(); sagStill(); frischer = 'x'; sofort(); }));

  /* ---------- Die Papierbahn im Gemälde ---------- */
  const kiste = $('.zg-bahn'); let bahn = null, bahnVon = '', bahnbild = null;
  async function bahnen() {
    const k = JSON.stringify([stand(), quelle()]); if (bahn && k === bahnVon) return bahn; const r = await tu({ art: 'blatt', s: .76, papier: 'weiss', blatt: 'letter', kanal: 'bahn' }); if (!r) return bahn; bahn = PR.bahn(r.bild, 1294); bahnVon = k; if (r.bild.close) r.bild.close();
    if (!bahnbild) { bahnbild = PR.leinwand(PR.BR * 1.5, PR.HOCH * 1.5); kiste.replaceChildren(bahnbild); } PR.bahnbild(bahn, bahnbild, 0, 0); return bahn;
  }
  const raeder = () => raeder.p || (raeder.p = (async () => { const i = new Image(); i.src = ORT + 'bild/raeder.webp'; await i.decode(); return i; })().catch(() => { raeder.p = null; return null; }));

  /* ---------- Geräusche ---------- */
  const ton = (() => {
    let still = lager('tf_zeitung_still') === '1', a = null, g = null, p = null;
    return {
      get still() { return still; }, schalte() { still = !still; merken('tf_zeitung_still', still ? '1' : '0'); if (g) g.gain.setTargetAtTime(still ? 0 : .7, a.currentTime, .03); },
      presse() { this.aus(); a = PR.klang(); if (!a) return; try { a.resume(); g = a.createGain(); g.gain.value = still ? 0 : .7; const c = a.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 8; g.connect(c); c.connect(a.destination); p = a.createGain(); p.connect(g); PR.tonpresse(a, p, a.currentTime + .05, 9, 1.1); } catch (e) { g = null; } },
      wirbel() { if (!g) return; try { const t = a.currentTime; p.gain.setValueAtTime(1, t); p.gain.linearRampToValueAtTime(0, t + .35); PR.tonwirbel(a, g, t + .35, ruhig()); } catch (e) {} },
      aus() { if (!g) return; const G = g; g = null; try { G.gain.cancelScheduledValues(a.currentTime); G.gain.setTargetAtTime(0, a.currentTime, .04); setTimeout(() => G.disconnect(), 400); } catch (e) {} }
    };
  })();

  /* ---------- Vorstellung: Presse, Wirbel, fertiges Blatt ---------- */
  const malerei = $('.zg-bild'), schau = neu('dialog', 'zg-schau'), wand = neu('canvas'), ruf = neu('p', 'zg-ruf'), ecken = neu('div', 'zg-ecken'), tonk = neu('button'), zuk = zeichen('M5 5l14 14M19 5L5 19', U.zu, 'zg-zu'), frisch = neu('button', 'zg-frisch'), nun = neu('div', 'zg-nun'); let rund = 0, bild = '', davor = '', rueck = null, V = null, blattda = null;
  const tonText = () => { tonk.textContent = ton.still ? U.ton_an : U.ton_aus; }; tonText(); an(tonk, 'click', () => { ton.schalte(); tonText(); }); wand.setAttribute('aria-hidden', 'true'); const rufe = () => { ruf.classList.remove('zg-weg_', 'zg-panne'); ruf.replaceChildren(...U.ruf.flatMap((t, i) => i ? [' ', neu('br'), t] : [t])); }; rufe(); ruf.style.setProperty('--rl', Math.max(...U.ruf.join(' ').split(/\s+/).map(x => x.length))); frisch.setAttribute('aria-label', $('.zg-zettel [data-tu=gross]').textContent); ecken.append(tonk, zuk); schau.append(wand, ruf, frisch, nun, ecken); schau.setAttribute('aria-label', U.fertig_h); document.body.append(schau);
  const knopf = (was, text, k) => { const b = neu('button', k || 'zg-knopf', text); b.dataset.tu = was; return b; };
  function kasten() {   // was man mit dem fertigen Blatt anfangen kann
    const h = neu('h2', '', U.fertig_h), K = neu('p', 'zg-knoepfe'), m = neu('p', 'zg-meld'), r = neu('p', 'zg-zeile'), d = neu('p', 'zg-kl', U.danach + ' '), a = neu('a', '', D.case[1]); m.setAttribute('role', 'status'); a.href = D.case[0]; d.append(a); const gr = $('.zg-zettel [data-tu=gross]').textContent;
    if (gast) { K.append(knopf('zurueck', D.post.neu, 'btn big'), knopf('jpg', D.werk.jpg)); r.append(knopf('gross', gr, 'zg-text'), knopf('nochmal', U.nochmal, 'zg-text')); } else { K.append(knopf('film', D.werk.film, 'btn big'), knopf('pdf', D.werk.pdf), kannTeilen() && matchMedia('(hover:none)').matches ? knopf('teilen', D.werk.teilen) : knopf('jpg', D.werk.jpg), knopf('link', D.werk.link)); r.append(knopf('aendern', U.aendern, 'zg-text'), knopf('gross', gr, 'zg-text'), knopf('nochmal', U.nochmal, 'zg-text')); }
    nun.replaceChildren(h, K, m, r, d);
  }
  /* Platz für Blatt und Knöpfe: quer nebeneinander, hoch untereinander */
  function platze() {
    const B = schau.clientWidth, H = schau.clientHeight, v = HOCH[Z.blatt] / 1000, quer = B > H * 1.05; let b, h, x, y; nun.style.cssText = 'visibility:hidden'; nun.hidden = false;
    if (quer) { const eng = H < 500, w = klemme(B * .36, 250, 480); h = H - (eng ? 28 : 84); b = Math.min(h / v, B - w - B * .16); h = b * v; const ganz = b + w + B * .055; x = (B - ganz) / 2; y = (H - h) / 2; nun.style.cssText = `left:${x + b + B * .055}px;width:${w}px;top:0;bottom:0;visibility:hidden`; }
    else { const w = Math.min(B - 32, 520); nun.style.cssText = `left:${(B - w) / 2}px;width:${w}px;bottom:max(14px,env(safe-area-inset-bottom));visibility:hidden`; const p = nun.offsetHeight + 14; h = Math.min(H - p - 74 - 22, (B - 40) * v); b = h / v; x = (B - b) / 2; y = 66 + Math.max(0, (H - p - 66 - 14 - h) / 2); }
    nun.hidden = true; nun.style.visibility = ''; return { x, y, b, h };
  }
  const mass = () => { const B = schau.clientWidth, H = schau.clientHeight, m = Math.min(dichte(2), Math.sqrt(1.3e6 / (B * H))); wand.width = B * m; wand.height = H * m; return { B, H, m }; }, kleiner = (q, b) => { const c = PR.leinwand(b, b * q.height / q.width), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(q, 0, 0, c.width, c.height); return c; };
  const dunkel = () => dunkel.c || (dunkel.c = (() => { const c = PR.leinwand(200, 113), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(malerei, 0, 0, 200, 113); k.fillStyle = 'rgba(16,11,8,.68)'; k.fillRect(PR.X0 / 8, 0, PR.BR / 8, 113); return c; })());   // die leere Papierbahn gedämpft, sonst steht sie hell hinter den Knöpfen
  function leeren() { ruf.hidden = frisch.hidden = nun.hidden = true; $$('.zg-filmda,.zg-gross', schau).forEach(e => { $$('video', e).forEach(v => { v.pause(); URL.revokeObjectURL(v.src); }); e.remove(); }); wand.hidden = false; tonk.hidden = false; }
  function auf() { if (!schau.open) { rueck = document.activeElement === document.body ? $('.zg-wer button') : document.activeElement; hakenZu(); schau.showModal(); document.documentElement.style.overflow = 'hidden'; } }
  function zu() { rund++; ton.aus(); leeren(); bild = davor = ''; V = null; document.documentElement.style.overflow = ''; if (schau.open) schau.close(); if (rueck && rueck.isConnected) rueck.focus({ preventScroll: true }); }
  const schliessen = () => { if (davor === 'da' && (bild === 'film' || bild === 'gross') && blattda) { rund++; leeren(); davor = ''; fertig(false); } else zu(); }; an(zuk, 'click', schliessen); an(schau, 'cancel', e => { e.preventDefault(); schliessen(); });
  /* Das fertige Blatt liegt da, scharf und zum Antippen */
  function fertig(fokus) {
    bild = 'da'; const { B, H, m } = mass(), r = platze(), k = wand.getContext('2d'); k.setTransform(m, 0, 0, m, 0, 0); PR.wirbel(k, B, H, { dunkel: dunkel(), blatt: blattda, klein: null }, r, PR.DREH + 3, { ohneblitz: true }); frisch.replaceChildren(blattda); frisch.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.b}px;height:${r.h}px`; ruf.hidden = true; frisch.hidden = nun.hidden = false; if (fokus) { const b = $('button', nun); b.focus({ preventScroll: true }); }
  }
  async function vorstellung(oben) {
    if (!schau.showModal) { hin(zweispaltig() ? werk : buehne); sofort(); return; }
    const nr = ++rund, da = () => nr === rund && schau.open; leeren(); auf(); bild = 'lauf'; davor = ''; kasten(); const { B, H, m } = mass(), r = platze(), k = wand.getContext('2d'), quer = B > H * 1.05, still = ruhig(); rufe(); ruf.hidden = false; zuk.focus({ preventScroll: true });
    const q = oben && $('.zg-lauf').getBoundingClientRect(), f1 = quer ? Math.max(B / 1600, H / 900) * 1.05 : Math.max(B * 2.3 / 1600, H * .6 / 900), K1 = { f: f1, x: B / 2, y: H * (quer ? .5 : .53) }, K0 = q && q.bottom > 60 ? { f: q.width / 1600, x: q.left + q.width / 2, y: q.top + 455 * q.width / 1600 } : K1;
    const A = { bild: malerei, raeder: null, T: bahn, W: PR.leinwand(PR.BR * 1.5, PR.HOCH * 1.5), dunkel: null, blatt: null, klein: null }; let t0 = 0, dreh = 0, stopp = '', P = null; if (!still) ton.presse(); zaehl('Gedruckt', Z.g + ' ' + Z.s);
    raeder().then(i => { A.raeder = i; });
    /* Erst die Bahn mit dem neuen Text, dann das saubere Blatt */
    (async () => { try { const T1 = await bahnen(); if (T1) A.T = T1; const e = await tu({ art: 'blatt', s: klemme(r.b * dichte(3) / 1000, .6, 1.5) }); if (!da()) return; const c = kleiner(e.bild, e.bild.width); if (e.bild.close) e.bild.close(); A.klein = kleiner(c, 500); A.dunkel = dunkel(); blattda = c; c.setAttribute('role', 'img'); P = c; } catch (e) { console.error(e); stopp = U.fehler; } })();
    const lauf = j => {
      if (!da()) return; if (!t0) t0 = j; const t = (j - t0) / 1000; if (stopp) { ton.aus(); ruf.classList.remove('zg-weg_'); ruf.classList.add('zg-panne'); melde(ruf, stopp); return; }
      if (still) { k.setTransform(m, 0, 0, m, 0, 0); k.fillStyle = '#070504'; k.fillRect(0, 0, B, H); k.setTransform(m * K1.f, 0, 0, m * K1.f, m * K1.x, m * K1.y); k.translate(-800, -455); PR.szene(k, A, { o: 0, v: 0, t: 0 }); if (P && t > .9) { fertig(true); schau.animate({ opacity: [0, 1] }, 300); } else setTimeout(() => requestAnimationFrame(lauf), 120); return; }
      if (!dreh && P && t > 2.4) { dreh = t; A.blatt = P; ruf.classList.add('zg-weg_'); ton.wirbel(); }
      if (!dreh || t < dreh + .35) {
        const v = PR.tempo(t, 1.1), z = PR.zittern(t, v[0]), p = klemme(t / 1.4, 0, 1), e = p * p * (3 - 2 * p), f = (K0.f + (K1.f - K0.f) * e) * (1 + t * .022), x = K0.x + (K1.x - K0.x) * e, y = K0.y + (K1.y - K0.y) * e;
        k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.fillStyle = '#070504'; k.fillRect(0, 0, wand.width, wand.height); k.setTransform(m * f, 0, 0, m * f, m * (x + z[0] * f), m * (y + z[1] * f)); k.translate(-800, -455); PR.szene(k, A, { o: -v[1], v: v[0], t });
        k.setTransform(m, 0, 0, m, 0, 0); if (!quer) { const y0 = y - 455 * f, y1 = y + 445 * f, w = H * .17; let g = k.createLinearGradient(0, y0 - 1, 0, y0 + w); g.addColorStop(0, '#070504'); g.addColorStop(1, 'rgba(7,5,4,0)'); k.fillStyle = g; k.fillRect(0, Math.max(0, y0 - 2), B, w + 2); g = k.createLinearGradient(0, y1 - w, 0, y1 + 1); g.addColorStop(0, 'rgba(7,5,4,0)'); g.addColorStop(1, '#070504'); k.fillStyle = g; k.fillRect(0, y1 - w, B, w + 3); } else { const x0 = x - 800 * f; if (x0 > 0) { const w = B * .26, g = k.createLinearGradient(x0 - 1, 0, x0 + w, 0); g.addColorStop(0, '#070504'); g.addColorStop(1, 'rgba(7,5,4,0)'); k.fillStyle = g; k.fillRect(0, 0, x0 + w, H); } const g = k.createLinearGradient(0, 0, 0, H * .42); g.addColorStop(0, 'rgba(7,5,4,.9)'); g.addColorStop(.5, 'rgba(7,5,4,.66)'); g.addColorStop(1, 'rgba(7,5,4,0)'); k.fillStyle = g; k.fillRect(0, 0, B, H * .42); }
        if (dreh) { k.fillStyle = `rgba(7,5,4,${klemme((t - dreh) / .35, 0, 1)})`; k.fillRect(0, 0, B, H); }
      } else { const u = t - dreh - .35; k.setTransform(m, 0, 0, m, 0, 0); PR.wirbel(k, B, H, A, r, u, {}); if (u > PR.DREH + .75) { fertig(true); nun.animate({ opacity: [0, 1] }, 350); return; } }
      requestAnimationFrame(lauf);
    }; requestAnimationFrame(lauf);
  }
  let breite = innerWidth, hoehe = innerHeight; an(window, 'resize', () => { if (schau.open && bild === 'da') fertig(false); if (innerWidth !== breite) { breite = innerWidth; fuelle(); if (leinen) { clearTimeout(uhr2); uhr2 = setTimeout(() => drucken().catch(panne), 300); } } hoehe = innerHeight; setzeHaken(); lupe(); });

  /* ---------- Kopf: Name eintippen ---------- */
  const form = $('.zg-wer'), n0 = $('#zg-n0'); let uhr3 = 0, leer = 0;
  an(n0, 'focus', () => { setzerei().catch(() => {}); raeder(); }, { once: true });
  an(n0, 'input', () => { Z.n = n0.value.slice(0, 40); sichern(); namen(); clearTimeout(uhr3); uhr3 = setTimeout(() => bahnen().catch(() => {}), 220); if (leinen) gleich(); });
  an(form, 'submit', e => { e.preventDefault(); if (!gast && !Z.n.trim() && !leer++) { n0.focus(); if (!ruhig()) n0.animate({ transform: ['none', 'translateX(-7px)', 'translateX(6px)', 'translateX(-3px)', 'none'] }, 330); return; } n0.blur(); vorstellung(true); });

  /* ---------- Ausgabe ---------- */
  const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40), dateiname = () => [U.datei, slug(schoen(Z.n))].filter(Boolean).join('-');
  function speichere(b, n) { const a = neu('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; (schau.open ? schau : document.body).append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  function kannTeilen(art) { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(4)], art ? 'a.' + art : 'a.jpg', { type: art ? 'video/' + art : 'image/jpeg' })] })); } catch (e) { return false; } }
  const teile = async (b, n, art) => { try { await navigator.share({ files: [new File([b], n, { type: art })] }); return true; } catch (e) { if (e.name !== 'AbortError') speichere(b, n); return false; } };
  const meldeBei = b => b.closest('.zg-nun') ? $('.zg-nun .zg-meld') : b.closest('.zg-filmda') ? $('.zg-filmda .zg-meld') : $('.zg-aus');
  let beschaeftigt = false;
  async function arbeite(b, f, ok) {
    if (beschaeftigt) return; beschaeftigt = true; const m = meldeBei(b), K = $$('[data-tu]'); K.forEach(x => x.setAttribute('aria-disabled', 'true')); const p = q => melde(m, setze(U.arbeitet, { p: Math.round(q * 100) })); p(0);
    try { const r = await f(p); melde(m, ok || ''); return r; } catch (e) { console.error(e); melde(m, U.fehler); } finally { beschaeftigt = false; K.forEach(x => x.removeAttribute('aria-disabled')); }
  }
  const titel = () => E ? [E.texte.kopf1, E.texte.kopf2].join(' ') : name(), alsJpg = p => tu({ art: 'datei', als: 'jpg', breite: 1600 }, p);
  /* Link: nur was vom Beispiel abweicht, dazu Land und Tag, damit die Zeitung überall gleich aussieht */
  const dicht = t => { let b = ''; new TextEncoder().encode(t).forEach(z => { b += String.fromCharCode(z); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, klar = t => { const b = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); };
  function packe() { const s = stand(), A = ANFANG(), o = {}; Object.keys(s).forEach(k => { if (k === 'e' ? Object.keys(s.e).length : s[k] !== A[k] && s[k] !== '') o[k] = s[k]; }); if (Z.f) o.f = Z.f; o.d = Z.d || E && E.tag || new Date().toISOString().slice(0, 10); o.blatt = Z.blatt; if (Z.grund !== 'alt') o.grund = Z.grund; return location.origin + location.pathname + '#z=' + dicht(JSON.stringify(o)) + 'e'; }
  function entpacke(h) { try { return h.endsWith('e') ? pruefe(JSON.parse(klar(h.slice(0, -1)))) : null; } catch (e) { return null; } }
  async function kopiere(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const x = neu('textarea', 'nurhoer'); x.value = t; (schau.open ? schau : document.body).append(x); x.select(); let g = false; try { g = document.execCommand('copy'); } catch (f) {} x.remove(); return g; } }
  const TUN = {
    pdf: b => arbeite(b, async p => { speichere(await tu({ art: 'pdf', titel: titel() }, p), dateiname() + '.pdf'); zaehl('PDF', Z.blatt + ' ' + Z.grund); }, U.pdf_ok),
    jpg: b => arbeite(b, async p => { speichere(await alsJpg(p), dateiname() + '.jpg'); zaehl('Bild', Z.g); }, U.jpg_ok),
    teilen: b => arbeite(b, alsJpg).then(x => x && teile(x, dateiname() + '.jpg', 'image/jpeg').then(ok => ok && zaehl('Geteilt', Z.g))),
    async link(b) {
      if (!E) await drucken().catch(() => {}); const u = packe(), m = meldeBei(b), t = setze(U.link_text, { name: name() }); zaehl('Link', Z.g); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: t, url: u }); melde(m, foto ? U.link_foto.replace(/^[^.]*\.\s*/, '') : ''); return; } catch (e) { if (e.name === 'AbortError') return; } } melde(m, await kopiere(u) ? foto ? U.link_foto : U.link_ok : u);
    },
    film: b => filmen(b), presse: () => vorstellung(false), nochmal: () => vorstellung(false), gross: () => gross(), zurueck: () => zurueck(),
    aendern() { zu(); hin(zweispaltig() ? werk : buehne); if (gezeigt !== kennung()) drucken().catch(panne); }
  };
  an(document, 'click', e => { const b = e.target.closest('[data-tu]'); if (b && !beschaeftigt) TUN[b.dataset.tu](b); }); if (kannTeilen()) $$('.zg-ausgabe [data-tu=teilen]').forEach(b => { b.hidden = false; }); an(frisch, 'click', () => gross());

  /* Film: hochkant, acht Sekunden, mit Ton. Die Aufnahme läuft in Echtzeit */
  async function filmen(b) {
    if (!PR.filmart()) { melde(meldeBei(b), U.film_nein); return; } davor = bild === 'da' ? 'da' : ''; const nr = ++rund; ton.aus(); leeren(); auf(); bild = 'film'; wand.hidden = true; tonk.hidden = true;
    const k = neu('div', 'zg-filmda'), c = neu('canvas'), u = neu('div'), m = neu('p', 'zg-meld', U.laedt), K = neu('p', 'zg-knoepfe'); c.width = 720; c.height = 1280; m.setAttribute('role', 'status'); u.append(m, K); k.append(c, u); schau.append(k); zuk.focus({ preventScroll: true });
    try {
      const T1 = await bahnen(), r = await tu({ art: 'blatt', s: .84 }), I = await raeder(); await Promise.all(['ZG Anglo', 'FP Standard Sieben'].map(f => document.fonts.load(`40px "${f}"`, 'Ea!').catch(() => {}))); if (nr !== rund) return;
      const F = r.felder.filter(f => f.id === 'kopf1')[0], A = { bild: malerei, raeder: I, T: T1, W: PR.leinwand(PR.BR * 1.6, PR.HOCH * 1.6), dunkel: dunkel(), blatt: r.bild, klein: kleiner(r.bild, 500) }; melde(m, U.film_an);
      const f = await PR.film(A, { ruf: U.ruf, schrift: '"ZG Anglo",serif', schrift2: '"FP Standard Sieben",serif', fuss: 'truthfiles.app', fy: F ? klemme((F.y + F.h) / r.H, .1, .5) : .2 }, { c, ton: !ton.still, halt: () => nr !== rund }); if (nr !== rund) return;
      const v = neu('video'), n = dateiname() + '.' + f.art; v.controls = v.playsInline = v.loop = true; v.src = URL.createObjectURL(f.b); c.replaceWith(v); v.play().catch(() => {}); melde(m, U.film_ok); zaehl('Film', Z.g + ' ' + f.art); const s = neu('button', 'btn big', U.film_weg); an(s, 'click', () => speichere(f.b, n)); K.append(s);
      if (kannTeilen(f.art)) { const t = neu('button', matchMedia('(hover:none)').matches ? 'btn big' : 'zg-knopf', U.film_teilen); an(t, 'click', () => teile(f.b, n, f.b.type)); if (t.className === 'btn big') { s.className = 'zg-knopf'; K.prepend(t); } else K.append(t); } K.firstChild.focus({ preventScroll: true });
    } catch (e) { if (nr !== rund) return; console.error(e); melde(m, U.fehler); }
  }
  async function gross() {
    davor = bild === 'da' ? 'da' : ''; const nr = ++rund; ton.aus(); leeren(); auf(); bild = 'gross'; tonk.hidden = true; const k = neu('div', 'zg-gross'), m = neu('p', 'zg-meld', U.laedt); k.tabIndex = 0; k.append(m); schau.append(k); wand.hidden = true; const B = Math.max(820, Math.min(schau.clientWidth - 40, 1080));
    try { const r = await tu({ art: 'blatt', s: klemme(B * dichte(2) / 1000, 1, 1.7) }); if (nr !== rund) return; const c = kleiner(r.bild, r.bild.width); c.style.setProperty('width', B + 'px', 'important'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', setze(U.gelesen, { k: r.texte.kopf1 + ' ' + r.texte.kopf2 })); m.replaceWith(c); k.scrollLeft = (k.scrollWidth - k.clientWidth) / 2; k.focus({ preventScroll: true }); } catch (e) { console.error(e); melde(m, U.fehler); }
  }

  /* ---------- Post: Jemand hat eine Zeitung geschickt ---------- */
  const h1 = $('h1', kopf), vorspann = $('.lead', kopf), ALT = [[...h1.childNodes], vorspann.textContent]; let brief = null;
  function gastWeg() { gast = false; kopf.classList.remove('zg-post'); h1.replaceChildren(...ALT[0]); vorspann.textContent = ALT[1]; form.hidden = $('.zg-weiter').hidden = false; if (brief) { brief.remove(); brief = null; } delete Z.r; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  function zurueck() { zu(); gastWeg(); Z = eigener(); bahnVon = ''; fuelle(); bahnen().catch(() => {}); if (leinen) drucken().catch(panne); scrollTo({ top: 0, behavior: ruhig() ? 'auto' : 'smooth' }); n0.focus({ preventScroll: true }); zaehl('Post', 'zurück'); }
  function post() {
    if (!/^#z=/.test(location.hash)) return false; const m = /^#z=([\w-]+)$/.exec(location.hash), z = m && entpacke(m[1]); if (!z) { if (!$('.zg-kaputt')) form.before(neu('p', 'zg-ohne zg-kaputt', D.post.kaputt)); return false; }
    if (gast) gastWeg(); if (schau.open) zu(); gast = true; Z = z; foto = null; roh.hidden = true; fotoAuf(); h1.textContent = setze(D.post.h, { name: schoen(z.n) || $('#zg-n0').placeholder }); vorspann.textContent = D.post.p; form.hidden = $('.zg-weiter').hidden = true; kopf.classList.add('zg-post'); brief = neu('p', 'zg-knoepfe'); const b = neu('button', 'btn big', D.post.los); an(b, 'click', () => { kopf.classList.remove('zg-post'); vorstellung(true); }); brief.append(b); form.after(brief); scrollTo(0, 0);
    holeSatz().then(t => { if (gast && Z === z) { if (!z.n) h1.textContent = setze(D.post.h, { name: t.name }); fuelle(); bahnen().catch(() => {}); raeder(); } }).catch(() => {}); zaehl('Post', 'auf'); return true;
  }
  an(window, 'hashchange', post);

  /* ---------- Der kleine Fall ---------- */
  { const L = $$('.zg-leute li'), tk = $('.zg-tipps button'), ol = $('.zg-tipps ol'), schluss = $('.zg-geloest'); let nr = 0;
    const stempel = (li, t) => { const s = neu('span', 'zg-stempel', t); li.append(s); };
    L.forEach((li, i) => an($('button', li), 'click', e => {
      const b = e.currentTarget; if (i === 1) { L.forEach(x => { const k = $('button', x); if (k) k.remove(); }); stempel(li, D.fall.st[0]); $('.zg-tipps').hidden = true; const P = $$('p', schluss); P[0].textContent = D.fall.ja; P[1].textContent = D.fall.lohn; schluss.hidden = false; geloest = true; merken(GELOEST, '1'); stilAuf(); $('.zg-gesperrt').hidden = true; zaehl('Fall gelöst', nr + ' Tipps'); setTimeout(() => { hin(schluss, 'center'); schluss.focus({ preventScroll: true }); }, ruhig() ? 0 : 750); }
      else { li.classList.add('zg-frei_'); stempel(li, D.fall.st[1]); $('.zg-antwort', li).textContent = D.fall.a[i]; b.remove(); }
    }));
    an(tk, 'click', async () => { const li = neu('li', '', D.fall.tipps[nr]); ol.append(li); if (++nr === 2) try { const t = await holeSatz(); li.append(neu('span', 'nurhoer', ' ' + t.geheim.replace(/\s/g, '').split('').join(', '))); } catch (e) {} if (nr >= D.fall.tipps.length) tk.hidden = true; });
    an($('button', schluss), 'click', () => { Z.s = 'nacht'; Z.k = ''; radio('s', 'nacht'); radio('k', ''); sichern(); if (leinen) drucken().catch(panne); vorstellung(false); }); }

  /* ---------- Aufbau: Lichtkegel auf dem Schaubild ---------- */
  { const rahmen = $('.zg-planrahmen'), plan = $('.zg-planbild'), kegel = $('.zg-kegel'), K = $$('[data-t]', plan), N = $$('.zg-namen li'); let da = -1, sperre = 0, faellig = false;
    const zeig = i => { if (i < 0) return; const o = D.orte[i]; if (i !== da) { da = i; K.forEach((b, j) => b.setAttribute('aria-current', j === i)); N.forEach((n, j) => n.classList.toggle('zg-an', j === i)); kegel.hidden = false; if (kegel.style.getPropertyValue('--kb') === '') { const s = kegel.parentNode.style, m = $('img', plan); s.webkitMaskImage = s.maskImage = `url("${m.currentSrc || m.src}")`; } kegel.style.cssText = `--kx:${o[0] - 1};--ky:${o[1] - .6};--kb:${o[2] + 2};--kh:${o[3] + 1.2}`; } const R = rahmen.clientWidth, H = rahmen.clientHeight, b = plan.offsetWidth, h = plan.offsetHeight, schieb = (a, g) => g <= a ? (a - g) / 2 : null; if (h > H + 8) { const p = parseFloat(K[i].style.left), l0 = Math.min(o[0], p - 3), l1 = Math.max(o[0] + o[2], p + 3), g = klemme(Math.min(R * .95 / ((l1 - l0) / 100 * b), H * .6 / (o[3] / 100 * h)), 1, 2.4), x = (l0 + l1) / 200 * b, y = (o[1] + o[3] / 2) / 100 * h; plan.style.setProperty('--g', g); plan.style.transform = `translate(${schieb(R, b * g) ?? klemme(R / 2 - x * g, R - b * g, 0)}px,${schieb(H, h * g) ?? klemme(H / 2 - y * g, H - h * g, 0)}px) scale(${g})`; } else { plan.style.transform = ''; plan.style.removeProperty('--g'); } };
    const unten = () => N[0].getBoundingClientRect().left < rahmen.getBoundingClientRect().right - 20;   // die Liste steht unter dem Bild, nicht daneben
    const suche = () => { faellig = false; if (performance.now() < sperre) return; const r = plan.closest('section').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const y0 = unten() ? rahmen.getBoundingClientRect().bottom + 70 : innerHeight * .4; let gut = -1, weit = 1e9; N.forEach((n, i) => { const q = n.getBoundingClientRect(), d = Math.max(q.top - y0, y0 - q.bottom, 0); if (d < weit) { weit = d; gut = i; } }); if (weit < innerHeight * .5) zeig(gut); };
    an(window, 'scroll', () => { if (!faellig) { faellig = true; requestAnimationFrame(suche); } }, { passive: true }); an(window, 'resize', () => { if (da >= 0) zeig(da); });
    K.forEach((b, i) => an(b, 'click', () => { sperre = performance.now() + 1100; zeig(i); hin(N[i], unten() ? 'start' : 'center'); })); N.forEach((n, i) => an(n, 'click', () => { sperre = performance.now() + 300; zeig(i); })); }

  /* ---------- Von unten kürzen ---------- */
  { const A = $('.zg-absaetze'), P = $$('p', A), kn = $('.zg-kurz'), kl = $('.zg-kleb'), r = $('.zg-rest'), start = r.textContent; let n = P.length; kn.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6.500" r="2.700"/><circle cx="6" cy="17.500" r="2.700"/><path d="M8.300 8l12 8.500M8.300 16l12-8.500"/></svg>');
    const linie = () => P.forEach((p, i) => p.classList.toggle('zg-schnittlinie', i === n - 1 && n > 1)); linie();
    an(kn, 'click', () => { if (n < 2) return; const p = P[--n]; p.classList.add('zg-ab'); setTimeout(() => { if (p.classList.contains('zg-ab')) p.hidden = true; }, ruhig() ? 0 : 480); r.textContent = D.rest[P.length - n]; linie(); kl.hidden = false; if (n < 2) { kn.hidden = true; kl.focus({ preventScroll: true }); } });
    an(kl, 'click', () => { n = P.length; P.forEach(p => { p.hidden = false; p.classList.remove('zg-ab'); }); linie(); kn.hidden = false; kl.hidden = true; r.textContent = start; kn.focus({ preventScroll: true }); }); }

  /* ---------- Vorlage für Word und Google Docs: Jemand markiert die Schlagzeile und tippt darüber ----------
     Einmal, sobald das Blatt zu sehen ist, danach nur noch auf einen Klick. Dauert unter fünf Sekunden und bleibt dann stehen. */
  { const B = $('.zg-bogen'), P = $('.zg-tippen'), t = $('span', P); let n = 0, laeuft = false;
    const passt = s => { const a = t.textContent; t.style.fontSize = ''; t.textContent = s; const k = Math.min(1, P.clientWidth * .97 / t.offsetWidth); t.textContent = a; return k < 1 ? `calc(var(--g)*${k.toFixed(3)}cqw)` : ''; };
    async function tippe() {
      if (laeuft || ruhig()) return; laeuft = true; P.hidden = false; try { await document.fonts.load("40px 'FP League'", 'ÄÉ'); } catch (e) {} const s = D.tippen[n++ % D.tippen.length].toLocaleUpperCase(l), g = passt(s);
      P.className = 'zg-tippen zg-mark'; await warte(620); P.className = 'zg-tippen zg-cursor'; t.textContent = ''; t.style.fontSize = g; await warte(260); for (const x of s) { t.textContent += x; await warte(x === ' ' ? 110 : 62 + (t.textContent.length * 37) % 46); } await warte(900); P.className = 'zg-tippen'; laeuft = false; }
    an(B, 'click', () => { tippe(); });
    if (window.IntersectionObserver) { let uhr = 0; const w = new IntersectionObserver(X => { clearTimeout(uhr); if (X[0].isIntersecting) uhr = setTimeout(() => { w.disconnect(); tippe(); }, 900); }, { threshold: .6 }); w.observe(B); } }

  /* ---------- Anfang ---------- */
  const mitPost = post(); if (T) fuelle(); else { const nurDas = () => { ['s', 'k', 'a'].forEach(k => radio(k, Z[k])); radio('blattart', Z.blatt); radio('grund', Z.grund); namen(); leihAuf(); stilAuf(); Object.keys(ZETTEL).forEach(k => { feld(k).readOnly = !zweispaltig(); }); }; nurDas(); }
  /* Wer schon einmal hier war, sieht seine Zeitung gleich auf der Presse */
  if (!mitPost && hatStand) { const los = () => holeSatz().then(() => { fuelle(); return bahnen(); }).catch(() => {}); if (document.readyState === 'complete') setTimeout(los, 300); else an(window, 'load', () => setTimeout(los, 300)); }
  if (window.IntersectionObserver) { const w = new IntersectionObserver(X => { if (X.some(x => x.isIntersecting)) { w.disconnect(); werk.classList.add('zg-da'); } }, { rootMargin: '400px 0px' }); w.observe($('.zg-leih')); } else werk.classList.add('zg-da');
  /* Das Blatt auf dem Tisch wird gedruckt, sobald jemand hinsieht: mit dem Datum von heute und der Stadt des Landes */
  if (window.IntersectionObserver) { let uhr = 0; const w = new IntersectionObserver(X => { const da = X[0].isIntersecting; clearTimeout(uhr); if (da) uhr = setTimeout(() => { w.disconnect(); if (leinen) { zeigDas(); return; } holeSatz().then(() => { fuelle(); return drucken(); }).then(zeigDas).catch(() => {}); }, 450); }, { threshold: .35 }); w.observe(blatt); }
  function zeigDas() { setTimeout(() => { if (!E || tipp.textContent === U.tipp) buehne.classList.add('zg-still'); }, 9000); const f = flaeche('kopf1'); if (!f || aktiv || ruhig() || buehne.classList.contains('zg-still')) return; const i = neu('i', 'zg-rand'); blatt.append(i); lege(i, f, 6); i.animate({ opacity: [0, 1, .25, 1, 0] }, { duration: 2600, delay: 350, fill: 'both' }).finished.then(() => i.remove(), () => i.remove()); }
  window.TFZeitung = { get Z() { return Z; }, get E() { return E; }, get motor() { return motor; }, get bild() { return bild; }, packe, entpacke, bahnen, drucken, vorstellung };
})();
