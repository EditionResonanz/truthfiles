/* Zeigt auf Übersicht und Fallseite „Freigeschaltet“, wo ein Fall auf diesem Gerät gekauft ist (tf_kauf von lp/kauf.js).
   Der Knopf „Ganzen Fall freischalten“ auf den Fallkarten öffnet das Kaufblatt (lp/kauf.js). */
(function(){
  function zeigen(){
    var f = []; try { f = (JSON.parse(localStorage.getItem('tf_kauf') || '{}').faelle) || []; } catch (e) {}
    if (window.tfKauf) f = window.tfKauf.faelle();
    var els = document.querySelectorAll('[data-fall]');
    for (var i = 0; i < els.length; i++){
      if (f.indexOf(els[i].getAttribute('data-fall')) < 0) continue;
      els[i].classList.add('frei');
      var o = els[i].querySelectorAll('[data-owned]');
      for (var k = 0; k < o.length; k++) o[k].textContent = o[k].getAttribute('data-owned');
    }
  }
  zeigen();
  function auf(ev){
    var b = ev.target.closest && ev.target.closest('[data-kauf]');
    if (!b) return;
    if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault(); ev.stopPropagation();
    var lang = (document.documentElement.lang || 'de').slice(0, 2) === 'en' ? 'en' : 'de';
    function los(){ window.tfKauf.wennFrei(zeigen); window.tfKauf.schranke({fall: b.getAttribute('data-kauf'), lang: lang, quelle: 'karte', onFrei: zeigen}); }
    if (window.tfKauf) return los();
    var s = document.createElement('script'); s.src = '/lp/kauf.js?v=2'; s.onload = function(){ if (window.tfKauf) los(); }; document.head.appendChild(s);
  }
  document.addEventListener('click', auf, true);
  document.addEventListener('keydown', auf, true);
})();
