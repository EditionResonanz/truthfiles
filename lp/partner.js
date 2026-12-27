/* Truth Files · Partnerlink: Das Kürzel aus der Adresse (?partner=…) wandert an den eigenen Links mit, bis zum Kaufblatt.
   Auf dem Gerät wird nichts abgelegt. Geladen wird die Datei nur, wenn die Adresse ein Kürzel enthält (Zeile in lp/pwa.js). */
(function () {
  'use strict';
  var m = /[?&]partner=([a-z0-9]{3,20})(?=[&#]|$)/i.exec(location.search); if (!m || window.tfPartner) return;
  window.tfPartner = 1;
  function ziel(adresse) {   // eigene Seite ohne Kürzel → Adresse mit Kürzel, sonst ''
    var u; try { u = new URL(adresse, location.href); } catch (x) { return ''; }
    if (u.origin !== location.origin || u.searchParams.has('partner') || (u.hash && u.pathname === location.pathname) || /\.[a-z0-9]{2,5}$/i.test(u.pathname.replace(/\.html$/, ''))) return '';
    u.searchParams.set('partner', m[1].toLowerCase()); return u.toString();
  }
  function einer(a) { var h = a.getAttribute('href'), z = h && h.charAt(0) !== '#' && ziel(a.href); if (z) a.href = z; }
  function alle() { document.querySelectorAll('a[href]').forEach(einer); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alle); else alle();
  // Später entstandene Links: kurz vor dem Klick
  ['pointerdown', 'focusin', 'click'].forEach(function (x) { document.addEventListener(x, function (e) { var a = e.target && e.target.closest && e.target.closest('a[href]'); if (a) einer(a); }, true); });
  // Wechsel, die ein Skript auslöst (nächster Fall, Archiv), wo der Browser das kann. Sonst bleibt das Codefeld im Kaufblatt.
  if (window.navigation && navigation.addEventListener) navigation.addEventListener('navigate', function (e) {
    if (!e.cancelable || e.hashChange || e.formData || e.downloadRequest || e.navigationType !== 'push' || (e.destination && e.destination.sameDocument)) return;
    var z = ziel(e.destination.url); if (z) { e.preventDefault(); setTimeout(function () { location.href = z; }, 0); }
  });
})();
