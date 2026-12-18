/* Truth Files · Eingang der App
   Wie auf der Website: Wischen führt durch die Stadt im Regen und die drei Sätze,
   darunter der Tatort mit „Akte öffnen“, Schreibmaschine und Lampe.
   Wer schon spielt, sieht oben den goldenen Balken „Weiterspielen“.
   ?neu=1 zeigt den Eingang wie für jemanden, der noch nie gespielt hat. */
(() => {
'use strict';
const me = document.currentScript || document.querySelector('script[data-play]');
const d = me.dataset;
const neu = /[?&]neu=1/.test(location.search);
const lang = (document.documentElement.lang || 'de').slice(0, 2) === 'en' ? 'en' : 'de';
const F = [
  {f: 'fall1', k: 'kaltakte_fall1_v2', t: d.case, u: d.play},
  {f: 'fall2', k: 'truthfiles_fall2_v1', t: d.f2, u: '/fall2/?lang=' + lang},
  {f: 'fall3', k: 'truthfiles_fall3_v1', t: d.f3, u: '/fall3/?lang=' + lang},
];
// Zuletzt geöffnete Akte zuerst, sonst die erste noch offene.
let da = [], zuletzt = '';
if (!neu){
  try { zuletzt = localStorage.getItem('tf_zuletzt') || ''; } catch (e) {}
  for (const x of F){ let S = null; try { S = JSON.parse(localStorage.getItem(x.k) || 'null'); } catch (e) {} if (S && (S.started || S.solved) && x.t){ x.S = S; da.push(x); } }
}
const w = da.find(x => x.f === zuletzt) || da.find(x => !x.S.solved) || da[0];
if (w){
  const R = ['', 'I', 'II', 'III'], bar = document.createElement('a'), b = document.createElement('b'), sp = document.createElement('span'), p = document.createElement('i');
  bar.className = 'weiterbar'; bar.href = w.u;
  b.textContent = w.S.solved ? w.t : d.cont; sp.textContent = w.S.solved ? d.arch : w.t + ' · ' + d.akt + ' ' + (R[w.S.act] || 'I');
  p.setAttribute('aria-hidden', 'true'); p.textContent = '→';
  bar.append(b, sp, p);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.classList.add('hasweiter');
}
// Store-App merken (die Hülle startet mit ?quelle=twa), damit dort nie die Browser-Kasse erscheint.
try { if (/[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '')) localStorage.setItem('tf_twa', '1'); } catch (e) {}
document.querySelectorAll('a[data-weiter]').forEach(a => { a.href = d.play; });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
})();
