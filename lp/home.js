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

/* Fallkarten: Das Gemälde, auf das man schaut, wird hell (Maus darüber, am Handy die Karte in der Mitte) */
(function () {
  const k = [...document.querySelectorAll('.akten .case1, .akten .case2')]; if (!k.length) return;
  if (matchMedia('(hover:hover)').matches) {
    k.forEach(c => {
      c.addEventListener('pointerenter', () => c.classList.add('hell'));
      c.addEventListener('pointerleave', () => c.classList.remove('hell'));
      c.addEventListener('pointermove', ev => { const r = c.getBoundingClientRect(), b = c.querySelector('img').getBoundingClientRect();
        c.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); c.style.setProperty('--my', Math.min(b.height, ev.clientY - r.top) + 'px'); });
      c.addEventListener('focus', () => c.classList.add('hell')); c.addEventListener('blur', () => c.classList.remove('hell'));
    });
    /* Beim ersten Hinsehen geht das Licht einmal der Reihe nach über alle drei */
    const o = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; o.disconnect();
      k.forEach((c, i) => { setTimeout(() => c.classList.add('hell'), 250 + i * 420); setTimeout(() => { if (!c.matches(':hover')) c.classList.remove('hell'); }, 1500 + i * 420); }); }, {threshold: .45});
    o.observe(k[0]);
    return;
  }
  const o = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('hell', e.isIntersecting)), {rootMargin: '-52% 0px -47% 0px'});
  k.forEach(c => o.observe(c));
})();

/* Vier Schritte: Der rote Faden spannt sich mit dem Scrollen von Nadel zu Nadel */
(function () {
  const w = document.querySelector('.fadenw'); if (!w) return;
  const li = [...w.querySelectorAll('li')], svg = w.querySelector('svg'), P = [...svg.querySelectorAll('path')];
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let halt = [], lang = 1;
  function lege() {
    const W = w.getBoundingClientRect();
    const n = li.map(e => { const c = getComputedStyle(e, '::before'), r = e.getBoundingClientRect(), x = parseFloat(c.left) || e.offsetWidth / 2;
      const m = new DOMMatrix(getComputedStyle(e).transform), dx = x - e.offsetWidth / 2, dy = 1 - e.offsetHeight / 2;   // Mitte der Nadel, mitgedreht
      return [r.left + r.width / 2 - W.left + m.a * dx + m.c * dy, r.top + r.height / 2 - W.top + m.b * dx + m.d * dy]; });
    let d = `M${n[0][0].toFixed(1)} ${n[0][1].toFixed(1)}`; const teile = [];
    for (let i = 1; i < n.length; i++) {
      const [a, b] = n[i - 1], [x, y] = n[i], l = Math.hypot(x - a, y - b), s = Math.abs(x - a) > Math.abs(y - b) ? l * .1 : l * .03;   // leicht durchhängend
      d += ` Q${((a + x) / 2).toFixed(1)} ${((b + y) / 2 + s).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; teile.push(l);
    }
    P.forEach(p => p.setAttribute('d', d)); lang = P[0].getTotalLength() || 1;
    const sum = teile.reduce((a, b) => a + b, 0) || 1; let q = 0; halt = [0, ...teile.map(t => (q += t) / sum)];
    P.forEach(p => { p.style.strokeDasharray = lang; }); zieh();
  }
  function zieh() {
    const r = w.getBoundingClientRect(), hoch = r.height > innerHeight * .9;
    const a = innerHeight * (hoch ? .7 : .86), weg = hoch ? r.height * .86 : Math.min(r.height, innerHeight * .5);
    const p = ruhig ? 1 : Math.min(1, Math.max(0, (a - r.top) / weg));
    P.forEach(x => { x.style.strokeDashoffset = lang * (1 - p); });
    li.forEach((e, i) => e.classList.toggle('an', p > 0 && p >= halt[i] - .02));
  }
  lege(); addEventListener('scroll', zieh, {passive: true}); addEventListener('resize', lege, {passive: true}); addEventListener('load', lege);
  if (window.ResizeObserver) new ResizeObserver(lege).observe(w);
})();

/* Gruppe: Anzahl der Geräte wählen, die sechs Mappen werden ausgeteilt wie im Spiel (jede Rolle einmal, der Rest reihum) */
(function () {
  const A = document.querySelector('.austeilen'); if (!A) return;
  const T = A.querySelector('.atisch'), M = [...T.querySelectorAll('.mappe')], K = [...A.querySelectorAll('.azahl button')], G = [...A.querySelectorAll('.grp')];
  const knoepfe = [...document.querySelectorAll('.grpbtn [data-ab]')];
  const S = Array.from({length: 6}, () => { const e = document.createElement('span'); e.className = 'platz'; T.appendChild(e); return e; });
  let n = 4;
  function lege() {
    const w = T.clientWidth, schmal = w < 620, sp = schmal ? Math.min(3, n === 4 ? 2 : n) : n, z = Math.ceil(n / sp);
    const mb = Math.min(schmal ? 172 : 200, Math.floor(schmal ? w / sp * (sp === 3 ? .95 : .86) : w / Math.max(n, 3) * .86)), mh = mb * .7 + 22, ver = 25;
    const viel = Math.ceil(6 / n), zh = 30 + (viel - 1) * ver + mh + 26;
    T.style.setProperty('--mb', mb + 'px'); T.style.height = z * zh + 'px';
    M.forEach((m, i) => {
      const p = i % n, tief = Math.floor(i / n), r = Math.floor(p / sp), inR = Math.min(sp, n - r * sp), s = p % sp;
      const f = Math.min(w / inR, schmal ? mb * 1.35 : mb * 1.7), x0 = schmal ? (w - f * inR) / 2 : 0, x = x0 + f * s + (schmal ? (f - mb) / 2 : 0), y = r * zh + 30 + tief * ver;
      m.style.zIndex = 1 + tief; m.style.transitionDelay = i * 45 + 'ms';
      m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(((i * 37) % 7) - 3) * .3}deg)`;
      if (!tief) { S[p].textContent = n === 1 ? A.dataset.du : A.dataset.geraet.replace('{n}', p + 1); S[p].style.transform = `translate(${x.toFixed(1)}px,${(r * zh).toFixed(1)}px)`; S[p].style.opacity = 1; }
    });
    S.forEach((e, i) => { if (i >= n) e.style.opacity = 0; });
  }
  function waehle(x) {
    n = x; K.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === n)));
    G.forEach((g, i) => g.classList.toggle('an', i === Math.min(n, 3) - 1));
    knoepfe.forEach(b => b.classList.toggle('ghost', (b.dataset.ab === '1') !== (n === 1)));
    lege();
  }
  K.forEach(b => b.addEventListener('click', () => waehle(+b.dataset.n)));
  addEventListener('resize', lege, {passive: true});
  /* Vor dem ersten Blick liegen alle Mappen auf einem Stapel, dann wird ausgeteilt */
  waehle(1);
  const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(() => { if (n === 1) waehle(4); }, 350); } }, {threshold: .5});
  o.observe(T);
})();

/* Unterhalb der Szene schrumpft der Tonknopf auf sein Zeichen */
(function () {
  const h = document.querySelector('.hwrap'); if (!h || !window.IntersectionObserver) return;
  new IntersectionObserver(es => document.body.classList.toggle('unten', !es[0].isIntersecting && es[0].boundingClientRect.bottom < innerHeight), {rootMargin: '-50% 0px 0px 0px'}).observe(h);
})();

/* „Zum Fall“ öffnet die Akte gleich: Die Fallseite beginnt von selbst, ohne noch einmal „Akte öffnen“ zu fragen (lp/site.js) */
document.querySelectorAll('.akten a[data-fall]').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.target.closest('[data-kauf]')) return; try { sessionStorage.setItem('tf_auf', a.dataset.fall); } catch (x) {} }));

/* Englisch gilt für zwei Länder: „From the USA“ oder „From Britain“ steht nur auf dem Fall aus dem Land des Geräts (lp/waehrung.js liest die Zeitzone) */
(function () {
  const land = {USD: 'us', GBP: 'gb'}[window.tfGeld && window.tfGeld.waehrung];
  if (land) document.querySelectorAll('.heimp[data-land="' + land + '"]').forEach(s => { s.hidden = false; });
})();
