/* Sprache: Wahl merken und Hinweis anbieten, wenn der Browser eine andere unserer Sprachen spricht */
(() => {
'use strict';
const here = document.documentElement.lang;
document.querySelectorAll('[data-lang]').forEach(a => a.addEventListener('click', () => { try{ localStorage.setItem('tf_lang', a.dataset.lang) }catch(e){} }));
const el = document.getElementById('alt'); if (!el) return;
const ALT = JSON.parse(el.textContent);
let chosen = null, off = null;
try{ chosen = localStorage.getItem('tf_lang'); off = sessionStorage.getItem('tf_hint_off') }catch(e){}
if (off) return;
let want = null;
if (chosen && chosen !== here && ALT[chosen]) want = chosen;
else if (!chosen){
  for (const n of (navigator.languages || [navigator.language || ''])){
    const x = (n || '').slice(0,2).toLowerCase();
    if (x === here) break;
    if (ALT[x]){ want = x; break; }
  }
}
if (!want) return;
const a = ALT[want], bar = document.createElement('div');
bar.className = 'langbar'; bar.lang = want; bar.setAttribute('role', 'region');
bar.innerHTML = `<span></span><a></a><button type="button"></button>`;
bar.querySelector('span').textContent = a.hint;
const go = bar.querySelector('a'); go.textContent = a.go; go.href = a.url;
go.addEventListener('click', () => { try{ localStorage.setItem('tf_lang', want) }catch(e){} });
const x = bar.querySelector('button'); x.textContent = '×'; x.title = a.stay; x.setAttribute('aria-label', a.stay);
// Solange das Schild da ist, rückt die Aufgabe in der Gasse (lp/home.css) darunter
const platz = h => document.documentElement.style.setProperty('--sprachschild', h + 'px');
x.addEventListener('click', () => { bar.remove(); platz(0); try{ sessionStorage.setItem('tf_hint_off', '1') }catch(e){} });
document.body.appendChild(bar);
if (window.ResizeObserver) new ResizeObserver(() => platz(bar.isConnected ? bar.offsetHeight + 6 : 0)).observe(bar);
})();
