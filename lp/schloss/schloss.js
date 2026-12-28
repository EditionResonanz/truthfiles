/* Das Ringschloss zum Drehen und das Handy als Schloss (Escape-Room-Rätsel, lp/schloss/schloss.js).
   TFRiegel.schloss(e, o): macht aus dem Schloss im HTML eines, das man drehen kann (Ziehen, Tippen, Tasten).
   TFRiegel.packe / lies / oeffne: Botschaft für den Link hinter #k=. Im Link stehen nur Ringzahl, Zimmer und die verschlüsselte Botschaft, nie die Zahl selbst. Aufbau ab dem Start der Seite nicht mehr ändern, sonst gehen gedruckte Codes nicht mehr auf. */
(function () {
  'use strict';
  var TF = {};

  /* ---------- Botschaft im Link ---------- */
  var RUNDEN = 60000, MARKE = 'e';
  function subtil() { var c = typeof crypto !== 'undefined' && crypto.subtle; if (!c) throw new Error('subtle'); return c; }
  function b64(a) { var s = ''; a.forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function von64(t) { var s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  /* aus Zahl und Salz ein Schlüssel, daraus so viele Bytes, wie die Botschaft braucht; die ersten drei sind die Probe */
  async function strom(code, salz, n) {
    var S = subtil(), k = await S.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']), grund = new Uint8Array(await S.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: RUNDEN }, k, 256)), aus = new Uint8Array(n), p = 0, i = 0;
    while (p < n) { var b = new Uint8Array(33); b.set(grund); b[32] = i++; var h = new Uint8Array(await S.digest('SHA-256', b)).slice(0, n - p); aus.set(h, p); p += h.length; }
    return aus;
  }
  /* zimmer 0 = freie Botschaft, 1 bis 8 = Blatt; schluss: die Botschaft ist das Ende, sonst das nächste Versteck.
     Bytes: Fassung und Ringzahl, Zimmer und Ende, Salz (5), Probe (3), Länge der Botschaft (daran fällt ein abgeschnittener Link auf), Botschaft */
  TF.packe = async function (text, code, zimmer, schluss, salz) {
    var t = new TextEncoder().encode(text.trim()); salz = salz || crypto.getRandomValues(new Uint8Array(5)); var s = await strom(code, salz, t.length + 3), a = new Uint8Array(11 + t.length);
    a[0] = 16 + code.length; a[1] = (zimmer || 0) | (schluss ? 16 : 0); a.set(salz, 2); a.set(s.slice(0, 3), 7); a[10] = t.length & 255; t.forEach(function (x, i) { a[11 + i] = x ^ s[i + 3]; }); return b64(a) + MARKE;
  };
  TF.lies = function (hash) {
    var m = /#k=([\w-]+)/.exec(hash || ''), a; if (!m) return null; if (m[1].slice(-1) !== MARKE) return { kaputt: true };
    try { a = von64(m[1].slice(0, -1)); } catch (e) { return { kaputt: true }; }
    var n = a[0] & 15; if (a.length < 12 || a[10] !== (a.length - 11 & 255) || a[0] >> 4 !== 1 || n < 3 || n > 5 || a[1] > 31 || (a[1] & 15) > 8) return { kaputt: true };
    return { n: n, zimmer: a[1] & 15, schluss: a[1] > 15, salz: a.slice(2, 7), probe: a.slice(7, 10), daten: a.slice(11) };
  };
  TF.oeffne = async function (k, code) {
    var s = await strom(code, k.salz, k.daten.length + 3); if (s[0] !== k.probe[0] || s[1] !== k.probe[1] || s[2] !== k.probe[2]) return null;
    return new TextDecoder().decode(k.daten.map(function (x, i) { return x ^ s[i + 3]; }));
  };

  if (typeof module !== 'undefined') { module.exports = TF; return; }

  /* ---------- Klang: kurzes Klicken, im Browser erzeugt ---------- */
  var ton = null, stumm = false; try { stumm = localStorage.getItem('tf_schloss_stumm') === '1'; } catch (e) {}
  function klang(art) {
    if (stumm) return; try {
      ton = ton || new (window.AudioContext || window.webkitAudioContext)(); if (ton.state === 'suspended') ton.resume(); var t = ton.currentTime + .001, laenge = art === 'klick' ? .03 : art === 'klemm' ? .07 : .16, n = Math.ceil(ton.sampleRate * laenge), b = ton.createBuffer(1, n, ton.sampleRate), d = b.getChannelData(0), i;
      for (i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, art === 'klick' ? 7 : 4);
      var q = ton.createBufferSource(), f = ton.createBiquadFilter(), g = ton.createGain(); q.buffer = b; f.type = 'bandpass'; f.frequency.value = art === 'klick' ? 3300 + Math.random() * 500 : art === 'klemm' ? 900 : 1700; f.Q.value = art === 'klick' ? 2.2 : 1.2; g.gain.value = art === 'klick' ? .22 : .42; q.connect(f); f.connect(g); g.connect(ton.destination); q.start(t);
      if (art === 'auf') [[523.25, .10], [659.26, .19], [783.99, .28], [1046.5, .37]].forEach(function (x) { var o = ton.createOscillator(), h = ton.createGain(); o.type = 'triangle'; o.frequency.value = x[0]; h.gain.setValueAtTime(0, t + x[1]); h.gain.linearRampToValueAtTime(.07, t + x[1] + .012); h.gain.exponentialRampToValueAtTime(.0004, t + x[1] + 1.1); o.connect(h); h.connect(ton.destination); o.start(t + x[1]); o.stop(t + x[1] + 1.2); });
    } catch (e) {}
  }
  TF.klang = klang; TF.stumm = function (w) { if (w !== undefined) { stumm = !!w; try { localStorage.setItem('tf_schloss_stumm', stumm ? '1' : ''); } catch (e) {} } return stumm; };

  /* ---------- das Schloss ---------- */
  function ruhig() { return matchMedia('(prefers-reduced-motion:reduce)').matches; }
  /* o: {ort: Ordner der Bilder, ring: Beschriftung mit {n}, neu: Rückruf mit der Zahl, dreht: Rückruf während des Drehens} */
  TF.schloss = function (e, o) {
    var S = { n: 0, pos: [] }, huelle = e.querySelector('.zs-ringe'), felder = [], laeuft = [], meld;
    function bild(r) { var k = Math.round((((-S.pos[r] % 10) + 10) % 10) * 4) % 40; if (felder[r].dataset.k !== String(k)) { felder[r].dataset.k = k; felder[r].style.backgroundPosition = (k % 10) / 9 * 100 + '% ' + Math.floor(k / 10) / 3 * 100 + '%'; } }
    function ziffer(r) { return ((Math.round(S.pos[r]) % 10) + 10) % 10; }
    function sagen(r) { felder[r].setAttribute('aria-valuenow', ziffer(r)); felder[r].setAttribute('aria-valuetext', ziffer(r)); }
    S.zahl = function () { return felder.map(function (f, r) { return ziffer(r); }).join(''); };
    function fertig() { clearTimeout(meld); meld = setTimeout(function () { if (o.neu) o.neu(S.zahl()); }, 60); }
    function drehe(r, ziel, dauer, still) {   // zum Ziel laufen und dabei je Ziffer einmal klicken
      cancelAnimationFrame(laeuft[r]); var von = S.pos[r], t0 = performance.now(), d = ruhig() ? 1 : dauer || 170 + Math.min(420, Math.abs(ziel - von) * 60), vor = Math.round(von);
      (function schritt(t) { var f = Math.min(1, Math.max(0, (t - t0) / d)); S.pos[r] = von + (ziel - von) * (1 - Math.pow(1 - f, 3)); if (Math.round(S.pos[r]) !== vor) { vor = Math.round(S.pos[r]); if (!still) klang('klick'); if (o.dreht) o.dreht(); } if (f >= 1) S.pos[r] = ziel; bild(r); if (f < 1) laeuft[r] = requestAnimationFrame(schritt); else { sagen(r); if (!still) fertig(); } })(t0);
    }
    S.setze = function (code, sofort) {   // ganze Zahl einstellen, auf dem kürzeren Weg
      if (code.length !== S.n) baue(code); else code.split('').forEach(function (z, r) { var d = ((+z - S.pos[r]) % 10 + 10) % 10; if (d > 5) d -= 10; if (sofort) { S.pos[r] = +z; bild(r); sagen(r); } else if (Math.abs(d) > .01) drehe(r, Math.round(S.pos[r] + d), 420 + r * 110, true); });
    };
    function baue(code) {
      S.n = code.length; e.style.setProperty('--n', S.n); huelle.textContent = ''; felder = []; [['.zs-buegel', 'buegel'], ['.zs-sl', 'schatten-l'], ['.zs-sr', 'schatten-r']].forEach(function (x) { var i = e.querySelector(x[0]); if (i) ['srcset', 'src'].forEach(function (a) { var alt = i.getAttribute(a), neu = alt && alt.replace(/(buegel|schatten-[lr])\d/g, '$1' + S.n); if (neu !== alt) i.setAttribute(a, neu); }); });
      code.split('').forEach(function (z, r) { var f = document.createElement('div'); f.className = 'zs-ring'; f.setAttribute('role', 'spinbutton'); f.tabIndex = 0; f.setAttribute('aria-valuemin', 0); f.setAttribute('aria-valuemax', 9); f.setAttribute('aria-label', o.ring.replace('{n}', r + 1)); huelle.appendChild(f); felder.push(f); S.pos[r] = +z; bild(r); sagen(r); greifen(f, r); });
    }
    function greifen(f, r) {
      var y0, p0, t0, letzte, v, zeiger = null, gezogen;
      f.addEventListener('pointerdown', function (ev) { if (S.fest || ev.button > 0) return; S.beruehrt = true; if (o.greift) o.greift(); S.pos[r] = Math.round(S.pos[r] * 100) / 100; cancelAnimationFrame(laeuft[r]); zeiger = ev.pointerId; f.setPointerCapture(zeiger); y0 = ev.clientY; p0 = S.pos[r]; t0 = performance.now(); letzte = [y0, t0]; v = 0; gezogen = false; f.classList.add('greift'); });
      f.addEventListener('pointermove', function (ev) { if (ev.pointerId !== zeiger) return; var weg = f.clientHeight * .297, dy = ev.clientY - y0, jetzt = performance.now(); if (Math.abs(dy) > 5) gezogen = true; if (!gezogen) return; var vor = Math.round(S.pos[r]); S.pos[r] = p0 - dy / weg; if (jetzt > letzte[1]) v = .6 * v + .4 * (letzte[0] - ev.clientY) / (jetzt - letzte[1]) / weg; letzte = [ev.clientY, jetzt]; bild(r); if (Math.round(S.pos[r]) !== vor) { klang('klick'); if (o.dreht) o.dreht(); } });
      var los = function (ev) {
        if (ev.pointerId !== zeiger) return; zeiger = null; f.classList.remove('greift');
        if (!gezogen) { if (ev.type === 'pointerup') { var b = f.getBoundingClientRect(), oben = ev.clientY < b.top + b.height * .36; drehe(r, Math.round(S.pos[r]) + (oben ? -1 : 1), 190); } return; }
        if (performance.now() - letzte[1] > 90) v = 0; drehe(r, Math.round(S.pos[r] + Math.max(-4, Math.min(4, v * 150))));
      };
      f.addEventListener('pointerup', los); f.addEventListener('pointercancel', los);
      f.addEventListener('keydown', function (ev) {
        if (S.fest || ev.ctrlKey || ev.metaKey || ev.altKey) return; var k = ev.key, d = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[k];
        if (d) drehe(r, Math.round(S.pos[r]) + d, 150); else if (/^\d$/.test(k)) { var s = ((+k - Math.round(S.pos[r])) % 10 + 10) % 10; if (s > 5) s -= 10; if (s) drehe(r, Math.round(S.pos[r]) + s, 240); if (felder[r + 1]) felder[r + 1].focus(); } else if (k === 'ArrowLeft' && r) felder[r - 1].focus(); else if (k === 'ArrowRight' && felder[r + 1]) felder[r + 1].focus(); else if (k === 'Home') drehe(r, Math.round(S.pos[r]) - ziffer(r)); else if (k === 'End') drehe(r, Math.round(S.pos[r]) + 9 - ziffer(r)); else if (k === 'Enter' && o.enter) o.enter(); else return;
        ev.preventDefault();
      });
    }
    S.klemmt = function () { klang('klemm'); if (!ruhig() && e.animate) e.animate([0, -7, 6, -4, 3, 0].map(function (x) { return { transform: 'translateX(' + x + 'px)' }; }), { duration: 360, easing: 'ease-out' }); };
    S.wink = function () { felder.forEach(function (f, r) { var p = S.pos[r], t0 = performance.now() + r * 120; (function schritt(t) { if (S.pos[r] !== p && t0 > t) return; var x = Math.min(1, Math.max(0, (t - t0) / 760)); if (S.beruehrt) return; S.pos[r] = p + .46 * Math.sin(x * Math.PI) * (1 - x * .4); if (x >= 1) S.pos[r] = p; bild(r); if (x < 1) requestAnimationFrame(schritt); })(performance.now()); }); };   // zeigt ohne Ton, dass sich die Ringe drehen lassen
    S.auf = function (an) { S.fest = !!an; e.classList.toggle('auf', !!an); if (an) klang('auf'); };
    baue(o.zahl); return S;
  };
  window.TFRiegel = TF;
})();
/* Escape-Room-Rätsel (tools/themen.py schloss()): Zahl am Schloss eindrehen, acht Blätter dazu ansehen und drucken, ein ganzes Heft bauen, eine Botschaft hinter einem Schloss auf dem Handy verschicken.
   riegel.js (steht darüber in dieser Datei) dreht das Schloss und verschlüsselt, zahlen.js baut die Rätsel, blaetter.js zeichnet sie, druck.js macht das PDF, qr.js die Codes. Die vier kommen erst, wenn sie gebraucht werden.
   Alle Angaben bleiben auf dem Gerät: Zahl und Verstecke im localStorage, die Botschaft verschlüsselt im Link hinter #k=. Diesen Teil schickt ein Browser nie an einen Server, und lp/zaehl.js zählt nur den Pfad. */
(() => {
  'use strict';
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], daten = $('#schloss-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), R = window.TFRiegel, l = D.l, ORT = document.currentScript.src.replace(/[^/]*$/, ''), SEITE = 'https://truthfiles.app' + location.pathname.replace(/^.*(?=\/(?:de|en|fr|it|es)\/)/, ''), MUSTER = '4729', SAAT = 11;
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }, setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]);
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, hin = e => e.scrollIntoView({ block: 'start', behavior: ruhig() ? 'auto' : 'smooth' }), warte = ms => new Promise(f => setTimeout(f, ms)), bildschirm = () => new Promise(f => requestAnimationFrame(() => setTimeout(f, 0)));
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Schloss', a, w || l]); } catch (e) {} }, einmal = {}, zaehlEinmal = (a, w) => { if (!einmal[a + w]) { einmal[a + w] = 1; zaehl(a, w); } };
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) || sonst; } catch (e) { return sonst; } }, merke = (k, w) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch (e) {} }, wuerfel = () => Math.floor(Math.random() * 1e9);

  /* ---------- Nachladen: Rechenwerk, Zeichner, Schriften, Bilder ---------- */
  const da = {}, skript = n => da[n] = da[n] || new Promise((f, w) => { const s = neu('script'); s.src = `${ORT}${n}.js?v=${D.v[n]}`; s.onload = f; s.onerror = () => { s.remove(); delete da[n]; w(new Error(n)); }; document.head.append(s); });
  const bild = n => new Promise((f, w) => { const B = window.TFBlatt.B; if (B[n]) return f(); const i = new Image(); i.onload = () => { B[n] = i; f(); }; i.onerror = w; i.src = `${ORT}bild/${n}.webp`; });
  const SCHRIFT = ["400 40px 'ZS Limelight'", "400 40px 'ZS Gothic'", "400 40px 'ZS Alt'", "700 40px 'ZS Alt'", "italic 400 40px 'ZS Alt'", "400 40px 'La Belle Aurore'", "400 40px 'Special Elite'", "600 40px 'Inter'"];
  let werk; const bereit = () => werk = werk || skript('zahlen').then(() => skript('blaetter')).then(() => Promise.all([bild('finger'), bild('korn'), ...SCHRIFT.map(f => document.fonts.load(f, 'Aäé1'))])).then(() => window.TFBlatt).catch(e => { werk = null; throw e; }), druckbereit = () => bereit().then(() => skript('druck'));   // druck.js baut auf blaetter.js auf, darum erst danach laden

  /* ---------- Die Zahl ---------- */
  const z = Object.assign({ code: MUSTER, saat: {} }, lies('tf_schloss', {})); if (!/^\d{3,5}$/.test(z.code)) z.code = MUSTER; if (!z.saat || typeof z.saat !== 'object') z.saat = {};
  const oben = $('.zs-start .zs-schloss'), wink = $('.zs-wink'), schloss = oben && R.schloss(oben, { zahl: z.code, ring: D.sl.ring, neu: c => zahl(c), greift: () => wink.classList.add('weg'), enter: () => $('.zs-machen').click() });
  if (oben) { oben.setAttribute('role', 'group'); oben.setAttribute('aria-label', `${D.sl.gruppe}. ${D.sl.hilfe}`); }
  const zeige = () => { $$('.zs-code').forEach(e => { e.textContent = z.code; }); $$('input[name="zs-n"]').forEach(e => { e.checked = +e.value === z.code.length; }); };
  function zahl(c, still) { if (c === z.code) return; z.code = c; wink.classList.add('weg'); merke('tf_schloss', z); zeige(); stationen(); if (!still) zaehlEinmal('Zahl', c.length + ' Ziffern'); zeichneBald(); }
  const zufallszahl = n => { let c; do c = String(Math.floor(Math.random() * 10 ** n)).padStart(n, '0'); while (new Set(c).size < Math.min(n, 4) || c === z.code); return c; };
  $$('input[name="zs-n"]').forEach(e => an(e, 'change', () => { const n = +e.value, c = z.code.length > n ? z.code.slice(0, n) : z.code + zufallszahl(n - z.code.length || 1).slice(0, n - z.code.length); schloss.setze(c, true); R.klang('klick'); zahl(c); }));
  an($('.zs-zufall'), 'click', () => { const c = zufallszahl(z.code.length); schloss.setze(c); R.klang('klick'); setTimeout(() => zahl(c), ruhig() ? 0 : 650); });
  const tonknopf = $('.zs-tonknopf'), tonzeigen = () => { const s = R.stumm(); tonknopf.setAttribute('aria-pressed', String(s)); tonknopf.setAttribute('aria-label', s ? D.sl.ton_an : D.sl.ton_aus); }; an(tonknopf, 'click', () => { R.stumm(!R.stumm()); tonzeigen(); R.klang('klick'); }); if (tonknopf) tonzeigen();
  an($('.zs-machen'), 'click', async e => { e.preventDefault(); schloss.auf(true); await warte(ruhig() ? 60 : 620); hin($('#raetsel')); setTimeout(() => schloss.auf(false), 1300); });

  /* ---------- Schlüsselbrett und Blatt ---------- */
  const regal = $('.zs-regal'), zimmer = $$('.zs-zimmer'), haken = $$('.zs-haken'); let jetzt = 1, lauf = 0; const fertige = {};
  const art = n => zimmer[n - 1].dataset.art, saatVon = n => z.saat[n] || SAAT, istMuster = n => z.code === MUSTER && saatVon(n) === SAAT;
  const raetsel = (a, c, s) => { const k = `${a}|${c}|${s}`; if (!fertige[k]) { const w = Object.keys(fertige); if (w.length > 24) delete fertige[w[0]]; fertige[k] = window.TFBlatt.raetsel(a, c, s); } return fertige[k]; };
  const male = (c, a, code, s, o, b) => { const F = window.TFBlatt, k = b / F.W, h = Math.round(F.H * k); if (c.width !== Math.round(b) || c.height !== h) { c.width = Math.round(b); c.height = h; } const t = c.getContext('2d'); t.setTransform(k, 0, 0, k, 0, 0); t.imageSmoothingQuality = 'high'; F.male(t, D, raetsel(a, code, s), Object.assign({ code, mass: k }, o)); };
  const breite = p => Math.min(1500, Math.round(Math.max(300, p.clientWidth) * Math.min(3, devicePixelRatio || 1)));
  async function zeichne(n, o) {   // das Blatt in Zimmer n auf den Stand bringen; ohne Änderung bleibt das fertige Bild stehen
    const Z = zimmer[n - 1], p = $('.zs-papier', Z), c = $('canvas', p), i = $('img', p), nr = ++lauf, zeig = $('.zs-zeig', Z).getAttribute('aria-pressed') === 'true';
    if (istMuster(n) && !zeig && !o) { c.hidden = true; i.hidden = false; p.classList.remove('laedt'); return true; }
    if (!window.TFBlatt || !fertige[`${art(n)}|${z.code}|${saatVon(n)}`]) p.classList.add('laedt');
    try { await bereit(); await bildschirm(); if (nr !== lauf) return false; male(c, art(n), z.code, saatVon(n), Object.assign({ zeig: zeig ? 1 : 0 }, o), breite(p)); c.hidden = false; i.hidden = true; return true; } catch (e) { $('.zs-meld', Z).textContent = D.ba.fehler; return false; } finally { p.classList.remove('laedt'); }
  }
  let baldig; const zeichneBald = () => { clearTimeout(baldig); $$('.zs-zeig').forEach(k => zeigKnopf(k, false)); baldig = setTimeout(() => zeichne(jetzt), 120); };
  function zeigKnopf(k, w) { k.setAttribute('aria-pressed', String(w)); k.textContent = w ? D.br.verbergen : D.br.zeigen; }
  function nimm(n, von) {
    jetzt = n; zimmer.forEach((e, i) => e.classList.toggle('da', i + 1 === n)); haken.forEach((e, i) => { if (i + 1 === n) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
    if (von) { const h = haken[n - 1]; h.classList.remove('nimmt'); void h.offsetWidth; h.classList.add('nimmt'); klirr(); hin(zimmer[n - 1]); zaehlEinmal('Zimmer', String(n)); } zeichne(n);
  }
  function klirr() { R.klang('klick'); setTimeout(() => R.klang('klick'), 70); setTimeout(() => R.klang('klick'), 160); }
  if (regal) { regal.classList.add('mitjs'); haken.forEach(h => an(h, 'click', e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); nimm(+h.dataset.z, true); })); const m = /^#zimmer([1-8])$/.exec(location.hash); nimm(m ? +m[1] : 1); }
  zimmer.forEach((Z, i) => {
    const n = i + 1, zeig = $('.zs-zeig', Z), meld = $('.zs-meld', Z), p = $('.zs-papier', Z);
    an(zeig, 'click', async () => {   // Lösung Schritt für Schritt einzeichnen, so flüssig wie das Gerät es schafft
      const w = zeig.getAttribute('aria-pressed') !== 'true'; zeigKnopf(zeig, w); if (!w) { zeichne(n); return; } zaehlEinmal('Lösung', String(n)); if (!await zeichne(n, { zeig: 0 })) return; const nr = lauf; if (matchMedia('(max-width:899px)').matches) hin(Z);
      if (ruhig()) { zeichne(n); return; } const c = $('canvas', p), b = breite(p), t0 = performance.now(), dauer = 3200;
      const schritt = () => { if (nr !== lauf) return; const f = Math.min(1, (performance.now() - t0) / dauer); male(c, art(n), z.code, saatVon(n), { zeig: f }, b); if (f < 1) requestAnimationFrame(schritt); }; schritt();
    });
    an($('.zs-anders', Z), 'click', () => {   // das Räderwerk kennt je Zahl nur rund hundert Aufgaben, darum so lange würfeln, bis es wirklich eine andere ist
      const kennt = () => window.TFBlatt && JSON.stringify(raetsel(art(n), z.code, saatVon(n))), alt = kennt(); for (let i = 0; i < 20; i++) { z.saat[n] = wuerfel(); if (!alt || kennt() !== alt) break; }
      merke('tf_schloss', z); zeigKnopf(zeig, false); meld.textContent = ''; zeichne(n); });
    an($('.zs-lupe', Z), 'click', () => gross(n));
    an($('.zs-druck', Z), 'click', async e => {
      const k = e.currentTarget; if (k.disabled) return; k.disabled = true; meld.textContent = D.br.laeuft;
      try { await druckbereit(); await bildschirm(); const blob = await window.TFSchlossDruck.blatt(D, { art: art(n), code: z.code, saat: saatVon(n), raetsel, papier: papierart(), weiss: true, titel: `${setze(D.ba.datei_blatt, { n })}`, sprache: l }); lade(blob, `${setze(D.ba.datei_blatt, { n })}`); meld.textContent = D.br.fertig; zaehl('PDF Blatt', String(n)); } catch (x) { meld.textContent = D.ba.fehler; } k.disabled = false;
    });
  });
  const dateiname = t => t.replace(/[äöüÄÖÜß]/g, x => ({ ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss' }[x])).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');   // nur einfache Buchstaben, das übersteht jeden Drucker und jede Mail
  function lade(blob, name) { const a = neu('a'); a.href = URL.createObjectURL(blob); a.download = dateiname(name) + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 12e4); }
  /* großes Blatt zum Lesen und Hineinzoomen */
  async function gross(n) {
    const d = neu('dialog', 'zs-gross'), c = neu('canvas'), k = neu('button', 'btn', D.br.zu); k.type = 'button'; d.setAttribute('aria-label', setze(D.br.alt, { n, name: D.zi[n - 1].name })); d.append(k, c); document.body.append(d); d.showModal(); document.documentElement.style.overflow = 'hidden';
    an(d, 'close', () => { document.documentElement.style.overflow = ''; d.remove(); }); an(k, 'click', () => d.close()); an(d, 'click', e => { if (e.target === d) d.close(); });
    try { await bereit(); await bildschirm(); male(c, art(n), z.code, saatVon(n), { zeig: $('.zs-zeig', zimmer[n - 1]).getAttribute('aria-pressed') === 'true' ? 1 : 0 }, 1880); } catch (e) { d.close(); }
  }
  let weite = innerWidth, groesse; an(window, 'resize', () => { if (innerWidth === weite) return; weite = innerWidth; clearTimeout(groesse); groesse = setTimeout(() => { if (regal && !$('canvas', zimmer[jetzt - 1]).hidden) zeichne(jetzt); }, 250); });

  /* ---------- Der ganze Escape-Room ---------- */
  const form = $('.zs-form'), FOLGE = { 4: { leicht: [1, 2, 3, 4], gemischt: [1, 3, 5, 7], schwer: [4, 6, 7, 8] }, 5: { leicht: [1, 2, 3, 4, 6], gemischt: [1, 2, 4, 6, 7], schwer: [3, 5, 6, 7, 8] }, 6: { leicht: [1, 2, 3, 4, 5, 6], gemischt: [1, 2, 3, 4, 6, 7], schwer: [3, 4, 5, 6, 7, 8] }, 8: { leicht: [1, 2, 3, 4, 5, 6, 7, 8] } }, ANZAHL = { 30: 4, 45: 5, 60: 6, 90: 8 };
  const START = () => ({ dauer: '60', art: 'gemischt', ende: 'schloss', orte: [], schluss: '', saat: wuerfel(), ab: Math.floor(Math.random() * D.ba.orte.length) }); let h = Object.assign(START(), lies('tf_schloss_heft', {})); if (!ANZAHL[h.dauer]) h = START();
  const reihe = () => { const f = FOLGE[ANZAHL[h.dauer]]; return f[h.art] || f.leicht; }, ortVon = i => (h.orte[i] || '').trim() || D.ba.orte[(h.ab + i * 3) % D.ba.orte.length], papierart = () => form ? $('input[name="papier"]:checked', form).value : 'a4';
  /* eigene Zahl je Station, aus der Saat des Heftes: bleibt beim zweiten Druck gleich. Keine Zahl kommt doppelt vor, keine gleicht der am echten Schloss. */
  const zahlen = () => { const n = z.code.length, r = window.TFZahlen.zufall(h.saat), aus = [], f = reihe(); f.forEach((x, i) => { if (i === f.length - 1 && h.ende === 'schloss') return aus.push(z.code); let c; do c = Array.from({ length: n }, () => Math.floor(r() * 10)).join(''); while (new Set(c).size < Math.min(n, 3) || aus.includes(c) || c === z.code); aus.push(c); }); return aus; };
  function stationen() {
    if (!form) return; const liste = $('.zs-orte ol', form), f = reihe(), n = f.length; $$('.zs-anzahl').forEach(e => { e.textContent = n; });
    liste.replaceChildren(...f.map((x, i) => {
      const li = neu('li'), m = neu('img'); m.src = `${ORT}bild/schluessel/${x}.webp`; m.alt = ''; m.width = 296; m.height = 496; li.append(m); const w = { n: x, name: D.zi[x - 1].name }; if (!i) { li.append(neu('p', '', setze(D.ba.erst, w))); return li; }
      const f = neu('label'), e = neu('input'); e.type = 'text'; e.maxLength = 60; e.value = h.orte[i] || ''; e.placeholder = ortVon(i); e.dataset.i = i; f.append(neu('span', '', setze(D.ba.liegt, w)), e); li.append(f); return li;
    }));
    if (h.ende === 'handy') { const li = neu('li', 'zs-letzte'), w = neu('label'), e = neu('input'); e.type = 'text'; e.maxLength = 100; e.value = h.schluss; e.placeholder = D.ba.schluss_probe; e.dataset.i = 'x'; w.append(neu('span', '', D.ba.schluss), e); li.append(w); liste.append(li); }
    $('.zs-kiste', form).hidden = h.ende === 'handy';
  }
  if (form) {
    for (const k of ['dauer', 'art', 'ende']) { const e = $(`input[name="${k}"][value="${h[k]}"]`, form); if (e) e.checked = true; } const letter = /-(US|CA|MX|PH|CO|CL|VE|CR|GT|SV|DO|PR|PA|NI|HN)$/i.test(navigator.language || '') || (l === 'en' && !/-/.test(navigator.language || '')); $(`input[name="papier"][value="${h.papier || (letter ? 'letter' : 'a4')}"]`, form).checked = true; if (h.ton) $(`input[name="ton"][value="${h.ton}"]`, form).checked = true;
    const sichern = () => merke('tf_schloss_heft', h), artwahl = $$('.zs-fragen fieldset', form)[1]; let datei = null; const alt = () => { $('.zs-danach', form).hidden = true; $('.zs-meld', form).textContent = ''; datei = null; };
    const sperre = () => { artwahl.hidden = ANZAHL[h.dauer] === 8; };   // mit allen acht Blättern gibt es nichts zu wählen
    an(form, 'change', e => { const x = e.target; if (x.type !== 'radio') return; h[x.name] = x.value; sichern(); alt(); if (['dauer', 'art', 'ende'].includes(x.name)) { sperre(); stationen(); } });
    an(form, 'input', e => { const x = e.target; if (x.type !== 'text') return; if (x.dataset.i === 'x') h.schluss = x.value; else h.orte[x.dataset.i] = x.value; sichern(); alt(); });
    an($('.zs-raeum', form), 'click', () => { h.ab = (h.ab + 1 + Math.floor(Math.random() * (D.ba.orte.length - 1))) % D.ba.orte.length; h.orte = []; sichern(); alt(); stationen(); });
    an($('.zs-neuheft', form), 'click', () => { h.saat = wuerfel(); sichern(); alt(); $('.zs-meld', form).textContent = ''; });
    an(form, 'submit', async e => {
      e.preventDefault(); const k = $('button[type=submit]', form), m = $('.zs-los .zs-meld', form); if (k.disabled) return; k.disabled = true; alt(); m.textContent = D.br.laeuft;
      try {
        await Promise.all([druckbereit(), skript('qr')]); if (h.saat == null) h.saat = wuerfel(); sichern(); const f = reihe(), c = zahlen(), n = f.length, st = [];
        for (let i = 0; i < n; i++) { const echt = i === n - 1 && h.ende === 'schloss', text = i === n - 1 ? h.schluss.trim() || D.ba.schluss_probe : ortVon(i + 1); st.push({ zimmer: f[i], art: art(f[i]), code: c[i], saat: h.saat % 1e6 + i * 101 + 7, name: D.zi[f[i] - 1].name, tipp: D.zi[f[i] - 1].tipp, ort: i ? ortVon(i) : '', qr: echt ? null : window.TFQr.mach(`${SEITE}#k=${await R.packe(text, c[i], f[i], i === n - 1)}`), echt }); }
        const blob = await window.TFSchlossDruck.heft(D, { st, raetsel, min: h.dauer, code: z.code, handy: h.ende === 'handy', schluss: h.schluss.trim() || D.ba.schluss_probe, papier: papierart(), weiss: $('input[name="ton"]:checked', form).value === 'weiss', titel: D.ba.datei, sprache: l, qr: window.TFQr.mach(D.gruppe) }, (i, s) => { m.textContent = setze(D.ba.laeuft, { i, n: s }); });
        const name = dateiname(D.ba.datei) + '.pdf', a = $('.zs-danach a', form); if (a.dataset.url) URL.revokeObjectURL(a.dataset.url); a.href = a.dataset.url = URL.createObjectURL(blob); a.download = name; datei = new File([blob], name, { type: 'application/pdf' }); $('.zs-teilen', form).hidden = !(navigator.canShare && navigator.canShare({ files: [datei] })); $('.zs-danach', form).hidden = false; a.click(); m.textContent = setze(D.ba.fertig, { n: blob.seiten }); zaehl('PDF Heft', `${h.dauer} ${h.ende}`);
      } catch (x) { m.textContent = D.ba.fehler; if (window.console) console.warn(x); } k.disabled = false;
    });
    an($('.zs-teilen', form), 'click', () => { if (datei) navigator.share({ files: [datei], title: D.ba.datei }).catch(() => {}); }); sperre(); stationen();
  }

  /* ---------- Eine Botschaft hinter dem Schloss auf dem Handy ---------- */
  const kasten = $('.zs-kasten');
  if (kasten) {
    const feld = $('textarea', kasten), rest = $('.zs-zaehler', kasten), m = $('.zs-meld', kasten), box = $('.zs-qr'), bildqr = $('canvas', box), HOECHST = 120; let link = '', png = null;
    an(feld, 'input', () => { const n = HOECHST - feld.value.length; rest.textContent = n < 40 ? setze(D.ha.lang, { n }) : ''; box.hidden = true; m.textContent = ''; });
    an(kasten, 'submit', async e => {
      e.preventDefault(); const t = feld.value.replace(/\s+/g, ' ').trim(); if (!t) { m.textContent = D.ha.leer; feld.focus(); return; }
      try {
        await skript('qr'); link = `${SEITE}#k=${await R.packe(t, z.code, 0, true)}`; const q = window.TFQr.mach(link), c = bildqr.getContext('2d'), n = q.length + 8, s = Math.floor(720 / n), r = (720 - s * n) / 2 + 4 * s; c.fillStyle = '#fff'; c.fillRect(0, 0, 720, 720); c.fillStyle = '#000'; q.forEach((y, i) => y.forEach((x, j) => { if (x) c.fillRect(Math.round(r) + j * s, Math.round(r) + i * s, s, s); }));
        box.hidden = false; $('.zs-test', box).href = `${location.pathname}${location.search}#k=${link.split('#k=')[1]}`; const blob = await new Promise(f => bildqr.toBlob(f, 'image/png')), a = $('.zs-qrladen', box); if (a.dataset.url) URL.revokeObjectURL(a.dataset.url); a.href = a.dataset.url = URL.createObjectURL(blob); a.download = dateiname(D.ha.datei) + '.png'; png = new File([blob], a.download, { type: 'image/png' }); $('.zs-qrteilen', box).hidden = !navigator.share; box.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' }); zaehl('Handy-Schloss', z.code.length + ' Ziffern');
      } catch (x) { m.textContent = D.ga.alt; }
    });
    an($('.zs-kopie', box), 'click', async e => { const k = e.currentTarget, t = k.textContent; try { await navigator.clipboard.writeText(link); k.textContent = D.ha.kopiert; setTimeout(() => { k.textContent = t; }, 1800); } catch (x) { prompt('', link); } });
    an($('.zs-qrteilen', box), 'click', () => { const w = png && navigator.canShare && navigator.canShare({ files: [png] }) ? { files: [png] } : { url: link }; navigator.share(w).catch(() => {}); });
  }

  /* ---------- Gescannt: nur die Kiste ---------- */
  const gast = $('.zs-gast'); let gs = null, kopf = null, fehl = 0;
  function gastEin() {
    const da2 = /^#k=/.test(location.hash); document.documentElement.classList.toggle('zs-nurkiste', da2); if (!gast) return; if (!da2) { gast.hidden = true; return; }
    kopf = R.lies(location.hash); fehl = 0; gast.hidden = false; scrollTo(0, 0); $$('.langbar a,a[data-lang]').forEach(a => { a.hash = location.hash; }); $$('img[data-src]', gast).forEach(i => { i.srcset = i.dataset.srcset; i.src = i.dataset.src; i.removeAttribute('data-src'); }); const m = $('.zs-gm', gast), knopf = $('.zs-zieh', gast), zr = $('.zs-gz', gast);
    gast.classList.remove('offen', 'steigt', 'gelesen'); $('.zs-danach', gast).hidden = true; $('.zs-zettel p', gast).textContent = ''; m.textContent = ''; knopf.hidden = false; knopf.disabled = false; $('h2', gast).textContent = D.ga.h;
    if (kopf.kaputt) { m.textContent = D.ga.kaputt; knopf.hidden = true; $('.zs-gp', gast).textContent = ''; zr.textContent = ''; $('.zs-werbung', gast).hidden = true; $('.zs-danach', gast).hidden = false; return; }
    zr.textContent = kopf.zimmer ? setze(D.ga.zimmer, { n: kopf.zimmer }) : ''; $('.zs-gp', gast).textContent = kopf.zimmer ? D.ga.p : D.ga.p0; const e = $('.zs-schloss', gast), nullen = '0'.repeat(kopf.n); e.classList.remove('auf', 'faellt'); if (!gs) gs = R.schloss(e, { zahl: nullen, ring: D.sl.ring, enter: () => knopf.click(), dreht: () => { m.textContent = ''; } }); else { gs.auf(false); gs.setze(nullen, true); } e.setAttribute('role', 'group'); e.setAttribute('aria-label', `${D.sl.gruppe}. ${D.sl.hilfe}`);
    const alt = lies('tf_schloss_offen', {})[schluessel()]; if (alt) R.oeffne(kopf, alt).then(t => { if (t !== null) { gs.setze(alt, true); offen(t, true); } }).catch(() => {});
  }
  const schluessel = () => Array.from(kopf.salz).join('.');
  function passe(p) {   // lange Botschaften kleiner schreiben, bis sie auf den Zettel passen
    const s = getComputedStyle(p), platz = p.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom); let f = 1; const hoch = () => [...p.children].reduce((a, k) => a + k.offsetHeight, 0) + parseFloat(getComputedStyle(p).rowGap || 0); while (hoch() > platz && f > .5) { f -= .05; p.style.setProperty('--z', f.toFixed(2)); }
  }
  async function offen(t, sofort) {
    const m = $('.zs-gm', gast), p = $('.zs-zettel p', gast), e = $('.zs-schloss', gast), still = sofort || ruhig(); $('.zs-zieh', gast).hidden = true; const vor = kopf.zimmer && !kopf.schluss ? D.ga.naechstes : D.ga.fertig;
    p.style.removeProperty('--z'); p.replaceChildren(neu('span', '', vor), neu('b', '', t)); passe(p); if (!sofort) gs.auf(true); else gs.fest = true; if (!still) { await warte(620); e.classList.add('faellt'); await warte(430); } else e.classList.add('faellt'); gast.classList.add('offen'); if (!still) await warte(650); $('h2', gast).textContent = D.ga.h_auf; $('.zs-gp', gast).textContent = !kopf.zimmer ? D.ga.p0_auf : kopf.schluss ? D.ga.p_ende : D.ga.p_auf; gast.classList.add('steigt'); if (!still) await warte(900); gast.classList.add('gelesen'); m.textContent = `${sofort ? '' : D.ga.auf + ' '}${vor} ${t}`; $('.zs-danach', gast).hidden = false; $('.zs-werbung', gast).hidden = !kopf.schluss;
  }
  if (gast) {
    an($('.zs-zieh', gast), 'click', async e => {
      const k = e.currentTarget, m = $('.zs-gm', gast); if (k.disabled || !kopf || kopf.kaputt) return; k.disabled = true; let t = null; try { t = await R.oeffne(kopf, gs.zahl()); } catch (x) { m.textContent = D.ga.alt; k.disabled = false; return; }
      if (t === null) { gs.klemmt(); m.textContent = D.ga.falsch[Math.min(fehl++, D.ga.falsch.length - 1)]; k.disabled = false; return; } const o = lies('tf_schloss_offen', {}), w = Object.keys(o); if (w.length > 15) delete o[w[0]]; o[schluessel()] = gs.zahl(); merke('tf_schloss_offen', o); zaehl('Schloss auf', kopf.zimmer ? 'Zimmer ' + kopf.zimmer : 'Botschaft'); offen(t);
    });
    an($('.zs-selbst', gast), 'click', e => { e.preventDefault(); history.pushState(null, '', location.pathname); gastEin(); hin($('#bauen')); }); an(window, 'hashchange', gastEin); an(window, 'popstate', gastEin); gastEin();
  }
  zeige();
  if (schloss && z.code !== MUSTER) wink.classList.add('weg'); else if (schloss && !ruhig() && !/^#k=/.test(location.hash)) setTimeout(() => { if (scrollY < innerHeight * .5) schloss.wink(); }, 1500);
})();
