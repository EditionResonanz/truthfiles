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
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  var g = document.createElement('script'); g.async = true; g.src = u + 'z.js';
  document.head.appendChild(g);
})();
