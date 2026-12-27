/* Truth Files · Ungefährer Betrag in der eigenen Währung
   Bezahlt wird über Stripe: Außerhalb des Euroraums steht dort zuerst der Betrag in der Landeswährung, auf Wunsch auch der in Euro.
   Hier erscheint er schon vorher hinter jedem Europreis. Das Land ergibt sich aus der Zeitzone des Geräts, davon wird nichts gesendet.
   KURS ist der Betrag an der Kasse je Euro: Mittelkurs plus 4 % Umrechnungsgebühr von Stripe. An der Testkasse nachgesehen am 27.12.2026:
   4,99 € = 5,55 $ = 4,34 £ = 110,32 Pesos = 4,79 CHF. Etwa alle drei Monate nachziehen.
   Auf den Webseiten mit <script … data-seite> eingebunden, in den Spielen lädt lp/kauf.js die Datei für das Kaufblatt. */
(() => {
'use strict';
if (window.tfGeld) return;
const KURS = {USD: 1.1122, GBP: .8697, CHF: .9599, CAD: 1.607, AUD: 1.721, MXN: 22.108};
const WO = {
  GBP: /^(Europe\/(London|Belfast|Jersey|Guernsey|Isle_of_Man)|GB)$/,
  CHF: /^Europe\/(Zurich|Vaduz)$/,
  AUD: /^Australia\//,
  CAD: /^(Canada\/|America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Inuvik|Iqaluit|Rankin_Inlet|Resolute|Cambridge_Bay|Swift_Current|Montreal|Thunder_Bay|Nipigon|Rainy_River|Yellowknife|Pangnirtung|Atikokan|Blanc-Sablon)$)/,
  MXN: /^(Mexico\/|America\/(Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Ciudad_Juarez|Hermosillo|Mazatlan|Tijuana|Matamoros|Ojinaga|Bahia_Banderas|Ensenada|Santa_Isabel)$)/,
  USD: /^(US\/|Pacific\/(Honolulu|Guam)$|America\/(New_York|Detroit|Chicago|Menominee|Denver|Boise|Phoenix|Shiprock|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Louisville|Indianapolis|Fort_Wayne|Knox_IN|Puerto_Rico|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)$)/
};
let app = false, zone = '';
try { app = sessionStorage.getItem('tf_twa') === '1' || /[?&]quelle=twa(&|$)/.test(location.search); } catch (e) {}   // in der Store-App nennt Google Play den Preis
try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
const w = app ? '' : Object.keys(WO).find(k => WO[k].test(zone)) || '';
const CA = {de: '# CA$', en: 'CA$#', fr: '# $ CA', it: '# CA$', es: 'CA$#'};
const FORM = {USD: {en: '$#', es: '$#', '': '# $'}, GBP: {en: '£#', es: '£#', '': '# £'}, CHF: {fr: '# CHF', '': 'CHF #'}, CAD: CA, AUD: {en: 'A$#', es: 'A$#', '': '# A$'}, MXN: {'': '# pesos'}};
const ETWA = {de: 'rund', en: 'about', fr: 'environ', it: 'circa', es: 'aprox.'};
const EURO = /€\s?(\d+[.,]\d{2})(?!\d)|(\d+[.,]\d{2})[\s\u00a0\u202f]?€/;
/** „€4.99“ → „about $5.55“ in der Sprache der Seite, leer im Euroraum und in der Store-App */
const um = (text, sprache) => {
  const m = w && EURO.exec(text || ''); if (!m) return '';
  const l = ETWA[sprache] ? sprache : 'de', b = parseFloat((m[1] || m[2]).replace(',', '.')) * KURS[w];
  let z = w === 'MXN' ? String(Math.round(b)) : (Math.round(b * 20) / 20).toFixed(2);
  if (l !== 'en' && !(l === 'es' && w !== 'CHF') && !(w === 'CHF' && l !== 'fr')) z = z.replace('.', ',');
  return (ETWA[l] + ' ' + (FORM[w][l] || FORM[w]['']).replace('#', z)).replace(/ /g, '\u00a0');
};
window.tfGeld = {waehrung: w, um};
if (!w || !document.currentScript || !document.currentScript.hasAttribute('data-seite')) return;
const l = document.documentElement.lang.slice(0, 2), alle = new RegExp(EURO.source, 'g');
const gang = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => EURO.test(n.data) && !n.parentElement.closest('script,style,textarea,.tfk') ? 1 : 2), funde = [];
while (gang.nextNode()) funde.push(gang.currentNode);
funde.forEach(n => { n.data = n.data.replace(alle, p => `${p} (${um(p, l)})`); });
})();
