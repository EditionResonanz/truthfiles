/* Baut aus Namen und Texten einen Foliensatz (TFDeck). Jede Folie ist eine Liste aus Texten, Bildern, Flächen und Linien auf 1280 x 720 Einheiten.
   Dieselbe Liste malt die Seite (male) und schreibt die PowerPoint-Datei (pptx.js), darum sehen beide gleich aus. */
(w => {
  'use strict';
  const B = 1280, H = 720, TINTE = '#1d1511', PAPIER = '#f2e8d3', BLUT = '#a3211f', MESSING = '#c9a25c', HELL = '#f6ecd8', MATT = '#cdbd9f', DUNKEL = '#5a4632';
  const FAM = { k: "'Playfair Display','Folien Ersatz',Georgia,serif", t: "'Special Elite','Courier New',monospace", h: "'La Belle Aurore',cursive", l: "'Folien League','Arial Narrow',sans-serif" };

  /* ---------- Platzhalter ---------- */
  const VOKAL = /^[aeiouyhàâäæéèêëîïôöœùûü]/i;
  /* {N} Name, {de:N} und {que:N} kürzen sich im Französischen vor Vokalen, {T} die eigene Tat */
  const fuelle = (t, w) => String(t == null ? '' : t).replace(/\{(?:(de|que|en|a):)?(\w+)\}/g, (x, vor, k) => { const n = w[k] == null ? x : w[k]; return !vor ? n : vor === 'de' ? (VOKAL.test(n) ? 'd’' : 'de ') + n : vor === 'que' ? (VOKAL.test(n) ? 'qu’' : 'que ') + n : vor === 'a' ? (/^a/i.test(n) ? 'ad ' : 'a ') + n : vor + ' ' + n; });
  const gross1 = t => t ? t.charAt(0).toLocaleUpperCase() + t.slice(1) : t;
  /* kleiner Zufall mit festem Anfang: dieselbe Zahl gibt immer denselben Vortrag */
  const wuerfel = saat => { let s = (saat >>> 0) || 1; return n => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; }; };
  const zahlAus = t => { let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };

  /* ---------- Bausteine ---------- */
  const text = (k, t, x, y, b, h, s, f, mehr) => Object.assign({ a: 'text', k, t, x, y, b, h, s, f, c: TINTE, al: 'l', v: 'o', z: 1.2, d: 0, g: f === 'k' ? 800 : 400, n: 0 }, mehr);
  const bild = (q, x, y, b, h, mehr) => Object.assign({ a: 'bild', q, x, y, b, h, d: 0, n: 0 }, mehr);
  const flaeche = (x, y, b, h, c, mehr) => Object.assign({ a: 'flaeche', x, y, b, h, c, d: 0, n: 0 }, mehr);
  const linie = (x1, y1, x2, y2, c, dick, mehr) => Object.assign({ a: 'linie', x1, y1, x2, y2, c, dick, n: 0 }, mehr);
  const stempel = (k, t, x, y, b, h, c, d, mehr) => Object.assign({ a: 'stempel', k, t, x, y, b, h, c, d, n: 0 }, mehr);
  const foto = (x, y, b, h, d, mehr) => Object.assign({ a: 'foto', x, y, b, h, d, n: 0 }, mehr);
  const kopf = (k, t, mehr) => text(k, t, 96, 58, 1088, 100, 66, 'k', Object.assign({ v: 'm', z: 1.05, rolle: 'h' }, mehr));

  /* Balken wachsen beim Vorführen einer nach dem anderen */
  function balken(liste, x, y, b, zeile, ab) {
    const r = [], lang = b - 190; liste.forEach(([name, l, wert], i) => { const oben = y + i * zeile, n = ab + i, L = Math.max(5, lang * l / 100);
      r.push(text('b' + i, name, x, oben, b, 36, 25, 't', { v: 'm', n, z: 1.1 }), flaeche(x, oben + 38, L, 34, l > 1 ? BLUT : '#7d6a55', { n, wachs: 1, balken: i, voll: lang, wert: l }), text('w' + i, wert, x + L + 16, oben + 36, 178, 38, 29, 'k', { v: 'm', n, z: 1.05 })); }); return r;
  }
  const zeitleiste = (liste, x, y, b, zeile) => liste.flatMap(([wann, was], i) => [text('z' + i, wann, x, y + i * zeile, 216, zeile - 16, 31, 't', { c: BLUT, v: 'm', n: i, z: 1.12, gr: 'z' }), text('e' + i, was, x + 236, y + i * zeile, b - 236, zeile - 16, 43, 'k', { v: 'm', g: 700, n: i, z: 1.14, gr: 'e' })]);
  const einwaende = (liste, x, y, b, zeile, ab) => liste.flatMap((t, i) => [text('nr' + i, String(i + 1), x, y + i * zeile, 48, zeile - 14, 54, 'l', { c: BLUT, v: 'm', al: 'm', n: ab + i, z: 1, fest: 1 }), text('g' + i, t, x + 66, y + i * zeile, b - 66, zeile - 14, 38, 'k', { v: 'm', g: 700, n: ab + i, z: 1.14, gr: 'g' })]);

  /* ---------- Der Prozess gegen einen Freund ---------- */
  function prozess(D, Z) {
    const F = D.F, f = Object.assign({}, D.faelle.find(x => x.id === Z.fall) || D.faelle[0]), w = { N: Z.N, P: Z.P, A: Z.A, B: Z.B, T: gross1(Z.T || (D.U || {}).eigen_ph || '…') }, t = x => fuelle(x, w), nr = 1000 + zahlAus(Z.N + f.id) % 8999, bi = f.id === 'eigen' ? 'akte' : f.id;
    const S = [];
    S.push({ id: 'titel', grund: 'akte', el: [
      text('akte', t(F.akte).replace('{NR}', nr), 128, 92, 560, 34, 25, 't', { c: DUNKEL, v: 'm' }),
      text('gegen', F.gegen, 128, 176, 640, 66, 52, 'k', { ks: 1, g: 400, v: 'u', z: 1.05 }), text('name', w.N, 122, 240, 672, 182, 176, 'k', { g: 900, v: 'm', z: 1, eng: 1, rolle: 'h' }),
      text('tat', t(f.titel), 128, 430, 650, 92, 36, 't', { z: 1.2, c: BLUT, schoen: 1 }), text('von', w.P ? t(F.vortrag) : F.anklage, 128, 566, 640, 38, 27, 't', { c: DUNKEL, v: 'm' }),
      foto(848, 112, 288, 356, 3.5, { klammer: 1 }), stempel('stempel', F.stempel, 800, 506, 366, 92, BLUT, -7, { n: 1 })] });
    S.push({ id: 'tat', grund: 'blatt', el: [text('vor', F.tat, 128, 96, 600, 34, 26, 't', { c: BLUT, v: 'm' }), text('titel', t(f.titel), 126, 136, 648, 182, 62, 'k', { g: 900, v: 'm', z: 1.06, rolle: 'h' }), text('text', t(f.text), 128, 336, 648, 312, 32, 't', { z: 1.36 }), bild('st_' + bi, 852, 166, 352, 352, { d: 3, rahmen: 1 })] });
    S.push({ id: 'zeit', grund: 'bogen', el: [kopf('titel', F.ablauf)].concat(zeitleiste(f.zeit.map(([a, b]) => [a, t(b)]), 104, 186, 1072, 112)) });
    S.push({ id: 'beweis', grund: 'tisch', el: [bild('st_' + bi, 72, 128, 464, 464, { d: -2.5, rahmen: 1 }), flaeche(588, 64, 624, 592, PAPIER, { schatten: 1 }), text('titel', t(F.beweis).replace('{X}', t(f.beweis[0])), 624, 88, 552, 112, 41, 'k', { v: 'm', z: 1.08, rolle: 'h' })].concat(balken(f.beweis[1].map(x => [t(x[0]), x[1], x[2]]), 626, 214, 548, f.beweis[1].length > 3 ? 86 : 104, 1), [text('unter', t(f.beweis[2]), 626, 572, 548, 62, 22, 't', { c: DUNKEL, v: 'm', n: f.beweis[1].length, z: 1.2 })]) });
    S.push({ id: 'zeugen', grund: 'tisch', el: [kopf('titel', F.zeugen, { c: HELL })].concat([['A', f.z1, 76, 178, -1.4], ['B', f.z2, 664, 208, 1.2]].flatMap(([k, z, x, y, d], i) => [flaeche(x, y, 540, 424, PAPIER, { schatten: 1, d, n: i }), text('z' + (i + 1), D.L.auf + t(z) + D.L.zu, x + 40, y + 34, 460, 280, 52, 'k', { ks: 1, g: 400, v: 'm', d, z: 1.2, n: i, gr: 'q', dreh: [x + 270, y + 212] }), text('w' + (i + 1), Z[k], x + 40, y + 338, 460, 44, 31, 't', { c: BLUT, d, v: 'm', n: i, dreh: [x + 270, y + 212] })])) });
    S.push({ id: 'reihe', grund: 'reihe', el: [text('titel', F.reihe, 96, 34, 1088, 72, 56, 'k', { c: HELL, v: 'm', al: 'm', z: 1, rolle: 'h' }), foto(536, 232, 208, 268, 0, { karte: 1 })].concat(F.reihe_l.map((x, i) => [flaeche(66 + i * 232, 566, 218, 52, i === 2 ? BLUT : '#231a15', { rand: i === 2 ? '#e7b9a6' : '#8a765a' }), text('l' + i, t(x), 70 + i * 232, 568, 210, 48, 25, 't', { c: HELL, al: 'm', v: 'm', z: 1.05 })]).flat(), [{ a: 'kreis', x: 498, y: 190, b: 284, h: 350, c: '#d13a30', n: 1 }, text('unter', F.reihe_t, 96, 634, 1088, 56, 26, 't', { c: HELL, al: 'm', v: 'm', n: 1 })]) });
    const ecken = [[74, 150, -3], [886, 142, 2.5], [70, 470, 2], [890, 478, -2]];
    S.push({ id: 'tafel', grund: 'tafel', el: [text('titel', t(F.tafel), 96, 34, 1088, 82, 50, 'k', { c: HELL, v: 'm', al: 'm', z: 1.04, rolle: 'h' })].concat(ecken.map(([x, y], i) => linie(x + 160, y + 22, 640, 246, '#c8322b', 4, { n: i + 1 })), [foto(516, 236, 248, 306, -1.5, { nadel: 1 })], ecken.flatMap(([x, y, d], i) => [flaeche(x, y, 320, 168, PAPIER, { d, schatten: 1, nadel: 1, n: i + 1 }), text('f' + i, t(f.faden[i]), x + 18, y + 36, 284, 122, 30, 't', { d, v: 'm', al: 'm', n: i + 1, z: 1.2, gr: 'f', vor: 1, dreh: [x + 160, y + 84] })])) });
    S.push({ id: 'alibi', grund: 'bogen', el: [kopf('titel', F.alibi), text('v', F.alibi_v, 104, 164, 1072, 36, 25, 't', { c: BLUT, v: 'm' }), text('zitat', D.L.auf + t(f.alibi) + D.L.zu, 102, 200, 1076, 118, 46, 'k', { ks: 1, g: 400, v: 'm', z: 1.16 }), text('g', F.alibi_g, 104, 336, 1072, 36, 25, 't', { c: BLUT, v: 'm', n: 1 })].concat(einwaende(f.gegen.map(t), 100, 382, 1080, 88, 1)) });
    return S.concat(wahlUrteil(D, Z, { h: F.wahl, t: t(F.wahl_t), ja: F.ja, nein: F.nein, jh: F.ja_h, nh: F.nein_h, js: F.ja, ns: F.nein, jt: t(f.urteil), nt: t(f.frei), jv: F.strafe, patt: F.patt, patt_t: t(F.patt_t) }));
  }

  /* ---------- Ein Vortrag über irgendetwas ---------- */
  const DINGE = ['pommes', 'unterwegs', 'sprach', 'ende', 'gelesen', 'decke', 'leer', 'regeln', 'schlaf', 'pflanze', 'mail', 'singen'], SELTSAM = ['taube', 'dackel', 'ente', 'stuhl', 'kartoffel', 'gans', 'schnecke'];
  function vortrag(D, Z) {
    /* Z.wahl legt die Stücke fest (Karaoke: nichts doppelt), sonst entscheidet die Zahl Z.saat. Anzahl und Reihenfolge der Stücke nie mehr ändern, sonst zeigen verschickte Links einen anderen Vortrag */
    const M = D.M, W = Z.wahl || {}, r = wuerfel(Z.saat || 1), greif = (k, n) => k in W ? W[k] % n : r(n), zieh = (k, l) => l[greif(k, l.length)], w = { N: Z.N, P: Z.P, T: gross1(Z.T) }, t = x => fuelle(x, w), S = [];
    r(7); const s1 = zieh('s', M.satz), z1 = zieh('z', M.zeit), b1 = zieh('b', M.bild), k1 = zieh('k', M.balken), e1 = zieh('e', M.einwand), q1 = zieh('q', M.zitat), d1 = zieh('d1', SELTSAM), n2 = greif('d2', DINGE.length), n3 = greif('d3', DINGE.length), d2 = DINGE[n2], d3 = DINGE[n3 === n2 ? (n3 + 1) % DINGE.length : n3];
    S.push({ id: 'titel', grund: 'akte', el: [text('akte', M.akte, 128, 92, 560, 34, 25, 't', { c: DUNKEL, v: 'm' }), text('name', w.T, 124, 150, 668, 356, 92, 'k', { g: 900, v: 'm', z: 1.03, rolle: 'h' }), text('von', Z.P ? t(M.von) : M.niemand, 128, 560, 640, 34, 24, 't', { c: DUNKEL, v: 'm' }), bild('st_' + d2, 842, 132, 310, 310, { d: 3.5, rahmen: 1 }), stempel('stempel', M.stempel, 800, 506, 366, 92, BLUT, -7, { n: 1 })] });
    S.push({ id: 'satz', grund: 'blatt', el: [text('titel', t(s1[0]), 126, 112, 640, 208, 64, 'k', { g: 900, v: 'm', z: 1.05, rolle: 'h' }), text('text', t(s1[1]), 128, 346, 636, 270, 31, 't', { z: 1.42 }), bild('st_' + d3, 852, 166, 352, 352, { d: 3, rahmen: 1 })] });
    S.push({ id: 'zeit', grund: 'bogen', el: [kopf('titel', t(z1[0]))].concat(zeitleiste(z1[1], 104, 186, 1072, 112)) });
    S.push({ id: 'bild', grund: 'tisch', el: [bild('st_' + d1, 96, 104, 512, 512, { d: -2, rahmen: 1 }), text('titel', b1[0], 676, 150, 520, 176, 62, 'k', { c: HELL, g: 900, v: 'u', z: 1.05, rolle: 'h' }), text('text', b1[1], 678, 350, 516, 220, 32, 't', { c: MATT, z: 1.4 })] });
    S.push({ id: 'balken', grund: 'bogen', el: [kopf('titel', k1[0])].concat(balken(k1[1], 104, 186, 1010, 124, 1), [text('unter', k1[2], 104, 570, 1072, 56, 26, 't', { c: DUNKEL, v: 'm', n: 3 })]) });
    S.push({ id: 'zeugen', grund: 'tisch', el: [kopf('titel', M.zitat_h, { c: HELL })].concat([[q1[0], 76, 178, -1.4], [q1[1], 664, 208, 1.2]].flatMap(([k, x, y, d], i) => [flaeche(x, y, 540, 424, PAPIER, { schatten: 1, d, n: i }), text('z' + (i + 1), D.L.auf + k[0] + D.L.zu, x + 40, y + 34, 460, 270, 52, 'k', { ks: 1, g: 400, v: 'm', d, z: 1.2, n: i, gr: 'q', dreh: [x + 270, y + 212] }), text('w' + (i + 1), k[1], x + 40, y + 326, 460, 60, 27, 't', { c: BLUT, d, v: 'm', n: i, dreh: [x + 270, y + 212] })])) });
    S.push({ id: 'alibi', grund: 'bogen', el: [kopf('titel', M.einwand_h), text('v', M.einwand_v, 104, 164, 1072, 36, 25, 't', { c: BLUT, v: 'm' }), text('zitat', D.L.auf + e1[0] + D.L.zu, 102, 200, 1076, 118, 46, 'k', { ks: 1, g: 400, v: 'm', z: 1.16 }), text('g', M.einwand_g, 104, 336, 1072, 36, 25, 't', { c: BLUT, v: 'm', n: 1 })].concat(einwaende(e1[1], 100, 382, 1080, 88, 1)) });
    return S.concat(wahlUrteil(D, Z, { h: M.wahl, t: M.wahl_t, ja: M.ja, nein: M.nein, jh: M.ja_h, nh: M.nein_h, js: M.ja_s, ns: M.nein_s, jt: zieh('j', M.ja_l), nt: zieh('n', M.nein_l), jv: '', patt: M.patt, patt_t: M.patt_t }));
  }

  /* Abstimmung, die Ausgänge und der Weg zum echten Fall */
  function wahlUrteil(D, Z, x) {
    const F = D.F, ausgang = (id, h, s, t, c, v) => ({ id, grund: 'saal', el: [text('kopf', h, 140, 70, 1000, 60, 34, 't', { c: MATT, al: 'm', v: 'm', z: 1.15 }), stempel('stempel', s, 290, 150, 700, 196, c, -5, { gross: 1 }), flaeche(190, 398, 900, 226, PAPIER, { schatten: 1, d: .6, n: 1 }), text('text', t, 236, v ? 452 : 424, 808, v ? 156 : 176, 38, 'k', { g: 700, al: 'm', v: 'm', z: 1.26, d: .6, n: 1, dreh: [640, 511], rolle: 'h' })].concat(v ? [text('v', v, 236, 416, 808, 36, 24, 't', { c: BLUT, al: 'm', v: 'm', d: .6, n: 1, dreh: [640, 511] })] : []) });
    return [
      { id: 'wahl', grund: 'saal', el: [text('titel', x.h, 120, 62, 1040, 96, 64, 'k', { c: HELL, al: 'm', v: 'm', g: 900, z: 1.04, rolle: 'h' }), text('text', x.t, 120, 164, 1040, 52, 30, 't', { c: MATT, al: 'm', v: 'm' }), flaeche(110, 268, 500, 330, PAPIER, { schatten: 1, d: -1, geh: 'ja' }), flaeche(670, 268, 500, 330, PAPIER, { schatten: 1, d: 1, geh: 'nein' }), text('ja', x.ja, 140, 296, 440, 92, 56, 'k', { al: 'm', v: 'm', g: 900, c: BLUT, d: -1, z: 1.02, dreh: [360, 433] }), text('nein', x.nein, 700, 296, 440, 92, 56, 'k', { al: 'm', v: 'm', g: 900, d: 1, z: 1.02, dreh: [920, 433] }), text('ja_k', D.F.klick, 160, 430, 400, 110, 26, 't', { al: 'm', v: 'm', d: -1, c: DUNKEL, dreh: [360, 433], nurdatei: 1 }), text('nein_k', D.F.klick, 720, 430, 400, 110, 26, 't', { al: 'm', v: 'm', d: 1, c: DUNKEL, dreh: [920, 433], nurdatei: 1 }), { a: 'striche', k: 'ja', x: 150, y: 400, b: 420, h: 170, n: 0 }, { a: 'striche', k: 'nein', x: 710, y: 400, b: 420, h: 170, n: 0 }] },
      ausgang('ja', x.jh, x.js, x.jt, '#e2453b', x.jv), ausgang('nein', x.nh, x.ns, x.nt, '#d9c79f', ''), Object.assign(ausgang('patt', x.nh, x.patt, x.patt_t, MESSING, ''), { nurhier: 1 }),
      { id: 'echt', grund: 'echt', el: [text('titel', F.echt, 84, 78, 640, 176, 60, 'k', { c: HELL, g: 900, v: 'm', z: 1.05, rolle: 'h' }), text('text', F.echt_t, 86, 270, 640, 224, 31, 't', { c: '#e6dac2', z: 1.34 }), { a: 'qr', x: 86, y: 514, b: 136, h: 136, n: 0 }, text('gratis', F.echt_k, 250, 520, 460, 54, 36, 'k', { c: MESSING, v: 'm' }), text('ort', 'truthfiles.app', 250, 580, 460, 44, 30, 't', { c: HELL, v: 'm', geh: D.ort })] }
    ];
  }

  /* ---------- Karaoke: der Auftritt vor jedem Vortrag und der Endstand ---------- */
  const auftritt = (D, Z) => ({ id: 'auftritt', grund: 'saal', schritte: 0, notiz: '', el: [text('kopf', D.F.buehne, 140, 118, 1000, 60, 34, 't', { c: MATT, al: 'm', v: 'm' }), text('name', Z.N, 100, 184, 1080, 210, 170, 'k', { c: HELL, g: 900, al: 'm', v: 'm', z: 1, eng: 1, rolle: 'h' }), flaeche(300, 430, 680, 84, '#0d0908', { balkenzu: 1 }), text('zu', fuelle(D.F.zu, Z), 190, 548, 900, 92, 30, 't', { c: MATT, al: 'm', v: 'm', z: 1.3 })] });
  /* liste: [Name, Stimmen dafür, Stimmen insgesamt], das beste Ergebnis steht oben */
  function endstand(D, liste) {
    const l = liste.map(([n, ja, alle]) => [n, alle ? Math.round(ja / alle * 100) : 0]).sort((a, b) => b[1] - a[1]).slice(0, 8), z = Math.min(108, 416 / l.length), dick = Math.min(50, z * .56);
    return { id: 'stand', grund: 'bogen', schritte: l.length, notiz: '', el: [kopf('titel', D.F.stand_h), text('v', D.F.stand_t, 104, 160, 1072, 36, 25, 't', { c: DUNKEL, v: 'm' })].concat(l.flatMap(([n, p], i) => { const y = 214 + i * z, L = Math.max(5, 640 * p / 100), k = l.length - i; return [text('n' + i, n, 104, y, 300, z - 12, 42, 'k', { v: 'm', g: 800, z: 1.05, gr: 'n', n: k }), flaeche(420, y + (z - 12 - dick) / 2, L, dick, p < l[0][1] ? '#7d6a55' : BLUT, { n: k, wachs: 1 }), text('p' + i, p + D.L.proz, 436 + L, y, 130, z - 12, 36, 'k', { v: 'm', n: k, z: 1 })]; })) };
  }

  /* Alle Folien, mit den eigenen Änderungen darin */
  function folien(D, Z) {
    const S = Z.art === 'thema' ? vortrag(D, Z) : prozess(D, Z), eigen = Z.text || {};
    const weg = Z.raus || {}; S.forEach(s => { s.raus = !!weg[s.id] && !/^(titel|wahl|ja|nein|patt)$/.test(s.id); s.schritte = Math.max(0, ...s.el.map(e => e.n || 0)); s.notiz = fuelle((D.N[Z.art === 'thema' ? 'thema' : 'fall'] || {})[s.id] || D.N[s.id] || '', { N: Z.N }); const w = { N: Z.N, P: Z.P, A: Z.A, B: Z.B, T: gross1(Z.T) }; s.el.forEach((e, i) => { const x = eigen[s.id + '.' + (e.wachs ? 'l' + e.balken : e.k)]; if (x == null) return; if (e.wachs) { e.wert = +x; e.b = Math.max(5, e.voll * x / 100); e.c = x > 1 ? BLUT : '#7d6a55'; s.el[i + 1].x = e.x + e.b + 16; e.neu = true; } else if (e.k && !e.fest && e.a !== 'striche') { e.t = fuelle(x, w); e.neu = true; } }); }); return S;
  }

  /* ---------- Passende Schriftgrößen: zu lange Texte werden kleiner gesetzt ---------- */
  let messe = null;
  function passe(folie) {
    if (!messe) { messe = document.createElement('div'); messe.className = 'fo-messe'; messe.setAttribute('aria-hidden', 'true'); document.body.append(messe); }
    folie.el.forEach(e => { if (e.a !== 'text' || e.nurdatei) return; const x = textfeld(e); x.style.position = 'absolute'; x.style.left = x.style.top = '0'; x.style.transform = ''; messe.replaceChildren(x); let s = e.s; const passt = v => { x.style.setProperty('--s', v); return x.firstChild.offsetHeight <= e.h + 1 && x.scrollWidth <= e.b + 1; };
      if (!passt(s)) { let a = 9, z = s; for (let i = 0; i < 8; i++) { const m = (a + z) / 2; if (passt(m)) a = m; else z = m; } s = Math.floor(a * 2) / 2; } e.gs = s; }); const g = {}; folie.el.forEach(e => { if (e.gr) g[e.gr] = Math.min(g[e.gr] || 999, e.gs); }); folie.el.forEach(e => { if (e.gr) e.gs = g[e.gr]; }); messe.replaceChildren(); return folie;
  }

  /* ---------- Malen ---------- */
  const E = n => `calc(var(--e)*${+n.toFixed(2)})`, neu = (t, k) => { const e = document.createElement(t); if (k) e.className = k; return e; };
  function lege(e, x) { x.style.left = E(e.x); x.style.top = E(e.y); x.style.width = E(e.b); x.style.height = E(e.h); if (e.d) { x.style.transform = `rotate(${e.d}deg)`; if (e.dreh) x.style.transformOrigin = `${E(e.dreh[0] - e.x)} ${E(e.dreh[1] - e.y)}`; } }
  function textfeld(e) {
    const x = neu('div', 'fo-t'), p = neu(e.rolle === 'h' ? 'b' : 'span'); lege(e, x); if (e.vor && e.t.includes(':')) { const v = neu('i'), k = e.t.indexOf(':') + 1; v.style.color = BLUT; v.style.fontStyle = 'normal'; v.textContent = e.t.slice(0, k); p.append(v, e.t.slice(k)); } else p.textContent = e.t; x.append(p); x.style.setProperty('--s', e.gs || e.s);
    x.style.fontFamily = FAM[e.f]; x.style.fontWeight = e.g; x.style.lineHeight = e.z; x.style.color = e.c; if (e.ks) x.style.fontStyle = 'italic'; if (e.eng) x.style.letterSpacing = '-.02em'; x.classList.add('fo-v' + e.v, 'fo-a' + e.al); if (e.f === 'k' || e.schoen) x.classList.add('fo-schoen'); return x;
  }
  const NS = 'http://www.w3.org/2000/svg', svg = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  /* Büste für „kein Bild vorhanden“ */
  const BUESTE = 'M-4 250C2 196 40 182 74 172c4-10 4-18 2-26-16-14-24-34-24-58 0-34 20-56 49-56s49 22 49 56c0 24-8 44-24 58-2 8-2 16 2 26 34 10 72 24 78 78z';
  function schatten() {
    const s = svg('svg', { viewBox: '0 0 200 246', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice' }); s.append(svg('rect', { width: 200, height: 246, fill: '#8d7a62' }), svg('path', { d: BUESTE, fill: '#1f1712' })); const q = svg('text', { x: 100, y: 120, 'text-anchor': 'middle', 'font-size': 74, fill: '#8d7a62', 'font-family': 'Georgia,serif', 'font-weight': 700 }); q.textContent = '?'; s.append(q); return s;
  }
  /* mit: { ort, foto (Canvas), l, stimmen, schritt, geh } */
  function male(folie, mit) {
    const x = neu('div', 'fo-folie fo-g-' + folie.grund); x.dataset.folie = folie.id; const img = neu('img', 'fo-grund'); img.alt = ''; img.decoding = 'async'; img.src = `${mit.ort}bild/${folie.grund === 'echt' ? mit.l + '/echt' : folie.grund}.webp`; x.append(img);
    const zeige = mit.schritt == null ? 99 : mit.schritt;
    folie.el.forEach(e => {
      let n;
      if (e.nurdatei) return; if (e.a === 'text') n = textfeld(e);
      else if (e.a === 'bild') { n = neu('div', 'fo-bild' + (e.rahmen ? ' fo-rahmen' : '')); const i = neu('img'); i.alt = ''; i.decoding = 'async'; i.src = `${mit.ort}bild/${e.q}.webp`; n.append(i); lege(e, n); }
      else if (e.a === 'flaeche') { n = neu(e.geh && mit.geh ? 'button' : 'div', 'fo-flaeche' + (e.schatten ? ' fo-blatt' : '') + (e.wachs ? ' fo-wachs' : '') + (e.nadel ? ' fo-nadel' : '')); if (e.geh && mit.geh) { n.type = 'button'; n.dataset.geh = e.geh; n.setAttribute('aria-label', folie.el.find(y => y.k === e.geh).t); } lege(e, n); n.style.backgroundColor = e.c; if (e.rand) n.style.boxShadow = `inset 0 0 0 ${E(2)} ${e.rand}`; }
      else if (e.a === 'linie') { n = svg('svg', { viewBox: `0 0 ${B} ${H}`, class: 'fo-linie', 'aria-hidden': 'true' }); const L = Math.hypot(e.x2 - e.x1, e.y2 - e.y1); n.append(svg('line', { x1: e.x1 + 3, y1: e.y1 + 6, x2: e.x2 + 3, y2: e.y2 + 6, stroke: 'rgba(0,0,0,.45)', 'stroke-width': e.dick }), svg('line', { x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, stroke: e.c, 'stroke-width': e.dick, 'stroke-linecap': 'round', 'stroke-dasharray': L, class: 'fo-faden' })); n.style.setProperty('--l', L); }
      else if (e.a === 'kreis') { n = svg('svg', { viewBox: '0 0 284 350', class: 'fo-kreis', 'aria-hidden': 'true', preserveAspectRatio: 'none' }); n.append(svg('path', { d: 'M150 10C60 2 8 84 10 178c2 98 58 164 136 162 84-2 130-82 128-172C272 74 226 22 128 16', fill: 'none', stroke: e.c, 'stroke-width': 9, 'stroke-linecap': 'round', pathLength: 1 })); lege(e, n); }
      else if (e.a === 'stempel') { n = neu('div', 'fo-stempel' + (e.gross ? ' fo-gross' : '')); n.append(stempelbild(e.t, e.c, e.b, e.h)); n.setAttribute('role', 'img'); n.setAttribute('aria-label', e.t); lege(e, n); }
      else if (e.a === 'foto') { n = neu('div', 'fo-foto' + (e.klammer ? ' fo-klammer' : '') + (e.nadel ? ' fo-nadel' : '') + (e.karte ? ' fo-karte' : '')); if (mit.foto) { const c = neu('canvas'); c.width = mit.foto.width; c.height = mit.foto.height; c.getContext('2d').drawImage(mit.foto, 0, 0); n.append(c); } else n.append(schatten()); lege(e, n); }
      else if (e.a === 'qr') { n = neu('img', 'fo-qr'); n.alt = ''; n.src = `${mit.ort}${mit.l}/qr.png`; lege(e, n); }
      else if (e.a === 'striche') { n = neu('div', 'fo-striche'); n.dataset.striche = e.k; lege(e, n); striche(n, (mit.stimmen || {})[e.k] || 0); }
      if (!n) return; n.dataset.n = e.n; if (e.k && e.a !== 'striche') n.dataset.k = e.k; if (e.n > zeige) n.classList.add('fo-noch'); x.append(n);
    }); return x;
  }
  /* Kreidestriche in Fünferbündeln */
  function striche(n, z) {
    const s = svg('svg', { viewBox: '0 0 420 170', 'aria-hidden': 'true' }); const m = Math.max(.42, Math.min(1, 3 / Math.ceil(Math.max(1, z) / 5))); for (let i = 0; i < z; i++) { const b = Math.floor(i / 5), p = i % 5, x0 = 24 + b * 128 * m, x = x0 + p * 24 * m; s.append(svg('path', p < 4 ? { d: `M${x} ${86 - 58 * m}l${(i * 7 % 5) - 2} ${112 * m}` } : { d: `M${x0 - 14 * m} ${86 + 34 * m}L${x0 + 88 * m} ${86 - 42 * m}` })); } n.replaceChildren(s); n.dataset.z = z;
  }

  /* ---------- Stempel: Schrift und Rahmen mit abgenutzter Farbe ---------- */
  const lager = {};
  function stempelbild(t, farbe, b, h) {
    const name = [t, farbe, b, h].join('|'); let c = lager[name];
    if (!c) {
      c = lager[name] = neu('canvas'); c.width = b * 2; c.height = h * 2; const k = c.getContext('2d'), W = c.width, Q = c.height, r = wuerfel(zahlAus(t) | 1), rand = Q * .055, T = t.toLocaleUpperCase(); k.strokeStyle = k.fillStyle = farbe; k.lineJoin = 'round';
      const ecke = (e, d) => { k.lineWidth = d; k.beginPath(); k.roundRect ? k.roundRect(e, e, W - 2 * e, Q - 2 * e, Q * .1) : k.rect(e, e, W - 2 * e, Q - 2 * e); k.stroke(); }; ecke(rand, Q * .05); ecke(rand * 2.3, Q * .016);
      let s = Q * .72; k.textAlign = 'center'; k.textBaseline = 'alphabetic'; const setz = () => { k.font = `400 ${s}px 'Folien League','Arial Narrow',sans-serif`; try { k.letterSpacing = s * .03 + 'px'; } catch (e) {} }; setz(); while (k.measureText(T).width > W * .87 && s > 20) { s *= .96; setz(); } const m = k.measureText(T), hoch = m.actualBoundingBoxAscent || s * .7, tief = m.actualBoundingBoxDescent || 0; k.fillText(T, W / 2, Q / 2 + (hoch - tief) / 2);
      k.globalCompositeOperation = 'destination-out'; for (let i = 0; i < W * Q / 520; i++) { k.globalAlpha = .25 + r(60) / 100; k.beginPath(); k.arc(r(W), r(Q), .5 + r(100) / 100 * Q * .009, 0, 7); k.fill(); } for (let i = 0; i < 26; i++) { const x = r(W), y = r(Q), g = Q * (.1 + r(30) / 100), v = k.createRadialGradient(x, y, 0, x, y, g); v.addColorStop(0, 'rgba(0,0,0,.42)'); v.addColorStop(1, 'transparent'); k.globalAlpha = 1; k.fillStyle = v; k.fillRect(x - g, y - g, 2 * g, 2 * g); } k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
    }
    const z = neu('canvas'); z.width = c.width; z.height = c.height; z.getContext('2d').drawImage(c, 0, 0); return z;
  }
  const vergissStempel = () => Object.keys(lager).forEach(k => delete lager[k]);

  w.TFDeck = { B, H, BUESTE, SELTSAM, DINGE, folien, auftritt, endstand, passe, male, striche, stempelbild, vergissStempel, fuelle, gross1, zahlAus, wuerfel, schatten };
})(window);
/* PowerPoint night und Karaoke (tools/themen.py folien()): Name eintippen, Tat oder Thema wählen, die Folien stehen sofort auf der Leinwand. Darunter die Werkstatt für jede Folie, 96 Themen, Karaoke, verschickte Fälle.
   Gemalt wird mit deck.js (steht darüber in dieser Datei), vorgeführt mit schau.js, die Datei schreibt pptx.js; beide laden erst, wenn jemand sie braucht. Alles bleibt im Gerät.
   Ein verschickter Fall steckt im Link hinter #p=, diesen Teil schickt ein Browser nie an einen Server. Das Format darf sich nicht mehr ändern, sonst gehen verschickte Links nicht mehr auf. */
(() => {
  'use strict';
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], roh = $('#folien-daten'); if (!roh || !window.TFDeck || !window.FO_T) return;
  const X = JSON.parse(roh.textContent), U = X.ui, D = window.FO_T, T = window.TFDeck, l = X.l, ORT = document.currentScript.src.replace(/[^/]*$/, ''), SEITE = 'https://truthfiles.app' + location.pathname.replace(/^.*(?=\/(?:de|en|fr|it|es)\/)/, '');
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]), klemme = (x, a, b) => Math.min(b, Math.max(a, x)), warte = ms => new Promise(f => setTimeout(f, ms));
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }, knopf = (k, x) => { const e = neu('button', k, x); e.type = 'button'; return e; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, hin = (e, wo) => e.scrollIntoView({ block: wo || 'start', behavior: ruhig() ? 'auto' : 'smooth' });
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Folien', a, l + (w ? ' ' + w : '')]); } catch (e) {} };
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) || sonst; } catch (e) { return sonst; } }, merke = (k, w) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch (e) {} };
  const THEMEN = $$('.fo-gruppe').map(g => $$('button', g).map(b => b.textContent.trim())), PROBE = THEMEN[1][0], zufall = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

  /* ---------- Stand ---------- */
  const LEER = { fall: 'pommes', N: '', P: '', A: '', B: '', T: '', V: '', saat: 7, texte: {}, raus: {}, leute: '', takt: 20, pool: 0, art: X.folge.find(x => x !== 'kara'), reiter: X.folge[0] };
  const Z = Object.assign({}, LEER, lies('tf_folien_' + l, {})); if (!D.faelle.some(f => f.id === Z.fall)) Z.fall = 'pommes'; if (!X.folge.includes(Z.reiter)) Z.reiter = X.folge[0];
  let foto = null, gast = null, spaeter = 0; const sichern = () => { clearTimeout(spaeter); spaeter = setTimeout(() => merke('tf_folien_' + l, Z), 300); };
  const wert = (k, s) => (Z[k] || '').trim() || s, texteAuf = a => a === 'fall' ? 'fall-' + Z.fall : 'thema-' + Z.saat;
  const eingabe = a => a === 'thema' ? { art: 'thema', T: wert('V', PROBE), P: wert('P', X.bsp.S), N: wert('P', X.bsp.S), saat: Z.saat, text: Z.texte[texteAuf(a)] || {}, raus: Z.raus } : { art: 'fall', fall: Z.fall, N: wert('N', X.bsp.N), P: wert('P', ''), A: wert('A', X.bsp.A), B: wert('B', X.bsp.B), T: wert('T', D.U.eigen_ph), text: Z.texte[texteAuf(a)] || {}, raus: Z.raus };
  const leute = () => { const n = (Z.leute || '').split(/[,;\n]+/).map(x => x.trim().slice(0, 24)).filter(Boolean); return n.length ? n.slice(0, 12) : X.leute.split(',').map(x => x.trim()); };
  const mit = mehr => Object.assign({ ort: ORT, l, foto }, mehr), passe = f => { if (!f.gepasst) { T.passe(f); f.gepasst = true; } return f; };

  /* ---------- Die Leinwand oben ---------- */
  const kopf = $('.fo-kopf'), licht = $('.fo-licht'), stelle = $('.fo-blaettern span'), form = $('.fo-form'), h1 = $('h1', kopf), lead = $('.lead', kopf), KOPF = [[...h1.childNodes], lead.textContent];
  let H = [], hi = 0, bereit = false, beruehrt = false, ruhe = 0, wechselt = 0;
  const heldZ = () => gast || (Z.reiter === 'kara' ? { art: 'thema', T: PROBE, P: leute()[0], N: leute()[0], saat: 3, text: {}, wahl: { d1: 0, d2: 11, d3: 2 } } : eingabe(Z.reiter));
  const held = () => { H = T.folien(D, heldZ()).filter(s => s.id !== 'nein' && s.id !== 'patt' && !s.raus); };
  async function zeige(i, weg) {
    if (!bereit) return; const nr = ++wechselt; hi = (i + H.length) % H.length; const n = T.male(passe(H[hi]), mit()); stelle.textContent = `${hi + 1} / ${H.length}`; licht.setAttribute('aria-label', setze(U.zahl, { i: hi + 1, n: H.length }));
    if (weg) { await Promise.race([Promise.all($$('img', n).map(b => b.decode().catch(() => {}))), warte(900)]); if (nr !== wechselt) return; }
    $$('.fo-schub-raus', licht).forEach(x => x.remove()); const alt = licht.lastElementChild; if (!weg || ruhig() || !alt) { licht.replaceChildren(n); return; }
    licht.classList.toggle('fo-zu', weg < 0); alt.classList.remove('fo-schub-rein'); alt.classList.add('fo-schub-raus'); n.classList.add('fo-schub-rein'); licht.append(n); setTimeout(() => alt.remove(), 470);
  }
  const blaettere = (w, selbst) => { if (selbst) beruehrt = true; zeige(hi + w, w); };
  $$('.fo-blaettern button').forEach(b => an(b, 'click', () => blaettere(+b.dataset.hin, true)));
  an(licht, 'click', () => blaettere(1, true));
  { let x0 = null; an(licht, 'touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); an(licht, 'touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) { e.preventDefault(); blaettere(d < 0 ? 1 : -1, true); } }); }
  /* Von allein weiter, bis jemand blättert. Wer gerade tippt, sieht erst einmal seine Titelfolie */
  let imBild = true; new IntersectionObserver(E => { imBild = E[0].isIntersecting; }, { threshold: .3 }).observe(licht);
  setInterval(() => { if (!beruehrt && bereit && imBild && !document.hidden && !ruhig() && Date.now() > ruhe && !document.documentElement.classList.contains('fo-schaut')) blaettere(1); }, 4300);
  const verweile = ms => { ruhe = Date.now() + ms; };

  /* ---------- Reiter und Eingaben ---------- */
  function breite(e) { if (CSS.supports('field-sizing', 'content') || e.tagName !== 'INPUT' || !e.closest('.fo-satz') || e.classList.contains('fo-lang')) return; e.style.width = Math.max(4, (e.value || e.placeholder).length * .62 + 1.4) + 'em'; }
  function reiter(a, still) {
    Z.reiter = a; if (a !== 'kara') Z.art = a; kopf.dataset.art = a; $$('.fo-arten button').forEach(b => { const da = b.dataset.art === a; b.setAttribute('aria-selected', da); b.tabIndex = da ? 0 : -1; $('#fo-s-' + b.dataset.art).hidden = !da; });
    $('.fo-weiter a').hidden = a === 'kara'; $('.fo-weiter span').hidden = a !== 'kara'; if (!still) { alles(true); sichern(); }
  }
  $$('.fo-arten button').forEach((b, i, alle) => { an(b, 'click', () => { reiter(b.dataset.art); zaehl('Reiter', b.dataset.art); }); an(b, 'keydown', e => { const w = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!w) return; e.preventDefault(); const n = alle[(i + w + alle.length) % alle.length]; n.focus(); reiter(n.dataset.art); }); });
  function eigenAuf() { const e = $('.fo-eigen'); e.hidden = Z.fall !== 'eigen'; }
  function fuelleFelder() { $$('[data-z]').forEach(e => { e.value = Z[e.dataset.z] == null ? '' : Z[e.dataset.z]; breite(e); }); eigenAuf(); }
  function setz(k, v, quelle) { Z[k] = k === 'takt' || k === 'pool' ? +v : v; $$(`[data-z="${k}"]`).forEach(x => { if (x !== quelle) x.value = v; breite(x); }); if (k === 'fall') { eigenAuf(); if (v === 'eigen' && quelle) $('.fo-eigen input').focus(); } sichern(); alles(true); }
  $$('[data-z]').forEach(e => an(e, e.tagName === 'SELECT' ? 'change' : 'input', () => { setz(e.dataset.z, e.value, e); if (e.tagName === 'SELECT') zaehl(e.dataset.z === 'fall' ? 'Tat' : 'Karaoke-Einstellung', e.value); }));
  $$('[data-wurf]').forEach(b => an(b, 'click', () => { if (b.dataset.wurf === 'fall') { const da = D.faelle.map(f => f.id).filter(i => i !== 'eigen' && i !== Z.fall); setz('fall', da[zufall(da.length)]); zaehl('Tat', 'Los'); } else { nimmThema(ziehe(), true); zaehl('Thema', 'Los'); } }));
  /* Nach jeder Eingabe: oben sofort die Titelfolie, die Werkstatt gleich danach */
  function alles(titel) { held(); if (titel) { hi = 0; verweile(7000); } zeige(hi); werkSpaeter(); }

  /* ---------- Werkstatt ---------- */
  const gross = $('.fo-werk .fo-gross'), felder = $('.fo-felder'), dias = $('.fo-dias'), notiz = $('.fo-notiz span'), original = $('.fo-original');
  let W = [], wi = 0, werkDa = false, werkZeit = 0, diaZeit = 0;
  const fix = (f, e) => f.id === 'echt' || f.id === 'titel' && /^(name|von)$/.test(e.k) || Z.art === 'fall' && f.id === 'zeugen' && /^w\d$/.test(e.k);
  function werkSpaeter() { if (!werkDa) return; clearTimeout(werkZeit); werkZeit = setTimeout(() => werk(), 120); }
  function werk(nurBild) { W = T.folien(D, eingabe(Z.art)); wi = klemme(wi, 0, W.length - 1); grossBild(); if (!nurBild) baueFelder(); clearTimeout(diaZeit); diaZeit = setTimeout(baueDias, nurBild ? 380 : 60); $$('[data-nur]').forEach(e => { e.hidden = !e.dataset.nur.split(' ').includes(Z.art); }); }
  function grossBild() { const f = passe(W[wi]), n = T.male(f, mit()), da = document.activeElement && document.activeElement.dataset.f; if (da) { const x = $(`[data-k="${da}"]`, n); if (x) x.classList.add('fo-an'); } gross.replaceChildren(n); notiz.textContent = f.notiz; }
  const texte = () => Z.texte[texteAuf(Z.art)] = Z.texte[texteAuf(Z.art)] || {};
  /* Eigener Text: Der Name darin bleibt ein Platzhalter, damit er sich später mit ändert */
  function schreib(f, k, v) {
    const z = eingabe(Z.art), alt = T.folien(D, Object.assign({}, z, { text: {} })).find(s => s.id === f.id), ur = /^l\d$/.test(k) ? String(alt.el.find(e => e.wachs && 'l' + e.balken === k).wert) : alt.el.find(e => e.k === k).t, x = texte();
    if (Z.art === 'fall' && z.N.length > 1 && !/^l\d$/.test(k)) v = v.replace(new RegExp('(?<![\\p{L}\\p{N}])' + z.N.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}\\p{N}])', 'gu'), '{N}');
    if (T.fuelle(v, z) === ur) delete x[f.id + '.' + k]; else x[f.id + '.' + k] = v; const K = Object.keys(Z.texte); if (K.length > 24) delete Z.texte[K[0]]; original.hidden = !Object.keys(x).some(n => n.startsWith(f.id + '.')); sichern(); werk(true); held(); if (Z.reiter === Z.art) zeige(hi);
  }
  function baueFelder() {
    const f = W[wi]; felder.textContent = ''; let nr = 0; const hoch = e => { if (!CSS.supports('field-sizing', 'content')) { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; } };
    const eins = (e, art) => { const x = neu(art || 'textarea'); if (art) x.type = 'text'; else x.rows = 1; x.value = e.t; x.maxLength = e.a === 'stempel' ? 26 : 420; x.dataset.f = e.k; x.setAttribute('aria-label', setze(U.feld, { n: ++nr })); if (e.rolle === 'h') x.className = 'fo-titel'; an(x, 'input', () => { hoch(x); schreib(f, e.k, x.value); }); return x; };
    f.el.forEach((e, i) => {
      if (!e.k || e.fest || e.nurdatei || e.a !== 'text' && e.a !== 'stempel' || fix(f, e)) return; const b = f.el[i + 1];
      if (b && b.wachs) { const g = neu('div', 'fo-balken'), r = neu('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = b.wert; g.append(eins(e, 'input'), eins(f.el[i + 2], 'input'), r); r.setAttribute('aria-label', setze(U.laenge, { t: e.t })); an(r, 'input', () => schreib(f, 'l' + b.balken, r.value)); felder.append(g); }
      else if (!(f.el[i - 1] || {}).wachs) felder.append(eins(e));
    });
    if (!nr) felder.append(neu('p', 'fo-klein', U.nichts)); if (!/^(titel|wahl|ja|nein|patt)$/.test(f.id)) { const L = neu('label', 'fo-raus'), c = neu('input'); c.type = 'checkbox'; c.checked = !!Z.raus[f.id]; an(c, 'change', () => { if (c.checked) Z.raus[f.id] = 1; else delete Z.raus[f.id]; sichern(); werk(true); held(); zeige(0); }); L.append(c, U.raus); felder.append(L); }
    $$('textarea', felder).forEach(hoch); original.hidden = !Object.keys(texte()).some(n => n.startsWith(f.id + '.'));
  }
  function baueDias() {
    const da = $$('.fo-dia', dias); W.forEach((f, i) => { let b = da[i]; if (!b) { b = knopf('fo-dia'); b.append(neu('span'), neu('i')); an(b, 'click', () => { waehle(i); if (innerWidth < 1000 && gross.getBoundingClientRect().top < 0) hin(gross, 'center'); }); dias.append(b); } b.firstElementChild.replaceWith(T.male(passe(f), mit())); b.lastElementChild.textContent = i + 1; b.classList.toggle('fo-weggelegt', !!f.raus); const t = (f.el.find(e => e.rolle === 'h') || {}).t || ''; b.setAttribute('aria-label', setze(U.zahl, { i: i + 1, n: W.length }) + ': ' + t); if (i === wi) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); da.slice(W.length).forEach(b => b.remove());
  }
  function waehle(i) { wi = klemme(i, 0, W.length - 1); grossBild(); baueFelder(); $$('.fo-dia', dias).forEach((b, n) => { if (n === wi) { b.setAttribute('aria-current', 'true'); const x = b.offsetLeft - (dias.clientWidth - b.offsetWidth) / 2; dias.scrollTo({ left: x, behavior: ruhig() ? 'auto' : 'smooth' }); } else b.removeAttribute('aria-current'); }); }
  an(gross, 'click', e => { const t = e.target.closest('[data-k]'), x = t && $(`[data-f="${t.dataset.k}"]`, felder); if (x) { x.focus({ preventScroll: innerWidth >= 1000 }); return; } if (t && W[wi].id === 'titel') { const y = $(`.fo-wer [data-nur~="${Z.art}"] [data-z="${Z.art === 'fall' ? t.dataset.k === 'von' ? 'P' : 'N' : t.dataset.k === 'von' ? 'P' : 'V'}"]`); if (y) y.focus(); } });
  an(felder, 'focusin', e => { $$('.fo-an', gross).forEach(x => x.classList.remove('fo-an')); const t = e.target.dataset.f && $(`[data-k="${e.target.dataset.f}"]`, gross); if (t) t.classList.add('fo-an'); }); an(felder, 'focusout', () => $$('.fo-an', gross).forEach(x => x.classList.remove('fo-an')));
  an(original, 'click', () => { const x = texte(); Object.keys(x).forEach(k => { if (k.startsWith(W[wi].id + '.')) delete x[k]; }); sichern(); werk(); held(); zeige(hi); });
  an(dias, 'keydown', e => { const w = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!w) return; e.preventDefault(); waehle(wi + w); $$('.fo-dia', dias)[wi].focus(); });
  const leeren = $('.fo-leeren'), ausmeld = $('.fo-ausmeld'); let sicher = 0;
  an(leeren, 'click', () => { if (Date.now() > sicher) { sicher = Date.now() + 6000; ausmeld.textContent = U.neu_frage; return; } sicher = 0; ausmeld.textContent = ''; const r = Z.reiter, a = Z.art; Object.assign(Z, JSON.parse(JSON.stringify(LEER)), { reiter: r, art: a }); foto = null; fotoAuf(); wi = 0; fuelleFelder(); sichern(); alles(true); });

  /* ---------- Themen ---------- */
  const ziehe = () => { const g = THEMEN[zufall(THEMEN.length)]; return g[zufall(g.length)]; };
  function nimmThema(t, bleib) { Z.V = t; Z.saat = T.zahlAus(t) % 9973 + 1; Z.art = 'thema'; wi = 0; fuelleFelder(); reiter('thema', true); sichern(); alles(true); if (bleib) return; baueWerk(); werk(); ausmeld.textContent = setze(U.thema_da, { t }); hin($('#werkstatt')); }
  $$('.fo-gruppe button').forEach(b => an(b, 'click', () => { nimmThema(b.textContent.trim()); zaehl('Thema', $('h3', b.closest('section')).id.slice(3)); }));
  $$('.fo-gruppe').forEach(g => { g.classList.add('fo-kurz'); const b = knopf('fo-mehr12 nurklein', $('.fo-gruppen').dataset.alle); b.setAttribute('aria-expanded', 'false'); g.append(b); an(b, 'click', () => { g.classList.remove('fo-kurz'); $$('li button', g)[4].focus({ preventScroll: true }); b.remove(); }); });
  { const knopf_ = $('[data-zieh]'), feld = $('.fo-gezogen'), b = $('b', feld); let wahl = '';
    an(knopf_, 'click', async () => { feld.hidden = false; const n = ruhig() ? 1 : 14; $('[data-nimm]', feld).hidden = true; for (let i = 0; i < n; i++) { wahl = ziehe(); b.textContent = wahl; await warte(40 + i * i * 1.6); } $('[data-nimm]', feld).hidden = false; knopf_.textContent = U.noch; zaehl('Thema', 'Ziehung'); });
    an($('[data-nimm]', feld), 'click', () => nimmThema(wahl)); }
  an($('.fo-zukara'), 'click', () => { reiter('kara'); hin(kopf); setTimeout(() => $('[data-z=leute]').focus({ preventScroll: true }), ruhig() ? 0 : 600); });

  /* ---------- Foto: Ausschnitt suchen, schwarzweiß wie aus der Polizeiakte ---------- */
  const fb = $('.fo-bildnis'), leinen = $('canvas', fb), fotoDatei = $('input[type=file]', fb), nah = $('#fo-nah'), fotomeld = $('.fo-meld', fb); let q = null;
  const skript = {}; const lade = (n, v) => skript[n] = skript[n] || new Promise((ja, nein) => { const s = neu('script'); s.src = ORT + n + '?v=' + v; s.onload = ja; s.onerror = () => { delete skript[n]; s.remove(); nein(new Error(n)); }; document.head.append(s); });
  function entwickeln() {
    const c = leinen, b = c.width = 528, h = c.height = 608, k = c.getContext('2d', { willReadFrequently: true }), m = Math.min(q.b / b, q.h / h) / q.z, sb = b * m, sh = h * m; q.x = klemme(q.x, sb / 2 / q.b, 1 - sb / 2 / q.b); q.y = klemme(q.y, sh / 2 / q.h, 1 - sh / 2 / q.h); k.imageSmoothingQuality = 'high'; k.drawImage(q.c, q.x * q.b - sb / 2, q.y * q.h - sh / 2, sb, sh, 0, 0, b, h);
    const p = k.getImageData(0, 0, b, h), d = p.data, zahl = new Uint32Array(256), r = T.wuerfel(99); for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i] * .32 + d[i + 1] * .56 + d[i + 2] * .12; zahl[d[i + 3]]++; } const n = b * h; let lo = 0, hi_ = 255, s = 0; while (lo < 255 && (s += zahl[lo]) < n * .01) lo++; s = 0; while (hi_ > lo + 20 && (s += zahl[hi_]) < n * .008) hi_--;
    for (let i = 0, y = 0; y < h; y++) for (let x = 0; x < b; x++, i += 4) { let v = klemme((d[i + 3] - lo) / (hi_ - lo), 0, 1); v = v * v * (3 - 2 * v) * .7 + v * .3; const e = ((x / b - .5) ** 2 + (y / h - .48) ** 2) * .62; v = klemme(v * .92 * (1 - e) + .035 + (r(100) - 50) / 1250, 0, 1); d[i] = 22 + v * 222; d[i + 1] = 16 + v * 210; d[i + 2] = 12 + v * 182; d[i + 3] = 255; } k.putImageData(p, 0, 0); foto = c;
  }
  function fotoAuf() { const da = !!foto; leinen.hidden = !da; $('.fo-fotoweg').hidden = !da; $('.fo-nah').hidden = !da; $('[data-foto]').textContent = da ? U.foto_neu : U.foto; }
  const mitFoto = () => { fotoAuf(); held(); zeige(hi); if (werkDa) werk(true); };
  an($('[data-foto]'), 'click', () => fotoDatei.click()); an($('.fo-fotoweg'), 'click', () => { foto = q = null; mitFoto(); $('[data-foto]').focus(); });
  an(fotoDatei, 'change', async () => {
    const f = fotoDatei.files[0]; fotoDatei.value = ''; if (!f) return; fotomeld.textContent = ''; const u = URL.createObjectURL(f);
    try { const i = new Image(); i.src = u; await i.decode(); const m = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = neu('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * m)); c.height = Math.max(1, Math.round(i.naturalHeight * m)); const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.fillStyle = '#ddd'; k.fillRect(0, 0, c.width, c.height); k.drawImage(i, 0, 0, c.width, c.height); q = { c, b: c.width, h: c.height, x: .5, y: c.height > c.width ? .4 : .5, z: 1 }; }
    catch (e) { fotomeld.textContent = U.foto_fehl; return; } finally { URL.revokeObjectURL(u); }
    const mein = q; try { await lade('gesicht.js', 1); const G = await Promise.race([TFGesicht.finde(ORT + '../plakat/', q.c, q.b, q.h), warte(3500).then(() => [])]); if (mein !== q) return; if (G.length) { const g = G.filter(g => g.wert > G[0].wert * .4).reduce((a, b) => b.g > a.g ? b : a), hoch = g.g * q.b / .5, voll = Math.min(q.h, q.b * 608 / 528); q.x = g.x; q.y = g.y * q.b / q.h + hoch / q.h * .04; q.z = klemme(voll / hoch, 1, 6); } } catch (e) {}
    nah.value = Math.round(Math.log(q.z) / Math.log(6) * 100); entwickeln(); mitFoto(); zaehl('Foto');
  });
  let fz = 0; const nachFoto = () => { entwickeln(); clearTimeout(fz); fz = setTimeout(mitFoto, 160); };
  an(nah, 'input', () => { if (q) { q.z = Math.pow(6, nah.value / 100); nachFoto(); } });
  { let g = null; const schieb = (dx, dy) => { const m = Math.min(q.b / 528, q.h / 608) / q.z * 528 / leinen.clientWidth; q.x -= dx * m / q.b; q.y -= dy * m / q.h; nachFoto(); }; an(leinen, 'pointerdown', e => { leinen.setPointerCapture(e.pointerId); g = [e.clientX, e.clientY]; }); an(leinen, 'pointermove', e => { if (!g || !q) return; schieb(e.clientX - g[0], e.clientY - g[1]); g = [e.clientX, e.clientY]; }); ['pointerup', 'pointercancel'].forEach(t => an(leinen, t, () => { g = null; })); an(leinen, 'keydown', e => { const w = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (w && q) { e.preventDefault(); schieb(...w); } }); }

  /* ---------- Vorführen, Datei, Link, Zettel ---------- */
  /* Karaoke: Themen, Bilder und Sprüche kommen aus gemischten Beuteln. Nichts kommt zweimal, bevor alles einmal dran war, auch nicht in der nächsten Runde */
  const beutel = {}, greif = (k, n) => { const b = beutel[k] = beutel[k] || []; if (!b.length) { for (let i = 0; i < n; i++) b.push(i); for (let i = n - 1; i > 0; i--) { const j = zufall(i + 1); [b[i], b[j]] = [b[j], b[i]]; } } return b.pop(); };
  const talk = () => { const alle = +Z.pool ? THEMEN[Z.pool - 1] : THEMEN.flat(), M = D.M, n = T.DINGE.length; return leute().map(P => ({ art: 'thema', T: alle[greif('T' + Z.pool, alle.length)], P, N: P, saat: 1 + zufall(9973), text: {}, wahl: { s: greif('s', M.satz.length), z: greif('z', M.zeit.length), b: greif('b', M.bild.length), k: greif('k', M.balken.length), e: greif('e', M.einwand.length), q: greif('q', M.zitat.length), d1: greif('d1', T.SELTSAM.length), d2: greif('d', n), d3: greif('d', n), j: greif('j', M.ja_l.length), n: greif('n', M.nein_l.length) } })); };
  async function los() {
    const kara = !gast && Z.reiter === 'kara' && !los.werk; try { await lade('schau.js', X.v[0]); } catch (e) { melde(U.fehler); return; }
    zaehl('Vorführung', gast ? 'Post' : kara ? 'Karaoke ' + leute().length : Z.art); const wo = document.activeElement;
    window.TFSchau.starte({ D, U, X, T, ort: ORT, l, foto: gast ? null : foto, vortraege: kara ? talk() : [gast || eingabe(los.werk ? Z.art : Z.reiter)], takt: kara ? Z.takt : 0, neueRunde: kara ? talk : null, lunte: Lunte, zaehl, gast: gast ? { t: $('.fo-gastneu').textContent, f: () => $('.fo-gastneu').click() } : null, stumm: !!gast, ende: () => { if (wo && wo.focus) wo.focus({ preventScroll: true }); if (gast) $('.fo-gastneu').classList.add('fo-ruft'); } });
  }
  const melde = t => { const w = los.werk ? ausmeld : $('.fo-form .fo-meld'); w.textContent = t; };
  an(form, 'submit', e => { e.preventDefault(); los.werk = false; los(); }); $$('.fo-werk .fo-los').forEach(b => an(b, 'click', () => { los.werk = true; los(); }));
  const holen = (blob, name) => { const a = neu('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  $$('[data-datei]').forEach(b => an(b, 'click', async () => {
    const wo = b.closest('.fo-werk') ? ausmeld : $('.fo-form .fo-meld'), kara = !b.closest('.fo-werk') && Z.reiter === 'kara' && !gast, t = b.textContent; b.setAttribute('aria-busy', 'true'); wo.textContent = U.bauen;
    try { await lade('pptx.js', X.v[1]); const r = await TFPptx.baue(D, kara ? talk() : gast || eingabe(b.closest('.fo-werk') ? Z.art : Z.reiter), { ort: ORT, l, foto: gast ? null : foto, takt: kara ? Z.takt : 0, sprache: { de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES' }[l] }); holen(r.blob, r.name); wo.textContent = setze(U.gebaut, { name: r.name }); zaehl('PPTX', kara ? 'Karaoke' : Z.art); } catch (e) { console.error(e); wo.textContent = U.fehler; }
    b.removeAttribute('aria-busy'); b.textContent = t;
  }));
  const dicht = t => { let b = ''; new TextEncoder().encode(t).forEach(z => { b += String.fromCharCode(z); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, klar = t => { const b = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); };
  /* a Art, f Tat, n Name, p trägt vor, w Zeugen, t eigene Tat, v Thema, s Würfel, x eigene Texte, r weggelassene Folien */
  function link() { const z = eingabe(Z.art), o = Z.art === 'fall' ? { a: 'f', f: z.fall, n: z.N, w: [z.A, z.B] } : { a: 't', v: z.T, s: z.saat }; if (Z.P.trim()) o.p = Z.P.trim(); if (z.fall === 'eigen') o.t = z.T; if (Object.keys(z.text).length) o.x = z.text; const r = Object.keys(Z.raus); if (r.length) o.r = r; return SEITE + '#p=' + dicht(JSON.stringify(o)) + 'e'; }
  function auspacken(h) {
    const kurz = (x, n) => typeof x === 'string' ? x.slice(0, n) : ''; try { if (!h.endsWith('e')) return null; const o = JSON.parse(klar(h.slice(0, -1))), text = {}, raus = {}; for (const k in o.x || {}) if (/^[a-z]+\.\w+$/.test(k)) text[k] = kurz(String(o.x[k]), 420); (Array.isArray(o.r) ? o.r : []).forEach(k => { raus[k] = 1; });
      if (o.a === 't' && kurz(o.v, 90)) return { art: 'thema', T: kurz(o.v, 90), P: kurz(o.p, 24), N: kurz(o.p, 24), saat: +o.s || 1, text, raus }; if (o.a === 'f' && kurz(o.n, 24) && D.faelle.some(f => f.id === o.f)) return { art: 'fall', fall: o.f, N: kurz(o.n, 24), P: kurz(o.p, 24), A: kurz((o.w || [])[0], 24) || X.bsp.A, B: kurz((o.w || [])[1], 24) || X.bsp.B, T: kurz(o.t, 60) || D.U.eigen_ph, text, raus }; } catch (e) {} return null;
  }
  an($('.fo-senden'), 'click', async () => {
    const u = link(), z = eingabe(Z.art); zaehl('Link', Z.art); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: Z.art === 'fall' ? setze(U.link_text, { N: z.N }) : z.T, url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(u); ausmeld.textContent = U.kopiert; } catch (e) { const t = neu('textarea', 'nurhoer'); t.value = u; document.body.append(t); t.select(); const g = document.execCommand('copy'); t.remove(); ausmeld.textContent = g ? U.kopiert : u; }
  });
  /* Spickzettel: Nummer, Überschrift und was man dazu sagt */
  an($('.fo-spicken'), 'click', () => {
    const z = eingabe(Z.art), S = T.folien(D, z).filter(f => !f.raus && f.notiz), b = neu('div', 'fo-spick'); b.append(neu('h1', '', Z.art === 'fall' ? D.F.gegen + ' ' + z.N : z.T)); const o = neu('ol'); let nr = 0; S.forEach(f => { const e = neu('li'), t = neu('div', 'fo-sage'), h = { ja: D.F.ja, nein: D.F.nein, patt: D.F.patt }[f.id] || (f.el.find(x => x.rolle === 'h') || {}).t || ''; t.append(neu('b', '', /^(nein|patt)$/.test(f.id) ? h : ++nr + '. ' + h), neu('p', '', f.notiz)); e.append(T.male(passe(f), mit()), t); o.append(e); }); b.append(o, neu('p', 'fo-spickfuss', 'truthfiles.app')); $$('.fo-spick').forEach(x => x.remove()); document.body.append(b); document.documentElement.classList.add('fo-druckt');
    const zu = () => { document.documentElement.classList.remove('fo-druckt'); b.remove(); }; window.addEventListener('afterprint', () => setTimeout(zu, 500), { once: true }); Promise.race([Promise.all($$('img', b).map(x => x.decode().catch(() => {}))), warte(1500)]).then(() => window.print()); setTimeout(zu, 60000); zaehl('Zettel', Z.art);
  });

  /* ---------- Post: Jemand hat einen Fall geschickt ---------- */
  function post() {
    const m = /^#p=([\w-]+)$/.exec(location.hash); if (!m) { if (/^#p=/.test(location.hash)) melde(U.post_kaputt); return; } const z = auspacken(m[1]); if (!z) { melde(U.post_kaputt); return; }
    gast = z; document.documentElement.classList.add('fo-gast'); h1.textContent = z.art === 'fall' ? setze(U.post_h, { N: z.N }) : U.post_t_h; lead.textContent = z.art === 'fall' ? setze(z.P ? U.post_von : U.post_p, { P: z.P }) : setze(U.post_t_p, { T: z.T }); $('.fo-form .fo-los').textContent = z.art === 'fall' ? U.post_los : U.los;
    let b = $('.fo-gastneu'); if (!b) { b = knopf('fo-knopf fo-gastneu'); $('.fo-form .fo-knoepfe').append(b); an(b, 'click', () => { const g = gast; gast = null; document.documentElement.classList.remove('fo-gast'); b.remove(); h1.replaceChildren(...KOPF[0]); lead.textContent = KOPF[1]; $('.fo-form .fo-los').textContent = U.los; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} if (g.art === 'fall') { Z.N = g.P || ''; Z.P = g.P ? g.N : ''; Z.fall = D.faelle[(D.faelle.findIndex(f => f.id === g.fall) + 1) % (D.faelle.length - 1)].id; } fuelleFelder(); reiter('fall', true); sichern(); alles(true); if (werkDa) werk(); hin(kopf); zaehl('Post', 'Gegenklage'); }); } b.textContent = z.art === 'fall' && z.P ? setze(U.post_zurueck, { P: z.P }) : U.post_neu;
    held(); hi = 0; zeige(0); scrollTo(0, 0); zaehl('Post', z.art);
  }
  an(window, 'hashchange', post);

  /* ---------- Lunte: eine Schnur, die von links nach rechts abbrennt ---------- */
  function Lunte(c) {
    const k = c.getContext('2d'); let b = 0, h = 0, d = 1, schnur = null, F = [], rauch = [], alt = 0; const RAND = 26, y = x => h * .56 + Math.sin(x / Math.max(300, b) * 5.4 + .5) * h * .07 + Math.sin(x / 47) * h * .018;
    function mass() { const B = c.clientWidth, Q = c.clientHeight, dd = Math.min(devicePixelRatio || 1, 2); if (B === b && Q === h && dd === d) return; b = B; h = Q; d = dd; c.width = b * d; c.height = h * d; schnur = neu('canvas'); schnur.width = c.width; schnur.height = c.height; const s = schnur.getContext('2d'), D_ = klemme(h * .11, 6, 11); s.scale(d, d); s.lineCap = 'round'; const zug = (farbe, dick, dy) => { s.strokeStyle = farbe; s.lineWidth = dick; s.beginPath(); for (let x = RAND; x <= b - RAND; x += 5) s[x === RAND ? 'moveTo' : 'lineTo'](x, y(x) + dy); s.stroke(); }; zug('rgba(0,0,0,.5)', D_, 4); zug('#5a3c1d', D_, 0); zug('#8c6535', D_ * .72, -.6); for (let x = RAND + 2, i = 0; x < b - RAND - 2; x += D_ * .62, i++) { s.strokeStyle = i % 2 ? '#d8b478' : '#b98d52'; s.lineWidth = D_ * .26; s.beginPath(); s.moveTo(x - D_ * .32, y(x) + D_ * .4); s.lineTo(x + D_ * .32, y(x) - D_ * .42); s.stroke(); } }
    return { male(p, zeit, still) {
      mass(); if (!b) return; const dt = klemme(zeit - alt, 0, 50) / 16.7; alt = zeit; const x = RAND + (b - 2 * RAND) * klemme(p, 0, 1), yy = y(x); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height);
      k.setTransform(d, 0, 0, d, 0, 0); k.strokeStyle = 'rgba(120,108,98,.55)'; k.lineWidth = 2.4; k.setLineDash([9, 5, 3, 6]); k.beginPath(); for (let u = RAND; u < x; u += 6) k[u === RAND ? 'moveTo' : 'lineTo'](u, y(u) + 1); k.stroke(); k.setLineDash([]); k.setTransform(1, 0, 0, 1, 0, 0); if (p < 1) k.drawImage(schnur, x * d, 0, c.width - x * d, c.height, x * d, 0, c.width - x * d, c.height); k.setTransform(d, 0, 0, d, 0, 0); if (p >= 1) { F = F.filter(() => false); return; }
      k.globalCompositeOperation = 'lighter'; const fl = still ? 1 : .82 + Math.random() * .36, r = h * .41 * fl, g = k.createRadialGradient(x, yy, 0, x, yy, r); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.1, 'rgba(255,214,120,.95)'); g.addColorStop(.32, 'rgba(255,120,30,.42)'); g.addColorStop(1, 'rgba(255,80,10,0)'); k.fillStyle = g; k.fillRect(x - r, yy - r, 2 * r, 2 * r);
      if (!still) { for (let i = 0; i < 2.4 * dt; i++) { const w = -Math.PI / 2 + (Math.random() - .5) * 3.2, v = 1 + Math.random() * 3.6; F.push({ x, y: yy, a: Math.cos(w) * v - .4, b: Math.sin(w) * v, t: 1, z: .02 + Math.random() * .045 }); } F.forEach(f => { f.x += f.a * dt; f.y += f.b * dt; f.b += .11 * dt; f.t -= f.z * dt; if (f.t > 0) { k.strokeStyle = `rgba(255,${120 + 130 * f.t | 0},${40 + 120 * f.t * f.t | 0},${f.t})`; k.lineWidth = 1.5; k.beginPath(); k.moveTo(f.x, f.y); k.lineTo(f.x - f.a * 2, f.y - f.b * 2); k.stroke(); } }); F = F.filter(f => f.t > 0); } k.globalCompositeOperation = 'source-over';
    } };
  }
  /* Vorgemacht: Brennt die Schnur ab, kommt die nächste Folie, fertig oder nicht */
  { const c = $('.fo-zuend'), feld = $('.fo-vormachen .fo-gross'); let da = false, p = 0, alt = 0, L = null, S = null, n = 0; const folie = weg => { const x = T.male(passe(S[n]), mit()), v = feld.lastElementChild; if (!weg || !v) { feld.replaceChildren(x); return; } v.classList.remove('fo-schub-rein'); v.classList.add('fo-schub-raus'); x.classList.add('fo-schub-rein'); feld.append(x); setTimeout(() => v.remove(), 470); };
    const lauf = t => { if (!da || document.hidden) return; p += klemme(t - alt, 0, 100) / 9000; alt = t; if (p >= 1) { p = 0; n = (n + 1) % S.length; folie(true); } L.male(p, t); requestAnimationFrame(lauf); };
    const los_ = () => { if (!bereit) { setTimeout(los_, 200); return; } if (!S) { S = T.folien(D, { art: 'thema', T: THEMEN[1][6], P: X.bsp.B, N: X.bsp.B, saat: 5, text: {} }).slice(0, 7); L = Lunte(c); folie(); } if (ruhig()) L.male(.34, 0, true); else { alt = performance.now(); requestAnimationFrame(lauf); } };
    new IntersectionObserver(E => { const war = da; da = E[0].isIntersecting; if (da && !war) los_(); }, { rootMargin: '80px' }).observe($('.fo-vormachen')); an(document, 'visibilitychange', () => { if (!document.hidden && da && S && !ruhig()) { alt = performance.now(); requestAnimationFrame(lauf); } }); }

  /* ---------- Die Laterne mit den Glasbildern ---------- */
  { const f = $('.fo-laterne'); if (f) { const r = $('.fo-rund', f), zug = $('.fo-zug', f), g = $$('img', zug), reg = $('input', f); let v = 0, gr = null, lauf = 0; g.forEach(i => { const n = neu('img'); n.alt = ''; n.loading = 'lazy'; n.src = i.src.replace('_klein', ''); r.append(n); }); const G = $$('img', r), male = () => { zug.style.transform = `translateX(${-v * 92}px)`; G.forEach((n, i) => { n.style.transform = `translateX(${(i - v) * 106}%)`; n.style.visibility = Math.abs(i - v) < 1 ? '' : 'hidden'; }); }; male();
    const rutsch = z => { cancelAnimationFrame(lauf); const a = v, t0 = performance.now(), s = t => { const p = ruhig() ? 1 : klemme((t - t0) / 260, 0, 1); v = a + (z - a) * (1 - (1 - p) ** 3); male(); reg.value = v; if (p < 1) lauf = requestAnimationFrame(s); }; lauf = requestAnimationFrame(s); };
    an(reg, 'input', () => { cancelAnimationFrame(lauf); v = +reg.value; male(); }); an(reg, 'change', () => rutsch(Math.round(v))); an(reg, 'keydown', e => { const w = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (w) { e.preventDefault(); rutsch(klemme(Math.round(v) + w, 0, g.length - 1)); } });
    [r, $('.fo-glas', f)].forEach(e => { an(e, 'pointerdown', x => { cancelAnimationFrame(lauf); gr = { x: x.clientX, v, w: e === r ? r.clientWidth : 92 }; e.setPointerCapture(x.pointerId); }); an(e, 'pointermove', x => { if (!gr) return; v = klemme(gr.v - (x.clientX - gr.x) / gr.w, -.25, g.length - .75); male(); }); const los_ = x => { if (!gr) return; const tipp = x.type === 'pointerup' && Math.abs(x.clientX - gr.x) < 5; gr = null; rutsch(tipp ? (Math.round(v) + 1) % g.length : klemme(Math.round(v), 0, g.length - 1)); }; an(e, 'pointerup', los_); an(e, 'pointercancel', los_); }); } }

  /* ---------- Anfang ---------- */
  const baueWerk = () => { if (!werkDa && bereit) { werkDa = true; werk(); } };
  fuelleFelder(); reiter(Z.reiter, true); post();
  const F_ = ["900 40px 'Playfair Display'", "700 40px 'Playfair Display'", "italic 400 40px 'Playfair Display'", "400 40px 'Special Elite'", "400 40px 'Folien League'"];
  (document.fonts ? Promise.race([Promise.allSettled(F_.map(f => document.fonts.load(f, 'Aé'))), warte(4000)]) : Promise.resolve()).catch(() => {}).then(() => {
    bereit = true; T.vergissStempel(); held(); zeige(0); verweile(1800); const w = $('.fo-werk'); if (w) new IntersectionObserver((E, o) => { if (E[0].isIntersecting) { o.disconnect(); baueWerk(); } }, { rootMargin: '700px' }).observe(w); document.documentElement.classList.add('fo-bereit');
  });
  window.TFFolien = { link, auspacken, eingabe: () => eingabe(Z.art), stand: Z };
})();
