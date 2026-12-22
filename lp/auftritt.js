/* Truth Files · Auftritt am Tatort
   Nach den vier Spuren: Der Wachtmeister winkt ab, löscht die Lampe und geht. Es ist dunkel.
   Wer die Lampe wieder anzündet, sieht die Mutter. Sie hebt den Kopf und sagt ihren Satz. Dann erst kommen die Knöpfe.
   Figuren: vorab gerechnete Filme aus den Gemälden (lp/auftritt/), stumm; die Stimme läuft daneben und gibt den Takt vor.
   Fehlt ein Film (kein H.264, Datensparen, weniger Bewegung), bleibt das Gemälde stehen, die Stimme spricht trotzdem.
   Texte und Zeiten stehen in src/i18n/xx.json unter "auftritt". lp/site.js ruft bereit() beim Öffnen der Akte und los() nach den Spuren. */
(() => {
'use strict';
const scene = document.getElementById('scene'), roh = document.getElementById('i18n');
if (!scene || !roh) return;
const A = (JSON.parse(roh.textContent) || {}).auftritt;
if (!A) return;
const me = document.currentScript || document.querySelector('script[src*="auftritt.js"]');
const ORT = me.src.replace(/auftritt\.js.*$/, 'auftritt/'), SND = me.src.replace(/auftritt\.js.*$/, 'szenen/snd/');
const L = (document.documentElement.lang || 'de').slice(0, 2) === 'en' ? 'en' : 'de', V = '?v=1';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sparen = navigator.connection && (navigator.connection.saveData || /(^|-)2g$/.test(navigator.connection.effectiveType || ''));
const film = !still && !sparen && !!document.createElement('video').canPlayType && document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') !== '';
const $ = (t, c, p) => { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; };
const zoegern = ms => new Promise(r => setTimeout(r, ms));

// ---------- Aufbau ----------
const box = $('div', 'auftritt'); box.setAttribute('aria-live', 'off');
$('div', 'grund', box);
function figur(name){
  const f = $('div', 'figur ' + name, box), i = $('img', '', f); i.alt = ''; i.decoding = 'async'; i.dataset.src = ORT + name + '.webp' + V;
  return {f, i, v: null, w: null};
}
const K = figur('krause'), M = figur('mutter');
const nacht = $('div', 'nacht', box), schein = $('div', 'schein', box);
const aufg = $('p', 'aufgabe', box); aufg.setAttribute('role', 'status');
const zuend = $('button', 'zuend', box); zuend.type = 'button'; zuend.setAttribute('aria-label', A.licht);
zuend.innerHTML = '<svg viewBox="0 0 64 92" aria-hidden="true"><path d="M22 40c-5 5-7 10-7 15 0 7 4 11 7 13h20c3-2 7-6 7-13 0-5-2-10-7-15V14c0-3-3-5-10-5s-10 2-10 5z" fill="rgba(255,220,180,.08)" stroke="rgba(214,178,120,.75)" stroke-width="1.6"/><path d="M20 68h24l3 8c-3 6-8 9-15 9s-12-3-15-9z" fill="#5b4120" stroke="#b98d4a" stroke-width="1.4"/><path class="docht" d="M32 66v-9" stroke="#ff7a2c" stroke-width="3.4" stroke-linecap="round"/><circle class="docht" cx="32" cy="56" r="7" fill="rgba(255,110,40,.35)"/></svg>';
const rede = $('div', 'rede', box), wer = $('p', 'wer', rede), ut = $('p', 'ut', rede);
const weg = $('button', 'weg', box); weg.type = 'button'; weg.textContent = A.skip;
scene.appendChild(box);

// ---------- Ton ----------
let ton = () => true, ac = null, haupt = null, bett = null, bettG = null; const buf = {};
const stimme = {k: new Audio(), m: new Audio()};
stimme.k.preload = stimme.m.preload = 'none';
function wach(){ if (!ac){ const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); haupt = ac.createGain(); haupt.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; }
const hol = (n, u) => fetch(u + n + '.mp3' + (u === ORT ? V : '')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))).then(b => (buf[n] = b)).catch(() => {});
function klang(n, g = 1, d = 0){ if (!ton() || !ac || !buf[n]) return; const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = buf[n]; a.gain.value = g; s.connect(a); a.connect(haupt); s.start(ac.currentTime + d); }
function bettPegel(z, sek = 1){ if (!bettG) return; const t = ac.currentTime; bettG.gain.cancelScheduledValues(t); bettG.gain.setValueAtTime(bettG.gain.value, t); bettG.gain.linearRampToValueAtTime(ton() ? z : 0, t + sek); }
let bettZiel = .75;
function bettAn(){ if (bett || !buf.a_nacht || !ac) return; bettG = ac.createGain(); bettG.gain.value = 0; bettG.connect(haupt); bett = ac.createBufferSource(); bett.buffer = buf.a_nacht; bett.loop = true; bett.connect(bettG); bett.start(); bettPegel(bettZiel, 3); }
const bettAuf = (z, s) => { bettZiel = z; bettPegel(z, s); if (window.tfTon && tfTon.leise) tfTon.leise(z < .5 ? .35 : 1, s); };

// ---------- Vorladen: die Filme erst, wenn die Akte offen ist ----------
let geladen = 0;
function neuFilm(f, n, schleife){ const v = $('video', '', f); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.disablePictureInPicture = true; v.preload = 'auto'; v.loop = !!schleife; v.src = ORT + n + '.mp4' + V; v.load(); return v; }
function bereit(mitTon, abfrage){
  ton = abfrage || (() => mitTon);
  for (const [s, n] of [[stimme.k, 'krause_'], [stimme.m, 'mutter_']]) if (!s.src){ s.preload = 'auto'; s.src = ORT + n + L + '.mp3' + V; }
  if (mitTon){
    // iPhone: jedes Tonelement muss einmal in einer Berührung angelaufen sein
    for (const s of [stimme.k, stimme.m]){ s.muted = true; const p = s.play(); if (p) p.then(() => { s.pause(); s.currentTime = 0; s.muted = false; }).catch(() => { s.muted = false; }); }
    wach();
  }
  if (!geladen){ geladen = 1;
    if (wach()){ hol('a_nacht', SND).then(bettAn); hol('x_schritte_innen', SND); ['lampe_aus', 'lampe_an', 'tuer_schloss'].forEach(n => hol(n, ORT)); }
    K.i.src = K.i.dataset.src; M.i.src = M.i.dataset.src;
    if (film) K.v = neuFilm(K.f, 'krause_' + L);
  }
}
function mutterLaden(){ if (film && !M.v){ M.v = neuFilm(M.f, 'mutter_' + L); M.w = neuFilm(M.f, 'mutter_wartet', true); } }

// ---------- Eine Figur spricht ----------
let abbruch = null;
function sprich(F, s, D){
  return new Promise(fertig => {
    let ende = false, zeile = -1, t0 = 0, mitBild = false, raf = 0;
    const v = F.v, hoch = () => { if (ende) return; ende = true; cancelAnimationFrame(raf); abbruch = null; s.pause(); fertig(); };
    abbruch = hoch;
    const uhr = () => !s.paused && s.currentTime > 0 ? s.currentTime : mitBild ? v.currentTime : (performance.now() - t0) / 1000;
    function lauf(){
      if (ende) return;
      const t = uhr(); s.muted = !ton();
      if (mitBild && !s.paused && s.currentTime > 0){ const d = v.currentTime - s.currentTime;
        if (Math.abs(d) > .4) v.currentTime = s.currentTime; else v.playbackRate = Math.abs(d) > .04 ? Math.max(.8, Math.min(1.25, 1 - d * 1.2)) : 1; }
      let i = -1; D.zeilen.forEach((z, k) => { if (t >= z[0]) i = k; });
      if (i !== zeile){ zeile = i; ut.textContent = ''; if (i >= 0 && D.zeilen[i][1]) $('span', '', ut).textContent = D.zeilen[i][1]; }
      if (t >= D.dauer - .06 || (mitBild && v.ended)) return hoch();
      raf = requestAnimationFrame(lauf);
    }
    async function los(){
      if (v && !v.error){ // kurz auf genug Bild warten, sonst mit dem stehenden Gemälde beginnen
        const bis = performance.now() + 3500; while (v.readyState < 3 && !v.error && performance.now() < bis) await zoegern(60);
        if (ende) return;
        if (v.readyState >= 2 && !v.error){ try { v.currentTime = 0; v.playbackRate = 1; await v.play(); mitBild = true; v.classList.add('zeig'); } catch (e) {} }
      }
      if (ende) return;
      t0 = performance.now();
      try { s.currentTime = mitBild ? v.currentTime : 0; s.muted = !ton(); await s.play(); } catch (e) {}
      wer.textContent = D.wer; rede.classList.add('an'); lauf();
    }
    los();
  });
}

// ---------- Licht ----------
let rad = 0, radZiel = 0, lichtRaf = 0;
function licht(now){
  rad += (radZiel - rad) * .035;
  const fl = still ? 1 : 1 + Math.sin(now / 83) * .012 + Math.sin(now / 191) * .018;
  box.style.setProperty('--r', (rad * fl) + 'px'); schein.style.opacity = Math.min(1, rad / 500) * (.72 + (fl - 1) * 7);
  lichtRaf = requestAnimationFrame(licht);
}

// ---------- Ablauf ----------
let lief = false, fertigRuf = () => {};
const D = {k: {...A.krause}, m: {...A.mutter}};
const herzu = () => new Promise(ok => { zuend.addEventListener('click', ok, {once: true}); });
async function los(o){
  if (lief) return; lief = true; fertigRuf = o.fertig || fertigRuf;
  if (!geladen) bereit(o.ton(), o.ton); ton = o.ton; bettAn(); mutterLaden();
  scene.classList.add('auf'); box.classList.add('da', 'k');
  klang('x_schritte_innen', .5); bettAuf(.4, 1);
  await zoegern(still ? 200 : 700);
  K.f.classList.add('an'); await zoegern(still ? 200 : 900);
  weg.classList.add('an');
  await sprich(K, stimme.k, D.k);
  // Er löscht die Lampe und geht
  rede.classList.remove('an'); weg.classList.remove('an'); ut.textContent = '';
  klang('lampe_aus', 1); await zoegern(120);
  box.classList.add('dunkel'); await zoegern(260);
  K.f.classList.remove('an'); if (K.v) K.v.pause();
  klang('x_schritte_innen', .28, .3); klang('tuer_schloss', .9, 1.2); bettAuf(.75, 2);
  await zoegern(still ? 500 : 2600);
  aufg.textContent = A.aufgabe; aufg.classList.add('an'); zuend.classList.add('an'); zuend.focus({preventScroll: true});
  await herzu(); wach();
  mutter();
}
async function mutter(){
  const z = zuend.getBoundingClientRect(), b = box.getBoundingClientRect();
  box.style.setProperty('--lx', (z.left + z.width / 2 - b.left) + 'px'); box.style.setProperty('--ly', (z.top + z.height * .4 - b.top) + 'px');
  klang('lampe_an', 1); aufg.classList.remove('an'); zuend.classList.remove('an'); bettAuf(.3, 1.2);
  M.f.classList.add('an'); if (M.v) M.v.classList.add('zeig');
  box.classList.remove('k', 'dunkel'); box.classList.add('m');
  radZiel = Math.hypot(b.width, b.height) * 1.5; rad = still ? radZiel : 40; cancelAnimationFrame(lichtRaf); lichtRaf = requestAnimationFrame(licht);
  await zoegern(still ? 100 : 1500);
  if (!still) M.f.classList.add('naeher');
  setTimeout(() => { if (!scene.classList.contains('gesagt')) weg.classList.add('an'); }, 2500);
  await sprich(M, stimme.m, D.m); danach();
}
async function danach(){
  scene.classList.add('gesagt'); weg.classList.remove('an'); rede.classList.remove('an'); bettAuf(.6, 2);
  if (M.w && !M.w.error){ try { M.w.currentTime = 0; await M.w.play(); M.w.classList.add('zeig'); await zoegern(60); M.v.classList.remove('zeig'); } catch (e) {} }
  const k = document.getElementById('momPlay'); if (k){ k.textContent = '▶ ' + A.again; k.setAttribute('aria-label', A.again); }
  fertigRuf(); platz();
}
// Große Schrift auf kleinem Gerät: Die Überschrift darf ihr Gesicht nie verdecken. Dann rückt das Gemälde nach oben und wird etwas kleiner.
const HAAR = .056, KINN = .55, NAH = still ? 1 : 1.07, ANKER = .34;            // Höhen im Gemälde; NAH und ANKER wie .naeher im CSS
function platz(){
  const f = M.f; f.style.scale = f.style.translate = '';
  const h = document.querySelector('#verdict h2'); if (!h || !scene.classList.contains('gesagt') || getComputedStyle(h).textAlign !== 'center') return;
  const H = f.offsetHeight, ziel = h.getBoundingClientRect().top - box.getBoundingClientRect().top - 12, y = (c, s) => f.offsetTop + H * (ANKER + NAH * s * (c - ANKER));
  if (y(KINN, 1) <= ziel) return;
  const oben = Math.min(y(HAAR, 1), 44), s = Math.max(.6, Math.min(1, (ziel - oben) / (H * NAH * (KINN - HAAR))));
  f.style.scale = s.toFixed(3); f.style.translate = `0 ${(ziel - y(KINN, s)).toFixed(1)}px`;
}
addEventListener('resize', platz);
// Noch einmal hören
async function nochmal(){
  if (!scene.classList.contains('gesagt') || abbruch) return false;
  const kasten = document.getElementById('verdict'); kasten.classList.add('hide'); scene.classList.remove('gesagt'); bettAuf(.3, .6);
  if (M.w){ M.w.pause(); } ut.textContent = '';
  const p = sprich(M, stimme.m, D.m); setTimeout(() => { if (M.w) M.w.classList.remove('zeig'); }, 120); weg.classList.add('an'); await p; danach(); return true;
}
weg.addEventListener('click', e => { e.stopPropagation(); if (abbruch) abbruch(); });
// Außer Sicht: Bild und Ton halten an
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (ton()) ac.resume(); });
let vis = true;
new IntersectionObserver(e => { vis = e[0].isIntersecting; if (M.w && scene.classList.contains('gesagt')){ if (vis) M.w.play().catch(() => {}); else M.w.pause(); } bettPegel(vis ? bettZiel : .12, 1); }).observe(scene);
addEventListener('tf-ton', () => { if (ton()) wach(); bettPegel(vis ? bettZiel : .12, .4); });

window.tfAuftritt = {bereit, los, nochmal, laden: mutterLaden, laeuft: () => !!abbruch, _: {K, M, stimme, buf, ac: () => ac}};
})();
