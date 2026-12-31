/* Verhör gleich auf der Seite: vorhandene Aufnahmen aus Akt I, dazu das lebende Porträt aus dem Spiel (lp/lebend/). Ohne WebGL bleibt das Gemälde stehen. */
(() => {
'use strict';
const V = document.querySelector('.vsofort'); if (!V) return;
const l = V.dataset.l, R = V.dataset.r, fragen = [...V.querySelectorAll('.vf')], antwort = V.querySelector('.vantwort'), an = V.querySelector('.vnoch'), bild = V.querySelector('.vbild img'), U = V.querySelector('.vurteil'), liste = U.querySelector('ul'), dann = U.querySelector('.vdann');
const ton = new Audio(); ton.preload = 'none'; let nr = -1, W = [], halt = [];
const gefragt = new Set();
function text(t){ antwort.replaceChildren(); W = []; halt = []; let s = 0; const w = t.split(/ /); w.forEach((x, i) => { const el = document.createElement('i'); el.textContent = x; antwort.append(el, i < w.length - 1 ? ' ' : ''); W.push(el); s += x.length + 1 + (/[.!?,:]$/.test(x) ? 7 : 0); halt.push(s); }); halt = halt.map(h => h / s); }
const alles = () => W.forEach(e => e.classList.add('da'));
function lies(){ if (ton.paused) return; const p = ton.currentTime / (ton.duration || 9) + .02; W.forEach((e, i) => e.classList.toggle('da', (i ? halt[i - 1] : 0) <= p)); requestAnimationFrame(lies); }
ton.addEventListener('play', () => { V.classList.add('spricht'); lies(); });
['pause', 'ended', 'error'].forEach(x => ton.addEventListener(x, () => { V.classList.remove('spricht'); alles(); }));
function spiele(){ ton.currentTime = 0; ton.play().catch(alles); }
fragen.forEach((f, n) => { const b = f.querySelector('button'), a = f.querySelector('p').textContent;
  b.addEventListener('click', () => { nr = n; fragen.forEach(x => x.classList.toggle('jetzt', x === f)); f.classList.add('war'); text(a); ton.src = `${R}lp/audio/sofort/${l}_${n}.mp3`; spiele(); an.hidden = false; gefragt.add(n);
    /* Handy: Gesicht und Antwort wieder ins Bild holen */
    if (V.querySelector('.vfigur').getBoundingClientRect().top < -40 && innerWidth <= 820) V.querySelector('.vfigur').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    if (gefragt.size >= 3){ U.hidden = false; merkliste(); } }); });
an.addEventListener('click', spiele);
function merkliste(){ for (const n of gefragt){ if (liste.querySelector(`[data-n="${n}"]`)) continue; const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; const fr = document.createElement('small'); fr.textContent = fragen[n].querySelector('button').textContent; b.append(fr, V.dataset.anf.replace('*', fragen[n].querySelector('p').textContent.split(/(?<=[.!?…]) /)[0]));
    b.addEventListener('click', () => { liste.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); dann.hidden = false; }); li.append(b); liste.append(li); } }
const jetzt = () => nr < 0 || !ton.src ? null : { k: `p.dobbs.q.${nr}-0`, t: ton.currentTime, l: !ton.paused && ton.readyState > 2, r: 1 };
const leb = () => { try { window.tfLebend.an({ ort: 'seite', img: bild, bild: 'dobbs', lang: l, jetzt }); } catch (e) {} };
if (window.tfLebend) leb(); else addEventListener('tflebend', leb, { once: true });
document.documentElement.dataset.sofort = 'da';
})();
