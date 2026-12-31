/* Zwei Städte, eine Akte: ein Rätsel in zwei Hälften. Welche Hälfte jemand bekommt, steht nur hinter dem # im Link. Nichts wird gespeichert oder an einen Server gesendet. */
(() => {
'use strict';
const A = document.querySelector('.zakte'); if (!A) return;
const D = JSON.parse(document.getElementById('fern-daten').textContent), l = document.documentElement.lang;
const q = s => A.querySelector(s), namen = [...A.querySelectorAll('.znamen button')], wahl = q('select'), brief = q('.zbrief'), meld = q('.zmeld');
const zaehl = a => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Zwei Hälften', a, l]); } catch (e) {} };
const ANKER = {w: '#wien', p: '#paris'};
let h = '';   // w: Wien, p: Paris, b: beide
const andere = () => h === 'w' ? 'p' : 'w';
const link = () => D.l[wahl.value].u + ANKER[andere()];
const schreib = () => { const x = D.l[wahl.value]; brief.lang = wahl.value; brief.textContent = x[andere()]; meld.textContent = ''; };
const nimm = (neu, fremd) => {
  h = neu; A.dataset.h = neu; if (fremd) document.getElementById('akte').classList.add('fremd');   // wer den Link bekommt, braucht die Anleitung zum Teilen nicht
  if (neu !== 'b') { q('.zsend').hidden = !!fremd; q('.zda').hidden = !fremd; schreib(); }
  A.querySelectorAll('.zh').forEach(x => x.classList.add('zneu'));
};
A.classList.add('an');
A.querySelectorAll('[data-nimm]').forEach(b => b.addEventListener('click', () => { nimm(b.dataset.nimm); zaehl('Hälfte genommen'); q('.zpaar').scrollIntoView({block: 'start'}); }));
q('[data-beide]').addEventListener('click', () => { nimm('b'); zaehl('beide gezeigt'); });
wahl.value = l; wahl.addEventListener('change', schreib);

const kopier = async () => {
  const text = brief.textContent + '\n' + link();
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return; }
  meld.textContent = D.kopiert; zaehl('verschickt');
};
q('[data-kopier]').addEventListener('click', kopier);
const teil = q('[data-teil]');
if (navigator.share) { teil.hidden = false; teil.addEventListener('click', () => navigator.share({text: brief.textContent, url: link()}).then(() => zaehl('verschickt')).catch(e => { if (e.name !== 'AbortError') kopier(); })); }

namen.forEach((b, i) => b.addEventListener('click', () => {
  const ant = q('.zant');
  if (i !== D.t) { b.disabled = true; ant.textContent = D.f[i]; return; }
  namen.forEach(x => { x.disabled = true; }); b.classList.add('hat');
  ant.textContent = D.verdacht; const auf = q('.zauf'); auf.hidden = false; auf.firstElementChild.focus({preventScroll: true}); zaehl('Verdacht');
}));
/* Erst der begründete Verdacht, dann der Blick in die Tasche */
q('.zauf button').addEventListener('click', () => {
  const ant = q('.zant'), allein = h === 'b', L = q('.zloes'); q('.zauf').hidden = true;
  L.querySelector('.zvor').hidden = allein; L.querySelector('.zsatz').textContent = allein ? D.ganz : D['ja_' + h];
  L.querySelector('details').hidden = allein; ant.hidden = true; L.hidden = false; q('.zdanach').hidden = false;
  A.classList.add('geloest'); A.dataset.h = 'b'; zaehl('gelöst'); L.tabIndex = -1; L.focus({preventScroll: true});
});
q('.zdanach a').addEventListener('click', () => zaehl('ganzer Fall'));

const start = () => { const z = Object.keys(ANKER).find(k => ANKER[k] === location.hash); if (!z || h) return; nimm(z, true); zaehl('Hälfte bekommen'); requestAnimationFrame(() => document.getElementById('akte').scrollIntoView()); };
addEventListener('hashchange', start); start();
})();
