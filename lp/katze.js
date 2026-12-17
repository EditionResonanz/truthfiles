/* Eine Katze huscht unten durch die Gasse. Erst nach 9 s, dann etwa alle 45 s.
   Jedes zweite Mal bleibt sie stehen, duckt sich und schaut her. */
(function(){
  const wrap = document.querySelector('.hsticky');
  if (!wrap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = document.createElement('div');
  el.className = 'katze'; el.setAttribute('aria-hidden', 'true');
  wrap.insertBefore(el, wrap.querySelector('.hshade'));
  const N = 7, RUN = [0, 1, 2, 3, 4, 5], DUCK = 6;
  let vis = true, runs = 0, raf = 0, t0 = 0, stop = false;
  new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(wrap);
  function frame(i){ el.style.backgroundPosition = (i * 100 / (N - 1)) + '% 0'; }
  function step(now){
    const t = (now - t0) / 1000, w = wrap.clientWidth, cw = el.offsetWidth;
    const dur = Math.max(2.6, w / 420), sx = -cw, ex = w + cw * .2;
    let p, f, pause = stop ? 1.6 : 0, mid = .55;
    const tm = dur * mid;
    if (t < tm) { p = t / dur; f = RUN[Math.floor(t * 12) % 6]; }
    else if (t < tm + pause) { p = mid; f = DUCK; }
    else { const r = t - pause; p = r / dur; f = RUN[Math.floor(r * 12) % 6]; }
    if (p >= 1) { el.style.opacity = 0; raf = 0; return; }
    frame(f);
    const hop = f === DUCK ? 0 : Math.abs(Math.sin(t * 6 * Math.PI)) * cw * .015;
    el.style.transform = `translate(${sx + (ex - sx) * p}px, ${-hop}px)`;
    el.style.opacity = 1;
    raf = requestAnimationFrame(step);
  }
  function go(){
    if (vis && !document.hidden && !raf) {
      runs++; stop = runs % 2 === 0; t0 = performance.now();
      raf = requestAnimationFrame(step);
    }
    setTimeout(go, 38000 + Math.random() * 16000);
  }
  setTimeout(go, 9000);
})();
