/* Truth Files · als App installieren (v3, 18.12.2026)
   Der Knopf .inst ist immer sichtbar (außer in der installierten App). Er öffnet ein Blatt mit den vier Wegen:
   Android über Google Play, Android direkt aus Chrome, Rechner (Chrome/Edge), iPhone/iPad über Safari.
   Der Weg für genau dieses Gerät steht oben; bietet der Browser die Installation an, gibt es dort „Jetzt installieren“.
   Zu jedem Weg steht, wie man dort bezahlt (Website und direkt installierte App: Stripe; Play-Store-App: Google Play). */
(() => {
'use strict';
if (/[?&]partner=/.test(location.search)){ const s = document.createElement('script'); s.src = '/lp/partner.js'; document.head.appendChild(s); }
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
const btns = [...document.querySelectorAll('.inst')];
const mm = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
const standalone = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') || mm('(display-mode: minimal-ui)') || navigator.standalone === true;
const ua = navigator.userAgent || '';
const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const android = /android/i.test(ua);
const inapp = /; wv\)|FBAN|FBAV|Instagram|Line\/|WhatsApp|GSA\//i.test(ua);
const mac = !ios && /Macintosh/i.test(ua) && /Safari/i.test(ua) && !/Chrome|Chromium|Edg\//i.test(ua);
// Die App ist seit 19.12.2026 im Play Store: Der Eintrag „Android: über Google Play“ führt direkt dorthin.
const PLAY_URL = 'https://play.google.com/store/apps/details?id=app.truthfiles';
const TEXT = {
  de: {
    h: 'Truth Files als App', lead: 'Gleiche Fälle, gleicher Spielstand je Gerät. Such dir den Weg für dein Gerät aus.', dein: 'Dein Gerät', jetzt: 'Jetzt installieren', zu: 'Schließen', bald: 'Erscheint in Kürze', zumStore: 'Im Play Store öffnen',
    inapp: 'Dieser Browser kann keine Apps installieren. Öffne truthfiles.app in Chrome (Android, Rechner) oder Safari (iPhone, iPad).',
    wege: {
      play: ['Android: über Google Play', 'Im Play Store nach „Truth Files“ suchen und installieren.', 'Bezahlen über Google Play: alle Zahlarten deines Google-Kontos, zum Beispiel PayPal, Karte oder Guthaben.'],
      android: ['Android: direkt aus Chrome', 'In Chrome oben rechts auf ⋮ tippen, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“.', 'Bezahlen wie auf der Website: Karte, Google Pay oder Apple Pay.'],
      desktop: ['Rechner: Chrome oder Edge', 'Rechts in der Adresszeile auf das Installieren-Symbol klicken oder im Menü ⋮ „Truth Files installieren“ wählen.', 'Bezahlen wie auf der Website: Karte, Google Pay oder Apple Pay.'],
      mac: ['Mac: Safari oder Chrome', 'In Safari: Menü „Ablage“, dann „Zum Dock hinzufügen“. In Chrome: Installieren-Symbol rechts in der Adresszeile.', 'Bezahlen wie auf der Website: Karte, Apple Pay oder Google Pay.'],
      ios: ['iPhone und iPad: über Safari', 'truthfiles.app in Safari öffnen, unten auf „Teilen“ (Quadrat mit Pfeil) tippen, dann „Zum Home-Bildschirm“. Im App Store gibt es Truth Files noch nicht.', 'Bezahlen mit Apple Pay oder Karte.'],
    },
    fuss: 'Auf der Website läuft die Zahlung über Stripe: Kredit- und Debitkarte, Apple Pay, Google Pay. PayPal gibt es nur in der App aus dem Google Play Store. Ein Kauf gilt auf dem Weg, auf dem du ihn gemacht hast.',
  },
  en: {
    h: 'Truth Files as an app', lead: 'Same cases, same progress per device. Pick the way that fits your device.', dein: 'Your device', jetzt: 'Install now', zu: 'Close', bald: 'Coming soon', zumStore: 'Open in the Play Store',
    inapp: 'This browser cannot install apps. Open truthfiles.app in Chrome (Android, computer) or Safari (iPhone, iPad).',
    wege: {
      play: ['Android: through Google Play', 'Search the Play Store for “Truth Files” and install it.', 'Pay through Google Play: every payment method of your Google account, for example PayPal, card or credit.'],
      android: ['Android: straight from Chrome', 'In Chrome, tap ⋮ at the top right, then “Install app” or “Add to Home screen”.', 'Pay as on the website: card, Google Pay or Apple Pay.'],
      desktop: ['Computer: Chrome or Edge', 'Click the install icon at the right end of the address bar, or open the ⋮ menu and choose “Install Truth Files”.', 'Pay as on the website: card, Google Pay or Apple Pay.'],
      mac: ['Mac: Safari or Chrome', 'In Safari, choose File, then “Add to Dock”. In Chrome, click the install icon at the right end of the address bar.', 'Pay as on the website: card, Apple Pay or Google Pay.'],
      ios: ['iPhone and iPad: through Safari', 'Open truthfiles.app in Safari, tap “Share” at the bottom (the square with the arrow), then “Add to Home Screen”. Truth Files is not in the App Store yet.', 'Pay with Apple Pay or card.'],
    },
    fuss: 'On the website, payment runs through Stripe: credit and debit card, Apple Pay, Google Pay. PayPal is only available in the app from the Google Play Store. A purchase counts on the route you bought it on.',
  },
  it: {"h": "Truth Files come app", "lead": "Gli stessi casi, gli stessi progressi su questo dispositivo. Scegli la strada adatta al tuo.", "dein": "Il tuo dispositivo", "jetzt": "Installa ora", "zu": "Chiudi", "bald": "In arrivo", "zumStore": "Apri nel Play Store", "inapp": "Questo browser non può installare app. Apri truthfiles.app in Chrome (Android, computer) o Safari (iPhone, iPad).", "wege": {"play": ["Android: da Google Play", "Cerca «Truth Files» nel Play Store e installa l’app.", "Pagamento tramite Google Play: tutti i metodi di pagamento del tuo account Google, per esempio PayPal, carta o credito Google Play."], "android": ["Android: direttamente da Chrome", "In Chrome tocca ⋮ in alto a destra, poi «Installa app» o «Aggiungi a schermata Home».", "Pagamento come sul sito: carta, Google Pay o Apple Pay."], "desktop": ["Computer: Chrome o Edge", "Clicca sull’icona di installazione a destra nella barra degli indirizzi, oppure scegli «Installa Truth Files» nel menu ⋮.", "Pagamento come sul sito: carta, Google Pay o Apple Pay."], "mac": ["Mac: Safari o Chrome", "In Safari: menu «File», poi «Aggiungi al Dock». In Chrome: l’icona di installazione a destra nella barra degli indirizzi.", "Pagamento come sul sito: carta, Apple Pay o Google Pay."], "ios": ["iPhone e iPad: con Safari", "Apri truthfiles.app in Safari, tocca «Condividi» in basso (il quadrato con la freccia), poi «Aggiungi alla schermata Home». Truth Files non è ancora nell’App Store.", "Pagamento con Apple Pay o carta."]}, "fuss": "Sul sito il pagamento passa da Stripe: carta di credito o di debito, Apple Pay, Google Pay. PayPal è disponibile solo nell’app del Google Play Store. Un acquisto vale là dove lo hai fatto."},
  fr: {
    h: 'Truth Files en application', lead: 'Les mêmes affaires, la même progression sur cet appareil. Choisis la méthode qui convient au tien.', dein: 'Ton appareil', jetzt: 'Installer maintenant', zu: 'Fermer', bald: 'Bientôt disponible', zumStore: 'Ouvrir dans le Play Store',
    inapp: 'Ce navigateur ne peut pas installer d’applications. Ouvre truthfiles.app dans Chrome (Android, ordinateur) ou Safari (iPhone, iPad).',
    wege: {
      play: ['Android : avec Google Play', 'Cherche « Truth Files » dans le Play Store et installe l’application.', 'Paiement par Google Play : tous les moyens de paiement de ton compte Google, par exemple PayPal, carte ou crédit Google Play.'],
      android: ['Android : directement depuis Chrome', 'Dans Chrome, touche ⋮ en haut à droite, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».', 'Paiement comme sur le site : carte, Google Pay ou Apple Pay.'],
      desktop: ['Ordinateur : Chrome ou Edge', 'Clique sur l’icône d’installation à droite de la barre d’adresse, ou choisis « Installer Truth Files » dans le menu ⋮.', 'Paiement comme sur le site : carte, Google Pay ou Apple Pay.'],
      mac: ['Mac : Safari ou Chrome', 'Dans Safari : menu « Fichier », puis « Ajouter au Dock ». Dans Chrome : l’icône d’installation à droite de la barre d’adresse.', 'Paiement comme sur le site : carte, Apple Pay ou Google Pay.'],
      ios: ['iPhone et iPad : avec Safari', 'Ouvre truthfiles.app dans Safari, touche « Partager » en bas (le carré avec une flèche), puis « Sur l’écran d’accueil ». Truth Files n’est pas encore dans l’App Store.', 'Paiement par Apple Pay ou par carte.'],
    },
    fuss: 'Sur le site, le paiement passe par Stripe : carte de crédit ou de débit, Apple Pay, Google Pay. PayPal n’est proposé que dans l’application du Google Play Store. Un achat est valable là où tu l’as effectué.',
  },
  es: {"h": "Truth Files como aplicación", "lead": "Los mismos casos, con tu progreso en cada dispositivo. Elige la forma que va con el tuyo.", "dein": "Tu dispositivo", "jetzt": "Instalar ahora", "zu": "Cerrar", "bald": "Muy pronto", "zumStore": "Abrir en Play Store", "inapp": "Este navegador no puede instalar aplicaciones. Abre truthfiles.app en Chrome (Android, PC) o en Safari (iPhone, iPad).", "wege": {"play": ["Android: desde Google Play", "Busca “Truth Files” en Play Store e instálala.", "Pago con Google Play: todas las formas de pago de tu cuenta de Google, por ejemplo PayPal, tarjeta o saldo."], "android": ["Android: directamente desde Chrome", "En Chrome, toca ⋮ arriba a la derecha y después “Instalar aplicación” o “Añadir a pantalla de inicio”.", "Pago como en la web: tarjeta, Google Pay o Apple Pay."], "desktop": ["PC: Chrome o Edge", "Haz clic en el icono de instalación, a la derecha de la barra de direcciones, o elige “Instalar Truth Files” en el menú ⋮.", "Pago como en la web: tarjeta, Google Pay o Apple Pay."], "mac": ["Mac: Safari o Chrome", "En Safari: menú “Archivo” y después “Añadir al Dock”. En Chrome: icono de instalación, a la derecha de la barra de direcciones.", "Pago como en la web: tarjeta, Apple Pay o Google Pay."], "ios": ["iPhone y iPad: desde Safari", "Abre truthfiles.app en Safari, toca “Compartir” abajo (cuadrado con flecha) y después “Añadir a pantalla de inicio” o “Agregar a inicio”. Truth Files todavía no está en App Store.", "Pago con Apple Pay o tarjeta."]}, "fuss": "En la web, el pago se hace con Stripe: tarjeta de crédito o débito, Apple Pay, Google Pay. PayPal solo está disponible en la aplicación de Google Play Store. Una compra es válida en la vía en la que la hiciste."},
};
let ev = null;
const show = on => btns.forEach(b => { b.hidden = !on; });
// In der App selbst (installiert oder Play Store) verschwindet auch der Hinweis auf Google Play in der Fußzeile.
let storeApp = false; try { storeApp = sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
if (standalone || storeApp || ios) document.querySelectorAll('.gplay').forEach(a => { a.hidden = true; });
if (standalone) { show(false); return; }
// Android im Browser: der Knopf „Bei Google Play laden“. „Als App installieren“ wird dort zum Verweis auf die anderen Geräte,
// denn wer beide Apps auf dem Handy hat, bekommt in der Play-App keine Preise (24.12.2026).
if (android && !storeApp && !ios) {
  document.documentElement.classList.add('gpan');
  document.querySelectorAll('.gpl').forEach(a => { a.hidden = false; });
  document.querySelectorAll('.btn.gplay').forEach(a => { a.hidden = true; });
  btns.forEach(b => { if (b.dataset.andere) b.textContent = b.dataset.andere; });
}
show(true);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; const j = document.querySelector('.tfi .tfij'); if (j) j.hidden = false; });
addEventListener('appinstalled', () => { ev = null; show(false); const o = document.querySelector('.tfi'); if (o) o.remove(); });
const kind = () => ios ? 'ios' : android ? (storeApp ? 'android' : 'play') : mac ? 'mac' : 'desktop';
let css = false;
function stil(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `.tfi{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:9998;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,4,3,.74);font-family:Inter,system-ui,sans-serif;color:#efe6d4}
.tfi *{box-sizing:border-box}
.tfi .tfib{width:min(560px,100%);max-height:100%;overflow:auto;background:#14100d;border-top:3px solid #c9a25c;border-radius:16px 16px 0 0;padding:22px 20px calc(20px + env(safe-area-inset-bottom))}
@media(min-width:700px){.tfi{align-items:center}.tfi .tfib{border-radius:14px;border:1px solid rgba(201,162,92,.35);border-top:3px solid #c9a25c;max-height:92vh}}
.tfi h2{font:900 clamp(23px,6vw,28px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 8px;color:#efe6d4;overflow-wrap:break-word;hyphens:none}
.tfi p{margin:0;overflow-wrap:break-word;hyphens:none}
.tfi .tfil{color:#d9ccb6;font-size:15px;line-height:1.5;margin-bottom:16px}
.tfi .tfiw{border:1px solid rgba(238,228,210,.18);border-radius:10px;padding:13px 14px;margin-bottom:10px}
.tfi .tfiw.mein{border-color:#c9a25c;background:rgba(201,162,92,.08)}
.tfi .tfiw b{display:block;font-size:16px;line-height:1.3;color:#efe6d4}
.tfi .tfid{display:inline-block;font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#1a120b;background:#c9a25c;padding:3px 8px;border-radius:3px;margin-bottom:7px}
.tfi .tfiw .wie{font-size:14.5px;line-height:1.5;color:#d9ccb6;margin-top:5px}
.tfi .tfiw .zahl{font-size:13.5px;line-height:1.45;color:#e8c27a;margin-top:6px}
.tfi .tfiw .bald{font-size:12.5px;color:#a99b86;margin-top:6px}
.tfi .tfiw a{display:inline-block;margin-top:8px;color:#e8c27a;font-weight:700;font-size:14.5px}
.tfi .tfij,.tfi .tfiz{font:700 15px Inter,system-ui,sans-serif;border-radius:9px;padding:12px 18px;cursor:pointer}
.tfi .tfij{display:block;width:100%;margin-top:11px;background:#b01f1f;color:#fff;border:0}
.tfi .tfij[hidden]{display:none}
.tfi .tfif{font-size:13px;line-height:1.5;color:#a99b86;margin:14px 0 14px}
.tfi .tfiz{background:none;border:1px solid rgba(201,162,92,.65);color:#efe6d4}`;
  document.head.appendChild(s);
}
const esc = v => String(v).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
function blatt(){
  stil();
  const alt = document.querySelector('.tfi'); if (alt) alt.remove();
  const L = TEXT[(document.documentElement.lang || '').slice(0, 2).toLowerCase()] || TEXT.de;
  const k = kind();
  // Der Weg für dieses Gerät zuerst; auf Android zusätzlich Google Play, auf dem Mac statt „Rechner“ der Mac-Text.
  const alle = ['play', 'android', mac ? 'mac' : 'desktop', 'ios'];
  const folge = [k].concat(alle.filter(x => x !== k));
  const w = document.createElement('div'); w.className = 'tfi'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', L.h);
  w.innerHTML = `<div class="tfib"><h2>${esc(L.h)}</h2><p class="tfil">${esc(inapp ? L.inapp : L.lead)}</p>` + folge.map(x => {
    const t = L.wege[x], mein = x === k && !inapp;
    return `<div class="tfiw${mein ? ' mein' : ''}">${mein ? `<span class="tfid">${esc(L.dein)}</span>` : ''}<b>${esc(t[0])}</b><p class="wie">${esc(t[1])}</p><p class="zahl">${esc(t[2])}</p>` +
      (x === 'play' ? (PLAY_URL ? `<a href="${PLAY_URL}" rel="noopener">${esc(L.zumStore)} →</a>` : `<p class="bald">${esc(L.bald)}</p>`) : '') +
      ((mein && (x === 'desktop' || x === 'mac') || x === 'android' && android) ? `<button type="button" class="tfij"${ev ? '' : ' hidden'}>${esc(L.jetzt)}</button>` : '') + `</div>`;
  }).join('') + `<p class="tfif">${esc(L.fuss)}</p><button type="button" class="tfiz">${esc(L.zu)}</button></div>`;
  document.body.appendChild(w);
  const zu = () => w.remove();
  w.querySelector('.tfiz').addEventListener('click', zu);
  w.addEventListener('click', e => { if (e.target === w) zu(); });
  const j = w.querySelector('.tfij');
  if (j) j.addEventListener('click', async () => {
    if (!ev) return; const e = ev; ev = null;
    try { await e.prompt(); const r = await e.userChoice; if (r && r.outcome === 'accepted'){ show(false); zu(); } else j.hidden = true; } catch (err) { j.hidden = true; }
  });
  try { w.querySelector('.tfiz').focus({ preventScroll: true }); } catch (e) {}
}
btns.forEach(b => b.addEventListener('click', blatt));
window.tfInstall = blatt;
})();
