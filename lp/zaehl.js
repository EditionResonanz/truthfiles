/* Truth Files · Besucherzählung mit Matomo, ohne Cookies, ohne Geräte-Merkmale, „Bitte nicht verfolgen“ wird beachtet. */
(function () {
  if (!/(^|\.)truthfiles\.app$/.test(location.hostname)) return;
  var u = 'https://zaehler.truthfiles.workers.dev/';
  var _paq = window._paq = window._paq || [];
  _paq.push(['setTrackerUrl', u + 'z.php']);
  _paq.push(['setSiteId', '10']);
  _paq.push(['disableCookies']);
  _paq.push(['disableBrowserFeatureDetection']);
  _paq.push(['setDoNotTrack', true]);
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  var g = document.createElement('script'); g.async = true; g.src = u + 'z.js';
  document.head.appendChild(g);
})();
