(() => {
'use strict';
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:0, rootMargin:'0px 0px 8% 0px'});
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* Große Hintergrundbilder weiter unten erst laden, wenn man in ihre Nähe kommt: das erste Bild hat Vorrang */
const nah = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.style.backgroundImage = `url(${e.target.dataset.bg})`; nah.unobserve(e.target); } }), {rootMargin:'1400px 0px'});
document.querySelectorAll('[data-bg]').forEach(el => nah.observe(el));

const bg = document.querySelector('.hbg');
if (bg && !bg.closest('.hsticky') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  addEventListener('scroll', () => { bg.style.transform = `translateY(${scrollY*.25}px) scale(1.08)`; }, {passive:true});
})();

/* Lampe über dem Friedhof: Maus oder Finger hellt das Bild auf; am Handy wandert das Licht mit dem Scrollen */
(function () {
  const sec = document.querySelector('.town.lit'); if (!sec) return;
  const set = (x, y) => { sec.style.setProperty('--mx', x + 'px'); sec.style.setProperty('--my', y + 'px'); };
  sec.addEventListener('pointermove', ev => { const r = sec.getBoundingClientRect(); sec.classList.add('on'); set(ev.clientX - r.left, ev.clientY - r.top + r.height * .12); });
  sec.addEventListener('pointerleave', () => { if (matchMedia('(hover:hover)').matches) sec.classList.remove('on'); });
  if (!matchMedia('(hover:hover)').matches) {
    const tick = () => { const r = sec.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) {
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      sec.classList.add('on'); set(r.width * (.15 + .7 * p), r.height * (.55 + .25 * Math.sin(p * 6.3)) + r.height * .12); } };
    addEventListener('scroll', tick, {passive: true}); tick();
  }
})();

/* Zahlen zählen hoch, sobald sie sichtbar werden */
(function () {
  const els = document.querySelectorAll('.stats b[data-n]'); if (!els.length) return;
  const run = el => { const n = +el.dataset.n, t0 = performance.now(), d = 1400;
    const f = now => { const k = Math.min(1, (now - t0) / d); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
    el.textContent = '0'; requestAnimationFrame(f); };
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); o.unobserve(e.target); } }), {threshold: .6});
  els.forEach(el => o.observe(el));
})();

/* Merkmale und Spielweisen: Licht folgt der Maus, Karte neigt sich leicht */
(function () {
  if (!matchMedia('(hover:hover)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.querySelectorAll('.feat').forEach(c => {
    c.addEventListener('pointermove', ev => { const r = c.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      c.style.setProperty('--fx', x + 'px'); c.style.setProperty('--fy', y + 'px');
      c.style.transform = `perspective(700px) rotateX(${(.5 - y / r.height) * 6}deg) rotateY(${(x / r.width - .5) * 8}deg)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
})();
