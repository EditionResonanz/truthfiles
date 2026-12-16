(() => {
'use strict';
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15});
document.querySelectorAll('.rv').forEach(el => io.observe(el));
const io2 = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), {threshold:.55});
document.querySelectorAll('.hstory .sl').forEach(el => io2.observe(el));
const bg = document.querySelector('.hbg');
if (bg && !bg.closest('.hsticky') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  addEventListener('scroll', () => { bg.style.transform = `translateY(${scrollY*.25}px) scale(1.08)`; }, {passive:true});
})();
