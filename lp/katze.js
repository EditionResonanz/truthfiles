/* Eine schwarze Katze schleicht unten ins Bild, setzt sich, blinzelt
   und geht wieder zurück. Erst nach 9 s, dann etwa jede Minute. */
(function(){
  const wrap = document.querySelector('.hsticky');
  if (!wrap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('div');
  el.className = 'katze'; el.setAttribute('aria-hidden', 'true');
  const sh = wrap.querySelector('.hshade'); wrap.insertBefore(el, sh ? sh.nextSibling : null);
  const N = 10, SIT = 8, BLINK = 9, FPS = 9;
  let vis = true, raf = 0, t0 = 0;
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(wrap);
  const frame = i => { el.style.backgroundPosition = (i * 100 / (N - 1)) + '% 0'; };
  function step(now){
    const t = (now - t0) / 1000, w = wrap.clientWidth, cw = el.offsetWidth;
    const v = cw * .62 / (8 / FPS);                 // Schritte passen zur Laufbewegung
    const x0 = -cw, x1 = w * (w < 700 ? .31 : .36), tw = (x1 - x0) / v, ts = 4.2;
    let x, f, flip = 1, op = 1;
    if (t < tw) { x = x0 + v * t; f = Math.floor(t * FPS) % 8; }
    else if (t < tw + ts) {
      const s = t - tw; x = x1; f = SIT;
      if ((s > 1.3 && s < 1.45) || (s > 2.9 && s < 3.02) || (s > 3.12 && s < 3.24)) f = BLINK;
    } else {
      const r = t - tw - ts; x = x1 - v * r; f = Math.floor(r * FPS) % 8; flip = -1;
      if (x < x0) { el.style.opacity = 0; raf = 0; return; }
    }
    frame(f);
    el.style.transform = `translateX(${x}px) scaleX(${flip})`;
    el.style.opacity = op;
    raf = requestAnimationFrame(step);
  }
  function go(){
    if (vis && !document.hidden && !raf) { t0 = performance.now(); raf = requestAnimationFrame(step); }
    setTimeout(go, 52000 + Math.random() * 20000);
  }
  setTimeout(go, 9000);
})();
