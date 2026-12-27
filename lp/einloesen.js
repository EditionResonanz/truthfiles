/* Seite /einloesen/: Sprache setzen, Gutschein-Code aus der Adresse (#TF-…) übernehmen, Fälle wählen lassen. Das Einlösen macht lp/kauf.js.
   Der Code steht hinter dem #, geht also nicht an den Webserver. Nach dem Einlösen verschwindet er aus der Adresse. */
(function(){
  'use strict';
  var html = document.documentElement, da = (html.getAttribute('data-sprachen') || 'de en fr').split(' '), l = '';
  var m = location.search.match(/[?&]lang=([a-z]{2})/); if (m) l = m[1];
  if (!l) try { l = localStorage.getItem('tf_lang') || localStorage.getItem('truthfiles_lang') || ''; } catch (e) {}
  if (!l) l = (navigator.language || 'de').slice(0, 2);
  // Kein passender Eintrag: Englisch. Wer den Gutschein bekommt, war womöglich noch nie hier.
  if (da.indexOf(l) < 0) l = 'en';
  html.lang = l;
  var els = document.querySelectorAll('[data-' + l + ']');
  for (var i = 0; i < els.length; i++) els[i].textContent = els[i].getAttribute('data-' + l);
  document.title = {de: 'Gutschein einlösen', en: 'Redeem a voucher', fr: 'Utiliser un bon cadeau', it: 'Riscatta un buono', es: 'Canjear un vale'}[l] + ' · Truth Files';
  document.getElementById('heim').href = '/' + l + '/';
  var box = document.getElementById('faelle'), los = document.getElementById('los');
  function zeigen(){
    var f = window.tfKauf ? tfKauf.faelle().slice().sort() : []; box.textContent = '';
    f.forEach(function(x){ var p = document.createElement('p'), a = document.createElement('a'); a.className = 'kfb'; a.href = (x === 'fall1' ? '/spiel.html' : '/' + x + '/') + '?lang=' + l; a.textContent = tfKauf.fallTitel(x, l); p.appendChild(a); box.appendChild(p); });
    los.classList.toggle('zwei', f.length > 0);
  }
  function auf(code){ tfKauf.gutschein({code: code || '', lang: l, onFrei: function(){ try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} zeigen(); }}); }
  function start(){ if (!window.tfKauf || !tfKauf.gutschein) return; var c = ''; try { c = decodeURIComponent(location.hash.slice(1)); } catch (e) {} los.addEventListener('click', function(){ auf(''); }); zeigen(); if (c) auf(c); addEventListener('hashchange', function(){ if (location.hash.length > 1) location.reload(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
