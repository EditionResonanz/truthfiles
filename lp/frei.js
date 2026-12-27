/* Zeigt auf Übersicht und Fallseite „Freigeschaltet“, wo ein Fall auf diesem Gerät gekauft ist (tf_kauf von lp/kauf.js).
   Der Knopf „Ganzen Fall freischalten“ auf den Fallkarten öffnet das Kaufblatt (lp/kauf.js). */
(function(){
  var seite = (document.documentElement.lang || 'de').slice(0, 2), lang = /^(en|fr|it|es)$/.test(seite) ? seite : 'de';
  /* Direkt nach einem Kauf (lp/kauf.js legt tf_stempel ab): Die Karte kommt ins Bild, dann wird „Freigeschaltet“ daraufgestempelt. */
  var warten = [];
  try { warten = JSON.parse(sessionStorage.getItem('tf_stempel') || '[]') || []; sessionStorage.removeItem('tf_stempel'); } catch (e) {}
  function stempeln(){
    var karten = [];
    for (var i = 0; i < warten.length; i++){ var k = document.querySelector('a[data-fall="' + warten[i] + '"]'); if (k) karten.push(k); }
    if (!karten.length){ warten = []; zeigen(); return; }
    var ruhig = false; try { ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    for (i = 0; i < karten.length; i++) karten[i].classList.add('in');
    var ziel = karten[0].querySelector('.stamp') || karten[0];
    try { ziel.scrollIntoView({block: 'center', behavior: ruhig ? 'auto' : 'smooth'}); } catch (e) { ziel.scrollIntoView(); }
    function einer(n){
      if (n >= karten.length){
        warten = []; zeigen();
        /* Unter der letzten gestempelten Karte: wie man den Kauf auf weiteren Geräten nutzt. */
        var tx = ''; try { tx = sessionStorage.getItem('tf_stempel_text') || ''; sessionStorage.removeItem('tf_stempel_text'); } catch (e) {}
        if (tx){ var hp = document.createElement('p'); hp.className = 'stempelhinweis'; hp.textContent = tx; var ort = karten[0].closest('.morecases') || karten[0]; if (karten.length > 1) ort = document.querySelector('.morecases') || ort; ort.insertAdjacentElement('afterend', hp); }
        return;
      }
      var k = karten[n], f = k.getAttribute('data-fall');
      warten = warten.filter(function(x){ return x !== f; }); zeigen();
      k.classList.add('gestempelt'); if (ruhig) k.classList.add('ruhig');
      var st = k.querySelector('.stamp'); if (st) st.setAttribute('role', 'status');
      var b = k.querySelector('.btn'); if (b) b.textContent = {de: 'Jetzt ermitteln', en: 'Start investigating', fr: 'Commencer l’enquête', it: "Inizia a indagare", es: "Empezar a investigar"}[lang];
      setTimeout(function(){ einer(n + 1); }, ruhig ? 0 : 650);
    }
    setTimeout(function(){ einer(0); }, ruhig ? 0 : 1100);
  }
  /* Knopf „Kaufen“ im Kopf: Sind in einem Paket noch Fälle frei, sagt er das und leuchtet golden. */
  function kaufKnopf(){
    var n = 0; try { n = (JSON.parse(localStorage.getItem('tf_paket') || 'null') || {}).frei || 0; } catch (e) {}
    var bs = document.querySelectorAll('.tkauf[data-n]');
    for (var i = 0; i < bs.length; i++){
      if (!bs[i].hasAttribute('data-k')) bs[i].setAttribute('data-k', bs[i].textContent);
      bs[i].textContent = n ? bs[i].getAttribute('data-n').replace('#', n) : bs[i].getAttribute('data-k'); bs[i].classList.toggle('offen', !!n);
    }
  }
  window.addEventListener('tf-paket', kaufKnopf);
  function zeigen(){
    kaufKnopf();
    var f = []; try { f = (JSON.parse(localStorage.getItem('tf_kauf') || '{}').faelle) || []; } catch (e) {}
    if (window.tfKauf) f = window.tfKauf.faelle();
    var els = document.querySelectorAll('[data-fall]');
    for (var i = 0; i < els.length; i++){
      var fa = els[i].getAttribute('data-fall');
      if (f.indexOf(fa) < 0 || warten.indexOf(fa) >= 0) continue;
      /* Wer einen Fall besitzt, kommt von der Karte direkt ins Spiel statt auf die Vorstellungsseite. */
      var spiel = {fall1: '/spiel.html', fall2: '/fall2/', fall3: '/fall3/', fall4: '/fall4/', fall5: '/fall5/', fall6: '/fall6/'}[fa];
      if (spiel && els[i].tagName === 'A' && /silberberg|islington|kenwood|montmartre|bolog|bolon|manhattan/.test(els[i].getAttribute('href') || '')) els[i].setAttribute('href', spiel + '?lang=' + lang);
      els[i].classList.add('frei');
      var o = els[i].querySelectorAll('[data-owned]');
      for (var k = 0; k < o.length; k++) o[k].textContent = o[k].getAttribute('data-owned');
    }
  }
  zeigen();
  if (warten.length){ if (document.readyState === 'complete') stempeln(); else window.addEventListener('load', stempeln); }
  /* Nach einem Kauf heißt der Spielknopf der Startseite nicht mehr „gratis anspielen“, sondern führt in den eigenen Fall. */
  function knopf(){
    var f = []; try { f = (JSON.parse(localStorage.getItem('tf_kauf') || '{}').faelle) || []; } catch (e) {}
    if (window.tfKauf) f = window.tfKauf.faelle();
    if (!f.length) return;
    var z = ''; try { z = localStorage.getItem('tf_zuletzt') || ''; } catch (e) {}
    var w = f.indexOf(z) >= 0 ? z : f.slice().sort()[0];
    var K = {fall1: 'kaltakte_fall1_v2', fall2: 'truthfiles_fall2_v1', fall3: 'truthfiles_fall3_v1', fall4: 'truthfiles_fall4_v1', fall5: 'truthfiles_fall5_v1', fall6: 'truthfiles_fall6_v1'}, S = null;
    try { S = JSON.parse(localStorage.getItem(K[w]) || 'null'); } catch (e) {}
    var lief = !!(S && (S.started || S.solved));
    var t = {de: ['Deinen Fall spielen', 'Deinen Fall weiterspielen'], en: ['Play your case', 'Continue your case'], fr: ['Jouer ton affaire', 'Reprendre ton affaire'], it: ["Gioca il tuo caso", "Riprendi il tuo caso"], es: ["Jugar tu caso", "Seguir con tu caso"]}[lang][lief ? 1 : 0];
    var u = (w === 'fall1' ? '/spiel.html' : '/' + w + '/') + '?lang=' + lang;
    var bs = document.querySelectorAll('a.btn[data-weiter]');
    for (var i = 0; i < bs.length; i++){
      if (bs[i].id === 'vStart' || (bs[i].closest && bs[i].closest('.grpbtn'))) continue;
      bs[i].href = u; bs[i].textContent = t;
    }
  }
  knopf();
  function auf(ev){
    var b = ev.target.closest && ev.target.closest('[data-kauf],[data-tf-kaufen],[data-tf-einloesen]');
    if (!b) return;
    if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
    /* Ist der Kaufbaustein schon da, öffnet er den Laden selbst (lp/kauf.js); hier nur die Karten auffrischen lassen. */
    if (window.tfKauf && !b.hasAttribute('data-kauf')){ if (!auf.an){ auf.an = 1; window.tfKauf.wennFrei(zeigen); window.tfKauf.wennFrei(knopf); } return; }
    ev.preventDefault(); ev.stopPropagation();
    function los(){ window.tfKauf.wennFrei(zeigen); window.tfKauf.wennFrei(knopf); if (b.hasAttribute('data-tf-einloesen')) return b.click(); if (!b.hasAttribute('data-kauf')) return window.tfKauf.laden({lang: lang, onFrei: zeigen}); window.tfKauf.schranke({fall: b.getAttribute('data-kauf'), lang: lang, quelle: 'karte', onFrei: zeigen}); }
    if (window.tfKauf) return los();
    var s = document.createElement('script'); s.src = '/lp/kauf.js?v=9'; s.onload = function(){ if (window.tfKauf) los(); }; document.head.appendChild(s);
  }
  document.addEventListener('click', auf, true);
  document.addEventListener('keydown', auf, true);
})();
