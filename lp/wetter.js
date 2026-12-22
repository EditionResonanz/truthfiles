/* Truth Files · Regen und Donner zur Startszene
   Echte Aufnahmen (lp/audio/regen.mp3, donner_*.mp3), abgespielt mit WebAudio.
   Ton erst nach dem ersten echten Tippen oder dem Knopf (Browser erlauben es vorher nicht). Ein Wischen zählt dort nicht als
   Tippen: Deshalb wird bei jeder Berührung neu versucht, bis der Ton wirklich läuft, und der Knopf zeigt nur den wahren Zustand.
   Schalter tf_snd wie auf den Fallseiten: '0' = aus. */
(() => {
'use strict';
const btn = document.querySelector('.wsnd');
const wrap = document.querySelector('.hwrap');
if (!btn || !wrap) return;
const base = btn.dataset.base || 'lp/audio/';
const L = {on: btn.dataset.on, off: btn.dataset.off, ruf: btn.dataset.ruf};
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) { btn.hidden = true; return; }

let on = true; try { on = localStorage.getItem('tf_snd') !== '0'; } catch (e) {}
let ac = null, master = null, rainG = null, rainSrc = null, started = false, loading = null;
const buf = {};
const NAH = ['donner_nah_1', 'donner_nah_2', 'donner_nah_3'], FERN = ['donner_fern_1', 'donner_fern_2', 'donner_fern_3'];
let leise = 1;                 // 1 = voll, kleiner, solange jemand spricht
let lastNah = -1, lastFern = -1, retry = false;

let gewischt = false;
const laeuft = () => !!ac && ac.state === 'running';
function paint(){
  const an = on && laeuft();
  btn.setAttribute('aria-pressed', String(an));
  btn.classList.toggle('off', !an);
  const wartet = on && !an && gewischt && L.ruf;          // angekommen, aber noch nie getippt: Der Knopf sagt groß, was fehlt
  btn.classList.toggle('ruf', !!wartet);
  const l = an ? L.off : wartet ? L.ruf : L.on;
  btn.title = l; btn.querySelector('.lbl').textContent = l;
}
const get = n => fetch(base + n + '.mp3').then(r => r.arrayBuffer())
  .then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).then(b => (buf[n] = b));

// Lautstärke des Regens nach Lage: in der Szene voll, darunter leiser
function level(){
  const r = wrap.getBoundingClientRect();
  const past = Math.min(1, Math.max(0, (-r.bottom + innerHeight) / innerHeight));
  return (.42 - .3 * past) * leise;
}
function setRain(t = 1.2){
  if (!rainG) return;
  const v = on && !document.hidden ? level() : 0, now = ac.currentTime;
  rainG.gain.cancelScheduledValues(now);
  rainG.gain.setValueAtTime(rainG.gain.value, now);
  rainG.gain.linearRampToValueAtTime(v, now + t);
}
function startRain(){
  if (rainSrc || !buf.regen) return;
  rainSrc = ac.createBufferSource(); rainSrc.buffer = buf.regen; rainSrc.loop = true;
  rainSrc.connect(rainG); rainSrc.start();
  rainG.gain.setValueAtTime(0, ac.currentTime); setRain(3.5);
}
function start(){
  if (!on) return;
  try {
    if (!ac){
      ac = new AC(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
      rainG = ac.createGain(); rainG.gain.value = 0; rainG.connect(master);
      ac.onstatechange = () => { if (laeuft() && on){ started = true; if (rainSrc) setRain(); } paint(); };
    }
    // auf dem iPhone heißt der Zustand nach einem Anruf „interrupted“, sonst „suspended“
    if (!laeuft()) ac.resume().catch(() => {});
  } catch (e) { return; }
  if (laeuft()) started = true;
  paint();
  if (!loading) loading = get('regen').then(startRain)
    .then(() => Promise.all([...NAH, ...FERN, 'schrei'].map(n => get(n).catch(() => {}))))
    .catch(() => { loading = null; });      // kein Netz: beim nächsten Tippen noch einmal
  else setRain();
}
function stop(){
  if (ac){ setRain(.6); }
}

// Donner nach einem Blitz: nah = laut und gleich danach, fern = leiser und später
function donner(kind){
  if (!on || !started || !ac || document.hidden || leise < .5) return;      // kein Donner, solange jemand spricht
  const r = wrap.getBoundingClientRect(); if (r.bottom < innerHeight * .2) return;
  const nah = kind === 'nah' || (kind !== 'fern' && Math.random() < .4);
  let i, list = nah ? NAH : FERN;
  do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === (nah ? lastNah : lastFern));
  if (nah) lastNah = i; else lastFern = i;
  const b = buf[list[i]]; if (b) lastDonner = ac.currentTime;
  if (!b){ if (loading && !retry){ retry = true; loading.then(() => { retry = false; donner(nah ? 'nah' : 'fern'); }); } return; }
  const s = ac.createBufferSource(); s.buffer = b;
  const g = ac.createGain(); g.gain.value = nah ? .85 : .5 + Math.random() * .2;
  let out = g;
  if (ac.createStereoPanner){ const p = ac.createStereoPanner(); p.pan.value = (Math.random() - .5) * (nah ? .5 : 1.2); g.connect(p); out = p; }
  out.connect(master); s.connect(g);
  // Regen kurz etwas zurücknehmen, damit der Donner Raum hat
  const d = nah ? .12 + Math.random() * .35 : 1.4 + Math.random() * 2.2, t = ac.currentTime + d;
  s.start(t);
  if (nah && rainG){ const v = level(); rainG.gain.cancelScheduledValues(t); rainG.gain.setValueAtTime(v, t);
    rainG.gain.linearRampToValueAtTime(v * .6, t + .3); rainG.gain.linearRampToValueAtTime(v, t + 4); }
}
window.tfDonner = donner;

// Ein ferner Schrei aus der Tiefe der Gasse: wortlos, leise, höchstens einmal je Besuch,
// frühestens 45 Sekunden nach Beginn des Tons und nur, wenn die Szene im Bild ist.
let schreiT = 0, schreiDone = false, lastDonner = 0;
function schrei(){
  if (schreiDone || !on || !started || !ac || document.hidden || !buf.schrei || leise < .5) return;
  const r = wrap.getBoundingClientRect(); if (r.bottom < innerHeight * .5) return;
  if (ac.currentTime - lastDonner < 5) return;
  schreiDone = true;
  try { sessionStorage.setItem('tf_schrei', '1'); } catch (e) {}
  const s = ac.createBufferSource(); s.buffer = buf.schrei;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  const g = ac.createGain(); g.gain.value = .3;
  s.connect(lp); lp.connect(g);
  if (ac.createStereoPanner){ const p = ac.createStereoPanner(); p.pan.value = Math.random() < .5 ? -.35 : .35; g.connect(p); p.connect(master); }
  else g.connect(master);
  s.start(ac.currentTime + .05);
}
setInterval(() => {
  try { if (sessionStorage.getItem('tf_schrei')) schreiDone = true; } catch (e) {}
  if (!started || schreiDone) return;
  schreiT += 1;
  if (schreiT >= 45 && (schreiT >= 90 || Math.random() < .03)) schrei();
}, 1000);

btn.addEventListener('click', () => {
  if (on && laeuft()){ on = false; stop(); }
  else { on = true; start(); setRain(); }
  try { localStorage.setItem('tf_snd', on ? '1' : '0'); } catch (e) {}
  paint();
  dispatchEvent(new CustomEvent('tf-snd', {detail: on}));
});
// Tippen, Klick oder Taste startet die Atmosphäre. Die Hörer bleiben: Reicht eine Berührung nicht (Wischen), versucht es die nächste.
const weck = e => {
  if (!on || laeuft() || document.hidden) return;
  if (e.target.closest && e.target.closest('.wsnd')) return;
  start();
};
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(t => addEventListener(t, weck, {capture: true, passive: true}));
addEventListener('scroll', () => { setRain(.4); if (!gewischt && scrollY > 60){ gewischt = true; setTimeout(paint, 700); } }, {passive: true});
document.addEventListener('visibilitychange', () => {
  if (!ac) return;
  if (document.hidden) ac.suspend(); else if (on && started){ ac.resume().catch(() => {}); setRain(); }
});
btn.hidden = false; paint(); setTimeout(() => { gewischt = true; paint(); }, 1200);
// App: Ton gleich beim Öffnen versuchen (installierte Apps dürfen das meist). Bleibt er gesperrt, meldet die Seite das.
window.tfTon = {start, on: () => on, laeuft,
  // Regen zurücknehmen, solange jemand spricht (0 bis 1)
  leise(z, sek = .5){ leise = z; setRain(sek); },
  // einzelnes Geräusch über denselben Ausgang; url ohne Endung wird einmal geladen
  async spiele(url, laut = 1){
    if (!on) return null; start(); if (!ac) return null;
    if (!buf[url]) try { buf[url] = await fetch(url).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))); } catch (e) { return null; }
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[url]; g.gain.value = laut; s.connect(g); g.connect(master); s.start();
    return {dauer: s.buffer.duration, aus(sek = .4){ const t = ac.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + sek); }};
  }};
if (document.body.hasAttribute('data-autoton') && on){
  start();
  setTimeout(() => { if (!(ac && ac.state === 'running')) dispatchEvent(new Event('tf-tonblock')); }, 600);
}
})();
