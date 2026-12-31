/* Schatzsuche (tools/themen.py jagd()): das dunkle Haus, die Taschenlampe und der kleine Fall mit acht Zeugen. Baukasten, Karten und Suche per Link stehen in werk.js und laden nach. */
(() => {
'use strict';
const skript = document.getElementById('jg-texte'), T = window.JG_T, nacht = document.querySelector('.jg-nacht'); if (!T || !nacht) return;
const U = T.U, l = document.documentElement.lang.slice(0, 2), ORT = skript.src.replace(/[^/]+\/texte\.js.*$/, ''), $ = (s, w) => (w || document).querySelector(s), haus = $('.jg-haus'), rahmen = $('.jg-bild'), kopf = $('.jg-kopf');
const neu = (art, klasse, text) => { const x = document.createElement(art); if (klasse) x.className = klasse; if (text !== undefined) x.textContent = text; if (art === 'button') x.type = 'button'; return x; };
const setze = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]), RUHIG = matchMedia('(prefers-reduced-motion:reduce)'), BREIT = matchMedia('(min-width:640px) and (min-aspect-ratio:5/4)');
const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Schatzsuche', a, l + (w ? ' ' + w : '')]); } catch (e) {} };

/* ---------- Werkstatt nachladen ---------- */
let werk = null;
const ladeWerk = () => werk || (werk = new Promise((gut, schlecht) => { const s = document.createElement('script'); s.src = ORT + 'werk.js?v=' + skript.dataset.werk; s.onload = () => gut(window.JG_WERK); s.onerror = () => { werk = null; schlecht(new Error('werk')); }; document.head.append(s); }));
const dp = l === 'fr' ? '\u00a0:' : ':';   // im Französischen steht vor dem Doppelpunkt ein festes Leerzeichen
window.JG = { T, U, l, ORT, dp, $, neu, setze, zaehl, RUHIG, ladeWerk, druckVersion: skript.dataset.druck };
if (/^#j=/.test(location.hash)) { document.documentElement.classList.add('jg-suche-an'); ladeWerk().then(w => w.suche()); return; }
const nah = $('.jg-werk'), alle = $('.jg-alle');
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); ladeWerk(); } }, { rootMargin: '900px' }); io.observe(nah); io.observe(alle); } else ladeWerk();
addEventListener('hashchange', () => { if (!/^#j=/.test(location.hash)) return; try { history.scrollRestoration = 'manual'; } catch (e) {} scrollTo(0, 0); location.reload(); });   // eine Suche, die man in dieselbe Seite einfügt, beginnt oben

/* ---------- Der Plan des Hauses: wo steht was, gemessen in den zwei Gemälden ---------- */
const PLAN = {
  breit: { b: 1600, h: 900, r: 112, breiten: [1280, 1920, 2688],
    raum: { dach: [[975, 60], [1372, 300], [580, 300]], bad: [584, 313, 938, 553], schlafen: [954, 313, 1369, 553], flur: [446, 570, 797, 833], wohnen: [812, 570, 1172, 831], kueche: [1188, 570, 1501, 831] },
    orte: { mond: [280, 135, 370, 225], baum: [0, 300, 300, 740], brief: [240, 672, 320, 835], spiegel: [865, 150, 930, 292], truhe: [1022, 226, 1132, 288], wanne: [632, 440, 798, 538], waschm: [806, 420, 880, 526], korb: [866, 474, 918, 538], wecker: [994, 440, 1024, 472], lampe: [974, 416, 1004, 466], bett: [1026, 410, 1228, 546], schrank: [1206, 366, 1292, 528], tuer: [468, 592, 525, 780], matte: [482, 782, 575, 820], mantel: [533, 612, 566, 728], schirm: [566, 680, 585, 756], uhr: [592, 585, 645, 762], treppe: [[658, 670, 740, 782], [720, 580, 798, 716]], hund: [696, 754, 790, 812], sofa: [822, 695, 922, 812], regal: [864, 580, 960, 692], pflanze: [966, 660, 1014, 754], bild: [1027, 605, 1087, 655], tv: [1046, 660, 1118, 768], kuehl: [1190, 612, 1258, 752], ofen: [1258, 664, 1320, 752], tisch: [1322, 700, 1480, 825], keks: [1445, 606, 1478, 648], fenster: [[610, 356, 632, 432], [1307, 358, 1338, 472], [1391, 592, 1417, 688]] },
    weg: [[505, 700], [760, 640], [905, 640], [860, 480], [1110, 480], [1245, 430], [1110, 700], [1290, 690], [1400, 760], [990, 730], [690, 660]] },
  hoch: { b: 1100, h: 1467, r: 160, breiten: [820, 1296],
    raum: { dach: [[549, 82], [960, 398], [140, 398]], bad: [116, 420, 475, 722], schlafen: [495, 420, 985, 722], wohnen: [116, 744, 608, 1049], lesen: [628, 744, 984, 1048], flur: [116, 1068, 587, 1397], kueche: [607, 1068, 984, 1397] },
    orte: { spiegel: [415, 195, 530, 398], truhe: [596, 318, 760, 398], wanne: [146, 585, 316, 714], waschm: [340, 564, 440, 690], korb: [414, 622, 472, 710], bett: [634, 534, 912, 718], wecker: [568, 570, 640, 692], schrank: [796, 486, 892, 628], fenster: [[124, 764, 214, 930], [153, 482, 182, 574], [922, 484, 952, 600], [924, 788, 952, 890], [922, 1098, 952, 1218]], sofa: [144, 896, 312, 1040], lampe: [236, 812, 290, 960], tv: [336, 848, 440, 1000], bild: [322, 778, 442, 846], treppe: [[398, 1190, 480, 1312], [470, 1072, 584, 1230], [480, 828, 584, 996]], regal: [706, 756, 876, 998], pflanze: [634, 832, 712, 1000], sessel: [794, 884, 928, 1036], tuer: [146, 1092, 206, 1330], matte: [160, 1312, 264, 1370], mantel: [238, 1108, 308, 1244], schirm: [218, 1190, 250, 1290], uhr: [314, 1080, 380, 1298], hund: [454, 1272, 572, 1344], kuehl: [608, 1106, 698, 1310], ofen: [700, 1172, 794, 1310], tisch: [782, 1248, 964, 1384], keks: [870, 1218, 912, 1272] },
    weg: [[250, 640], [400, 630], [660, 620], [840, 600], [790, 880], [660, 930], [400, 910], [230, 960], [330, 640]] } };
const ZIMMER = { matte: 'flur', waschm: 'bad', regal: 'wohnen', schrank: 'schlafen', kuehl: 'kueche', treppe: 'flur', uhr: 'flur', spiegel: 'dach' };
let P = PLAN[BREIT.matches ? 'breit' : 'hoch'];
const felder = id => { const f = P.orte[id]; return f ? (Array.isArray(f[0]) ? f : [f]) : []; }, mitte = id => { const f = felder(id)[0]; return f && [(f[0] + f[2]) / 2, (f[1] + f[3]) / 2]; };
const name = id => T.namen[id] || (T.andere[id] || [''])[0];
function beiPunkt(x, y, greif) { let gut = null, wert = 1e9; for (const id in P.orte) for (const [a, b, c, d] of felder(id)) { const ab = Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d)); if (ab > greif) continue; const w = ab * 4 + Math.sqrt((c - a) * (d - b)) * (ab ? 1.6 : 1); if (w < wert) { wert = w; gut = id; } } return gut; }

/* ---------- Die Lampe ---------- */
const S = { lage: 'start', k: 0, tipp: 0, falsch: 0, id: null, da: [], ab: 0, sperre: 0, ton: true }, L = { x: 0, y: 0, zx: 0, zy: 0, r: 0, zr: .74, an: false };
const strahl = neu('canvas', 'jg-strahl'), cx = strahl.getContext('2d'), schild = neu('p', 'jg-name'), blase = neu('p', 'jg-blase'), sagt = neu('p', 'nurhoer'), raumbild = neu('div', 'jg-raumlicht'), zettel = neu('div', 'jg-zettel'), blitz = neu('div', 'jg-blitz');
strahl.setAttribute('aria-hidden', 'true'); schild.setAttribute('aria-hidden', 'true'); blase.setAttribute('aria-hidden', 'true'); sagt.setAttribute('role', 'status'); rahmen.append(raumbild, zettel, strahl); haus.append(schild, blase, sagt); nacht.append(blitz); schild.hidden = blase.hidden = true;
const tag = {}, maske = neu('canvas'), waerme = neu('canvas'); let mass = 1, seite = 0, sichtbar = true, laeuft = 0, letzte = 0, tick = 0, wegpunkt = 0, wegpause = 0, ruhe = 0;
const HALB = 1.12;   // so weit reicht das Bild des Strahls über seinen Radius hinaus

function bildFuer(plan) {   // das helle Haus lädt erst, wenn das dunkle steht
  if (tag[plan.b]) return tag[plan.b]; const i = new Image(), brauch = haus.clientWidth * Math.min(devicePixelRatio || 1, 2), b = plan.breiten.find(x => x >= brauch * .86) || plan.breiten[plan.breiten.length - 1];
  i.decoding = 'async'; i.src = `${ORT}bild/tag_${plan === PLAN.breit ? 'breit' : 'hoch'}_${b}.webp`; tag[plan.b] = i; i.decode().then(() => { i.fertig = true; raumbild.style.backgroundImage = `url(${i.src})`; if (L.an) nacht.classList.add('hell'); los(); }, () => { i.onload = () => { i.fertig = true; los(); }; }); return i;
}
function sprites() {
  const n = maske.width = maske.height = waerme.width = waerme.height = 512, m = maske.getContext('2d'), w = waerme.getContext('2d'); let g = m.createRadialGradient(256, 256, 0, 256, 256, 256);
  [[0, 1], [.36, 1], [.43, .93], [.62, .84], [.78, .62], [.86, .34], [.93, .1], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a})`)); m.fillStyle = g; m.fillRect(0, 0, n, n);
  g = w.createRadialGradient(256, 256, 0, 256, 256, 256); g.addColorStop(0, 'rgba(255,232,178,.62)'); g.addColorStop(.38, 'rgba(255,222,160,.5)'); g.addColorStop(.45, 'rgba(255,205,140,.3)'); g.addColorStop(1, 'rgba(255,170,90,.16)'); w.fillStyle = g; w.fillRect(0, 0, n, n);
}
function messen() {
  const vorher = P; P = PLAN[BREIT.matches ? 'breit' : 'hoch']; mass = haus.clientWidth / P.b; seite = Math.round(2 * P.r * HALB * mass); strahl.style.width = strahl.style.height = seite + 'px'; const d = Math.min(devicePixelRatio || 1, 2), n = Math.max(2, Math.round(seite * d)); if (strahl.width !== n) strahl.width = strahl.height = n;
  if (vorher !== P || !L.x) { const m = S.id && mitte(S.id) || P.weg[0]; L.x = L.zx = m[0]; L.y = L.zy = m[1]; if (L.an) bildFuer(P); raumbild.style.backgroundImage = tag[P.b] && tag[P.b].fertig ? `url(${tag[P.b].src})` : ''; zimmerlicht(); zettelLegen(); blase.hidden = true; } los();
}
const staub = Array.from({ length: 11 }, () => ({ x: Math.random(), y: Math.random(), g: .5 + Math.random() * 1.1, p: Math.random() * 6 }));
function male(x, y, t) {
  const i = tag[P.b]; if (!i || !i.fertig) return; const n = strahl.width, R = P.r * HALB, k = i.naturalWidth / P.b, px = seite / 2; strahl.style.transform = `translate3d(${x * mass - px}px,${y * mass - px}px,0)`;
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'copy'; cx.drawImage(i, (x - R) * k, (y - R) * k, 2 * R * k, 2 * R * k, 0, 0, n, n); cx.globalCompositeOperation = 'soft-light'; cx.drawImage(waerme, 0, 0, n, n);
  if (!RUHIG.matches) { cx.globalCompositeOperation = 'lighter'; cx.fillStyle = '#ffe9bd'; for (const s of staub) { const sx = (((s.x * 2 * R + t * .006 * s.g - x) % (2 * R)) + 2 * R) % (2 * R) / (2 * R) * n, sy = (((s.y * 2 * R - t * .004 * s.g - y) % (2 * R)) + 2 * R) % (2 * R) / (2 * R) * n; cx.globalAlpha = .16 + .16 * Math.sin(t / 700 + s.p); cx.beginPath(); cx.arc(sx, sy, s.g * n / 420, 0, 7); cx.fill(); } }
  const m = n * Math.max(.001, L.r); cx.globalAlpha = 1; cx.globalCompositeOperation = 'destination-in'; cx.drawImage(maske, (n - m) / 2, (n - m) / 2, m, m);
}
function schritt(t) {
  laeuft = 0; const dt = Math.min(60, t - (letzte || t)) / 1000; letzte = t;
  if (S.lage === 'start' && t > ruhe && !RUHIG.matches) wandern(t, dt);
  const f = RUHIG.matches ? 1 : 1 - Math.exp(-dt * (S.lage === 'start' && t > ruhe ? 7 : 15)); L.x += (L.zx - L.x) * f; L.y += (L.zy - L.y) * f; L.r += (L.zr - L.r) * (RUHIG.matches ? 1 : 1 - Math.exp(-dt * 11));
  const zx = RUHIG.matches ? 0 : Math.sin(t / 640) * 1.7 + Math.sin(t / 251) * .7, zy = RUHIG.matches ? 0 : Math.cos(t / 730) * 1.5 + Math.sin(t / 317) * .7; male(L.x + zx, L.y + zy, t);
  if (!schild.hidden) { const oben = S.finger || L.y + P.r * 1.05 + 34 / mass > P.h, b = schild.offsetWidth / 2 + 6, w = haus.clientWidth; schild.style.transform = `translate(${Math.max(b, Math.min(w - b, L.x * mass)) - b + 6}px,${(L.y + (oben ? -1 : 1) * P.r * .93) * mass - (oben ? schild.offsetHeight : 0)}px)`; }
  if (S.ton && Ton.ctx && S.lage !== 'start' && S.lage !== 'ende' && t > tick) { const u = mitte('uhr'), nah = Math.max(0, 1 - Math.hypot(L.x - u[0], L.y - u[1]) / (P.r * 3.4)); tick = t + 500; Ton.zahn = !Ton.zahn; if (nah > .04) Ton.ticken(nah * nah * .5, Ton.zahn); }
  if (sichtbar && !document.hidden && (!RUHIG.matches || Math.abs(L.r - L.zr) > .002 || Math.abs(L.x - L.zx) + Math.abs(L.y - L.zy) > .2)) los();
}
function los() { if (!laeuft && L.an) laeuft = requestAnimationFrame(schritt); }
function wandern(t, dt) { const z = P.weg[wegpunkt % P.weg.length], dx = z[0] - L.zx, dy = z[1] - L.zy, d = Math.hypot(dx, dy); if (t < wegpause) return; if (d < 4) { wegpunkt++; wegpause = t + 700 + Math.random() * 900; return; } const s = Math.min(d, dt * P.b * (.1 + .12 * Math.min(1, d / 160))); L.zx += dx / d * s; L.zy += dy / d * s; }

/* ---------- Ton: eigene Aufnahmen, die es auf der Website schon gibt; das Ticken der Standuhr entsteht hier ---------- */
const Ton = { ctx: null, zahn: false, da: {}, bett: null,
  auf() { if (!S.ton) return; try { this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); if (!this.bett) { this.bett = new Audio(ORT + '../szenen/snd/a_haus.mp3'); this.bett.loop = true; this.bett.volume = .75; } this.bett.play().catch(() => {}); } catch (e) {} },
  hol(n) { return this.da[n] || (this.da[n] = fetch(`${ORT}../szenen/snd/${n}.mp3`).then(r => r.arrayBuffer()).then(b => new Promise((g, s) => { const p = this.ctx.decodeAudioData(b, g, s); if (p && p.catch) p.catch(() => {}); })).catch(() => null)); },
  spiel(n, laut) { if (!S.ton || !this.ctx) return; this.hol(n).then(b => { if (!b || !S.ton) return; const q = this.ctx.createBufferSource(), g = this.ctx.createGain(); q.buffer = b; g.gain.value = laut || 1; q.connect(g).connect(this.ctx.destination); q.start(); }); },
  ticken(laut, hoch) { try { const c = this.ctx, t = c.currentTime + .01, n = c.createBuffer(1, Math.round(c.sampleRate * .03), c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * .004)); const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); q.buffer = n; f.type = 'bandpass'; f.frequency.value = hoch ? 2350 : 1750; f.Q.value = 3.2; g.gain.value = laut * 1.6; q.connect(f).connect(g).connect(c.destination); q.start(t); } catch (e) {} },
  aus() { if (this.bett) this.bett.pause(); } };
addEventListener('visibilitychange', () => { if (document.hidden) Ton.aus(); else if (S.lage !== 'start' && S.lage !== 'ende') Ton.auf(); los(); });

/* ---------- Das Blatt mit der Aussage ---------- */
const blatt = neu('div', 'jg-blatt'), kopfz = neu('div', 'jg-bkopf'), nr = neu('p', 'jg-bnr'), tonk = neu('button', 'jg-ton'), text = neu('div', 'jg-btext'), zeile = neu('p', 'jg-licht'), zeilet = neu('span'), knopf = neu('button', 'jg-frag'), hilfe = neu('p', 'jg-hilfe'), tippk = neu('button', 'jg-text'), tippt = neu('span'), notiz = neu('details', 'jg-notiz'), notizen = neu('ol'), liste = neu('details', 'jg-ohnelampe'), wahl = neu('select'), wahlk = neu('button', 'jg-text', U.befrage);
blatt.hidden = true; blatt.tabIndex = -1; tippt.setAttribute('role', 'status'); notiz.append(neu('summary', '', U.notiz), notizen); liste.append(neu('summary', '', U.liste_l)); { const p = neu('p'); p.append(wahl, wahlk); liste.append(p); } wahl.setAttribute('aria-label', U.waehle);
kopfz.append(nr, tonk); zeile.append(zeilet, knopf); hilfe.append(tippk, tippt); blatt.append(kopfz, text, zeile, hilfe, notiz, liste); nacht.append(blatt);
const tonzeichen = () => { tonk.setAttribute('aria-pressed', String(S.ton)); tonk.setAttribute('aria-label', S.ton ? U.ton_aus : U.ton_an); tonk.title = S.ton ? U.ton_aus : U.ton_an; tonk.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="${S.ton ? 'M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11' : 'M15.500 9.500l5 5M20.500 9.500l-5 5'}"/></svg>`; };
tonk.addEventListener('click', () => { S.ton = !S.ton; tonzeichen(); if (S.ton) Ton.auf(); else Ton.aus(); }); tonzeichen();
const absatz = (...x) => { text.replaceChildren(...x); };
function lage(n) { S.lage = n; nacht.dataset.lage = n; blatt.dataset.lage = n; }

function imLicht(id, laut) {
  if (S.lage === 'start' || S.lage === 'ende') return; if (id !== S.id) { S.id = id; if (S.lage !== 'erkannt') blase.hidden = true; schild.textContent = id ? name(id) : ''; if (laut && id) sagt.textContent = setze(U.im_licht, { x: name(id) }); }
  schild.hidden = !id || !blase.hidden; if (S.lage === 'aussage') { zeilet.textContent = id ? setze(U.im_licht, { x: name(id) }) : U.leuchte; knopf.disabled = !id; } los();
}
function sprich(id, wer, was) {
  const m = mitte(id) || [L.zx, L.zy]; blase.replaceChildren(); if (wer) blase.append(neu('b', '', wer)); blase.append(was); blase.hidden = false; schild.hidden = true; sagt.textContent = (wer ? wer + '. ' : name(id) + dp + ' ') + was; blase.classList.remove('auf'); void blase.offsetWidth; blase.classList.add('auf');
  const f = felder(id)[0], w = haus.clientWidth, b = blase.offsetWidth, h = blase.offsetHeight, x = Math.max(8, Math.min(w - b - 8, m[0] * mass - b / 2)), oben = f[1] * mass - h - 14 > (S.lage === 'start' ? 0 : BREIT.matches ? 64 : 6); blase.classList.toggle('unten', !oben); blase.style.left = x + 'px'; blase.style.top = (oben ? f[1] * mass - h - 12 : f[3] * mass + 12) + 'px'; blase.style.setProperty('--spitze', Math.max(16, Math.min(b - 16, m[0] * mass - x)) + 'px');
}
function befrage(id) {
  if (S.lage !== 'aussage' || !id || performance.now() < S.sperre) return; const soll = T.fall[S.k][0];
  if (id !== soll) { const a = T.andere[id]; S.falsch++; sprich(id, '', a ? a[1] : T.spaeter[(S.falsch + S.k) % T.spaeter.length]); Ton.spiel('x_ding', .12); if (S.falsch > 1) hilfe.classList.add('winkt'); return; }
  if (id === 'spiegel') return ende(); erkannt(id);
}
function erkannt(id) {
  const f = T.fall[S.k]; lage('erkannt'); S.sperre = performance.now() + 900; S.da.push(id); S.id = id; const m = mitte(id); L.zx = m[0]; L.zy = m[1]; sprich(id, '', f[2]); Ton.spiel('x_papier', .9); if (id === 'treppe') Ton.spiel('x_diele', .8); zettelLegen();
  const st = neu('p', 'jg-stempel', setze(U.es_ist, { x: name(id) })), n = neu('p', 'jg-hand', f[3]); absatz(st, n); notizen.append(neu('li', '', f[3])); zeilet.textContent = ''; knopf.disabled = false; knopf.textContent = U.naechste; hilfe.hidden = liste.hidden = true; zimmerlicht(false); knopf.focus({ preventScroll: true }); los();
}
function aussage(k) {
  S.k = k; S.tipp = S.falsch = 0; S.id = null; lage('aussage'); blase.hidden = true; const f = T.fall[k]; nr.textContent = setze(U.aus_n, { k: k + 1, n: T.fall.length }); absatz(neu('p', '', f[1])); text.firstChild.id = 'jg-satz'; knopf.textContent = U.befrage; knopf.disabled = true; zeilet.textContent = U.leuchte; hilfe.hidden = liste.hidden = false; hilfe.classList.remove('winkt'); tippt.textContent = ''; tippk.hidden = false; tippk.textContent = U.tipp; notiz.hidden = !S.da.length; if (BREIT.matches) notiz.open = true; zimmerlicht(false); sagt.textContent = nr.textContent + '. ' + f[1]; blatt.classList.remove('neu'); void blatt.offsetWidth; blatt.classList.add('neu');
  if (k === 6) new Image().src = `${ORT}bild/spiegel_${spiegelbreite()}.webp`; if (S.ton && Ton.ctx) ['x_papier', 'x_diele', 'x_ding', 'x_fund'].forEach(n => Ton.hol(n)); los();
}
function weiter() { if (performance.now() < S.sperre) return; if (S.lage === 'vorspann') { S.ab = Date.now(); aussage(0); } else if (S.lage === 'erkannt') aussage(S.k + 1); }
function anfang() {
  if (S.lage !== 'start') return; zaehl('Taschenlampe'); Ton.auf(); Ton.spiel('x_schalter', 1); bildFuer(P); L.an = true; lage('vorspann'); S.sperre = performance.now() + 350; kopf.inert = true; blatt.hidden = false; nr.textContent = ''; absatz(neu('h2', '', T.nacht.h), neu('p', '', T.nacht.p)); knopf.textContent = U.s_los; knopf.disabled = false; zeilet.textContent = ''; hilfe.hidden = liste.hidden = notiz.hidden = true; notizen.replaceChildren(); S.da = []; zettelLegen();
  haus.tabIndex = 0; haus.setAttribute('role', 'application'); haus.setAttribute('aria-label', U.buehne); nacht.classList.add('knips'); L.zr = 1; setTimeout(() => { nacht.classList.remove('knips'); Ton.spiel('x_schalter', .8); }, RUHIG.matches ? 0 : 170); messen(); blatt.focus({ preventScroll: true }); if (nacht.getBoundingClientRect().top < -4 || !BREIT.matches) nacht.scrollIntoView({ block: 'start' });
}
knopf.addEventListener('click', () => S.lage === 'aussage' ? befrage(S.id) : S.lage === 'ende' ? eigenes() : weiter()); $('.jg-an').addEventListener('click', anfang);
tippk.addEventListener('click', () => { if (S.lage === 'ende') { $('.jg-spiegelbild', rahmen).remove(); lage('start'); L.an = true; S.id = null; return anfang(); } S.tipp++; hilfe.classList.remove('winkt'); const f = T.fall[S.k]; if (S.tipp === 1) { tippt.textContent = f[4]; tippk.textContent = U.tipp_licht; } else if (S.tipp === 2) { zimmerlicht(true); tippk.textContent = U.tipp_zeig; Ton.spiel('x_schalter', .8); } else { const m = mitte(f[0]); L.zx = m[0]; L.zy = m[1]; S.finger = false; imLicht(f[0], true); tippk.hidden = true; } zaehl('Tipp', String(S.k + 1)); });
{ const alle = [...new Set([...Object.keys(T.namen), ...Object.keys(T.andere)])].map(i => [i, name(i)]).sort((a, b) => a[1].localeCompare(b[1], l)); wahl.append(new Option(U.waehle, '')); alle.forEach(([i, n]) => wahl.append(new Option(n, i))); wahl.addEventListener('change', () => { const m = wahl.value && mitte(wahl.value); if (m) { L.zx = m[0]; L.zy = m[1]; } imLicht(wahl.value || null, false); }); wahlk.addEventListener('click', () => befrage(wahl.value)); }
function zimmerlicht(an) { if (an === undefined) an = S.zimmer; S.zimmer = !!an; if (an) { const w = ZIMMER[T.fall[S.k][0]], f = P.raum[w === 'wohnen' && P.raum.lesen ? 'lesen' : w], e = Array.isArray(f[0]) ? f : [[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]]; raumbild.style.clipPath = `polygon(${e.map(([x, y]) => (x / P.b * 100).toFixed(2) + '% ' + (y / P.h * 100).toFixed(2) + '%').join(',')})`; } raumbild.classList.toggle('an', !!an); }
function zettelLegen() { zettel.replaceChildren(...S.da.map((id, n) => { const m = mitte(id), f = felder(id)[0], i = neu('i'); i.style.left = m[0] / P.b * 100 + '%'; i.style.top = Math.min(f[3] - 6, m[1] + (f[3] - f[1]) * .2) / P.h * 100 + '%'; i.style.transform = `rotate(${[-9, 7, -4, 11, -12, 5, 8][n % 7]}deg)`; return i; })); }

/* ---------- Das Ende ---------- */
const spiegelbreite = () => haus.clientWidth * Math.min(devicePixelRatio || 1, 2) > 1300 || BREIT.matches && innerWidth > 1100 ? 1700 : 1000;
function ende() {
  const f = $('.jg-spiegelbild', rahmen) || neu('img', 'jg-spiegelbild'); f.alt = T.nacht.spiegel_alt; f.src = `${ORT}bild/spiegel_${spiegelbreite()}.webp`; lage('blitz'); schild.hidden = blase.hidden = true; const m = mitte('spiegel'); L.zx = m[0]; L.zy = m[1]; blitz.style.setProperty('--bx', haus.offsetLeft + m[0] * mass + 'px'); blitz.style.setProperty('--by', haus.offsetTop + m[1] * mass + 'px'); Ton.spiel('x_fund', .8);
  const min = Math.round((Date.now() - S.ab) / 60000); zaehl('Gelöst', String(Math.min(30, min))); (f.decode ? f.decode().catch(() => {}) : Promise.resolve()).then(() => setTimeout(() => {
    f.isConnected || rahmen.append(f); lage('ende'); L.an = false; haus.tabIndex = -1; haus.removeAttribute('role'); haus.removeAttribute('aria-label'); setTimeout(() => Ton.aus(), 5000);
    const h = neu('h2', '', U.das_h); nr.textContent = ''; absatz(h, neu('p', '', U.das_p[0]), neu('p', '', U.das_p[1])); if (min > 1) text.append(neu('p', 'jg-zeit', setze(U.das_zeit, { t: min }))); knopf.textContent = U.das_btn; knopf.disabled = false; zeilet.textContent = ''; liste.hidden = true; hilfe.hidden = tippk.hidden = false; tippt.textContent = ''; tippk.textContent = U.neu; notiz.hidden = false; notiz.open = false;
    h.tabIndex = -1; h.focus({ preventScroll: true }); sagt.textContent = '';
  }, RUHIG.matches ? 0 : 620));
}
function eigenes() { ladeWerk().then(w => w.fall(T.fall.map(f => f[0]))).catch(() => {}).then(() => $('#werkstatt').scrollIntoView()); }

/* ---------- Führen: Maus, Finger, Tasten ---------- */
const ort = e => { const r = haus.getBoundingClientRect(); return [(e.clientX - r.left) / mass, (e.clientY - r.top) / mass]; }, rein = (x, y) => { L.zx = Math.max(0, Math.min(P.b, x)); L.zy = Math.max(0, Math.min(P.h, y)); }; let griff = null;
const zeigeAuf = (x, y, finger) => { rein(x, y); imLicht(beiPunkt(L.zx, L.zy, finger ? 34 : 16)); };
haus.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { S.finger = false; ruhe = performance.now() + 2600; if (S.lage === 'start' || S.lage === 'ende') { if (S.lage === 'start' && L.an) rein(...ort(e)); los(); return; } if (S.lage !== 'erkannt') zeigeAuf(...ort(e), false); else { rein(...ort(e)); los(); } return; }
  if (!griff || griff.id !== e.pointerId || S.lage === 'start' || S.lage === 'ende') return; if (!griff.zieht && Math.hypot(e.clientX - griff.x, e.clientY - griff.y) < 7) return; griff.zieht = true; S.finger = true; const [x, y] = ort(e); if (S.lage !== 'erkannt') zeigeAuf(x, y - 46 / mass, true); else { rein(x, y - 46 / mass); los(); } });
haus.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; griff = { id: e.pointerId, x: e.clientX, y: e.clientY, zieht: false, vorher: S.id }; if (S.lage !== 'start' && S.lage !== 'ende') try { haus.setPointerCapture(e.pointerId); } catch (f) {} });
haus.addEventListener('pointerup', e => { if (!griff || griff.id !== e.pointerId) return; const g = griff; griff = null; if (g.zieht || S.lage === 'start' || S.lage === 'ende' || S.lage === 'blitz') return; const [x, y] = ort(e); S.finger = false; if (S.lage === 'erkannt' || S.lage === 'vorspann') { rein(x, y); los(); return; } zeigeAuf(x, y, true); if (S.id && S.id === g.vorher) befrage(S.id); });
haus.addEventListener('pointercancel', () => { griff = null; });
haus.addEventListener('click', e => { if (S.lage === 'start') return anfang(); if (e.pointerType && e.pointerType !== 'mouse') return; if (e.detail === 0) return; if (S.lage === 'aussage') { zeigeAuf(...ort(e), false); befrage(S.id); } else if (S.lage === 'erkannt' && beiPunkt(...ort(e), 16) === S.id) weiter(); });
haus.addEventListener('keydown', e => { const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (S.lage === 'aussage') befrage(S.id); else if (S.lage !== 'ende') weiter(); return; } if (!r || S.lage !== 'aussage') return; e.preventDefault(); let gut = null, wert = 1e9; for (const id in P.orte) { if (id === S.id) continue; const m = mitte(id), dx = m[0] - L.zx, dy = m[1] - L.zy, vor = dx * r[0] + dy * r[1], quer = Math.abs(dx * r[1]) + Math.abs(dy * r[0]); if (vor < 6) continue; const w = vor + quer * 2.1; if (w < wert) { wert = w; gut = id; } } if (gut) { const m = mitte(gut); rein(m[0], m[1]); S.finger = false; imLicht(gut, true); } });

/* ---------- Los ---------- */
sprites(); messen(); if ('ResizeObserver' in window) new ResizeObserver(messen).observe(haus); else addEventListener('resize', messen); if (BREIT.addEventListener) BREIT.addEventListener('change', messen);
if ('IntersectionObserver' in window) new IntersectionObserver(e => { sichtbar = e[e.length - 1].isIntersecting; if (sichtbar) { letzte = 0; los(); if (S.lage !== 'start' && S.lage !== 'ende' && S.ton && Ton.bett) Ton.auf(); } else Ton.aus(); }).observe(haus);
const an = () => { L.an = true; bildFuer(P); los(); }; if (document.readyState === 'complete') an(); else addEventListener('load', an); setTimeout(an, 2500);
/* Alte Straße: die Marke liegt längst da */
{ const s = $('.jg-strasse'), f = $('.jg-fund'), m = s && $('.jg-marke', s); if (m) { m.addEventListener('click', e => { e.stopPropagation(); s.classList.add('da'); f.textContent = f.dataset.fund; f.className = 'jg-fund gut'; zaehl('Marke'); }); $('img', s).addEventListener('click', () => { if (!s.classList.contains('da')) f.textContent = f.dataset.nichts; }); } }
document.documentElement.classList.add('fo-bereit');
})();
