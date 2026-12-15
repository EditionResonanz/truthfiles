(() => {
'use strict';
const $ = s => document.querySelector(s);
const scene = $('#scene'), lit = $('#lit'), spotsEl = $('#spots');
const IMG_W = 1530, IMG_H = 2720;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Spuren im Bild (Anteile der Bildbreite/-höhe). Nichts davon verrät die Lösung. */
const CLUES = [
  {x:.68, y:.685, t:'Der Tote', s:'Carl Wendler. Er sitzt, als wäre er nur kurz eingenickt.', rot:-3},
  {x:.73, y:.815, t:'Am Boden', s:'Ein Revolver. Die Gendarmerie sagt: Selbstmord.', rot:2},
  {x:.82, y:.43,  t:'Am Schrank', s:'Der Hochzeitsanzug. Gebügelt, bereit für heute.', rot:-2},
  {x:.90, y:.575, t:'Auf der Kommode', s:'Ein Brautstrauß. Weiße Rosen, eine rote.', rot:3}
];
const found = new Set();
let done = false, beamOn = false;

/* gezeichnetes Bildrechteck innerhalb des img-Elements (contain oder cover) */
function imgRect(){
  const r = lit.getBoundingClientRect(), cs = getComputedStyle(lit);
  const fit = cs.objectFit, [px, py] = cs.objectPosition.split(' ').map(v => parseFloat(v)/100);
  const k = fit === 'cover' ? Math.max(r.width/IMG_W, r.height/IMG_H) : Math.min(r.width/IMG_W, r.height/IMG_H);
  const w = IMG_W*k, h = IMG_H*k;
  return {left: r.left + (r.width-w)*px, top: r.top + (r.height-h)*py, w, h, el: r};
}

/* Spuren-Elemente anlegen */
CLUES.forEach((c,i) => {
  const d = document.createElement('div');
  d.className = 'spot'; d.innerHTML = `<i></i><div class="note" style="--rot:${c.rot}deg"><b>${c.t}</b>${c.s}</div>`;
  spotsEl.appendChild(d); c.el = d; c.note = d.querySelector('.note');
});
function placeSpots(){
  const R = imgRect(), sr = spotsEl.getBoundingClientRect();
  CLUES.forEach(c => {
    const x = R.left + c.x*R.w - sr.left, y = R.top + c.y*R.h - sr.top;
    c.px = x; c.py = y;
    c.el.style.left = x+'px'; c.el.style.top = y+'px';
    // Zettel so legen, dass er im Bild bleibt
    const nw = c.note.offsetWidth || 220, nh = c.note.offsetHeight || 80;
    let nx = -nw/2, ny = 26;
    if (x + nx < 10) nx = 10 - x;
    if (x + nx + nw > sr.width - 10) nx = sr.width - 10 - nw - x;
    if (y + ny + nh > sr.height - 20) ny = -nh - 26;
    c.note.style.left = nx+'px'; c.note.style.top = ny+'px';
  });
}

/* Lichtkegel */
let tx = 0, ty = 0, cx = 0, cy = 0, radius = 0, targetR = 0, lastMove = 0, dwell = {};
function setBeam(x, y){ const r = lit.getBoundingClientRect(); tx = x - r.left; ty = y - r.top; lastMove = performance.now(); if (!beamOn){ beamOn = true; cx = tx; cy = ty; } }
function beamSize(){ const r = lit.getBoundingClientRect(); return Math.max(110, Math.min(r.width, r.height) * (innerWidth < 821 ? .2 : .17)); }

scene.addEventListener('pointermove', e => { if (!done) setBeam(e.clientX, e.clientY); }, {passive:true});
scene.addEventListener('pointerdown', e => { if (!done && !e.target.closest('button,a')) setBeam(e.clientX, e.clientY); }, {passive:true});
scene.addEventListener('touchmove', e => { if (!done && e.touches[0]) setBeam(e.touches[0].clientX, e.touches[0].clientY); }, {passive:true});

function tick(now){
  if (!done){
    // ohne Bewegung: Kegel wandert langsam zur nächsten offenen Spur (Hilfe nach 6 s)
    if (beamOn && now - lastMove > 6000){
      const next = CLUES.find((c,i) => !found.has(i));
      if (next){ const r = lit.getBoundingClientRect(), s = spotsEl.getBoundingClientRect();
        tx += ((next.px + s.left - r.left) - tx) * .012; ty += ((next.py + s.top - r.top) - ty) * .012; }
    }
    cx += (tx - cx) * .18; cy += (ty - cy) * .18;
    targetR = beamOn ? beamSize() : 0;
    radius += (targetR - radius) * .08;
    const fl = reduce ? 1 : (1 + Math.sin(now/90)*.012 + (Math.random() < .01 ? -.12 : 0));
    lit.style.setProperty('--x', cx+'px'); lit.style.setProperty('--y', cy+'px'); lit.style.setProperty('--r', (radius*fl)+'px');
    // Treffer prüfen
    if (beamOn){
      const r = lit.getBoundingClientRect(), s = spotsEl.getBoundingClientRect();
      CLUES.forEach((c,i) => {
        if (found.has(i)) return;
        const dx = (c.px + s.left - r.left) - cx, dy = (c.py + s.top - r.top) - cy;
        if (Math.hypot(dx,dy) < radius*.42){ dwell[i] = (dwell[i]||0) + 1; if (dwell[i] > 14) discover(i); }
        else dwell[i] = 0;
      });
    }
  }
  requestAnimationFrame(tick);
}

/* Ton: kurzes Papier-/Klick-Geräusch, nur nach einer Berührung */
let ac = null;
function blip(f=520){ try{ ac = ac || new (window.AudioContext||window.webkitAudioContext)(); if (ac.state==='suspended') ac.resume();
  const o = ac.createOscillator(), g = ac.createGain(); o.type='triangle'; o.frequency.value=f; g.gain.value=.0001;
  o.connect(g); g.connect(ac.destination); const t=ac.currentTime; g.gain.exponentialRampToValueAtTime(.08,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+.35);
  o.frequency.exponentialRampToValueAtTime(f*.6,t+.3); o.start(t); o.stop(t+.4);}catch(e){} }

function discover(i){
  found.add(i); CLUES[i].el.classList.add('found'); blip(440 + found.size*80);
  $('#cnt').textContent = found.size;
  if (navigator.vibrate) try{ navigator.vibrate(18) }catch(e){}
  if (found.size === 2) $('#taskTxt').textContent = 'Weiter. Hier stimmt etwas nicht.';
  if (found.size === CLUES.length) setTimeout(reveal, 1600);
}

function reveal(){
  if (done) return; done = true;
  scene.classList.add('done');
  setTimeout(() => $('#verdict').classList.remove('hide'), 900);
}
$('#lightOn').addEventListener('click', reveal);

/* Schreibmaschine */
async function typeLines(){
  const lines = [...document.querySelectorAll('.tw')];
  for (const p of lines){
    const t = p.dataset.t; p.classList.add('cur');
    if (reduce){ p.textContent = t; }
    else for (let k=1; k<=t.length; k++){ p.textContent = t.slice(0,k); await sleep(t[k-1]==='.'||t[k-1]===','?180:38); }
    p.classList.remove('cur'); await sleep(420);
  }
  $('#big').classList.remove('hide'); await sleep(1400);
  $('#task').classList.remove('hide');
  // Erst jetzt geht die Lampe an: in der Mitte des Bildes, damit man sieht, was gemeint ist
  if (!beamOn){ const R = imgRect(); setBeam(R.left + R.w*.55, R.top + R.h*.62); lastMove = performance.now() - 3500; }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

function init(){ placeSpots(); requestAnimationFrame(tick); typeLines(); }
if (lit.complete) init(); else lit.addEventListener('load', init);
addEventListener('resize', placeSpots);

/* ---------- Einblenden beim Scrollen ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.18});
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* Parallaxe der Hintergründe */
const bgs = [...document.querySelectorAll('.bg')];
function par(){ bgs.forEach(b => { const r = b.parentElement.getBoundingClientRect(); const p = (r.top + r.height/2 - innerHeight/2) / innerHeight; b.style.transform = `translateY(${p*-8}%)`; }); }
if (!reduce){ addEventListener('scroll', () => requestAnimationFrame(par), {passive:true}); par(); }

/* ---------- Ermittlungstafel ---------- */
const PEOPLE = [
  ['lotte','Lotte Krämer','die Braut, 22','Sie wollte am 14. Mai heiraten. Heute.'],
  ['emil','Emil Wendler','Bruder des Toten, 29','Übernächtigt. Riecht nach kaltem Rauch. Und er schuldet seinem Bruder viel Geld.'],
  ['kraemer','Theodor Krämer','Bürgermeister, 55','Der erste Mann der Stadt. Er bleibt stehen und bietet keinen Stuhl an.'],
  ['paul','Paul Hartig','Handlungsgehilfe, 25','Dreht seine Mütze in den Händen. Billiges Rasierwasser, kalter Schweiß.'],
  ['minna','Minna Lehmann','Dienstmädchen, 19','Wurde des Diebstahls beschuldigt. Schaut immer wieder zur Tür.'],
  ['wenzel','Ottilie Wenzel','Zimmerwirtin, 61','Sie hat den Toten gefunden. „So ein feiner Herr. So pünktlich mit der Miete.“']
];
const cork = $('#cork'), svg = $('#strings');
const rots = [-4,3,-2,2.5,-3,4];
PEOPLE.forEach(([id,n,r,b],i) => {
  const c = document.createElement('button'); c.className = 'card'; c.style.setProperty('--rot', rots[i]+'deg');
  c.setAttribute('aria-label', `${n}, ${r}. Notiz umdrehen`);
  c.innerHTML = `<span class="pin"></span><div class="flip"><div class="face"><img src="lp/${id}.webp" alt="" loading="lazy"><span>${n}</span><small>${r}</small></div><div class="back"><b>Notiz</b>${b}</div></div>`;
  c.addEventListener('click', () => { c.classList.toggle('on'); blip(300); });
  cork.appendChild(c);
});
function strings(){
  const R = cork.getBoundingClientRect(), pins = [...cork.querySelectorAll('.pin')].map(p => { const q = p.getBoundingClientRect(); return [q.left - R.left + 8, q.top - R.top + 8]; });
  const order = [[0,1],[1,2],[0,4],[2,3],[3,5],[4,3],[0,3]];
  svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
  svg.innerHTML = order.filter(([a,b]) => pins[a] && pins[b]).map(([a,b],k) => {
    const [x1,y1] = pins[a], [x2,y2] = pins[b], mx = (x1+x2)/2, my = (y1+y2)/2 + 26 + k*3;
    const len = Math.hypot(x2-x1, y2-y1) * 1.15 + 40;
    return `<path d="M${x1},${y1} Q${mx},${my} ${x2},${y2}" style="--len:${len};transition-delay:${k*.25}s"/>`;
  }).join('');
}
const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ strings(); requestAnimationFrame(() => cork.classList.add('in')); io2.disconnect(); } }), {threshold:.25});
io2.observe(cork);
addEventListener('resize', () => { if (cork.classList.contains('in')) strings(); });

/* ---------- Stimme ---------- */
const play = $('#play'), aud = $('#aud'), wave = $('#wave');
for (let i=0;i<42;i++) wave.appendChild(document.createElement('i'));
const bars = [...wave.children];
let waveT = null;
play.addEventListener('click', () => {
  if (aud.paused){ aud.play(); } else { aud.pause(); }
});
aud.addEventListener('play', () => { play.classList.add('on'); play.setAttribute('aria-label','Pause');
  waveT = setInterval(() => bars.forEach((b,i) => b.style.height = (6 + Math.abs(Math.sin(Date.now()/160 + i*.7)) * 30 * Math.random()) + 'px'), 110); });
const stopWave = () => { play.classList.remove('on'); play.setAttribute('aria-label','Prolog anhören'); clearInterval(waveT); bars.forEach(b => b.style.height = '6px'); };
aud.addEventListener('pause', stopWave); aud.addEventListener('ended', stopWave);
})();
