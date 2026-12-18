/* Rückkehr von der Kasse: Sprache setzen, Ziel für den Link merken. Das Verbuchen macht lp/kauf.js. */
(function(){
  var l = 'de'; try { l = localStorage.getItem('tf_lang') || (navigator.language || 'de').slice(0, 2); } catch (e) {}
  if (l !== 'en') l = 'de';
  document.documentElement.lang = l;
  var els = document.querySelectorAll('[data-' + l + ']');
  for (var i = 0; i < els.length; i++) els[i].textContent = els[i].getAttribute('data-' + l);
  var z = ''; try { z = localStorage.getItem('tf_kauf_ziel') || ''; } catch (e) {}
  document.getElementById('weiter').href = /^\/[^/]/.test(z) ? z : '/' + l + '/';
})();
