/* Truth Files · Bitte um eine Bewertung bei Google Play
   Erscheint nur in der App aus dem Play Store, nie im Browser: nach einem gelösten Fall und nach Akt I, wenn jemand den Kauf auf später verschiebt.
   Der Knopf ruft über truthfiles://review die ReviewActivity der App auf. Sie zeigt das Bewertungsfenster von Google Play über dem Spiel.
   Zeigt Google das Fenster gerade nicht (Kontingent je Nutzer), öffnet sie die Seite der App im Play Store.
   Regeln von Google (developer.android.com/guide/playcore/in-app-review): keine Frage vor der Bewertung („Gefällt dir …?“), keine Gegenleistung, nicht oft bitten.
   Einbau:  <script src="/lp/bewerten.js" defer></script>
            tfBew.ende('fall1', 'de')  füllt den Platzhalter #bewE auf der Ergebnisseite
            tfBew.akt1('fall1', 'de')  setzt die Karte im Fall unter die Kopfleiste
   Merker im Gerät: tf_bew = {a:'auf'} nach dem Öffnen (nie wieder fragen) oder {a:'nein', t:Zeit} nach dem Schließen (30 Tage Ruhe). */
(() => {
'use strict';
if (window.tfBew) return;
const SCHLUESSEL = 'tf_bew', RUHE = 30 * 864e5;
const STORE = 'https://play.google.com/store/apps/details?id=app.truthfiles';
const ZIEL = 'intent://review#Intent;scheme=truthfiles;package=app.truthfiles;S.browser_fallback_url=' + encodeURIComponent(STORE) + ';end';
const T = {
  de: {h: 'Truth Files bewerten', p: 'Mit einer ehrlichen Bewertung hilfst du anderen Krimifans, Truth Files im Play Store zu finden.', b: 'Bei Google Play bewerten', n: 'Nicht jetzt'},
  it: {"h": "Valuta Truth Files", "p": "Una valutazione sincera aiuta altri appassionati di gialli a trovare Truth Files su Google Play.", "b": "Valuta su Google Play", "n": "Adesso no"},
  fr: {"h": "Noter Truth Files", "p": "Une note sincère aide d’autres passionnés d’affaires criminelles à trouver Truth Files sur Google Play.", "b": "Noter sur Google Play", "n": "Pas maintenant"},
  es: {"h": "Valorar Truth Files", "p": "Con una valoración sincera ayudas a otros amantes del misterio a encontrar Truth Files en Play Store.", "b": "Valorar en Google Play", "n": "Ahora no"},
  en: {h: 'Rate Truth Files', p: 'An honest rating helps other true crime fans find Truth Files on Google Play.', b: 'Rate on Google Play', n: 'Not now'}
};
let mem = null, css = false;
const gezeigt = {};
const lies = () => { try { return JSON.parse(localStorage.getItem(SCHLUESSEL) || 'null') || mem; } catch (e) { return mem; } };
const merke = a => { mem = {a, t: Date.now()}; try { localStorage.setItem(SCHLUESSEL, JSON.stringify(mem)); } catch (e) {} };
const ruht = () => { const m = lies(); return !!m && (m.a === 'auf' || (m.a === 'nein' && Date.now() - m.t < RUHE)); };
const inApp = () => /Android/i.test(navigator.userAgent) && !!(window.tfKauf && tfKauf.storeApp && tfKauf.storeApp());
const zaehl = (was, wo) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Spiel', was, wo]); } catch (e) {} };
const weg = () => document.querySelectorAll('.tfbew').forEach(x => x.remove());

function stil(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `.tfbew{box-sizing:border-box;position:relative;margin:0 0 18px;padding:14px 16px 16px;border:1px solid var(--line,#412c3c);border-radius:14px;background:var(--card,#271824);color:var(--ink,#f3ebe1);text-align:left}
.tfbew h3{margin:0 36px 4px 0;font:700 19px/1.3 "Playfair Display",Georgia,serif}
.tfbew p{margin:0 0 12px;font-size:15px;line-height:1.45;color:var(--mute,#b5a3a9)}
.tfbew a{box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:46px;padding:8px 16px;border:1px solid var(--gold,#e9b949);border-radius:12px;font:700 15px/1.3 Inter,system-ui,sans-serif;text-align:center;text-decoration:none;color:var(--gold,#e9b949);cursor:pointer}
.tfbew button{position:absolute;top:2px;right:2px;display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;border-radius:12px;background:none;color:var(--mute,#b5a3a9);cursor:pointer}
.tfbew a:focus-visible,.tfbew button:focus-visible{outline:2px solid var(--gold,#e9b949);outline-offset:2px}
#case>.tfbew{margin:12px 14px 0}
@media(min-width:1000px){#case>.tfbew{max-width:620px;margin:16px auto 0}}`;
  document.head.appendChild(s);
}
function karte(lang, wo){
  stil();
  const t = T[lang === 'en' || lang === 'fr' || lang === 'it' || lang === 'es' ? lang : 'de'], el = document.createElement('section');
  el.className = 'tfbew'; el.setAttribute('aria-label', t.h);
  el.innerHTML = '<h3></h3><p></p><a></a><button type="button"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>';
  const a = el.querySelector('a'), n = el.querySelector('button');
  el.querySelector('h3').textContent = t.h; el.querySelector('p').textContent = t.p; a.textContent = t.b; n.setAttribute('aria-label', t.n); n.title = t.n; a.href = ZIEL;
  let offen = false;
  a.addEventListener('click', e => {
    // Ein zweites Tippen würde das Fenster doppelt anfordern, Google lehnt das ab und der Play Store ginge ungewollt auf.
    if (offen) { e.preventDefault(); return; }
    offen = true; merke('auf'); zaehl('Bewertung geöffnet', wo);
    setTimeout(weg, 1500);
  });
  n.addEventListener('click', () => { merke('nein'); zaehl('Bewertung später', wo); weg(); });
  if (!gezeigt[wo]) { gezeigt[wo] = 1; zaehl('Bewertung gezeigt', wo); }
  return el;
}
const darf = () => inApp() && !ruht();
const ort = (lang, fall, wo) => (lang === 'en' || lang === 'fr' || lang === 'it' || lang === 'es' ? lang : 'de') + ' · ' + fall + ' · ' + wo;
window.tfBew = {
  ende(fall, lang){
    const ph = document.querySelector('#bewE');
    if (!ph || ph.firstChild || !darf()) return;
    ph.appendChild(karte(lang, ort(lang, fall, 'ende')));
  },
  akt1(fall, lang){
    const kopf = document.querySelector('#kbar') || document.querySelector('#case .chead');
    if (!kopf || document.querySelector('#case>.tfbew') || !darf()) return;
    kopf.insertAdjacentElement('afterend', karte(lang, ort(lang, fall, 'akt1')));
  }
};
// Wird der Fall doch noch freigeschaltet oder neu begonnen, geht die Ermittlung vor: Die Karte verschwindet und kommt erst nach der Lösung wieder.
const ausFall = () => document.querySelectorAll('#case>.tfbew').forEach(x => x.remove());
const aufKauf = () => { try { if (window.tfKauf && tfKauf.wennFrei) tfKauf.wennFrei(ausFall); } catch (e) {} };
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-restart]')) ausFall(); });
if (window.tfKauf) aufKauf(); else addEventListener('load', aufKauf);
})();
