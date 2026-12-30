/* Truth Files · Eingang der App
   Wie auf der Website: Wischen führt durch die Stadt im Regen und die drei Sätze,
   darunter der Tatort mit „Akte öffnen“, Schreibmaschine und Lampe.
   Wer schon spielt, sieht oben den goldenen Balken „Weiterspielen“.
   ?neu=1 zeigt den Eingang wie für jemanden, der noch nie gespielt hat. */
(() => {
'use strict';
const me = document.currentScript || document.querySelector('script[data-play]');
const d = me.dataset;
const neu = /[?&]neu=1/.test(location.search);
const seite = (document.documentElement.lang || 'de').slice(0, 2), lang = /^(en|fr|it|es)$/.test(seite) ? seite : 'de';
const F = [
  {f: 'fall1', k: 'kaltakte_fall1_v2', t: d.case, u: d.play},
  {f: 'fall2', k: 'truthfiles_fall2_v1', t: d.f2, u: '/fall2/?lang=' + lang},
  {f: 'fall3', k: 'truthfiles_fall3_v1', t: d.f3, u: '/fall3/?lang=' + lang},
  {f: 'fall4', k: 'truthfiles_fall4_v1', t: d.f4, u: '/fall4/?lang=' + lang},
  {f: 'fall5', k: 'truthfiles_fall5_v1', t: d.f5, u: '/fall5/?lang=' + lang},
  {f: 'fall6', k: 'truthfiles_fall6_v1', t: d.f6, u: '/fall6/?lang=' + lang},
];
// Zuletzt geöffnete Akte zuerst, sonst die erste noch offene.
let da = [], zuletzt = '', weg = {};
if (!neu){
  try { weg = JSON.parse(localStorage.getItem('tf_weg') || '{}') || {}; } catch (e) {}
  try { zuletzt = localStorage.getItem('tf_zuletzt') || ''; } catch (e) {}
  for (const x of F){ let S = null; try { S = JSON.parse(localStorage.getItem(x.k) || 'null'); } catch (e) {} if (!(S && (S.started || S.solved || S.weg))) S = weg[x.f] === 'tat' ? {act: 1} : null; if (S && x.t){ x.S = S; da.push(x); } }
}
const w = da.find(x => x.f === zuletzt) || da.find(x => !x.S.solved) || da[0];
let twa = /[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '');
try { twa = twa || sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
const mitTwa = u => { if (!twa) return u; try { const z = new URL(u, location.href); z.searchParams.set('quelle', 'twa'); return z.pathname + z.search + z.hash; } catch (e) { return u; } };
if (w){
  if (!w.S.solved && !w.S.started) w.u += '&los=1';   // angenommen, aber noch nicht begonnen: ohne Umweg über das Titelbild
  const R = ['', 'I', 'II', 'III'], bar = document.createElement('a'), b = document.createElement('b'), sp = document.createElement('span'), p = document.createElement('i');
  bar.className = 'weiterbar'; bar.href = mitTwa(w.u);
  b.textContent = w.S.solved ? w.t : d.cont; sp.textContent = w.S.solved ? d.arch : w.t + ' · ' + d.akt + ' ' + (R[w.S.act] || 'I');
  p.setAttribute('aria-hidden', 'true'); p.textContent = '→';
  bar.append(b, sp, p);
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.classList.add('hasweiter');
}
// Store-App merken (die Hülle startet mit ?quelle=twa), damit dort nie die Browser-Kasse erscheint.
try { if (/[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '')) { sessionStorage.setItem('tf_twa', '1'); localStorage.setItem('tf_twa', '1'); } } catch (e) {
  document.querySelectorAll('a[href*="quelle=app"]').forEach(a => { a.href = a.getAttribute('href').replace('quelle=app', 'quelle=twa'); }); d.play = (d.play || '').replace('quelle=app', 'quelle=twa');
}
if (twa) d.play = (d.play || '').replace('quelle=app', 'quelle=twa');
document.querySelectorAll('a[data-weiter]').forEach(a => { a.href = mitTwa(d.play + '&los=1'); });

// ---------- Welche Akte? Der Fall aus dem eigenen Land steht groß oben ----------
// Erkennung ohne Standortabfrage: Zeitzone des Geräts, dann Region der Sprache, sonst die Sprache.
// USA und Kanada → Chicago (Fall 3); Großbritannien, Irland, Australien, Neuseeland → London (Fall 2);
// Frankreich, Belgien, Luxemburg, Monaco → Paris (Fall 4); Deutschland, Österreich, Schweiz → Fall 1. Es bleibt eine Auswahl, weil die Erkennung danebenliegen kann.
function heimat(){
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (/^Europe\/(Berlin|Busingen|Vienna|Zurich|Vaduz)$/.test(tz)) return ['fall1', 'DACH'];
  if (/^Europe\/(London|Dublin|Belfast|Jersey|Guernsey|Isle_of_Man)$/.test(tz) || /^(Australia\/|Pacific\/Auckland)/.test(tz)) return ['fall2', 'GB'];
  if (/^(America\/|US\/|Canada\/|Pacific\/Honolulu)/.test(tz)) return ['fall3', 'US'];
  if (/^Europe\/(Paris|Brussels|Luxembourg|Monaco)$/.test(tz)) return ['fall4', 'FR'];
  if (/^Europe\/(Rome|San_Marino|Vatican)$/.test(tz)) return ['fall5', 'IT'];   // Italien → Bologna (Fall 5)
  const ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  for (const x of ls){ const r = (String(x).split('-')[1] || '').toUpperCase();
    if (/^(DE|AT|CH|LI)$/.test(r)) return ['fall1', 'DACH']; if (/^(GB|IE|AU|NZ)$/.test(r)) return ['fall2', 'GB']; if (/^(US|CA)$/.test(r)) return ['fall3', 'US']; if (/^(FR|BE|LU|MC)$/.test(r)) return ['fall4', 'FR']; if (/^(IT|SM|VA)$/.test(r)) return ['fall5', 'IT']; }
  return [lang === 'en' ? 'fall2' : lang === 'fr' ? 'fall4' : lang === 'it' ? 'fall5' : 'fall1', 'Sprache ' + lang];
}
const zaehl = (a, n) => { try { if (window._paq) window._paq.push(['trackEvent', 'App-Eingang', a, n]); } catch (e) {} };
const liste = document.getElementById('akliste'), wahl = document.getElementById('akten');
if (liste && wahl){
  const [vor, land] = heimat();
  // Der Einstieg bleibt, wie er ist: Die Auswahl erscheint erst, wenn jemand an der Frage der Mutter
  // „Andere Akte wählen“ antippt. Dort stehen die anderen Fälle, der aus dem eigenen Land groß oben.
  const karten = [...liste.querySelectorAll('.akte')];
  const k = karten.find(x => x.dataset.fall === vor && vor !== 'fall1');
  if (k){ k.classList.add('gross'); liste.insertBefore(k, liste.firstChild); }
  karten.forEach(x => x.addEventListener('click', () => zaehl('Akte gewählt', x.dataset.fall + ' · ' + (x === k ? 'Vorschlag' : 'andere') + ' · ' + land)));
  const vw = document.getElementById('vWahl');
  if (vw) vw.addEventListener('click', ev => { ev.preventDefault(); wahl.hidden = false; zaehl('Andere Akte wählen', land); wahl.scrollIntoView({behavior: 'smooth', block: 'start'}); });
  const vs = document.getElementById('vStart'); if (vs) vs.addEventListener('click', () => zaehl('Akte gewählt', 'fall1 · angenommen · ' + land));
  zaehl('Vorschlag gezeigt', vor + ' · ' + land);
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
})();
