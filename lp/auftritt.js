/* Truth Files · Auftritte: der Wachtmeister geht, die Mutter bleibt
   1. Auf der Straße (Startseite und App-Eingang): Wer durch die Gasse wischt oder „Ersten Fall gratis anspielen“ antippt, steht vor dem
      Wachtmeister. Er winkt ab, löscht die Lampe und geht. Aus dem Dunkel antwortet die Mutter. Die Lampe zündet man selbst an
      (oder sie geht nach kurzem Warten von allein an), dann steht sie da: „Übernehmen Sie diesen Fall!“ Danach erst kommen die Knöpfe.
      Solange hält die Seite an: Niemand wischt an den beiden vorbei. „Überspringen“ geht immer.
   2. Im Zimmer (Fallseite und App-Eingang): Wer den Aufruf auf der Straße schon gehört hat, hört ihn nicht noch einmal. Wer den Fall angenommen hat,
      geht gleich ins Spiel, dort fleht sie. Alle anderen (etwa von einer Suchmaschine) hören hier den Aufruf. Was die Gendarmerie sagt, sagt sie nur im
      Spiel (Bernd, 24.12.: Die Aussage darf nur einmal kommen). lp/site.js ruft bereit() beim Öffnen der Akte, los() nach der Schreibmaschine.
   Figuren: vorab gerechnete Filme aus den Gemälden (lp/auftritt/), die Stimme steckt im Film. Bild und Stimme haben damit nur eine Uhr:
   Stockt das Laden, warten beide, nie spricht die Stimme zu einem stehenden Mund.
   Fehlt ein Film (kein H.264, Datensparen, weniger Bewegung), bleibt das Gemälde stehen, und die Stimme kommt aus der MP3.
   Texte und Zeiten stehen in src/i18n/xx.json unter "auftritt". */
(() => {
'use strict';
const roh = document.getElementById('i18n'); if (!roh) return;
const A = (JSON.parse(roh.textContent) || {}).auftritt; if (!A) return;
const me = document.currentScript || document.querySelector('script[src*="auftritt.js"]');
const ORT = me.src.replace(/auftritt\.js.*$/, 'auftritt/'), SND = me.src.replace(/auftritt\.js.*$/, 'szenen/snd/');
const S = (document.documentElement.lang || 'de').slice(0, 2), L = /^(en|fr|it|es)$/.test(S) ? S : 'de', V = '?v=6';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sparen = navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || ''));
const film = !still && !sparen && !!document.createElement('video').canPlayType && document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') !== '';
const $ = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
const warte = ms => new Promise(r => setTimeout(r, ms));

// ---------- Ton: ein Ausgang für alle Auftritte ----------
let ac = null, haupt = null, bett = null, bettG = null, bettZiel = 0, ton = () => true; const buf = {};
function wach(){ if (!ac){ const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); haupt = ac.createGain(); haupt.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
const hol = (n, u) => buf[n] ? Promise.resolve() : fetch(u + n + '.mp3' + (u === ORT ? V : '')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => { buf[n] = b; }).catch(() => {});
function klang(n, g = 1, d = 0){ if (!ton() || !ac || !buf[n]) return; const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = buf[n]; a.gain.value = g; s.connect(a); a.connect(haupt); s.start(ac.currentTime + d); }
function pegel(z, sek = 1){ if (!bettG) return; const t = ac.currentTime; bettG.gain.cancelScheduledValues(t); bettG.gain.setValueAtTime(bettG.gain.value, t); bettG.gain.linearRampToValueAtTime(ton() ? z : 0, t + sek); }
function bettAn(){ if (bett || !buf.a_nacht || !ac) return; bettG = ac.createGain(); bettG.gain.value = 0; bettG.connect(haupt); bett = ac.createBufferSource(); bett.buffer = buf.a_nacht; bett.loop = true; bett.connect(bettG); bett.start(); pegel(bettZiel, 2); }
const umgebung = (z, s) => { bettZiel = z; pegel(z, s); if (window.tfTon && tfTon.leise) tfTon.leise(z < .5 ? .12 : .6, s); };       // beim Sprechen Umgebung über 20 dB unter der Stimme
let klaenge = null;
const laut = () => ton() && !!ac && ac.state === 'running';                       // Der Browser hat den Ton nach einer Berührung freigegeben
const klaengeLaden = () => { if (klaenge || !wach()) return; klaenge = Promise.all([hol('a_nacht', SND).then(bettAn), hol('x_schritte_innen', SND), ...['lampe_aus', 'lampe_an', 'tuer_schloss'].map(n => hol(n, ORT))]); };
let laufend = null;                                                               // der Film, der gerade spricht: im Hintergrund hält er an
document.addEventListener('visibilitychange', () => { if (laufend){ if (document.hidden) laufend.pause(); else laufend.play().catch(() => {}); } if (!ac) return; if (document.hidden) ac.suspend(); else if (ton()) ac.resume(); });

// ---------- Bühne: Figuren, Licht, Untertitel ----------
function buehne(ort){
  const B = {}, box = B.box = $('div', 'auftritt'); box.setAttribute('aria-live', 'off');
  $('div', 'grund', box);
  const figur = name => { const f = $('div', 'figur ' + name, box), i = $('img', '', f); i.alt = ''; i.decoding = 'async'; i.dataset.src = ORT + name + '.webp' + V; return {f, i, v: null, w: null, n: '', spricht: false, frei: false, stumm: false, s: Object.assign(new Audio(), {preload: 'none'})}; };
  B.K = ort === 'strasse' ? figur('krause') : null; const M = B.M = figur('mutter');
  $('div', 'nacht', box); const schein = $('div', 'schein', box);
  const aufg = B.aufg = $('p', 'aufgabe', box); aufg.setAttribute('role', 'status');
  const rede = B.rede = $('div', 'rede', box), wer = $('p', 'wer', rede), ut = B.ut = $('p', 'ut', rede);
  const weg = B.weg = $('button', 'weg', box); weg.type = 'button'; weg.textContent = A.skip;
  const kuenstler = [B.K, M].filter(Boolean);

  const fuell = (v, n) => { v.src = ORT + n + '.mp4' + V; v.load(); };
  const neuFilm = (F, n, schleife) => { const v = $('video', '', F.f); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true; v.preload = 'auto'; v.loop = !!schleife; if (n) fuell(v, n); return v; };
  B.bilder = () => kuenstler.forEach(F => { if (!F.i.src) F.i.src = F.i.dataset.src; });
  const nurTon = F => { if (F.n && !F.s.src){ F.s.preload = 'auto'; F.s.src = ORT + F.n + L + '.mp3' + V; } };
  if (film) kuenstler.forEach(F => { F.v = neuFilm(F); });                          // schon leer da, damit die erste Berührung sie freigeben kann
  B.laden = (F, n) => { if (F.n === n) return; F.n = n; if (F.v) fuell(F.v, n + L); else nurTon(F); };
  // Wer fertig ist, gibt seinen Film her: Einfache Geräte können nur wenige zugleich abspielen
  B.gehen = F => { F.n = ''; if (F.v){ F.v.pause(); F.v.classList.remove('zeig'); F.v.removeAttribute('src'); F.v.load(); } };
  // iPhone: Jeder Film (und jede MP3) muss einmal in einer Berührung angefasst worden sein, erst dann darf er mit Ton sprechen
  B.frei = () => { for (const F of kuenstler){ F.stumm = false; const e = F.v || F.s; if (F.spricht || F.frei || !e.paused) continue;
    F.frei = true; if (!e.src){ e.load(); continue; }
    e.muted = true; const p = e.play(); if (p) p.then(() => { if (!F.spricht){ e.pause(); if (e.currentTime > .05) e.currentTime = 0; } }).catch(() => { F.frei = false; }); } };

  // Eine Figur spricht von Sekunde a bis Sekunde b ihrer Aufnahme
  let abbruch = null;
  const bereitZu = async (v, a, ist) => {                                          // genug geladen, und der Film steht auf Sekunde a
    const bis = performance.now() + 9000;
    v.pause();                                                                     // läuft er noch stumm von der Freigabe, fängt er hier neu an
    if (Math.abs(v.currentTime - a) > .1){ if (a < .05) v.load(); else v.currentTime = a; }                   // von vorn: neu öffnen, das kann jeder Server
    let ruht = 0;                                                                  // manche Geräte laden erst beim Abspielen weiter: dann nicht warten
    while (!v.error && !ist() && performance.now() < bis && ruht < 16 && (v.readyState < 4 || v.seeking)){ await warte(50); ruht = v.networkState === 2 || v.seeking ? 0 : ruht + 1; }
    return !v.error && v.readyState >= 1;
  };
  B.sprich = (F, D, a = 0, b = D.dauer) => new Promise(fertig => {
    let ende = false, zeile = -1, t0 = 0, m = null, raf = 0;                       // m: was gerade läuft, Film mit Stimme oder nur Stimme
    const hoch = ganz => { if (ende) return; ende = true; cancelAnimationFrame(raf); abbruch = null; laufend = null; F.spricht = false; if (m && (m !== F.v || b < D.dauer || ganz !== true)) m.pause(); fertig(ganz === true); };
    abbruch = () => hoch(false); F.spricht = true;
    const uhr = () => m === F.v && m || m && !m.paused ? m.currentTime : a + (performance.now() - t0) / 1000;   // ohne Film und ohne Ton zählt die Wanduhr die Untertitel
    const spiel = async e => { for (let i = 0; i < 6 && !ende; i++){ e.muted = !laut() || F.stumm;
      try { await e.play(); return true; } catch (x) { if (x.name === 'NotAllowedError'){ if (e.muted) return false; F.stumm = true; } else if (x.name === 'NotSupportedError') return false; else await warte(60); } } return false; };   // Ton verweigert: stumm weiter, bis die nächste Berührung ihn freigibt
    let versuch = 0, alt = -1, seit = 0, davor = 0;
    function lauf(now){
      if (ende) return;
      const t = uhr();
      const zu = !laut() || F.stumm; if (m){ if (m.muted !== zu) m.muted = zu;                            // Tippt jemand erst jetzt, steigt die Stimme mitten im Film an der richtigen Stelle ein
        if (m.paused && !m.ended && !document.hidden && now - versuch > 500){ versuch = now; if (m === F.v) spiel(m); else if (laut() && t < b - .4){ m.currentTime = t; spiel(m); } } }
      if (t !== alt || document.hidden || now - davor > 1000){ alt = t; seit = now; } davor = now;
      if (m && (m.error || now - seit > 12000)) return hoch(true);                 // Netz weg: niemanden vor einem stehenden Bild warten lassen
      let i = -1; D.zeilen.forEach((z, k) => { if (t >= z[0]) i = k; });
      if (i !== zeile){ zeile = i; ut.textContent = ''; if (i >= 0 && D.zeilen[i][1]) $('span', '', ut).textContent = D.zeilen[i][1]; }
      if (t >= b - .05 || (m && m.ended)) return hoch(true);
      raf = requestAnimationFrame(lauf);
    }
    (async () => {
      const v = F.v;
      if (v && await bereitZu(v, a, () => ende)){ if (ende) return; v.playbackRate = 1; if (await spiel(v)){ m = laufend = v; v.classList.add('zeig'); } }
      if (ende){ if (v) v.pause(); return; }
      if (!m){ nurTon(F); m = F.s.src ? F.s : null; if (m){ try { m.currentTime = a; } catch (e) {} await spiel(m); if (ende){ m.pause(); return; } } }
      t0 = performance.now(); wer.textContent = D.wer; rede.classList.add('an'); lauf(t0);
    })();
  });
  B.stopp = () => { if (abbruch) abbruch(); };
  B.laeuft = () => !!abbruch;

  // Lampe: runde Fläche zum Antippen
  B.lampe = (beschriftung, zeichen) => { const z = $('button', 'zuend', box); z.type = 'button'; z.setAttribute('aria-label', beschriftung); z.innerHTML = zeichen; return z; };
  let rad = 0, radZiel = 0, raf = 0;
  B.licht = (x, y) => { const r = box.getBoundingClientRect(); box.style.setProperty('--lx', x + 'px'); box.style.setProperty('--ly', y + 'px'); radZiel = Math.hypot(r.width, r.height) * 1.5; rad = still ? radZiel : 40;
    cancelAnimationFrame(raf); const f = now => { rad += (radZiel - rad) * .035; const fl = still ? 1 : 1 + Math.sin(now / 83) * .012 + Math.sin(now / 191) * .018;
      box.style.setProperty('--r', (rad * fl) + 'px'); schein.style.opacity = Math.min(1, rad / 500) * (.72 + (fl - 1) * 7); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  B.lichtAus = () => { cancelAnimationFrame(raf); rad = 0; schein.style.opacity = 0; };
  // Nach dem letzten Wort atmet sie, blinzelt und wartet
  B.schleife = () => { if (film && !M.w) M.w = neuFilm(M, 'mutter_wartet', true); };
  B.wartet = async satz => { B.schleife(); if (!satz) rede.classList.remove('an'); weg.classList.remove('an'); if (M.w && !M.w.error){ try { M.w.currentTime = 0; await M.w.play(); M.w.classList.add('zeig'); await warte(60); if (M.v) M.v.classList.remove('zeig'); } catch (e) {} } };
  B.redetWieder = () => { ut.textContent = ''; if (M.w){ M.w.pause(); setTimeout(() => M.w.classList.remove('zeig'), 120); } };
  // Große Schrift auf kleinem Gerät: Die Überschrift darf ihr Gesicht nie verdecken. Dann rückt das Gemälde nach oben und wird etwas kleiner.
  const HAAR = .056, KINN = .55, NAH = still ? 1 : 1.07, ANKER = .34;            // Höhen im Gemälde; NAH und ANKER wie .naeher im CSS
  B.platz = h => { const f = M.f; f.style.scale = f.style.translate = ''; if (!h || getComputedStyle(h).textAlign !== 'center') return;
    const H = f.offsetHeight, ziel = h.getBoundingClientRect().top - box.getBoundingClientRect().top - 12, y = (c, s) => f.offsetTop + H * (ANKER + NAH * s * (c - ANKER));
    if (y(KINN, 1) <= ziel) return;
    const oben = Math.min(y(HAAR, 1), 44), s = Math.max(.6, Math.min(1, (ziel - oben) / (H * NAH * (KINN - HAAR))));
    f.style.scale = s.toFixed(3); f.style.translate = `0 ${(ziel - y(KINN, s)).toFixed(1)}px`; };
  weg.addEventListener('click', e => { e.stopPropagation(); B.stopp(); });
  return B;
}
const LAMPE = '<svg viewBox="0 0 64 92" aria-hidden="true"><path d="M22 40c-5 5-7 10-7 15 0 7 4 11 7 13h20c3-2 7-6 7-13 0-5-2-10-7-15V14c0-3-3-5-10-5s-10 2-10 5z" fill="rgba(255,220,180,.08)" stroke="rgba(214,178,120,.75)" stroke-width="1.6"/><path d="M20 68h24l3 8c-3 6-8 9-15 9s-12-3-15-9z" fill="#5b4120" stroke="#b98d4a" stroke-width="1.4"/><path class="docht" d="M32 66v-9" stroke="#ff7a2c" stroke-width="3.4" stroke-linecap="round"/><circle class="docht" cx="32" cy="56" r="7" fill="rgba(255,110,40,.35)"/></svg>';
const OHR = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 24h12l16-13v42L20 40H8z" fill="#f6ecd8"/><path d="M43 23c5 5 5 13 0 18M50 16c9 9 9 23 0 32" fill="none" stroke="#f6ecd8" stroke-width="4" stroke-linecap="round"/></svg>';

// ---------- 1. Auf der Straße ----------
(() => {
const wrap = document.querySelector('.hwrap'); if (!wrap || !A.ruf) return;
const app = document.body.classList.contains('app'), wurzel = document.documentElement, T = A.ruf;
const knopf = wrap.querySelector('.htitle .acts a.btn');
const seite = $('section', 'appell', document.body); seite.setAttribute('role', 'dialog'); seite.setAttribute('aria-modal', 'true'); seite.setAttribute('aria-label', A.krause.wer + ', ' + T.wer); seite.hidden = true;
const B = buehne('strasse'), {box, K, M, aufg, rede, weg} = B; seite.appendChild(box); box.classList.add('da');
const hoer = B.lampe(T.hoeren, OHR + '<b></b>'), zuend = B.lampe(A.licht, LAMPE); hoer.classList.add('hoer'); hoer.querySelector('b').textContent = T.hoeren;
const frage = $('div', 'frage', box), h2 = $('h2', '', frage), knoepfe = $('div', 'acts', frage), ja = $('a', 'btn ja', knoepfe), mehr = $('button', 'btn ghost', knoepfe), noch = $('button', 'momplay', frage);
mehr.type = noch.type = 'button'; mehr.hidden = app;
h2.textContent = T.frage; ja.textContent = T.ja; mehr.textContent = T.mehr; noch.textContent = '▶ ' + A.again; ja.href = knopf ? knopf.href : '#scene';

let offen = false, lauf = 0, fertig = false, still0 = [];
const tonAn = () => window.tfTon ? tfTon.on() : true, tonLaeuft = () => !!ac && ac.state === 'running';
const klick = e => new Promise(ok => e.addEventListener('click', () => ok(1), {once: true}));
const springe = y => { wurzel.style.scrollBehavior = 'auto'; scrollTo(0, y); wurzel.style.scrollBehavior = ''; };
const ende = () => wrap.getBoundingClientRect().bottom + scrollY;
const vorladen = () => { B.bilder(); B.laden(K, 'krause_'); };
const wecken = () => { if (!ton()) return; wach(); klaengeLaden(); B.frei(); if (window.tfTon && !tfTon.laeuft()) tfTon.start(); };

function auf(){
  if (offen) return; offen = true; ton = tonAn; vorladen();
  still0 = [...document.body.children].filter(e => e !== seite && !e.inert && !e.matches('.wsnd, script')); still0.forEach(e => { e.inert = true; });
  seite.hidden = false; void seite.offsetWidth; seite.classList.add('an'); wurzel.classList.add('appell-an');
  setTimeout(() => { if (offen) window.tfRuht = true; }, 900);                    // die verdeckte Straße rechnet nicht mit
  wecken(); ablauf(++lauf);
}
function zu(weiter){
  if (!offen) return; offen = false; lauf++; B.stopp();
  still0.forEach(e => { e.inert = false; }); window.tfRuht = false; dispatchEvent(new Event('tf-weiter')); seite.classList.remove('an'); wurzel.classList.remove('appell-an', 'appell-bittet'); umgebung(0, 1); if (window.tfTon && tfTon.leise) tfTon.leise(1, 1.5);
  if (weiter) springe(ende());                                                   // dahinter geht die Seite weiter
  setTimeout(() => { if (offen) return; seite.hidden = true; box.className = 'auftritt da'; B.lichtAus(); M.f.style.scale = M.f.style.translate = '';
    [K, M].forEach(F => { F.f.classList.remove('an', 'naeher'); [F.v, F.w].forEach(v => { if (v){ v.pause(); v.classList.remove('zeig'); } }); });
    [aufg, zuend, hoer, weg, frage, rede].forEach(e => e.classList.remove('an')); }, 700);
}
// Die Zeile oben darf seinen Helm nie berühren: Bei großer Schrift rückt er tiefer
function helmfrei(){
  K.f.style.translate = ''; if (getComputedStyle(aufg).textAlign !== 'center') return;
  const zu = aufg.getBoundingClientRect().bottom - box.getBoundingClientRect().top + 8 - (K.f.offsetTop + K.f.offsetHeight * .03); if (zu > 0) K.f.style.translate = `0 ${zu.toFixed(1)}px`;
}
async function ablauf(l){
  const da = () => l === lauf, kurz = (lang, wenig) => warte(still ? wenig : lang);
  // Er kommt aus der Tür. Oben steht, worum es geht: Du fragst, er antwortet.
  box.classList.add('k'); umgebung(.4, 1); await kurz(450, 80); if (!da()) return;
  aufg.textContent = T.anfang; helmfrei(); K.f.classList.add('an'); klang('x_schritte_innen', .5); aufg.classList.add('an');
  await kurz(1100, 200); if (!da()) return;
  // Vor dem ersten Tippen verbietet der Browser jeden Ton: Dann ist die Antwort ein Knopf. Wer nicht tippt, liest nach kurzem Warten mit.
  if (tonAn() && !tonLaeuft()){
    hoer.classList.add('an'); wurzel.classList.add('appell-bittet'); await Promise.race([klick(seite), new Promise(ok => addEventListener('tf-snd', ok, {once: true})), warte(7000)]); wurzel.classList.remove('appell-bittet'); if (!da()) return; hoer.classList.remove('an');
  }
  wecken(); B.laden(M, 'ruf_'); weg.classList.add('an'); (async () => { while (da() && !rede.classList.contains('an')) await warte(100); await warte(3200); if (da() && box.classList.contains('k') && !box.classList.contains('stimme')) aufg.classList.remove('an'); })();
  const ganz = await B.sprich(K, A.krause); if (!da()) return;
  rede.classList.remove('an'); weg.classList.remove('an'); aufg.classList.remove('an'); B.ut.textContent = '';
  klang('lampe_aus', 1); await warte(ganz ? 120 : 0); box.classList.add('dunkel'); await warte(260); if (!da()) return;
  K.f.classList.remove('an'); B.gehen(K);
  klang('x_schritte_innen', .28, .2); klang('tuer_schloss', .8, .9); umgebung(.3, 1.2);
  await kurz(ganz ? 1700 : 800, 300); if (!da()) return;
  // Aus dem Dunkel antwortet jemand, noch ohne Gesicht. Tippen macht Licht, sonst geht die Lampe nach kurzem Warten von allein an.
  box.classList.add('stimme'); const licht = klick(seite); aufg.textContent = A.aufgabe;
  setTimeout(() => { if (da() && box.classList.contains('stimme')){ aufg.classList.add('an'); zuend.classList.add('an'); } }, 1100);
  await B.sprich(M, {...T, wer: T.dunkel}, 0, T.licht); if (!da()) return; B.schleife();
  await Promise.race([licht, warte(still ? 800 : 3800)]); if (!da()) return;
  // Licht: Sie hebt den Kopf
  const z = zuend.getBoundingClientRect(), b = box.getBoundingClientRect();
  klang('lampe_an', 1); [aufg, zuend, rede].forEach(e => e.classList.remove('an')); B.ut.textContent = '';
  box.classList.remove('k', 'dunkel', 'stimme'); box.classList.add('m'); M.f.classList.add('an'); B.licht(z.left + z.width / 2 - b.left, z.top + z.height * .4 - b.top);
  if (!still) M.f.classList.add('naeher');
  await kurz(450, 80); if (!da()) return;
  setTimeout(() => { if (da() && B.laeuft()) weg.classList.add('an'); }, 1500);
  await B.sprich(M, T, T.licht); if (da()) danach();
}
function danach(){ fertig = true; try { sessionStorage.setItem('tf_ruf', '1'); } catch (e) {} B.wartet(); umgebung(.6, 2); frage.classList.add('an'); B.platz(h2); ja.focus({preventScroll: true, focusVisible: false}); }
noch.addEventListener('click', async e => {
  e.stopPropagation(); if (B.laeuft()) return; const l = lauf; wecken();
  frage.classList.remove('an'); M.f.style.scale = M.f.style.translate = ''; umgebung(.3, .6); B.redetWieder(); weg.classList.add('an');
  await B.sprich(M, T); if (l === lauf) danach();
});
mehr.addEventListener('click', () => zu(true));
ja.addEventListener('click', () => { try { const w = JSON.parse(localStorage.getItem('tf_weg') || '{}') || {}; if (!w.fall1){ w.fall1 = 'an'; localStorage.setItem('tf_weg', JSON.stringify(w)); } sessionStorage.setItem('tf_an', 'fall1'); } catch (e) {} });   // angenommen: lp/weiter.js führt beim nächsten Besuch gleich weiter
ja.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || ja.getAttribute('href') !== '#scene') return; e.preventDefault(); zu(true); if (window.tfScene) tfScene.begin(); });
seite.addEventListener('click', wecken);
addEventListener('resize', () => { if (fertig && offen) B.platz(h2); });
// Weiterwischen nach dem letzten Wort führt auf die Seite, vorher hält sie an
let ty = null; const durch = () => offen && frage.classList.contains('an');
seite.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, {passive: true});
seite.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); if (durch() && ty !== null && ty - e.touches[0].clientY > 70){ ty = null; zu(true); } }, {passive: false});
seite.addEventListener('wheel', e => { e.preventDefault(); if (durch() && e.deltaY > 20) zu(true); }, {passive: false});
addEventListener('keydown', e => { if (offen && e.key === 'Escape'){ if (durch()) zu(true); else B.stopp(); } });

// Wege hierher: durch die Gasse wischen, den großen Knopf antippen, bei der weinenden Mutter hineingehen (lp/szene.js)
let bereit = false; const wo = () => { const r = wrap.getBoundingClientRect(); return -r.top / Math.max(1, r.height - innerHeight); };
// Nur wer wirklich oben in der Gasse steht, wird am Ende aufgehalten, nicht wer mit einem Sprungziel weiter unten ankommt
['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (wo() < .6) bereit = !a || a.classList.contains('hint'); }, {passive: true, capture: true}));
function schau(){
  if (offen || fertig || !bereit) return; const p = wo();
  if (p > .02) vorladen();
  if (p >= .9){ if (p > 1) springe(ende() - innerHeight); auf(); }
}
addEventListener('scroll', schau, {passive: true});
addEventListener('load', () => setTimeout(vorladen, 2500));
if (knopf) knopf.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || fertig || offen) return; e.preventDefault(); if (window.tfTon) tfTon.start(); auf(); });
addEventListener('pageshow', e => { if (e.persisted && offen) zu(false); });
addEventListener('tf-snd', () => { if (offen) wecken(); pegel(bettZiel, .4); });
window.tfAppell = {auf, zu, offen: () => offen, fertig: () => fertig, _: {B, K, M, seite, ac: () => ac, buf}};
})();

// ---------- 2. Am Tatort ----------
(() => {
const scene = document.getElementById('scene'); if (!scene) return;
const B = buehne('tatort'), {box, M, rede, weg} = B; scene.appendChild(box);
let lief = false, fertigRuf = () => {}, tonHier = () => true, offen = false;
const R = A.ruf || A.mutter, AB = A.ruf ? R.licht : 0, FILM = A.ruf ? 'ruf_' : 'mutter_';   // der Aufruf ab dem Licht, ohne ihre Antwort an den Wachtmeister
const gehoert = () => { try { return sessionStorage.getItem('tf_ruf') === '1'; } catch (e) { return !!(window.tfAppell && tfAppell.fertig()); } };
const da = () => scene.getBoundingClientRect().bottom > innerHeight * .6;         // wer inzwischen weiterliest, wird nicht weggeholt
const kopf = () => scene.classList.contains('gesagt') ? document.querySelector('#verdict h2') : null;
function bereit(mitTon, abfrage, stumm){
  offen = true; tonHier = abfrage || (() => mitTon); ton = tonHier; B.bilder(); if (!stumm && !gehoert()) B.laden(M, FILM);
  if (mitTon){ wach(); klaengeLaden(); B.frei(); umgebung(.75, 3); }
}
// Beginnt die Szene von selbst (Fall schon angenommen), gibt manches Gerät den Ton erst mit der ersten Berührung hier frei
['touchend', 'click'].forEach(t => scene.addEventListener(t, () => { if (!offen || !ton() || (ac && ac.state === 'running')) return; wach(); klaengeLaden(); M.frei = false; B.frei(); umgebung(bettZiel || .75, 2); }, {passive: true}));
async function los(o){
  if (lief) return; lief = true; fertigRuf = o.fertig || fertigRuf; bereit(o.ton(), o.ton, !!o.weiter); bettAn();
  const b = box.getBoundingClientRect(), schweigt = !!o.weiter || gehoert();
  if (o.weiter && da()){                                                         // Angenommen ist der Fall schon: Das Licht geht ganz aus, und die Akte liegt auf dem Tisch
    await warte(still ? 100 : 500); scene.classList.add('auf'); box.classList.add('da', 'dunkel'); klang('x_schritte_innen', .4); umgebung(0, .8); await warte(still ? 80 : 900); return o.weiter();
  }
  scene.classList.add('auf'); if (!o.dunkel) klang('lampe_aus', 1); else klang('x_schritte_innen', .4); box.classList.add('da', 'dunkel'); umgebung(.4, 1);   // dunkel: Der Raum war nie hell, jemand kommt herein und macht Licht
  await warte(still ? 200 : o.dunkel ? 2200 : 1300);
  if (schweigt) B.schleife(); M.f.classList.add('an'); klang('lampe_an', 1); umgebung(.3, 1);
  box.classList.remove('dunkel'); box.classList.add('m'); B.licht(b.width / 2, b.height * .86);
  await warte(still ? 100 : schweigt ? 1300 : 500); if (!still) M.f.classList.add('naeher'); if (schweigt) return danach();
  setTimeout(() => { if (!scene.classList.contains('gesagt')) weg.classList.add('an'); }, 2500);
  await B.sprich(M, R, AB); danach();
}
function danach(){
  scene.classList.add('gesagt'); B.wartet(); umgebung(.6, 2);
  const k = document.getElementById('momPlay'); if (k){ k.textContent = '▶ ' + A.again; k.setAttribute('aria-label', A.again); }
  fertigRuf(); B.platz(kopf());
}
async function nochmal(){
  if (!scene.classList.contains('gesagt') || B.laeuft()) return false;
  document.getElementById('verdict').classList.add('hide'); scene.classList.remove('gesagt'); umgebung(.3, .6); B.redetWieder(); M.f.style.scale = M.f.style.translate = '';
  B.laden(M, FILM); const p = B.sprich(M, R, AB); weg.classList.add('an'); await p; danach(); return true;
}
addEventListener('resize', () => B.platz(kopf()));
new IntersectionObserver(e => { const da = e[0].isIntersecting; if (M.w && scene.classList.contains('gesagt')){ if (da) M.w.play().catch(() => {}); else M.w.pause(); } if (lief) pegel(da ? bettZiel : .12, 1); }).observe(scene);
addEventListener('tf-ton', () => { if (ton()) wach(); pegel(bettZiel, .4); });
window.tfAuftritt = {bereit, los, nochmal, laden: () => B.laden(M, FILM), laeuft: B.laeuft, _: {M, buf, ac: () => ac}};
})();
})();
