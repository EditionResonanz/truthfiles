/* Rückkehrer: Wer Fall 1 schon begonnen hat, sieht oben einen goldenen Balken
   „Weiterspielen“, und die Spielknöpfe führen direkt ins Spiel. */
(function(){
  var S = null;
  try { S = JSON.parse(localStorage.getItem('kaltakte_fall1_v2') || 'null'); } catch (e) {}
  if (!S || !(S.started || S.solved) || /[?&]neu=1/.test(location.search)) return;
  var me = document.currentScript || document.querySelector('script[data-weiter]');
  if (!me) return;
  var d = me.dataset, R = ['', 'I', 'II', 'III'];
  var play = d.play, solved = !!S.solved;
  function go(){
    var bar = document.createElement('a');
    bar.className = 'weiterbar'; bar.href = play;
    bar.innerHTML = solved ? '<b>' + d.case + '</b><span>' + d.arch + '</span><i aria-hidden="true">→</i>'
      : '<b>' + d.cont + '</b><span>' + d.case + ' · ' + d.akt + ' ' + (R[S.act] || 'I') + '</span><i aria-hidden="true">→</i>';
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('hasweiter');
    var bs = document.querySelectorAll('a[data-weiter]');
    for (var i = 0; i < bs.length; i++) { bs[i].href = play; bs[i].textContent = solved ? d.arch : d.btn; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
