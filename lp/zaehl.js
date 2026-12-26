/* Truth Files · Besucherzählung mit Matomo, ohne Cookies, ohne Geräte-Merkmale, „Bitte nicht verfolgen“ wird beachtet. */
(function () {
  if (!/(^|\.)truthfiles\.app$/.test(location.hostname)) return;
  // M24: „Bitte nicht verfolgen“ und Global Privacy Control: gar nichts laden, auch keine Spielereignisse
  var n = navigator, dnt = n.doNotTrack === '1' || n.doNotTrack === 'yes' || window.doNotTrack === '1' || n.msDoNotTrack === '1' || n.globalPrivacyControl === true;
  if (dnt) return;
  var u = 'https://zaehler.truthfiles.workers.dev/';
  var _paq = window._paq = window._paq || [];
  _paq.push(['setTrackerUrl', u + 'z.php']);
  _paq.push(['setSiteId', '10']);
  _paq.push(['disableCookies']);
  _paq.push(['disableBrowserFeatureDetection']);
  _paq.push(['setDoNotTrack', true]);
  // M24: nur der Pfad, ohne Parameter (Kaufnummern, Codes, Rückkehradressen) und ohne Herkunftsadresse
  _paq.push(['setCustomUrl', location.origin + location.pathname]);
  _paq.push(['setReferrerUrl', '']);
  if (/^\/g\//.test(location.pathname)) _paq.push(['setDocumentTitle', 'Truth Files · Gruppe']);   // der Seitentitel enthält dort den Raumcode
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  // Ereignisse sammeln und gemeinsam senden: Jeder Abruf zählt auf das Tageskontingent bei Cloudflare, das sich Zählung, Kasse und Gruppe teilen.
  // Gesendet wird nach einer Minute, ab 40 Ereignissen und sofort, wenn die Seite in den Hintergrund geht oder geschlossen wird.
  var stapel = [], uhr = 0;
  function senden() {
    clearTimeout(uhr); uhr = 0;
    var t = window.Matomo && window.Matomo.getAsyncTracker && window.Matomo.getAsyncTracker();
    if (!stapel.length || !t || !t.getRequest) return;   // noch nicht geladen: bleibt liegen bis g.onload
    var liste = stapel.splice(0, 50).map(function (e) {
      return '?' + t.getRequest('e_c=' + encodeURIComponent(e[1]) + '&e_a=' + encodeURIComponent(e[2]) + (e[3] == null ? '' : '&e_n=' + encodeURIComponent(e[3])) + (e[4] == null ? '' : '&e_v=' + encodeURIComponent(e[4])) + '&ca=1');
    });
    var text = JSON.stringify({ requests: liste, send_image: 0 }), art = 'application/x-www-form-urlencoded; charset=UTF-8', ok = false;
    try { ok = n.sendBeacon(u + 'z.php', new Blob([text], { type: art })); } catch (e) {}
    if (!ok) try { fetch(u + 'z.php', { method: 'POST', body: text, headers: { 'Content-Type': art }, keepalive: true }).catch(function () {}); } catch (e) {}
    if (stapel.length) senden();
  }
  // Kaufblatt (27.12.2026): wie lange es zu sehen war und wie es verlassen wurde. Gezählt wird nur sichtbare Zeit.
  var kb = null;
  function kbZeit() { return Math.round((kb.s + (kb.ab ? Date.now() - kb.ab : 0)) / 1000); }
  function kbStufe(s) { return s < 5 ? 'unter 5 s' : s < 15 ? '5 bis 14 s' : s < 45 ? '15 bis 44 s' : s < 120 ? '45 bis 119 s' : 'ab 2 Min.'; }
  function kbDa() { return !!document.querySelector('body>.tfk'); }
  function kbMeld(wie) { var s = kbZeit(); stapel.push(['trackEvent', 'Kauf', 'Kaufblatt Dauer', kb.f + ' · ' + wie + ' · ' + kbStufe(s), s]); }
  function kauf(x) {
    if (x[1] !== 'Kauf') return;
    if (/^(Schranke gezeigt|Kaufblatt )/.test(x[2])) { if (!kb || !kbDa()) kb = { f: x[3], s: 0, ab: document.hidden ? 0 : Date.now() }; }
    else if (kb && x[2] === 'Später') { kbMeld('Später'); kb = null; }
    else if (kb && x[2] === 'Kauf begonnen') { kbMeld('Kauf begonnen'); kb.k = 1; }
    else if (x[2] === 'Gekauft') kb = null;
  }
  document.addEventListener('visibilitychange', function () {
    if (!kb) return;
    if (!document.hidden) { kb.ab = Date.now(); return; }
    if (!kbDa()) { kb = null; return; }
    kb.s += kb.ab ? Date.now() - kb.ab : 0; kb.ab = 0;
    if (!kb.k && !kb.w) { kb.w = 1; kbMeld('verlassen'); }
  });
  function abfangen() {
    var q = window._paq, alt = q.push;
    q.push = function (x) {
      if (arguments.length !== 1 || !x || x[0] !== 'trackEvent') return alt.apply(q, arguments);
      if (stapel.length < 200) { stapel.push(x.slice()); try { kauf(x); } catch (e) {} }
      if (document.hidden) { clearTimeout(uhr); uhr = 0; Promise.resolve().then(senden); }   // letzte Meldungen beim Verlassen
      else if (stapel.length >= 40) senden();
      else if (!uhr) uhr = setTimeout(senden, 60000);
    };
  }
  abfangen();
  document.addEventListener('visibilitychange', function () { if (document.hidden) senden(); });
  window.addEventListener('pagehide', senden);
  var g = document.createElement('script'); g.async = true; g.src = u + 'z.js';
  g.onload = function () { if (window._paq !== _paq) abfangen(); if (document.hidden) senden(); else if (stapel.length && !uhr) uhr = setTimeout(senden, 60000); };
  document.head.appendChild(g);
})();
