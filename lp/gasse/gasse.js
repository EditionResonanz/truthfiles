/* Truth Files · gasse.js (Fassung 1, 27.12.2026): bewegte Nachtgasse im Vorspann von Fall 1, nur am hochkant gehaltenen Handy.
   Das Gemälde steht immer sofort da. Der Clip blendet erst darüber, wenn er wirklich läuft. Er bleibt ganz weg bei reduzierter Bewegung,
   Datensparen, langsamem Netz, blockiertem Abspielen (auch Stromsparmodus am iPhone), Ladefehler oder zu langem Laden.
   Fehlt diese Datei, ist alles wie vorher. window.TF_GASSE = {src, immer, meldung, gesperrt} ist nur für die Vorschau. */
(() => {
'use strict';
const O = window.TF_GASSE || {}, SRC = O.src || '/lp/gasse/nachtgasse_hoch_1.mp4', intro = document.querySelector('#intro'), kb = intro && intro.querySelector('.kb');
if (!kb) return;
const ruhig = matchMedia('(prefers-reduced-motion: reduce)'), handy = matchMedia('(max-width:599px) and (orientation:portrait)');
const sag = t => { if (O.meldung) O.meldung(t); };
const css = document.createElement('style');
css.textContent = `.gsv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}
.gsl{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;transition:opacity 1.2s;animation:kb 30s ease-out forwards}
.gsv.an,.gsl.an{opacity:1}
.gsl div{position:absolute;left:50%;top:50%;height:100%;aspect-ratio:16/9;transform:translate(-50%,-50%)}
.gsl i{position:absolute;left:40.6%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;animation:gsl 5.3s linear infinite}
.gsl i:first-child{top:49.3%;width:15%;background:radial-gradient(circle,#ffbe6957,#ffb45a1f 38%,#ffb45a00 68%)}
.gsl i:last-child{top:49.6%;width:3.4%;background:radial-gradient(circle,#ffdea080,#ffc87833 45%,#ffbe6400 70%)}
@keyframes gsl{0%,100%{opacity:.8}6%{opacity:.95}8%{opacity:.55}10%{opacity:.92}37%{opacity:.82}39%{opacity:.42}42%{opacity:.88}66%{opacity:1}69%{opacity:.6}72%{opacity:.96}}`;
document.head.appendChild(css);
let v = null, licht = null, uhr = 0, nein = false;

function grund() {
  const c = navigator.connection || {};
  if (!O.immer && !handy.matches) return 'kein Handy im Hochformat';
  if (ruhig.matches) return 'reduzierte Bewegung ist eingeschaltet';
  if (c.saveData || matchMedia('(prefers-reduced-data: reduce)').matches) return 'Datensparen ist eingeschaltet';
  if (/2g|^3g$/.test(c.effectiveType || '')) return 'das Netz ist langsam';
  return '';
}
function weg(warum) {
  clearTimeout(uhr);
  if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); v = null; }
  if (licht) { licht.remove(); licht = null; }
  if (warum) sag('Heutiges Bild: ' + warum);
}
function los() {
  if (v || nein || (O.gesperrt && O.gesperrt())) return;
  const g = grund();
  if (g) return sag('Heutiges Bild: ' + g);
  sag('Clip lädt');
  licht = document.createElement('div'); licht.className = 'gsl'; licht.setAttribute('aria-hidden', 'true'); licht.innerHTML = '<div><i></i><i></i></div>'; kb.after(licht);
  const w = v = document.createElement('video');
  w.className = 'gsv'; w.muted = w.defaultMuted = w.loop = w.playsInline = true; w.setAttribute('muted', ''); w.setAttribute('playsinline', ''); w.setAttribute('aria-hidden', 'true'); w.tabIndex = -1; w.disableRemotePlayback = true; w.preload = 'auto';
  const aus = t => { if (v === w) { nein = true; weg(t); } };
  w.addEventListener('error', () => aus('der Clip ließ sich nicht laden'));
  w.addEventListener('timeupdate', function an() {
    if (v !== w || w.currentTime <= 0 || w.paused) return;
    w.removeEventListener('timeupdate', an); clearTimeout(uhr);
    try { const a = kb.getAnimations()[0], b = licht.getAnimations().find(x => x.animationName === 'kb'); if (a && b) b.currentTime = a.currentTime; } catch (e) {}
    w.classList.add('an'); licht.classList.add('an'); sag('Clip läuft');
  });
  kb.prepend(w); w.src = SRC;
  uhr = setTimeout(() => aus('der Clip lädt zu lange'), 12000);
  spiel(w, aus);
}
function spiel(w, aus) { const p = w.play(); if (p && p.catch) p.catch(e => { if (e.name !== 'AbortError') (aus || (() => { nein = true; weg('das Abspielen ist blockiert'); }))('das Abspielen ist blockiert'); }); }
const schau = () => intro.classList.contains('on') ? los() : weg();
new MutationObserver(schau).observe(intro, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('visibilitychange', () => { if (!v) return; if (document.hidden) v.pause(); else spiel(v); });
const neu = () => { if (intro.classList.contains('on') && grund()) weg(grund()); else schau(); };
[ruhig, handy].forEach(m => m.addEventListener && m.addEventListener('change', neu));
schau();
})();
