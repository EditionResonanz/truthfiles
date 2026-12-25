/* Rückkehr von der Kasse: Sprache setzen, Ziel für den Link merken. Das Verbuchen macht lp/kauf.js. */
(function(){
  var l = ''; try { l = localStorage.getItem('tf_lang') || localStorage.getItem('truthfiles_lang') || ''; } catch (e) {}
  if (!l) l = (navigator.language || 'de').slice(0, 2);
  if (l !== 'en' && l !== 'fr' && l !== 'it' && l !== 'es') l = 'de';
  document.documentElement.lang = l;
  var els = document.querySelectorAll('[data-' + l + ']');
  for (var i = 0; i < els.length; i++) els[i].textContent = els[i].getAttribute('data-' + l);
  var z = ''; try { z = localStorage.getItem('tf_kauf_ziel') || ''; } catch (e) {}
  document.getElementById('weiter').href = /^\/[^/]/.test(z) ? z : '/' + l + '/';
})();
