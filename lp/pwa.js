/* Truth Files · als App installieren (v2, 16.12.2026)
   Der Knopf .inst ist immer sichtbar (außer in der installierten App) und tut immer etwas:
   Bietet der Browser die Installation an (beforeinstallprompt), öffnet er dessen Fenster.
   Sonst zeigt er eine kurze Anleitung für genau dieses Gerät.
   Texte je Knopf über data-ios, data-android, data-inapp, data-desktop, data-mac, data-ok
   (sonst Deutsch oder Englisch nach <html lang>). */
(() => {
'use strict';
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
const btns = [...document.querySelectorAll('.inst')];
const mm = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
const standalone = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)') || navigator.standalone === true;
const ua = navigator.userAgent || '';
const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const android = /android/i.test(ua);
const inapp = /; wv\)|FBAN|FBAV|Instagram|Line\/|WhatsApp|GSA\//i.test(ua);
const mac = !ios && /Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium|Edg\//i.test(ua);
const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
const T = en ? {
  ios: 'Tap “Share” at the bottom of Safari (the square with the arrow), then “Add to Home Screen”.',
  android: 'In Chrome, tap ⋮ at the top right, then “Install app” or “Add to Home screen”. If Truth Files is already installed, you will find it on your home screen.',
  inapp: 'This browser cannot install apps. Open truthfiles.app in Chrome or Safari and tap the install button there.',
  desktop: 'In Chrome or Edge, click the install icon at the right end of the address bar, or open the ⋮ menu and choose “Install Truth Files”. If it is already installed, open it from your start menu or desktop.',
  mac: 'In Safari, choose File and then “Add to Dock”. In Chrome, click the install icon at the right end of the address bar.',
  ok: 'OK'
} : {
  ios: 'Tippe in Safari unten auf „Teilen“ (Quadrat mit Pfeil) und dann auf „Zum Home-Bildschirm“.',
  android: 'Tippe in Chrome oben rechts auf ⋮ und dann auf „App installieren“ oder „Zum Startbildschirm hinzufügen“. Ist Truth Files schon installiert, findest du es auf dem Startbildschirm.',
  inapp: 'Dieser Browser kann keine Apps installieren. Öffne truthfiles.app in Chrome oder Safari und tippe dort auf „Als App installieren“.',
  desktop: 'Klicke in Chrome oder Edge rechts in der Adresszeile auf das Installieren-Symbol oder im Menü ⋮ auf „Truth Files installieren“. Ist es schon installiert, öffnest du es über das Startmenü oder den Desktop.',
  mac: 'In Safari: Menü „Ablage“ und dann „Zum Dock hinzufügen“. In Chrome: Installieren-Symbol rechts in der Adresszeile.',
  ok: 'OK'
};
let ev = null;
const show = on => btns.forEach(b => { b.hidden = !on; });
if (standalone) { show(false); return; }
show(true);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; });
addEventListener('appinstalled', () => { ev = null; show(false); });
const kind = () => ios ? 'ios' : inapp ? 'inapp' : android ? 'android' : mac ? 'mac' : 'desktop';
function hint(b) {
  const k = kind();
  const old = document.querySelector('.insthint');
  if (old) old.remove();
  const box = document.createElement('div');
  box.className = 'insthint'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite');
  box.innerHTML = '<p></p><button type="button"></button>';
  box.querySelector('p').textContent = (b.dataset[k] || T[k]);
  const ok = box.querySelector('button');
  ok.textContent = b.dataset.ok || T.ok;
  ok.addEventListener('click', () => box.remove());
  document.body.appendChild(box);
  try { ok.focus({ preventScroll: true }); } catch (e) {}
}
btns.forEach(b => b.addEventListener('click', async () => {
  if (ev) {
    const e = ev; ev = null;
    try {
      await e.prompt();
      const r = await e.userChoice;
      if (r && r.outcome === 'accepted') show(false);
    } catch (err) { hint(b); }
    return;
  }
  hint(b);
}));
})();
