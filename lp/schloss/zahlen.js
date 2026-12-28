/* Rechenwerk der Escape-Room-Blätter (lp/schloss/): baut zu jeder Zahl aus drei bis fünf Ziffern ein Rätsel, dessen Lösung genau diese Zahl ist.
   Hier wird nur gerechnet, gezeichnet wird in blaetter.js. Gleiche Saat, gleiches Rätsel. Alle Beweise: rechnen/beweis.cjs */
(function (welt) {
  'use strict';

  /* ---- Zufall mit fester Saat ---- */
  function zufall(saat) {
    var a = 2166136261, i; saat = String(saat);
    for (i = 0; i < saat.length; i++) { a ^= saat.charCodeAt(i); a = Math.imul(a, 16777619); }
    return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function ganz(r, von, bis) { return von + Math.floor(r() * (bis - von + 1)); }
  function eins(r, liste) { return liste[Math.floor(r() * liste.length)]; }
  function misch(r, liste) { var a = liste.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function reihe(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; }
  function ziffern(code) { return String(code).split('').map(Number); }
  function verschiedene(z) { return z.filter(function (x, i) { return z.indexOf(x) === i; }).length; }

  /* ==== 1. Notizbuch der Einbrecherin: aus den Fehlversuchen die Zahl schließen ==== */
  /* Jeder Versuch hat lauter verschiedene Ziffern. sitzt = richtige Ziffer am richtigen Platz, woanders = kommt vor, aber an anderer Stelle. */
  function werte(v, z) { var s = 0, k = 0, i; for (i = 0; i < v.length; i++) { if (v[i] === z[i]) s++; else if (z.indexOf(v[i]) >= 0) k++; } return [s, k]; }
  var LISTEN = {};
  function kandidaten(n, k) {
    var id = n + '/' + k; if (LISTEN[id]) return LISTEN[id];
    var aus = [], ende = Math.pow(10, n), x, z, i, y; for (x = 0; x < ende; x++) { z = []; y = x; for (i = n - 1; i >= 0; i--) { z[i] = y % 10; y = Math.floor(y / 10); } if (verschiedene(z) === k) aus.push(z); }
    return (LISTEN[id] = aus);
  }
  function passende(liste, zeilen) { return liste.filter(function (z) { return zeilen.every(function (q) { var w = werte(q.v, z); return w[0] === q.sitzt && w[1] === q.woanders; }); }); }
  /* So denkt ein Mensch: immer nur eine Zeile ansehen und alles streichen, was mit ihr und dem bisher Bekannten nicht geht. Kommt man so ans Ziel, muss niemand raten.
     Gibt die Reihenfolge der hilfreichen Zeilen zurück, sonst null. */
  function denken(zeilen, n, k) {
    var platz = [], drin = {}, raus = {}, weg = [], i, d, fertig = false, runde = 0; for (i = 0; i < n; i++) platz.push(reihe(10));
    function aufraeumen() {
      var neu = true; while (neu) {
        neu = false; if (Object.keys(drin).length === k) for (d = 0; d < 10; d++) if (!drin[d] && !raus[d]) { raus[d] = 1; neu = true; }
        if (10 - Object.keys(raus).length === k) for (d = 0; d < 10; d++) if (!raus[d] && !drin[d]) { drin[d] = 1; neu = true; }
        for (i = 0; i < n; i++) { var v = platz[i].filter(function (x) { return !raus[x]; }); if (k === n && v.length > 1) v = v.filter(function (x) { return !platz.some(function (p, j) { return j !== i && p.length === 1 && p[0] === x; }); }); if (v.length < platz[i].length) { platz[i] = v; neu = true; } if (v.length === 1 && !drin[v[0]]) { drin[v[0]] = 1; neu = true; } }
        for (d = 0; d < 10; d++) { var wo = reihe(n).filter(function (j) { return platz[j].indexOf(d) >= 0; }); if (!wo.length && !raus[d]) { raus[d] = 1; neu = true; } if (drin[d] && wo.length === 1 && platz[wo[0]].length > 1) { platz[wo[0]] = [d]; neu = true; } }
      }
    }
    function zeile(q) {
      var arten = Math.pow(3, n), m, sicht = [], dr = null, ra = null, j; for (j = 0; j < n; j++) sicht.push({});
      for (m = 0; m < arten; m++) {
        var a = [], y = m, s = 0, w = 0, ok = true; for (j = 0; j < n; j++) { a[j] = y % 3; y = Math.floor(y / 3); if (a[j] === 2) s++; else if (a[j] === 1) w++; } if (s !== q.sitzt || w !== q.woanders) continue;
        for (j = 0; j < n && ok; j++) { var x = q.v[j]; if (a[j] === 2 && platz[j].indexOf(x) < 0 || a[j] === 0 && drin[x] || a[j] && raus[x]) ok = false; } if (!ok) continue;
        var p = platz.map(function (l, i2) { return a[i2] === 2 ? [q.v[i2]] : l.filter(function (x2) { var i3 = q.v.indexOf(x2); return i3 < 0 || a[i3] && i3 !== i2; }); }); if (p.some(function (l) { return !l.length; })) continue;
        for (j = 0; j < n && ok; j++) if (a[j] === 1 && !p.some(function (l) { return l.indexOf(q.v[j]) >= 0; })) ok = false; if (!ok) continue;
        p.forEach(function (l, i2) { l.forEach(function (x2) { sicht[i2][x2] = 1; }); }); var hier = {}, fort = {}; for (j = 0; j < n; j++) (a[j] ? hier : fort)[q.v[j]] = 1;
        dr = dr ? schnitt(dr, hier) : hier; ra = ra ? schnitt(ra, fort) : fort;
      }
      if (!dr) return false; var vorher = JSON.stringify([platz, drin, raus]);
      platz = platz.map(function (l, i2) { return l.filter(function (x2) { return sicht[i2][x2]; }); }); Object.keys(dr).forEach(function (x2) { drin[x2] = 1; }); Object.keys(ra).forEach(function (x2) { raus[x2] = 1; }); aufraeumen(); return JSON.stringify([platz, drin, raus]) !== vorher;
    }
    function schnitt(a, b) { var c = {}; Object.keys(a).forEach(function (x) { if (b[x]) c[x] = 1; }); return c; }
    aufraeumen();
    while (!fertig && runde++ < 12) { var etwas = false; for (i = 0; i < zeilen.length; i++) { var ii = i; if (zeile(zeilen[ii])) { etwas = true; weg.push(ii); if (platz.every(function (l) { return l.length === 1; })) { fertig = true; break; } } i = ii; } if (!etwas) break; }
    return fertig ? weg : null;
  }
  function notizbuch(z, r) {
    var n = z.length, k = verschiedene(z), alle = kandidaten(n, k), soll = { 3: 5, 4: 6, 5: 7 }[n], beste = null, runde, i, j;
    for (runde = 0; runde < 60; runde++) {
      var zeilen = [], rest = alle, schritt = 0;
      while (rest.length > 1 && zeilen.length < soll + 2) {
        var probe = rest, f = 1; if (rest.length > 500) { probe = []; for (i = 0; i < 400; i++) probe.push(rest[Math.floor(r() * rest.length)]); f = rest.length / 400; }
        var ziel = Math.max(1, rest.length / Math.pow(rest.length, 1 / Math.max(1, soll - zeilen.length))), wahl = null, wert = Infinity;
        for (i = 0; i < 18; i++) {
          var v = misch(r, reihe(10)).slice(0, n), w = werte(v, z);
          if (w[0] === n || w[0] + w[1] > (n === 3 ? 2 : 3) || w[0] > (n === 5 ? 2 : 1) || zeilen.some(function (q) { return q.v.join() === v.join(); })) continue;
          if (schritt === 0 && w[0] + w[1] !== (n === 5 && k > 3 ? 1 : 0) && k + n <= 10 && i < 12) continue;
          var m = 0; for (j = 0; j < probe.length; j++) { var u = werte(v, probe[j]); if (u[0] === w[0] && u[1] === w[1]) m++; }
          var a = Math.abs(Math.log(Math.max(1, m * f) / ziel)); if (a < wert) { wert = a; wahl = { v: v, sitzt: w[0], woanders: w[1] }; }
        }
        if (!wahl) break; zeilen.push(wahl); rest = passende(rest, [wahl]); schritt++;
      }
      if (rest.length !== 1) continue;
      /* jede Zeile muss nötig sein, und es muss ohne Raten gehen */
      for (i = zeilen.length - 1; i >= 0 && k > 1; i--) { var ohne = zeilen.filter(function (_, q) { return q !== i; }); if (ohne.length > 2 && denken(ohne, n, k)) zeilen = ohne; }
      var weg = denken(zeilen, n, k), guete = (weg ? 0 : 100) + Math.abs(zeilen.length - soll) * 10 + (weg ? Math.abs(weg.length - soll - 2) : 0);
      if (!beste || guete < beste.guete) beste = { zeilen: zeilen, guete: guete, weg: weg }; if (guete <= (runde > 14 ? 21 : 3)) break;
    }
    var ordnung = misch(r, reihe(beste.zeilen.length)), aus = ordnung.map(function (x) { return beste.zeilen[x]; });
    return { zeilen: aus, verschiedene: k, weg: denken(aus, n, k) };
  }

  /* ==== 2. Zehnfingerkarte: Abdrücke vom Schloss mit der Kartei vergleichen. Feld 1 bis 9 und 10 (zählt als 0) ==== */
  function kartei(z, r) { return { abdruecke: z.map(function (d) { return { finger: d, dreh: (r() - .5) * 1.1, x: (r() - .5) * .16, y: (r() - .5) * .18, weite: .62 + r() * .14, kraft: .72 + r() * .28, saat: ganz(r, 1, 99999) }; }) }; }

  /* ==== 3. Zwei Lochkarten (80 Spalten, 12 Zeilen wie ab 1928): erst übereinander gegen das Licht wird die Zahl sichtbar ==== */
  /* Zwei Spalten bilden ein Feld. Auf jeder Karte ist in jedem Feld genau eine Hälfte gelocht, welche, bestimmt der Zufall. Ein Feld der Ziffer ist auf beiden Karten verschieden gelocht, jedes andere gleich. Eine Karte allein verrät deshalb nichts. */
  var PUNKTE = ['011110 111111 110011 110011 110011 110011 110011 110011 111111 011110', '001100 011100 111100 001100 001100 001100 001100 001100 111111 111111', '011110 111111 110011 000011 000111 001110 011100 111000 111111 111111', '111110 111111 000011 000011 011110 011110 000011 000011 111111 111110', '000110 001110 011110 110110 110110 111111 111111 000110 000110 000110', '111111 111111 110000 110000 111110 111111 000011 110011 111111 011110', '001110 011110 111000 110000 111110 111111 110011 110011 111111 011110', '111111 111111 000011 000110 000110 001100 001100 011000 011000 011000', '011110 111111 110011 110011 011110 111111 110011 110011 111111 011110', '011110 111111 110011 110011 111111 011111 000011 000111 011110 011100'].map(function (s) { return s.split(' '); });
  var FELDER = 40, ZEILEN = 12;
  function lochkarten(z, r) {
    var bild = [], a = [], b = [], y, x, breite = z.length * 6 + (z.length - 1) * 2, x0 = Math.floor((FELDER - breite) / 2);
    for (y = 0; y < ZEILEN; y++) { bild[y] = []; for (x = 0; x < FELDER; x++) bild[y][x] = 0; }
    z.forEach(function (d, i) { PUNKTE[d].forEach(function (s, zy) { s.split('').forEach(function (p, zx) { if (p === '1') bild[zy + 1][x0 + i * 8 + zx] = 1; }); }); });
    for (y = 0; y < ZEILEN; y++) { a[y] = []; b[y] = []; for (x = 0; x < FELDER; x++) { var h = r() < .5 ? 1 : 0; a[y].push(h, 1 - h); var g = bild[y][x] ? 1 - h : h; b[y].push(g, 1 - g); } }
    return { a: a, b: b };
  }

  /* ==== 4. Stadtplan und Fahrtenbuch: Jede Taxifahrt zeichnet auf dem Plan eine Ziffer ==== */
  /* Neun Straßen von Norden nach Süden (v0 bis v8), neun von Westen nach Osten (h0 bis h8). Eine Ziffer ist zwei Blocks breit und vier hoch. */
  var WEGE = {
    0: [[[0, 0], [2, 0], [2, 4], [0, 4], [0, 0]], [[2, 4], [0, 4], [0, 0], [2, 0], [2, 4]], [[0, 4], [0, 0], [2, 0], [2, 4], [0, 4]]],
    1: [[[0, 0], [0, 4]], [[0, 2], [0, 0], [0, 4]]],
    2: [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 4], [2, 4]]],
    3: [[[0, 0], [2, 0], [2, 2], [0, 2], [2, 2], [2, 4], [0, 4]]],
    4: [[[0, 0], [0, 2], [2, 2], [2, 0], [2, 4]]],
    5: [[[2, 0], [0, 0], [0, 2], [2, 2], [2, 4], [0, 4]]],
    6: [[[2, 0], [0, 0], [0, 4], [2, 4], [2, 2], [0, 2]]],
    7: [[[0, 0], [2, 0], [2, 4]]],
    8: [[[0, 2], [0, 0], [2, 0], [2, 4], [0, 4], [0, 2], [2, 2]], [[2, 2], [2, 4], [0, 4], [0, 0], [2, 0], [2, 2], [0, 2]]],
    9: [[[2, 2], [0, 2], [0, 0], [2, 0], [2, 4], [0, 4]]]
  };
  function plan(z, r) {
    var frei = []; reihe(7).forEach(function (x) { reihe(5).forEach(function (y) { frei.push([x, y]); }); }); frei = misch(r, frei); var genommen = [];
    return {
      fahrten: z.map(function (d) {
        var weg = eins(r, WEGE[d]).slice(), ort = null, g; if (r() < .5) weg.reverse();
        for (g = 4; !ort; g--) ort = frei.filter(function (f) { return genommen.every(function (q) { return Math.abs(q[0] - f[0]) + Math.abs(q[1] - f[1]) >= g; }); })[0]; genommen.push(ort);
        var p = weg.map(function (q) { return [q[0] + ort[0], q[1] + ort[1]]; }), strassen = [], i;
        for (i = 1; i < p.length; i++) { var quer = p[i][1] === p[i - 1][1], s = quer ? 'h' + p[i][1] : 'v' + p[i][0], letzte = strassen[strassen.length - 1]; if (letzte && letzte.s === s) letzte.wende = quer ? 'v' + p[i - 1][0] : 'h' + p[i - 1][1]; else strassen.push({ s: s }); }
        return { von: ['v' + p[0][0], 'h' + p[0][1]], strassen: strassen, bis: ['v' + p[p.length - 1][0], 'h' + p[p.length - 1][1]], punkte: p };
      })
    };
  }

  /* ==== 5. Zeitung mit Knick: obere Hälfte der einen, untere Hälfte der anderen Losnummer ==== */
  /* Die Ziffern sind so gebaut, dass Hälften zusammenpassen: a oben, b rechts oben, c rechts unten, d unten, e links unten, f links oben, g Mitte */
  var STRICHE = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcfg'];
  function haelften(d) { var s = STRICHE[d], hat = function (x) { return s.indexOf(x) >= 0 ? x : ''; }; return [hat('a') + hat('b') + hat('f') + hat('g'), hat('c') + hat('d') + hat('e') + hat('g')]; }
  function paare(t) { var aus = [], h = haelften(t), a, b; for (a = 0; a < 10; a++) for (b = 0; b < 10; b++) if (haelften(a)[0] === h[0] && haelften(b)[1] === h[1]) aus.push([a, b]); return aus; }
  function falz(z, r) {
    var i, o, u, best = null, wert = Infinity;
    for (i = 0; i < 40; i++) {
      var p = z.map(function (t) { return eins(r, paare(t)); }); o = p.map(function (x) { return x[0]; }); u = p.map(function (x) { return x[1]; });
      var w = 0; z.forEach(function (t, j) { if (o[j] === t) w++; if (u[j] === t) w++; }); if (o.join('') === z.join('')) w += 9; if (u.join('') === z.join('')) w += 9; if (w < wert) { wert = w; best = { oben: o, unten: u }; }
    }
    best.verrat = wert; best.los = ganz(r, 1, 1e6); return best;
  }

  /* ==== 6. Stehengebliebene Uhren und Ankunftstafel: Verspätung in Minuten ist die Ziffer ==== */
  /* Zeiten in Minuten seit Mitternacht. Alle Uhren gehen gleich viele Minuten vor, das steht klein auf der Tafel. */
  function uhren(z, r) {
    var n = 8, zeit = ganz(r, 835, 862), zuege = [], orte = misch(r, reihe(12)).slice(0, n), i; for (i = 0; i < n; i++) { zuege.push({ ort: orte[i], plan: zeit }); zeit += ganz(r, 23, 41); }
    var mit = misch(r, reihe(n)).slice(0, z.length).sort(function (a, b) { return a - b; }), vor = ganz(r, 2, 6);
    return { zuege: zuege, vor: vor, uhren: misch(r, z.map(function (d, j) { var t = zuege[mit[j]]; return { ort: t.ort, zeit: t.plan + d + vor, dreh: (r() - .5) * .9 }; })) };
  }

  /* ==== 7. Räderwerk: Die Kurbel dreht sich, welche Zahl steht danach unter dem Zeiger? ==== */
  /* Kein Zahlenrad hat weniger als 16 Zähne, sonst werden die Ziffern zu klein. Die Räder greifen der Reihe nach ineinander, jedes läuft andersherum als sein Nachbar. Zahlen 0 bis 9 stehen im Uhrzeigersinn auf dem Rad. */
  function raederwerk(z, r) {
    var i, versuch, mehr = [16, 18, 20, 24, 25, 28, 30, 32, 35, 36, 40];
    for (versuch = 0; ; versuch++) {
      var k = eins(r, [12, 14, 16, 18, 20]), runden = eins(r, [2, 3, 4, 5]), sinn = r() < .5 ? 1 : -1, weg = k * runden, gut = mehr.filter(function (t) { var s = 10 * weg / t; return t !== k && s === Math.floor(s) && s % 10; });
      if (gut.length < 3) continue; gut = misch(r, gut.length < z.length ? gut.concat(gut) : gut).slice(0, z.length); if (verschiedene(gut.map(function (t) { return 10 * weg / t % 10; })) < 3 || gut.some(function (t, i) { return i && gut[i - 1] === t; })) continue;
      if (gut.reduce(function (a, b) { return a + b; }, 0) > (z.length === 5 ? 138 : z.length === 4 ? 106 : 84) && versuch < 2000) continue;
      return { kurbel: { z: k, runden: runden, sinn: sinn }, raeder: gut.map(function (t, i) { var s = i % 2 ? sinn : -sinn, schritte = 10 * weg / t; return { z: t, sinn: s, start: ((z[i] + s * schritte) % 10 + 10) % 10 }; }) };
    }
  }

  /* ==== 8. Bücherbrett: Der Zettel beschreibt Bücher, auf ihren Rücken stehen die Ziffern ==== */
  /* Reihenfolge und Aussehen liegen fest (gerechnetes Bild), nur die Nummern wechseln. */
  var BUECHER = [
    { bild: 'schluessel', farbe: 'gruen' }, { bild: 'mond', farbe: 'rot' }, { bild: 'rabe', farbe: 'schwarz' }, { bild: 'anker', farbe: 'blau' }, { bild: 'rose', farbe: 'rot' },
    { bild: 'auge', farbe: 'braun' }, { bild: 'krone', farbe: 'gruen' }, { bild: 'fisch', farbe: 'blau' }, { bild: 'kerze', farbe: 'rot' }, { bild: 'stern', farbe: 'braun' }
  ];
  /* Buch 5 (Index 5) steht auf dem Kopf, Buch 6 ist das höchste, Buch 1 das dünnste, Buch 3 das dickste */
  var BESONDERS = { kopf: 5, hoch: 6, duenn: 1, dick: 3 };
  var LEICHT = { mitte: 0, neben: 0, zwischen: 1, kopf: 2, hoch: 2, duenn: 2, dick: 2 };
  function buecherbrett(z, r) {
    var nummern = misch(r, reihe(10)), letzte = '', benutzt = {};
    function gewicht(x) { return x.art in LEICHT ? LEICHT[x.art] : x.k > 1 ? 1 : 3; }
    var zeilen = z.map(function (d) {
      var i = nummern.indexOf(d), a = [], k;
      for (k = 1; k <= 3; k++) { if (i - k >= 0) a.push({ art: 'rechts', k: k, von: i - k }); if (i + k < 10) a.push({ art: 'links', k: k, von: i + k }); }
      if (i > 0 && i < 9) a.push({ art: 'zwischen', von: i - 1, bis: i + 1 });
      if (i > 1 && i < 8) a.push({ art: 'mitte', von: i - 2, bis: i + 2 });
      Object.keys(BESONDERS).forEach(function (b) { if (BESONDERS[b] === i) a.push({ art: b }); if (BESONDERS[b] === i - 1) a.push({ art: 'neben', was: b, seite: 'rechts' }); if (BESONDERS[b] === i + 1) a.push({ art: 'neben', was: b, seite: 'links' }); });
      a = misch(r, a); function frei(x) { return !benutzt[JSON.stringify(x)]; } function neu(x) { return frei(x) && x.art !== letzte; }
      var wahl = a.filter(neu); if (!wahl.length) wahl = a.filter(frei); if (!wahl.length) wahl = a; wahl.sort(function (x, y) { return gewicht(x) - gewicht(y); });
      letzte = wahl[0].art; benutzt[JSON.stringify(wahl[0])] = 1; return wahl[0];
    });
    return { nummern: nummern, zeilen: zeilen };
  }

  var ARTEN = { notizbuch: notizbuch, kartei: kartei, lochkarten: lochkarten, plan: plan, falz: falz, uhren: uhren, raederwerk: raederwerk, buecherbrett: buecherbrett };
  function mach(art, code, saat) { var z = ziffern(code), d = ARTEN[art](z, zufall(art + '|' + code + '|' + (saat || 0))); d.art = art; d.n = z.length; return d; }

  var TF = { mach: mach, arten: Object.keys(ARTEN), zufall: zufall, ganz: ganz, misch: misch, werte: werte, kandidaten: kandidaten, denken: denken, haelften: haelften, striche: STRICHE, punkte: PUNKTE, felder: FELDER, zeilen: ZEILEN, buecher: BUECHER, besonders: BESONDERS };
  welt.TFZahlen = TF; if (typeof module !== 'undefined' && module.exports) module.exports = TF;
})(typeof window !== 'undefined' ? window : globalThis);
