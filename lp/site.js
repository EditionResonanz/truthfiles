(() => {
'use strict';
const $ = s => document.querySelector(s);
const scene = $('#scene'), lit = $('#lit'), spotsEl = $('#spots');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const I = JSON.parse($('#i18n').textContent);
const touch = matchMedia('(hover: none)').matches;
if (touch) $('#taskTxt').textContent = I.task_touch;
/* Sprachwahl merken */

/* Spuren im Bild (Anteile der Bildbreite/-höhe). Nichts davon verrät die Lösung.
   Fall 1 steht hier; weitere Fälle bringen pos (Querbild), pos_hoch (Ausschnitt fürs Handy) und start (erster Lichtfleck) in #i18n mit. */
/* nur (in #i18n): Das Bild zeigt denselben Raum wie der Tatort im Spiel. Dann wird hier gar nicht gesucht, egal auf welchem Weg man kommt
   (Bernd, 23. und 24.12.: sonst sucht man „das gleiche nochmal“): Nach der Schreibmaschine geht es ohne Lampe weiter. Fehlt nur, gelten alle vier. */
const eine = a => I.nur == null ? a : [a[I.nur]];
const POS = eine(I.pos || [[.68, .685, -3], [.73, .815, 2], [.82, .43, -2], [.90, .575, 3]]), TEXTE = eine(I.clues);
const START = I.start || [.42, .56];
const CLUES = POS.map((p,i) => ({x: p[0], y: p[1], rot: p[2], t: TEXTE[i].t, s: TEXTE[i].s}));
if (CLUES.length === 1) scene.classList.add('eine');
/* Handy und Hochformat zeigen bei Querbildern einen eigenen Ausschnitt (<picture>): dann gelten dessen Anteile */
function lage(){
  if (!I.pos_hoch) return;
  const p = eine(lit.naturalHeight > lit.naturalWidth ? I.pos_hoch : I.pos);
  CLUES.forEach((c,i) => { c.x = p[i][0]; c.y = p[i][1]; });
}
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const found = new Set();
let done = false, beamOn = false;

/* gezeichnetes Bildrechteck innerhalb des img-Elements (contain oder cover) */
function imgRect(){
  const r = lit.getBoundingClientRect(), cs = getComputedStyle(lit);
  const fit = cs.objectFit, [px, py] = cs.objectPosition.split(' ').map(v => parseFloat(v)/100);
  const IMG_W = I.pos ? lit.naturalWidth || 16 : 1530, IMG_H = I.pos ? lit.naturalHeight || 9 : 2720;
  const k = fit === 'cover' ? Math.max(r.width/IMG_W, r.height/IMG_H) : Math.min(r.width/IMG_W, r.height/IMG_H);
  const w = IMG_W*k, h = IMG_H*k;
  return {left: r.left + (r.width-w)*px, top: r.top + (r.height-h)*py, w, h, el: r};
}

/* Spuren-Elemente anlegen */
CLUES.forEach((c,i) => {
  const d = document.createElement('div');
  d.className = 'spot'; d.innerHTML = `<i></i><div class="note" style="--rot:${c.rot}deg"><b>${esc(c.t)}</b>${esc(c.s)}</div>`;
  spotsEl.appendChild(d); c.el = d; c.note = d.querySelector('.note');
});
let zTop = 10;
function placeSpots(){
  const R = imgRect(), sr = spotsEl.getBoundingClientRect(), W = sr.width, H = sr.height, M = 10;
  CLUES.forEach(c => {
    c.px = R.left + c.x*R.w - sr.left; c.py = R.top + c.y*R.h - sr.top;
    // Handy: keine Spur am Bildschirmrand (Wischgeste) oder unter der Ablage
    if (W < 821){ c.px = Math.min(Math.max(c.px, 56), W - 56); c.py = Math.min(Math.max(c.py, 210), H - 160); }
    c.el.style.left = c.px+'px'; c.el.style.top = c.py+'px';
  });
  // Zettel ohne Überlappung legen: gefundene in Fundreihenfolge, jeder sucht die Lage mit der geringsten Überdeckung
  const placed = [], order = [...found, ...CLUES.map((_,i) => i).filter(i => !found.has(i))];
  const over = (a,b) => Math.max(0, Math.min(a.x+a.w,b.x+b.w) - Math.max(a.x,b.x)) * Math.max(0, Math.min(a.y+a.h,b.y+b.h) - Math.max(a.y,b.y));
  order.forEach(i => {
    const c = CLUES[i], nw = c.note.offsetWidth || 220, nh = c.note.offsetHeight || 80, x = c.px, y = c.py;
    const cand = [[-nw/2, 28], [-nw/2, -nh-28], [-nw-26, -nh/2], [26, -nh/2], [-nw+20, 28], [-20, 28], [-nw+20, -nh-28], [-20, -nh-28]];
    let best = null;
    const cr = $('#cold').getBoundingClientRect(), cold = {x:cr.left-sr.left-16, y:cr.top-sr.top-16, w:cr.width+32, h:cr.height+32};
    cand.forEach(([dx,dy], k) => {
      let ax = Math.min(Math.max(x+dx, M), W-M-nw), ay = Math.min(Math.max(y+dy, M+60), H-M-nh);
      const r = {x:ax, y:ay, w:nw, h:nh};
      let cost = k*40 + Math.abs(ax-(x+dx)) + Math.abs(ay-(y+dy));
      placed.forEach(p => cost += over(r,p)*4);
      cost += over(r, cold)*6;
      CLUES.forEach(o => { if (o.x > -1) cost += over(r, {x:o.px-20, y:o.py-20, w:40, h:40})*2; });
      if (!best || cost < best.cost) best = {cost, r};
    });
    if (found.has(i)) placed.push({x:best.r.x-14, y:best.r.y-14, w:best.r.w+28, h:best.r.h+28});
    c.note.style.left = (best.r.x - x)+'px'; c.note.style.top = (best.r.y - y)+'px';
  });
}

/* Lichtkegel */
let tx = 0, ty = 0, cx = 0, cy = 0, radius = 0, targetR = 0, lastMove = 0, dwell = {}, ruhe = null; // ruhe: Zeiger seit dem Klick auf „Akte öffnen“ unbewegt, zählt nicht als Fund
function setBeam(x, y){ if (!mitSuche()) return; const r = lit.getBoundingClientRect(); tx = x - r.left; ty = y - r.top; lastMove = performance.now(); if (!beamOn){ beamOn = true; cx = tx; cy = ty; } }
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
        const gx = (next.px + s.left - r.left) - tx, gy = (next.py + s.top - r.top) - ty, d = Math.hypot(gx, gy), stop = radius * .9;
        // nur hinzeigen: der Kegel bleibt kurz vor der Spur stehen, finden muss man sie selbst
        if (d > stop){ const k = .012 * (d - stop) / d; tx += gx * k; ty += gy * k; } }
    }
    cx += (tx - cx) * .18; cy += (ty - cy) * .18;
    targetR = beamOn ? beamSize() : 0;
    radius += (targetR - radius) * .08;
    const fl = reduce ? 1 : (1 + Math.sin(now/90)*.012 + (Math.random() < .01 ? -.12 : 0));
    lit.style.setProperty('--x', cx+'px'); lit.style.setProperty('--y', cy+'px'); lit.style.setProperty('--r', (radius*fl)+'px');
    // Treffer prüfen
    if (ruhe && Math.hypot(tx-ruhe.x, ty-ruhe.y) > 24) ruhe = null;
    if (beamOn && !ruhe){
      const r = lit.getBoundingClientRect(), s = spotsEl.getBoundingClientRect();
      CLUES.forEach((c,i) => {
        if (found.has(i)) return;
        const dx = (c.px + s.left - r.left) - cx, dy = (c.py + s.top - r.top) - cy;
        const d = Math.hypot(dx,dy), near = touch ? .62 : .42, need = touch ? 6 : 14;
        if (d < radius*near && now - lastMove < 6000){ dwell[i] = (dwell[i]||0) + 1; if (dwell[i] > need || (touch && d < radius*.3)) discover(i); }
        else dwell[i] = 0;
      });
    }
  }
  requestAnimationFrame(tick);
}

/* Ton: Browser erlauben Ton erst nach einem Klick oder Tipp */
let ac = null, soundOn = true;
try{ soundOn = localStorage.getItem('tf_snd') !== '0' }catch(e){}
function audio(){ if (!soundOn) return null; try{ ac = ac || new (window.AudioContext||window.webkitAudioContext)(); if (ac.state==='suspended') ac.resume(); return ac }catch(e){ return null } }
const frei = () => { const c = audio(); return c && c.state === 'running' ? c : null; };   // ohne Freigabe nichts vormerken, sonst käme später alles auf einmal
let noiseBuf = null;
function noise(c){ if (noiseBuf) return noiseBuf; const n = c.sampleRate*.25|0; noiseBuf = c.createBuffer(1, n, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i=0;i<n;i++) d[i] = Math.random()*2-1; return noiseBuf; }
/* Schreibmaschinen-Anschlag: Metallklick + dumpfer Typenhebel, jedes Mal etwas anders */
function key(ch){ const c = frei(); if (!c) return; const t = c.currentTime + .002, soft = ch === ' ';
  const v = (soft ? .45 : 1) * (.8 + Math.random()*.4);
  const src = c.createBufferSource(); src.buffer = noise(c); src.playbackRate.value = .9 + Math.random()*.3;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400 + Math.random()*1800; bp.Q.value = 1.4;
  const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.42*v, t+.002); g.gain.exponentialRampToValueAtTime(.0001, t+.045);
  src.connect(bp); bp.connect(g); g.connect(c.destination); src.start(t, Math.random()*.15); src.stop(t+.06);
  const o = c.createOscillator(), g2 = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(190 + Math.random()*40, t); o.frequency.exponentialRampToValueAtTime(70, t+.05);
  g2.gain.setValueAtTime(.0001, t); g2.gain.exponentialRampToValueAtTime(.32*v, t+.003); g2.gain.exponentialRampToValueAtTime(.0001, t+.07);
  o.connect(g2); g2.connect(c.destination); o.start(t); o.stop(t+.08); }
/* Zeilenende: Glöckchen und Wagenrücklauf */
function bell(){ const c = frei(); if (!c) return; const t = c.currentTime;
  [2093, 4186*1.01].forEach((f,i) => { const o = c.createOscillator(), g = c.createGain(); o.type='sine'; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(i? .03 : .09, t+.004); g.gain.exponentialRampToValueAtTime(.0001, t+1.1);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+1.2); });
  const src = c.createBufferSource(); src.buffer = noise(c); const lp = c.createBiquadFilter(); lp.type='bandpass'; lp.Q.value=.7;
  lp.frequency.setValueAtTime(900, t+.18); lp.frequency.exponentialRampToValueAtTime(2600, t+.5);
  const g = c.createGain(); g.gain.setValueAtTime(.0001, t+.18); g.gain.exponentialRampToValueAtTime(.12, t+.24); g.gain.exponentialRampToValueAtTime(.0001, t+.55);
  src.connect(lp); lp.connect(g); g.connect(c.destination); src.start(t+.18); src.stop(t+.56); }
/* Fundstück: Papierkarte wird ins Licht gezogen, dazu ein tiefer, gedämpfter Schlag wie ein Herzschlag */
function paper(deep){ const c = audio(); if (!c) return; const t = c.currentTime + .005;
  const src = c.createBufferSource(); src.buffer = noise(c); src.playbackRate.value = .55;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(1400, t); f.frequency.exponentialRampToValueAtTime(3800, t+.16);
  const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t+.03); g.gain.linearRampToValueAtTime(.05, t+.11); g.gain.exponentialRampToValueAtTime(.0001, t+.22);
  src.connect(f); f.connect(g); g.connect(c.destination); src.start(t, Math.random()*.1); src.stop(t+.24);
  if (!deep) return;
  [0, .19].forEach((d,i) => { const o = c.createOscillator(), g2 = c.createGain(), tt = t + .05 + d; o.type = 'sine';
    o.frequency.setValueAtTime(i ? 52 : 58, tt); o.frequency.exponentialRampToValueAtTime(38, tt+.25);
    g2.gain.setValueAtTime(.0001, tt); g2.gain.exponentialRampToValueAtTime(i ? .22 : .32, tt+.012); g2.gain.exponentialRampToValueAtTime(.0001, tt+.35);
    o.connect(g2); g2.connect(c.destination); o.start(tt); o.stop(tt+.4); }); }
/* Schalter Ton an/aus */
const sndBtn = $('#snd');
const still = laut => { try{ laut ? sessionStorage.removeItem('tf_still') : sessionStorage.setItem('tf_still', '1') }catch(e){} };   // „ohne Ton“ gilt auch gleich danach im Spiel
function paintSnd(){ sndBtn.setAttribute('aria-pressed', soundOn); sndBtn.classList.toggle('off', !soundOn);
  const l = soundOn ? I.snd_off : I.snd_on; sndBtn.title = l; sndBtn.querySelector('.lbl').textContent = l; }
sndBtn.addEventListener('click', () => { soundOn = !soundOn; still(soundOn); try{ localStorage.setItem('tf_snd', soundOn ? '1' : '0') }catch(e){} if (!soundOn && ac) ac.suspend(); else audio(); paintSnd(); dispatchEvent(new Event('tf-ton')); });
paintSnd();

/* Handy: Fundstücke unten in einer Ablage statt über dem Bild, Einstiegstext macht Platz */
const narrow = matchMedia('(max-width: 820px)');
const dock = document.createElement('div'); dock.className = 'dock'; dock.setAttribute('aria-live','polite');
dock.innerHTML = '<div class="dnote"></div><div class="dtabs"></div>'; scene.appendChild(dock);
function showDock(i){
  const c = CLUES[i];
  dock.querySelector('.dnote').innerHTML = `<b>${esc(c.t)}</b>${esc(c.s)}`;
  dock.querySelector('.dnote').style.setProperty('--rot', c.rot*.5+'deg');
  dock.querySelectorAll('.dtabs button').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  dock.classList.add('show'); dock.classList.remove('mini'); clearTimeout(dock._t); dock._t = setTimeout(() => dock.classList.add('mini'), 3800);
  dock.querySelector('.dnote').classList.remove('pop'); void dock.offsetWidth; dock.querySelector('.dnote').classList.add('pop');
}
function addTab(i){
  const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.textContent = CLUES[i].t;
  b.addEventListener('click', () => showDock(i)); dock.querySelector('.dtabs').appendChild(b);
}
function hunt(){ if (narrow.matches) scene.classList.add('hunt'); }
scene.addEventListener('pointerdown', e => { if (!e.target.closest('button,a') && $('#task') && !$('#task').classList.contains('hide')) hunt(); }, {passive:true});

function discover(i){
  found.add(i); CLUES[i].el.style.zIndex = ++zTop; placeSpots(); CLUES[i].el.classList.add('found'); addTab(i); showDock(i); hunt(); paper(true);
  $('#cnt').textContent = I.count.replace('{n}', found.size);
  if (navigator.vibrate) try{ navigator.vibrate(18) }catch(e){}
  if (found.size === 2 && CLUES.length > 2){ $('#taskTxt').textContent = I.task2; if (window.tfAuftritt) tfAuftritt.laden(); }
  if (found.size === CLUES.length) setTimeout(reveal, 1500 + 55 * CLUES[i].s.length);   // den letzten Zettel noch zu Ende lesen lassen
}

/* Wer die Szene gesehen hat, wird beim nächsten Besuch gleich ins Spiel geführt (goldener Balken, lp/weiter.js) */
function merkeTatort(){ try{ const f = (document.querySelector('script[data-hier]') || {dataset:{}}).dataset.hier || 'fall1', w = JSON.parse(localStorage.getItem('tf_weg') || '{}') || {}; w[f] = 'tat'; localStorage.setItem('tf_weg', JSON.stringify(w)); }catch(e){} }
function reveal(){
  if (done) return; done = true; scene.classList.remove('hunting');
  scene.classList.add('done'); merkeTatort();
  // Fall 1 (lp/auftritt.js): Wer schon angenommen hat, geht gleich ins Spiel. Sonst steht die Mutter da, danach erscheinen Frage und Knöpfe.
  if (window.tfAuftritt){ tfAuftritt.los({ton: () => soundOn, fertig: () => $('#verdict').classList.remove('hide'), weiter: angenommen() ? insSpiel : null, dunkel: !mitSuche()}); return; }
  setTimeout(() => $('#verdict').classList.remove('hide'), 900);
  if (soundOn) setTimeout(playMom, 1500);
}
/* Wer den Fall schon auf der Straße angenommen hat (lp/auftritt.js), wird hier nicht noch einmal gefragt: Der Raum öffnet sich von selbst,
   und gleich liegt die Akte da. Das Flehen der Mutter kommt im Spiel. Alle anderen (etwa von einer Suchmaschine) sehen „Akte öffnen“ und „Ermittlung starten“. */
function angenommen(){ try{ return sessionStorage.getItem('tf_an') === ((document.querySelector('script[data-hier]') || {dataset:{}}).dataset.hier || 'fall1') }catch(e){ return false } }
function mitSuche(){ return I.nur == null && !angenommen(); }
function insSpiel(){ const a = $('#verdict a[data-weiter]'); try{ sessionStorage.removeItem('tf_an') }catch(e){} gegangen = true; const u = new URL(a.href); u.searchParams.set('los', '1'); (window.tfGeh || (h => { location.href = h; }))(u.href); }
let gegangen = false; addEventListener('pageshow', e => { if (e.persisted && gegangen) location.reload(); });
/* Die Mutter spricht ihren Satz */
const mom = $('#mom');
function playMom(){ if (!mom) return; try{ mom.muted = false; mom.currentTime = 0; const p = mom.play(); if (p) p.catch(() => {}); }catch(e){} }
function unlockMom(){ if (!mom) return; try{ mom.muted = true; const p = mom.play(); if (p) p.then(() => { mom.pause(); mom.currentTime = 0; mom.muted = false; }).catch(() => { mom.muted = false; }); }catch(e){} }
if ($('#momPlay')) $('#momPlay').addEventListener('click', () => { if (window.tfAuftritt) tfAuftritt.nochmal(); else playMom(); });
$('#lightOn').addEventListener('click', reveal);

/* Schreibmaschine */
async function typeLines(){
  const lines = [...document.querySelectorAll('.tw')];
  for (const p of lines){
    const t = p.dataset.t; p.classList.add('cur');
    if (reduce){ p.textContent = t; }
    else for (let k=1; k<=t.length; k++){ const ch = t[k-1]; p.textContent = t.slice(0,k); key(ch); await sleep(ch==='.'||ch===','||ch==='…' ? 210 : 52 + Math.random()*38); }
    p.classList.remove('cur'); if (!reduce) bell(); await sleep(reduce ? 420 : 900);
  }
  $('#big').classList.remove('hide'); if (angenommen()){ const l = document.createElement('link'); l.rel = 'prefetch'; l.href = $('#verdict a[data-weiter]').href; document.head.appendChild(l); } await sleep(1400);
  if (!mitSuche()){ await sleep(reduce ? 1200 : 500); return reveal(); }   // Hier nichts suchen, der Tatort kommt gleich im Spiel.
  $('#task').classList.remove('hide');
  scene.classList.add('hunting');
  // Erst jetzt geht die Lampe an: in der Mitte des Bildes, damit man sieht, was gemeint ist
  if (!beamOn){ const R = imgRect(); setBeam(R.left + R.w*START[0], R.top + R.h*START[1]); lastMove = performance.now() - 3500; }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Eingang: erst nach dem Klick beginnt die Schreibmaschine, damit der Ton mitlaufen darf */
let started = false, ready = false, wantStart = false;
const gate = $('#gate');
window.tfScene = {begin: () => begin(soundOn)};
addEventListener('tf-snd', e => { soundOn = !!e.detail; still(soundOn); if (!soundOn && ac) ac.suspend(); else audio(); paintSnd(); dispatchEvent(new Event('tf-ton')); });
function begin(withSound){
  if (started) return; started = true; still(withSound);
  if (beamOn) ruhe = {x:tx, y:ty};
  if (!withSound){ soundOn = false; paintSnd(); } else { audio(); if (!window.tfAuftritt) unlockMom(); }
  if (window.tfAuftritt) tfAuftritt.bereit(withSound, () => soundOn, angenommen());
  if (gate){ gate.classList.add('gone'); setTimeout(() => gate.remove(), 700); }
  if (ready) typeLines(); else wantStart = true;
}
if (gate){ $('#gateBtn').addEventListener('click', () => begin(soundOn));
$('#gateQuiet').addEventListener('click', () => begin(false)); }
addEventListener('keydown', e => { if (gate && !started && (e.key === 'Enter' || e.key === ' ')){ e.preventDefault(); begin(soundOn); } });
/* Wer auf der Startseite „Zum Fall“ angetippt hat, hat die Akte schon geöffnet (tf_auf aus lp/home.js): kein zweites „Akte öffnen“. Gefragt wird er erst nach der Szene. */
try{ sessionStorage.removeItem('tf_auf') }catch(e){}
if (gate && document.documentElement.classList.contains('an')) setTimeout(() => begin(soundOn), 0);   // „an“ setzt der Kopf der Fallseite aus tf_an oder tf_auf
function init(){ lage(); placeSpots(); requestAnimationFrame(tick); ready = true; if (wantStart) typeLines(); }
if (lit.complete) init(); else lit.addEventListener('load', init, {once:true});
if (I.pos_hoch) lit.addEventListener('load', () => { lage(); placeSpots(); });
addEventListener('resize', placeSpots);

/* ---------- Einblenden beim Scrollen ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.18});
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* Große Hintergrundbilder weiter unten erst laden, wenn man in ihre Nähe kommt: das erste Bild hat Vorrang */
const nah = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.style.backgroundImage = `url(${e.target.dataset.bg})`; nah.unobserve(e.target); } }), {rootMargin:'1400px 0px'});
document.querySelectorAll('[data-bg]').forEach(el => nah.observe(el));

/* Parallaxe der Hintergründe */
const bgs = [...document.querySelectorAll('.bg')];
function par(){ bgs.forEach(b => { const r = b.parentElement.getBoundingClientRect(); const p = (r.top + r.height/2 - innerHeight/2) / innerHeight; b.style.transform = `translateY(${p*-8}%)`; }); }
if (!reduce){ addEventListener('scroll', () => requestAnimationFrame(par), {passive:true}); par(); }

/* ---------- Ermittlungstafel ---------- */
const cork = $('#cork'), svg = $('#strings');
if (cork){
cork.querySelectorAll('.card').forEach(c => c.addEventListener('click', () => { c.classList.toggle('on'); paper(false); }));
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
}

/* ---------- Stimme ---------- */
const play = $('#play'), aud = $('#aud'), wave = $('#wave');
if (play){
for (let i=0;i<42;i++) wave.appendChild(document.createElement('i'));
const bars = [...wave.children];
let waveT = null;
play.addEventListener('click', () => {
  if (aud.paused){ aud.play(); } else { aud.pause(); }
});
aud.addEventListener('play', () => { play.classList.add('on'); play.setAttribute('aria-label', I.pause);
  waveT = setInterval(() => bars.forEach((b,i) => b.style.height = (6 + Math.abs(Math.sin(Date.now()/160 + i*.7)) * 30 * Math.random()) + 'px'), 110); });
const stopWave = () => { play.classList.remove('on'); play.setAttribute('aria-label', I.play); clearInterval(waveT); bars.forEach(b => b.style.height = '6px'); };
aud.addEventListener('pause', stopWave); aud.addEventListener('ended', stopWave);
}
})();
