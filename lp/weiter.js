/* Rückkehrer: Wer einen Fall schon begonnen hat, sieht oben einen goldenen Balken
   „Weiterspielen“ für die zuletzt geöffnete Akte (Fall 1, 2 oder 3).
   Läuft Fall 1, führen auch die Spielknöpfe direkt ins Spiel.
   Der Balken kommt auch schon, wenn ein Fall erst angenommen ist (tf_weg aus lp/auftritt.js und lp/site.js, S.weg aus dem Spiel):
   Er führt immer zum nächsten offenen Schritt, niemand fängt von vorn an. */
(function(){
  if (/[?&]neu=1/.test(location.search)) return;
  var me = document.currentScript || document.querySelector('script[data-weiter]');
  if (!me) return;
  var d = me.dataset, R = ['', 'I', 'II', 'III'];
  var seite = (document.documentElement.lang || 'de').slice(0, 2), lang = /^(en|fr|it|es)$/.test(seite) ? seite : 'de';
  var F = [
    {f: 'fall1', k: 'kaltakte_fall1_v2', t: d.case, u: d.play},
    {f: 'fall2', k: 'truthfiles_fall2_v1', t: d.f2, u: '/fall2/?lang=' + lang},
    {f: 'fall3', k: 'truthfiles_fall3_v1', t: d.f3, u: '/fall3/?lang=' + lang},
    {f: 'fall4', k: 'truthfiles_fall4_v1', t: d.f4 || {de: 'Die Vermissten von Montmartre', en: 'The Missing of Montmartre', fr: 'Les Disparues de Montmartre', it: 'Le scomparse di Montmartre', es: 'Las desaparecidas de Montmartre'}[lang], u: '/fall4/?lang=' + lang},
    {f: 'fall5', k: 'truthfiles_fall5_v1', t: d.f5 || {de: 'Das Schweigen von Bologna', en: 'The Silence of Bologna', fr: 'Le Silence de Bologne', it: 'Il silenzio di Bologna', es: 'El silencio de Bolonia'}[lang], u: '/fall5/?lang=' + lang},
    {f: 'fall6', k: 'truthfiles_fall6_v1', t: d.f6 || {de: 'Das Extrablatt von Manhattan', en: 'The Manhattan Extra', fr: 'L’Édition spéciale de Manhattan', it: 'L’edizione straordinaria di Manhattan', es: 'La edición extra de Manhattan'}[lang], u: '/fall6/?lang=' + lang}
  ];
  /* Auch beim Zurückblättern aus dem Spiel: Der Browser zeigt die Seite dann aus dem Speicher, ohne sie neu zu laden. */
  function lauf(){
  var da = [], zuletzt = '', weg = {};
  try { weg = JSON.parse(localStorage.getItem('tf_weg') || '{}') || {}; } catch (e) {}
  try { zuletzt = localStorage.getItem('tf_zuletzt') || ''; } catch (e) {}
  for (var i = 0; i < F.length; i++){
    var S = null; try { S = JSON.parse(localStorage.getItem(F[i].k) || 'null'); } catch (e) {}
    if (S && (S.started || S.solved || S.weg) && F[i].t){ F[i].S = S; da.push(F[i]); }
    else if (weg[F[i].f] && F[i].t && (weg[F[i].f] === 'tat' || d[F[i].f + 'tat'])){ F[i].S = {act: 1}; F[i].nur = weg[F[i].f] !== 'tat'; if (F[i].nur) F[i].u = d[F[i].f + 'tat']; da.push(F[i]); }
  }
  if (!da.length) return;
  var w = null;
  for (i = 0; i < da.length; i++) if (da[i].f === zuletzt) w = da[i];
  if (!w) for (i = 0; i < da.length; i++) if (!da[i].S.solved){ w = da[i]; break; }
  if (!w) w = da[0];
  /* Auf der Seite eines Falls (data-hier) gehört der Balken zu diesem Fall, wenn er schon begonnen ist. */
  var hier = d.hier || 'fall1';
  if (d.hier) for (i = 0; i < da.length; i++) if (da[i].f === hier) w = da[i];
  var solved = !!w.S.solved;
  if (!solved && !w.nur && !/[?&]los=1/.test(w.u)) w.u += '&los=1';   // angenommen oder begonnen: ohne Umweg über Titelbild und Archiv
  function go(){
    var alt = document.querySelector('.weiterbar'); if (alt) alt.remove();
    var bar = document.createElement('a');
    bar.className = 'weiterbar'; bar.href = w.u;
    var b = document.createElement('b'), s = document.createElement('span'), p = document.createElement('i');
    b.textContent = solved ? w.t : d.cont; s.textContent = solved ? d.arch : w.t + ' · ' + d.akt + ' ' + (R[w.S.act] || 'I');
    p.setAttribute('aria-hidden', 'true'); p.textContent = '→';
    bar.appendChild(b); bar.appendChild(s); bar.appendChild(p);
    document.body.insertBefore(bar, document.body.firstChild);
    document.body.classList.add('hasweiter');
    if (w.f !== hier || w.nur || me.hasAttribute('data-nurbalken')) return;
    var bs = document.querySelectorAll('a[data-weiter]');
    for (var i = 0; i < bs.length; i++) { bs[i].href = w.u; bs[i].textContent = solved ? d.arch : d.btn; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  lauf();
  addEventListener('pageshow', function(e){ if (e.persisted) lauf(); });
  window.tfWeiter = lauf;
})();
