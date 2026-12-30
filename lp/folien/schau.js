/* Führt Vorträge vor (TFSchau.starte): Vollbild, Schritt für Schritt, mit Notizen, Laserpunkt, Geräuschen, Abstimmung und Urteil.
   Karaoke: mehrere Vorträge hintereinander, jeder mit verdecktem Thema. Eine Lunte gibt den Takt, am Ende steht die Rangliste. Alle Geräusche sind gerechnet, es lädt keine Tondatei. */
(w => {
  'use strict';
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }, knopf = (k, x) => { const e = neu('button', k, x); e.type = 'button'; return e; }, klemme = (x, a, b) => Math.min(b, Math.max(a, x)), $$ = (s, o) => [...o.querySelectorAll(s)], setze = (t, m) => t.replace(/\{(\w+)\}/g, (x, k) => m[k] == null ? x : m[k]);
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, warte = ms => new Promise(f => setTimeout(f, ms));
  const BILD = { zu: 'M15 5l-7 7 7 7', auf: 'M9 5l7 7-7 7', notiz: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5', ton: 'M4 10v4h4l5 4V6l-5 4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11', stumm: 'M4 10v4h4l5 4V6l-5 4zM17 10l4 4M21 10l-4 4', voll: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', ende: 'M6 6l12 12M18 6L6 18', pause: 'M9 5v14M15 5v14', weiter: 'M8 5l11 7-11 7z', dreh: 'M3 11h13v8H3zM13 4a7 7 0 017 7M23 8l-3 3.4L16.6 8' };
  const zeichen = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', BILD[k]); s.append(p); return s; };

  /* ---------- Geräusche ---------- */
  const Ton = (() => {
    let c = null, aus = null, rausch = null, zisch = null, an = true; try { an = localStorage.getItem('tf_folien_ton') !== '0'; } catch (e) {}
    const puffer = (d, f) => { const b = c.createBuffer(1, Math.ceil(d * c.sampleRate), c.sampleRate), x = b.getChannelData(0); f(x, c.sampleRate); return b; };
    function los() {
      if (!an) return null; if (!c) { const K = w.AudioContext || w.webkitAudioContext; if (!K) return null; c = new K(); aus = c.createGain(); aus.gain.value = .75; const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 6; aus.connect(k); k.connect(c.destination);
        const hall = c.createConvolver(), n = c.createGain(); hall.buffer = puffer(.55, (x, r) => { for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / r * 11) * (i / r < .004 ? 0 : 1); }); n.gain.value = .2; aus.connect(hall); hall.connect(n); n.connect(k); rausch = puffer(2, x => { for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }); }
      if (c.state === 'suspended') c.resume(); return c.currentTime + .01;
    }
    const huelle = (g, t, stark, d, auf = .002) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(stark, t + auf); g.gain.exponentialRampToValueAtTime(.0001, t + auf + d); };
    function stoss(t, typ, f, q, stark, d, f2, auf) { const n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = rausch; b.type = typ; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; huelle(g, t, stark, d, auf); n.connect(b); b.connect(g); g.connect(aus); n.start(t, Math.random()); n.stop(t + d + (auf || 0) + .05); }
    function klang(t, f, f2, stark, d, art = 'sine', auf) { const o = c.createOscillator(), g = c.createGain(); o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); huelle(g, t, stark, d, auf); o.connect(g); g.connect(aus); o.start(t); o.stop(t + d + (auf || 0) + .05); }
    const spiel = (b, t, stark) => { const n = c.createBufferSource(), g = c.createGain(); n.buffer = b; g.gain.value = stark; n.connect(g); g.connect(aus); n.start(t); return [n, g]; };
    /* Holz auf Holz */
    const holz = (t, s) => { stoss(t, 'bandpass', 620, 8, 2.2 * s, .1); stoss(t, 'bandpass', 1540, 11, 1.2 * s, .05); klang(t, 205, 150, .55 * s, .08); stoss(t, 'highpass', 3000, .7, .16 * s, .006); };
    const G = {
      klack(t) { stoss(t, 'bandpass', 1300, .8, .07, .2, 2100, .05); stoss(t + .3, 'bandpass', 2300, 1.4, .5, .018); stoss(t + .3, 'bandpass', 820, 2.4, .6, .045); klang(t + .3, 160, 78, .34, .06); stoss(t + .385, 'bandpass', 1150, 2.2, .22, .03); },
      stempel(t) { klang(t, 150, 40, .95, .2); stoss(t, 'lowpass', 1000, .7, .8, .06); stoss(t, 'bandpass', 2700, 1, .25, .014); stoss(t + .16, 'bandpass', 1900, .8, .05, .07); },
      hammer(t) { holz(t, 1); holz(t + .34, .8); holz(t + .68, 1); }, klopf(t) { holz(t, .7); },
      blatt(t) { stoss(t, 'bandpass', 2600, .6, .1, .08, 1200); stoss(t + .07, 'lowpass', 700, .7, .34, .05); }, tipp(t) { stoss(t, 'bandpass', 1900, 2, .34, .016); stoss(t, 'bandpass', 540, 3, .3, .024); }, balken(t) { stoss(t, 'bandpass', 420, 2.6, .24, .62, 1700, .06); klang(t + .66, 300, 240, .14, .05); },
      faden(t) { klang(t, 540, 505, .16, .13, 'triangle'); stoss(t + .12, 'bandpass', 1500, 3, .26, .016); }, stift(t) { stoss(t, 'bandpass', 2500, 3.4, .2, .46, 3300, .05); }, kreide(t) { stoss(t, 'bandpass', 1300, 3, .34, .012); stoss(t + .012, 'bandpass', 3300, 2.6, .24, .1, 2500, .012); },
      lampe(t) { stoss(t, 'bandpass', 2100, 5, .8, .014); klang(t, 330, 250, .12, .02); klang(t + .06, 100, 101, .055, 1.5, 'sawtooth', .2); stoss(t + .06, 'lowpass', 160, .7, .4, .62, 900, .12); }, puff(t) { stoss(t, 'lowpass', 1500, .7, .55, .34, 160); stoss(t, 'highpass', 4200, .7, .14, .1); },
      wirbel(t, d) { spiel(puffer(d, (x, r) => { let z = 0, n = 0; while (z < d) { const a = Math.floor(z * r), s = .1 + .5 * (z / d) ** 1.7 * (n++ % 2 ? .82 : 1); for (let i = 0; i < r * .075 && a + i < x.length; i++) { const u = i / r; x[a + i] += s * ((Math.random() * 2 - 1) * Math.exp(-u * 58) * .7 + Math.sin(6.283 * 186 * u) * Math.exp(-u * 40) * .5); } z += .046 + Math.random() * .006; } }), t, .62); },
      applaus(t, d = 3.4) { spiel(puffer(d, (x, r) => { for (let n = 0; n < d * 260; n++) { const z = Math.random() ** 1.35 * d, stark = Math.min(1, z / .35) * (1 - z / d) ** .8 * (.12 + Math.random() * .3), a = Math.floor(z * r), hoch = .22 + Math.random() * .4; let v = 0; for (let i = 0; i < r * .02 && a + i < x.length; i++) { v += (Math.random() * 2 - 1 - v) * hoch; x[a + i] += v * stark * Math.exp(-i / r * 210); } } }), t, 1.5); }
    };
    return {
      get an() { return an; }, wecke: los, stelle(x) { an = x; try { localStorage.setItem('tf_folien_ton', x ? '1' : '0'); } catch (e) {} if (aus) aus.gain.setTargetAtTime(x ? .75 : 0, c.currentTime, .02); if (x) los(); },
      spiel(n, ...x) { const t = los(); if (t && G[n]) G[n](t, ...x); }, nach(n, s, ...x) { const t = los(); if (t && G[n]) G[n](t + s, ...x); },
      lunte(stark) { if (!stark) { if (zisch) { const [n, g] = zisch; zisch = null; g.gain.setTargetAtTime(0, c.currentTime, .06); n.stop(c.currentTime + .4); } return; } if (!los()) return; if (!zisch) { zisch = spiel(puffer(2, (x, r) => { let v = 0; for (let i = 0; i < x.length; i++) { const a = Math.random() * 2 - 1; x[i] = (a - v) * .16; v = a * .75; } for (let n = 0; n < 90; n++) { const a = Math.floor(Math.random() * (x.length - 300)), s = .3 + Math.random() * .7; for (let i = 0; i < 180; i++) x[a + i] += (Math.random() * 2 - 1) * s * Math.exp(-i / r * 420); } }), c.currentTime, 0); zisch[0].loop = true; } zisch[1].gain.setTargetAtTime(stark, c.currentTime, .12); },
      ende() { if (zisch) this.lunte(0); if (c) { const k = c; setTimeout(() => k.suspend().catch(() => {}), 500); } }
    };
  })();

  let offen = false;
  /* o: D, U, X, T (TFDeck), ort, l, foto, vortraege, takt (0 = ohne Lunte), neueRunde(), lunte (Maler), zaehl, ende(), gast (Knopf am Schluss: {t, f}), stumm (keine Notizen zeigen) */
  function starte(o) {
    if (offen) return; offen = true; const { D, U, X, T, ort, l } = o, kara = !!o.takt; let V = o.vortraege, st = [], i = -1, s = 0, dom = null, stimmen = [], frei = 0, p = 0, pause = false, lauf = false, dunkel = 0, alt = 0, laufnr = 0;
    /* ---------- Aufbau ---------- */
    const raum = neu('div', 'fs-schau' + (kara ? ' fs-kara' : '')), buehne = neu('div', 'fs-buehne'), bild = neu('div', 'fs-bild'), schwarz = neu('div', 'fs-schwarz'), docht = neu('canvas', 'fs-lunte'), mehr = neu('div', 'fs-mehr'), laser = neu('i', 'fs-laser'), notiz = neu('aside', 'fs-notiz'), nt = neu('p'), tipp = neu('p', 'fs-tipp'), leiste = neu('div', 'fs-leiste'), ansage = neu('p', 'nurhoer'), zahl = neu('span', 'fs-zahl'), drehen = knopf('fs-dreh'), naechste = neu('div', 'fs-danach'), klein = neu('div');
    raum.tabIndex = -1; raum.setAttribute('role', 'dialog'); raum.setAttribute('aria-modal', 'true'); raum.setAttribute('aria-label', U.schau); ansage.setAttribute('role', 'status'); docht.setAttribute('aria-hidden', 'true'); docht.hidden = true; notiz.hidden = true; notiz.append(neu('b', '', U.notiz), nt); buehne.append(bild, schwarz, docht, mehr);
    const taste = (k, t, f) => { const b = knopf('fs-taste'); b.append(zeichen(k)); b.setAttribute('aria-label', t); b.title = t; b.addEventListener('click', e => { e.stopPropagation(); f(b); }); return b; };
    const bNotiz = taste('notiz', U.notizen, () => notizen()), bTon = taste(Ton.an ? 'ton' : 'stumm', Ton.an ? U.ton : U.ton_aus, () => ton()), bVoll = taste('voll', U.voll, () => vollbild()), bPause = taste('pause', U.pause, () => halt()), bEnde = taste('ende', U.ende, () => schluss()), bPunkte = knopf('fs-punkte'); bPunkte.setAttribute('aria-label', U.schau); bPunkte.append(neu('i'), neu('i'), neu('i'));
    leiste.append(taste('zu', U.zurueck, () => zurueck()), zahl, taste('auf', U.vor, () => weiter(true)), ...(kara ? [bPause] : o.stumm ? [] : [bNotiz]), bTon, bVoll, bEnde); if (!document.documentElement.requestFullscreen && !kann()) bVoll.classList.add('fs-nurhoch'); drehen.append(zeichen('dreh'), U.dreh); drehen.addEventListener('click', e => { e.stopPropagation(); vollbild(); }); naechste.setAttribute('aria-hidden', 'true'); naechste.hidden = true; naechste.append(neu('b', '', U.danach), klein); raum.append(buehne, notiz, drehen, naechste, tipp, leiste, bPunkte, laser, ansage); document.body.append(raum);
    const rest = [...document.body.children].filter(e => e !== raum && !e.inert); rest.forEach(e => { e.inert = true; }); document.documentElement.classList.add('fo-schaut'); raum.focus({ preventScroll: true });
    function kann() { return matchMedia('(orientation:portrait)').matches; }

    /* ---------- Reihenfolge ---------- */
    function ordne() {
      st = []; stimmen = V.map(() => ({ ja: 0, nein: 0 }));
      V.forEach((Z, k) => { const F = T.folien(D, Z).filter(f => !f.raus), von = n => F.find(f => f.id === n); if (kara) st.push({ art: 'auftritt', k, f: T.auftritt(D, Z) }); F.forEach(f => { if (/^(ja|nein|patt|echt)$/.test(f.id)) return; st.push({ art: f.id === 'wahl' ? 'wahl' : 'folie', k, f }); if (f.id === 'wahl') st.push({ art: 'urteil', k, aus: { ja: von('ja'), nein: von('nein'), patt: von('patt') } }); }); });
      if (V.length > 1) st.push({ art: 'stand' }); const e = T.folien(D, V[V.length - 1]).find(f => f.id === 'echt'); if (e && !e.raus) st.push({ art: 'echt', f: e });
    }
    const spruch = k => { const x = stimmen[k]; return x.ja > x.nein ? 'ja' : x.nein > x.ja ? 'nein' : 'patt'; };
    const folieVon = x => x.art === 'urteil' ? x.aus[spruch(x.k)] : x.art === 'stand' ? T.endstand(D, V.map((Z, k) => [Z.N, stimmen[k].ja, stimmen[k].ja + stimmen[k].nein])) : x.f;
    const male = (x, schritt) => { const f = folieVon(x); if (!f.gepasst) { T.passe(f); f.gepasst = true; } return [f, T.male(f, { ort, l, foto: o.foto, schritt, geh: x.art === 'wahl', stimmen: stimmen[x.k] })]; };

    /* ---------- Eine Folie zeigen ---------- */
    let f = null;
    async function zeige(n, alles, weg) {
      if (n < 0 || n >= st.length) return; const x = st[n], nr = ++laufnr; i = n; pause = false; bPause.replaceChildren(zeichen('pause')); let d; [f, d] = male(x, alles ? 99 : 0); s = alles ? f.schritte : 0; const urteil = x.art === 'urteil' && !alles, sanft = f.grund === 'saal' || !dom || dom.dataset.folie === 'auftritt' || x.art === 'auftritt'; mehr.replaceChildren(); mehr.className = 'fs-mehr fs-' + x.art; docht.hidden = !(kara && x.art === 'folie'); p = 0; lauf = false; Ton.lunte(0); raum.dataset.art = x.art;
      zahl.textContent = `${n + 1} / ${st.length}`; const kopf = (f.el.find(e => e.rolle === 'h') || {}).t || ''; ansage.textContent = setze(U.zahl, { i: n + 1, n: st.length }) + ': ' + kopf; nt.textContent = f.notiz || ''; notiz.classList.toggle('fs-leer', !f.notiz); vorschau(n + 1); frei = performance.now() + (ruhig() ? 0 : 260);
      if (urteil) { $$('.fo-gross', d).forEach(e => e.classList.add('fo-noch')); schwarz.classList.add('fs-an'); if (!ruhig()) { Ton.spiel('wirbel', 1.35); frei = performance.now() + 2100; await warte(1350); if (nr !== laufnr || !offen) return; } }
      await Promise.race([Promise.all($$('img', d).map(b => b.decode().catch(() => {}))), warte(500)]); if (nr !== laufnr || !offen) return;
      $$('.fo-schub-raus,.fs-blass', bild).forEach(e => e.remove()); const v = dom; dom = d; if (v && !ruhig()) { bild.classList.toggle('fo-zu', weg < 0); if (sanft) { v.classList.add('fs-blass'); d.classList.add('fs-kommt'); } else { v.classList.remove('fo-schub-rein'); v.classList.add('fo-schub-raus'); d.classList.add('fo-schub-rein'); } setTimeout(() => v.remove(), 560); } else if (v) v.remove(); else if (!ruhig()) d.classList.add('fs-licht'); bild.append(d); schwarz.classList.remove('fs-an');
      if (urteil) { await warte(ruhig() ? 0 : 260); if (nr !== laufnr || !offen) return; $$('.fo-gross', d).forEach(e => { e.classList.remove('fo-noch'); e.classList.add('fs-knall'); }); beben(); Ton.spiel('stempel'); Ton.nach('hammer', .5); if (kara) { await warte(ruhig() ? 200 : 1500); if (nr !== laufnr || !offen) return; schritt(); } }
      else if (!v) Ton.spiel('lampe'); else if (x.art === 'auftritt') Ton.spiel('klopf'); else if (v.dataset.folie === 'auftritt') Ton.spiel('lampe'); else if (!sanft) Ton.spiel('klack');
      zusatz(x); if (kara && x.art === 'folie') { lauf = true; } if (n + 1 < st.length && st[n + 1].f) setTimeout(() => { if (offen) male(st[n + 1], 0)[1].querySelectorAll('img').forEach(b => b.decode().catch(() => {})); }, 700);
    }
    /* Hochkant mit Notizen: klein darunter die Folie, die als Nächstes kommt */
    function vorschau(n) { const x = st[n], da = x && x.f && !kara && !o.stumm; naechste.hidden = !da; if (!da) return; if (!x.f.gepasst) { T.passe(x.f); x.f.gepasst = true; } klein.replaceChildren(T.male(x.f, { ort, l, foto: o.foto })); }
    const beben = () => { if (dom && !ruhig()) { dom.classList.remove('fs-beb'); void dom.offsetWidth; dom.classList.add('fs-beb'); } };
    /* Der nächste Schritt auf derselben Folie, je nach Stück mit eigener Bewegung und eigenem Geräusch */
    function schritt() {
      if (!f || s >= f.schritte) return false; s++; const E = $$(`[data-n="${s}"]`, dom), hat = k => E.some(e => e.classList.contains(k)), papier = hat('fo-blatt'); E.forEach(e => { e.classList.remove('fo-noch'); if (ruhig()) return; const c = e.classList; c.add(c.contains('fo-wachs') ? 'fs-wachs' : c.contains('fo-linie') ? 'fs-faden' : c.contains('fo-kreis') ? 'fs-kreis' : c.contains('fo-stempel') ? 'fs-knall' : papier ? 'fs-fall' : hat('fo-wachs') && /^[wp]\d/.test(e.dataset.k || '') ? 'fs-spaet' : 'fs-auf'); });
      if (hat('fo-stempel')) { Ton.spiel('stempel'); beben(); } else if (hat('fo-linie')) Ton.spiel('faden'); else if (hat('fo-wachs')) Ton.spiel('balken'); else if (hat('fo-kreis')) Ton.spiel('stift'); else if (papier) Ton.spiel('blatt'); else Ton.spiel('tipp');
      const x = st[i]; if (x.art === 'urteil') { if (spruch(x.k) !== 'patt') Ton.nach('applaus', .35); zusatz(x); } if (x.art === 'stand' && s === f.schritte) { Ton.nach('applaus', .5); zusatz(x); } return true;
    }

    /* ---------- Knöpfe zur jeweiligen Folie ---------- */
    const gross = (t, g, art = 'btn big') => { const b = knopf(art, t); b.addEventListener('click', e => { e.stopPropagation(); g(b); }); return b; };
    function zusatz(x) {
      mehr.replaceChildren(); const danach = st[i + 1];
      if (x.art === 'auftritt') mehr.append(gross(U.lampe, () => zeige(i + 1)));
      else if (x.art === 'wahl') { mehr.append(neu('p', '', U.hand), gross(U.hand_weg, () => minus(), 'fs-minus'), gross(U.urteil, () => zeige(i + 1))); minusAn(); }
      else if (x.art === 'urteil' && s >= f.schritte) { if (danach && danach.art === 'auftritt') mehr.append(gross(setze(U.dran, { N: V[danach.k].N }), () => zeige(i + 1))); else if (o.gast) mehr.append(gross(o.gast.t, () => schluss(o.gast.f))); }
      else if (x.art === 'stand' && s >= f.schritte && o.neueRunde) mehr.append(gross(U.wieder, runde));
      else if (x.art === 'echt') { const a = neu('a', 'btn big', U.echt_los); a.href = X.fall[2]; a.addEventListener('click', e => { e.stopPropagation(); o.zaehl('Echter Fall', kara ? 'Karaoke' : V[0].art); }); mehr.append(a); if (o.gast) mehr.append(gross(o.gast.t, () => schluss(o.gast.f), 'btn big ghost')); else if (kara && o.neueRunde) mehr.append(gross(U.wieder, runde, 'btn big ghost')); else mehr.append(gross(U.ende, () => schluss(), 'btn big ghost')); }
      mehr.hidden = !mehr.firstChild; raum.classList.toggle('fs-oben', !mehr.hidden); if (!mehr.hidden && !kann()) raum.classList.add('fs-ruhe');
    }
    const runde = () => { V = o.neueRunde(); ordne(); o.zaehl('Vorführung', 'Karaoke neue Runde'); dom && dom.remove(); dom = null; zeige(0); };
    const zuletzt = [], minusAn = () => { const b = mehr.querySelector('.fs-minus'); if (b) b.disabled = !zuletzt.length; };
    function stimme(k) { const x = stimmen[st[i].k]; if (x[k] >= 60) return; x[k]++; zuletzt.push(k); T.striche(dom.querySelector(`[data-striche="${k}"]`), x[k]); Ton.spiel('kreide'); minusAn(); ansage.textContent = `${D.F.ja}: ${x.ja}. ${D.F.nein}: ${x.nein}.`; }
    function minus() { const k = zuletzt.pop(); if (!k) return; const x = stimmen[st[i].k]; x[k]--; T.striche(dom.querySelector(`[data-striche="${k}"]`), x[k]); minusAn(); }

    /* ---------- Vor und zurück ---------- */
    function weiter(taste_) {
      if (performance.now() < frei) return; if (dunkel) return finster(); if (kara && lauf && !taste_) return halt(); if (pause) halt(); if (schritt()) return; const x = st[i]; if (i + 1 >= st.length) { wach(true); bEnde.focus({ preventScroll: true }); return; } if (x.art === 'wahl') zuletzt.length = 0; if (x.art === 'urteil') o.zaehl('Urteil', spruch(x.k)); zeige(i + 1, false, 1);
    }
    function zurueck() { if (performance.now() < frei) return; if (dunkel) return finster(); if (kara && st[i].art === 'folie') return; if (i > 0) { const v = st[i - 1].art === 'urteil' ? i - 1 : i - 1; zeige(v, true, -1); } }
    function halt() { if (!kara || st[i].art !== 'folie') return; pause = !pause; bPause.replaceChildren(zeichen(pause ? 'weiter' : 'pause')); bPause.setAttribute('aria-label', pause ? U.weiter : U.pause); raum.classList.toggle('fs-steht', pause); Ton.lunte(0); wach(pause); }
    function finster() { dunkel = !dunkel; schwarz.classList.toggle('fs-an', !!dunkel); }
    function notizen() { if (kara || o.stumm) return; notiz.hidden = !notiz.hidden; raum.classList.toggle('fs-mitnotiz', !notiz.hidden); bNotiz.setAttribute('aria-pressed', !notiz.hidden); }
    function ton() { Ton.stelle(!Ton.an); bTon.replaceChildren(zeichen(Ton.an ? 'ton' : 'stumm')); bTon.setAttribute('aria-label', Ton.an ? U.ton : U.ton_aus); bTon.title = Ton.an ? U.ton : U.ton_aus; if (Ton.an) Ton.spiel('tipp'); }
    /* Vollbild. Hochkant am Handy legt sich die Folie quer, auch wenn das Gerät nicht mitdreht */
    let selbst = false; const istVoll = () => document.fullscreenElement === raum || document.webkitFullscreenElement === raum;
    async function hinein() { const g = raum.requestFullscreen || raum.webkitRequestFullscreen; if (!g) return false; try { selbst = true; await g.call(raum, { navigationUI: 'hide' }); return true; } catch (e) { return false; } finally { setTimeout(() => { selbst = false; }, 400); } }
    async function vollbild() {
      if (raum.classList.contains('fs-quer')) { raum.classList.remove('fs-quer'); if (istVoll()) { selbst = true; await document.exitFullscreen().catch(() => {}); selbst = false; } return; } const hoch = kann();
      if (istVoll() && !hoch) { selbst = true; await (document.exitFullscreen || document.webkitExitFullscreen).call(document); setTimeout(() => { selbst = false; }, 400); return; } if (!istVoll()) await hinein(); if (hoch) { try { await screen.orientation.lock('landscape'); await warte(350); } catch (e) {} if (offen && kann()) raum.classList.add('fs-quer'); }
    }
    const gedreht = matchMedia('(orientation:landscape)'), dreh = () => { if (gedreht.matches) raum.classList.remove('fs-quer'); }; gedreht.addEventListener('change', dreh);

    /* ---------- Maus, Finger, Tasten ---------- */
    let still = 0; function wach(bleib) { raum.classList.remove('fs-ruhe'); clearTimeout(still); if (!bleib) still = setTimeout(() => { if (!leiste.contains(document.activeElement) || !document.activeElement.matches(':focus-visible')) raum.classList.add('fs-ruhe'); }, 2400); }
    const quer = () => raum.classList.contains('fs-quer'), anteil = e => quer() ? e.clientY / innerHeight : e.clientX / innerWidth;
    raum.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; laser.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; laser.classList.toggle('fs-an', !e.target.closest('button,a')); if (!raum.classList.contains('fs-oben') || e.clientY < innerHeight * .15 || leiste.contains(e.target)) wach(); }); raum.addEventListener('pointerleave', () => laser.classList.remove('fs-an'));
    const frei_ = e => !e.target.closest('.fs-leiste,.fs-notiz,.fs-mehr,.fs-dreh,.fs-punkte'); let zug = null, geschoben = false; raum.addEventListener('pointerdown', e => { if (!frei_(e)) return; zug = [e.clientX, e.clientY, e.pointerType]; geschoben = false; }); raum.addEventListener('pointerup', e => { if (!zug) return; const dx = quer() ? e.clientY - zug[1] : e.clientX - zug[0]; const maus = zug[2] === 'mouse'; zug = null; if (!maus && Math.abs(dx) > 44) { geschoben = true; if (dx < 0) weiter(true); else zurueck(); } });
    raum.addEventListener('click', e => { if (geschoben) { geschoben = false; return; } if (!frei_(e)) return; const k = e.target.closest('[data-geh]'); if (k && st[i].art === 'wahl') return stimme(k.dataset.geh); if (e.target.closest('button,a')) return; if (st[i].art === 'wahl' || st[i].art === 'auftritt' || st[i].art === 'echt') return; if (!kara && anteil(e) < .2) zurueck(); else weiter(); });
    bPunkte.addEventListener('click', e => { e.stopPropagation(); if (raum.classList.contains('fs-ruhe')) wach(true); else raum.classList.add('fs-ruhe'); });
    const druck = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, b = document.activeElement && document.activeElement.closest && document.activeElement.closest('button,a'); if (k === 'Tab') { wach(true); const F = $$('button:not(:disabled),a[href]', raum).filter(x => x.offsetParent !== null), a = F.indexOf(document.activeElement); if (F.length && (e.shiftKey ? a <= 0 : a === F.length - 1 || a < 0)) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); } return; } if ((k === ' ' || k === 'Enter') && b && raum.contains(b)) return;
      const t = { ArrowRight: () => weiter(true), ArrowDown: () => weiter(true), PageDown: () => weiter(true), ' ': () => kara && lauf ? halt() : st[i].art === 'auftritt' ? zeige(i + 1) : weiter(true), Enter: () => weiter(true), ArrowLeft: zurueck, ArrowUp: zurueck, PageUp: zurueck, Backspace: () => st[i].art === 'wahl' ? minus() : zurueck(), n: notizen, f: vollbild, s: ton, b: finster, '.': finster, p: halt, Escape: () => schluss(), 1: () => st[i].art === 'wahl' && stimme('ja'), 2: () => st[i].art === 'wahl' && stimme('nein') }[k]; if (t) { e.preventDefault(); e.stopPropagation(); if (!e.repeat || k === 'Backspace') t(); }
    }; document.addEventListener('keydown', druck, true);

    /* ---------- Lunte ---------- */
    const L = kara && o.lunte ? o.lunte(docht) : null; function bild_(t) {
      if (!offen) return; requestAnimationFrame(bild_); const dt = klemme(t - alt, 0, 120); alt = t; if (!kara || docht.hidden) return; if (lauf && !pause && !dunkel) { p = Math.min(1, p + dt / 1000 / o.takt); const soll = Math.min(f.schritte, Math.floor(p / .62 * (f.schritte + 1))); if (s < soll) schritt(); Ton.lunte(p > .82 ? .3 : .13); }
      L.male(p, t, pause || ruhig()); if (lauf && p >= 1) { lauf = false; Ton.lunte(0); Ton.spiel('puff'); zeige(i + 1, false, 1); }
    } requestAnimationFrame(bild_);

    /* ---------- Anfang und Ende ---------- */
    let sperre = null; const wachbleiben = async () => { try { if (navigator.wakeLock && document.visibilityState === 'visible') sperre = await navigator.wakeLock.request('screen'); } catch (e) {} }; const sicht = () => { if (document.visibilityState === 'visible') wachbleiben(); else if (kara && lauf && !pause) halt(); }; document.addEventListener('visibilitychange', sicht); wachbleiben();
    const raus = () => { if (!istVoll() && !selbst && offen && voll) schluss(); voll = istVoll(); }; let voll = false; document.addEventListener('fullscreenchange', raus); document.addEventListener('webkitfullscreenchange', raus);
    const heim = () => schluss(null, true); try { history.pushState({ schau: 1 }, ''); } catch (e) {} w.addEventListener('popstate', heim);
    function schluss(danach, ausVerlauf) {
      if (!offen) return; offen = false; laufnr++; Ton.ende(); w.removeEventListener('popstate', heim); document.removeEventListener('keydown', druck, true); document.removeEventListener('fullscreenchange', raus); document.removeEventListener('webkitfullscreenchange', raus); document.removeEventListener('visibilitychange', sicht); gedreht.removeEventListener('change', dreh); clearTimeout(still); if (sperre) sperre.release().catch(() => {}); if (istVoll()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); try { screen.orientation.unlock(); } catch (e) {}
      rest.forEach(e => { e.inert = false; }); document.documentElement.classList.remove('fo-schaut'); raum.remove(); if (!ausVerlauf) try { if (history.state && history.state.schau) history.back(); } catch (e) {} o.ende(); if (typeof danach === 'function') setTimeout(danach, 60);
    }
    Ton.wecke(); ordne(); tipp.textContent = kara || kann() ? '' : matchMedia('(pointer:coarse)').matches ? U.tipp_finger : U.tipp; if (!tipp.textContent) tipp.hidden = true; setTimeout(() => tipp.classList.add('fs-weg'), 6500); if (kann() && innerWidth < 700) { if (!kara && !o.stumm) notizen(); } else hinein(); wach(); zeige(0);
    w.TFSchau.stand = () => ({ i, n: st.length, s, schritte: f && f.schritte, art: st[i] && st[i].art, folie: f && f.id, stimmen, p, pause, vortraege: V });
  }
  w.TFSchau = { starte, Ton };
})(window);
