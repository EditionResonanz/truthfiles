/* Rätsel des Tages: Wer lügt? Die Rätsel stehen fertig gerechnet in lp/tag/JJJJ-MM.json (tools/tag_rechner.py), Orte, Leute, Überschriften und Satzbausteine
   der jeweiligen Sprache in der Seite (tools/tag_orte.py, tools/tag_titel.py, src/themen/0_tag.json). Ergebnisse und Einstellungen bleiben im Browser (tf_tag). */
(() => {
'use strict';
const W = document.getElementById('tag'); if (!W) return;
const D = JSON.parse(document.getElementById('tag-daten').textContent), U = D.ui, l = document.documentElement.lang, R = W.dataset.r, TAG = 864e5;
const q = (s, e = document) => e.querySelector(s), el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
const knopf = (k, x, f) => { const b = el('button', k, x); b.type = 'button'; b.addEventListener('click', f); return b; };
const DP = l === 'fr' ? '\u00a0: ' : ': ';   // Doppelpunkt, im Französischen mit Abstand davor
const NS = 'http://www.w3.org/2000/svg', svg = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const zeichen = n => { const s = svg('svg', {class: 'tz', 'aria-hidden': 'true', viewBox: '0 0 256 256'}); s.append(svg('use', {href: `${R}lp/tag/zeichen.svg#${n}`})); return s; };
const siegel = (p, k = '') => { const s = el('span', 'siegel f' + p + (k && ' ' + k)); s.append(zeichen(S.L[p][0])); return s; };
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, zwei = n => String(n).padStart(2, '0');
const zaehl = (a, n) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Rätsel des Tages', a, n]); } catch (e) {} };

/* ---------- Speicher ---------- */
let mem = {};
try { mem = JSON.parse(localStorage.getItem('tf_tag') || '{}') || {}; } catch (e) {}
if (!mem.e || typeof mem.e !== 'object') mem.e = {};      // gelöste Tage: Datum -> [Anklagen, Hinweise, Sekunden]
if (!mem.o || typeof mem.o !== 'object') mem.o = {};      // angefangene Tage: Datum -> Entwurf (je Tag einer, M11)
if (mem.l && mem.l.w) { if (!mem.o[mem.l.w]) mem.o[mem.l.w] = mem.l; } delete mem.l;
const speicherNot = (() => { let e = null; return ok => { if (ok) { if (e) e.hidden = true; return; } if (!e) { const T = {"de": "Dein Fortschritt ist gerade nur in diesem Fenster gespeichert. Lass die Seite offen, bis das Speichern wieder klappt.", "en": "Right now your progress is only kept in this window. Keep the page open until saving works again.", "fr": "Pour l’instant, ta progression n’est gardée que dans cette fenêtre. Laisse la page ouverte jusqu’à ce que l’enregistrement fonctionne à nouveau.", "it": "Per ora i tuoi progressi restano solo in questa finestra. Tieni aperta la pagina finché il salvataggio non torna a funzionare.", "es": "Ahora mismo tu progreso solo se guarda en esta ventana. Deja la página abierta hasta que se pueda volver a guardar."}; e = document.createElement('p'); e.setAttribute('role', 'status'); e.lang = T[document.documentElement.lang] ? document.documentElement.lang : 'en'; e.textContent = T[e.lang]; e.style.cssText = 'position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483647;margin:0 auto;max-width:560px;padding:12px 16px;border-radius:12px;background:#2a1414;color:#fbe9d0;border:1px solid #e8c27a;font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0008'; document.body.append(e); } e.hidden = false; }; })();
const sichere = () => { try { localStorage.setItem('tf_tag', JSON.stringify(mem)); speicherNot(true); } catch (e) { speicherNot(false); } };

/* ---------- Kalender ---------- */
const iso = d => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
const nummer = s => { const [j, m, t] = s.split('-').map(Number); return Date.UTC(j, m - 1, t) / TAG; }, vonNr = n => new Date(n * TAG).toISOString().slice(0, 10);
const ANFANG = nummer(D.anfang), ENDE = nummer(D.ende), heute = () => W.dataset.heute || iso(new Date());
const quelle = s => { let n = nummer(s); while (n > ENDE) n -= 364; return vonNr(n); };   // nach dem letzten gerechneten Tag geht es mit demselben Wochentag von vorn los
const datum = s => { const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t).toLocaleDateString(l, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}); };
const lager = {}, hole = n => lager[n] || (lager[n] = fetch(`${R}lp/tag/${n}.json?v=1`).then(a => { if (!a.ok) throw new Error(a.status); return a.json(); }).catch(e => { delete lager[n]; throw e; }));

/* ---------- Sprache: Vorlagen füllen. {F} Nominativ, {F4} Akkusativ, [F:m|w] nach dem Geschlecht, Satzanfänge groß ---------- */
const fuelle = (v, w) => v.replace(/\[(\w+):([^|\]]*)\|([^\]]*)\]/g, (_, k, m, f) => w[k][1] === 'w' ? f : m)
  .replace(/\{(\w+)\}/g, (_, k) => w[k] === undefined ? w[k.slice(0, -1)][3] : Array.isArray(w[k]) ? w[k][2] : w[k]);
const setze = (v, w) => fuelle(v, w).replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
/* Überschrift des Tages, eine Zahl je Tag: erst der Gegenstand, dann eine oder zwei Personen des Ortes. Ausgelost ohne Blick auf die Lösung (tools/tag_titel.py).
   Der Wochentag bestimmt den Ort. Im Englischen beginnen in Überschriften auch die Hauptwörter groß. */
const MARKEN = D.titel.split(' '), gross = l === 'en' ? s => s.split(' ').map(w => /^(an?|and|at|from|in|of|on|the|to)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ') : s => s;
const titel = s => { const n = nummer(quelle(s)), m = MARKEN[n - ANFANG], o = D.orte[(n + 3) % 7]; if (!m) return o.name; const p = [...m.slice(1)].map(i => gross(o.l[i][2])); return setze(U.titel[p.length - 1], {A: p[0], B: p[1], D: gross(o.d[m[0]][0])}); };
const reihe = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + U.oder + ' ' + a[a.length - 1];

let S = null;   // das laufende Rätsel
const wo = i => S.o.r[i][5], uhr = t => S.o.uhr[t];
function aussagen() {
  const zahl = {};
  return S.r.s.map((liste, p) => liste.map(s => {
    const k = s[0], a = k === 'z' ? 'z' + s[3] : k, V = D.satz[a], i = zahl[a] = (zahl[a] || 0) + 1, raum = k === 's' ? s[3] : 'wabz'.includes(k) ? s[2] : k === 'x' ? 0 : s[1];
    return setze(V[(S.nr + i) % V.length], {ich: S.L[p], t: uhr(s[1]), t1: uhr(s[1]), t2: uhr(s[1] + 1), P: S.L[k === 's' ? s[2] : k === 'x' ? s[1] : 0], wo: wo(raum), wen: S.o.r[raum][6]});
  }));
}
/* Was ein Satz auf dem Plan bedeutet: da = f ist um t in r, nie = f war nie in r, allein und zahl gelten für den Raum, paar = f und g sind sich nie begegnet */
function sagt(p, s) {
  const k = s[0], alle = S.o.uhr.map((_, t) => t);
  if (k === 'w') return [{a: 'da', f: p, t: s[1], r: s[2]}];
  if (k === 'a') return [{a: 'da', f: p, t: s[1], r: s[2]}, {a: 'allein', f: p, t: s[1], r: s[2]}];
  if (k === 's') return [{a: 'da', f: p, t: s[1], r: s[3]}, {a: 'da', f: s[2], t: s[1], r: s[3]}];
  if (k === 'b') return [0, 1].map(d => ({a: 'da', f: p, t: s[1] + d, r: s[2]}));
  if (k === 'i') return alle.map(t => ({a: 'da', f: p, t, r: s[1]}));
  if (k === 'n') return alle.map(t => ({a: 'nie', f: p, t, r: s[1]}));
  if (k === 'x') return [{a: 'paar', f: p, g: s[1]}];
  return [{a: 'da', f: p, t: s[1], r: s[2]}, {a: 'zahl', f: p, t: s[1], r: s[2], k: s[3]}];
}
/* Ein Widerspruch in Worten. x sind die Angaben aus tools/tag_rechner.py */
function grund([, art, x]) {
  const G = D.grund, P = i => S.L[i];
  if (art === 'ort') {
    let [F, t, r1, r2, A, B] = x; if (B === F) [r1, r2, A, B] = [r2, r1, B, A];
    return setze(A === F ? G.ort1 : G.ort2, {F: P(F), A: P(A), B: P(B), t: uhr(t), wo1: wo(r1), wo2: wo(r2)});
  }
  if (art === 'weit') { const [F, t1, r1, t2, r2, d] = x; return setze(G.weit, {F: P(F), t1: uhr(t1), wo1: wo(r1), t2: uhr(t2), wo2: wo(r2), d: U.zahl[d], max: G.max[t2 - t1]}); }
  if (art === 'weg') { const [F, t1, r1, t2, r2, t, m, C, g] = x; return setze(g === 'a' ? G.weg_a : G.weg_n, {F: P(F), C: P(C), t1: uhr(t1), wo1: wo(r1), t2: uhr(t2), wo2: wo(r2), t: uhr(t), wo: wo(m)}); }
  if (art === 'allein') { const [F, t, r, C, B] = x; return setze(B === F ? G.allein1 : G.allein2, {F: P(F), C: P(C), B: P(B), t: uhr(t), wo: wo(r)}); }
  if (art === 'nie') { const [F, t, r, , B] = x; return setze(G.nie, {F: P(F), B: P(B), t: uhr(t), wo: wo(r)}); }
  if (art === 'nichtsah') { const [p, g, t, r] = x; return setze(G.nichtsah, {P: P(p), Q: P(g), t: uhr(t), wo: wo(r)}); }
  const [p, t, r, k, wer] = x; return setze(G.zuviel, {P: P(p), t: uhr(t), wo: wo(r), k: U.zahl[k], k1: U.zahl[wer.length + 1]});
}
const luegt = v => reihe(v[0].map(i => S.L[i][2]));
/* Welche Sätze gehören zu einem Widerspruch, und wohin soll der Plan schauen? */
function stelle([wer, art, x]) {
  const K = new Set(), such = (A, f) => S.r.s[A].forEach((s, j) => { if (f(s, sagt(A, s))) K.add(A + '.' + j); });
  const ort = (A, F, t, r) => such(A, (s, c) => c.some(e => e.a === 'da' && e.f === F && e.t === t && e.r === r));
  let t = x[1], fokus = [x[0]];
  if (art === 'ort') { ort(x[4], x[0], x[1], x[2]); ort(x[5], x[0], x[1], x[3]); }
  else if (art === 'weit') { ort(x[6], x[0], x[1], x[2]); ort(x[7], x[0], x[3], x[4]); t = x[3]; }
  else if (art === 'weg') { ort(x[9], x[0], x[1], x[2]); ort(x[10], x[0], x[3], x[4]); such(x[7], s => x[8] === 'a' ? s[0] === 'a' && s[1] === x[5] && s[2] === x[6] : s[0] === 'n' && s[1] === x[6]); t = x[5]; }
  else if (art === 'allein') { such(x[3], s => s[0] === 'a' && s[1] === x[1] && s[2] === x[2]); ort(x[4], x[0], x[1], x[2]); }
  else if (art === 'nie') { such(x[0], s => s[0] === 'n' && s[1] === x[2]); ort(x[4], x[0], x[1], x[2]); }
  else if (art === 'nichtsah') { such(x[0], s => s[0] === 'x' && s[1] === x[1]); ort(x[4], x[0], x[2], x[3]); ort(x[5], x[1], x[2], x[3]); t = x[2]; fokus = [x[0], x[1]]; }
  else { such(x[0], s => s[0] === 'z' && s[1] === x[1] && s[2] === x[2]); x[4].forEach(f => wer.forEach(A => ort(A, f, x[1], x[2]))); fokus = []; }
  return {K, t, fokus};
}

/* ---------- Ton: ein paar leise Geräusche, im Browser erzeugt ---------- */
let ac = null;
function klang(art) {
  if (mem.stumm) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime, aus = ac.createGain(); aus.connect(ac.destination);
    const rausch = (dauer, f, guete, laut) => { const n = ac.sampleRate * dauer | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = guete; g.gain.value = laut; s.connect(k).connect(g).connect(aus); s.start(t); };
    const ton = (f1, f2, dauer, laut) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.001, t + dauer); o.connect(g).connect(aus); o.start(t); o.stop(t + dauer); };
    if (art === 'papier') rausch(.12, 3200, .7, .1);
    if (art === 'uhr') { rausch(.03, 2600, 6, .5); ton(1900, 1200, .03, .03); }
    if (art === 'falsch') { ton(150, 82, .3, .16); rausch(.1, 500, 1, .1); }
    if (art === 'stempel') { ton(130, 46, .22, .5); rausch(.09, 900, .8, .5); }
  } catch (e) {}
}

/* ---------- Bühne ---------- */
const blatt = q('.tagblatt', W), bild = q('.tagblatt img', W), ebene = q('.tagblatt svg', W), marken = q('.tagmarken', W), schilder = q('.tagschilder', W), uhren = q('.taguhren', W), leute = q('.tagleute', W), urteilE = q('.tagurteil', W), tipp = q('.tagtipp', W), hoer = q('.taghoer', W);
const alleBtn = q('.tagalle', W), tonBtn = q('.tagton', W), regeln = q('.tagregeln', W), LUFT = 8;   // LUFT: Abstand der Siegel in Planpunkten (der Plan ist 1200 x 900)
const zeigTon = () => { tonBtn.replaceChildren(zeichen(mem.stumm ? 'speaker-slash' : 'speaker-high')); tonBtn.setAttribute('aria-label', mem.stumm ? U.ton_an : U.ton_aus); tonBtn.title = mem.stumm ? U.ton_an : U.ton_aus; };
tonBtn.addEventListener('click', () => { mem.stumm = mem.stumm ? 0 : 1; sichere(); zeigTon(); klang('papier'); });
alleBtn.addEventListener('click', () => { const voll = S.an.size === S.texte.flat().length; S.an = new Set(voll ? [] : S.texte.flatMap((x, p) => x.map((_, j) => p + '.' + j))); S.fokus = []; S.wahr = false; beginneUhr(); klang('papier'); merke(); zeig(); });

let ladeNr = 0;
async function lade(wahl, springe) {
  const nr = ++ladeNr, u = /^uebung-([1-7])$/.exec(wahl); let r, wt;
  W.classList.add('laedt');
  try {
    if (u) { r = (await hole('uebung'))[u[1]]; }
    else { const d = quelle(wahl); r = (await hole(d.slice(0, 7)))[d.slice(8)]; }
    if (!r) throw new Error('fehlt');
  } catch (e) {
    if (nr !== ladeNr) return;
    const f = el('div', 'tagfehler'); f.append(el('p', '', U.fehler), knopf('btn', U.nochmal, () => lade(wahl, springe))); leute.replaceChildren(f); urteilE.replaceChildren(); W.classList.remove('laedt'); return;
  }
  if (nr !== ladeNr) return;
  if (S && !S.u && !S.ok && S.wahl !== wahl) merke();   // laufende Zeit des verlassenen Tages sichern
  wt = r.o; const o = D.orte[wt], a0 = !u && mem.o[wahl], alt = a0 && a0.w === wahl ? a0 : null;
  S = {wahl, u: !!u, r, o, L: r.l.map(i => o.l[i]), nr: u ? 0 : nummer(wahl) - ANFANG + 1, an: new Set(alt && Array.isArray(alt.a) ? alt.a.filter(k => typeof k === 'string') : []), t: alt && Number.isInteger(alt.t) && alt.t >= 0 && alt.t < o.uhr.length ? alt.t : r.t, begonnen: !!alt, fokus: [], rot: new Set(), verm: alt ? alt.m : r.l.map(() => 0), v: alt ? alt.v : 0, h: alt ? alt.h : 0, falsch: new Set(alt ? alt.f : []), sek: alt ? alt.s : 0, ab: 0, ok: !u && !!mem.e[wahl], wahr: false};
  S.texte = aussagen(); S.hinweise = hinweise();
  q('.tagdatum', W).textContent = u ? U.uebung : `${setze(U.nr, {n: S.nr})}, ${datum(wahl)}`;
  q('.tagort', W).textContent = u ? o.name : titel(wahl); q('.tagzufall', W).hidden = !!u;
  q('.tagstufe', W).replaceChildren(...(u ? [] : [el('span', '', o.name)]), stufe(o, U.stufe + DP));
  const ding = ['', '', ...o.d[r.d]];
  q('.tagtat', W).textContent = setze(U.tat, {t: uhr(r.t), D: ding, aus: o.r[r.r][7], wo: wo(r.r)});
  q('.tagwer', W).textContent = setze(U.leute, {n: U.zahl[r.s.length]});
  bild.src = `${R}lp/tag/${o.id}.webp`; bild.alt = setze(U.plan, {n: o.r.map(x => x[4]).join(', ')});
  schilder.replaceChildren(...o.r.map((x, i) => { const s = el('span', 'schild' + (x[3] < 230 ? ' flach' : '')); s.style.cssText = `left:${x[0] / 12}%;top:${(x[1] + rand(x[3])) / 9}%;width:${x[2] / 12}%`; s.append(el('b', '', x[4])); if (i === r.r) { const m = el('em', '', U.tatort); m.append(el('span', '', `, ${o.tab[r.t]}`)); s.append(m); } return s; }));
  regeln.open = !mem.kennt; marken.replaceChildren(); ebene.replaceChildren(); passe(); baueUhren(); baueLeute(); S.ok ? zeigErgebnis(false) : baueUrteil(); tipp.hidden = S.ok || !!mem.kennt; zeig(); zeigKal();
  W.classList.remove('laedt');
  if (springe) W.scrollIntoView({behavior: ruhig ? 'instant' : 'smooth', block: 'start'});
}

const stufe = (o, vor = '') => { const s = el('span', 'stufe', vor + U.stufen[o.stufe - 1]); for (let i = 1; i < 5; i++) s.append(el('i', i <= o.stufe ? 'an' : '')); return s; };
const rand = h => h < 230 ? 7 : 20;   // Abstand des Raumnamens von der Wand, in niedrigen Räumen knapper
const passe = () => { for (const s of schilder.children) { const b = s.firstChild; b.style.fontSize = ''; const zu = b.scrollWidth / (s.clientWidth - 2); if (zu > 1) b.style.fontSize = parseFloat(getComputedStyle(b).fontSize) / zu + 'px'; s.classList.toggle('eng', blatt.clientWidth < 460 && b.offsetHeight > 24); } };   // lange Raumnamen etwas kleiner; zweizeilige lassen auf kleinen Plänen das Wort Tatort weg, der Raum ist rot umrandet
function baueUhren() {
  uhren.replaceChildren(...S.o.min.map((m, t) => {
    const b = knopf('taguhr', null, () => { S.t = t; S.lauf = 0; klang('uhr'); zeig(); }), z = svg('svg', {viewBox: '-50 -50 100 100', 'aria-hidden': 'true'});
    z.append(svg('circle', {r: 46, class: 'rand'}), svg('circle', {r: 39, class: 'blatt'}));
    for (let i = 0; i < 12; i++) z.append(svg('line', {x1: 0, y1: -36, x2: 0, y2: i % 3 ? -32 : -28, transform: `rotate(${i * 30})`}));
    z.append(svg('line', {class: 'zeiger', x1: 0, y1: 5, x2: 0, y2: -19, transform: `rotate(${m / 2 % 360})`}), svg('line', {class: 'zeiger d', x1: 0, y1: 7, x2: 0, y2: -29, transform: `rotate(${m % 60 * 6})`}), svg('circle', {r: 3.4, class: 'zeiger'}));
    const s = el('span', '', S.o.tab[t]); if (t === S.r.t) { b.classList.add('tat'); s.append(el('small', '', U.tatzeit)); }
    b.append(z, s); return b;
  }));
}
const vermerke = ['pencil-simple', 'check', 'question'];
function baueLeute() {
  leute.replaceChildren(...S.texte.map((liste, p) => {
    const z = el('article', 'zettel f' + p), k = el('header'), v = knopf('vermerk', null, () => { S.verm[p] = (S.verm[p] + 1) % 3; merke(); klang('papier'); zeigVermerk(p); });
    k.append(siegel(p), el('h3', '', setze('{F}', {F: S.L[p]})), v); z.append(k);
    liste.forEach((s, j) => { const b = knopf('satz', null, () => tippe(p, j)); b.dataset.k = p + '.' + j; b.append(el('span', '', s)); z.append(b); });
    return z;
  }));
  S.L.forEach((_, p) => zeigVermerk(p));
}
function zeigVermerk(p) {
  const z = leute.children[p], v = q('.vermerk', z), n = S.verm[p]; v.replaceChildren(zeichen(vermerke[n])); v.className = 'vermerk v' + n;
  v.setAttribute('aria-label', setze(U.vermerk_l, {F: S.L[p]}) + DP + U.vermerk[n]); v.title = U.vermerk[n];
}
function beginneUhr() { if (S.ok) return; if (!S.begonnen) { S.begonnen = true; zaehl('begonnen', S.u ? 'Übung' : S.o.id); } if (!S.ab) S.ab = Date.now(); }
document.addEventListener('visibilitychange', () => { if (!S || S.ok) return; if (document.hidden) { if (S.ab) { S.sek += (Date.now() - S.ab) / 1000; S.ab = 0; S.halt = 1; merke(); } } else if (S.halt) { S.halt = 0; S.ab = Date.now(); } });
const merke = () => { if (S.u || S.ok) return; mem.o[S.wahl] = {w: S.wahl, v: S.v, h: S.h, f: [...S.falsch], m: S.verm, a: [...S.an], t: S.t, s: Math.round(S.sek + (S.ab ? (Date.now() - S.ab) / 1000 : 0))};
  const k = Object.keys(mem.o).sort(); while (k.length > 30) delete mem.o[k.shift()]; sichere(); };

function tippe(p, j) {
  const k = p + '.' + j, s = S.r.s[p][j]; S.wahr = false; S.lauf = 0; beginneUhr();
  if (S.an.has(k)) { S.an.delete(k); S.fokus = []; }
  else { S.an.add(k); if ('wasz'.includes(s[0])) S.t = s[1]; else if (s[0] === 'b' && S.t !== s[1] && S.t !== s[1] + 1) S.t = s[1]; S.fokus = s[0] === 's' ? [p, s[2]] : s[0] === 'x' ? [p, s[1]] : [p]; S.getippt = (S.getippt || 0) + 1; if (S.getippt > 1) { tipp.hidden = true; mem.kennt = 1; } }
  klang('papier'); merke(); zeig();
}

/* Der Plan zur gewählten Uhrzeit */
function zeig() {
  const t = S.t, r = S.r, liste = [];
  if (S.wahr) r.w.forEach((w, p) => w.forEach((x, i) => liste.push({a: 'da', f: p, t: i, r: x})));
  else S.an.forEach(k => { const [p, j] = k.split('.').map(Number); liste.push(...sagt(p, r.s[p][j])); });
  [...uhren.children].forEach((b, i) => b.setAttribute('aria-pressed', i === t));
  leute.querySelectorAll('.satz').forEach(b => { b.setAttribute('aria-pressed', S.an.has(b.dataset.k)); b.classList.toggle('rot', S.rot.has(b.dataset.k)); });
  const voll = S.an.size === S.texte.flat().length; alleBtn.textContent = voll ? U.alle_aus : U.alle_an; alleBtn.dataset.k = voll ? U.aus_k : U.alle_k; alleBtn.setAttribute('aria-pressed', voll);
  // Siegel je Raum sammeln: erst die sicheren Angaben zur Uhrzeit, dann die blassen Spuren der Personen, um die es gerade geht
  const raeume = S.o.r.map(() => []), da = {}, spur = {};
  for (const e of liste) if (e.a === 'da' && e.t === t) { const k = da[e.f] = da[e.f] || []; if (!k.includes(e.r)) { k.push(e.r); raeume[e.r].push({k: `d${e.f}.${k.length}`, f: e.f, art: 'da'}); } }
  for (const e of liste) if (e.a === 'nie' && e.t === t && !raeume[e.r].some(m => m.f === e.f && m.art === 'nie')) raeume[e.r].push({k: `n${e.f}.${e.r}`, f: e.f, art: 'nie'});
  const fokus = S.wahr ? [r.x] : S.fokus;
  for (const e of liste) if (e.a === 'da' && fokus.includes(e.f)) { const w = spur[e.f] = spur[e.f] || {}, x = w[e.t] = w[e.t] || []; if (!x.includes(e.r)) x.push(e.r); }
  if (!S.wahr) for (const f in spur) for (const i in spur[f]) if (+i !== t) for (const x of spur[f][i]) if (!raeume[x].some(m => m.f === +f && m.art !== 'nie')) raeume[x].push({k: `g${f}.${i}.${x}`, f: +f, art: 'geist', zeit: +i});
  // Beischriften unter dem Raumnamen: allein, Kopfzahl
  schilder.querySelectorAll('.zusatz').forEach(e => e.remove());
  const zusatz = new Set();
  for (const e of liste) if ((e.a === 'allein' || e.a === 'zahl') && e.t === t) { const k = e.r + (e.a === 'allein' ? 'a' : 'z' + e.k); if (zusatz.has(k)) continue; zusatz.add(k); const s = el('i', 'zusatz f' + e.f, e.a === 'allein' ? U.allein : null); if (e.a === 'zahl') s.append(zeichen('users'), document.createTextNode(e.k)); schilder.children[e.r].append(s); }
  // Plätze: Reihen unter dem Raumnamen, auf schmalen Bildschirmen größere Siegel
  const platz = {}, soll = [], breit = blatt.clientWidth || 640, G = breit < 460 ? 112 : 88;
  raeume.forEach((m, i) => {
    if (!m.length) return; const [x, y, b, h] = S.o.r[i], oben = y + rand(h) + schilder.children[i].offsetHeight * 1200 / breit, hoehe = y + h - (h < 230 ? 5 : 12) - oben; let g = 0, spalten = 1;
    for (let c = 1; c <= m.length; c++) { const z = Math.ceil(m.length / c), x = Math.min(G, (b - 22 - (c - 1) * LUFT) / c, (hoehe - (z - 1) * LUFT) / z); if (x > g - .5) { g = x; spalten = c; } }
    g = Math.max(g, 56); const zeilen = Math.ceil(m.length / spalten);
    m.forEach((e, n) => { const z = Math.floor(n / spalten), imz = z < zeilen - 1 ? spalten : m.length - spalten * (zeilen - 1); e.g = g; e.x = x + b / 2 + (n % spalten - (imz - 1) / 2) * (g + LUFT); e.y = oben + hoehe / 2 + (z - (zeilen - 1) / 2) * (g + LUFT); e.r = i; soll.push(e); if (e.art !== 'nie') { const k = `${e.f}.${e.art === 'geist' ? e.zeit : t}`; platz[k] = platz[k] || [e.x, e.y]; } });
  });
  for (const f in spur) for (const i in spur[f]) if (!platz[`${f}.${i}`]) { const m = raeume[spur[f][i][0]].find(m => m.f === +f && m.art !== 'nie'); if (m) platz[`${f}.${i}`] = [m.x, m.y]; }   // gleicher Raum wie jetzt: kein eigenes Siegel
  const alt = new Map([...marken.children].map(e => [e.dataset.k, e]));
  soll.forEach(e => {
    let m = alt.get(e.k); alt.delete(e.k);
    if (!m) { m = siegel(e.f, 'marke ' + e.art); m.dataset.k = e.k; m.title = setze('{F}', {F: S.L[e.f]}); if (e.art === 'geist') m.append(el('small', '', S.o.tab[e.zeit])); marken.append(m); if (!ruhig) { m.classList.add('neu'); m.offsetWidth; } }
    m.style.left = e.x / 12 + '%'; m.style.top = e.y / 9 + '%'; m.style.width = e.g / 12 + '%'; m.classList.remove('neu', 'weg'); m.classList.toggle('luege', S.ok && S.wahr && e.f === r.x);
  });
  alt.forEach(m => { if (ruhig) return m.remove(); m.classList.add('weg'); setTimeout(() => m.classList.contains('weg') && m.remove(), 260); });
  // Tusche: Tatort und Fäden
  const teile = [], [tx, ty, tb, th] = S.o.r[r.r];
  if (t === r.t) teile.push(svg('path', {class: 'tatkreis', d: `M${tx + 22} ${ty + 15}Q${tx + tb / 2} ${ty + 5} ${tx + tb - 16} ${ty + 16}Q${tx + tb - 5} ${ty + th / 2} ${tx + tb - 17} ${ty + th - 17}Q${tx + tb / 2} ${ty + th - 5} ${tx + 16} ${ty + th - 14}Q${tx + 4} ${ty + th / 2} ${tx + 28} ${ty + 7}`}));
  const faden = (f, k, zeiten) => { let d = '', v = null; for (const i of zeiten) { const p = platz[`${f}.${i}`]; if (!p) continue; if (v && (v[0] !== p[0] || v[1] !== p[1])) { const mx = (v[0] + p[0]) / 2 + (p[1] - v[1]) * .12, my = (v[1] + p[1]) / 2 - (p[0] - v[0]) * .12; d += `M${v[0]} ${v[1]}Q${mx} ${my} ${p[0]} ${p[1]}`; } v = p; } if (d) teile.push(svg('path', {class: k, d})); };
  if (S.wahr) { const zeiten = S.o.uhr.map((_, i) => i).filter(i => i <= t); const p = r.w[r.x]; zeiten.forEach(i => { if (i < t) { const x = S.o.r[p[i]]; platz[`${r.x}.${i}`] = p[i] === p[t] ? platz[`${r.x}.${t}`] : [x[0] + x[2] / 2, x[1] + x[3] / 2 + 20]; } }); faden(r.x, 'faden rot', zeiten); }
  else for (const f of fokus) faden(f, 'faden f' + f, Object.keys(spur[f] || {}).map(Number).sort((a, b) => a - b));
  ebene.replaceChildren(...teile);
  const paare = q('.tagpaare', W), P = liste.filter(e => e.a === 'paar'); paare.replaceChildren(...P.map(e => { const s = el('span'); s.append(siegel(e.f), el('b', '', '×'), siegel(e.g)); s.title = U.zwei_nie; return s; })); paare.hidden = !P.length;
  hoer.textContent = setze(U.zeit, {t: S.o.tab[t]}) + DP + raeume.flatMap((m, i) => m.filter(e => e.art === 'da').map(e => `${S.L[e.f][2]} ${wo(i)}`)).join('; ');
}

/* Eine neue Meldung ganz in den Blick holen. Auf dem Handy klebt der Plan oben und deckt sonst die ersten Zeilen zu */
let rolle = 0;
const sicht = e => { clearTimeout(rolle); rolle = setTimeout(() => {   // erst wenn die Seite neu umbrochen ist, sonst bricht der Browser das sanfte Rollen ab
  if (!e.isConnected) return;   // inzwischen durch eine neuere Meldung ersetzt
  const b = e.getBoundingClientRect(), p = q('.tagplan', W).getBoundingClientRect(), schmal = getComputedStyle(q('.tagspiel', W)).gridTemplateColumns.split(' ').length < 2, oben = schmal ? p.bottom + 8 : 14; let d = b.top < oben ? b.top - oben : b.bottom > innerHeight - 14 ? Math.min(b.bottom - innerHeight + 14, b.top - oben) : 0;
  if (!schmal && p.top - d < 10) d -= Math.max(0, Math.min(10 - p.top + d, innerHeight - 14 - b.bottom + d));   // zwei Spalten: möglichst auch den ganzen Plan zeigen
  if (Math.abs(d) > 4) scrollBy({top: d, behavior: ruhig ? 'instant' : 'smooth'});
}, 60); };

/* ---------- Anklage, Hinweise ---------- */
function hinweise() {
  const v = S.r.v, a = [], [, art, x] = v[0], P = i => S.L[i];
  a.push({s: art === 'nichtsah' ? setze(U.treffe, {P: P(x[0]), Q: P(x[1])}) : art === 'zuviel' || art === 'allein' ? setze(U.zaehle, {t: uhr(x[1]), wo: wo(x[2])}) : setze(U.folge, {F: P(x[0])}), t: art === 'zuviel' || art === 'allein' ? x[1] : null});
  for (let i = 0; i < S.r.k; i++) a.push({s: setze(i ? U.noch : U.also, {E: grund(v[i]), L: luegt(v[i])}), v: v[i]});
  a.push({s: setze(U.logik, {F: P(S.r.x)})}); return a;
}
function richte({K, t, fokus}) { K.forEach(k => S.an.add(k)); S.rot = K; S.t = t; S.fokus = fokus; S.wahr = false; zeig(); }
function baueUrteil() {
  const k = el('div', 'tagakte'), n = el('div', 'tagnamen'), m = el('div', 'tagmeld'), h = knopf('btn ghost taghinweis', null, () => {
    if (S.h >= S.hinweise.length) return; beginneUhr(); const a = S.hinweise[S.h++]; merke(); klang('papier'); zaehl('Hinweis', String(S.h)); if (a.v) richte(stelle(a.v)); else if (a.t != null) { S.t = a.t; zeig(); } urteilE.querySelectorAll('.tagname').forEach(b => b.setAttribute('aria-pressed', 'false')); zeigHinweise(m); beschrifte(); sicht(m.lastChild.lastChild);
  });
  const beschrifte = () => { h.replaceChildren(zeichen('lightbulb'), document.createTextNode(S.h ? setze(U.hinweis_n, {n: Math.min(S.h + 1, S.hinweise.length), m: S.hinweise.length}) : U.hinweis)); h.hidden = S.h >= S.hinweise.length; };
  m.setAttribute('role', 'status');
  S.L.forEach((_, p) => { const b = knopf('tagname', null, () => frage(p, m)); b.append(siegel(p), el('span', '', setze('{F}', {F: S.L[p]}))); n.append(b); });
  k.append(el('h2', '', U.frage_h), el('p', '', U.frage_p), n, m, h); urteilE.replaceChildren(k); beschrifte(); zeigFalsch(); if (S.h) zeigHinweise(m);
}
const zeigFalsch = () => urteilE.querySelectorAll('.tagname').forEach((b, p) => { const f = S.falsch.has(p); b.disabled = f; b.setAttribute('aria-pressed', 'false'); b.classList.toggle('frei', f); });
function zeigHinweise(m) { const o = el('ol', 'taghinw'); S.hinweise.slice(0, S.h).forEach(a => o.append(el('li', '', a.s))); m.replaceChildren(o); }
function frage(p, m) {
  urteilE.querySelectorAll('.tagname').forEach((b, i) => b.setAttribute('aria-pressed', i === p)); klang('papier');
  const f = el('div', 'tagfrage'); const ja = knopf('btn', U.ja, () => urteil(p, m)); f.append(el('p', '', setze(U.verdacht, {F: S.L[p]})), ja, knopf('btn ghost', U.nein, () => { urteilE.querySelectorAll('.tagname').forEach(b => b.setAttribute('aria-pressed', 'false')); m.replaceChildren(); if (S.h) zeigHinweise(m); }));
  m.replaceChildren(f); if (S.h) { const o = el('div'); zeigHinweise(o); m.append(...o.childNodes); } ja.focus({preventScroll: true}); sicht(f);
}
function urteil(p, m) {
  beginneUhr(); S.v++;
  if (p === S.r.x) { klang('stempel'); return geloest(); }
  S.falsch.add(p); merke(); klang('falsch'); zeigFalsch(); zaehl('falscher Verdacht', S.o.id);
  const v = S.r.v.find(v => !v[0].includes(p)), f = el('div', 'tagfalsch'); f.append(el('h3', '', U.falsch_h), el('p', '', setze(U.falsch, {F: S.L[p], E: grund(v)}))); m.replaceChildren(f); richte(stelle(v)); sicht(f);
}
function geloest() {
  S.sek += S.ab ? (Date.now() - S.ab) / 1000 : 0; S.ab = 0; S.ok = true; mem.kennt = 1; tipp.hidden = true;
  if (!S.u) { mem.e[S.wahl] = [S.v, S.h, Math.round(S.sek)]; delete mem.o[S.wahl]; sichere(); zeigKal(); }
  zaehl('gelöst', `${S.u ? 'Übung ' : ''}${S.o.id}, ${S.v}. Verdacht, ${S.h} Hinweise`); zeigErgebnis(true);
}
const ergebnis = ([v, h, s]) => setze(U.erg, {v: U.versuch[Math.min(v, 6)], z: s >= 3600 ? U.stunde : fuelle(U.minuten, {z: `${Math.floor(s / 60)}:${zwei(s % 60)}`, m: Math.floor(s / 60), s: s % 60}), h: h ? h > 1 ? fuelle(U.hilfe[2], {n: h}) : U.hilfe[1] : U.hilfe[0]});
function serie() { let n = 0, t = nummer(heute()); if (!mem.e[vonNr(t)]) t--; while (mem.e[vonNr(t)]) { n++; t--; } return n; }
function zeigErgebnis(frisch) {
  const r = S.r, X = S.L[r.x], z = leute.children[r.x], a = el('div', 'tagakte tagloes'), e = S.u ? [S.v, S.h, Math.round(S.sek)] : mem.e[S.wahl], ding = ['', '', ...S.o.d[r.d]];
  z.classList.add('gelogen'); z.append(el('span', 'tagstempel' + (frisch && !ruhig ? ' frisch' : ''), U.stempel));
  leute.querySelectorAll('.satz').forEach(b => { const [p, j] = b.dataset.k.split('.').map(Number); if (p === r.x && !stimmt(r.s[p][j])) b.classList.add('falsch'); });
  const kopf = el('h2', '', setze(U.gel_h, {F: X})), w = el('ul', 'taggrund_');
  r.v.slice(0, r.k).forEach(v => w.append(el('li', '', grund(v))));
  a.append(kopf, el('p', 'taggel', setze(U.gel_p, {t: uhr(r.t), F: X, wo: wo(r.r), D: ding})), el('h3', '', U.warum), w, el('p', '', setze(U.schluss, {F: X})));
  const erg = el('p', 'tagerg' + (frisch && !ruhig ? ' frisch' : ''), ergebnis(e)), n = S.u ? 0 : serie(); if (n > 1) erg.append(' ', el('b', '', fuelle(U.serie, {n}))); a.append(erg);
  const k = el('div', 'tagknopf'); k.append(knopf('btn ghost', U.abend, abend));
  if (!S.u) { const m = el('span', 'tagkopiert'); m.setAttribute('role', 'status'); k.append(knopf('btn', U.teilen, () => teile(e, m)), m); }
  if (S.wahl !== heute() && nummer(heute()) >= ANFANG) k.append(knopf('btn', U.heute, () => geh(heute())));
  a.append(k); if (!S.u) { const c = el('p', 'tagnaechst'), n = el('p', 'tagmorgen', U.morgen + DP); n.append(el('b', '', titel(vonNr(nummer(heute()) + 1)))); a.append(c, n); laufzeit(c); } urteilE.replaceChildren(a);
  const w2 = el('a', 'tagmehr'), bild2 = el('img'); w2.href = D.fall[0]; bild2.src = D.fall[1]; bild2.alt = ''; bild2.width = 800; bild2.height = 450; const w3 = el('span'); w3.append(el('span', '', U.mehr), el('b', '', D.fall[2])); w2.append(bild2, w3); w2.addEventListener('click', () => zaehl('zum Fall', l)); a.append(w2);
  S.rot = new Set(); S.an = new Set(); if (frisch) { kopf.tabIndex = -1; kopf.focus({preventScroll: true}); abend(); sicht(a); } else { S.wahr = true; S.fokus = []; }
}
const stimmt = s => { const w = S.r.w, p = S.r.x, k = s[0], n = (t, r) => w.filter(x => x[t] === r).length; return k === 'w' ? w[p][s[1]] === s[2] : k === 'a' ? w[p][s[1]] === s[2] && n(s[1], s[2]) === 1 : k === 's' ? w[p][s[1]] === s[3] && w[s[2]][s[1]] === s[3] : k === 'b' ? w[p][s[1]] === s[2] && w[p][s[1] + 1] === s[2] : k === 'i' ? w[p].every(x => x === s[1]) : k === 'n' ? !w[p].includes(s[1]) : k === 'x' ? w[p].every((x, t) => x !== w[s[1]][t]) : w[p][s[1]] === s[2] && n(s[1], s[2]) === s[3]; };
function abend() {   // der wahre Abend, Uhrzeit für Uhrzeit
  S.wahr = true; S.fokus = []; S.rot = new Set(); S.an = new Set(); S.t = 0; const lauf = S.lauf = {}; zeig();
  const ich = S, weiter = () => { if (S !== ich || S.lauf !== lauf || S.t >= S.o.uhr.length - 1) return; S.t++; klang('uhr'); zeig(); setTimeout(weiter, 1700); }; setTimeout(weiter, 1500);
}
async function teile(e, m) {
  const url = D.url + '#' + S.wahl, text = fuelle(U.teiltext, {nr: fuelle(U.nr, {n: S.nr}), titel: titel(S.wahl), bild: '🟥'.repeat(e[0] - 1) + '🟩' + (e[1] ? ' ' + '💡'.repeat(e[1]) : ''), erg: ergebnis(e), u: url}); zaehl('geteilt', l);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({text}); return; } catch (f) { if (f && f.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); m.textContent = U.kopiert; } catch (f) { m.textContent = text; }
}
let ticker = 0;
function laufzeit(c) {
  clearInterval(ticker); const zeige = () => { const j = new Date(), n = new Date(j.getFullYear(), j.getMonth(), j.getDate() + 1), m = Math.max(1, Math.ceil((n - j) / 6e4)); c.textContent = setze(U.naechstes, {h: Math.floor(m / 60), m: m % 60}).replace(/(\d) /g, '$1\u00a0'); }; zeige(); ticker = setInterval(() => { if (pruefeTag()) return; zeige(); }, 2e4);
}

/* ---------- Kalender ---------- */
const kal = q('#tagkal'); let monat = null;
function zeigKal() {
  if (!kal) return; const h = nummer(heute()); if (!monat) { const x = /^\d/.test(S.wahl) ? S.wahl : heute(); monat = x.slice(0, 7); }
  const [j, m] = monat.split('-').map(Number), erster = Date.UTC(j, m - 1, 1) / TAG, tage = new Date(Date.UTC(j, m, 0)).getUTCDate(), leer = (new Date(erster * TAG).getUTCDay() + 6) % 7;
  const kopf = el('div', 'kalkopf'), weiter = d => () => { const x = new Date(Date.UTC(j, m - 1 + d, 1)); monat = x.toISOString().slice(0, 7); zeigKal(); };
  const vor = knopf('', null, weiter(-1)), nach = knopf('', null, weiter(1)); vor.append(zeichen('caret-left')); vor.setAttribute('aria-label', U.vor); nach.append(zeichen('caret-right')); nach.setAttribute('aria-label', U.nach);
  vor.disabled = erster <= ANFANG; nach.disabled = erster + tage > h;
  kopf.append(vor, el('h3', '', new Date(j, m - 1, 1).toLocaleDateString(l, {month: 'long', year: 'numeric'})), nach);
  const t = el('div', 'kaltage'); for (let i = 0; i < 7; i++) { const x = new Date(2024, 0, 1 + i); t.append(el('span', 'wt', x.toLocaleDateString(l, {weekday: 'short'}).replace('.', '').slice(0, 3))); } for (let i = 0; i < leer; i++) t.append(el('span'));
  for (let i = 0; i < tage; i++) {
    const n = erster + i, s = vonNr(n); if (n < ANFANG || n > h) { t.append(el('span', 'zu', i + 1)); continue; }
    const ok = !!mem.e[s], b = knopf((ok ? 'ok' : '') + (n === h ? ' heute' : '') + (s === S.wahl ? ' hier' : ''), null, () => geh(s)); b.append(el('span', '', i + 1)); b.title = titel(s); b.setAttribute('aria-label', `${datum(s)}, ${b.title}, ${ok ? U.geloest : U.offen}`); t.append(b);
  }
  kal.replaceChildren(kopf, t); zeigListe();
}
/* Die letzten Rätsel mit ihrer Überschrift, neben dem Kalender; das von heute steht schon oben */
const liste = q('#tagliste'); let wieviele = 5;
function zeigListe() {
  if (!liste) return; const h = nummer(heute()) - 1, k = h - ANFANG + 1, z = el('ol'); if (k < 1) { liste.replaceChildren(); return; }
  for (let n = h; n > h - Math.min(k, wieviele); n--) {
    const s = vonNr(n), o = D.orte[(n + 3) % 7], a = el('a', (mem.e[s] ? 'ok' : '') + (s === S.wahl ? ' hier' : '')), [j, m, t] = s.split('-').map(Number), i = el('small', '', o.name); a.href = '#' + s;
    i.append(stufe(o)); a.append(el('time', '', new Date(j, m - 1, t).toLocaleDateString(l, {day: 'numeric', month: 'short'})), el('b', '', titel(s)), i); if (mem.e[s]) a.append(el('span', 'nurhoer', ', ' + U.geloest));
    a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); geh(s); }); const li = el('li'); li.append(a); z.append(li);
  }
  liste.replaceChildren(z); if (k > wieviele) liste.append(knopf('aeltere', U.aeltere, () => { const n = wieviele; wieviele += 10; zeigListe(); liste.querySelectorAll('a')[n].focus({preventScroll: true}); }));
}
function geh(wahl) { const h = wahl === heute() ? '' : '#' + wahl; history.replaceState(null, '', location.pathname + location.search + h); lade(wahl, true); }
document.querySelectorAll('[data-uebung]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); geh('uebung-' + a.dataset.uebung); }));
function start() {
  const h = decodeURIComponent(location.hash.slice(1)), jetzt = heute(), n = nummer(jetzt); let wahl = n < ANFANG ? 'uebung-' + ((new Date(n * TAG).getUTCDay() + 6) % 7 + 1) : jetzt;
  if (/^uebung-[1-7]$/.test(h)) wahl = h; else if (/^\d{4}-\d\d-\d\d$/.test(h) && !isNaN(nummer(h)) && nummer(h) >= ANFANG) { if (nummer(h) <= n) wahl = h; else setTimeout(() => { hoer.textContent = U.kommt; tipp.textContent = U.kommt; tipp.hidden = false; }, 600); }
  zeigTon(); lade(wahl, false);
}
addEventListener('hashchange', start);
let breite = 0; new ResizeObserver(() => { if (S && Math.abs(blatt.clientWidth - breite) > 4) { breite = blatt.clientWidth; passe(); zeig(); } }).observe(blatt);
// Um Mitternacht liegt ein neues Rätsel bereit: beim Zurückkommen auf die Seite nachladen, wenn das alte gelöst ist
let geladen = heute();
function pruefeTag() { const neu = heute(); if (!S || neu === geladen) return false; geladen = neu; const bearbeitet = S.an.size || S.v || S.h || S.verm.some(Boolean) || S.begonnen;
  if (!location.hash && (S.ok || !bearbeitet)) { start(); return true; } return false; }
document.addEventListener('visibilitychange', () => { if (!document.hidden) pruefeTag(); });
W.tagtest = {lade, setze, grund, stelle, titel, get S() { return S; }, hole};
start();
})();
