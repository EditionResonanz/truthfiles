/* Truth Files · Die schwarze Katze auf der Gasse
   Sie schleicht ins Bild, setzt sich, schaut den Besucher an und geht wieder. Wer sie antippt, erschreckt sie: Sie duckt sich, faucht, macht einen Buckel und jagt davon.
   Bewegungen: vorab gerechnete Bildfolgen aus dem Gemälde der Katze (lp/katze/), Maße je Blatt unten. Nichts läuft außer Sicht. */
(() => {
'use strict';
const wrap = document.querySelector('.hsticky');
if (!wrap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const me = document.currentScript || document.querySelector('script[src*="katze.js"]'), ORT = me.src.replace(/katze\.js.*$/, 'katze/'), V = '?v=1';
const roh = document.getElementById('i18n'), NAME = roh ? ((JSON.parse(roh.textContent) || {}).fenster || {}).katze || '' : '';

// Blätter: n Bilder in s Spalten, b x h je Bild; fx/fy = Punkt unter der Katze am Boden; dreh = Bilder je Sekunde
const BLATT = {
  geht: {n: 37, s: 8, b: 360, h: 279, fx: 196, fy: 267, dreh: 34},
  sitzt: {n: 24, s: 6, b: 230, h: 240, fx: 120, fy: 232, dreh: 12, pendel: true},
  flieht: {n: 20, s: 5, b: 310, h: 250, fx: 150, fy: 232, dreh: 30}
};
const TEMPO = 4 * BLATT.geht.dreh;                                 // so weit schiebt der Standfuß je Sekunde (Blattpunkte)
const el = document.createElement('button');
el.type = 'button'; el.className = 'katze'; el.setAttribute('aria-label', NAME); el.tabIndex = -1;
el.innerHTML = '<span class="ks"></span>';
const lagen = {};
for (const k in BLATT){ const B = BLATT[k], d = document.createElement('span'), r = document.createElement('span');
  for (const [x, c] of [[r, 'kr'], [d, 'kb']]){ x.className = c; x.style.width = B.b + 'px'; x.style.height = B.h + 'px'; x.style.left = -B.fx + 'px'; x.style.top = (c === 'kr' ? B.h - B.fy - 6 : -B.fy) + 'px'; x.style.backgroundSize = B.b * B.s + 'px auto'; el.appendChild(x); }
  lagen[k] = {d, r, i: -1};
}
const sh = wrap.querySelector('.hshade'); wrap.insertBefore(el, sh ? sh.nextSibling : null);

let vis = true, raf = 0, t0 = 0, art = '', boden = 0, blickrichtung = 1, merk = null, x = 0, ziel = 0, start = 0, m = .4, seite = 1, zuletzt = 0, geladen = null, wieder = 0, flucht = false, eile = 1;
new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && art && !raf){ zuletzt = performance.now(); raf = requestAnimationFrame(lauf); } }).observe(wrap);
addEventListener('tf-weiter', () => { if (vis && art && !raf){ zuletzt = performance.now(); raf = requestAnimationFrame(lauf); } });
const bild = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = ORT + n + '.webp' + V; });
function laden(){ const leg = k => bild(k).then(i => { for (const e of [lagen[k].d, lagen[k].r]) e.style.backgroundImage = `url("${i.src}")`; });
  return geladen = geladen || Promise.all([leg('geht'), leg('sitzt')]).then(() => { leg('flieht').then(() => { flucht = true; }).catch(() => {}); }); }
const ton = (n, l) => window.tfTon && tfTon.spiele && tfTon.laeuft() ? tfTon.spiele(ORT + n + '.mp3', l) : null;

// Platz suchen: am Handy rechts neben dem roten Knopf, sonst links unten auf dem Pflaster
function platz(){
  const W = wrap.clientWidth, H = wrap.clientHeight, w0 = wrap.getBoundingClientRect(), b = wrap.querySelector('.htitle .acts a.btn, .htitle a.hint'), r = b ? b.getBoundingClientRect() : null;
  m = Math.max(.29, Math.min(.5, H / 1900, W / 1150 + .06));
  boden = H * .885;
  if (W < 700){
    const rechts = r ? W - (r.right - w0.left) : W;
    if (rechts > 88){ seite = -1; start = W + 200 * m; ziel = W - Math.min(50, rechts / 2); boden = r ? Math.min(H - 104, r.bottom - w0.top + 6) : H * .8; }
    else { seite = 1; start = -200 * m; ziel = W * .16; boden = H - 78; }
  } else { seite = 1; start = -200 * m; ziel = Math.max(150, W * .23); if (r && r.bottom - w0.top > boden - 110 * m * 2) boden = Math.min(H - 34, r.bottom - w0.top + 240 * m); }
  const G = window.tfGasse; merk = G && G.bereit() ? G.merke() : null;
}
// Die Katze gehört zum Pflaster: Fährt die Kamera in die Gasse, wandert und wächst sie mit ihrer Stelle im Gemälde. Läuft auch aus lp/szene.js, gleich nach jedem Bild.
function wo(){ return merk && window.tfGasse ? tfGasse.ort(merk, x, boden) : [x, boden, 1]; }
function setz(){
  if (!art) return; const [X, Y, k] = wo(), g = m * k;
  el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) scale(${(g * blickrichtung).toFixed(4)},${g.toFixed(4)})`;
}
function draussen(){ const [X, , k] = wo(), r = 200 * m * k; return seite > 0 ? X < -r : X > wrap.clientWidth + r; }
function wechsel(k){ if (art === k) return; art = k; t0 = performance.now(); for (const j in lagen){ lagen[j].d.classList.toggle('an', j === k); lagen[j].r.classList.toggle('an', j === k); } el.classList.toggle('sitzt', k === 'sitzt'); }
function zeig(k, i){ const L = lagen[k], B = BLATT[k]; if (L.i === i) return; L.i = i; const p = `${-(i % B.s) * B.b}px ${-Math.floor(i / B.s) * B.h}px`; L.d.style.backgroundPosition = p; L.r.style.backgroundPosition = p; }
let rueck = false, sitzBis = 0, maunzt = false;
function lauf(now){
  raf = 0; if (!vis || !art || window.tfRuht) return;
  const dt = Math.min(.05, (now - zuletzt) / 1000), t = (now - t0) / 1000, B = BLATT[art]; zuletzt = now;
  let flip = seite;
  if (art === 'geht'){
    const r = rueck ? -seite : seite; flip = r; x += r * TEMPO * eile * m * dt;
    zeig('geht', Math.floor(t * B.dreh * eile) % B.n);
    if (!rueck && (ziel - x) * seite <= 0){ x = ziel; wechsel('sitzt'); maunzt = true; sitzBis = now + 11000 + Math.random() * 5000; }
    if (rueck && draussen()) return fort(48000 + Math.random() * 20000);
  } else if (art === 'sitzt'){
    const p = 2 * B.n - 2, i = Math.floor(t * B.dreh) % p; zeig('sitzt', i < B.n ? i : p - i);
    if (maunzt && t > 1.6){ maunzt = false; ton('miau', .55); }
    if (now > sitzBis && i === 0){ rueck = true; wechsel('geht'); }
  } else {
    const i = Math.floor(t * B.dreh); zeig('flieht', Math.min(i, B.n - 1));
    if (t > 1.15) davon();                                             // kurz mit Buckel stehen, dann weg
  }
  blickrichtung = flip; setz();
  raf = requestAnimationFrame(lauf);
}
function davon(){ rueck = true; eile = 2.8; wechsel('geht'); }
function fort(ms){ el.classList.remove('da'); art = ''; clearTimeout(wieder); wieder = setTimeout(komm, ms); }
function komm(){
  if (!vis || document.hidden || document.querySelector('.hwrap.schau') || (window.tfGasse && tfGasse.fahrt() > .03)){ clearTimeout(wieder); wieder = setTimeout(komm, 3000); return; }
  laden().then(() => { platz(); x = start; rueck = false; eile = 1; for (const j in lagen) lagen[j].i = -1; wechsel('geht'); zuletzt = performance.now(); el.classList.add('da'); if (!raf) raf = requestAnimationFrame(lauf); }).catch(() => {});
}
el.addEventListener('click', e => { e.stopPropagation(); if (!art || art === 'flieht') return; ton('faucht', 1.1); if (flucht && art === 'sitzt') wechsel('flieht'); else davon(); if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} });
wieder = setTimeout(komm, 3500);
window.tfKatze = {komm, el, setz};
})();
