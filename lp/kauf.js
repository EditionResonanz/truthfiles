/* Truth Files · Kaufen und Freischalten (ein Baustein für alle Fälle, Website und App)
   In der Play-Store-App: Google Play Billing (Digital Goods API, geprüft über die Kasse).
   Im Browser: Stripe über die Kasse (truthfiles-kasse), Rückkehr mit ?kauf=cs_… auf jeder Seite.
   Freischaltungen liegen im Gerät unter tf_kauf {v:1, faelle:[…], gutschriften:n}.

   Für die Spiele:
     tfKauf.hat('fall2')                         → true, wenn freigeschaltet
     tfKauf.schranke({fall:'fall2', lang:'de', titel:'…', text:'…', onFrei(){…}, onSpaeter(){…}})
                                                 → zeigt das Kaufblatt; onFrei läuft sofort, wenn schon gekauft
     tfKauf.wennFrei(fn)                         → fn() nach jedem neuen Kauf (z. B. Rückkehr von Stripe)
   Produkte: fall1_rest 2,99 € (Rest von Fall 1), fall2 4,99 €, fall3 4,99 €, paket3 9,99 € (Fall 1 bis 3). */
(() => {
'use strict';
if (window.tfKauf) return;
const KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev';
const PLAY = 'https://play.google.com/billing';
const PRODUKTE = {
  fall1_rest: {faelle: ['fall1'], preis: '2,99 €', preisEn: '€2.99', web: 'fall1_rest', fall: ''},
  fall2: {faelle: ['fall2'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall2'},
  fall3: {faelle: ['fall3'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall3'},
  paket3: {faelle: ['fall1', 'fall2', 'fall3'], preis: '9,99 €', preisEn: '€9.99', web: 'paket3', fall: 'fall1-fall2-fall3'},
};
const FUER = {fall1: 'fall1_rest', fall2: 'fall2', fall3: 'fall3'};
const T = {
  de: {
    titel: 'Der Fall geht weiter', frei1: 'Rest des Falls freischalten', frei: 'Fall freischalten', alle: 'Alle drei Fälle',
    alleKl: 'Fall 1, 2 und 3 zusammen', einmal: 'Einmalig, kein Abo, keine Werbung. Dein Spielstand bleibt erhalten.',
    spaeter: 'Später', wieder: 'Schon gekauft? Käufe wiederherstellen', mail: 'E-Mail-Adresse vom Kauf', holen: 'Wiederherstellen',
    keine: 'Unter dieser Adresse ist kein Kauf gespeichert.', fehler: 'Das hat nicht geklappt. Bitte versuch es gleich noch einmal.',
    ok: 'Freigeschaltet. Viel Erfolg bei der Ermittlung!', warte: 'Einen Moment …', play: 'Bezahlung über Google Play',
    web: 'Sichere Bezahlung über Stripe: Karte, Apple Pay, Google Pay', schon: 'Bereits freigeschaltet', offen: 'Die Zahlung ist noch nicht abgeschlossen. Sobald sie durch ist, wird der Fall freigeschaltet.',
  },
  en: {
    titel: 'The case goes on', frei1: 'Unlock the rest of the case', frei: 'Unlock this case', alle: 'All three cases',
    alleKl: 'Cases 1, 2 and 3 together', einmal: 'One-off, no subscription, no ads. Your progress is kept.',
    spaeter: 'Later', wieder: 'Already bought? Restore purchases', mail: 'Email used for the purchase', holen: 'Restore',
    keine: 'No purchase is stored under this address.', fehler: 'That did not work. Please try again in a moment.',
    ok: 'Unlocked. Good luck with the investigation!', warte: 'One moment …', play: 'Payment through Google Play',
    web: 'Secure payment through Stripe: card, Apple Pay, Google Pay', schon: 'Already unlocked', offen: 'The payment has not gone through yet. The case unlocks as soon as it does.',
  },
};

// ---------- Speicher ----------
function lesen(){ try { const s = JSON.parse(localStorage.getItem('tf_kauf') || 'null'); if (s && Array.isArray(s.faelle)) return s; } catch (e) {} return {v: 1, faelle: [], gutschriften: 0}; }
function merken(faelle, gutschriften){
  const s = lesen(), neu = faelle.filter(f => !s.faelle.includes(f));
  s.faelle = s.faelle.concat(neu); if (gutschriften != null) s.gutschriften = Math.max(s.gutschriften || 0, gutschriften);
  try { localStorage.setItem('tf_kauf', JSON.stringify(s)); } catch (e) {}
  if (neu.length) hoerer.forEach(fn => { try { fn(neu); } catch (e) {} });
  return neu;
}
const hoerer = [];
function hat(fall){ return lesen().faelle.includes(fall); }
function spieler(){
  let id = ''; try { id = localStorage.getItem('tf_spieler') || ''; } catch (e) {}
  if (!/^[a-z0-9]{12,32}$/.test(id)){ id = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 16); try { localStorage.setItem('tf_spieler', id); } catch (e) {} }
  return id;
}
const sprache = l => (l || document.documentElement.lang || 'de').slice(0, 2) === 'en' ? 'en' : 'de';
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- Google Play (nur in der Store-App) ----------
let dienst = null, dienstVersucht = false;
async function play(){
  if (dienstVersucht) return dienst;
  dienstVersucht = true;
  try { if ('getDigitalGoodsService' in window) dienst = await window.getDigitalGoodsService(PLAY); } catch (e) { dienst = null; }
  return dienst;
}
async function playPreise(){
  const d = await play(); if (!d) return null;
  try { const det = await d.getDetails(Object.keys(PRODUKTE)); const m = {};
    det.forEach(x => { m[x.itemId] = new Intl.NumberFormat(document.documentElement.lang || 'de', {style: 'currency', currency: x.price.currency}).format(x.price.value); });
    return m; } catch (e) { return null; }
}
async function playPruefen(sku, token){
  const r = await fetch(KASSE + '/play/pruefen', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({sku, token, spieler: spieler()})});
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) throw new Error(d.grund || 'play');
  merken(d.faelle || PRODUKTE[sku].faelle);
  return d;
}
async function playKaufen(sku){
  const req = new PaymentRequest([{supportedMethods: PLAY, data: {sku}}], {total: {label: 'Total', amount: {currency: 'EUR', value: '0'}}});
  const res = await req.show();
  try { await playPruefen(sku, res.details.purchaseToken); await res.complete('success'); }
  catch (e) { await res.complete('fail'); throw e; }
}
async function playWiederherstellen(){
  const d = await play(); if (!d) return 0;
  const liste = await d.listPurchases(); let n = 0;
  for (const p of liste){ try { await playPruefen(p.itemId, p.purchaseToken); n++; } catch (e) {} }
  return n;
}
// Beim Start in der App still nachholen: ein bezahlter, aber noch nicht geprüfter Kauf (Netzfehler)
// muss binnen drei Tagen bestätigt sein, sonst erstattet Google ihn.
function playStill(){ const go = () => { playWiederherstellen().catch(() => {}); }; if (document.readyState === 'complete') setTimeout(go, 1500); else addEventListener('load', () => setTimeout(go, 1500)); }

// ---------- Stripe (Browser) ----------
function webKaufen(produkt, lang){
  const p = PRODUKTE[produkt];
  try { localStorage.setItem('tf_kauf_ziel', location.pathname + location.search.replace(/([?&])kauf=[^&]*/, '$1') + location.hash); } catch (e) {}
  const u = new URL(KASSE + '/kauf/' + p.web);
  u.searchParams.set('spieler', spieler()); u.searchParams.set('lang', lang);
  if (p.fall) u.searchParams.set('fall', p.fall);
  location.href = u.toString();
}
async function webRueckkehr(){
  const m = location.search.match(/[?&]kauf=(cs_(?:test|live)_[A-Za-z0-9]+)/);
  if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])kauf=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}
  try {
    const r = await fetch(KASSE + '/pruefen?sitzung=' + m[1]); const d = await r.json();
    if (d.ok){ merken(d.faelle || [], d.gutschriften); hinweis(T[sprache()].ok); }
    else hinweis(T[sprache()].fehler);
  } catch (e) { hinweis(T[sprache()].fehler); }
  let ziel = ''; try { ziel = localStorage.getItem('tf_kauf_ziel') || ''; localStorage.removeItem('tf_kauf_ziel'); } catch (e) {}
  if (/^\/kauf\/?$/.test(location.pathname) && /^\/[^/]/.test(ziel)) setTimeout(() => location.replace(ziel), 1400);
}
async function webWiederherstellen(email){
  const r = await fetch(KASSE + '/wiederherstellen', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email})});
  const d = await r.json().catch(() => ({}));
  if (d.ok){ merken(d.faelle || [], d.gutschriften); return (d.faelle || []).length; }
  if (d.grund === 'keine_kaeufe') return 0;
  throw new Error(d.grund || 'fehler');
}

// ---------- Oberfläche ----------
let css = false;
function stil(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `.tfk{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,4,3,.72);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);font-family:Inter,system-ui,sans-serif;color:#efe6d4;animation:tfkIn .3s both}
.tfk *{box-sizing:border-box}
.tfk .tfkb{width:min(520px,100%);max-height:100%;overflow:auto;background:#14100d;border-top:3px solid #b01f1f;border-radius:16px 16px 0 0;padding:24px 22px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px rgba(0,0,0,.6)}
@media(min-width:700px){.tfk{align-items:center}.tfk .tfkb{border-radius:14px;border:1px solid rgba(201,162,92,.35);border-top:3px solid #b01f1f}}
.tfk h2{font:900 clamp(24px,6vw,30px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 10px;overflow-wrap:break-word;hyphens:none}
.tfk .tfkt{color:#d9ccb6;line-height:1.55;margin:0 0 18px;font-size:16px;overflow-wrap:break-word;hyphens:none}
.tfk button{font:inherit;cursor:pointer}
.tfk .tfkk{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;border:0;border-radius:10px;padding:15px 18px;margin:0 0 10px;text-align:left;background:#b01f1f;color:#fff;font-weight:700;font-size:16px}
.tfk .tfkk small{display:block;font-weight:400;font-size:12.5px;opacity:.85;margin-top:3px}
.tfk .tfkk b{white-space:nowrap;font-size:17px}
.tfk .tfkk.zwei{background:transparent;border:1px solid rgba(201,162,92,.65);color:#efe6d4}
.tfk .tfkk[disabled]{opacity:.5;cursor:default}
.tfk .tfkf{font-size:12.5px;color:#a99b86;line-height:1.5;margin:6px 0 14px}
.tfk .tfkl{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:space-between;align-items:center}
.tfk .tfkl button{background:none;border:0;color:#c9a25c;text-decoration:underline;text-underline-offset:3px;padding:6px 0;font-size:14px}
.tfk .tfkl .sp{color:#a99b86}
.tfk .tfkw{display:none;gap:8px;margin-top:10px}
.tfk .tfkw.on{display:flex;flex-wrap:wrap}
.tfk .tfkw input{flex:1 1 200px;min-width:0;padding:12px;border-radius:8px;border:1px solid rgba(238,228,210,.3);background:#0b0908;color:#efe6d4;font:inherit}
.tfk .tfkw button{padding:12px 16px;border-radius:8px;border:1px solid rgba(201,162,92,.65);background:none;color:#efe6d4}
.tfk .tfkm{min-height:1.4em;font-size:14px;color:#e8c27a;margin-top:8px}
.tfkh{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10000;background:#14100d;color:#efe6d4;border:1px solid rgba(201,162,92,.6);border-radius:30px;padding:12px 20px;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:calc(100vw - 32px);text-align:center}
@keyframes tfkIn{from{opacity:0}}`;
  document.head.appendChild(s);
}
function hinweis(text){
  const go = () => { stil(); const h = document.createElement('div'); h.className = 'tfkh'; h.textContent = text; document.body.appendChild(h); setTimeout(() => h.remove(), 4200); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
}

async function schranke(o){
  o = o || {};
  const fall = o.fall || 'fall1', L = T[sprache(o.lang)], en = sprache(o.lang) === 'en';
  if (hat(fall)){ if (o.onFrei) o.onFrei(); return; }
  stil();
  const eigen = FUER[fall], alleDa = ['fall1', 'fall2', 'fall3'].every(hat);
  const imApp = !!(await play());
  const pr = (imApp && await playPreise()) || {};
  const preis = k => pr[k] || (en ? PRODUKTE[k].preisEn : PRODUKTE[k].preis);
  const w = document.createElement('div'); w.className = 'tfk'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
  w.innerHTML = `<div class="tfkb"><h2>${esc(o.titel || L.titel)}</h2>${o.text ? `<p class="tfkt">${esc(o.text)}</p>` : ''}
    <button class="tfkk" data-p="${eigen}"><span>${esc(fall === 'fall1' ? L.frei1 : L.frei)}</span><b>${esc(preis(eigen))}</b></button>
    ${alleDa ? '' : `<button class="tfkk zwei" data-p="paket3"><span>${esc(L.alle)}<small>${esc(L.alleKl)}</small></span><b>${esc(preis('paket3'))}</b></button>`}
    <p class="tfkf">${esc(L.einmal)} ${esc(imApp ? L.play : L.web)}.</p>
    <div class="tfkl"><button type="button" class="wd">${esc(L.wieder)}</button><button type="button" class="sp">${esc(L.spaeter)}</button></div>
    <div class="tfkw"><input type="email" autocomplete="email" placeholder="${esc(L.mail)}"><button type="button">${esc(L.holen)}</button></div>
    <p class="tfkm" aria-live="polite"></p></div>`;
  document.body.appendChild(w);
  const msg = w.querySelector('.tfkm'), zu = () => w.remove();
  const fertig = () => { if (hat(fall)){ msg.textContent = L.ok; setTimeout(() => { zu(); if (o.onFrei) o.onFrei(); }, 900); return true; } return false; };
  w.querySelectorAll('.tfkk').forEach(b => b.addEventListener('click', async () => {
    const p = b.dataset.p; msg.textContent = L.warte;
    if (imApp){ try { await playKaufen(p); fertig(); } catch (e) { msg.textContent = e && e.name === 'AbortError' ? '' : e && e.message === 'ausstehend' ? L.offen : L.fehler; } }
    else webKaufen(p, en ? 'en' : 'de');
  }));
  w.querySelector('.sp').addEventListener('click', () => { zu(); if (o.onSpaeter) o.onSpaeter(); });
  w.querySelector('.wd').addEventListener('click', async () => {
    if (imApp){ msg.textContent = L.warte; try { await playWiederherstellen(); if (!fertig()) msg.textContent = L.keine; } catch (e) { msg.textContent = L.fehler; } return; }
    w.querySelector('.tfkw').classList.add('on'); w.querySelector('.tfkw input').focus();
  });
  w.querySelector('.tfkw button').addEventListener('click', async () => {
    const m = w.querySelector('.tfkw input').value.trim(); if (!m) return;
    msg.textContent = L.warte;
    try { const n = await webWiederherstellen(m); if (!fertig()) msg.textContent = n ? L.schon : L.keine; } catch (e) { msg.textContent = L.fehler; }
  });
}

window.tfKauf = {hat, schranke, wennFrei: fn => hoerer.push(fn), faelle: () => lesen().faelle.slice(), imApp: async () => !!(await play()), produkte: PRODUKTE};
webRueckkehr();
playStill();
})();
