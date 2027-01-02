/* Truth Files, Briefumschlag falten: das Faltprogramm.
   Ein Blatt ist eine Liste von Flächen. Jede Fläche kennt ihren Umriss auf dem flachen Blatt (p, in Millimetern), ihre Lage
   in der gefalteten Ebene (m), ihre sichtbare Seite (v: 1 innen oben, -1 außen oben) und ihre Schicht (z, größer = weiter oben).
   Jeder Griff verwandelt einen Stand in den nächsten; die Bewegung dazwischen rechnet ort(). Läuft im Browser und in Node. */
(function (W) {
  'use strict';
  const PI = Math.PI, E = 1e-6, DICK = .3;
  const mix = (a, b, t) => a + (b - a) * t, klemm = (x, a, b) => x < a ? a : x > b ? b : x, sanft = t => (t = klemm(t, 0, 1), t * t * (3 - 2 * t)), fein = t => (t = klemm(t, 0, 1), t * t * t * (t * (t * 6 - 15) + 10));
  const teil = (t, a, b) => klemm((t - a) / (b - a), 0, 1);

  /* ---------- Ebene: x' = a x + c y + e, y' = b x + d y + f ---------- */
  const EINS = [1, 0, 0, 1, 0, 0];
  const mal = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const hin = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const her = m => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
  const schieb = (x, y) => [1, 0, 0, 1, x, y];
  const dreh = (w, x = 0, y = 0) => { const c = Math.cos(w), s = Math.sin(w); return mal(schieb(x, y), mal([c, s, -s, c, 0, 0], schieb(-x, -y))); };
  const spiegel = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, c = (dx * dx - dy * dy) / l, s = 2 * dx * dy / l; return mal(schieb(a[0], a[1]), mal([c, s, s, -c, 0, 0], schieb(-a[0], -a[1]))); };
  /* Abstand links der gerichteten Geraden a → b */
  const links = (a, b, p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  const flaeche = p => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
  const mitte = p => { let x = 0, y = 0, f = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const k = p[j][0] * p[i][1] - p[i][0] * p[j][1]; f += k; x += (p[j][0] + p[i][0]) * k; y += (p[j][1] + p[i][1]) * k; } return [x / 3 / f, y / 3 / f]; };
  /* Vieleck an einer Geraden teilen; d = Abstände der Ecken */
  function schneide(p, d, klein) {
    const l = [], r = [];
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length, a = Math.abs(d[i]) < 1e-5 ? 0 : d[i], b = Math.abs(d[j]) < 1e-5 ? 0 : d[j];
      if (a >= 0) l.push(p[i]); if (a <= 0) r.push(p[i]);
      if (a * b < 0) { const t = a / (a - b), q = [mix(p[i][0], p[j][0], t), mix(p[i][1], p[j][1], t)]; l.push(q); r.push(q); }
    }
    const gut = x => x.length > 2 && Math.abs(flaeche(x)) > (klein || .05) ? x : null;
    return [gut(l), gut(r)];
  }
  /* Schnittfläche zweier konvexer Vielecke */
  function schnitt(a, b, klein) {
    let p = a; if (flaeche(b) < 0) b = b.slice().reverse();
    for (let i = 0; i < b.length && p; i++) { const u = b[i], v = b[(i + 1) % b.length]; if (Math.hypot(u[0] - v[0], u[1] - v[1]) < 1e-6) continue; p = schneide(p, p.map(q => links(u, v, q)), klein)[0]; }
    return p;
  }
  const flOft = (a, b) => { const p = schnitt(a, b); return p ? Math.abs(flaeche(p)) : 0; };

  /* ---------- Stand ---------- */
  const neu = (p, m, t) => ({ p, m, v: 1, z: 0, t: t || {}, weg: 0 });
  const nach = f => f.w || (f.w = f.p.map(q => hin(f.m, q)));
  const klon = S => ({ f: S.f.map(f => Object.assign({}, f, { t: Object.assign({}, f.t), w: null })), i: S.i ? Object.assign({}, S.i) : null });
  const oben = (S, ohne) => S.f.reduce((a, f) => f.weg || (ohne && ohne.has(f)) ? a : Math.max(a, f.z), S.i ? S.i.z : 0);
  /* Platte: Flächen, die noch nicht gegeneinander geknickt sind (gleiche Lage, gleiche Schicht), bleiben zusammen eben */
  const platte = f => f.v + '|' + f.z.toFixed(4) + '|' + f.m.map(x => (Math.abs(x) < 5e-4 ? 0 : x).toFixed(3)).join();
  /* Höhen: jede Platte liegt auf allem, was sie überdeckt */
  function hoehen(S) {
    const M = new Map(); S.f.forEach(f => { if (f.weg) return; const s = platte(f); if (!M.has(s)) M.set(s, { z: f.z, f: [] }); M.get(s).f.push(f); });
    if (S.i && S.i.da) M.set('inhalt', { z: S.i.z, f: [S.i], inhalt: 1 });
    const L = [...M.values()].sort((a, b) => a.z - b.z);
    L.forEach((p, k) => { let h = 0; for (let j = 0; j < k; j++) { const u = L[j], hoch = u.h + (u.inhalt ? S.i.dick + DICK * .8 : DICK); if (u.z === p.z && !p.inhalt && !u.inhalt) continue; if (hoch > h && u.f.some(a => p.f.some(b => flOft(u.inhalt ? a.w : nach(a), p.inhalt ? b.w : nach(b)) > 2))) h = hoch; } p.h = h; p.f.forEach(f => { f.h = h; }); });
  }

  /* ---------- Griffe ----------
     falz   { a, b, wahl, tag, luft }        alles links von a → b (in der Ebene) klappt darüber
     bogen  { u:[a,b], o:[a,b], tagU, tagO } beide Klappen wölben sich zu einem Bogen und gleiten ineinander
     steck  { a, b, wahl, unter }            eine Klappe gebogen unter eine Tasche schieben
     raute  { A, r, wahl }                   Spitze öffnen und zur Raute flach drücken
     lege   { w, z, dick }                   Inhalt hineinlegen
     dreh   { w, x, y } · wende {} · weg { a, b } (abschneiden) */
  const ART = {
    falz(S, g) {
      const wahl = new Set(S.f.filter(f => !f.weg && (!g.wahl || g.wahl(f, S)))), neuF = [], zug = new Set();
      S.f.forEach(f => {
        if (!wahl.has(f)) { neuF.push(f); return; }
        const d = nach(f).map(q => links(g.a, g.b, q)), [l, r] = schneide(f.p, d);
        if (r) { const k = l ? Object.assign({}, f, { p: r, w: null, t: Object.assign({}, f.t) }) : f; neuF.push(k); }
        if (l) { const k = Object.assign({}, f, { p: l, w: null, t: Object.assign({}, f.t) }); neuF.push(k); zug.add(k); }
      });
      S.f = neuF; const top = oben(S, zug), R = spiegel(g.a, g.b); let hoch = -1e9; zug.forEach(f => { hoch = Math.max(hoch, f.z); });
      zug.forEach(f => { f.m = mal(R, f.m); f.w = null; f.v = -f.v; f.z = top + 1 + (hoch - f.z); if (g.tag) f.t[g.tag] = 1; f.zug = 1; });
      return zug;
    },
    bogen(S, g) {
      /* erst die Halterung (unten), dann die Klappe (oben); die Klappe kommt zwischen die Lagen der Halterung */
      const u = ART.falz(S, { a: g.u[0], b: g.u[1], wahl: g.wahlU, tag: g.tagU }), o = ART.falz(S, { a: g.o[0], b: g.o[1], wahl: g.wahlO || (f => !u.has(f)), tag: g.tagO });
      u.forEach(f => { f.zug = 1; }); o.forEach(f => { f.zug = 2; });
      const U = [...u].map(f => f.z), zo = Math.max(...U); /* oberste Lage der Halterung deckt alles */
      const oz = [...o].map(f => f.z), mn = Math.min(...oz), sp = Math.max(...oz) - mn;
      o.forEach(f => { f.z = zo - 1 + (f.z - mn + 1) / (sp + 2); });
      return new Set([...u, ...o]);
    },
    steck(S, g) {
      const o = ART.falz(S, { a: g.a, b: g.b, wahl: g.wahl, tag: g.tag }), dr = S.f.filter(f => !f.weg && g.unter(f)), z0 = Math.min(...dr.map(f => f.z));
      const oz = [...o].map(f => f.z), mn = Math.min(...oz), sp = Math.max(...oz) - mn; o.forEach(f => { f.z = z0 - 1 + (f.z - mn + 1) / (sp + 2); });
      return o;
    },
    raute(S, g) {
      /* A = Fußpunkt, r = Schenkel; die Spitze liegt rechts von A, zwei Lagen, unten verbunden */
      const A = g.A, B = [A[0], A[1] + g.r], Mr = [A[0] + g.r / 2, A[1] + g.r / 2], wahl = S.f.filter(f => !f.weg && g.wahl(f)), rest = S.f.filter(f => !wahl.includes(f)), neuF = rest.slice(), top0 = oben(S), zug = new Set();
      const zs = [...new Set(wahl.map(f => f.z))].sort((a, b) => a - b), zOben = zs[zs.length - 1];
      wahl.forEach(f => {
        const [re, li] = schneide(f.p, nach(f).map(q => links(B, A, q))); if (li) neuF.push(Object.assign({}, f, { p: li, w: null, t: Object.assign({}, f.t) })); if (!re) return;
        const k0 = Object.assign({}, f, { p: re, w: null, t: Object.assign({}, f.t) }), [ob, un] = schneide(re, nach(k0).map(q => links(A, Mr, q)));
        [[ob, 1], [un, 2]].forEach(([p, nr]) => { if (!p) return; const k = Object.assign({}, k0, { p, w: null, t: Object.assign({}, k0.t) }), hochL = f.z === zOben; k.zug = (hochL ? 'F' : 'K') + nr; k.t.raute = nr; k.t[hochL ? 'rauteL' : 'rauteR'] = 1; neuF.push(k); zug.add(k); });
      });
      S.f = neuF; const X = spiegel(A, B), Y = spiegel(A, Mr);
      zug.forEach(f => {
        const k = f.zug;
        if (k === 'K2') { f.m = mal(Y, f.m); f.v = -f.v; f.z = top0 + 2; }
        if (k === 'F1') { f.m = mal(X, f.m); f.v = -f.v; f.z = top0 + 1; }
        if (k === 'F2') { f.m = mal(X, mal(Y, f.m)); f.z = top0 + 2; }
        f.w = null;
      });
      return zug;
    },
    lege(S, g) { S.i = { da: 1, w: g.w, z: g.z, dick: g.dick || .6, art: g.was }; return new Set(); },
    dreh(S, g) { const R = mal(schieb(g.x || 0, g.y || 0), dreh(g.w)); S.f.forEach(f => { f.m = mal(R, f.m); f.w = null; }); if (S.i && S.i.da) S.i.w = S.i.w.map(q => hin(R, q)); return new Set(S.f); },
    wende(S, g) {
      const R = g.quer ? [1, 0, 0, -1, 0, 2 * (g.y || 0)] : [-1, 0, 0, 1, 2 * (g.x || 0), 0], top = oben(S);
      S.f.forEach(f => { f.m = mal(R, f.m); f.v = -f.v; f.z = top - f.z; f.w = null; }); if (S.i && S.i.da) { S.i.w = S.i.w.map(q => hin(R, q)); S.i.z = top - S.i.z; }
      return new Set(S.f);
    },
    weg(S, g) {
      const zug = new Set(), neuF = [];
      S.f.forEach(f => { if (f.weg) { neuF.push(f); return; } const [l, r] = schneide(f.p, nach(f).map(q => links(g.a, g.b, q))); if (r) neuF.push(Object.assign({}, f, { p: r, w: null, t: Object.assign({}, f.t) })); if (l) { const k = Object.assign({}, f, { p: l, w: null, t: Object.assign({}, f.t), weg: 1 }); neuF.push(k); zug.add(k); } });
      S.f = neuF; return zug;
    },
    auf(S, g) { const zug = new Set(S.f.filter(f => !f.weg && g.wahl(f))), R = spiegel(g.a, g.b); zug.forEach(f => { f.m = mal(R, f.m); f.w = null; f.v = -f.v; f.z = g.z || 0; }); return zug; },
    halt() { return new Set(); }
  };

  /* Ein Plan: erst alles falten, um die kleinsten Flächen zu finden, dann mit diesen Flächen von vorn Buch führen */
  function plane(umriss, m0, griffe) {
    let S = { f: [neu(umriss, m0)], i: null };
    griffe.forEach(g => { S.f.forEach(f => { f.zug = 0; }); ART[g.art](S, g); });
    const grund = S.f.map(f => neu(f.p, m0)); S = { f: grund, i: null }; hoehen(S);
    const merk = (T, zug) => ({ f: T.f.map(f => ({ m: f.m, v: f.v, z: f.z, h: f.h || 0, weg: f.weg, zug: zug && zug.has(f) ? f.zug || 1 : 0, t: f.t })), i: T.i ? Object.assign({}, T.i) : null });
    const staende = [merk(S)];
    griffe.forEach(g => {
      S = klon(S); S.f.forEach((f, k) => { f.zug = 0; f.nr = k; }); const zug = ART[g.art](S, g);
      if (S.f.length !== grund.length) throw new Error('Flächen zerfallen beim Griff ' + g.art + ': ' + S.f.length + ' statt ' + grund.length);
      S.f.sort((a, b) => a.nr - b.nr); S.f.forEach(f => { f.w = null; }); hoehen(S); staende.push(merk(S, zug));
    });
    const P = { umriss, flaechen: grund.map(f => f.p), griffe, staende };
    luften(P); return P;
  }
  /* Lose Klappen stehen ein wenig auf, bis etwas auf ihnen liegt */
  function luften(P) {
    P.griffe.forEach((g, k) => {
      const A = P.staende[k], B = P.staende[k + 1]; B.f.forEach((b, i) => { b.luft = null; const a = A.f[i], alt = k ? a.luft : null;
        if (g.art === 'falz' && g.luft && b.zug) { b.luft = { a: g.a, b: g.b, w: g.luft }; return; }
        if (!alt || b.weg) return;
        if (g.art === 'dreh') { const R = mal(schieb(g.x || 0, g.y || 0), dreh(g.w)); b.luft = { a: hin(R, alt.a), b: hin(R, alt.b), w: alt.w }; return; }
        if (g.art === 'wende') return;
        if (!b.zug) b.luft = alt;
      });
      /* Was unter etwas Aufliegendem steckt, liegt auch auf; eine Platte steht nur als Ganzes auf */
      const W = P.flaechen.map((p, i) => B.f[i].weg ? null : p.map(q => hin(B.f[i].m, q))), G = new Map(); B.f.forEach((b, i) => { if (b.weg) return; const s = platte(b); if (!G.has(s)) G.set(s, []); G.get(s).push(i); });
      let neu = 1; while (neu) { neu = 0; G.forEach(L => { if (!L.some(i => B.f[i].luft)) return; const zu = L.some(i => !B.f[i].luft || B.f.some((c, j) => !c.weg && (!c.luft || (c.zug && !B.f[i].zug)) && c.z > B.f[i].z + 1e-6 && flOft(W[j], W[i]) > 4)); if (zu) { L.forEach(i => { B.f[i].luft = null; }); neu = 1; } }); }
    });
  }

  /* ---------- Biegen ----------
     Ein Streifen läuft von der Kante weg (s ab 0). Winkel je Stelle: w(s) von 0 (liegt außen) bis PI (liegt innen).
     Alle Punkte mit gleichem Abstand zur Kante bewegen sich gleich, das Blatt dehnt sich also nirgends. */
  const N = 96;
  function kurve(S, w) { /* gibt zu s: Weg nach außen c, Höhe h, Winkel w */
    /* an der Kante viel feiner als an der Spitze: Stelle i liegt bei S (i / N)² */
    const c = new Float64Array(N + 1), h = new Float64Array(N + 1), a = new Float64Array(N + 1), st = i => S * i * i / N / N; a[0] = w(0);
    for (let i = 1; i <= N; i++) { const u = st(i - 1), v = st(i), m = w((u + v) / 2); a[i] = w(v); c[i] = c[i - 1] + Math.cos(m) * (v - u); h[i] = h[i - 1] + Math.sin(m) * (v - u); }
    return s => { const x = klemm(N * Math.sqrt(Math.max(0, s) / S), 0, N), i = Math.min(N - 1, x | 0), t = klemm((s - st(i)) / (st(i + 1) - st(i)), 0, 1); return [mix(c[i], c[i + 1], t) + (s < 0 ? s : 0), mix(h[i], h[i + 1], t), mix(a[i], a[i + 1], t)]; };
  }
  /* Klappe beim Falten: erst weich gerollt, am Ende scharf gekniffen; die Spitze hinkt etwas nach */
  function klappkurve(S, t) { const w = PI * t, rund = Math.max(.02, Math.min(S * .9, 42) * Math.pow(1 - t, .9) + .4 * (1 - t)), nachhink = .55 * Math.sin(PI * t) * (1 - t * .55); return kurve(S, s => w * fein((s + rund * .02) / rund) - nachhink * (s / S) * (s / S) * (t < .02 ? t * 50 : 1)); }
  /* Bogen der Länge L über der Sehne b: Winkel p0 cos(PI u), J0(p0) = b / L */
  const J0 = x => { let s = 0; for (let i = 0; i < 48; i++) s += Math.cos(x * Math.cos(PI * (i + .5) / 48)); return s / 48; };
  function wolbung(q) { q = klemm(q, -.2, 1); let a = 0, b = 2.4; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; J0(m) > q ? a = m : b = m; } return (a + b) / 2; }

  /* ---------- Ort jedes Punkts ----------
     netz = { f: Fläche je Punkt, p: Blattpunkt je Punkt }; schreibt Ort und Normale (x, y Ebene, z hoch) */
  function ort(P, k, t, netz, pos, nor) {
    let A = P.staende[k], B = P.staende[k + 1] || A, g = P.griffe[k] || { art: 'halt' }; const n = netz.f.length;
    if (g.art === 'auf') { const C = A; A = { f: B.f }; B = { f: C.f.map((f, i) => ({ m: f.m, v: f.v, z: f.z, h: f.h, luft: f.luft, weg: f.weg, zug: B.f[i].zug })) }; t = 1 - t; g = { art: 'falz', a: g.a, b: g.b, um: 1 }; }
    const tz = sanft(teil(t, .55, 1));
    const luft = (L, q) => { if (!L) return 0; const d = links(L.a, L.b, q); return d < 0 ? L.w * -d * (1 - .0016 * -d) : 0; };
    /* wird ein lose aufliegendes Stück noch einmal gefaltet, drückt die Hand zuerst die Luft heraus */
    const druck = g.art === 'falz' && B.f.some((f, i) => f.zug && A.f[i].luft) ? 1 - sanft(teil(t, .02, .5)) : 1;
    let K = null, K2 = null, um = null;
    if (g.art === 'falz') { const S = g.um ? weite(P, A, B, g) : reich(P, k, g.a, g.b, 1); K = [g.a, g.b, klappkurve(S, t), S]; }
    if (g.art === 'bogen') um = bogenkurven(P, k, g, t);
    if (g.art === 'steck') { const S = reich(P, k, g.a, g.b, 1); K = [g.a, g.b, steckkurve(S, g, t), S]; }
    if (g.art === 'raute') K2 = rautenecken(g, t);
    for (let i = 0; i < n; i++) {
      const f = netz.f[i], a = A.f[f], b = B.f[f]; if (a.weg) { pos[i * 3] = pos[i * 3 + 1] = 0; pos[i * 3 + 2] = -60; nor[i * 3] = nor[i * 3 + 1] = 0; nor[i * 3 + 2] = 1; continue; }
      const p = [netz.p[i * 2], netz.p[i * 2 + 1]], q = hin(a.m, p), ha = a.h + luft(a.luft, q) * (b.zug || !b.luft ? druck : 1), o = i * 3; let x = q[0], y = q[1], z, nx = 0, ny = 0, nz = a.v;
      const E2 = hin(b.m, p), hb = b.h + luft(b.luft, E2);
      if (!b.zug) { z = mix(ha, hb, g.art === 'falz' || g.art === 'bogen' || g.art === 'steck' ? tz : sanft(t)); }
      else if (g.art === 'falz' || g.art === 'steck' || g.art === 'bogen') {
        const Q = um ? (b.zug === 2 ? um.o : um.u) : K, [u, v, kv] = Q, dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy), ax = -dy / l, ay = dx / l, s = links(u, v, q), [c, h, w0] = kv(s), w = s < .02 ? (w0 > PI / 2 ? PI : 0) : w0;
        /* die Lagen liegen senkrecht zum gebogenen Blatt: außen +ha, umgeklappt -hb */
        const fx = q[0] - s * ax, fy = q[1] - s * ay, sw = Math.sin(w), cw = Math.cos(w), off = s < .02 ? mix(ha, hb, sanft(teil(t, .7, 1))) * (cw < 0 ? -1 : 1) : mix(ha, -hb, sanft(w / PI)), cc = c - sw * off;
        x = fx + ax * cc; y = fy + ay * cc; z = h + cw * off; nx = -ax * sw * a.v; ny = -ay * sw * a.v; nz = cw * a.v;
      } else if (g.art === 'raute') {
        const R = K2[b.zug], r = R.in(q); x = r[0]; y = r[1]; z = r[2] + mix(ha, hb, sanft(t)); nx = R.n[0] * a.v; ny = R.n[1] * a.v; nz = R.n[2] * a.v;
      } else if (g.art === 'dreh') { const R = mal(schieb((g.x || 0) * sanft(t), (g.y || 0) * sanft(t)), dreh(g.w * sanft(t))), r = hin(R, q); x = r[0]; y = r[1]; z = ha; }
      else if (g.art === 'wende') {
        const w = PI * sanft(t), c = Math.cos(w), s = Math.sin(w), D = g.quer ? q[1] - (g.y || 0) : q[0] - (g.x || 0), hoch = s * ((g.weit || 90) + 3), e = D * c + ha * s;
        z = mix(-D * s + ha * c + hoch + (1 - c) * 1.2, hb, sanft(teil(t, .9, 1))); if (g.quer) { y = (g.y || 0) + e; ny = s * a.v; } else { x = (g.x || 0) + e; nx = s * a.v; } nz = c * a.v;
      } else if (g.art === 'weg') { const w = t * t * (1.6 - .6 * t), F = g.fort || [0, 60]; x += F[0] * w; y += F[1] * w; z = ha + 9 * Math.sin(PI * Math.min(1, t * 1.6)) * (t < .625 ? 1 : 0); }
      else z = ha;
      pos[o] = x; pos[o + 1] = y; pos[o + 2] = z; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
    }
    if (netz.ringe && pos.length >= netz.alle * 3) ringeln(netz, pos, nor);
  }
  /* größter Abstand des bewegten Teils von seiner Kante */
  function reich(P, k, a, b, nr) { const B = P.staende[k + 1], A = P.staende[k]; let s = 1; B.f.forEach((f, i) => { if (f.zug === nr) P.flaechen[i].forEach(q => { s = Math.max(s, links(a, b, hin(A.f[i].m, q))); }); }); return s; }
  function weite(P, A, B, g) { let s = 1; B.f.forEach((f, i) => { if (f.zug) P.flaechen[i].forEach(q => { s = Math.max(s, links(g.a, g.b, hin(A.f[i].m, q))); }); }); return s; }
  function bogenkurven(P, k, g, t) {
    const su = reich(P, k, g.u[0], g.u[1], 1), so = reich(P, k, g.o[0], g.o[1], 2), b = Math.abs(links(g.u[0], g.u[1], g.o[0])), gleit = sanft(teil(t, .46, 1)), L = mix(su + so - Math.min(7, (su + so - b) * .25), b, gleit), p0 = wolbung(b / L);
    const tu = fein(teil(t, 0, .40)), to = fein(teil(t, .10, .47)), ziel = s => PI - p0 * Math.cos(PI * klemm(s / L, 0, 1));
    const w = tau => s => { const r = klemm(s / (1.2 + 26 * (1 - tau)), 0, 1); return ziel(s) * tau * mix(fein(r), 1, tau * tau); };
    return { u: [g.u[0], g.u[1], kurve(su, w(tu))], o: [g.o[0], g.o[1], kurve(so, w(to))] };
  }
  function steckkurve(S, g, t) {
    const sehne = mix(g.maul / S, 1, sanft(teil(t, .52, 1))), p0 = wolbung(sehne), tau = fein(teil(t, 0, .54)), ziel = s => PI - p0 * Math.cos(PI * klemm(s / S, 0, 1));
    return kurve(S, s => { const r = klemm(s / (1 + 24 * (1 - tau)), 0, 1); return ziel(s) * tau * mix(fein(r), 1, tau * tau); });
  }
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], skal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], eins = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* Die Spitze dreht sich um die Kante A–M, die obere Lage folgt auf der Kugel um A */
  function rautenecken(g, t) {
    const al = PI * klemm(fein(t), 1e-4, 1 - 1e-4), h = Math.SQRT1_2, M = [h, h, 0], Y = [0, 1, 0], c = Math.cos(al), s = Math.sin(al), T = [.5 + .5 * c, .5 - .5 * c, h * s];
    const n = eins(kreuz(Y, T)), d = skal(M, n), F = [M[0] - 2 * d * n[0], M[1] - 2 * d * n[1], M[2] - 2 * d * n[2]];
    /* Flächen: Ausgangsrichtungen (flach, Spitze rechts) und Zielrichtungen */
    const bau = (e1, e2, E1, E2) => { const det = e1[0] * e2[1] - e1[1] * e2[0], N3 = eins(kreuz(E1, E2)); const nn = det < 0 ? N3.map(x => -x) : N3; return { n: nn, in: q => { const x = q[0] - g.A[0], y = q[1] - g.A[1], u = (x * e2[1] - y * e2[0]) / det, v = (e1[0] * y - e1[1] * x) / det; return [g.A[0] + u * E1[0] + v * E2[0], g.A[1] + u * E1[1] + v * E2[1], u * E1[2] + v * E2[2]]; } }; };
    const y = [0, 1], m = [h, h], x = [1, 0];
    return { K1: bau(y, m, Y, M), K2: bau(m, x, M, T), F1: bau(y, m, Y, F), F2: bau(m, x, F, T) };
  }

  /* ---------- Netz: jede Fläche fein unterteilt, dazu Bänder über die Kniffe ---------- */
  /* gemeinsame Kanten zweier Flächen auf dem flachen Blatt; quer zeigt von i nach j */
  function kanten(P) {
    const F = P.flaechen.map(q => flaeche(q) < 0 ? q.slice().reverse() : q), K = [];
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) F[i].forEach((a, x) => {
      const b = F[i][(x + 1) % F[i].length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .2) return; const ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
      F[j].forEach((c, y) => {
        const d = F[j][(y + 1) % F[j].length]; if (Math.abs(links(a, b, c)) > 1e-3 || Math.abs(links(a, b, d)) > 1e-3) return;
        const s = (c[0] - a[0]) * ux + (c[1] - a[1]) * uy, e = (d[0] - a[0]) * ux + (d[1] - a[1]) * uy; if (s <= e) return; const u = Math.max(0, e), v = Math.min(l, s); if (v - u < .05) return;
        K.push({ i, j, a: [a[0] + ux * u, a[1] + uy * u], b: [a[0] + ux * v, a[1] + uy * v], l: v - u, quer: [uy, -ux] });
      });
    });
    /* ab welchem Stand ist die Kante gekniffen, und wohin: 1 Tal, -1 Berg (von innen gesehen) */
    K.forEach(k => { k.ab = -1; k.art = 0; P.staende.some((S, s) => { const a = S.f[k.i], b = S.f[k.j]; if (a.weg || b.weg || a.v === b.v) return false; k.ab = s; const u = a.z < b.z ? a : b; k.art = u.v > 0 ? 1 : -1; return true; }); });
    return K;
  }
  const RING = 5, NAH = [.7, 1.8, 3.4];
  function netzen(P, zelle) {
    const F = [], PP = [], drei = [], z = zelle || 5, K = kanten(P), FL = P.flaechen.map(q => flaeche(q) < 0 ? q.slice().reverse() : q);
    /* Richtung des Gitters: die der längsten Kniffe dieser Fläche (bis auf Vierteldrehungen) */
    const winkel = FL.map((q, f) => { const S = new Map(); K.forEach(k => { if (k.ab < 0 || (k.i !== f && k.j !== f)) return; const w = Math.round(((Math.atan2(k.b[1] - k.a[1], k.b[0] - k.a[0]) * 180 / PI) % 90 + 90) % 90 * 10) % 900 / 10; S.set(w, (S.get(w) || 0) + k.l); }); let b = 0, l = 0; S.forEach((v, w) => { if (v > l + .01) { l = v; b = w; } }); return b * PI / 180; });
    FL.forEach((poly, f) => {
      const R = dreh(-winkel[f]), Z = dreh(winkel[f]), q = poly.map(p => hin(R, p)), key = new Map();
      const linien = achse => { const w = q.map(p => p[achse]), u = Math.min(...w), o = Math.max(...w), L = [u, o], frei = (x, d) => L.every(y => Math.abs(x - y) > d);
        K.forEach(k => { if (k.ab < 0 || (k.i !== f && k.j !== f)) return; const a = hin(R, k.a), b = hin(R, k.b); if (Math.abs(a[achse] - b[achse]) > .02) return; NAH.forEach(n => { [a[achse] - n, a[achse] + n].forEach(x => { if (x > u && x < o && frei(x, .3)) L.push(x); }); }); });
        /* das übrige Gitter nur, wo es keine Splitter gibt: haarfeine Dreiecke flimmern */
        for (let x = Math.ceil(u / z) * z; x < o; x += z) if (frei(x, z * .3)) L.push(x);
        return L.sort((a, b) => a - b); };
      const X = linien(0), Y = linien(1), punkt = p => { const b = hin(Z, p), k = b[0].toFixed(3) + ',' + b[1].toFixed(3); let i = key.get(k); if (i === undefined) { i = F.length; F.push(f); PP.push(b[0], b[1]); key.set(k, i); } return i; };
      for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Y.length; j++) { const c = schnitt([[X[i], Y[j]], [X[i + 1], Y[j]], [X[i + 1], Y[j + 1]], [X[i], Y[j + 1]]], q, 1e-4); if (!c) continue; const ids = c.map(punkt); for (let m = 1; m + 1 < ids.length; m++) drei.push(ids[0], ids[m], ids[m + 1]); }
    });
    /* Bänder: je Stelle der Kante vier Messpunkte (Rand und ein Stück weiter innen, auf beiden Flächen) und ein Halbkreis dazwischen */
    const R = { a: [], ai: [], b: [], bi: [] }, UV = PP.slice(), seite = [], D = .6, n0 = F.length, spalten = [];
    const mess = (f, q) => { F.push(f); PP.push(q[0], q[1]); return F.length - 1; }, rund = []; R.rund = rund;
    K.forEach(k => { if (k.ab < 0) return; const m = Math.max(1, Math.ceil(k.l / z)), reihe = []; seite.push([k.art, m + 1]);
      for (let i = 0; i <= m; i++) { const q = [mix(k.a[0], k.b[0], i / m), mix(k.a[1], k.b[1], i / m)], o = k.quer; reihe.push(R.a.length); rund.push(i && i < m ? 1 : .3); R.a.push(mess(k.i, q)); R.ai.push(mess(k.i, [q[0] - o[0] * D, q[1] - o[1] * D])); R.b.push(mess(k.j, q)); R.bi.push(mess(k.j, [q[0] + o[0] * D, q[1] + o[1] * D])); }
      spalten.push(reihe); });
    const n = F.length; for (let i = UV.length / 2; i < n; i++) UV.push(PP[i * 2], PP[i * 2 + 1]);
    R.a.forEach(i => { for (let j = 0; j < RING; j++) UV.push(PP[i * 2], PP[i * 2 + 1]); });
    const SE = new Float32Array(n + R.a.length * RING); let so = n; seite.forEach(([a, m]) => { for (let j = 0; j < m * RING; j++) SE[so++] = a; });
    spalten.forEach(reihe => { for (let i = 0; i + 1 < reihe.length; i++) for (let j = 0; j + 1 < RING; j++) { const a = n + reihe[i] * RING + j, b = n + reihe[i + 1] * RING + j; drei.push(a, b, b + 1, a, b + 1, a + 1); } });
    return { f: F, p: PP, uv: UV, drei, n, n0, ringe: R, alle: n + R.a.length * RING, kanten: K, seite: SE };
  }
  /* die Halbkreise über den Kniffen */
  function ringeln(netz, pos, nor) {
    const R = netz.ringe, m = R.a.length, V = (i, j) => pos[i * 3 + j]; let o = netz.n * 3;
    for (let k = 0; k < m; k++) {
      const a = R.a[k], b = R.b[k], ai = R.ai[k], bi = R.bi[k]; let ex = V(a, 0) - V(b, 0), ey = V(a, 1) - V(b, 1), ez = V(a, 2) - V(b, 2); const g = Math.hypot(ex, ey, ez);
      let ux = V(a, 0) - V(ai, 0) + V(b, 0) - V(bi, 0), uy = V(a, 1) - V(ai, 1) + V(b, 1) - V(bi, 1), uz = V(a, 2) - V(ai, 2) + V(b, 2) - V(bi, 2);
      if (g < 1e-3) { for (let j = 0; j < RING; j++, o += 3) { pos[o] = V(a, 0); pos[o + 1] = V(a, 1); pos[o + 2] = V(a, 2); nor[o] = nor[a * 3]; nor[o + 1] = nor[a * 3 + 1]; nor[o + 2] = nor[a * 3 + 2]; } continue; }
      ex /= g; ey /= g; ez /= g; const d = ux * ex + uy * ey + uz * ez; ux -= d * ex; uy -= d * ey; uz -= d * ez; const l = Math.hypot(ux, uy, uz), st = Math.min(1, l / 1.2) * R.rund[k]; if (l > 1e-6) { ux /= l; uy /= l; uz /= l; }
      const mx = (V(a, 0) + V(b, 0)) / 2, my = (V(a, 1) + V(b, 1)) / 2, mz = (V(a, 2) + V(b, 2)) / 2, vz = nor[a * 3] * ex + nor[a * 3 + 1] * ey + nor[a * 3 + 2] * ez > 0 ? 1 : -1;
      for (let j = 0; j < RING; j++, o += 3) { const w = PI * j / (RING - 1), c = Math.cos(w) * g / 2, s = Math.sin(w) * g / 2 * st; pos[o] = mx + ex * c + ux * s; pos[o + 1] = my + ey * c + uy * s; pos[o + 2] = mz + ez * c + uz * s; const cw = Math.cos(w) * vz, sw = Math.sin(w) * vz; nor[o] = ex * cw + ux * sw; nor[o + 1] = ey * cw + uy * sw; nor[o + 2] = ez * cw + uz * sw; }
    }
  }
  /* Ort des Inhalts: vier Ecken (Unterseite), Dicke, Normale */
  function ortInhalt(P, k, t) {
    const A = P.staende[k], B = P.staende[k + 1] || A, g = P.griffe[k] || { art: 'halt' }, I = B.i; if (!I || !I.da) return null; const J = A.i && A.i.da ? A.i : I, e = sanft(t), oben = [0, 0, 1]; let ecken;
    if (g.art === 'lege') { const s = fein(t), r = 1 - s, v = g.von || [30, -230], hoch = g.von ? 0 : 120; ecken = I.w.map(q => { const R = g.von ? [0, 0] : [-(q[1] - I.w[0][1]) * .22 * r, (q[0] - I.w[0][0]) * .22 * r]; return [q[0] + v[0] * r + R[0], q[1] + v[1] * r + R[1], I.h + hoch * r * (1 - .35 * r)]; }); return { ecken, dick: I.dick, n: oben, art: I.art, da: teil(t, 0, .12) }; }
    if (g.art === 'dreh') { const R = mal(schieb((g.x || 0) * e, (g.y || 0) * e), dreh(g.w * e)); ecken = J.w.map(q => [...hin(R, q), J.h]); return { ecken, dick: I.dick, n: oben, art: I.art, da: 1 }; }
    if (g.art === 'wende') { const w = PI * e, c = Math.cos(w), s = Math.sin(w), hoch = s * ((g.weit || 90) + 3); let n; ecken = J.w.map(q => { const D = g.quer ? q[1] - (g.y || 0) : q[0] - (g.x || 0), u = D * c + J.h * s, z = mix(-D * s + J.h * c + hoch + (1 - c) * 1.2, I.h + I.dick, sanft(teil(t, .9, 1))); return g.quer ? [q[0], (g.y || 0) + u, z] : [(g.x || 0) + u, q[1], z]; }); n = g.quer ? [0, s, c] : [s, 0, c]; return { ecken, dick: I.dick, n, art: I.art, da: 1, gewendet: t > .5 ? 1 : 0 }; }
    return { ecken: J.w.map(q => [q[0], q[1], mix(J.h, I.h, sanft(teil(t, .55, 1)))]), dick: I.dick, n: oben, art: I.art, da: 1, gewendet: A.um };
  }

  const API = { PI, DICK, mix, klemm, sanft, fein, teil, EINS, mal, hin, her, schieb, dreh, spiegel, links, flaeche, mitte, schneide, schnitt, flOft, plane, ort, ortInhalt, netzen, kanten, wolbung, J0, kurve };
  W.TFKniff = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
/* Truth Files, Briefumschlag falten: die vier Umschläge, aus Inhalt (a × b) und Blatt (W × H) gerechnet, alles in Millimetern.
   Jeder Umschlag ist eine Liste von Schritten; ein Schritt besteht aus ein bis drei Griffen des Faltprogramms (kern.js). */
(function (W0) {
  'use strict';
  const K = W0.TFKniff || require('./kern.js'), { schieb, dreh, mal, hin, PI } = K, G = 900, R2 = Math.SQRT2;
  const spiel = (x, y) => x >= y ? 4 : 3; /* Spiel zwischen Inhalt und Falz, beide Seiten zusammen; der Länge nach etwas mehr, damit der Umschlag 1,4-mal so lang wie breit wird (Standardbrief) */
  const LI = x => ({ a: [x, -G], b: [x, G] }), RE = x => ({ a: [x, G], b: [x, -G] }), UN = y => ({ a: [G, y], b: [-G, y] }), OB = y => ({ a: [-G, y], b: [G, y] });
  const kasten = (b, h, x = 0, y = 0) => [[x - b / 2, y - h / 2], [x + b / 2, y - h / 2], [x + b / 2, y + h / 2], [x - b / 2, y + h / 2]];
  const blatt = (b, h) => [[0, 0], [b, 0], [b, h], [0, h]];
  const falz = (l, o) => Object.assign({ art: 'falz', luft: .09 }, l, o), rauf = (x, r) => r ? Math.ceil(x / r - .02) * r : x;

  /* Schritte → Plan; merkt sich, welche Griffe zu welchem Schritt gehören */
  function fertig(M, umriss, m0, schritte) {
    const griffe = []; M.schritte = schritte.map(s => { const von = griffe.length; s.griffe.forEach(g => griffe.push(g)); return Object.assign({}, s, { von, bis: griffe.length }); });
    M.plan = K.plane(umriss, m0, griffe); M.leim = Math.max(0, griffe.findIndex(g => g.was === 'leim')); return M;
  }
  /* Maßlinien: { a, b, n (nach außen), mm, nach: erst am Ende des Schritts zeigen }; Orte im Tisch-Maß vor bzw. nach dem Schritt */
  function bemasse(M, o) {
    const U = [0, -1], RE1 = [1, 0], setz = (id, l) => { const s = M.schritte.find(x => x.id === id); if (s) s.linien = l; }, [A, B] = M.fertig, g = M.mass, ende = (x0, y0) => setz('wende', [{ a: [x0, y0], b: [x0 + A, y0], n: U, mm: A, nach: 1 }, { a: [x0 + A, y0], b: [x0 + A, y0 + B], n: RE1, mm: B, nach: 1 }]);
    if (/tasche|brief|schloss/.test(M.art)) {
      const W = g.blatt[0], H = g.blatt[1], y = -H / 2, f = g.klappe, blatt = [{ a: [-W / 2, y], b: [W / 2, y], n: U, mm: W }, { a: [W / 2, y], b: [W / 2, y + H], n: RE1, mm: H }]; setz('lege', blatt);
      setz('seiten', [{ a: [-W / 2, y], b: [-A / 2, y], n: U, mm: g.seite }, { a: [A / 2, y], b: [W / 2, y], n: U, mm: g.seite }]); setz('zu', [{ a: [A / 2, y], b: [A / 2, y + f], n: RE1, mm: f }, { a: [A / 2, -y - f], b: [A / 2, -y], n: RE1, mm: f }]); if (M.schloss) { const S = M.schloss; setz('schlitz', [{ a: [S.x, -B / 2], b: [A / 2, -B / 2], n: U, mm: S.vom }, { a: [A / 2, -S.lang / 2], b: [A / 2, S.lang / 2], n: RE1, mm: S.lang }]); } ende(-A / 2, -B / 2);
    } else if (M.art === 'origami') {
      const s = g.quadrat, d = s * R2, H = s + g.rest; setz('dreieck', [{ a: [-s / 2, -H / 2], b: [s / 2, -H / 2], n: U, mm: s }].concat(g.rest > 1 ? [{ a: [s / 2, H / 2 - g.rest], b: [s / 2, H / 2], n: RE1, mm: g.rest }] : []));
      setz('drittel', [-d / 2, -d / 6, d / 6].map(x => ({ a: [x, 0], b: [x + d / 3, 0], n: U, mm: d / 3 }))); ende(-A / 2, 0);
    } else {
      const q = g.quadrat, d = q * R2, H = Math.max(o.W, o.H), eck = M.schritte[0].id === 'quadrat';
      if (eck) setz('quadrat', [{ a: [-q / 2, -H / 2], b: [q / 2, -H / 2], n: U, mm: q }, { a: [q / 2, H / 2 - (H - q)], b: [q / 2, H / 2], n: RE1, mm: H - q }]); else setz('legdrauf', [{ a: [0, -d / 2], b: [d / 2, 0], n: [Math.SQRT1_2, -Math.SQRT1_2], mm: q }]); ende(-A / 2, -B / 2);
    }
    return M;
  }

  /* ---------- Tasche: ohne Kleber, aus jedem rechteckigen Blatt ----------
     Seiten über den Inhalt, unten und oben zum Bogen, das obere Ende gleitet in die Tasche des unteren */
  function tasche(o) {
    const leer = !o.a, A = leer ? o.A : o.a + spiel(o.a, o.b), B = leer ? o.H / 3 : o.b + spiel(o.b, o.a), m = (o.W - A) / 2, H = leer ? o.H : Math.min(o.H, 3 * B - 8), f = (H - B) / 2, tief = H - 2 * B;
    const M = { art: 'tasche', fertig: [A, B], mass: { seite: m, klappe: f, tief, blatt: [o.W, H], rest: o.H - H } };
    M.spitz = !!o.spitz && f >= A / 2 + 5; const yT = B / 2 + f, s = [];
    if (!leer) s.push({ id: 'lege', griffe: [{ art: 'lege', w: kasten(o.a, o.b), z: .5, dick: o.dick || .6, was: o.was }] });
    s.push({ id: 'seiten', mass: [m], griffe: [falz(LI(-A / 2), { tag: 'sl', mz: m }), falz(RE(A / 2), { tag: 'sr', mz: m })] });
    if (M.spitz) s.push({ id: 'ecken', mass: [], griffe: [falz({ a: [-A / 2, yT - A / 2], b: [0, yT] }, { tag: 'el', luft: .05 }), falz({ a: [0, yT], b: [A / 2, yT - A / 2] }, { tag: 'er', luft: .05 })] });
    const un = UN(-B / 2), ob = OB(B / 2); s.push({ id: 'zu', mass: [f, tief], griffe: [{ art: 'bogen', u: [un.a, un.b], o: [ob.a, ob.b], tagU: 'unten', tagO: 'oben' }] });
    s.push({ id: 'wende', griffe: [{ art: 'wende', weit: A / 2 }] });
    return bemasse(fertig(M, blatt(o.W, H), schieb(-o.W / 2, -B / 2 - f), s), o);
  }
  /* ---------- Brief, der sein eigener Umschlag ist; mit schloss: Papierriegel durch einen Schlitz ---------- */
  function brief(o) {
    const A = Math.min(o.W - 36, Math.max(o.mind || 142, o.W * .62)), M = tasche({ W: o.W, H: o.H, A }); M.art = o.schloss ? 'schloss' : 'brief'; if (!o.schloss) return M;
    const s = M.schritte.map(x => ({ id: x.id, mass: x.mass, griffe: M.plan.griffe.slice(x.von, x.bis) })), wende = s.pop();
    M.schloss = { x: A / 2 - 24, y: 0, lang: 13, breit: 10, streif: 70, vom: 24 };
    s.push({ id: 'schlitz', griffe: [{ art: 'halt', was: 'schlitz', dauer: 2.3 }] }, { id: 'riegel', griffe: [{ art: 'halt', was: 'durch', dauer: 3 }, { art: 'halt', was: 'um', dauer: 2.5 }, { art: 'halt', was: 'siegel', dauer: 1.15 }] }, wende);
    return bemasse(Object.assign(M, { plan: null }, fertig({ art: M.art }, blatt(o.W, o.H), schieb(-o.W / 2, -o.H / 2), s)), o);
  }
  /* ---------- Origami: quadratisches Blatt, schließt mit einer kleinen Raute ---------- */
  function origami(o) {
    const s = Math.min(o.W, o.H), d = s * R2, W = s, H = Math.max(o.W, o.H), M = { art: 'origami', fertig: [d / 3, d / 4], innen: [d / 3 - 4, d / 4 - 3], mass: { quadrat: s, strich: d / 2, rest: H - s } };
    const m0 = schieb(-W / 2, -H / 2), w = p => hin(m0, p), S = [], eck = H - s > 1, yc = s - H / 2, c = hin(dreh(PI / 4), [0, s / 2 - H / 2]);
    S.push({ id: 'dreieck', mass: [H - s], eck, griffe: [falz({ a: w([W, 0]), b: w([0, W]) }, { luft: .03, tag: 'v' })].concat(eck ? [{ art: 'weg', a: [-G, yc], b: [G, yc], fort: [0, 430] }] : []) });
    S.push({ id: 'spitze', griffe: [{ art: 'dreh', w: PI / 4, x: -c[0], y: -c[1] }, falz(OB(d / 4), { wahl: f => f.z >= 1, luft: .03, tag: 'sp' })] });
    S.push({ id: 'drittel', mass: [d / 3], griffe: [falz(RE(d / 6), { tag: 'rechts', luft: .05 }), falz(LI(-d / 6), { tag: 'links', luft: .05 })] });
    S.push({ id: 'raute', griffe: [{ art: 'raute', A: [0, 0], r: d / 6, wahl: f => f.t.links }] });
    if (o.a) S.push({ id: 'legein', griffe: [{ art: 'lege', w: kasten(o.a, o.b, 0, o.b / 2 + 1.5), z: .5, dick: o.dick || .5, was: o.was, von: [0, d * .36] }] });
    S.push({ id: 'steck', griffe: [Object.assign({ art: 'steck', unter: f => f.t.raute === 2, maul: d / 12 + 2, tag: 'klappe' }, OB(d / 4))] });
    S.push({ id: 'wende', griffe: [{ art: 'wende', weit: d / 6 }] });
    return bemasse(fertig(M, blatt(W, H), m0, S), o);
  }
  /* ---------- Klassisch: Quadrat auf der Spitze, vier Ecken zur Mitte, mit Kleber ---------- */
  function klassisch(o) {
    const A = o.a + spiel(o.a, o.b) + 1, B = o.b + spiel(o.b, o.a) + 1, ganz = Math.min(o.W, o.H), lang = Math.max(o.W, o.H), noetig = (A + B + 18) / R2, q = Math.min(ganz, rauf((A + B + 2 * Math.min(40, .34 * B)) / R2, o.raster)), d = q * R2, u = (d - A - B) / 2;
    const M = { art: 'klassisch', fertig: [A, B], mass: { quadrat: q, noetig, ueber: u, hoch: d / 2 - B / 2 }, zuschnitt: q < ganz - 1 }, S = [], eck = !M.zuschnitt && lang - q > 1;
    let m0, um;
    if (eck) { /* ganzes Blatt: Ecke zur Kante, Streifen ab, wieder auf */
      um = blatt(q, lang); m0 = schieb(-q / 2, -lang / 2); const w = p => hin(m0, p), yc = q - lang / 2, c = hin(dreh(PI / 4), [0, q / 2 - lang / 2]);
      S.push({ id: 'quadrat', mass: [q], griffe: [falz({ a: w([q, 0]), b: w([0, q]) }, { luft: .03, tag: 'dia' }), { art: 'weg', a: [-G, yc], b: [G, yc], fort: [0, 430] }, { art: 'auf', a: w([q, 0]), b: w([0, q]), wahl: f => f.t.dia }] });
      S.push({ id: 'legdrauf', griffe: [{ art: 'dreh', w: PI / 4, x: -c[0], y: -c[1] }, { art: 'lege', w: kasten(o.a, o.b), z: .5, dick: o.dick || .6, was: o.was }] });
    } else { um = blatt(q, q); m0 = mal(dreh(PI / 4), schieb(-q / 2, -q / 2)); S.push({ id: 'legdrauf', griffe: [{ art: 'lege', w: kasten(o.a, o.b), z: .5, dick: o.dick || .6, was: o.was }] }); }
    S.push({ id: 'seitenecken', griffe: [falz(LI(-A / 2), { tag: 'sl' }), falz(RE(A / 2), { tag: 'sr' })] });
    S.push({ id: 'unten', griffe: [{ art: 'halt', was: 'leim', dauer: 1.5 }, falz(UN(-B / 2), { tag: 'unten', luft: .02, kleb: 1 })] });
    /* Kleber: zwei Streifen neben den Blatträndern der unteren Ecke, ohne die Spitze und ohne das Feld über dem Inhalt */
    const hoch = Math.min(d / 2 - B / 2, A / 2) * R2, le = 5; M.leimfelder = [[[le, hoch - 8], [le, 13], 6.5], [[13, le], [hoch - 8, le], 6.5]];
    S.push({ id: 'klappe', griffe: [falz(OB(B / 2), { tag: 'klappe', luft: .03 })] });
    S.push({ id: 'wende', griffe: [{ art: 'wende', weit: A / 2 }] });
    return bemasse(fertig(M, um, m0, S), o);
  }

  /* ---------- Brief für einen gekauften Umschlag: in Drittel, im Zickzack (Anschrift im Fenster), in Viertel ----------
     Das Blatt liegt mit der Schrift nach oben, der Kopf zeigt vom Betrachter weg. unten, oben: Höhe des ersten und des letzten Stücks, sonst gleiche Drittel */
  function falte(o) {
    const W = o.W, H = o.H, un = o.unten || H / 3, ob = o.oben || H / 3, x = W / 2, y = -H / 2, hb = Math.abs(H - 297) < .1 ? 148 : H / 2, /* die Hälfte von A4 heißt A5: 14,8 cm */ RE1 = [1, 0], U = [0, -1], M = { art: o.art, mass: { blatt: [W, H], unten: un, oben: ob, halb: hb, breit: W / 2 } };
    const seite = (a, b, nach) => ({ a: [x, a], b: [x, b], n: RE1, mm: b - a, nach }), ganz = (x0, y0, b, h, hm) => [{ a: [x0, y0], b: [x0 + b, y0], n: U, mm: b, nach: 1 }, { a: [x0 + b, y0], b: [x0 + b, y0 + h], n: RE1, mm: hm || h, nach: 1 }]; let S;
    if (o.art === 'viertel') { M.fertig = [W / 2, hb]; S = [{ id: 'halb', linien: [seite(y, 0)], griffe: [falz(UN(0), { tag: 'halb' })] }, { id: 'viertel', linien: [{ a: [0, 0], b: [x, 0], n: U, mm: x }].concat(ganz(-x, 0, x, H / 2, hb)), griffe: [falz(RE(0), { tag: 'viertel' })] }]; }
    else if (o.art === 'halbdrittel') { M.fertig = [W / 3, hb]; S = [{ id: 'halb', linien: [seite(y, 0)], griffe: [falz(UN(0), { tag: 'halb' })] }, { id: 'seiten', griffe: [falz(RE(W / 6), { tag: 'rechts' }), falz(LI(-W / 6), { tag: 'links' })] }]; }
    else if (o.art === 'zickzack') { M.fertig = [W, Math.max(ob, un, H - un - ob)]; S = [{ id: 'unten', linien: [seite(y, y + un)], griffe: [falz(UN(y + un), { tag: 'unten' })] }, { id: 'umdrehen', griffe: [{ art: 'wende', quer: 1, y: un / 2, weit: (H - un) / 2 }] }, { id: 'anschrift', linien: [seite(y + un, y + un + ob)].concat(ganz(-x, y + un + ob, W, M.fertig[1])), griffe: [falz(UN(y + un + ob), { tag: 'oben' })] }]; M.unterkante = y + un + ob; if (o.huelle) { M.huelle = o.huelle; S.push({ id: 'umschlag', griffe: [{ art: 'halt', dauer: 4.4, was: 'huelle' }] }); } }
    else { M.fertig = [W, H - un - ob]; S = [{ id: 'unten', linien: [seite(y, y + un)], griffe: [falz(UN(y + un), { tag: 'unten' })] }, { id: 'oben', linien: [seite(-y - ob, -y)].concat(ganz(-x, y + un, W, H - un - ob)), griffe: [falz(OB(-y - ob), { tag: 'oben' })] }]; }
    return fertig(M, blatt(W, H), schieb(-x, y), S);
  }

  /* ---------- nur das Blatt mit dem Inhalt darauf: wenn es zu klein ist ---------- */
  function nur(o) { return fertig({ art: 'nur', fertig: [o.W, o.H], mass: {} }, blatt(o.W, o.H), schieb(-o.W / 2, -o.H / 2), [{ id: 'lege', griffe: [{ art: 'lege', w: kasten(o.a, o.b), z: .5, dick: o.dick || .6, was: o.was }] }]); }

  /* ---------- Was passt? ---------- */
  const PASS = { seite: 15, tief: 18, ueber: 7 };
  /* Tasche: beide Lagen des Inhalts, beide Lagen des Blatts; breiter Umschlag zuerst */
  function besteTasche(a, b, W, H, raster) {
    const gut = [], r = raster || 5, rund = (x, h) => Math.min(h, Math.ceil(x / r - .02) * r); [[Math.max(a, b), Math.min(a, b)], [Math.min(a, b), Math.max(a, b)]].forEach(([x, y], i) => { [[Math.min(W, H), Math.max(W, H)], [Math.max(W, H), Math.min(W, H)]].forEach(([w, h], j) => {
      const A = x + spiel(x, y), B = y + spiel(y, x), m = (w - A) / 2, t = h - 2 * B; if (m < PASS.seite || t < PASS.tief) return;
      /* zu groß? dann ein handliches Stück vom Blatt nehmen */
      const mx = Math.min(m, Math.max(20, Math.min(A * .42, 44))), hx = Math.min(h, 3 * B - 8, 2 * B + Math.max(40, B * .86)); gut.push({ a: x, b: y, W: m - mx < 1 ? w : rund(A + 2 * mx, w), H: h - hx < 1 ? h : rund(hx, h), ganz: m - mx < 1 && h - hx < 1, quer: j, hoch: i, blatt: [w, h], note: i * 3 + j + (m - mx < 1 ? 0 : .4) + (h - hx < 1 ? 0 : .3) });
    }); });
    gut.sort((x, y) => x.note - y.note); return gut[0] || null;
  }
  const noetigTasche = (a, b) => { const x = Math.max(a, b), y = Math.min(a, b), A = x + 4, B = y + spiel(y, x); return [[A + 2 * PASS.seite, 2 * B + PASS.tief], [B + 2 * PASS.seite, 2 * A + PASS.tief]]; };
  function bestesOrigami(a, b, W, H) { const d = Math.min(W, H) * R2, x = Math.max(a, b), y = Math.min(a, b); return d / 3 - 4 >= x - .3 && d / 4 - 3 >= y - .3 ? { a: x, b: y, W, H } : null; }
  const noetigOrigami = (a, b) => Math.max(3 * (Math.max(a, b) + 4), 4 * (Math.min(a, b) + 3)) / R2;
  function besteKlassik(a, b, W, H) { const x = Math.max(a, b), y = Math.min(a, b), n = noetigKlassik(x, y); return Math.min(W, H) >= n - .3 ? { a: x, b: y, W, H } : null; }
  const noetigKlassik = (a, b) => (a + b + spiel(a, b) + spiel(b, a) + 2 + 2 * PASS.ueber) / R2;

  const API = { spiel, PASS, bemasse, nur, falte, tasche, brief, origami, klassisch, besteTasche, noetigTasche, bestesOrigami, noetigOrigami, besteKlassik, noetigKlassik, kasten };
  W0.TFModelle = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
/* Truth Files, Briefumschlag falten: flache Zeichnungen aus dem Faltprogramm (SVG).
   stand(M, s) zeichnet das Papier, wie es vor Griff s liegt; plan(M) den aufgefalteten Bogen mit allen Falten, wie auf einer Blaupause. */
(function (W0) {
  'use strict';
  const K = W0.TFKniff || require('./kern.js'), { hin, links } = K, z2 = x => Math.round(x * 100) / 100;

  /* je Fläche: welche ihrer Kanten sind Blattrand, welche Kniffe */
  function raender(P) {
    if (P.raender) return P.raender; const KN = P.kanten2 || (P.kanten2 = K.kanten(P)), R = P.flaechen.map(() => []), u = P.umriss;
    P.flaechen.forEach((p, i) => p.forEach((a, j) => { const b = p[(j + 1) % p.length]; if (u.some((c, k) => { const d = u[(k + 1) % u.length]; return Math.abs(links(c, d, a)) < .02 && Math.abs(links(c, d, b)) < .02; })) R[i].push({ a, b, ab: 0 }); }));
    KN.forEach(k => { if (k.ab >= 0) { R[k.i].push({ a: k.a, b: k.b, ab: k.ab }); R[k.j].push({ a: k.a, b: k.b, ab: k.ab }); } /* Schnittkante: Blattrand, sobald der Streifen ab ist */ const s = P.staende.findIndex(q => !q.f[k.i].weg !== !q.f[k.j].weg); if (s >= 0) R[P.staende[s].f[k.i].weg ? k.j : k.i].push({ a: k.a, b: k.b, ab: s }); }); return P.raender = R;
  }
  /* Umriss des Papiers in einem Stand: [x0, y0, x1, y1] */
  function kasten(M, s) { const S = M.plan.staende[s], r = [1e9, 1e9, -1e9, -1e9]; S.f.forEach((f, i) => { if (!f.weg) M.plan.flaechen[i].forEach(q => { const p = hin(f.m, q); r[0] = Math.min(r[0], p[0]); r[1] = Math.min(r[1], p[1]); r[2] = Math.max(r[2], p[0]); r[3] = Math.max(r[3], p[1]); }); }); if (M.huelle && s === M.plan.staende.length - 1) { const E = M.huelle, y = M.unterkante + (M.fertig[1] - E.h) / 2; r[0] = -E.b / 2; r[2] = E.b / 2; r[1] = y; r[3] = y + E.h; } return r; }

  /* Flächen weglassen, die ganz unter anderen liegen: kürzt die fest eingebauten Zeichnungen */
  const drin = (p, c) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > c[1]) !== (p[j][1] > c[1]) && c[0] < (p[j][0] - p[i][0]) * (c[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  function verdeckte(M, st) {
    const P = st.map(x => x.inhalt ? x.inhalt.w : M.plan.flaechen[x.i].map(q => hin(x.f.m, q))); for (let i = st.length - 1; i >= 0; i--) {
      const p = P[i], x0 = Math.min(...p.map(q => q[0])), x1 = Math.max(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), y1 = Math.max(...p.map(q => q[1])); let frei = false;
      for (let a = 0; a < 24 && !frei; a++) for (let b = 0; b < 24 && !frei; b++) { const c = [x0 + (x1 - x0) * (a + .5) / 24, y0 + (y1 - y0) * (b + .5) / 24]; if (drin(p, c) && !P.some((q, j) => j > i && q && drin(q, c))) frei = true; }
      if (!frei) { st.splice(i, 1); P.splice(i, 1); }
    }
  }

  /* o: { px: Kantenlänge des Bildes, mm: Millimeter auf dieser Kante (für gleichen Maßstab), innen, aussen, strich, inhalt, dicke } */
  function stand(M, s, o) {
    o = o || {}; const S = M.plan.staende[s], R = raender(M.plan), k = kasten(M, s), mm = o.mm || Math.max(k[2] - k[0], k[3] - k[1]) * 1.1, px = o.px || 100, g = px / mm, cx = (k[0] + k[2]) / 2, cy = (k[1] + k[3]) / 2, p = q => z2(px / 2 + (q[0] - cx) * g) + ' ' + z2(px / 2 - (q[1] - cy) * g);
    const st = []; S.f.forEach((f, i) => { if (!f.weg) st.push({ z: f.z, i, f }); }); if (S.i && S.i.da) st.push({ z: S.i.z, inhalt: S.i }); st.sort((a, b) => a.z - b.z); if (o.knapp) verdeckte(M, st); const innen = o.innen || '#efe6d0', aussen = o.aussen || '#1f4a78', strich = o.strich || '#0d2136', d = o.dicke || 1.2; let h = '';
    st.forEach(x => {
      if (x.inhalt) { h += `<path d="M${x.inhalt.w.map(p).join('L')}Z" fill="${o.inhalt || '#fffaf0'}" stroke="${o.rand || '#a3301d'}" stroke-width="${z2(d * .8)}"/>`; return; }
      const f = x.f, farbe = f.v > 0 ? innen : aussen; h += `<path d="M${M.plan.flaechen[x.i].map(q => p(hin(f.m, q))).join('L')}Z" fill="${farbe}" stroke="${farbe}" stroke-width="1.5" stroke-linejoin="round"/>`;
      const l = R[x.i].filter(e => e.ab <= s).map(e => `M${p(hin(f.m, e.a))}L${p(hin(f.m, e.b))}`).join(''); if (l) h += `<path d="${l}" stroke="${strich}" stroke-width="${z2(d)}" fill="none" stroke-linecap="round"/>`;
    });
    if (M.schloss) { const L = M.schloss, wo = w => M.plan.griffe.findIndex(q => q.was === w), A = M.fertig[0] / 2, r = s > wo('siegel') + 1 ? -1 : 1, K4 = (x0, x1, b) => `M${p([x0 * r, -b])}L${p([x1 * r, -b])}L${p([x1 * r, b])}L${p([x0 * r, b])}Z`;
      if (s > wo('siegel')) { h += `<path d="${K4(L.x, A, L.breit / 2)}" fill="${o.streif || '#fffaf0'}" stroke="${strich}" stroke-width="${z2(d * .8)}" stroke-linejoin="round"/>`; if (r > 0) h += `<circle cx="${z2(px / 2 + (A - 10.6 - cx) * g)}" cy="${z2(px / 2 + cy * g)}" r="${z2(8.3 * g)}" fill="${o.siegel || '#a3201f'}"/>`; }
      if (s > wo('schlitz')) h += `<path d="M${p([L.x * r, L.lang / 2])}L${p([L.x * r, -L.lang / 2])}" stroke="${strich}" stroke-width="${z2(d * 1.25)}" stroke-linecap="round"/>`; }
    if (M.huelle && s === M.plan.staende.length - 1) { /* Fensterumschlag: Rahmen mit Loch, darin drei Zeilen Anschrift */
      const E = M.huelle, a = -E.b / 2, c = M.unterkante - Math.min(2.4, (E.h - M.fertig[1]) / 2), [x, y, b, e] = E.loch, R4 = (q, w, n, m) => `M${p([q, w])}L${p([n, w])}L${p([n, m])}L${p([q, m])}Z`, F = o.huelle || '#d9d1c1'; h += `<path fill-rule="evenodd" d="${R4(a, c, a + E.b, c + E.h)}${R4(a + x, c + y, a + x + b, c + y + e)}" fill="${F}" stroke="${strich}" stroke-width="${z2(d)}" stroke-linejoin="round"/><path d="${[.62, .5, .38].map((q, i) => { const v = c + y + e * (q + (i - 1) * -.08), u = a + x + 8; return `M${p([u, v])}L${p([u + b * [.5, .42, .56][i], v])}`; }).join('')}" stroke="${strich}" stroke-width="${z2(d * 1.2)}" fill="none"/>`;
    }
    return `<svg viewBox="0 0 ${px} ${px}" aria-hidden="true">${h}</svg>`;
  }

  /* der flache Bogen: Rand, Talfalten gestrichelt, Bergfalten strichpunktiert, Schnittkanten; o: { b, h, rand } in Bildpunkten; gibt { svg, g, p } zurück */
  function plan(M, o) {
    o = o || {}; const u = M.plan.umriss, W = Math.max(...u.map(q => q[0])), H = Math.max(...u.map(q => q[1])), r = o.rand == null ? 46 : o.rand, g = Math.min((o.b - 2 * r) / W, (o.h - 2 * r) / H), x0 = (o.b - W * g) / 2, y0 = (o.h - H * g) / 2, p = q => z2(x0 + q[0] * g) + ' ' + z2(y0 + (H - q[1]) * g);
    const KN = M.plan.kanten2 || (M.plan.kanten2 = K.kanten(M.plan)), weg = M.plan.griffe.map((q, i) => q.art === 'weg' ? i : -1).filter(i => i >= 0), E = M.plan.staende[M.plan.staende.length - 1]; let h = `<path class="blatt" d="M${u.map(p).join('L')}Z"/>`;
    const art = { tal: '', berg: '', schnitt: '' }; KN.forEach(k => { const a = E.f[k.i].weg, b = E.f[k.j].weg; if (a !== b && weg.length) art.schnitt += `M${p(k.a)}L${p(k.b)}`; else if (!a && k.ab >= 0) art[k.art < 0 ? 'berg' : 'tal'] += `M${p(k.a)}L${p(k.b)}`; });
    Object.keys(art).forEach(n => { if (art[n]) h += `<path class="${n}" d="${art[n]}"/>`; }); return { svg: h, g, p, W, H, x0, y0 };
  }
  const API = { stand, plan, kasten, raender }; W0.TFSkizze = API; if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
/* Truth Files, Briefumschlag falten: die Bühne. Zeichnet gefaltetes Papier auf einem Schreibtisch im Lampenlicht (WebGL 2).
   Einheit: 1 = 100 mm. Ein Ding auf dem Tisch ist ein Papier (Plan und Netz aus kern.js) oder ein flacher Gegenstand (Karte, Foto, Brief). */
(function (W0) {
  'use strict';
  const K = W0.TFKniff, MM = .01, PI = Math.PI;

  /* ---------- Matrizen, spaltenweise ---------- */
  const mal = (a, b) => { const c = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return c; };
  const eins3 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const blick = (e, z, o) => { const f = eins3([z[0] - e[0], z[1] - e[1], z[2] - e[2]]), s = eins3(kreuz(f, o)), u = kreuz(s, f); return new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -punkt(s, e), -punkt(u, e), punkt(f, e), 1]); };
  const perspektive = (w, s, n, f) => { const t = 1 / Math.tan(w / 2); return new Float32Array([t / s, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const parallel = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const EINS = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  /* ---------- Schattierer ---------- */
  const KOPF = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
  const V_SCH = KOPF + 'in vec3 p;uniform mat4 m;void main(){gl_Position=m*vec4(p,1.);}', F_SCH = KOPF + 'void main(){}';
  const V_PAP = KOPF + 'in vec3 p,n,b;uniform mat4 m,w,l0,l1;out vec3 q,N,s0,s1;out vec2 u;flat out float ring;void main(){vec4 a=w*vec4(p,1.);q=a.xyz;N=mat3(w)*n;u=b.xy;ring=b.z;vec4 c=l0*vec4(q,1.);s0=c.xyz*.5+.5;c=l1*vec4(q,1.);s1=c.xyz*.5+.5;gl_Position=m*a;}';
  const GEMEIN = `uniform sampler2DShadow t0,t1;uniform vec3 auge,licht,lf,kalt;uniform vec4 strahl;uniform float hell,wurf;
const vec2 D[16]=vec2[16](vec2(-.94,-.40),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.88),vec2(-.38,.28),vec2(.97,.76),vec2(.44,-.98),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,.99),vec2(-.81,.91),vec2(.20,.79),vec2(.14,-.14));
float zufall(vec2 c){vec3 p=fract(vec3(c.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zufall(i),zufall(i+vec2(1.,0.)),f.x),mix(zufall(i+vec2(0.,1.)),zufall(i+1.),f.x),f.y);}
float dunkel(sampler2DShadow t,vec3 s,float r,float v,float w){if(any(lessThan(s.xy,vec2(0.)))||any(greaterThan(s.xy,vec2(1.))))return 1.;float a=0.,o=zufall(gl_FragCoord.xy)*6.2832+w;mat2 R=mat2(cos(o),sin(o),-sin(o),cos(o));for(int i=0;i<16;i++)a+=texture(t,vec3(s.xy+R*D[i]*r,s.z-v));return a/16.;}
vec3 ton(vec3 c){c*=hell;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
/* Lampe: Abstand, Kegel */
vec3 lampe(vec3 q,out vec3 L){vec3 d=licht-q;float a=dot(d,d);L=d/sqrt(a);float k=strahl.w>-.5?smoothstep(strahl.w,mix(strahl.w,1.,.55),dot(-L,strahl.xyz)):1.;return lf*k/(.30+a*.055);}
`;
  const F_PAP = KOPF + 'in vec3 q,N,s0,s1;in vec2 u;flat in float ring;out vec4 f;uniform sampler2D A,B,G,R,K0,K1;uniform vec2 gr;uniform float relief,glanz,durchs,ende;' + GEMEIN + `
void main(){
  vec3 v=normalize(auge-q),n0=normalize(N);float si=abs(ring)>.5?-ring:dot(n0,v)>0.?1.:-1.;vec3 n=n0*si;if(abs(ring)>.5)n=normalize(n+v*max(0.,.08-dot(n,v)));vec2 t=u/gr;
  vec3 in_=pow(texture(A,t).rgb,vec3(2.2)),au=pow(texture(B,vec2(1.-t.x,t.y)).rgb,vec3(2.2)),farbe=si>0.?in_:au;
  vec2 gu=(si>0.?u:u.yx+.37);vec3 korn=texture(G,gu*.42).rgb;float kl=dot(korn,vec3(.33));
  /* Kniffe als Relief */
  vec2 px=1./vec2(textureSize(R,0));vec4 r=texture(R,t);float hx=texture(R,t+vec2(px.x,0.)).r-texture(R,t-vec2(px.x,0.)).r,hy=texture(R,t+vec2(0.,px.y)).r-texture(R,t-vec2(0.,px.y)).r;
  vec3 d1=dFdx(q),d2=dFdy(q);vec2 u1=dFdx(u),u2=dFdy(u);float det=u1.x*u2.y-u2.x*u1.y;
  if(abs(ring)<.5&&abs(det)>1e-12){vec3 T=(d1*u2.y-d2*u1.y)/det,Q=(d2*u1.x-d1*u2.x)/det;float gx=texture(G,gu*.42+vec2(.004,0.)).r-texture(G,gu*.42-vec2(.004,0.)).r,gy=texture(G,gu*.42+vec2(0.,.004)).r-texture(G,gu*.42-vec2(0.,.004)).r;float we=rausch(u*5.3)-rausch(u*5.3+vec2(.5,0.)),wy=rausch(u*5.3+9.)-rausch(u*5.3+vec2(9.,9.5));
    n=normalize(n-si*(hx*T+hy*Q)*relief-(gx*T+gy*Q)*.20-(we*T+wy*Q)*.030);}
  farbe*=mix(vec3(1.),korn*1.22,.40);farbe=mix(farbe,vec3(.80,.76,.68),r.g*(si>0.?.20:.46)*(1.-.55*abs(ring)));float kon=mix(texture(K0,t).r,texture(K1,t).r,ende),leim=si>0.?r.b*step(glanz,.1):0.;farbe=mix(farbe,vec3(.55,.60,.64),leim*.62);
  vec3 L;vec3 E=lampe(q,L);float nl=dot(n,L),sl=abs(dot(n0,L)),s=mix(1.,dunkel(t0,s0,.0055,.0009+.0021*min(3.5,sqrt(1.-sl*sl)/max(sl,.05))+.006*abs(ring),0.),wurf),ao=mix(.30,1.,dunkel(t1,s1,.030,.0026,1.3));
  vec3 rueck=si>0.?au:in_;float hin=abs(ring)>.5?0.:max(-nl,0.)*durchs*s;
  vec3 c=farbe*(E*(max(nl,0.)*s)+ao*(kalt*(.50+.50*n.z)+vec3(.120,.070,.040)*(1.-max(n.z,0.)))+E*.034*ao)*(1.-.74*kon)+farbe*mix(vec3(1.),sqrt(rueck),.45)*E*vec3(1.,.86,.68)*hin*1.15;
  vec3 h=normalize(L+v);float gl=pow(max(dot(n,h),0.),16.)*.018+pow(max(dot(n,h),0.),90.)*glanz*(.4+r.b)+pow(max(dot(n,h),0.),26.)*leim*.5;c+=E*gl*s*max(nl,0.)*(1.-kon);
  f=vec4(ton(c),1.);
}`;
  const V_TIS = KOPF + 'in vec2 p;uniform mat4 m,l0,l1;out vec3 q,s0,s1;void main(){q=vec3(p,-.003);vec4 c=l0*vec4(q,1.);s0=c.xyz*.5+.5;c=l1*vec4(q,1.);s1=c.xyz*.5+.5;gl_Position=m*vec4(q,1.);}';
  const F_TIS = KOPF + 'in vec3 q,s0,s1;out vec4 f;uniform sampler2D T;uniform vec4 gross,rand;uniform vec3 grund;' + GEMEIN + `
void main(){
  vec2 t=(q.xy-gross.xy)/gross.zw+.5;vec3 h=pow(texture(T,t).rgb,vec3(2.2));float mf=1.-smoothstep(.004,.022,fwidth(q.y)),l=dot(h,vec3(.3,.59,.11));
  vec2 w=vec2(q.x*.9+rausch(q.xy*vec2(.7,2.6))*.5,q.y+rausch(q.xy*vec2(.8,1.7))*.10);h*=1.+mf*(.26*(rausch(w*vec2(2.2,46.))-.5)+.18*(rausch(w*vec2(5.,130.))-.5));
  vec3 L;vec3 E=lampe(q,L),v=normalize(auge-q),hh=normalize(L+v);float s=mix(1.,dunkel(t0,s0,.0075,.0010,0.),wurf),ao=mix(.22,1.,dunkel(t1,s1,.040,.0016,.7));
  float gl=pow(max(hh.z,0.),30.)*(.15+l*2.2)*.22;vec3 c=h*(E*L.z*s+kalt*ao)+E*gl*s*.5;c=ton(c);
  float a=1.-smoothstep(rand.z,rand.w,length((gl_FragCoord.xy-rand.xy*0.)*vec2(0.)+(q.xy-rand.xy)));f=vec4(mix(grund,c,a),1.);
}`;

  /* ---------- Bühne ---------- */
  function Buehne(leinwand, o) {
    o = o || {}; const gl = leinwand.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: !!o.halten, powerPreference: 'high-performance' }); if (!gl) return null;
    const SG = o.schatten || 1536, dinge = [], bilder = {}; let g = {}, tex = {}, los = false, letzte = null;
    const z = { x: 0, y: 0, zz: 0, neig: .56, dreh: 0, weit: 7.2, sicht: 26 * PI / 180, schub: [0, 0], hell: 1, licht: [-2.5, 2.9, 4.1], lf: [3.15, 2.58, 1.92], kalt: [.122, .122, .146], strahl: [0, 0, -1, -1], wurf: 1, radius: 2.4, grund: [.035, .043, .058], rand: [0, .2, 2.6, 6.2], tisch: [0, 0, 9.6, 6.4], relief: 1.5 };
    function prog(v, f) {
      const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([a, q]) => { const s = gl.createShader(a); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u };
    }
    /* Bild oder Leinwand hochladen; wdh: gespiegelt wiederholen */
    function lade(t, quelle, wdh, farbe) {
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      if (quelle) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, quelle); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(farbe || [255, 255, 255, 255]));
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = wdh ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    }
    function textur(name, quelle, wdh, farbe) { bilder[name] = [quelle, wdh, farbe]; if (!g.pap || los) return; if (!tex[name]) tex[name] = gl.createTexture(); lade(tex[name], quelle, wdh, farbe); }
    const TEIL = ['A', 'B', 'R', 'K0', 'K1'], LEER = { R: [128, 0, 0, 255], K0: [0, 0, 0, 255], K1: [0, 0, 0, 255] };
    function dingBauen(d) {
      d.gl = { ort: gl.createBuffer(), nor: gl.createBuffer(), uv: gl.createBuffer(), ix: gl.createBuffer() }; d.tex = {};
      gl.bindBuffer(gl.ARRAY_BUFFER, d.gl.uv); gl.bufferData(gl.ARRAY_BUFFER, d.uv, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.gl.ix); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.drei, gl.STATIC_DRAW);
      TEIL.forEach(n => { d.tex[n] = gl.createTexture(); lade(d.tex[n], d.bild[n], 0, LEER[n]); }); d.frisch = true;
    }
    function bauen() {
      g = { sch: prog(V_SCH, F_SCH), pap: prog(V_PAP, F_PAP), tis: prog(V_TIS, F_TIS), eck: gl.createBuffer() }; tex = {};
      gl.bindBuffer(gl.ARRAY_BUFFER, g.eck); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-11, -4.6, 11, -4.6, -11, 11, 11, 11]), gl.STATIC_DRAW);
      g.tief = [0, 1].map(() => {
        const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SG, SG, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
        gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t, f };
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); ['G', 'T'].forEach(n => textur(n, bilder[n] && bilder[n][0], bilder[n] ? bilder[n][1] : 1, bilder[n] && bilder[n][2])); dinge.forEach(dingBauen);
    }
    leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); los = true; }); leinwand.addEventListener('webglcontextrestored', () => { los = false; bauen(); zeichne(); });

    /* ein Papier: plan aus kern.js; bild { A innen, B außen, R Relief } */
    function papier(plan, mass, bild, zelle) {
      const netz = K.netzen(plan, zelle || 5), n = netz.alle, uv = new Float32Array(n * 3); for (let i = 0; i < n; i++) { uv[i * 3] = netz.uv[i * 2] * MM; uv[i * 3 + 1] = netz.uv[i * 2 + 1] * MM; uv[i * 3 + 2] = netz.seite[i]; }
      const d = { art: 'papier', plan, netz, uv, drei: n > 65535 ? new Uint32Array(netz.drei) : new Uint16Array(netz.drei), ort: new Float32Array(n * 3), nor: new Float32Array(n * 3), welt: new Float32Array(n * 3), gr: [mass[0] * MM, mass[1] * MM], bild: bild || {}, lage: EINS, k: 0, t: 0, da: 1, glanz: .02, durchs: .30 };
      d.stell = (k, t) => { d.k = k; d.t = t; d.ende = K.sanft(K.teil(t, .72, 1)); K.ort(plan, k, t, netz, d.ort, d.nor); for (let i = 0; i < n * 3; i++) d.welt[i] = d.ort[i] * MM; d.neu = true; }; d.stell(0, 0); dinge.push(d); if (g.pap) dingBauen(d); return d;
    }
    /* ein flacher Gegenstand: Breite, Höhe, Dicke; bild { A Vorderseite, B Rückseite } */
    function gegenstand(b, h, dick, bild) {
      const P = [], N = [], U = [], I = [], eck = [[-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, h / 2], [-b / 2, h / 2]];
      const d = { art: 'ding', masse: [b, h, dick], gr: [b * MM, h * MM], bild: bild || {}, lage: EINS, da: 1, glanz: .25, durchs: .06 };
      const flaeche = (q, n, uv) => { const i = P.length / 3; q.forEach((x, j) => { P.push(x[0] * MM, x[1] * MM, x[2] * MM); N.push(...n); U.push(uv[j][0] * MM, uv[j][1] * MM, 0); }); I.push(i, i + 1, i + 2, i, i + 2, i + 3); }, E = eck.map(q => [q[0] + b / 2, q[1] + h / 2]);
      /* N ist die Innenseite (Vorderseite): oben +z; für die Unterseite zeigt sie ebenfalls nach +z, der Schattierer dreht sie um */
      flaeche(eck.map(q => [...q, dick]), [0, 0, 1], E); flaeche(eck.map(q => [...q, 0]), [0, 0, 1], E);
      eck.forEach((q, i) => { const r = eck[(i + 1) % 4], l = Math.hypot(r[0] - q[0], r[1] - q[1]); flaeche([[...q, 0], [...r, 0], [...r, dick], [...q, dick]], [(r[1] - q[1]) / l, -(r[0] - q[0]) / l, 0], [E[i], E[(i + 1) % 4], E[(i + 1) % 4], E[i]]); });
      d.welt = new Float32Array(P); d.nor = new Float32Array(N); d.uv = new Float32Array(U); d.drei = new Uint16Array(I); d.neu = true; dinge.push(d); if (g.pap) dingBauen(d); return d;
    }
    /* freie Form (Streifen, Siegel, Messer): n Ecken, uv in mm; welt und nor darf man ändern, dann neu = true */
    function form(n, uv, drei, gr, bild, o) { const d = Object.assign({ art: 'form', welt: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 3), drei: new Uint16Array(drei), gr: [gr[0] * MM, gr[1] * MM], bild: bild || {}, lage: EINS, da: 0, glanz: .05, durchs: 0 }, o); for (let i = 0; i < n * 3; i++) d.uv[i] = i % 3 < 2 ? uv[i] * MM : uv[i]; d.neu = true; dinge.push(d); if (g.pap) dingBauen(d); return d; }
    function weg(d) { const i = dinge.indexOf(d); if (i < 0) return; dinge.splice(i, 1); if (d.gl && !los) { Object.values(d.gl).forEach(b => gl.deleteBuffer(b)); Object.values(d.tex).forEach(t => gl.deleteTexture(t)); } }
    function male(d, n, quelle) { d.bild[n] = quelle; if (d.tex && !los) lade(d.tex[n], quelle, 0, LEER[n]); }
    /* die Schatten des Ziels werden die des Anfangs */
    function weiter(d) { const b = d.bild.K0; d.bild.K0 = d.bild.K1; d.bild.K1 = b; if (d.tex) { const t = d.tex.K0; d.tex.K0 = d.tex.K1; d.tex.K1 = t; } return b; }
    /* Lage eines Gegenstands aus vier Ecken (mm) und Normale */
    function lageAus(ecken, n, dick) { const a = ecken[0], b = ecken[1], d = ecken[3], X = eins3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), Y = eins3([d[0] - a[0], d[1] - a[1], d[2] - a[2]]), m = [0, 1, 2].map(i => (a[i] + ecken[2][i]) / 2 * MM); return new Float32Array([X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, n[0], n[1], n[2], 0, m[0], m[1], m[2], 1]); }

    function kamera() {
      const b = leinwand.width, h = leinwand.height, s = b / h, w = z.weit, a = [z.x + Math.sin(z.dreh) * Math.sin(z.neig) * w, z.y - Math.cos(z.dreh) * Math.sin(z.neig) * w, z.zz + Math.cos(z.neig) * w], v = blick(a, [z.x, z.y, z.zz], [-Math.sin(z.dreh) * Math.cos(z.neig), Math.cos(z.dreh) * Math.cos(z.neig), Math.sin(z.neig)]), p = perspektive(z.sicht, s, .4, 60);
      p[8] -= z.schub[0]; p[9] -= z.schub[1]; return { auge: a, m: mal(p, v) };
    }
    const loesen = () => { for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); };
    function attr(p, name, puffer, n) { const l = gl.getAttribLocation(p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); }
    function zeichne() {
      if (los || !g.pap || gl.isContextLost()) return; const C = kamera(), da = dinge.filter(d => d.da), mitte = [z.x * .6, z.y * .6, 0];
      const L0 = mal(parallel(z.radius, .05, 14), blick(z.licht, z.wurf ? mitte : [0, 0, 0], [0, 0, 1])), L1 = mal(parallel(z.radius * 1.1, .1, 12), blick([mitte[0] + .22, mitte[1] - .18, 6], mitte, [0, 1, 0]));
      da.forEach(d => { if (d.neu || d.frisch) { gl.bindBuffer(gl.ARRAY_BUFFER, d.gl.ort); gl.bufferData(gl.ARRAY_BUFFER, d.welt, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, d.gl.nor); gl.bufferData(gl.ARRAY_BUFFER, d.nor, gl.DYNAMIC_DRAW); d.neu = d.frisch = false; } });
      /* Seitenwände flacher Gegenstände sieht man fast hochkant; ohne Rückversatz stechen sie durch das Papier über ihnen */
      const male1 = (d, bild) => { const art = d.drei instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, n = bild && d.art === 'ding' ? 12 : d.drei.length; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, d.gl.ix); gl.drawElements(gl.TRIANGLES, n, art, 0); if (n < d.drei.length) { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.2, 2); gl.drawElements(gl.TRIANGLES, d.drei.length - n, art, n * (art === gl.UNSIGNED_INT ? 4 : 2)); gl.disable(gl.POLYGON_OFFSET_FILL); } };
      gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); loesen(); gl.useProgram(g.sch.p); gl.viewport(0, 0, SG, SG);
      [L0, L1].forEach((L, j) => { gl.bindFramebuffer(gl.FRAMEBUFFER, g.tief[j].f); gl.clear(gl.DEPTH_BUFFER_BIT); da.forEach(d => { gl.uniformMatrix4fv(g.sch.u.m, false, mal(L, d.lage)); attr(g.sch.p, 'p', d.gl.ort, 3); male1(d); }); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, leinwand.width, leinwand.height); gl.clearColor(z.grund[0], z.grund[1], z.grund[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const gemein = p => {
        loesen(); gl.useProgram(p.p); const u = p.u; gl.uniformMatrix4fv(u.m, false, C.m); gl.uniformMatrix4fv(u.l0, false, L0); gl.uniformMatrix4fv(u.l1, false, L1); gl.uniform3fv(u.licht, z.licht); gl.uniform3fv(u.lf, z.lf); gl.uniform3fv(u.kalt, z.kalt); gl.uniform4fv(u.strahl, z.strahl); gl.uniform3fv(u.auge, C.auge); gl.uniform1f(u.hell, z.hell); gl.uniform1f(u.wurf, z.wurf);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.tief[0].t); gl.uniform1i(u.t0, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g.tief[1].t); gl.uniform1i(u.t1, 1);
      };
      gemein(g.tis); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.T); gl.uniform1i(g.tis.u.T, 2); gl.uniform4fv(g.tis.u.gross, z.tisch); gl.uniform4fv(g.tis.u.rand, z.rand); gl.uniform3fv(g.tis.u.grund, z.grund); attr(g.tis.p, 'p', g.eck, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gemein(g.pap); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tex.G); gl.uniform1i(g.pap.u.G, 7);
      da.forEach(d => { gl.uniformMatrix4fv(g.pap.u.w, false, d.lage); TEIL.forEach((n, j) => { gl.activeTexture(gl.TEXTURE2 + j); gl.bindTexture(gl.TEXTURE_2D, d.tex[n]); gl.uniform1i(g.pap.u[n], 2 + j); }); gl.uniform2fv(g.pap.u.gr, d.gr); gl.uniform1f(g.pap.u.relief, z.relief); gl.uniform1f(g.pap.u.glanz, d.glanz); gl.uniform1f(g.pap.u.durchs, d.durchs); gl.uniform1f(g.pap.u.ende, d.ende || 0); attr(g.pap.p, 'p', d.gl.ort, 3); attr(g.pap.p, 'n', d.gl.nor, 3); attr(g.pap.p, 'b', d.gl.uv, 3); male1(d, 1); });
      letzte = C;
    }
    let fein = o.fein || 1;
    function groesse() { const r = leinwand.getBoundingClientRect(), d = Math.min(2, W0.devicePixelRatio || 1) * fein, b = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; return true; } return false; }
    /* mm auf dem Tisch nach CSS-Pixel auf der Leinwand */
    function zeige(p) { const m = (letzte = kamera()).m, x = p[0] * MM, y = p[1] * MM, q = (p[2] || 0) * MM, w = m[3] * x + m[7] * y + m[11] * q + m[15], b = leinwand.clientWidth || leinwand.width, h = leinwand.clientHeight || leinwand.height; return [((m[0] * x + m[4] * y + m[8] * q + m[12]) / w + 1) / 2 * b, (1 - (m[1] * x + m[5] * y + m[9] * q + m[13]) / w) / 2 * h]; }
    /* CSS-Pixel auf die Tischebene (mm) in der Höhe hoehe */
    function boden(px, py, hoehe) {
      const b = leinwand.clientWidth || leinwand.width, h = leinwand.clientHeight || leinwand.height, nx = px / b * 2 - 1, ny = 1 - py / h * 2, m = (letzte || kamera()).m, H = (hoehe || 0) * MM;
      /* zwei Gleichungen: (Zeile - n * w) * (x, y, H, 1) = 0 */
      const a1 = m[0] - nx * m[3], b1 = m[4] - nx * m[7], c1 = (m[8] - nx * m[11]) * H + m[12] - nx * m[15], a2 = m[1] - ny * m[3], b2 = m[5] - ny * m[7], c2 = (m[9] - ny * m[11]) * H + m[13] - ny * m[15], D = a1 * b2 - a2 * b1; return [(b1 * c2 - b2 * c1) / D / MM, (a2 * c1 - a1 * c2) / D / MM];
    }
    try { bauen(); } catch (x) { if (W0.console) console.warn('Bühne:', x.message); return null; }
    return { gl, z, dinge, papier, gegenstand, form, weg, male, weiter, lageAus, textur, zeichne, groesse, zeige, boden, leinwand, grob: f => { fein = f; }, verloren: () => los };
  }
  W0.TFBuehne = Buehne;
})(window);
/* Truth Files, Briefumschlag falten: die Haut des Papiers. Zeichnet je Stand, was das Papier schon erlebt hat:
   Kniffe als Relief, helle Schnittkanten, weiche Schatten dort, wo eine Lage auf einer anderen liegt. */
(function (W) {
  'use strict';
  const K = W.TFKniff, leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(b)); c.height = Math.max(2, Math.round(h)); return c; };
  const zug = (x, q) => { x.beginPath(); q.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); };
  const BREIT = [2.3, 1.95, 1.6, 1.28, 1, .74, .5, .3];

  /* plan, netz aus kern.js; mass = [Breite, Höhe] des Blatts in mm */
  function Haut(plan, netz, mass, o) {
    o = o || {}; const [B, H] = mass, s = (o.fein || 1280) / Math.max(B, H), sk = (o.grob || 560) / Math.max(B, H), px = (p, m) => [p[0] * m, (H - p[1]) * m];
    const R = leinwand(B * s, H * s), rx = R.getContext('2d');
    /* Relief (rot, 128 = glatt) und helle Kanten (grün) im Stand k */
    function relief(k) {
      rx.globalCompositeOperation = 'source-over'; rx.fillStyle = 'rgb(128,0,0)'; rx.fillRect(0, 0, R.width, R.height); rx.lineCap = 'butt';
      const linie = (a, b) => { const u = px(a, s), v = px(b, s); rx.beginPath(); rx.moveTo(u[0], u[1]); rx.lineTo(v[0], v[1]); rx.stroke(); };
      netz.kanten.forEach(e => { if (e.ab < 0 || e.ab > k) return; rx.globalCompositeOperation = e.art > 0 ? 'multiply' : 'lighter'; rx.strokeStyle = e.art > 0 ? 'rgb(238,255,255)' : 'rgb(7,0,0)'; BREIT.forEach(b => { rx.lineWidth = b * s; linie(e.a, e.b); }); rx.globalCompositeOperation = 'lighter'; rx.strokeStyle = 'rgb(0,46,0)';[.9, .5, .26].forEach(b => { rx.lineWidth = b * s; linie(e.a, e.b); }); });
      rx.globalCompositeOperation = 'lighter'; rx.strokeStyle = 'rgb(0,150,0)'; rx.lineWidth = .7 * s; const U = plan.umriss; U.forEach((a, i) => linie(a, U[(i + 1) % U.length]));
      /* Schnitte: der Rand zwischen Blatt und abgeschnittenem Streifen */
      const S = plan.staende[Math.min(k, plan.staende.length - 1)].f; netz.kanten.forEach(e => { if (S[e.i].weg !== S[e.j].weg) linie(e.a, e.b); });
      return R;
    }
    /* Relief des Stands k, dazu Kleber: Felder sind Streifen [a, b, Breite] in mm auf der Innenseite, anteil 0 bis 1 schon aufgetragen */
    function leim(k, felder, anteil) {
      relief(k); rx.globalCompositeOperation = 'lighter'; rx.lineCap = 'round'; const ganz = felder.reduce((s, f) => s + Math.hypot(f[1][0] - f[0][0], f[1][1] - f[0][1]), 0); let rest = ganz * anteil;
      felder.forEach(([a, b, w]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.min(1, rest / l); rest -= l * q; if (q <= 0) return; const e = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], u = px(a, s), v = px(e, s); [[1, 'rgb(16,0,110)'], [.84, 'rgb(14,0,80)'], [.62, 'rgb(8,0,65)']].forEach(([m, c]) => { rx.strokeStyle = c; rx.lineWidth = w * m * s; rx.beginPath(); rx.moveTo(u[0], u[1]); rx.lineTo(v[0], v[1]); rx.stroke(); }); });
      return R;
    }
    /* sieht man von Fläche i im Stand S noch etwas? */
    function sichtbar(S, ecken, i) {
      const q = ecken[i], m = K.mitte(q), P = [m]; q.forEach((a, j) => { const b = q[(j + 1) % q.length]; [.5, .88].forEach(r => { P.push([m[0] + (a[0] - m[0]) * r, m[1] + (a[1] - m[1]) * r]); P.push([m[0] + ((a[0] + b[0]) / 2 - m[0]) * r, m[1] + ((a[1] + b[1]) / 2 - m[1]) * r]); }); });
      const drin = (w, p) => { const r = K.flaeche(w) < 0 ? -1 : 1; for (let j = 0; j < w.length; j++) if (K.links(w[j], w[(j + 1) % w.length], p) * r < 0) return false; return true; };
      return P.some(p => !S.f.some((g, j) => j !== i && !g.weg && g.z > S.f[i].z && drin(ecken[j], p)));
    }
    /* weicher Schatten eines Vielecks, das (in Bildpunkten) außerhalb der Leinwand gezeichnet wird */
    function schatten(x, q, weich, kraft) { const WEIT = 6000; x.save(); x.shadowColor = 'rgba(255,255,255,' + kraft + ')'; x.shadowBlur = weich; x.shadowOffsetX = WEIT; x.shadowOffsetY = 0; x.fillStyle = '#fff'; zug(x, q.map(p => [p[0] - WEIT, p[1]])); x.fill(); x.restore(); }
    function kontakt(k, ziel) {
      const C = ziel || leinwand(B * sk, H * sk), x = C.getContext('2d'), S = plan.staende[Math.min(k, plan.staende.length - 1)], ecken = S.f.map((f, i) => plan.flaechen[i].map(q => K.hin(f.m, q)));
      x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, C.width, C.height); const I = S.i && S.i.da ? S.i : null;
      S.f.forEach((f, i) => {
        if (f.weg || !sichtbar(S, ecken, i)) return; const Z = K.her(f.m), auf = p => px(K.hin(Z, p), sk), druck = S.f.map((g, j) => ({ g, j })).filter(({ g, j }) => j !== i && !g.weg && g.z > f.z && !(g.v === f.v && g.z === f.z));
        x.save(); zug(x, plan.flaechen[i].map(q => px(q, sk))); x.clip();
        const fall = (w, kraft) => { const u = w.map(p => auf([p[0] + .5, p[1] - .6])); schatten(x, u, 5.2 * sk, .30 * kraft); schatten(x, w.map(p => auf([p[0] + .2, p[1] - .25])), 1.7 * sk, .55 * kraft); };
        druck.forEach(({ g, j }) => { if (nah(ecken[i], ecken[j])) fall(ecken[j], Math.min(1, .55 + .3 * (g.h - f.h))); }); if (I && I.z > f.z && nah(ecken[i], I.w)) fall(I.w, 1); x.restore();
      });
      return C;
    }
    /* derselbe Schatten auf dem Inhalt: Lagen, die über ihm liegen */
    function aufInhalt(k, ziel) {
      const S = plan.staende[Math.min(k, plan.staende.length - 1)], I = S.i; if (!I || !I.da) return null; const w = I.w, b = Math.hypot(w[1][0] - w[0][0], w[1][1] - w[0][1]), h = Math.hypot(w[3][0] - w[0][0], w[3][1] - w[0][1]), m = 340 / Math.max(b, h), C = ziel || leinwand(b * m, h * m), x = C.getContext('2d');
      const ux = [(w[1][0] - w[0][0]) / b, (w[1][1] - w[0][1]) / b], uy = [(w[3][0] - w[0][0]) / h, (w[3][1] - w[0][1]) / h], auf = p => { const dx = p[0] - w[0][0], dy = p[1] - w[0][1]; return [(dx * ux[0] + dy * ux[1]) * m, (h - (dx * uy[0] + dy * uy[1])) * m]; };
      x.fillStyle = '#000'; x.fillRect(0, 0, C.width, C.height); S.f.forEach((f, i) => { if (f.weg || f.z <= I.z) return; const q = plan.flaechen[i].map(p => K.hin(f.m, p)); schatten(x, q.map(p => auf([p[0] + .5, p[1] - .6])), 5.2 * m, .30); schatten(x, q.map(p => auf([p[0] + .2, p[1] - .25])), 1.7 * m, .5); }); return C;
    }
    return { R, relief, leim, kontakt, aufInhalt, s, leinwand: [R.width, R.height] };
  }
  function nah(a, b) { const k = q => [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))], u = k(a), v = k(b), R = 5; return u[0] < v[2] + R && v[0] < u[2] + R && u[1] < v[3] + R && v[1] < u[3] + R; }
  W.TFHaut = { Haut, leinwand, zug };
})(window);
/* Truth Files, Briefumschlag falten: Papiere und Inhalte, alle im Browser gezeichnet.
   papier(name, W, H) → { A innen, B außen }; inhalt(art, b, h) → { A Vorderseite, B Rückseite }; Maße in Millimetern. */
(function (W0) {
  'use strict';
  const PI = Math.PI, P0 = 5;
  const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(b)); c.height = Math.max(2, Math.round(h)); return c; };
  /* immer dieselben Zufallszahlen: dasselbe Blatt sieht jedes Mal gleich aus */
  const wuerfel = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const fasern = {};
  /* Papierfasern als Kachel: helle und dunkle Härchen */
  function faser(hell, dunkel, dichte) {
    const k = hell + dunkel + dichte; if (fasern[k]) return fasern[k]; const c = leinwand(340, 340), x = c.getContext('2d'), w = wuerfel(77); x.lineCap = 'round';
    for (let i = 0; i < 900 * dichte; i++) { const a = w() * 340, b = w() * 340, r = w() * 2 * PI, l = 3 + w() * 11; x.strokeStyle = i % 2 ? hell : dunkel; x.globalAlpha = .05 + w() * .13; x.lineWidth = .5 + w() * .7; [[0, 0], [340, 0], [0, 340], [-340, 0], [0, -340]].forEach(([u, v]) => { x.beginPath(); x.moveTo(a + u, b + v); x.quadraticCurveTo(a + u + Math.cos(r) * l * .5 + w() * 3, b + v + Math.sin(r) * l * .5, a + u + Math.cos(r + .5) * l, b + v + Math.sin(r + .5) * l); x.stroke(); }); }
    return fasern[k] = c;
  }
  const wolke = (x, b, h, farbe, n, kraft, s) => { const w = wuerfel(s || 5); for (let i = 0; i < n; i++) { const a = w() * b, c = w() * h, r = (.08 + w() * .2) * Math.max(b, h), g = x.createRadialGradient(a, c, 0, a, c, r); g.addColorStop(0, farbe); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = kraft; x.fillStyle = g; x.fillRect(a - r, c - r, 2 * r, 2 * r); } x.globalAlpha = 1; };
  function grundblatt(W, H, farbe, hell, dunkel, dichte) { const p = Math.min(P0, 1900 / Math.max(W, H)), c = leinwand(W * p, H * p), x = c.getContext('2d'); x.fillStyle = farbe; x.fillRect(0, 0, c.width, c.height); x.fillStyle = x.createPattern(faser(hell, dunkel, dichte || 1), 'repeat'); x.fillRect(0, 0, c.width, c.height); x.scale(p, p); x.pmm = p; return [c, x]; }
  const herzpfad = (x, a, b, r) => { x.beginPath(); x.moveTo(a, b + r * .9); x.bezierCurveTo(a - r * 1.5, b - r * .1, a - r * .95, b - r * 1.05, a, b - r * .42); x.bezierCurveTo(a + r * .95, b - r * 1.05, a + r * 1.5, b - r * .1, a, b + r * .9); x.closePath(); };

  const PAPIERE = {
    blau: { innen: '#efe5cf', probe: '#25507a', mal(x, W, H) { x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = .16; for (let y = .8; y < H; y += 1.25) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.strokeStyle = 'rgba(0,0,20,.10)'; x.lineWidth = .3; for (let a = 12; a < W; a += 25) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, H); x.stroke(); } }, grund: ['#23496e', '#9cc4e6', '#0b2036', 1] },
    kraft: { innen: '#b79a78', probe: '#a98660', grund: ['#a07e5c', '#e6d0ae', '#4f3620', 2.2], mal(x, W, H) { const w = wuerfel(9); for (let i = 0; i < W * H / 90; i++) { x.globalAlpha = .12 + w() * .3; x.fillStyle = w() < .6 ? '#5b3a1b' : '#f3dcb4'; const r = .12 + w() * .3; x.fillRect(w() * W, w() * H, r * (1 + w() * 2), r); } x.globalAlpha = 1; } },
    herzen: { innen: '#f3e2d6', probe: '#8c2329', grund: ['#84222a', '#e79a92', '#3c0a0e', .8], mal(x, W, H) { const w = wuerfel(3); let z = 0; for (let y = 6; y < H + 8; y += 9.6, z++) for (let a = z % 2 ? 6 : 0; a < W + 8; a += 12) { x.fillStyle = (Math.round(a / 12) + z) % 5 ? '#f0d9c6' : '#d9a25c'; x.save(); x.translate(a + w() - .5, y + w() - .5); x.rotate((w() - .5) * .5); herzpfad(x, 0, 0, 2.35 + w() * .35); x.fill(); x.restore(); } } },
    noten: { innen: '#ece2c8', probe: '#e6d9b8', grund: ['#e8dcbc', '#ffffff', '#8a6c3c', 1.1], mal(x, W, H) { notenblatt(x, W, H); } },
    karte: { innen: '#ece3c9', probe: '#cfc79a', grund: ['#d6cfa4', '#fff8dc', '#7c7444', .9], mal(x, W, H) { landkarte(x, W, H); } },
    zeitung: { innen: null, probe: '#d8cfba', grund: ['#dcd3be', '#ffffff', '#7a6f58', 1.3], mal(x, W, H, s) { zeitungsseite(x, W, H, s || 4); } },
    weiss: { innen: '#f3efe6', probe: '#f4f0e6', grund: ['#f2eee4', '#ffffff', '#a9a08c', .7], wolke: .045, mal() { } }
  };
  function notenblatt(x, W, H) {
    const w = wuerfel(21), T = '#3a2c1c'; x.strokeStyle = T; x.fillStyle = T; const a = 11, b = W - 11;
    for (let y = 18, z = 0; y < H - 14; y += 21.5, z++) {
      x.lineWidth = .17; x.globalAlpha = .82; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(a, y + i * 1.75); x.lineTo(b, y + i * 1.75); x.stroke(); } x.globalAlpha = .92;
      /* Schlüssel als geschwungener Zug */
      x.lineWidth = .55; x.beginPath(); x.moveTo(a + 3.4, y + 9.6); x.bezierCurveTo(a + 1, y + 11, a + 1.2, y + 8, a + 3.1, y + 8.4); x.bezierCurveTo(a + 4.6, y + 4, a + 2.2, y - 1.5, a + 3.9, y - 2.6); x.bezierCurveTo(a + 5.4, y + .5, a + .3, y + 2.6, a + 1, y + 5.4); x.bezierCurveTo(a + 2, y + 8.2, a + 5.6, y + 6.6, a + 4.6, y + 4.6); x.bezierCurveTo(a + 3.6, y + 3.2, a + 2, y + 5, a + 3.2, y + 5.8); x.stroke();
      let c = a + 10; while (c < b - 9) {
        const n = 2 + (w() * 3 | 0), ab = 3.1 + w() * 1.1, L = []; for (let i = 0; i < n; i++) L.push([c + i * ab, y + (1 + Math.round(w() * 7)) * .875]);
        const oben = L.reduce((s, q) => s + q[1], 0) / n > y + 3.5, e = oben ? -6.2 : 6.2; L.forEach(q => { x.save(); x.translate(q[0], q[1]); x.rotate(-.35); x.beginPath(); x.ellipse(0, 0, 1.12, .8, 0, 0, 7); x.fill(); x.restore(); });
        x.lineWidth = .24; const s = oben ? 1 : -1, y0 = oben ? Math.min(...L.map(q => q[1])) + e : Math.max(...L.map(q => q[1])) + e; L.forEach(q => { x.beginPath(); x.moveTo(q[0] + s * 1.02, q[1]); x.lineTo(q[0] + s * 1.02, y0); x.stroke(); }); if (n > 1 && w() < .75) { x.lineWidth = .85; x.beginPath(); x.moveTo(L[0][0] + s * 1.02, y0); x.lineTo(L[n - 1][0] + s * 1.02, y0); x.stroke(); }
        c += n * ab + 2.6; if (w() < .4) { x.lineWidth = .24; x.beginPath(); x.moveTo(c - 1, y); x.lineTo(c - 1, y + 7); x.stroke(); c += 2; }
      }
      x.lineWidth = .24; x.beginPath(); x.moveTo(b, y); x.lineTo(b, y + 7); x.stroke(); x.globalAlpha = 1;
    }
  }
  function landkarte(x, W, H) {
    const f = (a, b) => Math.sin(a * .031 + 1.3) * 1.1 + Math.sin(b * .027 + a * .012) * 1.3 + Math.sin(a * .061 - b * .043 + 2) * .62 + Math.cos(b * .083 + a * .02) * .36 + Math.sin(a * .14 + b * .11) * .12, S = 2.2;
    /* Geländefarben */
    for (let a = 0; a < W; a += S) for (let b = 0; b < H; b += S) { const h = f(a + S / 2, b + S / 2); x.fillStyle = h < -1.35 ? '#8fb0b0' : h < -.4 ? '#bfc78d' : h < .7 ? '#d8cf9f' : h < 1.5 ? '#d6b983' : '#c79f70'; x.globalAlpha = .62; x.fillRect(a, b, S + .05, S + .05); }
    x.globalAlpha = .55; x.strokeStyle = '#7d5a31'; x.lineCap = 'round';
    for (let L = -1.35; L < 2.6; L += .27) { const dick = Math.abs((L + 1.35) / .27 % 4) < .01; x.lineWidth = dick ? .34 : .16; if (L < -1.3) { x.strokeStyle = '#3f6c74'; x.lineWidth = .4; } else x.strokeStyle = '#7d5a31'; x.beginPath(); for (let a = 0; a < W; a += S) for (let b = 0; b < H; b += S) { const q = [f(a, b) - L, f(a + S, b) - L, f(a + S, b + S) - L, f(a, b + S) - L], e = [[a, b], [a + S, b], [a + S, b + S], [a, b + S]], t = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (q[i] * q[j] < 0) { const u = q[i] / (q[i] - q[j]); t.push([e[i][0] + (e[j][0] - e[i][0]) * u, e[i][1] + (e[j][1] - e[i][1]) * u]); } } if (t.length > 1) { x.moveTo(t[0][0], t[0][1]); x.lineTo(t[1][0], t[1][1]); } } x.stroke(); }
    const weg = (y0, s, farbe, br, st) => { x.globalAlpha = .85; x.setLineDash(st); x.strokeStyle = farbe; x.lineWidth = br; x.beginPath(); for (let a = -4; a <= W + 4; a += 4) { const y = H * y0 + Math.sin(a * .03 + s) * H * .09 + Math.sin(a * .011 + s * 2) * H * .12; a < 0 ? x.moveTo(a, y) : x.lineTo(a, y); } x.stroke(); x.setLineDash([]); };
    weg(.28, 1, '#4b7d88', .9, []); weg(.62, 3.4, '#9a3324', .62, []); weg(.45, 5.1, '#33281b', .34, [2.2, 1.4]); weg(.84, .4, '#9a3324', .5, []);
    x.globalAlpha = .28; x.strokeStyle = '#3b3220'; x.lineWidth = .18; x.beginPath(); for (let a = 20; a < W; a += 40) { x.moveTo(a, 0); x.lineTo(a, H); } for (let b = 20; b < H; b += 40) { x.moveTo(0, b); x.lineTo(W, b); } x.stroke();
    const w = wuerfel(8); x.globalAlpha = .9; x.fillStyle = '#33281b'; for (let i = 0; i < 26; i++) { const a = w() * W, b = w() * H; for (let j = 0; j < 7; j++) x.fillRect(a + (w() - .5) * 6, b + (w() - .5) * 5, .7 + w() * .6, .5 + w() * .5); } x.globalAlpha = 1;
  }
  function zeitungsseite(x, W, H, s) {
    const w = wuerfel(s), T = '#2b251d', R = 8, n = Math.max(3, Math.round((W - 2 * R) / 34)), g = 3.4, sb = (W - 2 * R - g * (n - 1)) / n; x.fillStyle = T; x.strokeStyle = T; const u = [];
    let y0 = R + 2; x.globalAlpha = .9; for (let a = R + 6, i = 0; a < W - R - 12; i++) { const b = 5 + w() * 9; x.fillRect(a, y0, Math.min(b, W - R - 6 - a), 7.4); a += b + (i % 4 === 3 ? 4.5 : 1.1); } y0 += 11; x.lineWidth = .4; x.beginPath(); x.moveTo(R, y0); x.lineTo(W - R, y0); x.moveTo(R, y0 + 1); x.lineTo(W - R, y0 + 1); x.stroke(); y0 += 4;
    for (let i = 0; i < n; i++) u.push(y0);
    const kopf = (i, br) => { const a = R + i * (sb + g), b = sb * br + g * (br - 1), y = Math.max(...u.slice(i, i + br)); let z = y; x.globalAlpha = .88; for (let k = 0; k < 1 + (w() * 2 | 0); k++) { let c = a; while (c < a + b - 4) { const l = 3 + w() * 9; x.fillRect(c, z, Math.min(l, a + b - c), 2.3 + br * .55); c += l + 1.3; } z += 4.4 + br * .7; } for (let k = i; k < i + br; k++) u[k] = z + .4; };
    const bild = (i, br, h) => { const a = R + i * (sb + g), b = sb * br + g * (br - 1), y = Math.max(...u.slice(i, i + br)); x.globalAlpha = .5; x.fillRect(a, y, b, h); x.globalAlpha = .5; x.strokeStyle = '#d9d0ba'; x.lineWidth = .32; for (let k = 0; k < h; k += .9) { x.beginPath(); for (let c = 0; c <= b; c += 1.5) { const q = k + Math.sin(c * .22 + i) * 1.6 * Math.sin(k * .2); c ? x.lineTo(a + c, y + Math.min(h, Math.max(0, q))) : x.moveTo(a, y + k); } x.stroke(); } x.strokeStyle = T; for (let k = i; k < i + br; k++) u[k] = y + h + 2.4; };
    const text = (i, z) => { const a = R + i * (sb + g); x.globalAlpha = .62; for (let k = 0; k < z && u[i] < H - R; k++) { let c = a + (k ? 0 : 2), e = a + (k === z - 1 ? sb * (.3 + w() * .5) : sb); while (c < e - .6) { const l = 1.2 + w() * 4.4; x.fillRect(c, u[i], Math.min(l, e - c), .82); c += l + .75; } u[i] += 1.72; } u[i] += 1.6; };
    kopf(0, Math.min(n, 3)); bild(0, 2, 26); if (n > 3) kopf(3, n - 3);
    for (let r = 0; r < 500 && Math.min(...u) < H - R - 4; r++) { const i = u.indexOf(Math.min(...u)); if (w() < .30) kopf(i, 1); else if (w() < .1 && i < n - 1 && Math.abs(u[i] - u[i + 1]) < 12) bild(i, 2, 16 + w() * 10); else text(i, 6 + (w() * 14 | 0)); }
    x.globalAlpha = .35; x.lineWidth = .18; for (let i = 1; i < n; i++) { const a = R + i * (sb + g) - g / 2; x.beginPath(); x.moveTo(a, y0 + 46); x.lineTo(a, H - R); x.stroke(); } x.globalAlpha = 1;
  }

  function papier(name, W, H, o) {
    const m = PAPIERE[name] || PAPIERE.blau, [B, x] = grundblatt(W, H, ...m.grund); m.mal(x, W, H); wolke(x, W, H, 'rgba(0,0,0,.5)', 7, m.wolke || .10, 2); let A;
    if (m.innen) { const [c, y] = grundblatt(W, H, m.innen, '#ffffff', '#8d774c', .8); A = c; wolke(y, W, H, 'rgba(120,80,30,.5)', 6, .10, 6); } else { const [c, y] = grundblatt(W, H, ...m.grund); m.mal(y, W, H, 31); A = c; }
    if (o && o.brief) schreib(A, W, H, o.brief); if (o && o.geschaeft) tippe(A, W, H, o.geschaeft);
    return { A, B };
  }
  /* ein handgeschriebener Brief auf der Innenseite */
  function schreib(c, W, H, b) {
    const x = c.getContext('2d'), p = c.width / W; x.setTransform(p, 0, 0, p, 0, 0); x.fillStyle = b.farbe || '#121d38'; x.globalAlpha = 1; const gr = b.gross || 7.4, zl = b.zeile || gr * 1.36, rand = b.rand || 22; x.font = gr + 'px "' + b.schrift + '", cursive'; x.textBaseline = 'alphabetic';
    let y = b.oben || 30; const br = W - 2 * rand, satz = (t, a) => { let z = ''; t.split(' ').forEach(w => { const n = z ? z + ' ' + w : w; if (x.measureText(n).width > br && z) { x.fillText(z, a, y); y += zl; z = w; } else z = n; }); if (z) { x.fillText(z, a, y); y += zl; } };
    b.text.forEach((t, i) => { if (b.rechts && b.rechts.includes(i)) { x.fillText(t, W - rand - x.measureText(t).width, y); y += zl; } else satz(t, rand); y += i ? zl * .18 : zl * .5; }); x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ein getippter Brief; adr: Ort der ersten Anschriftzeile, marken: Falzmarken am linken Rand (mm von oben) */
  function tippe(c, W, H, b) {
    const x = c.getContext('2d'), p = c.width / W, T = '"Special Elite", "Courier New", monospace', l = b.links || 25; x.setTransform(p, 0, 0, p, 0, 0); x.textBaseline = 'alphabetic'; x.globalAlpha = 1;
    x.fillStyle = '#22406a'; x.beginPath(); x.arc(l + 4.4, 15.6, 4.9, 0, 7); x.fill(); x.fillStyle = '#f3efe6'; x.beginPath(); x.arc(l + 4.4, 14.4, 1.5, 0, 7); x.fill(); x.beginPath(); x.moveTo(l + 3.9, 15); x.lineTo(l + 4.9, 15); x.lineTo(l + 5.7, 18.6); x.lineTo(l + 3.1, 18.6); x.closePath(); x.fill();
    x.fillStyle = '#22406a'; x.font = '700 6.6px "UM Besley", serif'; x.fillText(b.kopf, l + 12.4, 16); x.font = '3.5px ' + T; x.fillText(b.zeile, l + 12.6, 21.4); x.fillRect(l, 25.6, W - l - 20, .35);
    x.fillStyle = '#23211f'; const [ax, ay] = b.adr; if (b.ruecksende) { x.font = '2.7px ' + T; x.fillText(b.ruecksende, ax, ay - 7.2); x.fillRect(ax, ay - 6.2, x.measureText(b.ruecksende).width, .18); } x.font = '5px ' + T; b.adresse.forEach((t, i) => x.fillText(t, ax, ay + i * 6.1));
    x.font = '4.5px ' + T; if (b.datum) x.fillText(b.datum, W - 20 - x.measureText(b.datum).width, b.datumhoch || 100); let y = b.ab || 114; const br = W - l - 22, zl = 6.4;
    x.fillText(b.betreff, l, y); x.fillRect(l, y + 1.1, x.measureText(b.betreff).width, .28); y += zl * 2;
    b.text.forEach(t => { let z = ''; t.split(' ').forEach(w => { const n = z ? z + ' ' + w : w; if (x.measureText(n).width > br && z) { x.fillText(z, l, y); y += zl; z = w; } else z = n; }); if (z) { x.fillText(z, l, y); y += zl; } y += zl * .62; });
    y += 7; x.fillStyle = '#1b2f63'; x.font = '9.5px "UM Flink", cursive'; x.fillText(b.name, l + 2, y); x.fillStyle = '#23211f'; x.globalAlpha = .7; (b.marken || []).forEach(m => x.fillRect(3.5, m - .12, 6, .24)); x.globalAlpha = 1; x.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- Inhalte ---------- */
  function rohling(b, h, farbe) { const p = Math.min(8, 1200 / Math.max(b, h)), c = leinwand(b * p, h * p), x = c.getContext('2d'); x.fillStyle = farbe; x.fillRect(0, 0, c.width, c.height); x.fillStyle = x.createPattern(faser('#ffffff', '#8d774c', .6), 'repeat'); x.fillRect(0, 0, c.width, c.height); x.scale(p, p); return [c, x]; }
  const INHALTE = {
    karte(b, h) {
      const [c, x] = rohling(b, h, '#fbf5e9'), m = Math.min(b, h); x.strokeStyle = '#b98a48'; x.lineWidth = .5; x.strokeRect(5, 5, b - 10, h - 10); x.lineWidth = .18; x.strokeRect(6.4, 6.4, b - 12.8, h - 12.8);
      const w = wuerfel(12), r = m * .27; x.save(); x.translate(b / 2, h / 2 - m * .01); /* Kranz aus Blättern um ein Herz */
      for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI, q = m * .335 + (w() - .5) * m * .03; x.save(); x.rotate(a); x.translate(q, 0); x.rotate((i % 2 ? .9 : 2.2) + (w() - .5) * .4); x.fillStyle = ['#55704f', '#6d8457', '#3f5a48', '#8a9a62'][i % 4]; x.beginPath(); x.ellipse(0, -m * .030, m * .0135, m * .038, 0, 0, 7); x.fill(); x.restore(); }
      for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI + .2, q = m * .335 + (w() - .5) * m * .05; x.fillStyle = i % 3 ? '#a5262c' : '#d8a24e'; x.beginPath(); x.arc(Math.cos(a) * q, Math.sin(a) * q, m * .0125, 0, 7); x.fill(); }
      x.fillStyle = '#a5262c'; herzpfad(x, 0, 0, r * .62); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.ellipse(-r * .3, -r * .24, r * .13, r * .2, .6, 0, 7); x.fill(); x.restore(); const [d, y] = rohling(b, h, '#f8f1e2'); y.strokeStyle = 'rgba(60,45,30,.5)'; y.lineWidth = .25; y.beginPath(); y.moveTo(b / 2, 9); y.lineTo(b / 2, h - 9); for (let i = 0; i < 4; i++) { y.moveTo(b * .56, h * .45 + i * h * .11); y.lineTo(b - 9, h * .45 + i * h * .11); } y.stroke(); y.strokeRect(b - 9 - h * .17, 9, h * .17, h * .21); return [c, d];
    },
    foto(b, h) {
      const [c, x] = rohling(b, h, '#f6f0e2'), r = 4.5, B = b - 2 * r, H = h - 2 * r; x.save(); x.translate(r, r); x.beginPath(); x.rect(0, 0, B, H); x.clip(); let g = x.createLinearGradient(0, 0, 0, H * .66); g.addColorStop(0, '#243a55'); g.addColorStop(.55, '#a8745a'); g.addColorStop(1, '#eebb78'); x.fillStyle = g; x.fillRect(0, 0, B, H);
      const w = wuerfel(6); for (let i = 0; i < 16; i++) { x.globalAlpha = .10 + w() * .16; x.fillStyle = i % 2 ? '#f6d4a0' : '#4b4257'; x.beginPath(); x.ellipse(w() * B, H * (.1 + w() * .42), B * (.08 + w() * .18), H * (.008 + w() * .02), 0, 0, 7); x.fill(); } x.globalAlpha = 1;
      const s = H * .66; g = x.createLinearGradient(0, s, 0, H); g.addColorStop(0, '#b98a66'); g.addColorStop(.25, '#4f6274'); g.addColorStop(1, '#16283c'); x.fillStyle = g; x.fillRect(0, s, B, H - s); for (let i = 0; i < 70; i++) { x.globalAlpha = .16 + w() * .25; x.fillStyle = '#f1c98f'; const y = s + Math.pow(w(), 1.5) * (H - s); x.fillRect(w() * B, y, B * (.01 + w() * .05), .25 + (y - s) * .012); } x.globalAlpha = 1;
      const a = B * .69; x.fillStyle = '#131a24'; x.beginPath(); x.moveTo(B * .48, s + H * .05); x.quadraticCurveTo(B * .58, s - H * .07, a, s - H * .085); x.quadraticCurveTo(B * .88, s - H * .07, B, s + H * .02); x.lineTo(B, H); x.lineTo(B * .62, H); x.quadraticCurveTo(B * .6, s + H * .12, B * .48, s + H * .05); x.fill();
      const t = s - H * .07, o = t - H * .36, u = B * .028; x.globalAlpha = .28; g = x.createLinearGradient(a, 0, 0, 0); g.addColorStop(0, '#ffe7ae'); g.addColorStop(1, 'rgba(255,231,174,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(a, o - H * .03); x.lineTo(0, o - H * .17); x.lineTo(0, o + H * .05); x.closePath(); x.fill(); x.globalAlpha = 1;
      x.fillStyle = '#eee4d0'; x.beginPath(); x.moveTo(a - u, t); x.lineTo(a - u * .62, o); x.lineTo(a + u * .62, o); x.lineTo(a + u, t); x.closePath(); x.fill(); x.fillStyle = '#9c2e2a'; [[.18, .36], [.56, .74]].forEach(([p, q]) => { const v = k => u * (.62 + .38 * k), y = k => o + (t - o) * k; x.beginPath(); x.moveTo(a - v(p), y(p)); x.lineTo(a + v(p), y(p)); x.lineTo(a + v(q), y(q)); x.lineTo(a - v(q), y(q)); x.closePath(); x.fill(); }); x.fillStyle = 'rgba(20,20,40,.34)'; x.beginPath(); x.moveTo(a + u * .1, o); x.lineTo(a + u * .62, o); x.lineTo(a + u, t); x.lineTo(a + u * .1, t); x.fill();
      x.fillStyle = '#1a2230'; x.fillRect(a - u * .85, o - H * .012, u * 1.7, H * .014); x.fillStyle = '#ffe9b0'; x.fillRect(a - u * .42, o - H * .055, u * .84, H * .044); x.fillStyle = '#1a2230'; x.beginPath(); x.moveTo(a - u * .62, o - H * .055); x.lineTo(a, o - H * .098); x.lineTo(a + u * .62, o - H * .055); x.fill(); x.restore(); const [d] = rohling(b, h, '#f1ebdc'); return [c, d];
    },
    schein(b, h) {
      const mal = (farbe, licht) => { const [c, x] = rohling(b, h, farbe); x.strokeStyle = licht; x.lineWidth = .16; const ros = (a, m, r, k, n, s) => { x.beginPath(); for (let i = 0; i <= 720; i++) { const t = i / 720 * 2 * PI * s, q = r * (.72 + .28 * Math.cos(t * k / s)); i ? x.lineTo(a + Math.cos(t) * q, m + Math.sin(t) * q * n) : x.moveTo(a + Math.cos(t) * q, m + Math.sin(t) * q * n); } x.closePath(); x.stroke(); }; for (let i = 0; i < 7; i++) { ros(b / 2, h / 2, h * (.43 - i * .03), 18 + i, 1, 1); ros(b * .13, h / 2, h * (.24 - i * .02), 11, 1, 1); ros(b * .87, h / 2, h * (.24 - i * .02), 11, 1, 1); } x.globalAlpha = .6; for (let i = 0; i < 26; i++) { x.beginPath(); for (let a = 0; a <= b; a += 1.5) { const y = h * (i + .5) / 26 + Math.sin(a * .19 + i * .5) * 1.1; a ? x.lineTo(a, y) : x.moveTo(a, y); } x.stroke(); } x.globalAlpha = 1; x.lineWidth = 1.1; x.strokeRect(3.2, 3.2, b - 6.4, h - 6.4); x.lineWidth = .3; x.strokeRect(4.9, 4.9, b - 9.8, h - 9.8); x.fillStyle = farbe; x.beginPath(); x.ellipse(b / 2, h / 2, h * .25, h * .31, 0, 0, 7); x.fill(); x.lineWidth = .5; x.stroke(); x.fillStyle = licht; herzpfad(x, b / 2, h / 2 + .5, h * .135); x.fill(); return c; }; return [mal('#c9d3b6', '#48654c'), mal('#d3d0ae', '#7a6a3c')];
    },
    gift(b, h) {
      const [c, x] = rohling(b, h, '#8d1f27'); let g = x.createLinearGradient(0, 0, b, h); g.addColorStop(0, 'rgba(255,190,160,.22)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.30)'); x.fillStyle = g; x.fillRect(0, 0, b, h); g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0cf8a'); g.addColorStop(.5, '#c9964a'); g.addColorStop(1, '#e8c27a'); x.fillStyle = g; x.fillRect(b * .3 - 2.6, 0, 5.2, h); x.fillRect(0, h * .46 - 2.6, b, 5.2); const m = b * .3, n = h * .46;
      [[-1, 1], [1, 1]].forEach(([s]) => { x.beginPath(); x.moveTo(m, n); x.bezierCurveTo(m + s * 6, n - 13, m + s * 19, n - 13, m + s * 16, n - 2); x.bezierCurveTo(m + s * 13, n + 5, m + s * 5, n + 3, m, n); x.fillStyle = '#e3b969'; x.fill(); x.lineWidth = .35; x.strokeStyle = '#7c5420'; x.stroke(); x.beginPath(); x.moveTo(m, n); x.lineTo(m + s * 8.5, n + 13); x.lineTo(m + s * 5.4, n + 11.6); x.lineTo(m + s * 3.6, n + 14.2); x.closePath(); x.fillStyle = '#cf9f52'; x.fill(); x.stroke(); }); x.beginPath(); x.ellipse(m, n, 3, 2.7, 0, 0, 7); x.fillStyle = '#f1d08c'; x.fill(); x.stroke(); const [d, y] = rohling(b, h, '#701820'); y.fillStyle = '#1b1414'; y.fillRect(0, h * .12, b, h * .2); y.fillStyle = '#e9ddc6'; y.fillRect(b * .08, h * .45, b * .55, h * .13); return [c, d];
    },
    brief(b, h) { const mal = s => { const [c, x] = rohling(b, h, '#f4ead2'), w = wuerfel(s); x.strokeStyle = '#26365a'; x.lineWidth = .42; x.lineCap = 'round'; for (let y = h * .16; y < h * .9; y += Math.max(6, h * .1)) { let a = b * .1; const e = b * (.78 + w() * .12); while (a < e) { const l = 4 + w() * 12; x.beginPath(); x.moveTo(a, y); for (let i = 0; i < l; i += 1.5) x.quadraticCurveTo(a + i + .5, y - 1.2 - w() * (w() < .2 ? 3 : 1), a + i + 1.3, y + (w() < .1 ? 1.6 : 0)); x.stroke(); a += l + 3; } } return c; }; return [mal(3), mal(14)]; }
  };
  function inhalt(art, b, h) { const f = INHALTE[art] || INHALTE.karte, q = f(b, h); return { A: q[0], B: q[1] }; }
  W0.TFMuster = { grundblatt, wolke, faser, papier, inhalt, PAPIERE, leinwand, wuerfel, herzpfad };
})(window);
/* Truth Files, Briefumschlag falten: das Papierschloss. Ein Messer schneidet den Schlitz, ein Papierstreifen geht hindurch und um den Rand, ein Siegel hält die Enden.
   Alle Orte in Millimetern im Maß des Tisches; Päckchen, Schlitz, Streifen und Siegel bewegen sich als ein Stück. */
(function (W0) {
  'use strict';
  const K = W0.TFKniff, MM = .01, PI = Math.PI, { mix, klemm, sanft, fein, teil } = K, EINS = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const AUS = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -9, 1]);

  /* ein Bogen: nach der Strecke u, auf der ersten Länge b um den Winkel w gekrümmt → [vor, seitlich, Winkel] */
  const bogen = (u, b, w) => { if (Math.abs(w) < 1e-5 || b < 1e-5) return [u * Math.cos(w), u * Math.sin(w), w]; const k = w / b; if (u <= b) return [Math.sin(k * u) / k, (1 - Math.cos(k * u)) / k, k * u]; return [Math.sin(w) / k + (u - b) * Math.cos(w), (1 - Math.cos(w)) / k + (u - b) * Math.sin(w), w]; };

  function farbflaeche(b, h, f) { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); f(x, b, h); return c; }

  function Schloss(B, M, name) {
    const S = M.schloss, P = M.plan, wo = w => P.griffe.findIndex(g => g.was === w), gS = wo('schlitz'), gD = wo('durch'), gU = wo('um'), gG = wo('siegel'), gW = gG + 1, A = M.fertig[0], rand = A / 2, xs = S.x, halb = S.lang / 2, br = S.breit / 2;
    /* Höhe des Päckchens am Schlitz */
    const Z0 = P.staende[gS], hier = [xs, 0], drin = (p, q) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > q[1]) !== (p[j][1] > q[1]) && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
    let top = 0; Z0.f.forEach((f, i) => { if (!f.weg && drin(P.flaechen[i].map(q => K.hin(f.m, q)), hier)) top = Math.max(top, f.h); }); const zo = top + .12, zu = -.1, D = zo - zu;
    const W1 = P.staende[gW], W2 = P.staende[gW + 1], i0 = W1.f.findIndex(f => !f.weg), C = W1.f[i0].h + W2.f[i0].h;

    /* ---------- Maße des Streifens: oben bis kurz vor den Rand, unten herum und wieder zurück ---------- */
    const oben = xs < rand ? rand - xs - 3 : 20, r2 = .15, b2 = r2 * PI / 2, raus = rand + .7, unten1 = raus - xs - r2 + b2, r3 = (zo + .75 - (zu - r2)) / 2, b3 = PI * r3, zurueck = rand - 20, L = oben + D + unten1 + b3 + (raus - zurueck), tief = L - oben - D, kipp = Math.atan((tief + 6) / (xs + rand));

    /* Querschnitte: gleichmäßig, dichter dort, wo der Streifen sich am Ende biegt */
    const sn = []; for (let s = 0; s < L; s += 1.5) sn.push(s); for (let s = oben - 1.1; s < oben + D + 1.1; s += .11) sn.push(s); for (let s = oben + D + unten1 - 1; s < oben + D + unten1 + b3 + 1; s += .3) sn.push(s); for (let s = L - 13; s < L; s += .6) sn.push(s); sn.push(L); sn.sort((a, b) => a - b);
    const N = sn.length, breite = s => { const u = L - s; return u > 13 ? br : Math.max(.9, mix(1.1, br, Math.pow(u / 13, .85))); };
    const uv = [], drei = []; sn.forEach((s, i) => { const w = breite(s); uv.push(br - w, s, 0, br + w, s, 0); if (i) { const a = i * 2; drei.push(a - 2, a - 1, a + 1, a - 2, a + 1, a); } });
    const hell = W0.TFMuster.PAPIERE[name] || {}, dunkel = c => { const n = parseInt((c || '#25507a').slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) < 118; }, bild = S.bild ? S.bild(S.breit, L) : W0.TFMuster.papier(dunkel(hell.probe) ? 'weiss' : 'blau', S.breit, L);
    const band = B.form(N * 2, uv, drei, [S.breit, L], { A: bild.A, B: bild.B, R: bild.R }, { glanz: .03, durchs: .25 });
    /* Ein alter Riss, S.riss mm vor der Spitze. Mit S.ab = 1 ist der Streifen dort wieder gerissen: die geklebte Spitze bleibt liegen, der Rest ist frei. S.zack: Zacken der Risskante über die Breite (mm) */
    const ra = L - (S.riss || 0), zack = S.zack || [], ZN = zack.length; let rest = null, franse = null, iE = N - 1;
    if (S.riss) {
      while (sn[iE] > ra - .9) iE--; let iA = 0; while (sn[iA] < ra + .9) iA++; const q = sn.slice(iA), pu = [], pd = [], pw = [], fu = [], fd = [], glied = (n, a, d) => { for (let i = 1; i < n; i++) { const c = a + i * 2; d.push(c - 2, c - 1, c + 1, c - 2, c + 1, c); } };
      const punkt = (s, y) => { pu.push(br + y, s, 0); pw.push([zurueck + L - s, y]); }; q.forEach(s => { const w = breite(s); punkt(s, -w); punkt(s, w); }); glied(q.length, 0, pd); for (let j = 0; j < ZN; j++) { const v = 2 * j / (ZN - 1) - 1; punkt(sn[iA], v * breite(sn[iA])); punkt(ra + zack[j], v * breite(ra)); fu.push(br + v * breite(sn[iE]), sn[iE], 0, br + v * breite(ra), ra + zack[j], 0); } glied(ZN, q.length * 2, pd); glied(ZN, 0, fd);
      rest = B.form(pw.length, pu, pd, [S.breit, L], { A: bild.A, B: bild.B, R: bild.R }, { glanz: .03, durchs: .25, da: 0 }); pw.forEach((p, i) => { rest.welt.set([p[0] * MM, p[1] * MM, (zo + .75) * MM], i * 3); rest.nor.set([0, 0, -1], i * 3); }); rest.neu = true; rest.da = 0;
      franse = B.form(ZN * 2, fu, fd, [S.breit, L], { A: bild.A, B: bild.B, R: bild.R }, { glanz: .03, durchs: .25, da: 0 }); franse.da = 0;
    }

    /* ---------- Schlitz: schmale Linse, oben und unten ---------- */
    const SN = 14, su = [], sd = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= SN; i++) { su.push(0, 0, 0, 1, 1, 0); if (i) { const a = (j * (SN + 1) + i) * 2; sd.push(a - 2, a - 1, a + 1, a - 2, a + 1, a); } }
    const spalt = B.form((SN + 1) * 4, su, sd, [1, 1], { A: farbflaeche(4, 4, (x, b, h) => { x.fillStyle = '#1a120c'; x.fillRect(0, 0, b, h); }), B: farbflaeche(4, 4, (x, b, h) => { x.fillStyle = '#1a120c'; x.fillRect(0, 0, b, h); }) }, { glanz: 0, durchs: 0 });
    function schneide(bis, weit) { const p = spalt.welt, n = spalt.nor; for (let j = 0; j < 2; j++) for (let i = 0; i <= SN; i++) { const q = i / SN, y = halb - 2 * halb * bis * q, w = weit * Math.sqrt(Math.max(0, 1 - Math.pow(2 * q - 1, 4))) / 2 + .02, a = (j * (SN + 1) + i) * 6, z = j ? zu - .03 : zo + .03; p[a] = (xs - w) * MM; p[a + 3] = (xs + w) * MM; p[a + 1] = p[a + 4] = y * MM; p[a + 2] = p[a + 5] = z * MM; n[a + 2] = n[a + 5] = 1; } spalt.neu = true; spalt.da = bis > .001 ? 1 : 0; }

    /* ---------- Siegel: Wachs mit aufgedrücktem Schlüsselloch ---------- */
    const R0 = 8.3, RN = 60, hoch = [[0, .95], [.2, .95], [.4, .95], [.58, .95], [.66, 1.02], [.72, 1.5], [.79, 1.95], [.86, 1.9], [.92, 1.55], [.97, .95], [1, .25], [1.005, 0]], kante = f => 1 + .035 * Math.sin(2 * f + .6) + .028 * Math.sin(3 * f + 1.9) + .018 * Math.sin(5 * f + .3), wulst = f => 1 + .09 * Math.sin(2 * f + 2.2) + .06 * Math.sin(3 * f + .4);
    const gp = [], gu = [], gd = []; hoch.forEach(([r, h], j) => { for (let i = 0; i < RN; i++) { const f = i / RN * 2 * PI, q = r * R0 * mix(1, kante(f), sanft((r - .5) / .4)), x = Math.cos(f) * q, y = Math.sin(f) * q; gp.push(x, y, h * (r > .68 ? wulst(f) : 1)); gu.push(x + R0 * 1.1, y + R0 * 1.1, 0); if (j) { const a = j * RN + i, b = j * RN + (i + 1) % RN; gd.push(a - RN, a, b, a - RN, b, b - RN); } } });
    const PX = 320, loch = (x, b) => { x.beginPath(); x.arc(b / 2, b * .405, b * .085, 0, 2 * PI); x.fill(); x.beginPath(); x.moveTo(b * .462, b * .44); x.lineTo(b * .538, b * .44); x.lineTo(b * .582, b * .66); x.lineTo(b * .418, b * .66); x.closePath(); x.fill(); };
    const wachs = farbflaeche(PX, PX, (x, b) => { x.fillStyle = '#8f1a1b'; x.fillRect(0, 0, b, b); for (let i = 0; i < 26; i++) { const a = (i * 137.5) % 360 / 180 * PI, r = b * .5 * Math.sqrt((i + .5) / 26), g = x.createRadialGradient(b / 2 + Math.cos(a) * r, b / 2 + Math.sin(a) * r, 0, b / 2 + Math.cos(a) * r, b / 2 + Math.sin(a) * r, b * .2); g.addColorStop(0, i % 2 ? 'rgba(176,40,36,.22)' : 'rgba(84,8,12,.20)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, b, b); } x.filter = 'blur(' + b * .008 + 'px)'; x.fillStyle = 'rgba(50,4,8,.55)'; loch(x, b); });
    const praegung = farbflaeche(PX, PX, (x, b) => { x.fillStyle = 'rgb(128,0,255)'; x.fillRect(0, 0, b, b); const R = b / 2.2; x.lineWidth = b * .012; x.strokeStyle = 'rgb(112,0,255)'; x.filter = 'blur(' + b * .006 + 'px)'; x.beginPath(); x.arc(b / 2, b / 2, R * .56, 0, 2 * PI); x.stroke(); x.fillStyle = 'rgb(70,0,255)'; x.filter = 'blur(' + b * .010 + 'px)'; loch(x, b); });
    const siegel = B.form(gp.length / 3, gu, gd, [R0 * 2.2, R0 * 2.2], { A: wachs, B: wachs, R: praegung }, { glanz: .62, durchs: 0 });
    for (let i = 0; i < gp.length; i++) siegel.welt[i] = gp[i] * MM; { const n = siegel.nor, k = gp; for (let t = 0; t < gd.length; t += 3) { const [a, b, c] = [gd[t] * 3, gd[t + 1] * 3, gd[t + 2] * 3], u = [k[b] - k[a], k[b + 1] - k[a + 1], k[b + 2] - k[a + 2]], v = [k[c] - k[a], k[c + 1] - k[a + 1], k[c + 2] - k[a + 2]], q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; [a, b, c].forEach(e => { for (let j = 0; j < 3; j++) n[e + j] += q[j]; }); } for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; if (n[i + 2] < 0) { n[i] *= -1; n[i + 1] *= -1; n[i + 2] *= -1; } } for (let i = 0; i < RN * 3; i += 3) { n[i] = n[i + 1] = 0; n[i + 2] = 1; } }
    const sitz = [rand - 10.6, .4, zo + .62];

    /* ---------- Messer: Klinge, Zwinge, Griff; die Spitze liegt im Nullpunkt, der Griff zeigt entlang +x ---------- */
    const mp = [], mn = [], mu = [], md = [], punkt = (p, n, u) => { mp.push(...p); mn.push(...n); mu.push(u, .5, 0); return mp.length / 3 - 1; };
    [[0, 0], [1, .12], [-1, -.12]].slice(1).forEach(([n, d]) => { const a = [[0, d, 0], [21, d, 4.4], [27, d, 4.4], [27, d, -1.6], [7, d, -1.6]].map(p => punkt(p, [0, n, 0], .05)); md.push(a[0], a[1], a[2], a[0], a[2], a[3], a[0], a[3], a[4]); });
    const ring = (x, r, u) => { const a = []; for (let i = 0; i <= 12; i++) { const f = i / 12 * 2 * PI; a.push(punkt([x, Math.cos(f) * r, 1.4 + Math.sin(f) * r], [0, Math.cos(f), Math.sin(f)], u)); } return a; }, rohr = (a, b) => { for (let i = 0; i < 12; i++) md.push(a[i], b[i], b[i + 1], a[i], b[i + 1], a[i + 1]); };
    [[[25, 2.2, .3], [27, 3.3, .3]], [[27, 3.3, .3], [36, 3.5, .3]], [[36, 3.1, .6], [48, 3.9, .6]], [[48, 3.9, .6], [96, 4.3, .8]], [[96, 4.3, .8], [112, 3.4, .8]], [[112, 3.4, .8], [115, 1.2, .8]], [[115, 1.2, .8], [115.2, .05, .8]]].forEach(([u, v]) => rohr(ring(...u), ring(...v)));
    const lackiert = um => farbflaeche(64, 4, (x, b, h) => { if (um) { x.translate(b, 0); x.scale(-1, 1); } x.fillStyle = '#a7adb3'; x.fillRect(0, 0, 12, h); x.fillStyle = '#8a6630'; x.fillRect(12, 0, 16, h); x.fillStyle = '#33170f'; x.fillRect(28, 0, 36, h); }), lack = lackiert(0), lackB = lackiert(1), glanz = farbflaeche(4, 4, (x, b, h) => { x.fillStyle = 'rgb(128,0,255)'; x.fillRect(0, 0, b, h); });
    const messer = B.form(mp.length / 3, mu, md, [1, 1], { A: lack, B: lackB, R: glanz }, { glanz: .5, durchs: 0 }); for (let i = 0; i < mp.length; i++) { messer.welt[i] = mp[i] * MM; messer.nor[i] = mn[i]; }
    /* Achse nach vorn rechts und 40 Grad steil; hochkant zur Schnittrichtung */
    const mw = -PI / 2 + .34, ms = .70, ax = [Math.cos(mw) * Math.cos(ms), Math.sin(mw) * Math.cos(ms), Math.sin(ms)], ay = [-Math.sin(mw), Math.cos(mw), 0], az = [-Math.cos(mw) * Math.sin(ms), -Math.sin(mw) * Math.sin(ms), Math.cos(ms)];
    const messerlage = p => new Float32Array([ax[0], ax[1], ax[2], 0, ay[0], ay[1], ay[2], 0, az[0], az[1], az[2], 0, p[0] * MM, p[1] * MM, p[2] * MM, 1]);

    /* ---------- Form des Streifens ----------
       st: Stelle des Streifens, die oben im Schlitz steckt; a1 oben umgelegt, a2 unten umgelegt, a3 um den Rand; frei: noch nicht im Schlitz, [x, z, Winkel, Biegung] */
    function lege(st, a1, a2, a3, frei) {
      const p = band.welt, n = band.nor, w1 = a1 * (PI / 2 - .012), w2 = a2 * PI / 2, l1 = mix(16, .5, a1), l2 = mix(16, b2, a2), w3 = a3 * (PI - .012), l3 = b3 + 20 * Math.pow(1 - a3, 1.5), u3 = unten1;
      for (let i = 0; i < N; i++) {
        const s = sn[i], w = breite(s); let x, z, tx, tz; /* tx, tz: Richtung zur Spitze */
        if (frei) { const u = L - s, g = frei[2] + frei[3] * u / L, m = frei[2] + frei[3] * u / L / 2; x = frei[0] + Math.cos(m) * u; z = frei[1] + Math.sin(m) * u; tx = -Math.cos(g); tz = -Math.sin(g); }
        else if (s <= st) { const q = bogen(st - s, l1, w1); x = xs + q[1]; z = zo + q[0] + (a1 > .5 ? .22 * sanft((a1 - .5) * 2) * 0 : 0); tx = -Math.sin(q[2]); tz = -Math.cos(q[2]); }
        else if (s <= st + D) { x = xs; z = zo - (s - st); tx = 0; tz = -1; }
        else {
          const u = s - st - D; let q = bogen(Math.min(u, u3), l2, w2); x = xs + q[1]; z = zu - q[0]; let g = q[2]; tx = Math.sin(g); tz = -Math.cos(g);
          if (u > u3) { const e = bogen(u - u3, l3, w3), c = tx, d = tz; x += c * e[0] - d * e[1]; z += d * e[0] + c * e[1]; const h = e[2], tx2 = c * Math.cos(h) - d * Math.sin(h), tz2 = d * Math.cos(h) + c * Math.sin(h); tx = tx2; tz = tz2; }
        }
        const a = i * 6; p[a] = p[a + 3] = x * MM; p[a + 2] = p[a + 5] = z * MM; p[a + 1] = -w * MM; p[a + 4] = w * MM; /* Seite A: links der Richtung zur Spitze */ n[a] = n[a + 3] = -tz; n[a + 1] = n[a + 4] = 0; n[a + 2] = n[a + 5] = tx;
      }
      if (S.ab && franse) {
        const a = iE * 6, x = p[a], z = p[a + 2], nx = n[a], nz = n[a + 2], f = franse.welt; for (let i = iE + 1; i < N; i++) { const c = i * 6; p[c] = p[c + 3] = x; p[c + 1] = p[c + 4] = 0; p[c + 2] = p[c + 5] = z; }
        for (let j = 0; j < ZN; j++) { const v = 2 * j / (ZN - 1) - 1, u = (ra + zack[j] - sn[iE]) * MM, c = j * 6; f[c] = x; f[c + 1] = v * breite(sn[iE]) * MM; f[c + 2] = z; f[c + 3] = x + nz * u; f[c + 4] = v * breite(ra) * MM; f[c + 5] = z - nx * u; for (let i = 0; i < 2; i++) franse.nor.set([nx, 0, nz], c + i * 3); } franse.neu = true;
      }
      band.neu = true; band.da = 1;
    }
    const kippe = w => { const c = Math.cos(w), s = Math.sin(w), x0 = -rand; return new Float32Array([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, x0 * (1 - c) * MM, 0, -s * x0 * MM, 1]); };
    function gewendet(t) { const g = P.griffe[gW], gx = g.x || 0, w = PI * sanft(t), c = Math.cos(w), s = Math.sin(w), h = s * ((g.weit || 90) + 3), m = sanft(teil(t, .9, 1)); return new Float32Array([c, 0, -(1 - m) * s, 0, 0, 1, 0, 0, s, 0, (1 - m) * c - m, 0, gx * (1 - c) * MM, 0, ((1 - m) * (gx * s + h + (1 - c) * 1.2) + m * C) * MM, 1]); }
    const mal = (a, b) => { const c = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) c[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return c; };

    /* Zustand beim Griff k, Zeit t; gibt die Lage des Päckchens zurück */
    function stell(k, t) {
      const ab = g => k > g ? 1 : k === g ? t : 0, s = ab(gS), d = ab(gD), u = ab(gU), g = ab(gG), w = k > gW ? 1 : k === gW ? t : 0; let lage = EINS;
      /* Messer und Schlitz */
      const schnitt = sanft(teil(s, .30, .74)); schneide(schnitt, .34 + .75 * sanft(teil(d, .5, .6)));
      messer.da = k === gS && t > 0 && t < 1 ? 1 : 0; if (messer.da) { const an = 1 - fein(teil(t, 0, .28)), fort = fein(teil(t, .76, 1)), q = an + fort; messer.lage = messerlage([xs + 130 * q, halb - 2 * halb * schnitt - 70 * q, zo + .1 + 46 * Math.pow(q, .8) - .9 * sanft(teil(t, .24, .3)) * (1 - sanft(teil(t, .74, .8)))]); }
      /* Streifen: hereinfliegen, hindurch, umlegen */
      if (d <= 0) { band.da = 0; if (k < gD) { band.lage = AUS; } } else {
        const an = fein(teil(d, 0, .44)), rein = sanft(teil(d, .46, .90)); if (an < 1) { const q = 1 - an; lege(0, 0, 0, 0, [xs + 150 * q * q + 26 * q, zo + 1.5 + 40 * q * (1 - q) * 2 + 14 * q, mix(PI / 2, .20, sanft(q * 1.25)), -.5 * Math.sin(PI * Math.min(1, an * 1.1)) + .10 * q]); }
        else lege(mix(L + 1.5, oben, rein), sanft(teil(u, .24, .56)), sanft(teil(u, 0, .36)), fein(teil(u, .50, 1)));
        const neigung = kipp * sanft(teil(d, .44, .74)) * (1 - sanft(teil(u, .22, .52))); if (neigung > 1e-4) lage = kippe(neigung);
      }
      /* Siegel */
      siegel.da = g > 0 && !S.ohne ? 1 : 0; /* ohne Siegel: das Ende ist geklebt */ const fall = g < 1 ? 1 - Math.pow(teil(g, 0, .62), 2.2) : 0, druck = g < 1 ? 1 + .07 * Math.sin(PI * teil(g, .62, .92)) : 1, wd = .35 * fall - .16, cw = Math.cos(wd), sw = Math.sin(wd); const sl = new Float32Array([cw * druck, sw * druck, 0, 0, -sw * druck, cw * druck, 0, 0, 0, 0, 2 - druck * 1, 0, (sitz[0] + 34 * fall) * MM, (sitz[1] - 26 * fall) * MM, (sitz[2] + 58 * fall) * MM, 1]);
      const ganz = k >= gW ? gewendet(w) : lage; spalt.lage = ganz; if (band.da) band.lage = ganz; if (rest) { rest.da = S.ab ? 1 : 0; rest.lage = ganz; franse.da = S.ab && band.da ? 1 : 0; franse.lage = band.lage; } siegel.lage = k >= gW ? mal(ganz, sl) : sl;
      return lage;
    }
    /* Ort des freien Endes beim Umlegen, mm */
    const ende = t => { stell(gU, t); const a = iE * 6, x = band.welt[a] / MM, z = band.welt[a + 2] / MM, l = band.lage; return [l[0] * x + l[8] * z + l[12] / MM, 0, l[2] * x + l[10] * z + l[14] / MM]; }, alle = [spalt, band, siegel, messer].concat(rest ? [rest, franse] : []);
    return { stell, L, kipp, ende, um: gU, hoch: zo + .75, riss: zurueck + (S.riss || 0), grenzen: [[rand + 20, -br, 0], [xs, 0, zo + oben + 6], [-rand + A * Math.cos(kipp), M.fertig[1] / 2, A * Math.sin(kipp)], [-rand + A * Math.cos(kipp), -M.fertig[1] / 2, A * Math.sin(kipp)]], teile: alle, weg: () => alle.forEach(B.weg) };
  }
  W0.TFSchloss = Schloss;
})(window);
/* Truth Files, Brief falten: der Fensterumschlag. Er gleitet von unten über den gefalteten Brief, dann wird zur Probe links und rechts angeklopft.
   M.huelle = { b, h, loch: [von links, von unten, Breite, Höhe], rund, klappe, kopf }; alle Maße in Millimetern. */
(function (W0) {
  'use strict';
  const K = W0.TFKniff, MM = .01, PI = Math.PI, { sanft, teil } = K;
  const lage = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x * MM, y * MM, z * MM, 1]);

  function Huelle(B, M) {
    const P = M.plan, H = M.huelle, b = H.b, h = H.h, kl = H.klappe || 36, gH = P.griffe.findIndex(g => g.was === 'huelle'), x0 = -b / 2, y0 = M.unterkante - Math.min(2.4, (h - M.fertig[1]) / 2), hub = .5, zb = .12;
    /* so hoch liegt der gefaltete Brief */
    const N = K.netzen(P, 24), ort = new Float32Array(N.n * 3), nor = new Float32Array(N.n * 3); K.ort(P, gH, 0, N, ort, nor); let zm = 0; for (let i = 0; i < N.n; i++) zm = Math.max(zm, ort[i * 3 + 2]); zm += hub + .35;
    const wx = Math.max(2.2, (b - M.fertig[0]) / 2), wy = Math.max(2, (h - M.fertig[1]) / 2), rx = Math.min(wx, 2.4), ry = Math.min(wy, 2.4), [fx, fy, fb, fh] = H.loch, r = H.rund || 4;
    /* Vorderseite: an den drei geschlossenen Rändern rund, sonst eben */
    const rundung = u => Math.sqrt(Math.max(0, 1 - Math.pow(1 - Math.min(1, u), 2))), hoehe = (x, y) => zb + (zm - zb) * rundung(Math.min(x, b - x) / rx) * rundung(y / ry);

    const pk = 4.2, blatt = (w, e, f) => { const c = document.createElement('canvas'); c.width = Math.round(w * pk); c.height = Math.round(e * pk); const x = c.getContext('2d'); x.scale(pk, pk); f(x, w, e); return c; };
    let s = 7; const w01 = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const grund = (x, w, e) => { x.fillStyle = '#d9d1c1'; x.fillRect(0, 0, w, e); for (let i = 0; i < w * e / 22; i++) { x.globalAlpha = .10 + w01() * .16; x.strokeStyle = w01() > .5 ? '#8d8371' : '#f2ecdf'; x.lineWidth = .12 + w01() * .14; const a = w01() * 7, l = .6 + w01() * 2.2, p = w01() * w, q = w01() * e; x.beginPath(); x.moveTo(p, q); x.quadraticCurveTo(p + Math.cos(a) * l * .5 + .3, q + Math.sin(a) * l * .5, p + Math.cos(a) * l, q + Math.sin(a) * l); x.stroke(); } x.globalAlpha = 1; };
    /* innen das übliche Muster gegen neugierige Blicke */
    const muster = (x, w, e) => { grund(x, w, e); x.strokeStyle = '#5f7896'; x.lineWidth = .32; x.globalAlpha = .62; x.beginPath(); for (let q = -e; q < w; q += 1.9) { x.moveTo(q, 0); x.lineTo(q + e, e); x.moveTo(q + e, 0); x.lineTo(q, e); } x.stroke(); x.globalAlpha = 1; };
    const aussen = blatt(b, h, (x, w, e) => {
      grund(x, w, e); /* Briefmarke mit Schlüsselloch, oben rechts */
      const mb = 21, mh = 25, mx = w - 8 - mb, my = 7; x.save(); x.fillStyle = '#f4efe2'; x.fillRect(mx, my, mb, mh); x.fillStyle = '#d9d1c1'; for (let i = 0; i <= 12; i++) { const q = i / 12; [[mx + q * mb, my], [mx + q * mb, my + mh]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], .55, 0, 7); x.fill(); }); } for (let i = 0; i <= 14; i++) { const q = i / 14; [[mx, my + q * mh], [mx + mb, my + q * mh]].forEach(p => { x.beginPath(); x.arc(p[0], p[1], .55, 0, 7); x.fill(); }); }
      x.fillStyle = '#9c2a26'; x.fillRect(mx + 2, my + 2, mb - 4, mh - 4); x.strokeStyle = 'rgba(244,239,226,.75)'; x.lineWidth = .35; x.strokeRect(mx + 3, my + 3, mb - 6, mh - 6); const cx = mx + mb / 2, cy = my + mh * .42; x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(cx, cy, 3, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - 1.2, cy + 1.6); x.lineTo(cx + 1.2, cy + 1.6); x.lineTo(cx + 2.9, cy + 9.4); x.lineTo(cx - 2.9, cy + 9.4); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(28,30,40,.62)'; x.lineWidth = .5; x.beginPath(); x.arc(mx - 1, my + 11, 9.5, 0, 7); x.stroke(); x.lineWidth = .32; x.beginPath(); x.arc(mx - 1, my + 11, 6.4, 0, 7); x.stroke(); x.lineWidth = .55; for (let i = 0; i < 4; i++) { x.beginPath(); for (let q = 0; q <= 30; q += 1.5) { const u = mx - 1 - 9.5 - 30 + q, v = my + 6 + i * 3.4 + Math.sin(q * .42) * 1; q ? x.lineTo(u, v) : x.moveTo(u, v); } x.stroke(); } x.restore();
      if (H.kopf) { x.fillStyle = '#25364e'; x.font = '700 5px "UM Besley", serif'; x.textBaseline = 'alphabetic'; x.fillText(H.kopf, 9, 13); }
      /* die geschnittene Kante des Fensters */
      x.strokeStyle = 'rgba(250,246,236,.9)'; x.lineWidth = .7; x.beginPath(); x.roundRect(fx - .2, e - fy - fh - .2, fb + .4, fh + .4, r); x.stroke();
    });
    const innenseite = blatt(b, h, muster), rueck = blatt(b, h + kl, (x, w, e) => {
      grund(x, w, e); x.save(); x.beginPath(); x.rect(0, kl, w, h); x.clip(); x.translate(0, kl); muster(x, w, h); x.restore(); x.strokeStyle = 'rgba(70,55,35,.45)'; x.lineWidth = .5; x.beginPath(); x.moveTo(0, kl); x.lineTo(w, kl); x.stroke();
      const g = x.createLinearGradient(0, 4, 0, 15); g.addColorStop(0, 'rgba(176,138,70,.55)'); g.addColorStop(.5, 'rgba(214,182,116,.5)'); g.addColorStop(1, 'rgba(176,138,70,.55)'); x.fillStyle = g; x.fillRect(0, 4, w, 11); /* Gummierung */
    });

    /* Netz der Vorderseite mit Loch; runde Ecken als Fächer */
    const X = [], Y = [], stufen = [0, .05, .16, .34, .6, 1], rein = (L, v) => { if (!L.some(q => Math.abs(q - v) < .05)) L.push(v); }; stufen.forEach(u => { rein(X, u * rx); rein(X, b - u * rx); rein(Y, u * ry); }); [fx, fx + r, fx + fb - r, fx + fb].forEach(v => rein(X, v)); [fy, fy + r, fy + fh - r, fy + fh, h].forEach(v => rein(Y, v)); const auf = (p, q) => p - q; X.sort(auf); Y.sort(auf);
    const ecken = [], uv = [], drei = [], nummer = new Map(), punkt = (x, y) => { const k = x.toFixed(2) + ',' + y.toFixed(2); let i = nummer.get(k); if (i === undefined) { i = ecken.length; nummer.set(k, i); const e = .06, sx = Math.min(b - e, Math.max(e, x)), sy = Math.max(e, y), n = [-(hoehe(sx + e, sy) - hoehe(sx - e, sy)) / 2 / e, -(hoehe(sx, sy + e) - hoehe(sx, sy - e)) / 2 / e, 1], l = Math.hypot(...n); ecken.push([x, y, hoehe(x, y), n[0] / l, n[1] / l, n[2] / l]); uv.push(x, y, 0); } return i; };
    const drin = (x, y) => x > fx && x < fx + fb && y > fy && y < fy + fh;
    for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Y.length; j++) {
      const a = X[i], c = X[i + 1], d = Y[j], e = Y[j + 1], mx = (a + c) / 2, my = (d + e) / 2; if (!drin(mx, my)) { const p = [punkt(a, d), punkt(c, d), punkt(c, e), punkt(a, e)]; drei.push(p[0], p[1], p[2], p[0], p[2], p[3]); continue; }
      const li = Math.abs(a - fx) < .1 && c - a <= r + .1, re = Math.abs(c - fx - fb) < .1 && c - a <= r + .1, un = Math.abs(d - fy) < .1 && e - d <= r + .1, ob = Math.abs(e - fy - fh) < .1 && e - d <= r + .1; if (!(li || re) || !(un || ob)) continue;
      const ex = li ? a : c, ey = un ? d : e, ux = li ? 1 : -1, uy = un ? 1 : -1, E = punkt(ex, ey); let vor = -1; for (let q = 0; q <= 6; q++) { const w = q / 6 * PI / 2, n = punkt(ex + ux * (r - r * Math.cos(w)), ey + uy * (r - r * Math.sin(w))); if (vor >= 0) { if (ux * uy > 0) drei.push(E, n, vor); else drei.push(E, vor, n); } vor = n; }
    }
    const vorn = B.form(ecken.length, uv, drei, [b, h], { A: aussen, B: innenseite }, { glanz: .04, durchs: .1 }); ecken.forEach((q, i) => { vorn.welt.set([(x0 + q[0]) * MM, (y0 + q[1]) * MM, q[2] * MM], i * 3); vorn.nor.set([q[3], q[4], q[5]], i * 3); });
    const rp = [[0, 0], [b, 0], [b, h], [b - 3, h], [b - 15, h + kl - 3], [b - 19, h + kl], [19, h + kl], [15, h + kl - 3], [3, h], [0, h]], ru = [], rd = []; rp.forEach(q => ru.push(q[0], q[1], 0)); for (let i = 1; i + 1 < rp.length; i++) rd.push(0, i, i + 1);
    /* die Rückseite samt offener Klappe ist nicht ganz konvex: lieber Rechteck und Trapez getrennt */
    rd.length = 0; rd.push(0, 1, 2, 0, 2, 9, 8, 3, 4, 8, 4, 7, 7, 4, 5, 7, 5, 6);
    const hinten = B.form(rp.length, ru, rd, [b, h + kl], { A: rueck, B: rueck }, { glanz: .04, durchs: .05 }); rp.forEach((q, i) => { hinten.welt.set([(x0 + q[0]) * MM, (y0 + q[1]) * MM, zb * MM], i * 3); hinten.nor.set([0, 0, 1], i * 3); });
    vorn.neu = hinten.neu = true;

    function stell(k, t) {
      const a = k > gH ? 1 : k === gH ? t : 0; vorn.da = hinten.da = a > 0 ? 1 : 0; if (!a) return lage(0, 0, 0);
      const u = teil(a, 0, .56), weg = (h + kl + 70) * Math.pow(1 - u, 2.3), p = teil(a, .64, .97), klopf = p > 0 && p < 1 ? -Math.sin(2 * PI * p) * (wx - 1.2) : 0; vorn.lage = hinten.lage = lage(0, -weg, 0); return lage(klopf, 0, hub * sanft(teil(a, 0, .08)));
    }
    return { stell, grenzen: [[x0, y0, 0], [-x0, y0, 0], [-x0, y0 + h, zm], [x0, y0 + h, zm], [x0 + 17, y0 + h + kl, 0], [-x0 - 17, y0 + h + kl, 0]], teile: [vorn, hinten], weg: () => [vorn, hinten].forEach(B.weg) };
  }
  W0.TFHuelle = Huelle;
})(window);
/* Truth Files, Briefumschlag falten: die Vorführung. Legt ein Papier auf die Bühne, spielt Griffe vor und zurück,
   führt die Kamera und sagt, wo Faltlinien, Maße und der Finger hingehören. Alle Orte in Millimetern, Bildpunkte in CSS-Pixeln. */
(function (W0) {
  'use strict';
  const K = W0.TFKniff, DAUER = { lege: 1.25, falz: 1.35, bogen: 2.7, steck: 2.1, raute: 1.7, dreh: 1, wende: 1.5, weg: 1.15, auf: 1.1, halt: .01 };
  const weich = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), RICHT = (() => { const r = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) if (i || j || k) r.push([i, j, k]); return r; })();

  /* o: { schatten, halten, bilder: { T: Tisch, G: Papierkorn } } */
  function Vor(leinwand, o) {
    o = o || {}; const B = W0.TFBuehne(leinwand, { schatten: o.schatten || 1536, halten: o.halten }); if (!B) return null; const z = B.z; z.tisch = [0, 0, 8.4, 8.4];
    let M = null, P = null, D = null, Ha = null, SL = null, k = -1, t = 0, mass = null, lauf = 0, raf = 0, zuletzt = 0, ruht = false, schmutz = true, frei = null, lang = 0, kurz = 0, stufe = 0, zaeh = 0, auf = 0, mittel = .016, folgt = false, klar = false, strich = 0, uhr = 0, leer = false; const spuren = new Map(), takte = new Set(), V = { B, z, leinwand, beiBild: null, beiGriff: null, tempo: 1 };

    /* ---------- Takt ---------- */
    function takt(dauer, f, still) { return new Promise(r => { const q = { p: 0, dauer: Math.max(.001, dauer), f, r, still }; takte.add(q); q.ab = ja => { if (takte.delete(q)) r(!!ja); }; anstoss(); V.letzterTakt = q; }); }
    function anstoss() { if (!raf && !ruht) raf = requestAnimationFrame(bild); }
    function bild(jetzt) {
      /* ein einzelner Ruck wird geschluckt, aber auf dauernd langsamen Geräten läuft die Bewegung nach der Uhr und nicht in Zeitlupe */
      raf = 0; const roh = (jetzt - zuletzt) / 1000, echt = folgt && roh > 0 && roh < 4, wt = roh > 0 && (echt || roh < 1) ? roh : .016, dt = Math.min(Math.max(.05, Math.min(.5, mittel * 1.4)), wt); if (echt) mittel += (roh - mittel) * .3; folgt = false; zuletzt = jetzt; if (ruht) return; let los = schmutz; schmutz = false;
      const fertig = []; takte.forEach(q => { if (!q.still) los = true; q.p = Math.min(1, q.p + (q.still ? wt : dt) / q.dauer); q.f(q.p); if (q.p >= 1) fertig.push(q); }); if (los) { if (klar && (takte.size || jetzt - strich < 300)) korn(false); strich = jetzt; if (echt) guete(roh); leer = false; B.zeichne(); if (V.beiBild) V.beiBild(); } else if (jetzt - strich > 260) scharf(); fertig.forEach(q => q.ab(true)); if (takte.size) { folgt = true; anstoss(); } else if (los && stufe && !klar) { clearTimeout(uhr); uhr = setTimeout(scharf, 260); }
    }
    /* zu langsam? dann etwas gröber zeichnen, sehr langsam gleich viel gröber; steht dann alles still, kommt ein scharfes Bild */
    function korn(ja) { klar = ja; B.grob(ja ? 1 : [1, .8, .66, .5, .36][stufe]); B.groesse(); }
    function scharf() { if (!stufe || klar || ruht || Array.from(takte).some(q => !q.still)) return; korn(true); V.zeichne(); }
    function guete(d) {
      if (!takte.size) return; if (d > .2) { if (++zaeh < 2 || stufe > 3) return; zaeh = 0; stufe = Math.min(4, stufe + 2); return korn(false); } zaeh = 0; lang += d; if (++kurz < 24) return; const m = lang / kurz; lang = kurz = 0;
      if (stufe < 4 && m > (stufe > 2 ? .07 : .034)) { stufe++; korn(false); } else if (stufe && auf < 3 && m < .019) { auf++; stufe--; korn(false); } /* war es nur ein Ruck am Anfang, geht es wieder hinauf, höchstens dreimal */
    }
    V.warte = s => takt(s / V.tempo, () => { }, true); V.zeichne = () => { leer = false; B.zeichne(); if (V.beiBild) V.beiBild(); }; V.ruhe = ja => { ruht = ja; if (!ja) { zuletzt = 0; schmutz = true; if (takte.size) anstoss(); } };
    /* für eigene Szenen: f läuft dauer Sekunden von 0 bis 1; einmal neu zeichnen */
    V.takt = (dauer, f) => takt(dauer / V.tempo, f); V.neu = () => { schmutz = true; anstoss(); };
    V.halt = () => { lauf++; Array.from(takte).forEach(q => q.ab(false)); };

    /* ---------- Papier auf den Tisch ---------- */
    /* modell aus modelle.js; bild { A innen, B außen }; inhalt { A, B } */
    V.lade = (modell, bild, inhalt, farbe, zelle) => {
      if (P) B.weg(P); if (D) B.weg(D); if (SL) SL.weg(); SL = null; M = modell; const u = M.plan.umriss; mass = [Math.max(...u.map(q => q[0])), Math.max(...u.map(q => q[1]))]; P = B.papier(M.plan, mass, { A: bild.A, B: bild.B }, zelle || 5); Ha = W0.TFHaut.Haut(M.plan, P.netz, mass); k = -1; spuren.clear(); D = null;
      const I = M.plan.staende[M.plan.staende.length - 1].i; if (I && inhalt) { const w = I.w, b = Math.hypot(w[1][0] - w[0][0], w[1][1] - w[0][1]), h = Math.hypot(w[3][0] - w[0][0], w[3][1] - w[0][1]); D = B.gegenstand(b, h, I.dick, { A: inhalt.A, B: inhalt.B }); D.da = 0; }
      if (M.schloss && W0.TFSchloss) SL = W0.TFSchloss(B, M, farbe); if (M.huelle && W0.TFHuelle) SL = W0.TFHuelle(B, M); V.modell = M; V.papier = P; V.ding = D; V.schloss = SL; stelle(0, 0);
    };
    V.leere = () => { V.halt(); if (P) B.weg(P); if (D) B.weg(D); if (SL) SL.weg(); M = P = D = SL = Ha = null; k = -1; spuren.clear(); V.modell = V.papier = V.ding = V.schloss = null; V.neu(); };
    V.male = (seite, quelle) => { if (P) B.male(P, seite, quelle); };
    function stelle(nk, nt) {
      const G = M.plan.griffe.length; nk = Math.max(0, Math.min(G, nk)); const ruhe = nk === k && nk < G && M.plan.griffe[nk].art === 'halt'; if (nk !== k) {
        B.male(P, 'R', Ha.relief(nk)); if (nk === k + 1 && k >= 0) { const c = B.weiter(P); B.male(P, 'K1', Ha.kontakt(nk + 1, c && c.getContext ? c : null)); } else { B.male(P, 'K0', Ha.kontakt(nk)); B.male(P, 'K1', Ha.kontakt(nk + 1)); }
        if (D) { B.male(D, 'K0', Ha.aufInhalt(nk)); B.male(D, 'K1', Ha.aufInhalt(nk + 1)); } k = nk; if (V.beiGriff) V.beiGriff(k);
      }
      t = nt; if (!ruhe) P.stell(k, t); if (M.leim) { const a = k > M.leim ? 1 : k === M.leim ? t : 0, n = Math.round(a * 14); if (n !== V.leimt || ruhe !== V.ruhte) { if (n || V.leimt) B.male(P, 'R', Ha.leim(k, M.leimfelder, n / 14)); V.leimt = n; } V.ruhte = ruhe; } if (SL) P.lage = SL.stell(k, t); if (D) { const I = K.ortInhalt(M.plan, k, t); D.da = I && I.da > .02 ? 1 : 0; D.ende = P.ende; if (I) { D.lage = B.lageAus(I.ecken, I.n, I.dick); } }
      if (V.beiStell) V.beiStell(k, t);
    }
    V.stelle = (nk, nt) => { stelle(nk, nt); schmutz = true; anstoss(); if (!takte.size) { cancelAnimationFrame(raf); raf = 0; V.zeichne(); } else if (leer) V.zeichne(); }; V.ort = () => [k, t];
    /* Griffe von..bis (ohne bis) vorspielen; rueck: von hinten nach vorn */
    V.spiele = async (von, bis, x) => {
      x = x || {}; const ich = ++lauf, reihe = []; for (let i = von; i < bis; i++) reihe.push(i); if (x.rueck) reihe.reverse();
      for (const g of reihe) { const art = M.plan.griffe[g].art, d = (M.plan.griffe[g].dauer || DAUER[art] || 1.2) * (x.tempo || 1) / V.tempo * (x.rueck ? .62 : 1), start = x.ab && g === reihe[0] ? x.ab : 0; if (x.vor) x.vor(g); const ok = await takt(d * (1 - start), p => { const e = start + (1 - start) * p; stelle(g, x.rueck ? 1 - e : e); }); if (!ok || ich !== lauf) return false; if (x.nach) x.nach(g); if (x.pause) { if (!await V.warte(x.pause) || ich !== lauf) return false; } }
      if (!x.rueck && reihe.length) stelle(bis, 0); return true;
    };

    /* ---------- Kamera ---------- */
    V.frei = f => { frei = f; z.schub = [(f[0] + f[2]) / (leinwand.clientWidth || 1) - 1, 1 - (f[1] + f[3]) / (leinwand.clientHeight || 1)]; };
    const stand = () => ({ x: z.x, y: z.y, weit: z.weit, neig: z.neig, dreh: z.dreh }), setze = q => { z.x = q.x; z.y = q.y; z.weit = q.weit; z.neig = q.neig; z.dreh = q.dreh; z.radius = q.radius || z.radius; };
    /* die äußersten Punkte des Papiers während der Griffe von..bis-1 */
    function aeusserste(von, bis) {
      const n = P.netz.alle, a = new Float32Array(n * 3), nor = new Float32Array(n * 3), best = RICHT.map(() => -1e9), wer = RICHT.map(() => null), nimm = (x, y, h) => { for (let i = 0; i < RICHT.length; i++) { const r = RICHT[i], s = x * r[0] + y * r[1] + h * r[2]; if (s > best[i]) { best[i] = s; wer[i] = [x, y, h]; } } };
      const einer = (g, s) => { K.ort(M.plan, g, s, P.netz, a, nor); const A = M.plan.staende[g], E = M.plan.staende[g + 1] || A; for (let i = 0; i < P.netz.n; i += 2) { const f = P.netz.f[i]; if (A.f[f].weg || E.f[f].weg) continue; nimm(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); } };
      if (bis <= von) einer(von, 0); for (let g = von; g < bis; g++) (M.plan.griffe[g].art === 'weg' ? [0] : M.plan.griffe[g].art === 'halt' ? [0] : [0, .25, .5, .75, 1]).forEach(s => einer(g, s)); const R = wer.filter(Boolean); if (SL && (M.plan.griffe.slice(von, bis).some(g => g.was === 'durch' || g.was === 'huelle') || (M.huelle && von >= M.plan.griffe.length))) SL.grenzen.forEach(q => R.push(q)); return R;
    }
    /* Kamera so stellen, dass alles in das freie Feld passt */
    V.ziel = (von, bis, x) => {
      x = x || {}; const punkte = x.punkte ? x.punkte.slice() : aeusserste(von, bis), alt = stand(), f0 = frei || [0, 0, leinwand.clientWidth, leinwand.clientHeight], pl = x.platz || [0, 0, 0, 0], f = [f0[0] + pl[0], f0[1] + pl[1], f0[2] - pl[2], f0[3] - pl[3]], r = x.rand == null ? .06 : x.rand, fw = (f[2] - f[0]) * (1 - 2 * r), fh = (f[3] - f[1]) * (1 - 2 * r), cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2; if (x.dazu) x.dazu.forEach(q => punkte.push(q));
      z.neig = x.neig == null ? .5 : x.neig; z.dreh = x.dreh || 0; z.x = z.y = 0; z.weit = 7;
      for (let i = 0; i < 9; i++) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; punkte.forEach(p => { const q = B.zeige(p); a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }); const s = Math.max((c - a) / fw, (d - b) / fh), m = B.boden((a + c) / 2, (b + d) / 2), q = B.boden(cx, cy); z.x += (m[0] - q[0]) * .01; z.y += (m[1] - q[1]) * .01; z.weit = Math.max(x.nah || 2.6, Math.min(26, z.weit * (.12 + .88 * s))); }
      const e = stand(); e.radius = Math.max(1.5, Math.min(5, Math.max(...punkte.map(p => Math.hypot(p[0] * .01 - e.x * .6, p[1] * .01 - e.y * .6, p[2] * .01))) + .25)); setze(alt); return e;
    };
    V.kamera = (ziel, dauer) => { if (!ziel) return Promise.resolve(true); if (V.fahrt) V.fahrt.ab(!dauer); if (!dauer) { setze(ziel); z.radius = ziel.radius || z.radius; schmutz = true; anstoss(); if (!takte.size) { cancelAnimationFrame(raf); raf = 0; V.zeichne(); } else if (leer) V.zeichne(); return Promise.resolve(true); } const a = stand(), r0 = z.radius; z.radius = Math.max(r0, ziel.radius || r0); const w = takt(dauer / V.tempo, p => { const e = weich(p), m = (u, v) => u + (v - u) * e; setze({ x: m(a.x, ziel.x), y: m(a.y, ziel.y), weit: Math.exp(m(Math.log(a.weit), Math.log(ziel.weit))), neig: m(a.neig, ziel.neig), dreh: m(a.dreh, ziel.dreh) }); if (p >= 1) z.radius = ziel.radius || r0; }); V.fahrt = V.letzterTakt; return w; };
    V.groesse = () => { if (B.groesse()) leer = true; };   /* leer: die Fläche ist nach dem Ändern der Größe schwarz und muss im selben Bild neu gezeichnet werden */
    /* wartet, bis alles bisher Gezeichnete wirklich dasteht; vorher zeigt die Fläche nur Schwarz. Spätestens nach zwölf Sekunden geht es trotzdem weiter */
    V.steht = () => new Promise(r => { const gl = B.gl, s = gl.isContextLost() ? null : gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), ab = performance.now(); if (!s) return r(); gl.flush(); const schau = () => { if (gl.isContextLost() || gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED || performance.now() - ab > 12000) { gl.deleteSync(s); r(); } else setTimeout(schau, 24); }; setTimeout(schau, 0); });

    /* ---------- Finger, Linien, Maße ---------- */
    /* der Punkt, der beim Griff g den weitesten Weg macht, und dieser Weg (mm); beim Bogen ist das die obere Klappe, mit unten die untere */
    V.spur = (g, unten) => {
      const kenn = g * 2 + (unten ? 1 : 0); if (spuren.has(kenn)) return spuren.get(kenn); const G = M.plan.griffe[g]; if (!G || /halt|dreh|lege/.test(G.art) || (unten && G.art !== 'bogen')) { spuren.set(kenn, null); return null; }
      const n = P.netz.alle, m = P.netz.n, F = P.netz.f, a = new Float32Array(n * 3), b = new Float32Array(n * 3), nor = new Float32Array(n * 3), A = M.plan.staende[g], E = M.plan.staende[g + 1]; K.ort(M.plan, g, 0, P.netz, a, nor); K.ort(M.plan, g, 1, P.netz, b, nor);
      const weite = i => Math.hypot(a[i * 3] - b[i * 3], a[i * 3 + 1] - b[i * 3 + 1], a[i * 3 + 2] - b[i * 3 + 2]), rein = i => !A.f[F[i]].weg && (G.art === 'weg' ? E.f[F[i]].weg : G.art !== 'bogen' || E.f[F[i]].zug === (unten ? 1 : 2)); let wer = -1;
      if (G.art === 'wende') { let best = -1e9, ys = 0, zahl = 0; for (let i = 0; i < m; i++) if (rein(i)) { ys += a[i * 3 + 1]; zahl++; } ys /= zahl || 1; for (let i = 0; i < m; i++) if (rein(i)) { const s = G.quer ? -a[i * 3 + 1] - .5 * Math.abs(a[i * 3]) : a[i * 3] - .5 * Math.abs(a[i * 3 + 1] - ys); if (s > best) { best = s; wer = i; } } }
      else { let weit = 4, sx = 0, sy = 0, sn = 0, nah = 1e9; for (let i = 0; i < m; i++) if (rein(i)) weit = Math.max(weit, weite(i)); const fern = []; let xa = 1e9, xe = -1e9; for (let i = 0; i < m; i++) if (rein(i) && weite(i) > weit - 1.5) { fern.push(i); sx += a[i * 3]; sy += a[i * 3 + 1]; sn++; xa = Math.min(xa, a[i * 3]); xe = Math.max(xe, a[i * 3]); } /* zwei Laschen übereinander: ihre Pfeile laufen nebeneinander */ if (G.art === 'bogen' && sn) sx = (xa + (xe - xa) * (unten ? .32 : .68)) * sn; fern.forEach(i => { const q = Math.hypot(a[i * 3] - sx / sn, a[i * 3 + 1] - sy / sn); if (q < nah) { nah = q; wer = i; } }); }
      if (wer < 0) { spuren.set(kenn, null); return null; } const weg = []; for (let s = 0; s <= 16; s++) { K.ort(M.plan, g, s / 16, P.netz, b, nor); weg.push([b[wer * 3], b[wer * 3 + 1], b[wer * 3 + 2]]); } const r = { wer, weg, g }; spuren.set(kenn, r); return r;
    };
    V.finger = g => { const s = V.spur(g == null ? k : g); if (!s) return null; const i = s.wer * 3; return [P.ort[i], P.ort[i + 1], P.ort[i + 2]]; };
    /* Faltlinien der Griffe von..bis-1, gesehen im Stand vor dem ersten */
    V.linien = (von, bis) => { const S = M.plan.staende[von], L = []; P.netz.kanten.forEach(e => { if (e.ab <= von || e.ab > bis) return; const f = S.f[e.i]; if (f.weg) return; const a = K.hin(f.m, e.a), b = K.hin(f.m, e.b), h = Math.max(f.h, S.f[e.j].h); L.push({ a: [a[0], a[1], h], b: [b[0], b[1], h], oben: f.v, g: e.ab - 1 }); }); return zusammen(L); };
    V.zeige = p => B.zeige(p); V.boden = B.boden;
    /* Umriss des sichtbaren Papiers im Stand s: kleinstes Rechteck [x0, y0, x1, y1] */
    V.kasten = s => { const S = M.plan.staende[s], r = [1e9, 1e9, -1e9, -1e9]; S.f.forEach((f, i) => { if (f.weg) return; M.plan.flaechen[i].forEach(q => { const p = K.hin(f.m, q); r[0] = Math.min(r[0], p[0]); r[1] = Math.min(r[1], p[1]); r[2] = Math.max(r[2], p[0]); r[3] = Math.max(r[3], p[1]); }); }); return r; };
    return V;
  }
  /* aneinanderstoßende Stücke auf einer Geraden zu einer Linie verbinden */
  function zusammen(L) {
    const G = []; L.forEach(s => { let u = s.b[0] - s.a[0], v = s.b[1] - s.a[1]; const l = Math.hypot(u, v); u /= l; v /= l; if (u < -1e-6 || (Math.abs(u) < 1e-6 && v < 0)) { u = -u; v = -v; } const d = s.a[0] * -v + s.a[1] * u, p = s.a[0] * u + s.a[1] * v, q = s.b[0] * u + s.b[1] * v; let g = G.find(x => Math.abs(x.u - u) < .002 && Math.abs(x.v - v) < .002 && Math.abs(x.d - d) < .4 && x.g === s.g); if (!g) { g = { u, v, d, g: s.g, oben: s.oben, h: 0, st: [] }; G.push(g); } g.h = Math.max(g.h, s.a[2]); g.st.push([Math.min(p, q), Math.max(p, q)]); });
    const R = []; G.forEach(g => { g.st.sort((a, b) => a[0] - b[0]); let j = null; const ab = () => { if (j && j[1] - j[0] > 1) R.push({ a: [g.u * j[0] - g.v * g.d, g.v * j[0] + g.u * g.d, g.h], b: [g.u * j[1] - g.v * g.d, g.v * j[1] + g.u * g.d, g.h], g: g.g, oben: g.oben }); }; g.st.forEach(s => { if (j && s[0] < j[1] + .6) j[1] = Math.max(j[1], s[1]); else { ab(); j = s.slice(); } }); ab(); }); return R;
  }
  W0.TFVor = Vor;
})(window);
/* Truth Files, Briefumschlag falten: die Bedienung oben auf der Seite. Karte und Papier wählen, zusehen, Schritt für Schritt mitfalten. */
(function (W0) {
  'use strict';
  const kiste = document.getElementById('um-daten'), wurzel = document.querySelector('.um-tisch'); if (!kiste || !wurzel) return;
  const D = JSON.parse(kiste.textContent), U = D.ui, L = (document.documentElement.lang || 'en').slice(0, 2), M = W0.TFModelle, S = W0.TFSkizze, $ = (q, w) => (w || wurzel).querySelector(q), $$ = (q, w) => Array.from((w || wurzel).querySelectorAll(q));
  const buehne = $('.um-buehne'), feld = $('.um-frei'), svg = $('.um-zeichen'), griff = $('.um-griff'), leinwand = $('.um-leinwand'), wahl = $('.um-wahl'), mit = $('.um-mit'), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, NB = '\u00a0', IN = 25.4;
  /* welche Anordnung gerade gilt, sagt das Stylesheet: hoch (Handy, Tablet), quer (Handy quer), breit */
  const form = () => getComputedStyle(wurzel).getPropertyValue('--um-form').trim() || 'hoch';
  const zaehl = a => { if (location.hostname === 'truthfiles.app') (W0._paq = W0._paq || []).push(['trackEvent', 'Briefumschlag', a, L]); }, einmal = {}, zaehl1 = a => { if (!einmal[a]) { einmal[a] = 1; zaehl(a); } };

  /* ---------- Maße ---------- */
  /* Kennung, Breite, Höhe (mm), Gruppe, Gegend (i = A4-Länder, u = Letter-Länder), Nennmaß */
  const INHALTE = [['a6', 148, 105, 'karte', 'i'], ['gruss', 170, 120, 'karte', 'i'], ['quad', 140, 140, 'karte', 'i'], ['dl', 210, 99, 'karte', 'i'], ['a5', 210, 148, 'karte', 'i'], ['a7', 105, 74, 'karte', 'i'], ['visit', 85, 55, 'karte', 'i'],
    ['us57', 7 * IN, 5 * IN, 'karte', 'u'], ['usa2', 5.5 * IN, 4.25 * IN, 'karte', 'u'], ['usa6', 6.25 * IN, 4.5 * IN, 'karte', 'u'], ['us46', 6 * IN, 4 * IN, 'karte', 'u'], ['usq', 5 * IN, 5 * IN, 'karte', 'u'], ['usvisit', 3.5 * IN, 2 * IN, 'karte', 'u'],
    ['f1015', 152, 102, 'foto', 'i', 150, 100], ['f913', 127, 89, 'foto', 'i', 130, 90], ['f1318', 178, 127, 'foto', 'i', 180, 130], ['f46', 6 * IN, 4 * IN, 'foto', 'u'], ['f57', 7 * IN, 5 * IN, 'foto', 'u'], ['f35', 5 * IN, 3.5 * IN, 'foto', 'u'], ['fsofort', 86, 54, 'foto', 'iu'],
    ['eur', 153, 77, 'schein', 'i'], ['gbp', 146, 77, 'schein', 'i'], ['chf', 158, 70, 'schein', 'i'], ['usd', 156, 66.3, 'schein', 'u'], ['mxn', 153, 65, 'schein', 'u'], ['gift', 85.6, 54, 'gift', 'iu'],
    ['a4v', 148.5, 105, 'brief', 'i'], ['a4d', 210, 99, 'brief', 'i'], ['ltv', 5.5 * IN, 4.25 * IN, 'brief', 'u'], ['ltd', 8.5 * IN, 11 / 3 * IN, 'brief', 'u']];
  const PAPIERE = [['a4', 210, 297, 'i'], ['a3', 297, 420, 'i'], ['a5', 148, 210, 'i'], ['letter', 8.5 * IN, 11 * IN, 'u'], ['tabloid', 11 * IN, 17 * IN, 'u'], ['legal', 8.5 * IN, 14 * IN, 'u'], ['q15', 150, 150, 'i'], ['q20', 200, 200, 'i'], ['q30', 305, 305, 'i'], ['q6', 6 * IN, 6 * IN, 'u'], ['q8', 8 * IN, 8 * IN, 'u'], ['q12', 12 * IN, 12 * IN, 'u']];
  const DICK = { karte: .6, foto: .4, schein: .3, gift: .9, brief: .8 }, ARTEN = ['tasche', 'origami', 'klassisch', 'brief', 'schloss'];
  const sprache = navigator.language || '', us = /^(en|es|fr)-(US|CA|MX|CO|CL|PE|VE|CR|GT|SV|HN|NI|PA|DO|PR|BO|419)$/i.test(sprache) || (L === 'en' && !/-(GB|IE|AU|NZ|IN|ZA|SG|HK|MY|KE|NG)$/i.test(sprache) && /^(en|$)/i.test(sprache)), gegend = us ? 'u' : 'i';
  const POST = L === 'en' ? [126.5, 88.4] : [139.5, 89.5]; /* kleinster Brief: USA 5 × 3½ Zoll; Deutschland, Frankreich, Italien, Spanien 14 × 9 cm */
  const Z = { w: us ? 'us57' : 'a6', p: us ? 'letter' : 'a4', a: 'tasche', m: 'blau', e: us && L === 'en' ? 'in' : 'cm', wb: us ? 7 * IN : 150, wh: us ? 5 * IN : 100, pb: us ? 8.5 * IN : 210, ph: us ? 11 * IN : 297, vw: '', vp: '', vd: 'ohne', vb: us ? 7 * IN : 150, vh: us ? 5 * IN : 100 }; /* v…: Druckvorlage weiter unten, leer = wie oben gewählt */
  try { const a = JSON.parse(localStorage.getItem('tf_umschlag') || '{}'); Object.keys(Z).forEach(k => { if (typeof a[k] === typeof Z[k]) Z[k] = a[k]; }); } catch (e) { }
  if (ARTEN.indexOf(Z.a) < 0) Z.a = 'tasche'; const merke = () => { try { localStorage.setItem('tf_umschlag', JSON.stringify(Z)); } catch (e) { } };

  const ACHTEL = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'], zahl = mm => { if (Z.e === 'in') { const a = Math.max(1, Math.round(mm / IN * 8)), g = a >> 3, r = a & 7; return (g || !r ? String(g) : '') + ACHTEL[r]; } return String(Math.round(mm) / 10).replace('.', U.komma); }, einheit = () => Z.e === 'in' ? U.zoll : U.cm, mass = mm => zahl(mm) + NB + einheit(), paar = (a, b) => zahl(a) + NB + '×' + NB + zahl(b) + NB + einheit();
  const fuelle = (t, o) => t.replace(/\{(\w+)\}/g, (x, k) => o[k] == null ? x : o[k]), gross = s => s.charAt(0).toUpperCase() + s.slice(1);
  const inhalt = () => { const q = INHALTE.find(x => x[0] === Z.w); return q ? { b: q[1], h: q[2], art: q[3] } : { b: Z.wb, h: Z.wh, art: 'karte' }; }, papier = () => { const q = PAPIERE.find(x => x[0] === Z.p); return q ? { W: q[1], H: q[2] } : { W: Z.pb, H: Z.ph }; };
  const raster = () => Z.e === 'in' ? IN / 4 : 5, selbst = a => a === 'brief' || a === 'schloss', istBrief = a => /^(drittel|zickzack|viertel)$/.test(a), brieffalt = () => !!mo && istBrief(mo.art), farbname = () => brieffalt() ? lage.m : Z.m; /* Brief falten: eigener Weg neben der Auswahl, merkt sich nichts */

  /* ---------- Was passt? ---------- */
  function rechne(art, w, p) {
    const o = { dick: DICK[w.art], was: w.art }, r = raster(), A = Math.max(w.b, w.h), B = Math.min(w.b, w.h);
    if (selbst(art)) return { ok: true, bau: () => M.brief({ W: Math.min(p.W, p.H), H: Math.max(p.W, p.H), schloss: art === 'schloss' }) };
    if (art === 'tasche') { const g = M.besteTasche(w.b, w.h, p.W, p.H, r); if (g) return { ok: true, schnitt: g.ganz ? null : [g.W, g.H], bau: () => M.tasche(Object.assign(o, { a: g.a, b: g.b, W: g.W, H: g.H })) }; const n = M.noetigTasche(A, B).sort((a, b) => a[0] * a[1] - b[0] * b[1])[0]; return { ok: false, noetig: n.map(x => Math.ceil(x / r - .02) * r) }; }
    if (art === 'origami') { const g = M.bestesOrigami(A, B, p.W, p.H); return g ? { ok: true, bau: () => M.origami(Object.assign(o, g)) } : { ok: false, quadrat: Math.ceil(M.noetigOrigami(A, B) / r - .02) * r }; }
    const g = M.besteKlassik(A, B, p.W, p.H); return g ? { ok: true, bau: () => M.klassisch(Object.assign(o, g, { raster: r })) } : { ok: false, quadrat: Math.ceil(M.noetigKlassik(A, B) / r - .02) * r };
  }

  /* ---------- Auswahl ---------- */
  const was = $('#um-was'), pap = $('#um-papier'), urteil = $('.um-urteil'), option = (w, t) => { const o = document.createElement('option'); o.value = w; o.textContent = t; return o; };
  const masstext = (b, h) => paar(Math.min(b, h), Math.max(b, h));
  const nenn = x => D.namen[x[0]] + ', ' + masstext(x[5] && Z.e === 'cm' ? x[5] : x[1], x[6] && Z.e === 'cm' ? x[6] : x[2]);
  function inhalte(sel) { sel.textContent = ''; ['karte', 'foto', 'schein', 'gift', 'brief'].forEach(g => { const e = document.createElement('optgroup'); e.label = D.gruppen[g]; const q = INHALTE.filter(x => x[3] === g && D.namen[x[0]]); q.sort((a, b) => (b[4].indexOf(gegend) >= 0) - (a[4].indexOf(gegend) >= 0)).forEach(x => e.append(option(x[0], nenn(x)))); sel.append(e); }); sel.append(option('eigen', D.namen.eigen)); }
  function listen() {
    inhalte(was); pap.textContent = ''; PAPIERE.filter(x => D.papiere[x[0]]).sort((a, b) => (b[3] === gegend) - (a[3] === gegend)).forEach(x => pap.append(option(x[0], D.papiere[x[0]] + ', ' + paar(x[1], x[2])))); pap.append(option('eigen', D.papiere.eigen));
    was.value = Z.w; if (!was.value) was.value = Z.w = us ? 'us57' : 'a6'; pap.value = Z.p; if (!pap.value) pap.value = Z.p = us ? 'letter' : 'a4';
    $$('.um-eigen input').forEach(i => { const v = Z[i.name]; i.value = Z.e === 'in' ? String(Math.round(v / IN * 8) / 8) : String(Math.round(v) / 10).replace('.', U.komma); }); $$('.um-eigen i').forEach(i => { i.textContent = einheit(); }); $$('.um-einheit input').forEach(i => { i.checked = i.value === Z.e; }); $$('.um-proben input').forEach(i => { i.checked = i.value === Z.m; });
  }
  const GRENZE = { wb: [40, 400], wh: [30, 400], pb: [80, 1000], ph: [80, 1000], vb: [40, 400], vh: [30, 400] };
  function liesZahl(i) { let t = i.value.trim().replace(/[”"]|in$/g, '').replace(',', '.'); t = t.replace(/[¼½¾⅛⅜⅝⅞]/g, c => ' ' + ACHTEL.indexOf(c) + '/8'); const m = t.match(/^(\d+(?:\.\d+)?)?\s*(?:(\d+)\s*\/\s*(\d+))?$/); if (!m || (!m[1] && !m[2])) return NaN; let v = +(m[1] || 0) + (m[2] ? m[2] / m[3] : 0); if (!m[2] && m[1] && / /.test(t)) v = NaN; return v * (Z.e === 'in' ? IN : 10); }
  let falsch = null, mo = null, lage = null, ladeuhr = 0;
  function zeigeWahl(neu) {
    $$('.um-eigen').forEach(e => { e.hidden = (e.dataset.f === 'was' ? Z.w : Z.p) !== 'eigen'; }); const eigen = selbst(Z.a); wahl.classList.toggle('ohneinhalt', eigen); was.disabled = eigen; const w = inhalt(), p = papier();
    $$('.um-arten label').forEach(l => { const a = l.dataset.a, r = rechne(a, w, p); l.classList.toggle('geht', r.ok); l.querySelector('input').checked = a === Z.a; l.querySelector('.um-nicht').textContent = r.ok ? '' : U.nichtda; });
    const r = rechne(Z.a, w, p); urteil.textContent = ''; urteil.classList.toggle('zuklein', !r.ok || !!falsch); const satz = t => { urteil.append(t); }, knopf = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; urteil.append(' ', b); };
    $('.um-start').disabled = !r.ok || !!falsch; if (falsch) { satz(fuelle(U.zahl, { a: mass(GRENZE[falsch][0]), b: mass(GRENZE[falsch][1]) })); return; }
    if (r.ok) { mo = r.bau(); satz(fuelle(eigen ? U.selbst : U.passt, { b: zahl(mo.fertig[0]), h: mass(mo.fertig[1]) })); if (r.schnitt) satz(' ' + fuelle(U.schnitt, { b: zahl(r.schnitt[0]), h: mass(r.schnitt[1]) })); if (mo.zuschnitt) satz(' ' + fuelle(U.quadrat, { q: mass(mo.mass.quadrat) })); }
    else {
      mo = null; satz(r.noetig ? fuelle(U.knapp, { b: zahl(r.noetig[0]), h: mass(r.noetig[1]) }) : fuelle(U.knappq, { q: mass(r.quadrat) }));
      const andere = ['tasche', 'klassisch', 'origami'].find(a => a !== Z.a && rechne(a, w, p).ok), groesser = PAPIERE.filter(x => D.papiere[x[0]] && x[3] === gegend && rechne(Z.a, w, { W: x[1], H: x[2] }).ok).sort((a, b) => a[1] * a[2] - b[1] * b[2])[0];
      if (andere) knopf(fuelle(U.statt, { art: D.arten[andere][0] }), () => { Z.a = andere; geaendert(); }); if (groesser) knopf(fuelle(U.nimm, { papier: D.papiere[groesser[0]] }), () => { Z.p = groesser[0]; pap.value = Z.p; geaendert(); });
    }
    lage = { w, p, r }; clearTimeout(ladeuhr); if (V) { if (neu === 'tippt') ladeuhr = setTimeout(lade, 260); else lade(); } else if (wurzel.classList.contains('um-flach')) flach();
  }
  function geaendert(wo) { merke(); zaehl1('Auswahl benutzt'); zeigeWahl(wo); document.dispatchEvent(new Event('um-wahl')); }
  wahl.addEventListener('change', e => {
    const q = e.target; if (q === was) Z.w = was.value; else if (q === pap) Z.p = pap.value; else if (q.name === 'art') Z.a = q.value; else if (q.name === 'mass') { Z.e = q.value; falsch = null; listen(); } else return; geaendert();
  });
  wahl.addEventListener('input', e => { const i = e.target; if (!GRENZE[i.name]) return; const v = liesZahl(i), g = GRENZE[i.name], gut = v >= g[0] - .5 && v <= g[1] + .5; i.classList.toggle('zuklein', !gut); falsch = gut ? null : i.name; if (gut) Z[i.name] = v; geaendert('tippt'); });
  wahl.addEventListener('submit', e => { e.preventDefault(); if (mo) los(); });
  $$('.um-proben input').forEach(i => { i.checked = i.value === Z.m; i.addEventListener('change', () => { if (brieffalt()) lage.m = i.value; else { Z.m = i.value; merke(); } farbe(); }); });

  /* ---------- Bühne ---------- */
  let V = null, demo = 0, gang = 0, nr = 0, falt = false, da = false, name = '', hand = null, zug = null, warteAuf = null, bereit = null, selbst1 = false, schluss = false, anfang = null; /* anfang: Griff und Stellung des Startbilds */ const bild = { linien: null, pfeile: null, masse: null, schnitt: null };
  const ladebild = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s; });
  function freifeld() { const a = buehne.getBoundingClientRect(), b = feld.getBoundingClientRect(), x = b.left - a.left + feld.clientLeft, y = b.top - a.top + feld.clientTop; return [x, y, x + feld.clientWidth, y + feld.clientHeight]; }
  const freiraum = () => V.frei(freifeld());
  async function beginne() {
    let B; try { V = W0.TFVor(leinwand, { schatten: innerWidth < 700 ? 1024 : 1536 }); if (!V) throw 0; B = await Promise.all([ladebild(D.bilder.T), ladebild(D.bilder.G)]); } catch (e) { V = null; wurzel.classList.add('um-flach'); flach(); new ResizeObserver(flach).observe(buehne); return; }
    V.B.textur('T', B[0], true); V.B.textur('G', B[1], true); V.beiBild = zeichne; V.groesse(); freiraum(); lade();
    new IntersectionObserver(e => { V.ruhe(!e[0].isIntersecting || document.hidden); }, { threshold: .02 }).observe(buehne); document.addEventListener('visibilitychange', () => V.ruhe(document.hidden));
    let alt = [buehne.clientWidth, buehne.clientHeight]; new ResizeObserver(() => { const n = [buehne.clientWidth, buehne.clientHeight]; if (n[0] === alt[0] && n[1] === alt[1]) return; alt = n; V.groesse(); freiraum(); if (V.modell) V.kamera(blickziel(), 0); }).observe(buehne); let b0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== b0) { b0 = innerWidth; hoehe(); } });
  }
  /* das beschriebene Blatt: Handschrift, beim Zickzack ein getippter Geschäftsbrief */
  const papierbild = (b, h) => W0.TFMuster.papier(farbname(), b, h, !mo ? null : mo.art === 'zickzack' ? { geschaeft: Object.assign({}, D.geschaeft, mo.huelle) } : brieffalt() ? { brief: D.bogen } : selbst(Z.a) ? { brief: D.brief && Object.assign({ gross: 8.4 }, D.brief) } : null);
  function lade() {
    if (!V) return; demo++; gang++; V.halt(); zeige(null); const m = mo || M.nur({ a: lage.w.b, b: lage.w.h, W: lage.p.W, H: lage.p.H, dick: DICK[lage.w.art], was: lage.w.art }), u = m.plan.umriss, b = Math.max(...u.map(q => q[0])), h = Math.max(...u.map(q => q[1]));
    const P = papierbild(b, h), I = W0.TFMuster.inhalt(lage.w.art, lage.w.b, lage.w.h); V.lade(m, P, I, farbname()); V.aussen = P.B; V.beschrieben = false; if (!mo) { V.stelle(0, 1); V.kamera(V.ziel(0, 1, { neig: .4 }), da ? .6 : 0); auf(); return; }
    if (!da && !falt && !ruhig && mo.art === 'tasche') { anfang = [2, .8]; V.stelle(...anfang); V.kamera(ziel(mo.schritte[1]), 0); } else V.kamera(V.ziel(m.schritte[0].von, m.schritte[0].bis, { neig: .42 }), 0); auf(); if (falt) schritt(Math.min(nr, m.schritte.length - 1)); else vorfuehrung();
  }
  /* erst wenn das erste Bild fertig ist, löst die Bühne das Startbild ab */
  function auf() { if (!da) { da = true; bereit = V.steht().then(() => wurzel.classList.add('um-lebt')); } }
  function farbe() { if (!V || !V.modell) return; const u = V.modell.plan.umriss, P = papierbild(Math.max(...u.map(q => q[0])), Math.max(...u.map(q => q[1]))); V.aussen = P.B; V.beschrieben = false; V.male('A', P.A); V.male('B', P.B); if (falt && mo && nr === mo.schritte.length - 1 && !brieffalt()) anschrift(); V.zeichne(); leiste(); }
  const endziel = () => V.ziel(mo.plan.griffe.length, mo.plan.griffe.length, { neig: .36, rand: form() === 'breit' ? .16 : .05, platz: mo.huelle ? [0, 0, 0, 0] : [0, 0, 82, 46] });
  const blickziel = () => { const m = V.modell; if (!mo) return V.ziel(0, 1, { neig: .4 }); if (falt && schluss) return endziel(); const q = m.schritte[falt ? nr : Math.max(0, m.schritte.findIndex(x => V.ort()[0] < x.bis))] || m.schritte[m.schritte.length - 1]; return ziel(q, falt); };
  /* rechts und unten bleibt Platz für die Maßzahlen */
  function ziel(q, mitMass) { const l = mitMass && q.linien || []; return V.ziel(q.von, q.bis, { neig: q.id === 'wende' || q.id === 'umdrehen' ? .46 : .4, rand: .035, platz: [0, 0, l.some(x => x.n[0] > .5) ? (Z.e === 'in' ? 70 : 82) : 0, l.some(x => x.n[1] < -.5) ? 46 : 0] }); }

  /* ohne Auswahl und Klick: zeigt den ganzen Umschlag, höchstens dreimal */
  async function vorfuehrung() {
    const ich = ++demo, n = mo.plan.griffe.length; if (ruhig) { const q = mo.schritte.find(x => x.id === 'zu' || x.id === 'steck' || x.id === 'klappe') || mo.schritte[0]; V.stelle(q.von, .3); V.kamera(ziel(q), 0); return; }
    let ab = anfang; anfang = null; await bereit; if (ich !== demo) return;
    for (let r = 0; r < 3; r++) {
      if (!await V.warte(ab ? .8 : .5) || ich !== demo) return;
      for (const q of mo.schritte) { if (ab && q.bis <= ab[0]) continue; if (ab) { const s = ab; ab = null; if (!await V.spiele(s[0], q.bis, { tempo: .92, ab: s[1] }) || ich !== demo || !await V.warte(.28) || ich !== demo) return; continue; } V.kamera(ziel(q), 1.1); for (const t of takte(q)) { if (t.zeig) { zeige({ linien: linien(t), schnitt: schnittlinie(t) }); if (!await V.warte(.62) || ich !== demo) return; zeige(null); } if (!await V.spiele(t.von, t.bis, { tempo: .92 }) || ich !== demo) return; } if (!await V.warte(.28) || ich !== demo) return; }
      if (!await V.warte(2.4) || ich !== demo) return; if (r === 2) return; V.kamera(ziel(mo.schritte[0]), 2.2); if (!await V.spiele(0, n, { rueck: true, tempo: .42 }) || ich !== demo) return;
    }
  }

  /* ---------- Mitfalten ---------- */
  /* Takte eines Schritts: aufeinanderfolgende einfache Kniffe gehören zusammen */
  function takte(q) { const G = V.modell.plan.griffe, R = []; for (let g = q.von; g < q.bis; g++) { const a = G[g].art, l = R[R.length - 1]; if (a === 'falz' && l && l.art === 'falz') l.bis = g + 1; else R.push({ von: g, bis: g + 1, art: a, was: G[g].was, zeig: /falz|bogen|steck|raute|weg/.test(a) || G[g].was === 'schlitz' }); } return R; }
  const linien = t => t.art === 'weg' ? [] : V.linien(t.von, t.bis);
  function schnittlinie(t) { if (t.was === 'schlitz') { const q = mo.schloss, h = q.lang / 2; return { a: [q.x, h, 2], b: [q.x, -h, 2], messer: 1 }; } if (t.art !== 'weg') return null; const g = V.modell.plan.griffe[t.von], k = V.kasten(t.von), x = g.a[0] !== g.b[0]; return x ? { a: [k[0], g.a[1], 1], b: [k[2], g.a[1], 1] } : { a: [g.a[0], k[1], 1], b: [g.a[0], k[3], 1] }; }
  function pfeile(t) { const R = []; for (let g = t.von; g < t.bis; g++) { const u = V.spur(g, true), o = V.spur(g); [u, o].forEach(q => { if (!q) return; const w = q.weg, e = w[w.length - 1], hoch = Math.abs(e[1] - w[0][1]) > Math.abs(e[0] - w[0][0]) * 1.4 ? .22 : .62; R.push(w.map(p => [p[0], p[1], p[2] * hoch])); }); } return R; }
  const werte = q => { const g = mo.mass, d = D.inhalt[lage.w.art]; return Object.assign({}, D.gegenden[gegend], { un: mass(g.unten || 0), ob: mass(g.oben || 0), ha: mass(g.halb || 0), br: mass(g.breit || 0), W: zahl(g.blatt ? g.blatt[0] : 0), m: mass(g.seite || 0), f: mass(g.klappe || 0), r: mass(g.rest || 0), q: mass(g.quadrat || 0), d: mass(mo.fertig[0]), b: zahl(mo.fertig[0]), h: mass(mo.fertig[1]), s: mass(24), sl: mass(13), sb: mass(10), sg: mass(70), nom: d.nom, akk: d.akk, gen: d.gen, kopf: d.kopf }); };
  function los() { const schild = document.querySelector('.langbar'); if (schild) schild.remove(); /* wer mitfaltet, hat seine Sprache gewählt */ falt = true; wurzel.classList.add('um-los'); wahl.hidden = true; mit.hidden = false; zaehl('Mitfalten begonnen'); demo++; nr = 0; hoehe(); if (V) { V.halt(); freiraum(); } schritt(0, 1); const r = buehne.getBoundingClientRect(); if (form() !== 'breit' || r.top < -40) wurzel.scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth', block: 'start' }); $('.um-titel').focus({ preventScroll: true }); }
  function zurWahl() { falt = false; wurzel.classList.remove('um-los', 'um-ende'); wahl.hidden = false; mit.hidden = true; if (V) freiraum(); if (brieffalt()) { listen(); zeigeWahl(); } else if (V) lade(); $('.um-start').focus({ preventScroll: true }); }
  /* am Ende: noch einen, oder zum gefalteten Brief den passenden Umschlag */
  function danach() { if (!brieffalt() || mo.art === 'zickzack') { zurWahl(); return; } const v = mo.art === 'viertel'; Z.w = gegend === 'u' ? v ? 'ltv' : 'ltd' : v ? 'a4v' : 'a4d'; Z.p = gegend === 'u' ? 'letter' : v ? 'a4' : 'a3'; Z.a = 'tasche'; meins = null; falt = false; listen(); falsch = null; geaendert(); if (mo) los(); }
  function briefFalten(art) {
    const u = gegend === 'u', W = u ? 8.5 * IN : 210, H = u ? 11 * IN : 297, h = D.huelle[gegend]; mo = M.falte(Object.assign({ art, W, H }, art === 'zickzack' ? { unten: h.unten, oben: h.oben, huelle: h } : null)); lage = { w: { b: mo.fertig[0], h: mo.fertig[1], art: 'brief' }, p: { W, H }, r: { ok: true }, m: art === 'viertel' ? 'herzen' : 'weiss' };
    clearTimeout(ladeuhr); falsch = null; falt = false; $$('.um-proben input').forEach(i => { i.checked = i.value === lage.m; }); if (art === 'zickzack' && document.fonts && document.fonts.load) document.fonts.load('20px "Special Elite"').then(() => { if (brieffalt() && mo.art === 'zickzack') farbe(); }).catch(() => { }); if (V) lade(); los();
  }
  /* das Blatt bleibt in allen Schritten gleich hoch, damit Bühne und Knöpfe nicht springen */
  function hoehe() { mit.style.minHeight = ''; if (!falt || !mo || form() !== 'hoch') return; leiste(); let h = 0; for (let i = 0; i < mo.schritte.length - 1; i++) { texte(i, 1); h = Math.max(h, mit.offsetHeight); } texte(nr); mit.style.minHeight = h + 'px'; }
  function texte(s, probe) {
    const q = mo.schritte[s], T = D.schritte[mo.art === 'tasche' ? 'tasche' : mo.art], k = q.id === 'dreieck' && !(mo.mass.rest > 1) ? 'dreieckq' : q.id, t = T[k], w = werte(q), ende = s === mo.schritte.length - 1;
    $('.um-nr').textContent = fuelle(U.schritt, { n: s + 1, z: mo.schritte.length }); $('.um-titel').textContent = fuelle(t[0], w); let x = fuelle(t[1], w); if (!s && lage.r.schnitt) x = fuelle(U.schnitt, { b: zahl(lage.r.schnitt[0]), h: mass(lage.r.schnitt[1]) }) + ' ' + x; if (!s && mo.zuschnitt) x = fuelle(U.quadrat, { q: w.q }) + ' ' + x; if (ende && !brieffalt() && (Math.max(...mo.fertig) < POST[0] || Math.min(...mo.fertig) < POST[1])) x += ' ' + U.klein; $('.um-text').textContent = x.replace(/ ([–-])/g, NB + '$1');
    $('.um-namensfeld').hidden = !ende || brieffalt(); wurzel.classList.toggle('um-ende', ende); $('.um-vor').textContent = !ende ? U.weiter : brieffalt() && mo.art !== 'zickzack' ? U.dazu : U.noch; $('.um-zur').disabled = !s; if (!probe) leiste();
  }
  /* kleine Zeichnungen aller Zustände, zugleich Sprungmarken */
  function leiste() {
    if (!falt || !mo) return; const o = $('.um-leiste'), P = W0.TFMuster.PAPIERE[farbname()], stand = JSON.stringify(brieffalt() ? [mo.art, lage.m, mo.mass.blatt] : Z), gr = mo.plan.staende.map((_, s) => { const k = S.kasten(mo, s); return Math.max(k[2] - k[0], k[3] - k[1]); }), gg = Math.max(...gr);
    if (o.dataset.z !== stand) { o.dataset.z = stand; o.innerHTML = mo.schritte.map((q, i) => `<li><button type="button" data-s="${i}" aria-label="${fuelle(U.schritt, { n: i + 1, z: mo.schritte.length })}">${['plan', 'echt'].map(a => `<span class="um-${a}">${S.stand(mo, q.bis, Object.assign({ px: 64, mm: Math.max(gr[q.bis] * 1.1, gg * .56), knapp: 1 }, a === 'plan' ? { innen: '#18426d', aussen: '#18426d', inhalt: '#18426d', strich: '#e6f0f9', rand: '#e6f0f9', dicke: 1.5 } : { innen: P.innen || '#f3ead6', aussen: P.probe, strich: 'rgba(10,20,32,.55)', dicke: .9 }))}</span>`).join('')}</button></li>`).join(''); }
    $$('button', o).forEach((b, i) => { if (i === nr) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); b.classList.toggle('war', i < nr); });
  }
  async function schritt(s, frisch) {
    const ich = ++gang, q = mo.schritte[s]; nr = s; texte(s); if (!V) { flach(); return; } V.halt(); hand = null; zug = null; warteAuf = null; selbst1 = schluss = false; zeige(null); if (V.beschrieben) { V.male('B', V.aussen); V.beschrieben = false; } V.stelle(q.von, 0); const ok = await V.kamera(ziel(q, true), ruhig ? 0 : frisch ? .9 : .7); if (!ok || ich !== gang) return; const T = takte(q);
    for (let i = 0; i < T.length; i++) {
      const t = T[i]; if (t.art === 'dreh' && ruhig) { V.stelle(t.bis, 0); continue; } const vor = (q.linien || []).filter(l => !l.nach);
      if (t.zeig || t.art === 'lege' || t.art === 'wende') {
        zeige({ linien: t.zeig ? linien(t) : null, schnitt: schnittlinie(t), pfeile: t.zeig ? pfeile(t) : null, masse: i === T.findIndex(x => x.zeig || x.art === 'lege') ? vor : null }); zug = V.spur(t.von) ? { g: t.von, bis: t.bis, t: 0 } : null; griffzeigen();
        const a = selbst1 && zug ? await hand2() : await ansage(t, t.art === 'wende' ? .25 : i ? 1.1 : t.art === 'lege' ? 1.5 : 1.7); if (ich !== gang) return; if (a === 'aus') return; zeige(null); if (a === 'hand') continue;
      }
      if (ruhig) V.stelle(t.bis, 0); else if (!await V.spiele(t.von, t.bis) || ich !== gang) return;
    }
    const nach = (q.linien || []).filter(l => l.nach), l = T[T.length - 1], ende = s === mo.schritte.length - 1;
    if (ende) { if (!brieffalt()) anschrift(); zaehl1('Fertig gefaltet'); V.zeichne(); schluss = true; if (!await V.kamera(endziel(), ruhig ? 0 : .9) || ich !== gang) return; }
    zeige({ masse: nach.length ? nach : null }); zug = !ende && V.spur(l.bis - 1) ? { g: l.bis - 1, bis: l.bis, t: 1, ende: true } : null; griffzeigen(); V.zeichne();
  }
  function ansage(t, d) { return new Promise(r => { warteAuf = r; V.warte(ruhig ? d * 1.3 : d).then(ok => { if (warteAuf !== r || selbst1) return; warteAuf = null; r(ok ? 'los' : 'aus'); }); }); }
  const hand2 = () => new Promise(r => { warteAuf = r; });
  $('.um-vor').addEventListener('click', () => { if (nr === mo.schritte.length - 1) danach(); else schritt(nr + 1); }); $('.um-zur').addEventListener('click', () => { if (nr) schritt(nr - 1); }); $('.um-noch').addEventListener('click', () => schritt(nr)); $('.um-zurwahl').addEventListener('click', zurWahl);
  $('.um-leiste').addEventListener('click', e => { const b = e.target.closest('button'); if (b) schritt(+b.dataset.s); });
  wurzel.addEventListener('keydown', e => { if (!falt || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight' && nr < mo.schritte.length - 1) { e.preventDefault(); schritt(nr + 1); } else if (e.key === 'ArrowLeft' && nr) { e.preventDefault(); schritt(nr - 1); } else if (e.key === 'Escape') zurWahl(); });

  /* ---------- An der Lasche ziehen ---------- */
  function griffzeigen() { const ja = !!zug && falt; griff.hidden = !ja; wurzel.classList.toggle('um-zieh', ja); if (ja) griffort(); }
  function griffort() { const f = V.finger(zug.g); if (!f) return; const p = V.zeige(f); griff.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`; }
  griff.addEventListener('pointerdown', e => {
    if (!zug || e.button) return; e.preventDefault(); if (V.letzterTakt && !warteAuf) V.halt(); const s = V.spur(zug.g), a = buehne.getBoundingClientRect(); selbst1 = true; hand = { g: zug.g, w: s.weg.map(V.zeige), x: a.left, y: a.top, t: zug.t, t0: zug.t }; try { griff.setPointerCapture(e.pointerId); } catch (x) { } griff.classList.add('zieht'); zeige({ linien: null }); zaehl1('An der Lasche gezogen');
  });
  griff.addEventListener('pointermove', e => {
    if (!hand) return; const x = e.clientX - hand.x, y = e.clientY - hand.y; let best = 1e9, t = hand.t; for (let i = 0; i < hand.w.length - 1; i++) { const a = hand.w[i], b = hand.w[i + 1], u = b[0] - a[0], v = b[1] - a[1], l = u * u + v * v || 1, k = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / l)), d = Math.hypot(a[0] + u * k - x, a[1] + v * k - y) + Math.abs((i + k) / (hand.w.length - 1) - hand.t) * 14; if (d < best) { best = d; t = (i + k) / (hand.w.length - 1); } }
    hand.t = t; V.stelle(hand.g, Math.min(.999, t)); griffort();
  });
  const lassLos = async () => {
    if (!hand) return; const h = hand; hand = null; griff.classList.remove('zieht'); const vor = h.t0 < .5 ? h.t > .3 : h.t > .7, ich = gang; const ok = vor ? await V.spiele(h.g, h.g + 1, { ab: h.t, tempo: .6 }) : await V.spiele(h.g, h.g + 1, { rueck: true, ab: 1 - h.t, tempo: .9 }); if (!ok || ich !== gang) return; zug.t = vor ? 1 : 0;
    if (!vor) { V.stelle(h.g, 0); griffzeigen(); return; } if (zug.ende) { griffzeigen(); return; } if (h.g + 1 < zug.bis) { zug = { g: h.g + 1, bis: zug.bis, t: 0 }; griffzeigen(); return; } griff.hidden = true; const r = warteAuf; warteAuf = null; if (r) r('hand');
  };
  griff.addEventListener('pointerup', lassLos); griff.addEventListener('pointercancel', lassLos); griff.addEventListener('click', e => { if (e.detail === 0 && zug) schritt(nr); });

  /* ---------- Linien, Pfeile, Maße über dem Bild ---------- */
  function zeige(o) { Object.keys(bild).forEach(k => { bild[k] = o && o[k] && (o[k].length !== 0) ? o[k] : null; }); if (!o) { griff.hidden = true; wurzel.classList.remove('um-zieh'); } if (V && V.modell) zeichne(); }
  const r1 = x => x.toFixed(1), pu = p => r1(p[0]) + ' ' + r1(p[1]); let altsvg = '';
  function zeichne() {
    let h = ''; const P = V.zeige; if (zug && !griff.hidden) griffort();
    if (bild.linien) bild.linien.forEach(l => { const d = 'M' + pu(P(l.a)) + 'L' + pu(P(l.b)); h += `<path class="hof" d="${d}"/><path class="falz${l.oben > 0 ? '' : ' aussen'}" d="${d}"/>`; });
    if (bild.schnitt) { const a = P(bild.schnitt.a), b = P(bild.schnitt.b), d = 'M' + pu(a) + 'L' + pu(b); h += `<path class="hof" d="${d}"/><path class="schnitt" d="${d}"/>`; if (!bild.schnitt.messer) h += `<g transform="translate(${pu(b)}) rotate(${r1(Math.atan2(a[1] - b[1], a[0] - b[0]) * 57.296)}) scale(1.15)"><path class="schere" d="M-3-2.500 17-9.500a3.400 3.400 0 0 1-2 4.200L1 .5M-3 3.500 17 10.500a3.400 3.400 0 0 0-2-4.200L1 .5"/><circle class="schere" cx="-7" cy="-5" r="4.300"/><circle class="schere" cx="-7" cy="6" r="4.300"/></g>`; }
    if (bild.pfeile) bild.pfeile.forEach((w, i) => { const q = w.map(P), n = q.length, e = q[n - 2], v = q[n - 4], a = Math.atan2(e[1] - v[1], e[0] - v[0]), sp = (l, o) => r1(e[0] + Math.cos(a + o) * l) + ' ' + r1(e[1] + Math.sin(a + o) * l), d = 'M' + q.slice(1, n - 1).map(pu).join('L'), k = `M${sp(9, 0)}L${sp(-15, .5)}L${sp(-10, 0)}L${sp(-15, -.5)}Z`; h += `<path class="pfeil unter" d="${d}"/><path class="spitze unter" d="${k}"/><path class="pfeil" d="${d}"/><path class="spitze" d="${k}"/>`; if (bild.pfeile.length > 1) h += `<g class="ziffer" transform="translate(${pu(q[0])})"><circle r="12.500"/><text y="6">${i + 1}</text></g>`; });
    if (bild.masse) bild.masse.forEach(l => {
      const a = P([l.a[0], l.a[1], 0]), b = P([l.b[0], l.b[1], 0]), m = P([l.a[0] + l.n[0] * 10, l.a[1] + l.n[1] * 10, 0]), k = Math.hypot(m[0] - a[0], m[1] - a[1]) || 1, n = [(m[0] - a[0]) / k, (m[1] - a[1]) / k], ab = (p, s) => [p[0] + n[0] * s, p[1] + n[1] * s], A = ab(a, 17), B = ab(b, 17), q = [(B[0] - A[0]), (B[1] - A[1])], z = Math.hypot(q[0], q[1]) || 1, u = [q[0] / z, q[1] / z], s = [(u[0] + n[0]) * 5, (u[1] + n[1]) * 5], seit = Math.abs(n[0]) > .5;
      const d = `M${pu(ab(a, 6))}L${pu(ab(a, 23))}M${pu(ab(b, 6))}L${pu(ab(b, 23))}M${pu(A)}L${pu(B)}M${pu([A[0] - s[0], A[1] - s[1]])}L${pu([A[0] + s[0], A[1] + s[1]])}M${pu([B[0] - s[0], B[1] - s[1]])}L${pu([B[0] + s[0], B[1] + s[1]])}`, t = [(A[0] + B[0]) / 2 + n[0] * (seit ? 11 : 0), (A[1] + B[1]) / 2 + (seit ? 7 : 25)];
      h += `<path class="mass" d="${d}"/><text class="masszahl" x="${r1(t[0])}" y="${r1(t[1])}" text-anchor="${seit ? 'start' : 'middle'}">${mass(l.mm)}</text>`;
    });
    if (h !== altsvg) { svg.innerHTML = altsvg = h; }
  }

  /* ---------- Name auf der Vorderseite ---------- */
  function anschrift() {
    if (!V || !mo) return; const P = mo.plan, E = P.staende[P.staende.length - 1], k = V.kasten(P.staende.length - 1), c = [(k[0] + k[2]) / 2, (k[1] + k[3]) / 2], K = W0.TFKniff; let f = null; E.f.forEach((q, i) => { if (!q.weg && (!f || q.z > f.z) && drin(P.flaechen[i].map(p => K.hin(q.m, p)), c)) f = q; }); if (!f) return;
    const u = P.umriss, W = Math.max(...u.map(q => q[0])), H = Math.max(...u.map(q => q[1])), a = V.aussen, C = document.createElement('canvas'), x = C.getContext('2d'); C.width = a.width; C.height = a.height; x.drawImage(a, 0, 0); const s = a.width / W, her = K.her(f.m), zu = p => { const q = K.hin(her, p); return [(W - q[0]) * s, (H - q[1]) * s]; }, o = zu(c), e1 = zu([c[0] + 1, c[1]]), e2 = zu([c[0], c[1] - 1]); x.setTransform(e1[0] - o[0], e1[1] - o[1], e2[0] - o[0], e2[1] - o[1], o[0], o[1]);
    const b = k[2] - k[0], h = k[3] - k[1], t = (name || U.name_ph).trim(), hell = /weiss|kraft|zeitung|noten|karte/.test(Z.m); if (/zeitung|noten|karte|herzen/.test(Z.m)) { x.fillStyle = '#f5ecd8'; x.fillRect(-b * .33, -h * .17, b * .66, h * .36); x.strokeStyle = 'rgba(60,40,20,.35)'; x.lineWidth = .3; x.strokeRect(-b * .33 + 1.4, -h * .17 + 1.4, b * .66 - 2.8, h * .36 - 2.8); }
    let g = Math.min(h * .19, 17); x.font = g + 'px "UM Flink", cursive'; const br = x.measureText(t).width, platz = b * .58; if (br > platz) { g *= platz / br; x.font = g + 'px "UM Flink", cursive'; } x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = hell || /herzen/.test(Z.m) ? '#1c2b47' : '#f6ecd6'; x.globalAlpha = .93; x.fillText(t, 0, g * .33 + h * .01); x.globalAlpha = 1; V.male('B', C); V.beschrieben = true;
  }
  const drin = (p, c) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > c[1]) !== (p[j][1] > c[1]) && c[0] < (p[j][0] - p[i][0]) * (c[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  const feldname = $('.um-namensfeld input'); if (feldname) feldname.addEventListener('input', () => { name = feldname.value; anschrift(); if (V) V.zeichne(); });

  /* ---------- ohne 3D: Zeichnungen ---------- */
  function flach() { if (!mo) return; const f = freifeld(); $('.um-zeichnung').style.inset = [f[1], buehne.clientWidth - f[2], buehne.clientHeight - f[3], f[0]].map(x => Math.max(0, Math.round(x)) + 'px').join(' '); const s = falt ? nr : mo.schritte.length - 1, q = mo.schritte[s], P = W0.TFMuster.PAPIERE[farbname()], o = { px: 420, innen: P.innen || '#f3ead6', aussen: P.probe, dicke: 1.6 }, mm = Math.max(...mo.plan.staende.map((_, i) => { const k = S.kasten(mo, i); return Math.max(k[2] - k[0], k[3] - k[1]); })) * 1.06; $('.um-zeichnung').innerHTML = S.stand(mo, falt ? q.von : mo.schritte[0].bis, Object.assign({ mm }, o)) + S.stand(mo, !falt ? q.von : q.id === 'wende' ? mo.plan.staende.length - 1 : q.bis, Object.assign({ mm }, o)); }

  /* „In 3D mitfalten“ bei den Anleitungen: die eigene Auswahl bleibt, wenn sie zu dieser Faltung passt */
  let meins = null; wahl.addEventListener('change', () => { meins = null; });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.um-mit3d'); if (!b) return; const d = b.dataset; if (istBrief(d.a)) { briefFalten(d.a); return; } if (d.fest) { Z.w = d.w; Z.p = d.p; meins = null; } else if (meins) { Z.w = meins[0]; Z.p = meins[1]; } if (!rechne(d.a, inhalt(), papier()).ok) { meins = [Z.w, Z.p]; Z.w = d.w; Z.p = d.p; } Z.a = d.a; falt = false; listen(); falsch = null; geaendert(); if (mo) los(); });
  listen(); zeigeWahl(); W0.TFUmschlag = { briefFalten, Z, D, L, V: () => V, mo: () => mo, schritt, los, zurWahl, rechne, INHALTE, PAPIERE, GRENZE, gegend, mass, paar, zahl, masstext, nenn, option, inhalte, liesZahl, einheit, merke, zaehl, setze: o => { Object.assign(Z, o); listen(); falsch = null; geaendert(); } };
  const start = () => { (document.fonts && document.fonts.load ? Promise.all(['700 20px "UM Besley"', '20px "UM Zeichner"', '20px "UM Flink"'].map(f => document.fonts.load(f))).catch(() => { }) : Promise.resolve()).then(beginne); }; if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
})(window);
/* Truth Files, Briefumschlag falten: Druckvorlage in echter Größe. Rechnet aus Inhalt (a × b) und Blatt (W × H) den Zuschnitt (ein oder zwei Teile),
   legt ihn aufs Blatt und zeichnet ihn aus derselben Liste: als SVG für die Vorschau, als PDF mit echten Linien und als Schnittdatei. Alles in Millimetern, y nach oben. */
(function (W0) {
  'use strict';
  const luft = (x, y) => Math.abs(x - y) < 3 ? 6 : x > y ? 7 : 5, RAND = { i: 5, u: 6 }, SPALT = 6; /* Luft wie bei gekauften Umschlägen, der Länge nach etwas mehr (mindestens 1,4-mal so lang wie breit); Rand, den ein Drucker frei lässt; so viel bleibt die Rückseite unter der oberen Kante */

  /* ---------- Zuschnitt ---------- */
  /* Klappe mit runder Spitze über der oberen Kante y des Felds x…x+w */
  function klappe(x, y, w, f) { const m = x + w / 2, r = Math.min(13, f * .3), k = (w / 2) / f, dx = r * k * .92; return [['L', x + w - .6, y], ['L', x + w - 1.2, y + 1.2], ['L', m + dx, y + f - r * .72], ['C', m + dx * .42, y + f - r * .02, m - dx * .42, y + f - r * .02, m - dx, y + f - r * .72], ['L', x + 1.2, y + 1.2], ['L', x + .6, y]]; }
  /* ein Teil: Vorderseite, darüber die Klappe, darunter die Rückseite, links und rechts Klebelaschen. leim: Druckseite innen (Kleber auf der Rückseite), aussen: Druckseite außen (Kleber auf den Laschen) */
  function ganz(w, h, f, t) {
    const hb = h - SPALT, X = t, Y = hb, m = X + w / 2, r = X + w, U = [['M', X + .6, Y], ['L', X + 1.6, 3], ['C', X + 1.6, 1.2, X + 2.8, 0, X + 4.6, 0], ['L', X + w * .3, 0], ['C', X + w * .4, 0, X + w * .41, 7, m, 7], ['C', X + w * .59, 7, X + w * .6, 0, X + w * .7, 0], ['L', r - 4.6, 0], ['C', r - 2.8, 0, r - 1.6, 1.2, r - 1.6, 3], ['L', r - .6, Y],
      ['L', r, Y + 1.5], ['L', r + t, Y + 1.5 + t * .6], ['L', r + t, Y + h - 3 - t * .8], ['L', r, Y + h - 2.5]].concat(klappe(X, Y + h, w, f), [['L', X, Y + h - 2.5], ['L', X - t, Y + h - 3 - t * .8], ['L', X - t, Y + 1.5 + t * .6], ['L', X, Y + 1.5], ['Z']]);
    const innen = [[2.4, 5.2], [2.4, h - 11], [t - 2, h - 4.5 - t * .8], [t - 2, 3 + t * .6]], lasche = [[2, 5], [2, h - 11], [t - 2, h - 4.5 - t * .8], [t - 2, 4.5 + t * .6]];
    return { art: 'ganz', b: w + 2 * t, h: hb + h + f, t, f, umriss: U, feld: [X, Y, w, h], falz: [[X, Y, r, Y], [X, Y + 1.5, X, Y + h - 2.5], [r, Y + 1.5, r, Y + h - 2.5], [X, Y + h, r, Y + h]],
      leim: [innen.map(q => [X + q[0], Y - q[1]]), innen.map(q => [r - q[0], Y - q[1]])], aussen: [lasche.map(q => [X - q[0], Y + q[1]]), lasche.map(q => [r + q[0], Y + q[1]])] };
  }
  /* zwei Teile: Vorderseite mit Klappe und drei Laschen, dazu die Rückseite */
  function vorn(w, h, f, t) {
    const X = t, Y = t, r = X + w, U = [['M', X + 2, Y], ['L', X + 2 + t * .8, 0], ['L', r - 2 - t * .8, 0], ['L', r - 2, Y], ['L', r, Y + 2], ['L', r + t, Y + 2 + t * .8], ['L', r + t, Y + h - 3 - t * .8], ['L', r, Y + h - 2.5]].concat(klappe(X, Y + h, w, f), [['L', X, Y + h - 2.5], ['L', X - t, Y + h - 3 - t * .8], ['L', X - t, Y + 2 + t * .8], ['L', X, Y + 2], ['Z']]);
    const lasche = [[2, 6], [2, h - 11], [t - 2, h - 5 - t * .8], [t - 2, 4.5 + t * .8]];
    return { art: 'vorn', b: w + 2 * t, h: t + h + f, t, f, umriss: U, feld: [X, Y, w, h], falz: [[X + 2, Y, r - 2, Y], [X, Y + 2, X, Y + h - 2.5], [r, Y + 2, r, Y + h - 2.5], [X, Y + h, r, Y + h]], leim: [],
      aussen: [lasche.map(q => [X - q[0], Y + q[1]]), lasche.map(q => [r + q[0], Y + q[1]]), [[X + 6, Y - 1.6], [X + 4.5 + t * .8, 2], [r - 4.5 - t * .8, 2], [r - 6, Y - 1.6]]] };
  }
  function hinten(w, h, t) {
    const b = w - 1.2, hb = h - SPALT, m = b / 2, z = t - 3, U = [['M', 0, 0], ['L', b, 0], ['L', b, hb - 3], ['C', b, hb - 1.2, b - 1.2, hb, b - 3, hb], ['L', b * .7, hb], ['C', b * .6, hb, b * .59, hb - 7, m, hb - 7], ['C', b * .41, hb - 7, b * .4, hb, b * .3, hb], ['L', 3, hb], ['C', 1.2, hb, 0, hb - 1.2, 0, hb - 3], ['Z']];
    return { art: 'hinten', b, h: hb, t, f: 0, umriss: U, feld: [0, 0, b, hb], falz: [], aussen: [], leim: [[[3.5, 1.5], [3.5 + z, 1.5 + z], [b - 3.5 - z, 1.5 + z], [b - 3.5, 1.5]], [[1.5, 4.5], [1.5 + z, 4.5 + z], [1.5 + z, hb - 9 - z * .6], [1.5, hb - 9]], [[b - 1.5, 4.5], [b - 1.5 - z, 4.5 + z], [b - 1.5 - z, hb - 9 - z * .6], [b - 1.5, hb - 9]]] };
  }

  /* ---------- Aufs Blatt legen ---------- */
  /* Teil T an Ort x, y; d = eine Vierteldrehung, damit breite Teile aufs hohe Blatt passen */
  const ort = (T, x, y, d) => ({ T, x, y, d, p: q => d ? [x + T.h - q[1], y + q[0]] : [x + q[0], y + q[1]] });
  function lege(T, W, H, r) {
    let best = null; [0, 1].forEach(d => { const b = d ? T.h : T.b, h = d ? T.b : T.h, g = 5, sp = Math.min(2, Math.floor((W - 2 * r + g) / (b + g))), ze = Math.min(3, Math.floor((H - 2 * r + g) / (h + g))), n = sp * ze; if (n > 0 && (!best || n > best.n)) best = { n, d, sp, ze, b, h, g }; }); if (!best) return null;
    const R = [], q = best, bb = q.sp * (q.b + q.g) - q.g, hh = q.ze * (q.h + q.g) - q.g, x0 = (W - bb) / 2, y0 = Math.max(r, Math.min(H - r - hh, (H - hh) * .62)); for (let j = 0; j < q.ze; j++) for (let i = 0; i < q.sp; i++) R.push(ort(T, x0 + i * (q.b + q.g), y0 + j * (q.h + q.g), q.d)); return R;
  }
  const klapplang = h => Math.max(30, Math.min(64, h * .5));
  /* a, b: Inhalt; W, H: Blatt. Zuerst ein Teil (bei kleinen Umschlägen mehrere je Blatt), sonst zwei Teile, sonst null */
  function rechne(a, b, W, H, gegend) {
    if (b > a) { const c = a; a = b; b = c; } const r = RAND[gegend === 'u' ? 'u' : 'i'], w = a + luft(a, b), h = b + luft(b, a); if (W > H) { const c = W; W = H; H = c; }
    const f0 = klapplang(h); let S = null, teile = 1;
    for (const t of [13, 11]) for (let f = f0; f >= 30 && !S; f -= 1) { const q = lege(ganz(w, h, f, t), W, H, r); if (q) S = [q]; }
    if (!S) { teile = 2; for (const t of [13, 11]) for (let f = f0; f >= 30 && !S; f -= 1) { const A = lege(vorn(w, h, f, t), W, H, r), B = lege(hinten(w, h, t), W, H, r); if (A && B) S = [[A[0]], [B[0]]]; } }
    if (!S) return null;
    if (teile === 2) S = S.map(q => { const o = q[0], bb = o.d ? o.T.h : o.T.b, hh = o.d ? o.T.b : o.T.h; return [ort(o.T, (W - bb) / 2, Math.max(r, Math.min(H - r - hh, (H - hh) * .62)), o.d)]; });
    return { seiten: S.map(q => ({ stuecke: q })), W, H, r, fertig: [w, h], teile, anzahl: teile === 1 ? S[0].length : 1, inhalt: [a, b] };
  }

  /* ---------- freie Stellen für Anleitung und Kontrolllinie ---------- */
  const flach = U => { const R = []; let p = null; U.forEach(c => { if (c[0] === 'M' || c[0] === 'L') R.push(p = [c[1], c[2]]); else if (c[0] === 'C') { for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; R.push([u * u * u * p[0] + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t * t * t * c[5], u * u * u * p[1] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6]]); } p = [c[5], c[6]]; } }); return R; };
  const drin = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  function karte(V, S) {
    const z = 2, n = Math.floor((V.W - 2 * V.r) / z), m = Math.floor((V.H - 2 * V.r) / z), F = new Uint8Array(n * m), P = S.stuecke.map(s => flach(s.T.umriss).map(s.p)), nah = 2.6;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = V.r + (i + .5) * z, y = V.r + (j + .5) * z; if (P.some(p => [[0, 0], [nah, 0], [-nah, 0], [0, nah], [0, -nah]].some(o => drin(p, x + o[0], y + o[1])))) F[j * n + i] = 1; }
    return { z, frei(b, h) { const I = new Int32Array((n + 1) * (m + 1)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) I[(j + 1) * (n + 1) + i + 1] = F[j * n + i] + I[j * (n + 1) + i + 1] + I[(j + 1) * (n + 1) + i] - I[j * (n + 1) + i]; const B = Math.ceil(b / z), C = Math.ceil(h / z); for (let j = 0; j + C <= m; j++) for (let i = 0; i + B <= n; i++) if (!(I[(j + C) * (n + 1) + i + B] - I[j * (n + 1) + i + B] - I[(j + C) * (n + 1) + i] + I[j * (n + 1) + i])) return [i, j, B, C]; return null; }, nimm(q) { for (let j = q[1]; j < Math.min(m, q[1] + q[3] + 1); j++) for (let i = q[0]; i < Math.min(n, q[0] + q[2] + 1); i++) F[j * n + i] = 1; } };
  }

  /* ---------- Schrift im PDF: F1 Helvetica, F2 Helvetica fett, F3 Courier; Breiten in Tausendsteln ---------- */
  const BR = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number), BS = { 'ß': 611, '«': 556, '»': 556, '“': 333, '”': 333, '„': 333, '’': 222, '–': 556, '×': 584, '½': 834, '¼': 834, '¾': 834, '¿': 611, '¡': 333, '€': 556, 'œ': 944, '°': 400, 'º': 365 };
  const FETT = '722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611'.split(' ').map(Number);
  const WIN = { '€': 128, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, 'œ': 156, 'Œ': 140 }, ACHT = { '⅛': '1/8', '⅜': '3/8', '⅝': '5/8', '⅞': '7/8' };
  const sauber = t => String(t).replace(/[⅛⅜⅝⅞]/g, (c, i, s) => (/\d/.test(s[i - 1] || '') ? ' ' : '') + ACHT[c]).replace(/\u2060/g, '').replace(/[\u202f\u00a0]/g, ' ').replace(/\u2212/g, '-');
  const breit = (t, g, f) => { let s = 0; for (const c of sauber(t)) { const k = c.normalize('NFD').charCodeAt(0); s += f === 'F3' ? 600 : f === 'F2' && k > 64 && k < 91 ? FETT[k - 65] : BS[c] || (BR[k - 32] || 556) * (f === 'F2' ? 1.06 : 1); } return s / 1000 * g * .352778; };
  const winansi = t => { let r = ''; for (const c of sauber(t)) { let k = WIN[c] || c.charCodeAt(0); if (k > 255) k = 63; r += c === '(' || c === ')' || c === '\\' ? '\\' + c : k < 127 ? c : '\\' + ('00' + k.toString(8)).slice(-3); } return r; };
  function umbruch(t, g, b, f) { const W = String(t).replace(/([\d½¼¾⅛⅜⅝⅞]) ?× ?(?=[\d½¼¾⅛⅜⅝⅞])/g, '$1\u00a0×\u00a0').replace(/([\d½¼¾⅛⅜⅝⅞]) (?=(cm|mm|in|pulg)(?![a-z]))/g, '$1\u00a0').split(' '), R = []; let z = ''; W.forEach(w => { const q = z ? z + ' ' + w : w; if (z && breit(q, g, f) > b) { R.push(z); z = w; } else z = q; }); if (z) R.push(z); return R.map(sauber); }

  /* ---------- Was auf dem Blatt steht ---------- */
  const SW = { sicher: [.36, .55, .74], herzen: [.78, .22, .2], linie: [.07, .25, .42], falz: [.62, .66, .7], leim: [.45, .55, .64], text: [.12, .2, .28], rot: [.64, .11, .1], grau: [.22, .22, .25] };
  const T = (x, y, s, g, f, c, a) => ({ t: 'x', x, y, s, g, f: f || 'F1', c: c || SW.text, a }), L = (x0, y0, x1, y1, w, c) => ({ t: 'l', x0, y0, x1, y1, w: w || .25, c: c || SW.grau }), G = (m, i) => ({ t: 'g', m, i });
  /* Formular „Beweismittel“: vorn die Felder, hinten die Kette der Übergaben, auf der Klappe die Siegelzeile. B = Wörter */
  function zeile(x0, x1, y, felder, g) { const R = [], n = felder.length, br = (x1 - x0 - (n - 1) * 4) / n; felder.forEach((q, i) => { const x = x0 + i * (br + 4), l = breit(q, g, 'F3'); R.push(T(x, y, q, g, 'F3', SW.grau)); if (x + l + 6 < x + br) R.push(L(x + l + 1.6, y - .8, x + br, y - .8)); }); return R; }
  function formVorn(q, B) {
    const [X, Y, w, h] = q, m = Math.max(5, Math.min(9, w * .05)), x0 = X + m, x1 = X + w - m, g = Math.min(34, (w - 2 * m) * .62 / breit(B.titel, 1, 'F2'), h * .3), kopf = g * .254, R = []; let y = Y + h - m - kopf + 1; R.push(T(x0, y, B.titel, g, 'F2', SW.rot)); y -= 3.2; R.push(L(x0, y, x1, y, 1.1, SW.rot)); const unten = Y + m - 1, platz = y - unten;
    const zeilen = [[B.akte, B.stueck], [B.was], [B.ort], [B.datum, B.zeit], [B.wer]]; if (platz / 5 < 6.8) zeilen.splice(2, 1); const mehr = Math.max(0, Math.min(4, Math.floor(platz / 12) - zeilen.length)), n = zeilen.length + mehr, s = Math.min(13, platz / n), gz = Math.max(8, Math.min(11, w * .055)); zeilen.forEach((z, i) => { y -= s; zeile(x0, x1, y, z, gz).forEach(k => R.push(k)); if (i === 1) for (let j = 0; j < mehr; j++) { y -= s; R.push(L(x0, y - .8, x1, y - .8)); } }); return R;
  }
  function formHinten(w, h, f, B) { /* Ursprung unten links auf der Rückseite, von hinten gesehen */
    const m = Math.max(5, Math.min(9, w * .05)), oben = h - f - 5, R = [], x = [m, m + (w - 2 * m) * .36, m + (w - 2 * m) * .72, w - m]; let y = Math.min(oben, m + 9 + 8.5 * 5) - 3; if (y < m + 15) return R; R.push(T(m, y, B.kette, 10, 'F2', SW.rot)); y -= 2; const y0 = y; R.push(L(m, y, w - m, y, .5)); y -= 4; [B.von, B.an, B.wann].forEach((k, i) => R.push(T(x[i] + 1.4, y, k, Math.min(8, 8 * (x[i + 1] - x[i] - 2.6) / breit(k, 8, 'F3')), 'F3', SW.grau))); y -= 1.6; R.push(L(m, y, w - m, y)); while (y - 8 > m - 1.5) { y -= 8; R.push(L(m, y, w - m, y)); } x.forEach(k => R.push(L(k, y0, k, y))); return R;
  }
  function formKlappe(w, f, B) { /* Ursprung oben links, wenn die Klappe zu ist; nach unten negativ */
    const R = [], b = d => w * (1 - d / f) * .84, d1 = 7.5, d2 = Math.min(17, f * .5); R.push(T(w / 2, -d1, B.siegel, 9, 'F2', SW.rot, 'm')); const k = b(d2), x0 = (w - k) / 2; zeile(x0, x0 + k, -d2, k > 78 ? [B.datum, B.zeichen] : [B.zeichen], 8).forEach(q => R.push(q)); return R;
  }
  /* Blöcke neben dem Zuschnitt: Kontrolllinie mit Adresse, kurze Anleitung. Q = { titel, schritte: […], hundert, linie, adresse, beweis }; muster 'beweis' = Druckseite außen */
  function beschrifte(V, Q, zoll, muster) {
    const lang = zoll ? 50.8 : 50, aussen = muster === 'beweis'; V.aussen = aussen; V.muster = muster && muster !== 'ohne' ? muster : ''; V.seiten.forEach((S, s) => {
      const F = karte(V, S); S.bloecke = []; S.stuecke.forEach(st => { st.extra = []; if (!aussen || !Q.beweis) return; const q = st.T, [X, Y, w, h] = q.feld, B = Q.beweis; if (q.art === 'hinten') st.extra.push(G([1, 0, 0, 1, 0, 0], formHinten(w, V.fertig[1], V.seiten[0].stuecke[0].T.f, B))); else { st.extra.push(G([1, 0, 0, 1, 0, 0], formVorn(q.feld, B)), G([-1, 0, 0, -1, X + w, Y + h], formKlappe(w, q.f, B))); if (q.art === 'ganz') st.extra.push(G([-1, 0, 0, -1, X + w, Y], formHinten(w, h, q.f, B))); } });
      const setz = (bau, breiten) => { for (const b of breiten) { const q = bau(b); for (const d of [0, 1]) { const o = F.frei(d ? q.h : q.b, d ? q.b : q.h); if (o) { F.nimm(o); const x = V.r + o[0] * F.z, y = V.r + o[1] * F.z; S.bloecke.push(d ? G([0, 1, -1, 0, x + q.h, y], q.i) : G([1, 0, 0, 1, x, y], q.i)); return true; } } } return false; };
      const fertig = (Z, b, y) => ({ b: b + 1, h: y, i: Z.map(k => Object.assign(k, k.t === 'l' ? { y0: y - k.y0, y1: y - k.y1 } : { y: y - k.y })) }), titel = Q.titel + (V.seiten.length > 1 ? ' (' + (s + 1) + '/' + V.seiten.length + ')' : '');
      const messlinie = (Z, y) => { [[0, y, lang, y], [0, y - 1.5, 0, y + 1.5], [lang, y - 1.5, lang, y + 1.5]].forEach(k => Z.push(L(k[0], k[1], k[2], k[3], .3, SW.linie))); };
      const kontrolle = k => b => { const Z = []; let y = 0; const rein = (t, f, g) => umbruch(t, g, b, f).forEach(z => { y += g * .44; Z.push(T(0, y, z, g, f)); }); rein(titel, 'F2', 9.5 * k); rein(Q.hundert, 'F1', 8 * k); y += 4; messlinie(Z, y); y += 1; rein(Q.linie, 'F1', 8 * k); y += 1; rein(Q.adresse, 'F1', 7.5 * k); return fertig(Z, b, y + 1.5); };
      const schritte = k => b => { const Z = []; let y = 0; Q.schritte.forEach((t, i) => { umbruch(t, 8 * k, b - 5).forEach((z, j) => { y += 3.6 * k; if (!j) Z.push(T(0, y, String(i + 1), 8 * k, 'F2')); Z.push(T(4.6, y, z, 8 * k)); }); y += .9; }); return fertig(Z, b, y + 1); };
      if (!setz(kontrolle(1), [84, 66, 56]) && !setz(kontrolle(.88), [76, 60, 51])) { /* kein Platz daneben: auf die Laschen, dort verschwindet beides im Umschlag */
        const st = S.stuecke[0], q = st.T, [X, Y, w, h] = q.feld, t = q.t, u = Y + 5 + t * .8, lg = Math.max(lang, h - 10.8 - t * 1.6), Z = [T(0, t - 3.6, Q.hundert, 7), T(0, t - 9.4, Q.linie, 7)]; messlinie(Z, t - 6.1); const weiss = (i, b) => [{ t: 'r', x: -1.2, y: 1, b: b + 2.4, h: t - 1.8 }].concat(i), br = Math.max(lang, ...[Q.hundert, Q.linie].map(k => breit(k, 7)));
        st.extra.push(G([0, 1, -1, 0, X, u], weiss(Z, br)), G([0, 1, -1, 0, X + w + t, u], ((g, f) => { while (g > 5 && (f = umbruch(titel, g, lg, 'F2')).length > 2) g -= .25; const a = f.map((z, i) => T(0, t - 4.2 - i * 3.3, z, g, 'F2')); a.push(T(0, t - 4.9 - f.length * 3.3, Q.adresse, 7)); return weiss(a, Math.max(...f.map(z => breit(z, g, 'F2')), breit(Q.adresse, 7))); })(8))); }
      if (!s) setz(schritte(1), [92, 74, 60, 50]) || setz(schritte(.9), [84, 68, 54, 46]);
    }); return V;
  }
  const herz = s => [['M', 0, -.5 * s], ['C', -.16 * s, -.3 * s, -.52 * s, -.08 * s, -.5 * s, .22 * s], ['C', -.48 * s, .52 * s, -.12 * s, .56 * s, 0, .26 * s], ['C', .12 * s, .56 * s, .48 * s, .52 * s, .5 * s, .22 * s], ['C', .52 * s, -.08 * s, .16 * s, -.3 * s, 0, -.5 * s]];
  const schraff = P => { const x0 = Math.min(...P.map(q => q[0])), x1 = Math.max(...P.map(q => q[0])), y0 = Math.min(...P.map(q => q[1])), y1 = Math.max(...P.map(q => q[1])), R = []; for (let c = x0 - y1; c < x1 - y0; c += 2.2) { const S = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], u = a[0] - a[1] - c, v = b[0] - b[1] - c; if ((u > 0) !== (v > 0)) { const t = u / (u - v); S.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); S.sort((a, b) => a[0] - b[0]); for (let i = 0; i + 1 < S.length; i += 2) R.push([S[i], S[i + 1]]); } return R; };
  const vieleck = P => P.map((q, i) => [i ? 'L' : 'M', q[0], q[1]]).concat([['Z']]), lage = st => st.d ? [0, 1, -1, 0, st.x + st.T.h, st.y] : [1, 0, 0, 1, st.x, st.y];

  /* ---------- PDF ---------- */
  const z2 = x => { const s = x.toFixed(2); return s.replace(/\.?0+$/, '') || '0'; };
  function pdf(V, o) {
    o = o || {}; const PT = 72 / 25.4, obj = [], neu = s => (obj.push(s), obj.length), farbe = (c, a) => c.map(z2).join(' ') + (a ? ' RG\n' : ' rg\n');
    const weg = (U, p) => U.map(c => c[0] === 'Z' ? 'h' : c[0] === 'C' ? [1, 3, 5].map(i => p([c[i], c[i + 1]]).map(z2).join(' ')).join(' ') + ' c' : p([c[1], c[2]]).map(z2).join(' ') + (c[0] === 'M' ? ' m' : ' l')).join('\n') + '\n';
    const strom = (s, kopf) => neu(`<<${kopf || ''}/Length ${s.length}>>\nstream\n${s}\nendstream`), info = neu(`<</Title (${winansi(o.titel || '')})/Creator (truthfiles.app)/Producer (truthfiles.app)>>`), schrift = ['Helvetica', 'Helvetica-Bold', 'Courier'].map((n, i) => `/F${i + 1} ${neu(`<</Type/Font/Subtype/Type1/BaseFont/${n}/Encoding/WinAnsiEncoding>>`)} 0 R`).join('');
    const teile = I => I.map(k => k.t === 'g' ? `q ${k.m.map(z2).join(' ')} cm\n${teile(k.i)}Q\n` : k.t === 'l' ? `${z2(k.w)} w ${farbe(k.c, 1)}${z2(k.x0)} ${z2(k.y0)} m ${z2(k.x1)} ${z2(k.y1)} l S\n` : k.t === 'r' ? `1 1 1 rg ${[k.x, k.y, k.b, k.h].map(z2).join(' ')} re f\n` : `${farbe(k.c)}BT /${k.f} ${z2(k.g * .352778)} Tf ${z2(k.x - (k.a === 'm' ? breit(k.s, k.g, k.f) / 2 : 0))} ${z2(k.y)} Td (${winansi(k.s)}) Tj ET\n`).join('');
    let muster = ''; if (V.muster === 'sicher') { let s = '.3 w ' + farbe(SW.sicher, 1) + '0 0 m\n'; for (let x = 0; x < 470; x += 7) s += `${z2(x + 1.75)} 1.3 ${z2(x + 1.75)} 1.3 ${z2(x + 3.5)} 0 c ${z2(x + 5.25)} -1.3 ${z2(x + 5.25)} -1.3 ${x + 7} 0 c\n`; muster = `/XObject<</X0 ${strom(s + 'S', '/Type/XObject/Subtype/Form/BBox[-1 -2 480 2]')} 0 R>>`; }
    if (V.muster === 'herzen') muster = `/XObject<</X0 ${strom(farbe(SW.herzen) + weg(herz(4.6), q => q) + 'f', '/Type/XObject/Subtype/Form/BBox[-3 -3 3 3]')} 0 R>>`;
    const eltern = obj.length + 2 * V.seiten.length + 1, kids = [];
    V.seiten.forEach(S => {
      let s = `${PT.toFixed(6)} 0 0 ${PT.toFixed(6)} 0 0 cm\n1 j 1 J\n`;
      S.stuecke.forEach(st => {
        const T = st.T, p = st.p, gerade = (a, b) => { const q = p(a), r = p(b); return `${z2(q[0])} ${z2(q[1])} m ${z2(r[0])} ${z2(r[1])} l\n`; };
        if (muster) {
          const k = flach(T.umriss).map(p), x0 = Math.min(...k.map(q => q[0])), x1 = Math.max(...k.map(q => q[0])), y0 = Math.min(...k.map(q => q[1])), y1 = Math.max(...k.map(q => q[1])); s += 'q\n' + weg(T.umriss, p) + 'W n\n'; let i = 0;
          if (V.muster === 'sicher') for (let y = y0; y < y1 + 2; y += 1.9) s += `q 1 0 0 1 ${z2(x0 - 7 + (i++ % 2) * 3.5)} ${z2(y)} cm /X0 Do Q\n`; else for (let y = y0 + 3; y < y1 + 4; y += 8) { for (let x = x0 - 2 + (i % 2) * 6; x < x1 + 4; x += 12) s += `q 1 0 0 1 ${z2(x)} ${z2(y)} cm /X0 Do Q\n`; i++; }
          s += 'Q\n';
        }
        s += '.18 w ' + farbe(SW.leim, 1); (V.aussen ? T.aussen : T.leim).forEach(P => { if (muster) s += '1 1 1 rg\n' + weg(vieleck(P), p) + 'f\n'; schraff(P).forEach(l => { s += gerade(l[0], l[1]); }); s += 'S\n' + weg(vieleck(P), p) + 'S\n'; });
        if (T.falz.length) { s += (V.aussen ? '.22 w ' + farbe(SW.falz, 1) : '.32 w ' + farbe(SW.linie, 1)) + '[2.6 1.7] 0 d\n'; T.falz.forEach(l => { s += gerade([l[0], l[1]], [l[2], l[3]]); }); s += 'S\n[] 0 d\n'; } s += '.4 w ' + farbe(SW.linie, 1) + weg(T.umriss, p) + 'S\n';
        if (st.extra && st.extra.length) s += teile([G(lage(st), st.extra)]);
      });
      s += teile(S.bloecke || []); const c = strom(s); kids.push(neu(`<</Type/Page/Parent ${eltern} 0 R/MediaBox[0 0 ${z2(V.W * PT)} ${z2(V.H * PT)}]/Resources<</Font<<${schrift}>>${muster}>>/Contents ${c} 0 R>>`));
    });
    neu(`<</Type/Pages/Count ${kids.length}/Kids[${kids.map(k => k + ' 0 R').join(' ')}]>>`); const wurzel = neu(`<</Type/Catalog/Pages ${eltern} 0 R/ViewerPreferences<</PrintScaling/None/DisplayDocTitle true>>/Lang(${o.sprache || 'de'})>>`);
    let t = '%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n'; const ab = []; obj.forEach((q, i) => { ab.push(t.length); t += `${i + 1} 0 obj\n${q}\nendobj\n`; }); const x = t.length; t += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n` + ab.map(a => ('000000000' + a).slice(-10) + ' 00000 n \n').join('') + `trailer\n<</Size ${obj.length + 1}/Root ${wurzel} 0 R/Info ${info} 0 R>>\nstartxref\n${x}\n%%EOF\n`;
    const B = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) B[i] = t.charCodeAt(i) & 255; return B;
  }

  /* ---------- SVG ---------- */
  const hex = c => '#' + c.map(v => ('0' + Math.round(v * 255).toString(16)).slice(-2)).join(''), esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  /* Vorschau eines Blatts; masse = [waagerecht, senkrecht] als fertiger Text, steht wie in einer Werkzeichnung neben dem Blatt */
  function svg(V, s, o) {
    o = o || {}; const S = V.seiten[s], H = V.H, f = q => z2(q[0]) + ' ' + z2(H - q[1]), d = (U, p) => U.map(c => c[0] === 'Z' ? 'Z' : c[0] === 'C' ? 'C' + [1, 3, 5].map(i => f(p([c[i], c[i + 1]]))).join(' ') : c[0] + f(p([c[1], c[2]]))).join(''), id = (o.id || 'um-v') + s; let r = '';
    const FAM = { F1: '', F2: ' font-weight="700"', F3: ' font-family="Courier New,Courier,monospace"' }, teile = I => I.map(k => k.t === 'g' ? `<g transform="matrix(${[k.m[0], -k.m[1], -k.m[2], k.m[3], k.m[4], -k.m[5]].map(z2).join(' ')})">${teile(k.i)}</g>` : k.t === 'l' ? `<path d="M${z2(k.x0)} ${z2(-k.y0)}L${z2(k.x1)} ${z2(-k.y1)}" stroke="${hex(k.c)}" stroke-width="${z2(k.w)}"/>` : k.t === 'r' ? `<path d="M${z2(k.x)} ${z2(-k.y)}v${z2(-k.h)}h${z2(k.b)}v${z2(k.h)}z" fill="#fff"/>` : `<text x="${z2(k.x)}" y="${z2(-k.y)}" font-size="${z2(k.g * .352778)}"${FAM[k.f]}${k.a === 'm' ? ' text-anchor="middle"' : ''} fill="${hex(k.c)}">${esc(k.s)}</text>`).join('');
    if (V.muster === 'sicher') r += `<defs><pattern id="${id}" width="7" height="3.8" patternUnits="userSpaceOnUse"><path d="M0 1Q1.750-.6 3.500 1T7 1M-3.500 2.900Q-1.750 1.300 0 2.900T3.500 2.900 7 2.900" fill="none" stroke="${hex(SW.sicher)}" stroke-width=".3"/></pattern></defs>`;
    if (V.muster === 'herzen') r += `<defs><pattern id="${id}" width="12" height="16" patternUnits="userSpaceOnUse">${[[3, 4], [9, 12]].map(q => `<path d="${herz(4.6).map(c => c[0] === 'C' ? 'C' + [1, 3, 5].map(i => z2(q[0] + c[i]) + ' ' + z2(q[1] - c[i + 1])).join(' ') : c[0] + z2(q[0] + c[1]) + ' ' + z2(q[1] - c[2])).join('')}" fill="${hex(SW.herzen)}"/>`).join('')}</pattern></defs>`;
    r += `<path class="blatt" d="M0 0h${z2(V.W)}v${z2(H)}H0z"/>`;
    S.stuecke.forEach(st => {
      const T = st.T, p = st.p; r += `<path class="teil" d="${d(T.umriss, p)}"${V.muster === 'sicher' || V.muster === 'herzen' ? ` style="fill:url(#${id})"` : ''}/>`;
      (V.aussen ? T.aussen : T.leim).forEach(P => { r += `<path class="leim" d="${d(vieleck(P), p)}"/><path class="schraff" d="${schraff(P).map(l => 'M' + f(p(l[0])) + 'L' + f(p(l[1]))).join('')}"/>`; });
      if (T.falz.length) r += `<path class="falz" d="${T.falz.map(l => 'M' + f(p([l[0], l[1]])) + 'L' + f(p([l[2], l[3]]))).join('')}"/>`; r += `<path class="schnitt" d="${d(T.umriss, p)}"/>`;
      if (st.extra && st.extra.length) r += `<g transform="translate(0 ${z2(H)})">${teile([G(lage(st), st.extra)])}</g>`;
    });
    if (S.bloecke && S.bloecke.length) r += `<g transform="translate(0 ${z2(H)})">${teile(S.bloecke)}</g>`;
    let kasten = [0, 0, V.W, H]; if (o.masse) { /* Maßlinien oberhalb und links vom Blatt, an den Kanten der Vorderseite */
      const st = S.stuecke[0], q = st.T.feld, a = st.p([q[0], q[1]]), b = st.p([q[0] + q[2], q[1] + q[3]]), x = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], y = [H - Math.max(a[1], b[1]), H - Math.min(a[1], b[1])], e = 9, M = st.d ? [o.masse[1], o.masse[0]] : o.masse; kasten = [-26, -24, V.W + 27, H + 25];
      r += `<path class="mass" d="M${z2(x[0])} ${-e}H${z2(x[1])}M${z2(x[0])} ${-e - 4}V-1M${z2(x[1])} ${-e - 4}V-1M${-e} ${z2(y[0])}V${z2(y[1])}M${-e - 4} ${z2(y[0])}H-1M${-e - 4} ${z2(y[1])}H-1"/><path class="spitze" d="M${z2(x[0])} ${-e}l5-1.700v3.400zM${z2(x[1])} ${-e}l-5-1.700v3.400zM${-e} ${z2(y[0])}l-1.700 5h3.400zM${-e} ${z2(y[1])}l-1.700-5h3.400z"/><text class="zahl" x="${z2((x[0] + x[1]) / 2)}" y="${-e - 3}" text-anchor="middle">${esc(M[0])}</text><text class="zahl" transform="translate(${-e - 3} ${z2((y[0] + y[1]) / 2)}) rotate(-90)" text-anchor="middle">${esc(M[1])}</text>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${kasten.map(z2).join(' ')}"${o.klasse ? ` class="${o.klasse}"` : ''} role="img" aria-label="${esc(o.alt || '')}">${r}</svg>`;
  }
  /* Schnittdatei für Schneideplotter: rot schneiden, blau falzen, ohne Blatt und ohne Schrift; ab 29 cm Kantenlänge in zwei Teilen nebeneinander */
  function schnittdatei(a, b) {
    if (b > a) { const c = a; a = b; b = c; } const w = a + luft(a, b), h = b + luft(b, a), f = klapplang(h); let S = [ganz(w, h, f, 13)]; if (S[0].h > 290 || S[0].b > 290) S = [vorn(w, h, f, 13), hinten(w, h, 13)]; let x = 0; const H = Math.max(...S.map(T => T.h)), O = S.map(T => { const q = ort(T, x, 0, 0); x += T.b + 6; return q; }), B = x - 6, e = 1;
    const g = q => z2(q[0] + e) + ' ' + z2(H + e - q[1]), d = (U, p) => U.map(c => c[0] === 'Z' ? 'Z' : c[0] === 'C' ? 'C' + [1, 3, 5].map(i => g(p([c[i], c[i + 1]]))).join(' ') : c[0] + g(p([c[1], c[2]]))).join('');
    return { b: B, h: H, teile: S.length, svg: `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${z2(B + 2 * e)}mm" height="${z2(H + 2 * e)}mm" viewBox="0 0 ${z2(B + 2 * e)} ${z2(H + 2 * e)}"><g id="cut" fill="none" stroke="#ff0000" stroke-width=".25">${O.map(s => `<path d="${d(s.T.umriss, s.p)}"/>`).join('')}</g><g id="score" fill="none" stroke="#0000ff" stroke-width=".25">${O.map(s => s.T.falz.map(l => `<path d="M${g(s.p([l[0], l[1]]))}L${g(s.p([l[2], l[3]]))}"/>`).join('')).join('')}</g></svg>\n` };
  }

  /* ---------- für Seite und Bauprogramm gemeinsam ---------- */
  const ACHTEL = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'], NB = '\u00a0', fuelle = (t, o) => t.replace(/\{(\w+)\}/g, (x, k) => o[k] == null ? x : o[k]);
  /* Maß als Text: Zentimeter auf eine Stelle, Zoll auf Achtel. ui = { cm, zoll, komma } */
  const zahl = (mm, zoll, ui) => { if (zoll) { const a = Math.max(1, Math.round(mm / 25.4 * 8)), g = a >> 3, r = a & 7; return (g || !r ? String(g) : '') + ACHTEL[r]; } return String(Math.round(mm) / 10).replace('.', ui.komma); }, mass = (mm, zoll, ui) => zahl(mm, zoll, ui) + NB + (zoll ? ui.zoll : ui.cm);
  /* rechnen und beschriften in einem: T = Textteil „vorl“, o = { b, h, W, H, gegend, was, zoll, muster } */
  function blatt(T, o) {
    const r = rechne(o.b, o.h, o.W, o.H, o.gegend); if (!r) return null; const m = o.muster || 'ohne', aussen = m === 'beweis', B = T.blatt; r.titel = fuelle(aussen ? T.titel_beweis : T.titel, { was: o.was }); r.was = o.was;
    return beschrifte(r, { titel: r.titel, schritte: B[(aussen ? 'aussen' : 'innen') + r.teile], hundert: B.hundert, linie: o.zoll ? B.linie_in : B.linie_cm, adresse: B.adresse, beweis: T.beweis }, o.zoll, m);
  }
  /* Vorschau aller Blätter als HTML; die Prozentwerte sagen dem Stylesheet, wo im Bild das Papier liegt */
  const bilder = (r, T, zoll, ui) => r.seiten.map((s, i) => { const f = s.stuecke[0].T.feld, p = (x, g) => (x / g * 100).toFixed(2) + '%'; return `<div class="um-blatt" style="--l:${p(26, r.W + 27)};--o:${p(24, r.H + 25)};--r:${p(1, r.W + 27)};--u:${p(1, r.H + 25)}">${svg(r, i, { masse: [mass(f[2], zoll, ui), mass(f[3], zoll, ui)], alt: fuelle(T.vorschau, { was: r.was }) })}</div>`; }).join('');

  const A = { rechne, beschrifte, pdf, svg, schnittdatei, breit, luft, blatt, bilder, mass, zahl, fuelle };
  if (typeof module === 'object' && module.exports) module.exports = A; else W0.TFVorlage = A;
})(typeof window === 'object' ? window : globalThis);
/* Truth Files, Briefumschlag falten: Abschnitt „Vorlage zum Ausdrucken“. Auswahl, Vorschau auf der Blaupause, PDF in echter Größe, Datei für Schneideplotter. Gerechnet wird in vorlage.js */
(function (W0) {
  'use strict';
  const U = W0.TFUmschlag, V = W0.TFVorlage, ort = document.querySelector('.um-vorlage'); if (!U || !V || !ort) return;
  const Z = U.Z, D = U.D, T = D.vorl, $ = q => ort.querySelector(q), $$ = q => Array.from(ort.querySelectorAll(q)), ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, u = U.gegend === 'u', DRUCKER = ['a4', 'a3', 'letter', 'legal', 'tabloid'];
  const was = $('#um-vwas'), pap = $('#um-vpapier'), eigen = $('.um-eigen'), urteil = $('.um-urteil'), wort = $('.um-druckwort'), blaetter = $('.um-blaetter'), pdf = $('.um-pdf'), schnitt = $('.um-schnitt'), status = $('.um-svgda'), stufen = $('.um-vlschritte');
  const zoll = () => Z.e === 'in', masz = mm => V.mass(mm, zoll(), D.ui), bh = (b, h) => V.zahl(b, zoll(), D.ui) + '\u00a0×\u00a0' + masz(h);
  let jetzt = null, falsch = null, uhr = 0, bild = '', da = false, datei = false;

  /* ---------- was gerade gilt ---------- */
  /* leer heißt: wie oben gewählt. Wer oben noch nichts gewählt hat, sieht einen Umschlag, der auf ein einziges Blatt passt */
  function inhalt() {
    const k = Z.vw || (Z.w === (u ? 'us57' : 'a6') ? (u && D.namen.usa2 ? 'usa2' : 'a6') : Z.w), q = U.INHALTE.find(x => x[0] === k && D.namen[x[0]]);
    return q ? { k, b: q[1], h: q[2], was: U.nenn(q) } : Z.vw ? { k: 'eigen', b: Z.vb, h: Z.vh, was: U.masstext(Z.vb, Z.vh) } : { k: 'eigen', b: Z.wb, h: Z.wh, was: U.masstext(Z.wb, Z.wh) };
  }
  const blatt = k => U.PAPIERE.find(x => x[0] === k), papier = () => { const q = blatt(Z.vp || (u ? 'letter' : 'a4')) || blatt('a4'); return { k: q[0], W: q[1], H: q[2], gegend: q[3] }; };
  const baue = (w, p) => V.blatt(T, { b: w.b, h: w.h, W: p.W, H: p.H, gegend: p.gegend, was: w.was, zoll: zoll(), muster: Z.vd });

  /* ---------- Auswahl und Ergebnis ---------- */
  function listen() {
    U.inhalte(was); pap.textContent = ''; DRUCKER.filter(k => D.papiere[k]).map(blatt).sort((a, b) => (b[3] === U.gegend) - (a[3] === U.gegend)).forEach(x => pap.append(U.option(x[0], D.papiere[x[0]] + ', ' + U.paar(x[1], x[2]))));
    const w = inhalt(); was.value = w.k; pap.value = papier().k; if (!T.drucke[Z.vd]) Z.vd = 'ohne'; $$('.um-drucke input').forEach(i => { i.checked = i.value === Z.vd; });
    $$('.um-eigen input').forEach(i => { const v = i.name === 'vb' ? w.b : w.h; i.value = zoll() ? String(Math.round(v / 25.4 * 8) / 8) : String(Math.round(v) / 10).replace('.', D.ui.komma); i.classList.remove('zuklein'); }); $$('.um-eigen i').forEach(i => { i.textContent = U.einheit(); }); falsch = null;
  }
  function zeige(neu) {
    const w = inhalt(), p = papier(); eigen.hidden = w.k !== 'eigen'; wort.textContent = T.drucke[Z.vd][1]; status.textContent = ''; urteil.textContent = ''; jetzt = falsch ? null : baue(w, p); urteil.classList.toggle('zuklein', !jetzt); pdf.classList.toggle('aus', !jetzt); if (jetzt) pdf.removeAttribute('aria-disabled'); else pdf.setAttribute('aria-disabled', 'true'); schnitt.disabled = !!falsch;
    if (falsch) { const g = U.GRENZE[falsch]; urteil.textContent = V.fuelle(D.ui.zahl, { a: masz(g[0]), b: masz(g[1]) }); return; }
    if (!jetzt) {
      urteil.textContent = V.fuelle(T.zugross, { papier: D.papiere[p.k] }); const q = DRUCKER.filter(k => D.papiere[k]).map(blatt).filter(x => V.rechne(w.b, w.h, x[1], x[2], x[3])).sort((a, b) => (b[3] === p.gegend) - (a[3] === p.gegend) || a[1] * a[2] - b[1] * b[2])[0];
      if (q) { const b = document.createElement('button'); b.type = 'button'; b.textContent = V.fuelle(D.ui.nimm, { papier: D.papiere[q[0]] }); b.onclick = () => { Z.vp = q[0]; pap.value = q[0]; U.merke(); zeige(1); pap.focus({ preventScroll: true }); }; urteil.append(' ', b); } return;
    }
    /* gibt es diese Vorlage schon als Datei, führt der Knopf geradewegs hin; das geht auch in Browsern, die selbst gebaute Dateien nicht speichern */
    const F = D.fertig, da1 = F.zoll === zoll() && F.pdf[`${w.k}|${p.k}|${Z.vd}`]; datei = !!da1; pdf.href = da1 ? F.basis + da1 : '#vorlage';
    urteil.textContent = V.fuelle(jetzt.teile > 1 ? T.zwei : jetzt.anzahl > 1 ? T.mehr : T.eins, { n: jetzt.anzahl, bh: bh(jetzt.fertig[0], jetzt.fertig[1]) });
    const S = T.blatt[(Z.vd === 'beweis' ? 'aussen' : 'innen') + jetzt.teile]; Array.from(stufen.children).forEach((x, i) => { if (x.textContent !== S[i]) x.textContent = S[i]; });
    const h = V.bilder(jetzt, T, zoll(), D.ui); if (h === bild) return; bild = h; blaetter.innerHTML = h; blaetter.classList.toggle('zwei', jetzt.teile > 1); if (neu) zeichnen();
  }
  /* die Schnittlinie zieht sich wie mit dem Stift, danach erscheint der Rest */
  function zeichnen() {
    if (ruhig || !blaetter.animate) return; blaetter.querySelectorAll('.schnitt').forEach(l => { const n = Math.ceil(l.getTotalLength()); l.animate([{ strokeDasharray: n + ' ' + n, strokeDashoffset: n }, { strokeDasharray: n + ' ' + n, strokeDashoffset: 0 }], { duration: 850, easing: 'cubic-bezier(.45,0,.2,1)' }); });
    blaetter.querySelectorAll('.falz,.leim,.schraff,text,.mass,.spitze').forEach(x => x.animate([{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], { duration: 1050 }));
  }
  function geaendert(neu) { U.merke(); zeige(neu); }
  ort.querySelector('form').addEventListener('change', e => { const q = e.target; if (q === was) { Z.vw = was.value; if (Z.vw === 'eigen') { const w = jetzt ? jetzt.inhalt : [Z.vb, Z.vh]; Z.vb = w[0]; Z.vh = w[1]; listen(); } falsch = null; } else if (q === pap) Z.vp = pap.value; else if (q.name === 'druck') Z.vd = q.value; else return; geaendert(1); });
  ort.querySelector('form').addEventListener('input', e => { const i = e.target, g = U.GRENZE[i.name]; if (!g) return; const v = U.liesZahl(i), gut = v >= g[0] - .5 && v <= g[1] + .5; i.classList.toggle('zuklein', !gut); falsch = gut ? null : i.name; if (gut) Z[i.name] = v; clearTimeout(uhr); uhr = setTimeout(() => geaendert(), 260); });
  ort.querySelector('form').addEventListener('submit', e => e.preventDefault());

  /* ---------- Dateien ---------- */
  function speichere(inhalt, art, name) { const a = document.createElement('a'), l = URL.createObjectURL(new Blob([inhalt], { type: art })); a.href = l; a.download = name; a.hidden = true; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(l), 60000); }
  const groesse = w => { const z = x => zoll() ? String(Math.round(x / 25.4 * 8) / 8) : String(Math.round(x) / 10), a = Math.max(w.b, w.h), b = Math.min(w.b, w.h); return z(b) + 'x' + z(a) + (zoll() ? 'in' : 'cm'); };
  pdf.addEventListener('click', e => {
    if (!jetzt) { e.preventDefault(); return; } U.zaehl('Vorlage als PDF'); if (datei) return; e.preventDefault(); speichere(V.pdf(jetzt, { titel: jetzt.titel, sprache: U.L }), 'application/pdf', `${Z.vd === 'beweis' ? T.datei_beweis : T.datei}-${groesse(inhalt())}-${papier().k}.pdf`);
  });
  schnitt.addEventListener('click', () => { const w = inhalt(), q = V.schnittdatei(w.b, w.h); U.zaehl('Vorlage als Schnittdatei'); speichere(q.svg, 'image/svg+xml', `${T.datei_svg}-${groesse(w)}.svg`); status.textContent = V.fuelle(T.svgda, { b: masz(q.b + 2) }); });

  /* aus der Größentabelle: diese Karte in der Vorlage zeigen */
  W0.TFDruckvorlage = { nimm: (k, p) => { Z.vw = k; if (p) Z.vp = p; listen(); geaendert(1); }, jetzt: () => jetzt, zeige };
  const auf = () => { if (da) return; da = true; listen(); bild = blaetter.innerHTML; zeige(); document.addEventListener('um-wahl', () => { clearTimeout(uhr); uhr = setTimeout(() => { listen(); zeige(); }, 120); }); };
  /* gerechnet wird erst, wenn der Abschnitt in die Nähe kommt; bis dahin steht das fertige Bild da */
  if (W0.IntersectionObserver) { const b = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { b.disconnect(); auf(); } }, { rootMargin: '900px 0px' }); b.observe(ort); } else auf();
})(window);
/* Truth Files, Briefumschlag falten: Größentabelle. Die Zeile unter Zeiger, Finger oder Tabulator liegt in der Zeichnung im richtigen Maßstab im Umschlag; am Handy bleibt die Zeichnung oben stehen und folgt dem Scrollen */
(function (W0) {
  'use strict';
  const ort = document.querySelector('.um-groessen'), U = W0.TFUmschlag; if (!ort) return;
  const svg = ort.querySelector('.um-grbild svg'), $ = q => svg.querySelector(q), zeilen = Array.from(ort.querySelectorAll('tbody tr')), bild = ort.querySelector('.um-grbild'), ruhig = matchMedia('(prefers-reduced-motion:reduce)'), k = x => Math.round(x * 100) / 100;
  const oben = +svg.dataset.o, links = -9, T = { huelle: $('.huelle'), karte: $('.karte'), name: $('.kname'), hilfe: $('.hilfe'), pfeil: $('.pfeil'), weite: $('.weite'), hoehe: $('.hoehe') }, voll = -svg.viewBox.baseVal.y - 29;
  let an = zeilen[0], jetzt = lies(an), lauf = 0;
  function lies(z) { return z.dataset.m.split(',').map(Number); }
  function spitze(x1, y1, x2, y2) { const w = Math.atan2(y2 - y1, x2 - x1), s = (x, y, d) => `M${k(x)} ${k(y)}L${k(x + d * 4.2 * Math.cos(w + .32))} ${k(y + d * 4.2 * Math.sin(w + .32))}L${k(x + d * 4.2 * Math.cos(w - .32))} ${k(y + d * 4.2 * Math.sin(w - .32))}Z`; return `M${k(x1)} ${k(y1)}L${k(x2)} ${k(y2)}${s(x1, y1, 1)}${s(x2, y2, -1)}`; }
  const setz = (e, o) => { for (const n in o) e.setAttribute(n, o[n]); };
  function male([w, h, b, c]) {
    setz(T.huelle, { y: k(-h), width: k(w), height: k(h) }); setz(T.karte, { x: k((w - b) / 2), y: k(-(h + c) / 2), width: k(b), height: k(c) }); setz(T.name, { x: k(w / 2), y: k(-h / 2 + 4) });
    setz(T.hilfe, { d: `M${k(w)} ${k(-h)}V${k(oben - 2.5)}M0 ${k(-voll)}V${k(oben - 2.5)}M0 ${k(-h)}H${links - 2.5}M0 0H${links - 2.5}` }); setz(T.pfeil, { d: spitze(0, oben, w, oben) + spitze(links, 0, links, -h) }); setz(T.weite, { x: k(w / 2) }); setz(T.hoehe, { transform: `translate(${links - 3.5} ${k(-h / 2)})rotate(-90)` });
  }
  /* der Name passt immer auf seine Karte */
  function passe(b) { T.name.style.fontSize = ''; const n = T.name.getComputedTextLength(), f = parseFloat(getComputedStyle(T.name).fontSize), platz = b - 10; if (n > platz) T.name.style.fontSize = k(f * platz / n) + 'px'; }
  function zeig(z) {
    if (!z || z === an) return; an.classList.remove('an'); z.classList.add('an'); an = z; const von = jetzt.slice(), ziel = lies(z), d = z.dataset; T.name.textContent = z.querySelector('b').textContent; T.weite.textContent = d.b; T.hoehe.textContent = d.h; passe(ziel[2]);
    svg.querySelectorAll('.reihe').forEach(r => r.classList.toggle('an', r.dataset.u === d.u)); cancelAnimationFrame(lauf); if (ruhig.matches) { jetzt = ziel; male(ziel); return; }
    const t0 = performance.now(), schritt = t => { const q = Math.min(1, Math.max(0, (t - t0) / 380)), e = 1 - Math.pow(1 - q, 3); jetzt = ziel.map((x, i) => von[i] + (x - von[i]) * e); male(jetzt); if (q < 1) lauf = requestAnimationFrame(schritt); }; lauf = requestAnimationFrame(schritt);
  }
  const tb = ort.querySelector('tbody'); ['pointerover', 'focusin', 'click'].forEach(a => tb.addEventListener(a, e => { if (a === 'pointerover' && e.pointerType === 'touch') return; zeig(e.target.closest('tr')); }));
  /* am Handy: die Zeile gleich unter der festen Zeichnung */
  let wartet = 0; const folge = () => { wartet = 0; const r = bild.getBoundingClientRect(), fest = getComputedStyle(ort.querySelector('.um-grlage')).display === 'block' && r.top <= 2; document.documentElement.classList.toggle('um-grklebt', fest && r.bottom > 50); if (!fest) return; const y = r.bottom + 70; let beste = null, weit = 1e9; zeilen.forEach(z => { const q = z.getBoundingClientRect(), d = Math.abs((q.top + q.bottom) / 2 - y); if (d < weit) { weit = d; beste = z; } }); if (weit < 120) zeig(beste); };
  W0.addEventListener('scroll', () => { if (!wartet) wartet = requestAnimationFrame(folge); }, { passive: true });
  /* wer mit anderem Papier druckt, bekommt die Blätter und Vorlagen dafür */
  if (U) {
    const g = U.gegend, N = U.D.papiere, G = U.D.gr; zeilen.forEach(z => { const d = z.dataset, r = d.fest || g, zelle = z.querySelector('.um-grblatt'), b = document.createElement('button'), blatt = d['b' + r]; b.type = 'button'; b.className = 'um-mit3d'; b.dataset.a = 'tasche'; b.dataset.fest = '1'; b.dataset.w = d.k; b.dataset.p = blatt; { const n = N[blatt].replace(/ \(.*\)$/, ''), us = /^US[ \u00a0](.+)$/.exec(n), i = document.createElement('i'); i.textContent = 'US '; if (us) b.append(i, us[1]); else b.textContent = n; } b.setAttribute('aria-label', G.falte.replace('{was}', z.querySelector('b').textContent).replace('{blatt}', N[blatt])); zelle.textContent = ''; zelle.append(b);
      const a = z.querySelector('.um-grpdf a'); if (!a) return; if (d['p' + r]) { a.href = a.getAttribute('href').replace(/[^/]+\/[^/]+$/, d['p' + r]); z.querySelector('.um-grpdf small').textContent = d['t' + r] > 1 ? G.zwei : G.ein; } a.addEventListener('click', () => U.zaehl('Vorlage als PDF')); });
  }
  (document.fonts && document.fonts.ready || Promise.resolve()).then(() => passe(jetzt[2]));
})(window);
