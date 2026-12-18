/* Truth Files · Eingang der App
   Läuft von selbst ab wie ein Filmanfang: Titel, Fahrt durch die Stadt im Regen mit den drei Sätzen,
   dann der Tatort mit Schreibmaschine und Lampe, dann „Den Fall annehmen“.
   Ton startet sofort, wo das Gerät es erlaubt (installierte App); sonst ein einziger Tipp vorab.
   ?neu=1 zeigt den Eingang wie für jemanden, der noch nie gespielt hat. */
(() => {
'use strict';
const me = document.currentScript || document.querySelector('script[data-play]');
const d = me.dataset;
const wrap = document.querySelector('.hwrap'), scene = document.getElementById('scene');
const skip = document.querySelector('.appskip'), tap = document.querySelector('.apptap');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const neu = /[?&]neu=1/.test(location.search);
let S = null;
if (!neu) try { S = JSON.parse(localStorage.getItem('kaltakte_fall1_v2') || 'null'); } catch (e) {}
const back = S && (S.started || S.solved);

// Wer schon spielt, kann jederzeit oben direkt weiter; Neulinge sehen nur „Überspringen“ zum Tatort.
if (back){
  const R = ['', 'I', 'II', 'III'], bar = document.createElement('a');
  bar.className = 'weiterbar'; bar.href = d.play;
  bar.innerHTML = S.solved ? '<b>' + d.case + '</b><span>' + d.arch + '</span><i aria-hidden="true">→</i>'
    : '<b>' + d.cont + '</b><span>' + d.case + ' · ' + d.akt + ' ' + (R[S.act] || 'I') + '</span><i aria-hidden="true">→</i>';
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.classList.add('hasweiter');
  document.querySelectorAll('a[data-weiter]').forEach(a => { a.textContent = S.solved ? d.arch : d.btn; });
}
document.querySelectorAll('a[data-weiter]').forEach(a => { a.href = d.play; });

// Die Seite steht oben, egal wo sie beim letzten Mal war
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);

const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
const top0 = el => el.getBoundingClientRect().top + scrollY;
let raf = 0, paused = 0, phase = 'wait', t0 = 0, from = 0, to = 0, dur = 0;

// Fahrplan: 3,5 s Titel, 21 s Fahrt durch die Stadt (drei Sätze), 2,4 s hinab zum Tatort
function leg(target, ms){ from = scrollY; to = target; dur = ms; t0 = performance.now(); }
function step(now){
  raf = requestAnimationFrame(step);
  if (now < paused) { t0 += 16; return; }
  const k = Math.min(1, (now - t0) / dur);
  if (phase === 'title'){ if (k >= 1){ phase = 'city'; leg(top0(wrap) + wrap.offsetHeight - innerHeight, 21000); } return; }
  const y = phase === 'city' ? from + (to - from) * k : from + (to - from) * ease(k);
  scrollTo({top: y, behavior: "instant"});
  if (k >= 1){
    if (phase === 'city'){ phase = 'down'; leg(top0(scene), 2400); }
    else if (phase === 'down'){ arrive(); }
  }
}
function run(){
  if (phase !== 'wait') return;
  if (still){ jump(); return; }
  phase = 'title'; leg(0, 3500); raf = requestAnimationFrame(step);
  skip.hidden = false;
}
let arrived = false;
function arrive(){
  if (arrived) return; arrived = true;
  phase = 'scene'; cancelAnimationFrame(raf);
  scrollTo({top: top0(scene), behavior: "instant"}); skip.hidden = true;
  document.body.classList.add('atscene');
  if (window.tfScene) tfScene.begin();
}
function jump(){ cancelAnimationFrame(raf); phase = 'down'; arrive(); }
skip.addEventListener('click', jump);

// Wischt jemand selbst, hält die Fahrt kurz an und läuft dann von dort weiter
const hold = () => {
  if (phase === 'title' || phase === 'city' || phase === 'down'){
    paused = performance.now() + 2500;
    if (phase === 'city' || phase === 'down'){ from = scrollY; const left = (1 - Math.min(1, (performance.now() - t0) / dur)) * dur; t0 = paused; dur = Math.max(800, left); }
  }
};
addEventListener('wheel', hold, {passive: true});
addEventListener('touchstart', hold, {passive: true});
// Ist der Tatort von Hand erreicht, geht es dort weiter
new IntersectionObserver(es => { if (es[0].intersectionRatio > .85 && phase !== 'wait') arrive(); }, {threshold: [.85]}).observe(scene);

// Ton: sofort, wenn erlaubt; sonst ein einziger Tipp, der alles startet
let blocked = false;
addEventListener('tf-tonblock', () => {
  if (phase !== 'title' || performance.now() - t0 > 1200) { blocked = true; }
  blocked = true; cancelAnimationFrame(raf); phase = 'wait'; skip.hidden = true;
  tap.hidden = false;
});
function go(withSound){
  tap.classList.add('gone'); setTimeout(() => { tap.hidden = true; }, 700);
  if (!withSound){
    try { localStorage.setItem('tf_snd', '0'); } catch (e) {}
    dispatchEvent(new CustomEvent('tf-snd', {detail: false}));
    const b = document.querySelector('.wsnd'); if (b && window.tfTon && tfTon.on()) b.click();
  } else if (window.tfTon) tfTon.start();
  run();
}
tap.querySelector('.gatebtn').addEventListener('click', () => go(true));
tap.querySelector('.gatequiet').addEventListener('click', () => go(false));

// Start: einen Moment warten, ob der Ton anspringt (wetter.js meldet sonst tf-tonblock nach 0,6 s)
const ton = (() => { try { return localStorage.getItem('tf_snd') !== '0'; } catch (e) { return true; } })();
setTimeout(() => { if (!blocked) run(); }, ton && window.AudioContext ? 750 : 50);
})();
