/* Zeigt auf Übersicht und Fallseite „Freigeschaltet“, wo ein Fall auf diesem Gerät gekauft ist (tf_kauf von lp/kauf.js). */
(function(){
  var f = []; try { f = (JSON.parse(localStorage.getItem('tf_kauf') || '{}').faelle) || []; } catch (e) {}
  if (!f.length) return;
  var els = document.querySelectorAll('[data-fall]');
  for (var i = 0; i < els.length; i++){
    if (f.indexOf(els[i].getAttribute('data-fall')) < 0) continue;
    els[i].classList.add('frei');
    var o = els[i].querySelectorAll('[data-owned]');
    for (var k = 0; k < o.length; k++) o[k].textContent = o[k].getAttribute('data-owned');
  }
})();
