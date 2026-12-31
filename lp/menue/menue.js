/* Truth Files · Menü: öffnet und schließt das Blatt mit allen Inhalten und trägt den Spielstand dieses Geräts ein.
   Knopf und Blatt stehen fertig in der Seite (tools/menue.py). Das Menü öffnet sich nur auf Tippen. */
(() => {
'use strict';
const blatt = document.querySelector('.mblatt'), knoepfe = [...document.querySelectorAll('[data-tf-menue]')];
if (!blatt || !blatt.showModal){ knoepfe.forEach(k => { k.hidden = true; }); return; }
const oben = knoepfe.find(k => !k.classList.contains('lose')), lose = knoepfe.find(k => k.classList.contains('lose')), D = blatt.dataset;
const breit = matchMedia('(min-width:900px)'), gruppen = [...blatt.querySelectorAll('.mgr')], faelle = [...blatt.querySelectorAll('[data-mfall]')];
const SPEICHER = {fall1: 'kaltakte_fall1_v2', fall2: 'truthfiles_fall2_v1', fall3: 'truthfiles_fall3_v1', fall4: 'truthfiles_fall4_v1', fall5: 'truthfiles_fall5_v1', fall6: 'truthfiles_fall6_v1'};
const lies = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
// In der Play-Store-App gibt es weder den Verweis auf Google Play noch die Geschenkseite, denn Gutscheine gibt es nur im Browser
let store = /[?&]quelle=twa(&|$)/.test(location.search); try { store = store || sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
if (store){
  const g = blatt.querySelector('[data-mweb]');
  blatt.querySelectorAll('.gplay,[data-mweb]').forEach(a => { a.parentNode.hidden = true; });
  if (g) document.querySelectorAll('footer a,.tmehr a').forEach(a => { if (a.href === g.href) a.style.display = 'none'; });
}
faelle.forEach(a => { a.dataset.gratis = a.querySelector('em').textContent; a.dataset.seite = a.getAttribute('href'); });

// Dieselbe Seite in den anderen Sprachen (aus der Sprachwahl im Kopf), sonst deren Startseite
blatt.querySelectorAll('[data-msprache]').forEach(a => {
  const l = a.dataset.msprache, da = document.querySelector('.langs a[data-lang="' + l + '"]');
  a.href = da ? da.href : '/' + l + '/';
  if (l === D.lang) a.setAttribute('aria-current', 'true');
  a.addEventListener('click', () => { try { localStorage.setItem('tf_lang', l); } catch (e) {} });
});
blatt.querySelectorAll('.mfaelle a,.mgr a').forEach(a => { if (!a.hash && a.origin === location.origin && a.pathname === location.pathname) a.setAttribute('aria-current', 'page'); });

function stand(){
  const frei = (lies('tf_kauf') || {}).faelle || [], s = faelle.map(a => lies(SPEICHER[a.dataset.mfall]) || {}), offen = i => i >= 0 && s[i].started && !s[i].solved;
  faelle.forEach((a, i) => {
    const da = frei.includes(a.dataset.mfall);
    a.setAttribute('href', da ? a.dataset.spiel : a.dataset.seite);   // wer den Fall hat, kommt direkt ins Spiel
    a.querySelector('em').textContent = s[i].solved ? D.geloest : s[i].started ? D.begonnen : da ? D.frei : a.dataset.gratis;
  });
  let z = ''; try { z = localStorage.getItem('tf_zuletzt') || ''; } catch (e) {}
  let i = faelle.findIndex(a => a.dataset.mfall === z); if (!offen(i)) i = s.findIndex((x, n) => offen(n));
  const w = blatt.querySelector('.mweiter'); w.hidden = i < 0;
  if (i >= 0){ w.href = faelle[i].dataset.spiel + '&los=1'; w.querySelector('span').textContent = faelle[i].querySelector('b').textContent; }
}
let vorher = null, gezaehlt = false;
function auf(e){
  if (blatt.open) return;
  vorher = e.currentTarget; stand(); gruppen.forEach(d => { d.open = breit.matches; });
  blatt.showModal(); blatt.scrollTop = 0;
  if (!gezaehlt) try { gezaehlt = true; if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Menü', 'geöffnet', D.lang]); } catch (x) {}
}
knoepfe.forEach(k => k.addEventListener('click', auf));
blatt.querySelector('.mzu').addEventListener('click', () => blatt.close());
blatt.addEventListener('close', () => { if (vorher) vorher.focus({preventScroll: true}); });
// Am Rechner stehen alle Gruppen offen: Die Überschriften sind dort keine Schalter
gruppen.forEach(d => d.querySelector('summary').addEventListener('click', e => { if (breit.matches) e.preventDefault(); }));
const weite = () => { gruppen.forEach(d => { d.open = breit.matches; d.querySelector('summary').tabIndex = breit.matches ? -1 : 0; }); };
breit.addEventListener('change', weite); weite();
// Kaufblatt und Sprungziele liegen auf der Seite darunter: erst schließen, dann läuft der Klick weiter.
// Am Fenster, weil lp/kauf.js den Klick schon am Dokument abfängt. Ohne Kaufbaustein führen beide Knöpfe als Link weiter.
const laden = () => !!window.tfKauf || !!document.querySelector('script[src*="lp/kauf.js"],script[src*="lp/frei.js"]');
addEventListener('click', e => {
  if (!blatt.open || !blatt.contains(e.target)) return;
  const a = e.target.closest('a'); if (!a) return;
  if (a.matches('[data-tf-kaufen],[data-tf-einloesen]') ? laden() : a.getAttribute('href')[0] === '#'){ vorher = null; blatt.close(); }
}, true);
addEventListener('pageshow', e => { if (e.persisted && blatt.open) blatt.close(); });   // Zurück aus dem Spiel: Das Menü steht nicht mehr offen da
if (oben && lose && window.IntersectionObserver) new IntersectionObserver(e => lose.classList.toggle('da', !e[e.length - 1].isIntersecting)).observe(oben);
// Klebt unter dem losen Knopf gerade eine Leiste mit Bedienung (Rätselseiten), macht er ihr Platz
const klebt = x => {
  for (; x && x !== document.body; x = x.parentElement){ const s = getComputedStyle(x); if (s.position === 'sticky' && Math.abs(x.getBoundingClientRect().top - parseFloat(s.top)) < 2) return true; }
  return false;
};
let wartet = 0;
const platz = () => {
  wartet = 0; if (!lose.classList.contains('da')) return;
  const b = lose.offsetWidth, h = lose.offsetHeight, x = lose.offsetLeft, y = lose.offsetTop;
  lose.classList.toggle('weicht', [.1, .5, .9].some(i => [.15, .85].some(j => document.elementsFromPoint(x + b * i, y + h * j).some(e => { const k = e.closest('button,a,input,select,summary,[role=button]'); return k && k !== lose && klebt(k); }))));
};
if (lose) ['scroll', 'resize'].forEach(n => addEventListener(n, () => { if (!wartet) wartet = setTimeout(platz, 120); }, {passive: true}));
})();
