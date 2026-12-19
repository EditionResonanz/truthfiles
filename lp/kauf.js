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
    alleKl: 'Fall 1 bis 3', statt: 'regulär {p}', spar: '−33 %', spar1: '−40 %', einf: 'Einführungspreis · regulär 4,99 € je Fall', nur: 'Nur diesen Fall', einmal: 'Einmalig, kein Abo, keine Werbung. Dein Spielstand bleibt erhalten.',
    spaeter: 'Später', wieder: 'Schon gekauft? Käufe wiederherstellen', mail: 'E-Mail-Adresse vom Kauf', holen: 'Code senden', code: 'Freischaltcode',
    codeDa: 'Wenn zu {m} ein Kauf gehört, ist jetzt ein sechsstelliger Code dorthin unterwegs. Er gilt 15 Minuten. Schau auch im Spam-Ordner nach. Kommt nichts an, prüf die Adresse: Es muss die vom Kauf sein.', code6: 'Code aus der E-Mail', code6K: 'Freischalten', codeFalsch: 'Der Code stimmt nicht. Bitte prüf ihn noch einmal.', codeAlt: 'Der Code ist abgelaufen. Bitte fordere einen neuen an.', zuOft: 'Zu viele Versuche. Bitte versuch es in einer Stunde noch einmal.',
    gvoll: 'Dieser Kauf ist schon auf 3 Geräten aktiv. Gib eines frei, dann geht es hier weiter. Das freigegebene Gerät verliert die Freischaltung.', gfrei: 'Gerät {n} freigeben (aktiv seit {d})', gfreiVoll: 'In den letzten 30 Tagen wurden schon mehrmals Geräte gewechselt. Schreib uns an post@truthfiles.app, wir helfen dir.', versand: 'Die E-Mail konnte gerade nicht verschickt werden. Bitte versuch es gleich noch einmal.',
    geraete: 'Gilt auf bis zu 3 Geräten (Handy, Tablet, Laptop): dort „Käufe wiederherstellen“ wählen.', gesperrt: 'Deine Freischaltung wurde auf ein anderes Gerät übertragen. Über „Käufe wiederherstellen“ holst du sie hierher zurück.', mailApp: 'E-Mail-Adresse vom Kauf oder Freischaltcode', wiederK: 'Schon gekauft? Hier freischalten', codeK: 'Freischalten', codeNein: 'Dieser Code ist nicht gültig.', codeFrage: 'Woanders gekauft? Gib die E-Mail-Adresse vom Kauf oder deinen Freischaltcode ein.', codeFrageAlt: 'Hast du einen Freischaltcode?',
    spaeterK: 'Der Zahlungsdienst antwortet gerade nicht. Bitte versuch es in ein paar Minuten noch einmal. Dein Kauf geht nicht verloren.',
    neinT: 'Zu diesem Kauf liegt keine gültige Zahlung vor', neinX: 'Die Kasse kennt zu dieser Nummer keine abgeschlossene Zahlung: Sie wurde abgebrochen, ist abgelaufen oder wurde erstattet. Es ist nichts freigeschaltet. Wurde dir trotzdem Geld abgebucht, schreib an post@truthfiles.app, Kaufnummer: {id}',
    leerT: 'Hier wartet kein Kauf', leerX: 'Auf diesem Gerät ist keine Zahlung offen. Gekaufte Fälle erkennst du auf der Startseite am Stempel „Freigeschaltet“.',
    netzT: 'Die Kasse antwortet gerade nicht', netzX: 'Die Kasse ist gerade nicht erreichbar. Deine Zahlung geht nicht verloren, und du musst nicht noch einmal kaufen. Prüf es in ein paar Minuten erneut. Kaufnummer: {id}',
    klaerT: 'Deine Zahlung ist angekommen', klaerK: 'Erneut prüfen', klaerM: 'An post@truthfiles.app schreiben', wartT: 'Deine Zahlung ist noch nicht bestätigt', wartX: 'Die Kasse hat die Zahlung noch nicht als abgeschlossen gemeldet. Du musst nicht noch einmal kaufen. Prüf es in ein paar Minuten erneut. Wurde dir Geld abgebucht und es klappt weiterhin nicht, schreib an post@truthfiles.app, Kaufnummer: {id}', gruppe: 'Zurück zu deiner Gruppe', dialog: 'Kaufen und freischalten',
    keine: 'Unter dieser Adresse ist kein Kauf gespeichert.', fehler: 'Das hat nicht geklappt. Bitte versuch es gleich noch einmal.',
    ok: 'Freigeschaltet. Viel Erfolg bei der Ermittlung!', warte: 'Einen Moment …', play: 'Bezahlung über Google Play',
    web: 'Sichere Bezahlung über Stripe: Karte, Apple Pay, Google Pay', schon: 'Bereits freigeschaltet', offen: 'Die Zahlung ist noch nicht abgeschlossen. Sobald sie durch ist, wird der Fall freigeschaltet.',
    fallN: 'Fall {n}', und: ' und ', wh: '{f} wiederhergestellt.', whKein: 'Für {f} wurde kein Kauf gefunden.',
    pruef: 'Deine Zahlung wird noch geprüft. Du musst nicht noch einmal kaufen.', pruefK: 'Zahlung prüfen',
    netz: 'Keine Verbindung zur Kasse. Deine Zahlung geht nicht verloren, wir prüfen sie gleich noch einmal.',
    voll: 'Zahlung bestätigt. Auf diesem Gerät konnte sie nicht gespeichert werden, weil der Speicher voll oder gesperrt ist. Der Fall ist jetzt offen. Für später: „Käufe wiederherstellen“.',
    klaer: 'Zahlung bestätigt, aber wir konnten sie keinem Fall zuordnen. Bitte kauf nicht noch einmal. Schreib an post@truthfiles.app, Kaufnummer: {id}',
    vollS: 'Die Zahlung ist bestätigt und der Fall ist jetzt offen. Dieses Gerät kann die Freischaltung aber nicht speichern (Speicher voll oder gesperrt, zum Beispiel im privaten Modus). Öffnest du den Fall später neu, wähle „Schon gekauft? Hier freischalten“ und gib die E-Mail-Adresse vom Kauf ein. Du musst nicht noch einmal kaufen.',
    playWeg: 'Google Play ist gerade nicht erreichbar. Bitte prüf deine Verbindung und versuch es noch einmal.', nochmal: 'Erneut versuchen',
  },
  en: {
    titel: 'The case goes on', frei1: 'Unlock the rest of the case', frei: 'Unlock this case', alle: 'All three cases',
    alleKl: 'Cases 1 to 3', statt: 'regular price {p}', spar: '−33%', spar1: '−40%', einf: 'Introductory price · regular price €4.99 per case', nur: 'This case only', einmal: 'One-off, no subscription, no ads. Your progress is kept.',
    spaeter: 'Later', wieder: 'Already bought? Restore purchases', mail: 'Email used for the purchase', holen: 'Send code', code: 'Access code',
    codeDa: 'If a purchase belongs to {m}, a six-digit code is now on its way there. It is valid for 15 minutes. Please check your spam folder too. If nothing arrives, check the address: it must be the one used for the purchase.', code6: 'Code from the email', code6K: 'Unlock', codeFalsch: 'That code is not right. Please check it again.', codeAlt: 'The code has expired. Please request a new one.', zuOft: 'Too many attempts. Please try again in an hour.',
    gvoll: 'This purchase is already active on 3 devices. Release one to continue here. The released device loses its unlock.', gfrei: 'Release device {n} (active since {d})', gfreiVoll: 'Devices were switched several times in the last 30 days. Write to post@truthfiles.app and we will help.', versand: 'The email could not be sent just now. Please try again in a moment.',
    geraete: 'Works on up to 3 devices (phone, tablet, laptop): choose “Restore purchases” there.', gesperrt: 'Your unlock was moved to another device. Use “Restore purchases” to bring it back here.', mailApp: 'Email used for the purchase, or access code', wiederK: 'Already bought? Unlock here', codeK: 'Unlock', codeNein: 'This code is not valid.', codeFrage: 'Bought elsewhere? Enter the email used for the purchase, or your access code.',
    spaeterK: 'The payment service is not answering right now. Please try again in a few minutes. Your purchase is not lost.',
    neinT: 'There is no valid payment for this purchase', neinX: 'The checkout has no completed payment for this number: it was cancelled, has expired or was refunded. Nothing has been unlocked. If you were charged anyway, write to post@truthfiles.app, purchase number: {id}',
    leerT: 'No purchase is waiting here', leerX: 'There is no open payment on this device. You can tell purchased cases on the home page by the “Unlocked” stamp.',
    netzT: 'The checkout is not responding right now', netzX: 'The checkout cannot be reached right now. Your payment is not lost, and you do not need to buy again. Check again in a few minutes. Purchase number: {id}',
    klaerT: 'Your payment has arrived', klaerK: 'Check again', klaerM: 'Write to post@truthfiles.app', wartT: 'Your payment is not confirmed yet', wartX: 'The checkout has not reported the payment as completed yet. You do not need to buy again. Check again in a few minutes. If you were charged and it still does not work, write to post@truthfiles.app, purchase number: {id}', gruppe: 'Back to your group', dialog: 'Buy and unlock',
    keine: 'No purchase is stored under this address.', fehler: 'That did not work. Please try again in a moment.',
    ok: 'Unlocked. Good luck with the investigation!', warte: 'One moment …', play: 'Payment through Google Play',
    web: 'Secure payment through Stripe: card, Apple Pay, Google Pay', schon: 'Already unlocked', offen: 'The payment has not gone through yet. The case unlocks as soon as it does.',
    fallN: 'Case {n}', und: ' and ', wh: '{f} restored.', whKein: 'No purchase was found for {f}.',
    pruef: 'Your payment is still being checked. You do not need to buy again.', pruefK: 'Check payment',
    netz: 'No connection to the checkout. Your payment is not lost, we will check it again in a moment.',
    voll: 'Payment confirmed. It could not be saved on this device because storage is full or blocked. The case is open now. For later: "Restore purchases".',
    klaer: 'Payment confirmed, but we could not match it to a case. Please do not buy again. Write to post@truthfiles.app, purchase number: {id}',
    vollS: 'The payment is confirmed and the case is open now. This device cannot save the unlock, though (storage is full or blocked, for example in private mode). If you open the case again later, choose “Already bought? Unlock here” and enter the email used for the purchase. You do not need to buy again.',
    playWeg: 'Google Play cannot be reached right now. Please check your connection and try again.', nochmal: 'Try again',
  },
};

// ---------- Messung (Matomo über lp/zaehl.js, ohne Cookies; nur auf truthfiles.app) ----------
// Je Fall: Schranke gezeigt (= Akt I beendet), Kauf begonnen, Gekauft, Später. „Fall begonnen“ zählen die Spiele selbst.
function zaehl(aktion, name){ try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Kauf', aktion, name]); } catch (e) {} }

// ---------- Speicher ----------
// tf_kauf {v:1, faelle:[…], gutschriften:n, web:[…], play:[…]}
// web = Fälle aus einem Kauf auf der Website (oder per Code), play = Fälle aus Google-Play-Käufen. Ein Fall kann beide Quellen haben;
// fällt eine weg (Erstattung bei Play, Gerät freigegeben), bleibt er über die andere offen. faelle ist immer die Vereinigung.
// fluechtig: bestätigte Käufe dieser Sitzung, falls das Gerät nicht speichern kann (Speicher voll oder gesperrt).
const fluechtig = new Set();
let ungespeichert = false;
function lesen(){
  try { const s = JSON.parse(localStorage.getItem('tf_kauf') || 'null'); if (s && Array.isArray(s.faelle)){ if (!Array.isArray(s.play)) s.play = []; if (!Array.isArray(s.web)) s.web = s.faelle.filter(f => !s.play.includes(f)); return s; } } catch (e) {}
  return {v: 1, faelle: [], gutschriften: 0, web: [], play: []};
}
const vereint = s => { s.faelle = [...new Set(s.web.concat(s.play))]; return s; };
function schreiben(s){
  try { localStorage.setItem('tf_kauf', JSON.stringify(s)); const z = JSON.parse(localStorage.getItem('tf_kauf') || 'null'); return !!z && s.faelle.every(f => z.faelle.includes(f)); } catch (e) { return false; }
}
function merken(faelle, gutschriften, quelle){
  const s = lesen(), neu = faelle.filter(f => !hat(f));
  if (quelle === 'play') s.play = [...new Set(s.play.concat(faelle))]; else s.web = [...new Set(s.web.concat(faelle))];
  vereint(s);
  if (!schreiben(s)){ faelle.forEach(f => fluechtig.add(f)); ungespeichert = true; if (neu.length) hinweis(T[sprache()].voll, 9000); }
  if (neu.length){ neu.forEach(f => zaehl(quelle === 'wieder' ? 'Wiederhergestellt' : 'Gekauft', f + ' · ' + (quelle === 'play' ? 'Play' : 'Web'))); hoerer.forEach(fn => { try { fn(neu); } catch (e) {} }); }
  return neu;
}
const hoerer = [];
function hat(fall){ return fluechtig.has(fall) || lesen().faelle.includes(fall); }
function alle(){ return [...new Set(lesen().faelle.concat([...fluechtig]))]; }
function spieler(){
  let id = ''; try { id = localStorage.getItem('tf_spieler') || ''; } catch (e) {}
  if (!/^[a-z0-9]{12,32}$/.test(id)){ id = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 16); try { localStorage.setItem('tf_spieler', id); } catch (e) {} }
  return id;
}
const sprache = l => (l || document.documentElement.lang || 'de').slice(0, 2) === 'en' ? 'en' : 'de';
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- Google Play (nur in der Store-App) ----------
// Store-App erkennen: Die Hülle startet mit ?quelle=twa; beim allerersten Aufruf nennt der Browser zudem die App als Herkunft.
// Das Merkmal wird für das Fenster gemerkt, damit bei gestörtem Google-Play-Dienst nie die Browser-Kasse erscheint.
function storeApp(){
  // Die App läuft im selben Browserprofil wie Chrome. Ein dauerhaftes Merkmal allein würde deshalb auch den normalen
  // Browser zur „App“ machen und dort Kauf und Wiederherstellung sperren. Es zählt, was für diesen Aufruf gilt:
  // der Start aus der App (Adresse oder Herkunft), gemerkt für dieses Fenster.
  let sitz = false; try { sitz = sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
  if (/[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '')){ try { sessionStorage.setItem('tf_twa', '1'); localStorage.setItem('tf_twa', '1'); } catch (e) {} return true; }
  if (sitz) return true;
  // Älteres dauerhaftes Merkmal: nur noch gültig, wenn die Seite wirklich als App läuft (ohne Adressleiste).
  let m = false; try { m = localStorage.getItem('tf_twa') === '1'; } catch (e) {}
  try { if (m && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)){ try { sessionStorage.setItem('tf_twa', '1'); } catch (e) {} return true; } } catch (e) {}
  return false;
}
const STORE = storeApp();
let dienst = null;
async function play(){
  if (dienst) return dienst;
  try { if ('getDigitalGoodsService' in window) dienst = await window.getDigitalGoodsService(PLAY); } catch (e) { dienst = null; }
  return dienst;   // ein Fehlversuch wird nicht gemerkt: der nächste Aufruf versucht es erneut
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
  if (!r.ok || !d.ok){ const f = new Error(d.grund || 'play'); f.endgueltig = r.status === 402 || r.status === 404; throw f; }
  merken(d.faelle || PRODUKTE[sku].faelle, null, 'play');
  return d;
}
async function playKaufen(sku){
  const req = new PaymentRequest([{supportedMethods: PLAY, data: {sku}}], {total: {label: 'Total', amount: {currency: 'EUR', value: '0'}}});
  const res = await req.show();
  try { await playPruefen(sku, res.details.purchaseToken); await res.complete('success'); }
  catch (e) { await res.complete('fail'); throw e; }
}
// Die Kaufliste von Google Play ist die Wahrheit: Erstattete Käufe fehlen dort.
// Fällt ein Play-Kauf dort weg, verliert der Fall nur diese Quelle; ein Kauf desselben Falls auf der Website gilt weiter.
// Das geschieht nur, wenn die Liste vollständig und ohne Netzfehler geprüft wurde. Der Spielstand bleibt.
async function playWiederherstellen(){
  const d = await play(); if (!d) return 0;
  const liste = await d.listPurchases(); let n = 0, sicher = true; const da = new Set();
  for (const p of liste){
    try { const e = await playPruefen(p.itemId, p.purchaseToken); (e.faelle || []).forEach(f => da.add(f)); n++; }
    catch (e) { if (!e.endgueltig) sicher = false; }
  }
  if (sicher){
    const s = lesen(), weg = s.play.filter(f => !da.has(f));
    if (weg.length){ s.play = s.play.filter(f => !weg.includes(f)); schreiben(vereint(s)); }
  }
  return n;
}
// Beim Start in der App still nachholen: ein bezahlter, aber noch nicht geprüfter Kauf (Netzfehler)
// muss binnen drei Tagen bestätigt sein, sonst erstattet Google ihn.
function playStill(){ const go = () => { playWiederherstellen().catch(() => {}); }; if (document.readyState === 'complete') setTimeout(go, 1500); else addEventListener('load', () => setTimeout(go, 1500)); }

// ---------- Stripe (Browser) ----------
function webKaufen(produkt, lang){
  const p = PRODUKTE[produkt];
  try { localStorage.setItem('tf_kauf_ziel', location.pathname + location.search.replace(/([?&])kauf=[^&]*/, '$1') + location.hash); localStorage.setItem('tf_kauf_wahl', JSON.stringify({f: p.faelle, t: Date.now()})); } catch (e) {}
  const u = new URL(KASSE + '/kauf/' + p.web);
  u.searchParams.set('spieler', spieler()); u.searchParams.set('lang', lang);
  if (p.fall) u.searchParams.set('fall', p.fall);
  location.href = u.toString();
}
// Offene Zahlungen: Die Sitzungsnummer bleibt im Gerät (tf_kauf_offen), bis die Kasse sie bestätigt hat.
// So geht eine bezahlte Bestellung auch bei Netzabbruch auf dem Rückweg nicht verloren.
// Kann das Gerät nicht speichern (Speicher voll oder gesperrt), hält der Arbeitsspeicher die Nummer für diese Sitzung (offenMem),
// damit die Zahlung trotzdem geprüft wird; die Nummer bleibt dann auch in der Adresse stehen.
let offenMem = [];
const offenGut = x => x && /^cs_(test|live)_[A-Za-z0-9]+$/.test(x.id) && Date.now() - x.t < 14 * 864e5;
function offene(){
  let o = []; try { const j = JSON.parse(localStorage.getItem('tf_kauf_offen') || '[]'); if (Array.isArray(j)) o = j.filter(offenGut); } catch (e) {}
  offenMem.filter(offenGut).forEach(x => { if (!o.some(y => y.id === x.id)) o.push(x); });
  return o;
}
function offenSetzen(o){
  offenMem = o.slice();
  try { if (o.length) localStorage.setItem('tf_kauf_offen', JSON.stringify(o)); else localStorage.removeItem('tf_kauf_offen'); const z = JSON.parse(localStorage.getItem('tf_kauf_offen') || '[]'); return o.every(x => z.some(y => y.id === x.id)); } catch (e) { return false; }
}
// Klärfall: bezahlt, aber die Kasse konnte keinen Fall zuordnen. Bleibt im Gerät, bis die Kasse den Kauf bestätigt.
function klaerung(){
  let k = ''; try { k = localStorage.getItem('tf_kauf_klaerung') || ''; } catch (e) {}
  if (!k) return klaerMem;
  try { const j = JSON.parse(k); if (j && j.id) return j; } catch (e) {}
  return /^cs_/.test(k) ? {id: k} : klaerMem;
}
let klaerMem = null;
function klaerSetzen(x){ klaerMem = x; try { if (x) localStorage.setItem('tf_kauf_klaerung', JSON.stringify(x)); else localStorage.removeItem('tf_kauf_klaerung'); } catch (e) {} }
// → 'ok' | 'netz' (später erneut) | 'wartet' (noch nicht bezahlt) | 'klaerung' | 'nein'
// belege: in diesem Fenster bestätigte Bestellnummern (für den Weg in den Fall, wenn das Gerät nicht speichern kann).
let belege = [];
async function sitzungPruefen(id){
  let r, d;
  try { r = await fetch(KASSE + '/pruefen?sitzung=' + id); d = await r.json(); } catch (e) { return 'netz'; }
  const eintrag = offene().find(x => x.id === id) || {id, t: Date.now()}, ohne = () => offene().filter(x => x.id !== id);
  if (d && d.ok && (d.faelle || []).length){
    bezahlt = [...new Set(bezahlt.concat(d.faelle))]; if (!belege.includes(id)) belege.push(id);
    merken(d.faelle, d.gutschriften, 'web');
    const k = klaerung(); if (k && k.id === id) klaerSetzen(null);
    // Liegt die Freischaltung nicht sicher im Gerät, bleibt der Beleg erhalten: Der nächste Seitenaufruf holt sie damit erneut.
    if (d.faelle.every(f => lesen().faelle.includes(f))) offenSetzen(ohne()); else offenSetzen(ohne().concat([{...eintrag, ok: 1, f: d.faelle}]));
    return 'ok';
  }
  // Bezahlt, aber ohne zugeordneten Fall (auch: Erfolg mit leerer Liste aus einer älteren Kasse): Klärfall, nie „Freigeschaltet“.
  if (r.status === 409 || (d && d.ok)){ offenSetzen(ohne()); klaerSetzen({id, t: Date.now(), f: eintrag.f || null}); return 'klaerung'; }
  if (r.status === 402) return 'wartet';
  if (r.status >= 500) return 'netz';
  offenSetzen(ohne()); return 'nein';   // abgelaufen (410), erstattet oder unbekannt: Vorgang beendet, ein neuer Kauf ist möglich
}
let laeuft = null;
function offenePruefen(){
  if (laeuft) return laeuft;
  laeuft = (async () => { let e = ''; for (const x of offene()){ const r = await sitzungPruefen(x.id); if (r === 'ok') e = 'ok'; else if (!e || (r === 'klaerung' && e !== 'ok')) e = r; } return e; })();
  laeuft.then(() => { laeuft = null; }, () => { laeuft = null; });
  return laeuft;
}
// Nach dem Kauf: eine klare Bestätigung auf der Rückkehrseite /kauf/, mit Knopf direkt in den freigeschalteten Fall.
let bezahlt = [];
const NAMEN = {
  fall1: {de: 'Der Bräutigam von Silberberg', en: 'The Bridegroom of Silberberg'},
  fall2: {de: 'Die Sängerin von Islington', en: 'The Singer of Islington'},
  fall3: {de: 'Das Lösegeld von Kenwood', en: 'The Kenwood Ransom'},
};
const B = {
  de: {eins: '„{n}“ ist jetzt vollständig freigeschaltet.', alle: 'Alle drei Fälle sind jetzt vollständig freigeschaltet.', mehr: 'Deine Fälle sind jetzt vollständig freigeschaltet.',
    dank: 'Danke für deinen Kauf. Die Zahlung ist bestätigt, die Freischaltung liegt auf diesem Gerät.', mehrG: 'Auf einem weiteren Gerät spielen? Wähle dort „Schon gekauft? Hier freischalten“ und gib die E-Mail-Adresse vom Kauf ein. Du bekommst einen Code per E-Mail. Ein Kauf gilt auf bis zu 3 Geräten.', los: 'Jetzt ermitteln', losN: 'Fall {z} öffnen: {n}', heim: 'Zur Startseite', dankFl: 'Danke für deinen Kauf.'},
  en: {eins: '“{n}” is now fully unlocked.', alle: 'All three cases are now fully unlocked.', mehr: 'Your cases are now fully unlocked.',
    dank: 'Thank you for your purchase. The payment is confirmed and the unlock is stored on this device.', mehrG: 'Playing on another device? Choose “Already bought? Unlock here” there and enter the email used for the purchase. You will get a code by email. One purchase works on up to 3 devices.', los: 'Start investigating', losN: 'Open case {z}: {n}', heim: 'Home', dankFl: 'Thank you for your purchase.'},
};
const fallVon = pfad => { const z = /^\/fall([23])\//.exec(pfad); return z ? 'fall' + z[1] : /^\/spiel\.html/.test(pfad) ? 'fall1' : ''; };
const istKaufseite = () => /^\/kauf\/?$/.test(location.pathname);
function zumZiel(){
  let ziel = ''; try { ziel = localStorage.getItem('tf_kauf_ziel') || ''; localStorage.removeItem('tf_kauf_ziel'); localStorage.removeItem('tf_kauf_wahl'); } catch (e) {}
  if (!istKaufseite()) return false;
  if (!/^\/[^/]/.test(ziel)) ziel = '';
  const sp = sprache(), L = B[sp], fs = (bezahlt.length ? bezahlt : alle()).slice().sort();
  const main = document.querySelector('main'); if (!main || !fs.length) return false;
  // Kann das Gerät nicht speichern, lebt die Freischaltung nur in diesem Fenster. Dann sagt die Seite das offen
  // und gibt den Beleg im Link mit: Die nächste Seite lässt ihn von der Kasse bestätigen und öffnet den Fall.
  const fl = fs.some(f => !lesen().faelle.includes(f));
  const mit = u => { if (!fl || !belege.length) return u; const h = u.indexOf('#'), kopf = h < 0 ? u : u.slice(0, h); return kopf + (kopf.indexOf('?') < 0 ? '?' : '&') + 'kauf=' + belege[belege.length - 1] + (h < 0 ? '' : u.slice(h)); };
  // Kauf von der Startseite aus: zurück zur Startseite, dort wird „Freigeschaltet“ sichtbar auf die Fallkarte gestempelt (lp/frei.js).
  if (!fl && /^\/(de|en)\/$/.test(ziel.split(/[?#]/)[0])){ try { sessionStorage.setItem('tf_stempel', JSON.stringify(fs)); sessionStorage.setItem('tf_stempel_text', L.mehrG); setTimeout(() => location.replace(ziel.split('#')[0]), 500); return true; } catch (e) {} }
  // Kauf aus einem Gruppenraum: zuerst zurück in genau diesen Raum (die Freischaltung gilt dort für den ganzen Tisch).
  const gruppe = /^\/g\//.test(ziel);
  const zf = fallVon(ziel), app = /[?&]quelle=(app|twa)\b/.test(ziel) ? '&quelle=app' : '';
  const adr = f => f === zf ? ziel : (f === 'fall1' ? '/spiel.html' : '/' + f + '/') + '?lang=' + sp + app;
  const reihe = zf && fs.includes(zf) ? [zf].concat(fs.filter(f => f !== zf)) : fs;
  const titel = fs.length === 1 ? L.eins.replace('{n}', NAMEN[fs[0]][sp]) : fs.length === 3 ? L.alle : L.mehr;
  main.innerHTML = `<p class="brand"><span>Truth</span> <b>Files</b></p><p class="kfok" aria-hidden="true">✓</p><h1>${esc(titel)}</h1><p>${esc(fl ? L.dankFl : L.dank)}</p>`
    + (fl ? `<p class="kfw" role="alert">${esc(T[sp].vollS)}</p>` : '')
    + (gruppe ? `<p><a class="kfb" href="${esc(mit(ziel))}">${esc(T[sp].gruppe)}</a></p>` : '')
    + reihe.map((f, i) => `<p><a class="kfb${i || gruppe ? ' zwei' : ''}" href="${esc(mit(adr(f)))}">${esc(reihe.length === 1 && !gruppe ? L.los : L.losN.replace('{z}', f.replace('fall', '')).replace('{n}', NAMEN[f][sp]))}</a></p>`).join('')
    + (fl ? '' : `<p class="kfg">${esc(L.mehrG)}</p>`) + `<p><a class="kfh" href="${esc(zf || gruppe || !ziel ? '/' + sp + '/' : ziel)}">${esc(L.heim)}</a></p>`;
  main.setAttribute('role', 'status');
  return true;
}
// Auf der Rückkehrseite bleibt jeder Zustand ohne Erfolg dauerhaft stehen (kein Hinweis, der nach Sekunden verschwindet):
// Klärfall mit Kaufnummer, oder „noch nicht bestätigt“ mit Knopf zum erneuten Prüfen.
function standSeite(art, id){
  if (!istKaufseite()) return false;
  const main = document.querySelector('main'); if (!main) return false;
  const sp = sprache(), L = T[sp];
  const kopf = {klaerung: L.klaerT, wartet: L.wartT, netz: L.netzT, nein: L.neinT, leer: L.leerT}[art];
  const text = ({klaerung: L.klaer, wartet: L.wartX, netz: L.netzX, nein: L.neinX, leer: L.leerX}[art]).replace('{id}', id || '');
  const pruefbar = art === 'klaerung' || art === 'wartet' || art === 'netz';
  main.innerHTML = `<p class="brand"><span>Truth</span> <b>Files</b></p><h1>${esc(kopf)}</h1><p class="kfw" role="alert">${esc(text)}</p>`
    + (pruefbar ? `<p><button type="button" class="kfb" data-nochmal>${esc(L.klaerK)}</button></p>` : '')
    + (art === 'leer' ? '' : `<p><a class="kfb zwei" href="mailto:post@truthfiles.app?subject=${encodeURIComponent((sp === 'en' ? 'Purchase ' : 'Kauf ') + (id || ''))}">${esc(L.klaerM)}</a></p>`)
    + `<p><a class="kfh" href="/${sp}/">${esc(B[sp].heim)}</a></p>`;
  if (pruefbar) main.querySelector('[data-nochmal]').addEventListener('click', async ev => {
    ev.target.disabled = true; ev.target.textContent = L.warte;
    let e = '';
    if (art === 'klaerung' && id && !offene().some(x => x.id === id)) e = await sitzungPruefen(id); else e = await offenePruefen();
    if (bezahlt.length && zumZiel()) return;
    const k = klaerung(); const o = offene().find(x => !x.ok);
    if (k) standSeite('klaerung', k.id); else if (o) standSeite(e === 'netz' ? 'netz' : 'wartet', o.id); else standSeite('nein', id);
  });
  return true;
}
async function webRueckkehr(){
  const m = location.search.match(/[?&]kauf=(cs_(?:test|live)_[A-Za-z0-9]+)/);
  if (m){
    const o = offene();
    if (!o.some(x => x.id === m[1])){
      // Was gekauft werden sollte, steht seit dem Klick auf den Kaufknopf im Gerät: So sperrt eine wartende Zahlung nur ihren eigenen Fall.
      let f = null; try { const wl = JSON.parse(localStorage.getItem('tf_kauf_wahl') || 'null'); if (wl && Array.isArray(wl.f) && Date.now() - wl.t < 2 * 3600e3) f = wl.f; } catch (e) {}
      o.push({id: m[1], t: Date.now(), f});
    }
    // Die Nummer darf aus der sichtbaren Adresse nur verschwinden, wenn sie sicher im Gerät liegt.
    if (offenSetzen(o)) try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])kauf=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}
  }
  if (!offene().length){ const k = klaerung(); if (k && istKaufseite()) standSeite('klaerung', k.id); else if (!m) standSeite('leer'); return; }
  const L = T[sprache()], neuDabei = !!m || offene().some(x => !x.ok);   // still nachgeholte Belege (Gerät konnte nicht speichern) melden sich nicht erneut
  let e = '';
  for (let versuch = 0; versuch < 6; versuch++){
    e = await offenePruefen();
    if (e === 'ok'){ if (!zumZiel() && !ungespeichert && neuDabei) hinweis(L.ok); return; }
    if (e === 'klaerung'){ const k = klaerung() || {}; if (!standSeite('klaerung', k.id)) hinweis(L.klaer.replace('{id}', k.id || ''), 20000); return; }
    if (e === 'nein' || e === ''){ if (m){ if (!standSeite('nein', m[1])) hinweis(L.fehler); } else standSeite('leer'); return; }
    if (m && versuch === 0) hinweis(e === 'wartet' ? L.offen : L.netz, 7000);
    await new Promise(r => setTimeout(r, 4000 + versuch * 3000));
  }
  // Nach sechs Versuchen ohne Ergebnis: ein klarer, bleibender Zustand statt einer Überschrift, die weiter „wird geprüft“ verspricht.
  const o = offene().find(x => !x.ok); if (o) standSeite(e === 'netz' ? 'netz' : 'wartet', o.id);
}
// Weitere Geräte: Schritt 1 schickt einen Code an die Kaufadresse, Schritt 2 löst ihn ein (höchstens drei Geräte je Käufer).
async function webWiederherstellen(email){
  const r = await fetch(KASSE + '/wiederherstellen', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email, lang: sprache()})});
  const d = await r.json().catch(() => ({}));
  if (d.ok && d.code_gesendet) return {gesendet: true};
  if (d.ok){ merken(d.faelle || [], d.gutschriften, 'wieder'); return {faelle: d.faelle || []}; }   // ältere Kasse ohne Code
  if (d.grund === 'keine_kaeufe') return {faelle: []};
  throw new Error(d.grund || 'fehler');
}
async function webCode(email, code, frei){
  const r = await fetch(KASSE + '/wiederherstellen/code', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email, code, spieler: spieler(), frei})});
  const d = await r.json().catch(() => ({}));
  if (d.ok){ try { localStorage.setItem('tf_geraet_t', String(Date.now())); } catch (e) {} merken(d.faelle || [], d.gutschriften, 'wieder'); return {faelle: d.faelle || []}; }
  if (d.grund === 'geraete_voll') return {voll: d.geraete || []};
  throw new Error(d.grund || 'fehler');
}
// Einmal am Tag fragen, ob dieses Gerät freigegeben wurde (weil der Kauf auf ein viertes Gerät geholt wurde).
// Käufe aus Google Play bleiben unberührt: die hängen am Google-Konto. Die Kasse nennt die Fälle des übertragenen Kaufs;
// andere Website-Käufe auf diesem Gerät (zweite Kaufadresse) bleiben.
async function geraetPruefen(){
  const s = lesen(), web = s.web;
  if (!web.length) return;
  let t = 0; try { t = parseInt(localStorage.getItem('tf_geraet_t') || '0', 10); } catch (e) {}
  if (Date.now() - t < 20 * 3600 * 1000) return;
  try {
    const d = await (await fetch(KASSE + '/geraet?spieler=' + spieler())).json();
    try { localStorage.setItem('tf_geraet_t', String(Date.now())); } catch (e) {}
    if (d && d.gesperrt){ const nur = Array.isArray(d.faelle) ? d.faelle : null; s.web = nur ? s.web.filter(f => !nur.includes(f)) : []; schreiben(vereint(s)); hinweis(T[sprache()].gesperrt, 12000); hoerer.forEach(fn => { try { fn([]); } catch (e) {} }); }
  } catch (e) {}
}
// Freischaltcode (z. B. für die Prüfung durch Google Play): die Kasse prüft ihn, hier steht keiner.
async function codeEinloesen(code){
  const r = await fetch(KASSE + '/pruefer', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({code, spieler: spieler()})});
  const d = await r.json().catch(() => ({}));
  if (d.ok){ merken(d.faelle || [], 0, 'wieder'); return d.faelle || []; }
  if (r.status === 404 || r.status === 400) return [];
  throw new Error(d.grund || 'fehler');
}
async function codeAusAdresse(){
  const m = location.search.match(/[?&]pruefer=([A-Za-z0-9\-]{8,40})/);
  if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])pruefer=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}
  const L = T[sprache()];
  try { const da = await codeEinloesen(m[1]); hinweis(da.length ? L.ok : L.codeNein, 6000); } catch (e) { hinweis(L.fehler); }
}

// ---------- Oberfläche ----------
let css = false;
function stil(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `.tfk{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,4,3,.72);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);font-family:Inter,system-ui,sans-serif;color:#efe6d4;animation:tfkIn .3s both}
.tfk *{box-sizing:border-box}
.tfk .tfkb{width:min(520px,100%);max-height:100%;overflow:auto;background:#14100d;border-top:3px solid #b01f1f;border-radius:16px 16px 0 0;padding:24px 22px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px rgba(0,0,0,.6)}
@media(min-width:700px){.tfk{align-items:center}.tfk .tfkb{border-radius:14px;border:1px solid rgba(201,162,92,.35);border-top:3px solid #b01f1f}}
.tfk h2{font:900 clamp(24px,6vw,30px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 10px;overflow-wrap:break-word;hyphens:none}
.tfk .tfkt{color:#d9ccb6;line-height:1.55;margin:0 0 18px;font-size:16px;overflow-wrap:break-word;hyphens:none}
.tfk button{font:inherit;cursor:pointer}
.tfk .tfkk{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;border:0;border-radius:10px;padding:15px 18px;margin:0 0 10px;text-align:left;background:#b01f1f;color:#fff;font-weight:700;font-size:16px}
.tfk .tfkk small{display:block;font-weight:400;font-size:12.5px;opacity:.85;margin-top:3px}
.tfk .tfkk b{white-space:nowrap;font-size:17px;flex:0 0 auto}
.tfk .tfkk span{flex:1 1 auto;min-width:0}
.tfk .tfkk .tfkr{font:800 12.5px Inter,system-ui,sans-serif;font-style:normal;background:#efe6d4;color:#8f1414;border-radius:20px;padding:3px 9px;margin-left:6px;white-space:nowrap;vertical-align:1px;display:inline-block}
.tfk .tfkk small .tfkr{margin:0 4px 0 0;opacity:1}
.tfk .tfkk.zwei{background:transparent;border:1px solid rgba(201,162,92,.65);color:#efe6d4}
.tfk .tfkk.zwei .tfkr{background:#b01f1f;color:#fff}
.tfk .tfkk[disabled]{opacity:.5;cursor:default}
.tfk .tfkf{font-size:12.5px;color:#a99b86;line-height:1.5;margin:6px 0 14px}
.tfk .tfkl{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:space-between;align-items:center}
.tfk .tfkl button{background:none;border:0;color:#c9a25c;text-decoration:underline;text-underline-offset:3px;padding:6px 0;font-size:14px}
.tfk .tfkl .sp{color:#a99b86}
.tfk .tfkw{display:none;gap:8px;margin-top:10px}
.tfk .tfkw.on{display:flex;flex-wrap:wrap}
.tfk .tfkw input{flex:1 1 200px;min-width:0;padding:12px;border-radius:8px;border:1px solid rgba(238,228,210,.3);background:#0b0908;color:#efe6d4;font:inherit}
.tfk .tfkw button{padding:12px 16px;border-radius:8px;border:1px solid rgba(201,162,92,.65);background:none;color:#efe6d4}
.tfk .tfkg{display:grid;gap:8px;margin-top:10px}
.tfk .tfkg:empty{display:none}
.tfk .tfkg button{padding:12px 14px;border-radius:8px;border:1px solid rgba(201,162,92,.65);background:none;color:#efe6d4;text-align:left;font-size:15px}
.tfk .tfkm{min-height:1.4em;font-size:14px;color:#e8c27a;margin-top:8px}
.tfkh{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10000;background:#14100d;color:#efe6d4;border:1px solid rgba(201,162,92,.6);border-radius:22px;padding:12px 20px;width:max-content;line-height:1.45;overflow-wrap:break-word;hyphens:none;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:calc(100vw - 32px);text-align:center}
@keyframes tfkIn{from{opacity:0}}`;
  document.head.appendChild(s);
}
function hinweis(text, dauer){
  const go = () => { stil(); document.querySelectorAll('.tfkh').forEach(x => x.remove()); const h = document.createElement('div'); h.className = 'tfkh'; h.setAttribute('role', 'status'); h.textContent = text; document.body.appendChild(h); setTimeout(() => h.remove(), dauer || 4200); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
}

const fallName = (L, f) => L.fallN.replace('{n}', f.replace('fall', ''));
const liste = (L, fs) => fs.map(f => fallName(L, f)).join(L.und);
async function schranke(o){
  o = o || {};
  const fall = o.fall || 'fall1', L = T[sprache(o.lang)], en = sprache(o.lang) === 'en';
  if (hat(fall)){ if (o.onFrei) o.onFrei(); return; }
  // Eine bezahlte, noch ungeprüfte Bestellung zuerst prüfen: kein zweiter Kauf.
  if (offene().length){ await offenePruefen(); if (hat(fall)){ if (o.onFrei) o.onFrei(); return; } }
  // Ein offener Klärfall wird bei jedem Öffnen erneut bei der Kasse angefragt: Ist er dort gelöst, schaltet er hier frei.
  let kl = klaerung(); if (kl && kl.id){ await sitzungPruefen(kl.id); kl = klaerung(); if (hat(fall)){ if (o.onFrei) o.onFrei(); return; } }
  const betrifft = x => !Array.isArray(x.f) || !x.f.length || x.f.includes(fall);
  const klHier = !!(kl && betrifft(kl));
  stil();
  const eigen = FUER[fall], besitz = ['fall1', 'fall2', 'fall3'].filter(hat).length;
  const imApp = !!(await play());
  const playWeg = STORE && !imApp;   // Store-App, aber Google Play antwortet nicht: nie die Browser-Kasse zeigen
  const pr = (imApp && await playPreise()) || {};
  const preis = k => pr[k] || (en ? PRODUKTE[k].preisEn : PRODUKTE[k].preis);
  // Das Dreierpaket lohnt sich nur, solange noch kein Fall gekauft ist (danach sind die Einzelkäufe günstiger).
  const paket = besitz === 0;
  const einf = fall === 'fall1' && !imApp ? `<small><i class="tfkr">${esc(L.spar1)}</i> ${esc(L.einf)}</small>` : '';
  // Eine wartende Zahlung sperrt nur den Fall, um den es dabei geht; die anderen Fälle bleiben kaufbar.
  const wartet = !imApp && !playWeg && (klHier || offene().some(x => !x.ok && betrifft(x)));
  const vorher = document.activeElement;
  const w = document.createElement('div'); w.className = 'tfk'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'tfkTitel');
  w.innerHTML = `<div class="tfkb" tabindex="-1"><h2 id="tfkTitel">${esc(o.titel || L.titel)}</h2>${o.text ? `<p class="tfkt">${esc(o.text)}</p>` : ''}
    ${playWeg ? `<p class="tfkt">${esc(L.playWeg)}</p><button class="tfkk nm" type="button"><span>${esc(L.nochmal)}</span></button>`
    : wartet ? `<p class="tfkt">${esc(klHier ? L.klaer.replace('{id}', kl.id) : L.pruef)}</p><button class="tfkk zp" type="button"><span>${esc(L.pruefK)}</span></button>`
    : paket ? `<button class="tfkk" data-p="paket3"><span>${esc(L.alle)}${imApp ? '' : ` <i class="tfkr">${esc(L.spar)}</i>`}<small>${esc(L.alleKl)}${imApp ? '' : ' · ' + esc(L.statt.replace('{p}', en ? '€14.97' : '14,97 €'))}</small></span><b>${esc(preis('paket3'))}</b></button>
    <button class="tfkk zwei" data-p="${eigen}"><span>${esc(fall === 'fall1' ? L.frei1 : L.nur)}${einf}</span><b>${esc(preis(eigen))}</b></button>`
    : `<button class="tfkk" data-p="${eigen}"><span>${esc(fall === 'fall1' ? L.frei1 : L.frei)}${einf}</span><b>${esc(preis(eigen))}</b></button>`}
    ${playWeg || wartet ? '' : `
<p class="tfkf">${esc(L.einmal)} ${esc(imApp ? L.play : L.web)}.${imApp ? '' : ' ' + esc(L.geraete)}</p>`}
    <div class="tfkl">${playWeg ? '<span></span>' : `<button type="button" class="wd">${esc(L.wieder)}</button>`}<button type="button" class="sp">${esc(L.spaeter)}</button></div>
    <div class="tfkw"><input type="email" autocomplete="email" placeholder="${esc(L.mail)}" aria-label="${esc(L.mail)}"><button type="button">${esc(L.holen)}</button></div>
    <p class="tfkm" aria-live="polite"></p>
    <div class="tfkg"></div></div>`;
  document.body.appendChild(w);
  zaehl(o.quelle === 'karte' ? 'Kaufblatt von der Fallkarte' : o.quelle === 'spiel' ? 'Kaufblatt im Spiel' : 'Schranke gezeigt', fall);
  const msg = w.querySelector('.tfkm'), zu = () => { document.removeEventListener('keydown', tasten, true); w.remove(); try { if (vorher && vorher.focus && document.contains(vorher)) vorher.focus(); } catch (e) {} };
  // Bedienung mit der Tastatur: Fokus ins Blatt, Tabulator bleibt darin, Escape schließt wie „Später“.
  const tasten = ev => {
    if (!document.contains(w)) return;
    if (ev.key === 'Escape'){ ev.preventDefault(); w.querySelector('.sp').click(); return; }
    if (ev.key !== 'Tab') return;
    const f = [...w.querySelectorAll('button,input,a[href]')].filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    const erst = f[0], letzt = f[f.length - 1];
    if (!w.contains(document.activeElement)){ ev.preventDefault(); erst.focus(); }
    else if (ev.shiftKey && document.activeElement === erst){ ev.preventDefault(); letzt.focus(); }
    else if (!ev.shiftKey && document.activeElement === letzt){ ev.preventDefault(); erst.focus(); }
  };
  document.addEventListener('keydown', tasten, true);
  try { w.querySelector('.tfkb').focus({preventScroll: true}); } catch (e) {}
  if (o.meldung) msg.textContent = o.meldung;
  const fertig = () => { if (hat(fall)){ msg.textContent = ungespeichert ? L.voll : L.ok; setTimeout(() => { zu(); if (o.onFrei) o.onFrei(); }, ungespeichert ? 5000 : 900); return true; } return false; };
  const neuAuf = meldung => { zu(); schranke({...o, wieder: false, meldung: meldung || ''}); };
  w.querySelectorAll('.tfkk[data-p]').forEach(b => b.addEventListener('click', async () => {
    const p = b.dataset.p; msg.textContent = L.warte; zaehl('Kauf begonnen', fall + ' · ' + p);
    if (imApp){ try { await playKaufen(p); fertig(); } catch (e) { msg.textContent = e && e.name === 'AbortError' ? '' : e && e.message === 'ausstehend' ? L.offen : L.fehler; } }
    else webKaufen(p, en ? 'en' : 'de');
  }));
  const nm = w.querySelector('.nm'); if (nm) nm.addEventListener('click', async () => { msg.textContent = L.warte; if (await play()) neuAuf(); else msg.textContent = L.playWeg; });
  const zp = w.querySelector('.zp'); if (zp) zp.addEventListener('click', async () => {
    msg.textContent = L.warte; const e = await offenePruefen();
    if (fertig()) return;
    if (klHier){ await sitzungPruefen(kl.id); if (fertig()) return; }
    const k2 = klaerung();
    if (k2 && betrifft(k2)){ msg.textContent = L.klaer.replace('{id}', k2.id); return; }
    if (!offene().some(x => !x.ok && betrifft(x))) return neuAuf();
    msg.textContent = e === 'wartet' ? L.offen : L.netz;
  });
  w.querySelector('.sp').addEventListener('click', () => { zaehl('Später', fall); zu(); if (o.onSpaeter) o.onSpaeter(); });
  // Wiederherstellen in zwei Schritten: E-Mail-Adresse → Code aus der Mail. Das Feld nimmt auch einen Freischaltcode (ohne @).
  const feld = w.querySelector('.tfkw input'), fk = w.querySelector('.tfkw button'), box = w.querySelector('.tfkw'), gl = w.querySelector('.tfkg');
  let stufe = 'mail', adresse = '';
  const stufeMail = () => { stufe = 'mail'; feld.type = imApp ? 'text' : 'email'; feld.value = ''; feld.removeAttribute('inputmode'); feld.autocomplete = imApp ? 'off' : 'email'; feld.placeholder = imApp ? L.mailApp : L.mail; fk.textContent = L.holen; gl.innerHTML = ''; };
  const stufeCode = () => { stufe = 'code'; feld.type = 'text'; feld.value = ''; feld.setAttribute('inputmode', 'numeric'); feld.autocomplete = 'one-time-code'; feld.maxLength = 8; feld.placeholder = L.code6; fk.textContent = L.code6K; feld.focus(); };
  const grund = e => { const g = e && e.message; return g === 'code_falsch' ? L.codeFalsch : g === 'code_abgelaufen' ? L.codeAlt : g === 'zu_oft' ? L.zuOft : g === 'freigaben_voll' ? L.gfreiVoll : g === 'versand' ? L.versand : g === 'spaeter' ? L.spaeterK : g === 'code_ungueltig' ? L.codeFalsch : L.fehler; };
  const einloesen = async frei => {
    msg.textContent = L.warte;
    try {
      const e = await webCode(adresse, feld.value.trim(), frei);
      if (e.voll){
        msg.textContent = L.gvoll;
        gl.innerHTML = e.voll.map(x => `<button type="button" data-nr="${x.nr}">${esc(L.gfrei.replace('{n}', x.nr).replace('{d}', new Date(x.seit * 1000).toLocaleDateString(en ? 'en-GB' : 'de-DE', en ? {day: 'numeric', month: 'short'} : {day: 'numeric', month: 'numeric'})))}</button>`).join('');
        gl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => einloesen(parseInt(b.dataset.nr, 10))));
        try { gl.scrollIntoView({block: 'end', behavior: 'smooth'}); } catch (x) {}
        return;
      }
      gl.innerHTML = '';
      if (fertig()) return;
      // Der Besitz hat sich geändert: Angebote sofort neu berechnen (das Dreierpaket lohnt sich dann nicht mehr).
      if (e.faelle.length) return neuAuf(L.wh.replace('{f}', liste(L, e.faelle.slice().sort())) + ' ' + L.whKein.replace('{f}', fallName(L, fall)));
      msg.textContent = L.keine;
    } catch (e) { msg.textContent = grund(e); if (e && e.message === 'code_abgelaufen') stufeMail(); }
  };
  const wd = w.querySelector('.wd'); const wdAuf = async () => {
    if (imApp){
      msg.textContent = L.warte;
      try { await playWiederherstellen(); if (fertig()) return; msg.textContent = L.whKein.replace('{f}', fallName(L, fall)) + ' ' + L.codeFrage; } catch (e) { msg.textContent = L.fehler; return; }
    }
    stufeMail(); box.classList.add('on'); if (!imApp) feld.focus();
  };
  if (wd) wd.addEventListener('click', wdAuf);
  fk.addEventListener('click', async () => {
    const m = feld.value.trim(); if (!m) return;
    if (stufe === 'code') return einloesen();
    msg.textContent = L.warte;
    if (m.indexOf('@') < 0){
      try { const da = await codeEinloesen(m); if (fertig()) return; if (da.length) return neuAuf(L.wh.replace('{f}', liste(L, da.slice().sort()))); msg.textContent = L.codeNein; } catch (e) { msg.textContent = L.fehler; }
      return;
    }
    try {
      const e = await webWiederherstellen(m);
      if (e.gesendet){ adresse = m; msg.textContent = L.codeDa.replace('{m}', m); stufeCode(); return; }
      if (fertig()) return;
      if (e.faelle.length) return neuAuf(L.wh.replace('{f}', liste(L, e.faelle.slice().sort())) + ' ' + L.whKein.replace('{f}', fallName(L, fall)));
      msg.textContent = L.keine;
    } catch (e) { msg.textContent = grund(e); }
  });
  feld.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); fk.click(); } });
  if (o.wieder && wd) wdAuf();
}

// ---------- Kaufknopf im Spiel: auf dem Titelbild und im Archiv, von Anfang an sichtbar ----------
// Die Schranke kommt erst am Ende von Akt I. Wer den Fall gleich ganz haben will, findet hier den Knopf dazu.
const SEITE = (() => { const z = /^\/fall([23])\//.exec(location.pathname); return z ? 'fall' + z[1] : /^\/spiel\.html/.test(location.pathname) ? 'fall1' : ''; })();
const DIREKT = {
  de: {k: 'Ganzen Fall freischalten', t: 'Ganzen Fall freischalten', x: 'Akt I spielst du gratis. Mit der Freischaltung gehört dir der Fall bis zur Auflösung, ohne Unterbrechung.', drei: 'alle drei Fälle {p} · −33 %', spar1: 'Einführungspreis · −40 %', heim: 'Startseite'},
  en: {k: 'Unlock the full case', t: 'Unlock the full case', x: 'Act I is free to play. Unlock the case and it is yours through to the solution, without interruption.', drei: 'all three cases {p} · −33%', spar1: 'Introductory price · −40%', heim: 'Home'},
};
function knoepfe(){
  if (!SEITE || !document.body) return;
  const sp = sprache(), D = DIREKT[sp];
  // Gut sichtbarer Weg zurück zur Startseite: oben links auf dem Titelbild und im Archiv.
  const hl = document.querySelector('a[data-legal="home"]'), heim = (hl && hl.getAttribute('href')) || '/' + sp + '/';
  const zurueck = (eltern, stil) => {
    if (!eltern) return;
    let a = eltern.querySelector(':scope > [data-tfk-heim]');
    if (!a){ a = document.createElement('a'); a.setAttribute('data-tfk-heim', ''); a.style.cssText = stil; eltern.insertAdjacentElement('afterbegin', a); }
    if (a.getAttribute('href') !== heim) a.href = heim;
    if (a.textContent !== '‹ ' + D.heim) a.textContent = '‹ ' + D.heim;
  };
  const HS = 'z-index:6;color:#efe6d4;font:600 14.5px Inter,system-ui,sans-serif;text-decoration:none;background:rgba(11,9,8,.55);border:1px solid rgba(238,228,210,.28);border-radius:20px;padding:8px 14px;line-height:1.2;';
  zurueck(document.getElementById('title'), HS + 'position:absolute;left:14px;top:calc(10px + env(safe-area-inset-top))');
  zurueck(document.querySelector('#home .sec'), HS + 'display:inline-block;margin:0 0 14px');
  // Im Archiv: Ist der Fall gekauft, liegt ein Stempel schräg oben rechts auf der Fallkarte (statt des gelben Schildchens).
  const karte = document.querySelector('#home #case1');
  if (karte){
    let st = karte.querySelector('[data-tfk-stempel]'); const bd = karte.querySelector('.badge'), wort = sp === 'en' ? 'Unlocked' : 'Freigeschaltet';
    if (hat(SEITE)){
      if (!st){ st = document.createElement('span'); st.setAttribute('data-tfk-stempel', ''); st.style.cssText = 'position:absolute;top:20px;right:12px;z-index:2;pointer-events:none;white-space:nowrap;font:900 14px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#2f8a47;border:3px double #2f8a47;border-radius:4px;padding:7px 10px 6px;background:rgba(243,234,216,.93);box-shadow:0 6px 18px rgba(0,0,0,.45);transform:rotate(9deg)'; karte.appendChild(st); }
      if (st.textContent !== wort) st.textContent = wort;
      if (bd && /^(Freigeschaltet|Unlocked)$/.test(bd.textContent.trim()) && bd.style.display !== 'none') bd.style.display = 'none';
    } else { if (st) st.remove(); if (bd && bd.style.display === 'none') bd.style.display = ''; }
  }
  const da = document.querySelectorAll('[data-tfk-direkt],[data-tfk-wieder]');
  if (hat(SEITE)){ da.forEach(x => x.remove()); return; }
  const p = PRODUKTE[FUER[SEITE]], en = sp === 'en';
  const haupt = D.k + (STORE ? '' : ' · ' + (en ? p.preisEn : p.preis).replace(' ', '\u00a0'));
  const fest = t => t.replace(/ /g, '\u00a0');
  const klein = STORE ? '' : [SEITE === 'fall1' ? fest(D.spar1) : '', ['fall1', 'fall2', 'fall3'].some(hat) ? '' : fest(D.drei.replace('{p}', en ? PRODUKTE.paket3.preisEn : PRODUKTE.paket3.preis))].filter(Boolean).join('\n');
  const setzen = (nach, stil) => {
    if (!nach || !nach.parentNode) return;
    let b = nach.parentNode.querySelector('[data-tfk-direkt]');
    if (!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost grp2'; b.setAttribute('data-tfk-direkt', ''); b.style.cssText = 'border-color:rgba(201,162,92,.75);' + stil; nach.insertAdjacentElement('afterend', b); }
    let wl = nach.parentNode.querySelector('[data-tfk-wieder]');
    if (!wl){ wl = document.createElement('button'); wl.type = 'button'; wl.className = 'tlink'; wl.setAttribute('data-tfk-wieder', ''); wl.style.cssText = 'animation:none;margin:-2px 0 0;font-size:14.5px;justify-self:center;display:block;width:100%;text-align:center' ; b.insertAdjacentElement('afterend', wl); }
    if (wl.textContent !== T[sp].wiederK) wl.textContent = T[sp].wiederK;
    if (b.getAttribute('data-t') !== haupt + '|' + klein){ b.setAttribute('data-t', haupt + '|' + klein); b.textContent = haupt; klein.split('\n').filter(Boolean).forEach(z => { const k = document.createElement('small'); k.style.display = 'block'; k.textContent = z; b.appendChild(k); }); }
  };
  const go = document.getElementById('tGo');
  setzen(go, '');
  setzen(document.querySelector('#home #case1'), 'width:100%;margin-top:12px');
}
if (SEITE){
  const los = () => { knoepfe(); try { new MutationObserver(knoepfe).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']}); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
  // Die Spiele schreiben beim Sprachwechsel ihre Oberfläche neu: deshalb ein Klick-Hörer am Dokument und Nachsetzen nach jedem Klick.
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-tfk-direkt],[data-tfk-wieder]');
    if (b){ ev.preventDefault(); ev.stopPropagation(); const sp = sprache(); schranke({fall: SEITE, lang: sp, titel: DIREKT[sp].t, text: DIREKT[sp].x, quelle: 'spiel', wieder: b.hasAttribute('data-tfk-wieder'), onFrei: knoepfe}); return; }
    setTimeout(knoepfe, 0);
  }, true);
  hoerer.push(knoepfe);
}

// Zuletzt geöffnete Akte merken (für „Weiterspielen“ auf Website und App-Eingang).
try { const z = /^\/fall([23])\//.exec(location.pathname); const f = z ? 'fall' + z[1] : /^\/spiel\.html/.test(location.pathname) ? 'fall1' : ''; if (f) localStorage.setItem('tf_zuletzt', f); } catch (e) {}
window.tfKauf = {hat, schranke, wennFrei: fn => hoerer.push(fn), faelle: alle, imApp: async () => !!(await play()), storeApp: () => STORE, offen: () => offene().length, pruefen: offenePruefen, produkte: PRODUKTE, spieler};
webRueckkehr();
codeAusAdresse();
playStill();
geraetPruefen();
addEventListener('online', () => { if (offene().length) webRueckkehr(); });
})();
