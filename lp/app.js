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
let S = null;
if (!neu) try { S = JSON.parse(localStorage.getItem('kaltakte_fall1_v2') || 'null'); } catch (e) {}
if (S && (S.started || S.solved)){
  const R = ['', 'I', 'II', 'III'], bar = document.createElement('a');
  bar.className = 'weiterbar'; bar.href = d.play;
  bar.innerHTML = S.solved ? '<b>' + d.case + '</b><span>' + d.arch + '</span><i aria-hidden="true">→</i>'
    : '<b>' + d.cont + '</b><span>' + d.case + ' · ' + d.akt + ' ' + (R[S.act] || 'I') + '</span><i aria-hidden="true">→</i>';
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.classList.add('hasweiter');
}
document.querySelectorAll('a[data-weiter]').forEach(a => { a.href = d.play; });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
})();
