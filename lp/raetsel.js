/* Kurze Krimirätsel: Einen Satz des Protokolls antippen. Jeder falsche Verdacht bekommt eine eigene Antwort, der richtige löst den Fall. */
(() => {
'use strict';
const F = [...document.querySelectorAll('.raet')], ende = document.querySelector('.rende'), erste = new Map();
F.forEach((f, n) => {
  const S = [...f.querySelectorAll('.satz')], ant = f.querySelector('.rant'), loes = f.querySelector('.rloes'), auf = f.querySelector('[data-auf]');
  const fertig = () => { f.classList.add('geloest'); S.forEach(b => { b.disabled = true; if (b.dataset.l) b.classList.add('luege'); }); loes.hidden = false; loes.open = true; auf.hidden = true;
    if (erste.size === F.length){ const z = [...erste.values()].filter(Boolean).length; ende.querySelector('p').textContent = ende.dataset.satz.replace('{n}', z).replace('{m}', F.length); ende.hidden = false; } };
  S.forEach(b => b.addEventListener('click', () => {
    if (!erste.has(n)) erste.set(n, !!b.dataset.l);
    if (b.dataset.l){ ant.textContent = ant.dataset.ja; return fertig(); }
    b.classList.add('wahr'); b.disabled = true; ant.textContent = b.dataset.a;
  }));
  auf.addEventListener('click', () => { if (!erste.has(n)) erste.set(n, false); ant.textContent = ''; fertig(); });
});
document.documentElement.dataset.raetsel = 'da';
})();
