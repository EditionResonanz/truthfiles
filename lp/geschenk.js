/* Geschenkseite: Wer einen Namen tippt, sieht ihn sofort auf dem Gutschein oben und auf allen vier Vorlagen.
   Die Zeichenwerkzeuge (lp/gutschein/) werden erst geladen, wenn das Namensfeld angefasst wird. Der Name verlässt das Gerät nicht. */
(() => {
'use strict';
const l = document.documentElement.lang, feld = document.getElementById('gname'), vorn = document.getElementById('gvorn'), hier = document.currentScript.src.replace(/[^/]*$/, '') + 'gutschein/';
// Store-App: kein Kauf und keine Preise außerhalb von Google Play (gleiche Merkmale wie storeApp() in lp/kauf.js)
let app = /[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '');
try { app = app || sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
if (app){ document.querySelectorAll('.nurweb').forEach(x => { x.hidden = true; }); document.querySelectorAll('.nurapp').forEach(x => { x.hidden = false; }); 
  // Alles, was vom Kaufen und Gestalten erzählt, fehlt in der App: Es bleiben ein Satz, die Fälle und die anderen Themen
  document.querySelectorAll('main>section:not(.nurapp):not(.gfall):not(.tschluss),.tschluss h2,.tschluss .tknopf').forEach(x => { x.hidden = true; }); document.body.classList.add('inapp'); }

// Betrag in der eigenen Währung (lp/waehrung.js schreibt ihn in Klammern dahinter) klein unter den Europreis setzen
const klein = () => document.querySelectorAll('.gpreis').forEach(p => { const m = /^([^(]+)\s\((.+)\)$/.exec(p.textContent); if (!m) return; const s = document.createElement('small'); s.textContent = m[2]; p.replaceChildren(m[1], ' ', s); });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', klein); else klein();

const lade = s => new Promise((ja, nein) => { const x = document.createElement('script'); x.src = hier + s + '.js?v=1'; x.onload = ja; x.onerror = nein; document.head.append(x); });
let da = null; const werkzeug = () => da = da || lade('texte').then(() => lade('qr')).then(() => lade('gutschein')).catch(e => { da = null; throw e; });
const MOTIV = { de: 'gasse', en: 'london', fr: 'zug', it: 'gasse', es: 'london' }, tag = new Date().toISOString().slice(5, 10), anlass = tag >= '11-01' && tag <= '12-26' ? 'weihnachten' : 'geburtstag';
const flaeche = k => { let c = k.querySelector('canvas'); if (!c){ c = document.createElement('canvas'); c.setAttribute('role', 'img'); c._neu = true; } return c; };
async function male(k, v, breite, name){
  const c = flaeche(k), G = window.TFGutschein, e = { v, l, name, anlass, motiv: v === 'zeitung' ? 'london' : MOTIV[l] || 'london', n: 3, schau: true };
  if (!await G.zeichne(c, e, breite)) return; const d = G.daten(e); c.setAttribute('aria-label', `${d.t.gutschein}: ${v === 'zeitung' ? d.schlagzeile : d.fuer}`); if (c._neu){ c._neu = false; k.replaceChildren(c); }
}
let uhr = 0, uhr2 = 0;
const B = Math.round(430 * Math.min(2, devicePixelRatio || 1));
function neu(){
  clearTimeout(uhr); clearTimeout(uhr2);
  uhr = setTimeout(async () => { try { await werkzeug(); const n = feld.value.trim(); await male(vorn, 'zeitung', Math.max(700, B), n);
    uhr2 = setTimeout(() => document.querySelectorAll('.gvorl a').forEach(a => male(a.querySelector('.gbild'), a.dataset.v, 700, n).catch(() => {})), 350); } catch (e) {} }, 60);   // ohne Netz bleiben die fertigen Bilder stehen
}
if (feld){
  feld.addEventListener('focus', () => werkzeug().catch(() => {}), { once: true }); feld.addEventListener('input', neu);
  // Der Name wandert mit zum Gestalten, nur hinter #
  document.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('a[href*="geschenk/gutschein/#"]'); if (!a || !feld.value.trim()) return; a.href = a.href.replace(/&name=[^&]*/, '') + '&name=' + encodeURIComponent(feld.value.trim()); }, true);
  if (feld.value) neu();
}
// Den Namen für den Generator auch dann merken, wenn erst gekauft wird (gleicher Entwurf wie dort)
document.querySelectorAll('.gpakete .btn').forEach(a => a.addEventListener('click', () => { const n = feld && feld.value.trim(); if (!n) return; try { const g = JSON.parse(localStorage.getItem('tf_gutschein') || '{}'); g.name = n; localStorage.setItem('tf_gutschein', JSON.stringify(g)); } catch (e) {} }));
})();
