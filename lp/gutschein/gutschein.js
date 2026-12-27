/* Truth Files · Geschenkgutschein zeichnen (Geschenkseite und Generator teilen sich diese Datei).
   Alles entsteht auf einer Zeichenfläche, deshalb sehen Vorschau, Ausdruck, PDF und Bild in jedem Browser gleich aus.
   Maße in Zehntelmillimetern: Eine Seite ist 2100 × 2970 (A4). Nichts davon wird irgendwohin gesendet.
   schau: true lässt den Schriftzug „Muster“ weg (nur für die Ansicht auf der Geschenkseite, der Mustercode bleibt).
   Neue Vorlage: Eintrag in VORLAGEN mit seite() und front(), Name dafür in src/themen/6_geschenk.json und geschenk/gutschein/texte.js. */
window.TFGutschein = (() => {
'use strict';
const HIER = document.currentScript.src.replace(/[^/]*$/, ''), T = window.TFGTexte;
const B = 2100, H = 2970, MUSTER = 'TF-ABCD-EFGH-JKMN', ZIEL = 'https://truthfiles.app/einloesen/', ZIELKURZ = 'truthfiles.app/einloesen';
const MUSTERCODE = /^TF(-[A-HJKMNP-Z2-9]{4}){3}$/;
const TINTE = '#1d1611', ROT = '#8e1b1b', MESSING = '#c9a25c', CREME = '#f3e9d6';

/* ---------- Schriften und Bilder ---------- */
const F = { play: 'TFG Playfair', type: 'TFG Schreibmaschine', alt: 'TFG Alt', frak: 'TFG Fraktur', hand: 'TFG Hand', sans: 'TFG Inter' };
const ERSATZ = { play: 'Georgia,serif', type: '"Courier New",monospace', alt: 'Georgia,serif', frak: 'Georgia,serif', hand: 'cursive', sans: 'system-ui,sans-serif' };
const L1 = 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122', L2 = 'U+100-130,U+132-151,U+154-2BA,U+1E00-1EFF,U+20A0-20AB';
const P = '../fonts/', Q = '../../fonts/';
const SCHNITTE = [
  ['play', P + 'PlayfairDisplay-700-latin', 700, 'normal', L1], ['play', P + 'PlayfairDisplay-700-latin-ext', 700, 'normal', L2],
  ['play', P + 'PlayfairDisplay-900-latin', 900, 'normal', L1], ['play', P + 'PlayfairDisplay-900-latin-ext', 900, 'normal', L2],
  ['play', P + 'PlayfairDisplay-400i-latin', 400, 'italic', L1], ['play', P + 'PlayfairDisplay-400i-latin-ext', 400, 'italic', L2],
  ['type', P + 'SpecialElite-400-latin', 400, 'normal', L1], ['type', P + 'SpecialElite-400-latin-ext', 400, 'normal', L2],
  ['alt', 'oldstandard-Regular', 400, 'normal', L1 + ',' + L2], ['alt', 'oldstandard-Bold', 700, 'normal', L1 + ',' + L2], ['alt', 'oldstandard-Italic', 400, 'italic', L1 + ',' + L2],
  ['frak', Q + 'unifrakturcook-latin', 700, 'normal', L1], ['hand', Q + 'meaculpa-latin', 400, 'normal', L1],
  ['sans', P + 'Inter-600-latin', 600, 'normal', L1]];
let schriften = null;
const ladeSchriften = () => schriften = schriften || Promise.all(SCHNITTE.map(([f, d, w, s, u]) => {
  if (!window.FontFace) return null;
  const x = new FontFace(F[f], `url(${HIER}${d}.woff2) format('woff2')`, { weight: '' + w, style: s, unicodeRange: u }); document.fonts.add(x);
  return x.load().catch(() => null);   // fehlt eine Schrift, zeichnet die Ersatzschrift
}));
const bilder = {};
const bild = n => bilder[n] = bilder[n] || new Promise((ja, nein) => { const i = new Image(); i.onload = () => ja(i); i.onerror = () => { delete bilder[n]; nein(new Error('Bild ' + n)); }; i.src = HIER + n + '.webp'; });

/* ---------- Werkzeug ---------- */
const st = (c, f, s, w = 400, k = 'normal') => { c.font = `${k} ${w} ${s}px "${F[f]}",${ERSATZ[f]}`; };
const setze = (t, w) => t.replace(/\{(\w+)\}/g, (m, k) => w[k] == null ? '' : w[k]);
const gross = s => s.charAt(0).toUpperCase() + s.slice(1);
/** Eine Zeile, wird kleiner, bis sie passt. */
function zeile(c, t, x, y, o){
  let s = o.s; c.fillStyle = o.f || TINTE; c.textBaseline = 'alphabetic'; st(c, o.sch, s, o.w, o.k);
  const sp = o.sp || 0, breite = () => c.measureText(t).width + sp * (t.length - 1) * s;
  if (o.max) while (breite() > o.max && s > 12){ s *= Math.max(.6, Math.min(.98, o.max / breite())); st(c, o.sch, s, o.w, o.k); }
  const b = breite(), a = o.a || 'left', x0 = a === 'center' ? x - b / 2 : a === 'right' ? x - b : x;
  c.textAlign = 'left';
  if (sp){ let p = x0; for (const z of t){ c.fillText(z, p, y); p += c.measureText(z).width + sp * s; } } else c.fillText(t, x0, y);
  return { b, s, x: x0 };
}
function brich(c, t, max){
  const aus = [];
  for (const abs of String(t).split(/\n/)){
    let z = '';
    for (let w of abs.split(/ +/)){
      if (z && c.measureText(z + ' ' + w).width <= max){ z += ' ' + w; continue; }
      if (z){ aus.push(z); z = ''; }
      while (c.measureText(w).width > max && w.length > 1){ let n = w.length - 1; while (n > 1 && c.measureText(w.slice(0, n)).width > max) n--; aus.push(w.slice(0, n)); w = w.slice(n); }
      z = w;
    }
    aus.push(z);
  }
  return aus;
}
/** Absatz im Kasten: die größte Schrift zwischen o.min und o.s, mit der alles hineinpasst. Gibt die Unterkante zurück. */
function absatz(c, t, x, y, b, h, o){
  let s = o.s, L; const zh = o.zh || 1.36;
  for (;;){ st(c, o.sch, s, o.w, o.k); L = brich(c, t, b); if (L.length * s * zh <= h || s <= (o.min || 20)) break; s *= .96; }
  if (o.aus){   // gleich lange Zeilen: Breite verkleinern, solange die Zeilenzahl bleibt
    let lo = b * .5, hi = b; for (let i = 0; i < 9; i++){ const m = (lo + hi) / 2; brich(c, t, m).length > L.length ? lo = m : hi = m; } L = brich(c, t, hi);
  }
  const top = o.va === 'mitte' ? y + (h - L.length * s * zh) / 2 : o.va === 'unten' ? y + h - L.length * s * zh : y;
  c.fillStyle = o.f || TINTE; c.textBaseline = 'alphabetic'; c.textAlign = o.a || 'left';
  const ax = o.a === 'center' ? x + b / 2 : o.a === 'right' ? x + b : x;
  L.forEach((z, i) => c.fillText(z, ax, top + s * zh * i + s * (zh / 2 + .33)));
  c.textAlign = 'left';
  return { y: top + L.length * s * zh, top, s, n: L.length };
}
const strich = (c, x1, y1, x2, y2, f, w, dash) => { c.save(); c.strokeStyle = f; c.lineWidth = w; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); };
const kasten = (c, x, y, b, h, f, w, dash) => { c.save(); c.strokeStyle = f; c.lineWidth = w; if (dash) c.setLineDash(dash); c.strokeRect(x, y, b, h); c.restore(); };
/** Bild deckend in einen Kasten, mx/my = welcher Teil bleibt */
function decke(c, i, x, y, b, h, mx = .5, my = .5){ const f = b / h, W = i.naturalWidth, Z = i.naturalHeight; let w = W, z = W / f; if (z > Z){ z = Z; w = Z * f; } c.drawImage(i, (W - w) * mx, (Z - z) * my, w, z, x, y, b, h); }
function rad(n){ let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

function qr(c, d, x, y, g){
  const q = window.qrcode(0, 'M'); q.addData(d.muster ? 'https://truthfiles.app/' : ZIEL + '#' + d.code); q.make();
  const n = q.getModuleCount(), rand = g * .07, m = (g - 2 * rand) / n;
  c.fillStyle = '#fff'; c.fillRect(x, y, g, g); c.fillStyle = '#000';
  // je Zeile zusammenhängende Balken, damit beim Drucken keine Haarlinien entstehen
  for (let r = 0; r < n; r++) for (let s = 0; s < n; s++) if (q.isDark(r, s)){ let e = s; while (e + 1 < n && q.isDark(r, e + 1)) e++; c.fillRect(x + rand + s * m - .15, y + rand + r * m - .15, (e - s + 1) * m + .3, m + .3); s = e; }
  d.links.push({ x, y, b: g, h: g, m: c.getTransform() });
}
/** Der Code, immer gut lesbar und nie kleiner als nötig */
function code(c, d, x, y, max, o){ const r = zeile(c, d.code, x, y, { sch: 'type', s: 92, max, ...o }); d.texte.push({ t: d.code, x: r.x, y, s: r.s, b: r.b, m: c.getTransform() }); return r; }
function kreistext(c, t, x, y, r, von, o){
  c.save(); st(c, o.sch, o.s, o.w); c.fillStyle = o.f; c.textAlign = 'center'; c.textBaseline = 'middle';
  const sp = o.sp || 0, ges = [...t].reduce((a, z) => a + c.measureText(z).width + sp, 0); let w = von - (o.unten ? -1 : 1) * ges / r / 2;
  for (const z of t){ const b = (c.measureText(z).width + sp) / r, k = w + (o.unten ? -1 : 1) * b / 2; c.save(); c.translate(x + Math.cos(k) * r, y + Math.sin(k) * r); c.rotate(k + (o.unten ? -1 : 1) * Math.PI / 2); c.fillText(z, 0, 0); c.restore(); w += (o.unten ? -1 : 1) * b; }
  c.restore();
}
function stempel(c, d, x, y, r, f, dreh){
  const t = d.t; c.save(); c.translate(x, y); c.rotate(dreh); c.globalAlpha = .82; c.strokeStyle = f;
  c.lineWidth = r * .035; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.lineWidth = r * .018; c.beginPath(); c.arc(0, 0, r * .66, 0, 7); c.stroke();
  let s = r * .185; st(c, 'sans', s, 600); const b = c.measureText(t.tele.stempel.toUpperCase()).width + t.tele.stempel.length * s * .12; if (b > r * 4) s *= r * 4 / b;
  kreistext(c, t.tele.stempel.toUpperCase(), 0, 0, r * .83, -Math.PI / 2, { sch: 'sans', w: 600, s, f, sp: s * .12 });
  kreistext(c, '★', 0, 0, r * .83, Math.PI / 2, { sch: 'sans', s: r * .2, f, unten: true });
  zeile(c, d.tag, 0, r * .1, { sch: 'type', s: r * .3, f, a: 'center', max: r * 1.16 }); strich(c, -r * .58, -r * .24, r * .58, -r * .24, f, r * .018); strich(c, -r * .58, r * .24, r * .58, r * .24, f, r * .018);
  c.restore();
}
/** Siegel aus rotem Lack */
function siegel(c, x, y, r){
  const z = rad(77), n = 90, rr = []; for (let i = 0; i < n; i++) rr.push(1 + .05 * Math.sin(i / n * 6.283 * 3 + 1) + .035 * Math.sin(i / n * 6.283 * 7) + .012 * (z() - .5));
  const form = k => { c.beginPath(); rr.forEach((q, i) => { const w = i / n * Math.PI * 2; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(w) * r * q * k, y + Math.sin(w) * r * q * k); }); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(40,10,5,.45)'; c.shadowBlur = r * .16 * c.getTransform().a; c.shadowOffsetY = r * .07 * c.getTransform().a;
  let g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, '#d8453b'); g.addColorStop(.45, '#a51f1c'); g.addColorStop(1, '#64100f'); c.fillStyle = g; form(1); c.fill(); c.restore();
  c.save(); c.lineWidth = r * .05; c.strokeStyle = 'rgba(60,5,5,.55)'; c.beginPath(); c.arc(x, y, r * .7, 0, 7); c.stroke(); c.strokeStyle = 'rgba(255,170,150,.4)'; c.lineWidth = r * .025; c.beginPath(); c.arc(x, y + r * .03, r * .7, .3, 2.8); c.stroke();
  zeile(c, 'TF', x + r * .015, y + r * .29, { sch: 'play', w: 900, s: r * .8, f: 'rgba(255,175,155,.42)', a: 'center' }); zeile(c, 'TF', x, y + r * .265, { sch: 'play', w: 900, s: r * .8, f: '#5c0d0c', a: 'center' }); c.restore();
}
function marke(c, x, y, s, f, a){ const t = 'Truth Files'; st(c, 'play', s, 400, 'italic'); const w1 = c.measureText('Truth ').width; st(c, 'play', s, 900); const w2 = c.measureText('Files').width, x0 = a === 'center' ? x - (w1 + w2) / 2 : a === 'right' ? x - w1 - w2 : x; zeile(c, 'Truth', x0, y, { sch: 'play', k: 'italic', s, f }); zeile(c, 'Files', x0 + w1, y, { sch: 'play', w: 900, s, f: f === CREME ? '#d23b34' : ROT }); return t; }
function einloesen(c, d, x, y, b, o){ zeile(c, d.t.einloesen, x, y, { sch: o.sch, s: o.s * .82, f: o.f2, a: o.a, max: b }); zeile(c, ZIELKURZ, x, y + o.s * 1.3, { sch: o.sch, w: o.w || 700, s: o.s, f: o.f, a: o.a, max: b }); }

/* ---------- 1 · Das Gemälde ---------- */
const noir = {
  bilder: d => [d.motiv],
  grund(c){ c.fillStyle = '#0d0908'; c.fillRect(0, 0, B, H); },
  seite(c, d, m){
    this.grund(c); decke(c, m[0], 0, 0, B, 2020, .5, .3);
    let g = c.createLinearGradient(0, 0, 0, 2030); g.addColorStop(0, 'rgba(13,9,8,.9)'); g.addColorStop(.09, 'rgba(13,9,8,.62)'); g.addColorStop(.2, 'rgba(13,9,8,0)'); g.addColorStop(.5, 'rgba(13,9,8,0)'); g.addColorStop(.82, 'rgba(13,9,8,.82)'); g.addColorStop(1, '#0d0908'); c.fillStyle = g; c.fillRect(0, 0, B, 2030);
    kasten(c, 90, 90, B - 180, H - 180, 'rgba(201,162,92,.75)', 5);
    marke(c, 190, 260, 92, CREME); zeile(c, d.t.gutschein, B - 190, 255, { sch: 'type', s: 62, f: MESSING, a: 'right', max: 760 });
    const text = d.karte ? '' : d.gruss, u = text ? 1575 : 1800;
    zeile(c, d.anlass, 190, u - 300 + (text ? 0 : 20), { sch: 'type', s: 78, f: MESSING, max: 1720 });
    const n = absatz(c, d.fuer, 190, u - 270, 1720, 350, { sch: 'play', w: 900, s: 235, min: 90, zh: 1.04, f: '#fff6e4', va: 'mitte' });
    if (text) absatz(c, text, 190, u + 115, 1720, 300, { sch: 'play', k: 'italic', s: 76, min: 40, f: '#eadfcb' });
    if (text && d.von) zeile(c, d.von, 190, u + 495, { sch: 'type', s: 64, f: MESSING, max: 1720 });
    // Aktenzettel mit dem Code
    const y = 2200, h = 600; c.fillStyle = CREME; c.fillRect(170, y, B - 340, h); kasten(c, 195, y + 25, B - 390, h - 50, 'rgba(142,27,27,.6)', 4);
    qr(c, d, B - 170 - 505, y + 65, 440);
    zeile(c, d.faelle, 260, y + 160, { sch: 'alt', w: 700, s: 116, max: 1090 });
    code(c, d, 260, y + 310, 1090, { s: 104, f: ROT });
    einloesen(c, d, 260, y + 400, 1090, { sch: 'alt', s: 66, f: TINTE, f2: '#5a4836' });
    zeile(c, d.t.klein, B / 2, y + h - 48, { sch: 'alt', s: 38, f: '#5a4836', a: 'center', max: B - 460 }); return n;
  },
  front(c, d, m){
    this.grund(c); decke(c, m[0], 0, 0, B, 2350, .5, .3);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(13,9,8,.6)'); g.addColorStop(.14, 'rgba(13,9,8,0)'); g.addColorStop(.44, 'rgba(13,9,8,0)'); g.addColorStop(.71, 'rgba(13,9,8,.93)'); g.addColorStop(.78, '#0d0908'); c.fillStyle = g; c.fillRect(0, 0, B, H);
    kasten(c, 110, 110, B - 220, H - 220, 'rgba(201,162,92,.8)', 8); marke(c, B / 2, 2745, 110, CREME, 'center');
    zeile(c, d.anlass, B / 2, 2020, { sch: 'type', s: 120, f: MESSING, a: 'center', max: 1650 });
    absatz(c, d.fuer, 200, 2070, 1700, 540, { sch: 'play', w: 900, s: 300, min: 120, zh: 1.04, f: '#fff6e4', a: 'center', va: 'mitte', aus: 1 });
  },
  gruss: { f: '#fff6e4', f2: MESSING, sch: 'play', k: 'italic', rahmen(c){ kasten(c, 110, 110, B - 220, H - 220, 'rgba(201,162,92,.8)', 8); } }
};

/* ---------- 2 · Das Telegramm ---------- */
const PAPIER = '#fbf4e4', BLAU = '#2c4466';
const telegramm = {
  bilder: () => [],
  grund(c){ c.fillStyle = PAPIER; c.fillRect(0, 0, B, H); },
  streifen(c, t, y, h, l, max){
    // Schreibmaschinenstreifen, wie sie früher aufs Formular geklebt wurden
    let s = max, L; for (;;){ st(c, 'type', s); L = brich(c, t, 1600); if (L.length * s * 1.72 <= h || s < 34) break; s *= .96; }
    const z = rad(l + t.length + 3), zh = s * 1.72, y0 = y + (h - L.length * zh) / 2;
    L.forEach((q, i) => { st(c, 'type', s); const b = c.measureText(q).width + s * 1.1, x = 190 + z() * 26, yy = y0 + i * zh; c.save(); c.translate(x, yy + zh / 2); c.rotate((z() - .5) * .011);
      c.fillStyle = 'rgba(70,45,20,.2)'; c.fillRect(5, -s * .69 + 9, b, s * 1.42); c.fillStyle = '#fffdf6'; c.fillRect(0, -s * .69, b, s * 1.42); kasten(c, 0, -s * .69, b, s * 1.42, 'rgba(110,80,45,.38)', 2);
      c.fillStyle = '#1b1a22'; c.textBaseline = 'alphabetic'; c.fillText(q, s * .55, s * .3); c.restore(); });
  },
  kopf(c, d){
    const t = d.t.tele; kasten(c, 100, 100, B - 200, H - 200, BLAU, 9); kasten(c, 122, 122, B - 244, H - 244, BLAU, 3);
    zeile(c, t.kopf.toUpperCase(), 180, 340, { sch: 'alt', w: 700, s: 215, f: BLAU, sp: .05, max: 1240 }); zeile(c, d.t.archiv, 185, 435, { sch: 'alt', k: 'italic', s: 72, f: BLAU, max: 1200 });
    strich(c, 122, 500, B - 122, 500, BLAU, 5);
  },
  seite(c, d){
    const t = d.t.tele, w = { name: d.name, N: gross(d.dm), n: d.dm }; this.grund(c); this.kopf(c, d);
    // Formularfelder
    const feld = (x, y, b, l, v, o = {}) => { zeile(c, l, x, y + 52, { sch: 'alt', k: 'italic', s: 46, f: BLAU, max: b }); zeile(c, v, x, y + 142, { sch: 'type', s: 74, f: o.f || '#1b1a22', max: b }); };
    const inhalt = [d.karte ? '' : d.gruss, setze(t.zeile, w)].filter(Boolean).join(' STOP ').replace(/[¡¿]([^¡¿!?]*)[!?](?= STOP)/g, '$1').replace(/([.!?;:,])(?= STOP)/g, '').replace(/\s+/g, ' ');
    feld(185, 520, 820, t.an, d.name === d.t.name0 ? t.unb : d.name); feld(1070, 520, 400, t.am, d.tag); feld(1560, 520, 340, t.w, String(inhalt.split(' ').length));
    strich(c, 122, 700, B - 122, 700, BLAU, 3); strich(c, 1035, 500, 1035, 700, BLAU, 3); strich(c, 1525, 500, 1525, 880, BLAU, 3);
    feld(185, 705, 1280, t.von, d.vonRoh || t.unb); strich(c, 122, 880, B - 122, 880, BLAU, 5);
    c.save(); c.translate(1712, 795); c.rotate(-.045); zeile(c, t.dr.toUpperCase(), 0, 28, { sch: 'sans', w: 600, s: 76, sp: .06, f: ROT, a: 'center', max: 280 }); kasten(c, -160, -56, 320, 112, ROT, 6); c.restore();
    zeile(c, d.anlass, B / 2, 1005, { sch: 'alt', w: 700, s: 92, f: BLAU, a: 'center', max: 1700 });
    this.streifen(c, inhalt.toLocaleUpperCase(d.l).replace(/[“”„»«]/g, '"'), 1050, 960, 5, d.karte ? 132 : 92);
    // Abschnitt zum Einlösen
    const y = 2080; strich(c, 122, y, B - 122, y, BLAU, 6, [4, 18]); c.save(); c.lineCap = 'round'; c.restore();
    zeile(c, d.t.gutschein, 185, y + 120, { sch: 'alt', k: 'italic', s: 78, f: BLAU, max: 1100 }); zeile(c, d.faelle, 185, y + 255, { sch: 'alt', w: 700, s: 138, f: BLAU, max: 1170 });
    c.fillStyle = '#fffdf6'; c.fillRect(185, y + 310, 1180, 150); kasten(c, 185, y + 310, 1180, 150, BLAU, 4); code(c, d, 775, y + 420, 1090, { s: 112, f: '#1b1a22', a: 'center' });
    einloesen(c, d, 185, y + 550, 1170, { sch: 'alt', s: 72, f: BLAU, f2: BLAU }); qr(c, d, 1445, y + 110, 460);
    zeile(c, d.t.klein, B / 2, H - 165, { sch: 'alt', s: 42, f: BLAU, a: 'center', max: B - 330 });
    stempel(c, d, 1700, 300, 170, ROT, -.2);
  },
  front(c, d){
    this.grund(c); const r = 78; c.save();   // Luftpostrand
    c.beginPath(); c.rect(0, 0, B, H); c.rect(r + 40, r + 40, B - 2 * r - 80, H - 2 * r - 80); c.clip('evenodd');
    for (let i = -H; i < B + H; i += 330){ [[ROT, 0], [BLAU, 165]].forEach(([f, o]) => { c.fillStyle = f; c.beginPath(); c.moveTo(i + o, 0); c.lineTo(i + o + 95, 0); c.lineTo(i + o + 95 - H, H); c.lineTo(i + o - H, H); c.fill(); }); } c.restore();
    zeile(c, d.t.tele.kopf.toUpperCase(), B / 2, 620, { sch: 'alt', w: 700, s: 300, f: BLAU, sp: .05, a: 'center', max: 1640 }); strich(c, 240, 700, B - 240, 700, BLAU, 8);
    zeile(c, d.t.archiv, B / 2, 830, { sch: 'alt', k: 'italic', s: 112, f: BLAU, a: 'center', max: 1600 });
    zeile(c, d.t.tele.an, 330, 1450, { sch: 'alt', k: 'italic', s: 120, f: BLAU }); absatz(c, d.name === d.t.name0 ? d.t.tele.unb : d.name, 330, 1480, 1440, 420, { sch: 'type', s: 250, min: 110, zh: 1.15, f: '#1b1a22', va: 'mitte' });
    strich(c, 330, 1910, 1770, 1910, BLAU, 6); zeile(c, d.anlass, 330, 2090, { sch: 'type', s: 120, f: '#1b1a22', max: 1440 }); strich(c, 330, 2150, 1770, 2150, BLAU, 6);
    stempel(c, d, 1430, 2470, 270, ROT, -.24); c.save(); c.translate(620, 2480); c.rotate(-.06); zeile(c, d.t.tele.dr.toUpperCase(), 0, 48, { sch: 'sans', w: 600, s: 130, sp: .06, f: ROT, a: 'center', max: 480 }); kasten(c, -280, -100, 560, 200, ROT, 11); c.restore();
  },
  gruss: { f: '#1b1a22', f2: BLAU, sch: 'type', rahmen(c){ kasten(c, 110, 110, B - 220, H - 220, BLAU, 10); } }
};

/* ---------- 3 · Das Extrablatt ---------- */
const zeitung = {
  bilder: d => ['stich_' + d.motiv],
  grund(c){ c.fillStyle = '#fff'; c.fillRect(0, 0, B, H); },
  titel(c, d, y, s){ zeile(c, d.t.zeitung.kopf, B / 2, y, { sch: 'frak', w: 700, s, a: 'center', max: 1840 }); },
  seite(c, d, m){
    const z = d.t.zeitung, X = 120, W = B - 240; this.grund(c); this.titel(c, d, 370, 330);
    strich(c, X, 440, B - X, 440, TINTE, 10); strich(c, X, 456, B - X, 456, TINTE, 3); zeile(c, 'Truth Files', X, 516, { sch: 'alt', w: 700, s: 50 }); zeile(c, z.blatt, B / 2, 516, { sch: 'alt', k: 'italic', s: 52, a: 'center', max: 1000 }); zeile(c, d.tag, B - X, 516, { sch: 'alt', w: 700, s: 50, a: 'right' }); strich(c, X, 545, B - X, 545, TINTE, 3);
    const k = absatz(c, d.schlagzeile, X, 570, W, 460, { sch: 'play', w: 900, s: 262, min: 100, zh: 1.03, a: 'center', va: 'mitte', aus: 1 });
    absatz(c, d.unterzeile, X + 60, 1040, W - 120, 130, { sch: 'alt', k: 'italic', s: 84, min: 50, zh: 1.2, a: 'center', va: 'mitte', aus: 1 });
    c.drawImage(m[0], X, 1190, W, W * 860 / 1900); zeile(c, z.bild, B / 2, 2075, { sch: 'alt', k: 'italic', s: 50, a: 'center', max: W });
    strich(c, X, 2110, B - X, 2110, TINTE, 3);
    // Links der Artikel mit dem Gruß, rechts der Gutschein zum Ausschneiden
    const b = 850, y = 2150, u = H - 130; let yy = y;
    if (!d.karte && d.gruss){ zeile(c, d.anlass, X, y + 62, { sch: 'play', w: 900, s: 74, max: b }); const a = absatz(c, d.gruss, X, y + 90, b, d.vonRoh ? u - y - 175 : u - y - 100, { sch: 'alt', s: 66, min: 34, zh: 1.27 }); if (d.vonRoh) zeile(c, d.von, X, Math.min(u - 10, a.y + 72), { sch: 'alt', k: 'italic', s: 64, max: b }); }
    else absatz(c, setze(z.artikel, { n: d.dm }), X, yy, b, u - y, { sch: 'alt', s: 62, min: 34, zh: 1.27 });
    const gx = X + b + 60, gb = B - X - gx, gh = u - y; kasten(c, gx, y, gb, gh, TINTE, 6, [26, 16]); zeile(c, '✂', gx + 40, y + 24, { sch: 'sans', s: 76 });
    c.fillStyle = TINTE; zeile(c, d.t.gutschein, gx + gb / 2, y + 120, { sch: 'frak', w: 700, s: 118, a: 'center', max: gb - 160 }); zeile(c, d.faelle, gx + gb / 2, y + 210, { sch: 'alt', w: 700, s: 76, a: 'center', max: gb - 80 });
    strich(c, gx + 50, y + 240, gx + gb - 50, y + 240, TINTE, 3); qr(c, d, gx + 40, y + 262, 300); einloesen(c, d, gx + 365, y + 370, gb - 405, { sch: 'alt', s: 60, f: TINTE, f2: TINTE });
    code(c, d, gx + gb / 2, y + 625, gb - 70, { s: 92, a: 'center' }); 
    zeile(c, d.t.klein, B / 2, H - 72, { sch: 'alt', s: 40, a: 'center', max: W });
  },
  front(c, d, m){
    const X = 140, W = B - 280; this.grund(c); this.titel(c, d, 520, 440); strich(c, X, 610, B - X, 610, TINTE, 14); strich(c, X, 634, B - X, 634, TINTE, 5);
    zeile(c, d.anlass, X, 740, { sch: 'alt', w: 700, s: 92, max: 1100 }); zeile(c, d.tag, B - X, 740, { sch: 'alt', w: 700, s: 92, a: 'right' }); strich(c, X, 790, B - X, 790, TINTE, 5);
    absatz(c, d.schlagzeile, X, 830, W, 950, { sch: 'play', w: 900, s: 380, min: 150, zh: 1.03, a: 'center', va: 'mitte', aus: 1 }); c.drawImage(m[0], X, 1830, W, W * 860 / 1900);
    zeile(c, d.t.zeitung.bild, B / 2, 2790, { sch: 'alt', k: 'italic', s: 84, a: 'center', max: W });
  },
  gruss: { f: TINTE, f2: TINTE, sch: 'alt', rahmen(c){ strich(c, 200, 330, B - 200, 330, TINTE, 14); strich(c, 200, 354, B - 200, 354, TINTE, 5); strich(c, 200, H - 330, B - 200, H - 330, TINTE, 5); strich(c, 200, H - 306, B - 200, H - 306, TINTE, 14); } }
};

/* ---------- 4 · Die Ernennungsurkunde ---------- */
const urkunde = {
  bilder: () => [],
  grund(c){ c.fillStyle = '#fffefa'; c.fillRect(0, 0, B, H); },
  /** Linienmuster wie auf alten Wertpapieren */
  rosette(c, x, y, r, f, w, al, n = 14, za = 9){ c.save(); c.globalAlpha = al; c.strokeStyle = f; c.lineWidth = w; for (let k = 0; k < n; k++){ c.beginPath(); for (let i = 0; i <= 360; i++){ const a = i / 360 * Math.PI * 2, q = r * (.72 + .28 * Math.sin(a * za + k / n * Math.PI * 2) * Math.cos(a * 3)) ; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); } c.restore(); },
  rahmen(c){
    const a = 100, w = 110, band = (len, zeichne) => { const n = Math.round(len / 105), k = n * Math.PI * 2 / len; for (let p = 0; p < 7; p++){ c.beginPath(); for (let s = 0; s <= len; s += 7){ const v = Math.sin(s * k + p / 7 * Math.PI * 2) * (w / 2 - 8) * (.62 + .38 * Math.cos(s * k * .5)); zeichne(s, v); } c.stroke(); } };
    c.save(); c.lineWidth = 2.6; c.strokeStyle = ROT; const m = a + w / 2, lb = B - 2 * a - 2 * w, lh = H - 2 * a - 2 * w; let erst;
    const p = (x, y, s) => { c[s ? 'lineTo' : 'moveTo'](x, y); };
    band(lb, (s, v) => p(a + w + s, m + v, s)); band(lb, (s, v) => p(a + w + s, H - m + v, s)); band(lh, (s, v) => p(m + v, a + w + s, s)); band(lh, (s, v) => p(B - m + v, a + w + s, s)); c.restore();
    kasten(c, a, a, B - 2 * a, H - 2 * a, ROT, 8); kasten(c, a + w, a + w, B - 2 * a - 2 * w, H - 2 * a - 2 * w, ROT, 4); kasten(c, a + w + 20, a + w + 20, B - 2 * a - 2 * w - 40, H - 2 * a - 2 * w - 40, '#b48a3e', 3);
    [[m, m], [B - m, m], [m, H - m], [B - m, H - m]].forEach(([x, y]) => { c.fillStyle = '#fffefa'; c.fillRect(x - w / 2 - 3, y - w / 2 - 3, w + 6, w + 6); this.rosette(c, x, y, w / 2 + 14, ROT, 2.4, 1, 9, 8); });
  },
  seite(c, d){
    const t = d.t.urk, X = 290, W = B - 580, mit = !d.karte && d.gruss; this.grund(c); this.rosette(c, B / 2, 1180, 860, '#c9a25c', 2.6, .34, 22, 12); this.rahmen(c);
    zeile(c, d.t.archiv, B / 2, 345, { sch: 'alt', s: 66, a: 'center', sp: .08, max: W, f: '#5a4836' });
    zeile(c, t.kopf, B / 2, 600, { sch: 'play', w: 900, s: 270, a: 'center', max: W, f: ROT });
    c.fillStyle = '#b48a3e'; strich(c, B / 2 - 300, 672, B / 2 - 40, 672, '#b48a3e', 5); strich(c, B / 2 + 40, 672, B / 2 + 300, 672, '#b48a3e', 5); c.save(); c.translate(B / 2, 672); c.rotate(.785); c.fillRect(-14, -14, 28, 28); c.restore();
    absatz(c, t.s1, X, 720, W, 110, { sch: 'alt', k: 'italic', s: 80, a: 'center', min: 44, va: 'mitte' });
    absatz(c, d.name, X, 840, W, 330, { sch: 'play', w: 900, s: 240, min: 90, zh: 1.05, a: 'center', va: 'mitte', aus: 1 }); strich(c, X + 120, 1190, B - X - 120, 1190, '#b48a3e', 4);
    zeile(c, t.s2, B / 2, 1290, { sch: 'alt', k: 'italic', s: 80, a: 'center', max: W }); zeile(c, setze(t.s3, { n: d.dm }), B / 2, 1420, { sch: 'play', w: 700, s: 122, a: 'center', max: W });
    if (mit) absatz(c, d.gruss, X + 60, 1470, W - 120, 300, { sch: 'alt', k: 'italic', s: 68, min: 36, a: 'center', va: 'mitte', aus: 1 }); else absatz(c, t.s4, X + 60, 1470, W - 120, 300, { sch: 'alt', s: 64, min: 36, a: 'center', va: 'mitte', aus: 1 });
    // Unterschriften
    const uy = 1960, us = (x, n, l) => { zeile(c, n, x, uy - 24, { sch: 'hand', s: 150, a: 'center', max: 600, f: '#22305a' }); strich(c, x - 290, uy, x + 290, uy, TINTE, 3); zeile(c, l, x, uy + 58, { sch: 'alt', k: 'italic', s: 52, a: 'center', max: 580, f: '#5a4836' }); };
    us(600, d.vonRoh, d.vonRoh ? t.ueber : ''); us(B - 600, 'Clara', t.arch); siegel(c, B / 2, uy - 10, 150);
    zeile(c, d.anlass + ' · ' + d.tag, B / 2, uy + 235, { sch: 'alt', w: 700, s: 58, a: 'center', max: W });
    // Einlösen
    const y = 2240; c.fillStyle = '#fffefa'; c.fillRect(X - 20, y, W + 40, 420); kasten(c, X - 20, y, W + 40, 420, ROT, 5); qr(c, d, B - X - 375, y + 22, 376);
    zeile(c, d.t.gutschein, X + 40, y + 88, { sch: 'alt', k: 'italic', s: 66, f: ROT, max: 1000 }); code(c, d, X + 40, y + 205, 1040, { s: 104 }); einloesen(c, d, X + 40, y + 290, 1040, { sch: 'alt', s: 66, f: TINTE, f2: '#5a4836' });
    zeile(c, d.t.klein, B / 2, y + 465, { sch: 'alt', s: 38, a: 'center', max: W + 20, f: '#5a4836' });
  },
  front(c, d){
    const t = d.t.mappe; c.fillStyle = '#e2c88f'; c.fillRect(0, 0, B, H); c.fillStyle = '#d3b577'; c.fillRect(0, 0, 210, H); strich(c, 210, 0, 210, H, 'rgba(90,60,20,.45)', 6);   // Aktendeckel mit Rücken
    const z = rad(9); c.save(); for (let i = 0; i < 260; i++){ c.fillStyle = `rgba(110,75,30,${.05 + z() * .1})`; c.fillRect(z() * B, z() * H, 10 + z() * 34, 3); } c.restore();
    c.fillStyle = '#fffdf4'; c.fillRect(420, 480, 1460, 1130); kasten(c, 420, 480, 1460, 1130, 'rgba(90,60,20,.6)', 5); kasten(c, 450, 510, 1400, 1070, ROT, 7);
    zeile(c, t.akte, 1150, 760, { sch: 'play', w: 900, s: 230, a: 'center', f: ROT, max: 1260 }); strich(c, 540, 830, 1760, 830, ROT, 5);
    absatz(c, d.name, 530, 850, 1240, 470, { sch: 'type', s: 250, min: 100, zh: 1.12, a: 'center', va: 'mitte', aus: 1 }); strich(c, 540, 1340, 1760, 1340, 'rgba(90,60,20,.6)', 4); zeile(c, d.anlass, 1150, 1485, { sch: 'type', s: 112, a: 'center', max: 1220 });
    c.save(); c.translate(1150, 1960); c.rotate(-.09); c.globalAlpha = .85; const r = zeile(c, t.st.toUpperCase(), 0, 50, { sch: 'sans', w: 600, s: 148, sp: .05, f: ROT, a: 'center', max: 1300 }); kasten(c, -r.b / 2 - 60, -120, r.b + 120, 230, ROT, 13); c.restore();
    strich(c, 0, 2480, B, 2480, 'rgba(80,45,15,.35)', 34); strich(c, 0, 2470, B, 2470, '#8c2a22', 24); siegel(c, 1150, 2470, 230);
  },
  gruss: { f: TINTE, f2: ROT, sch: 'play', k: 'italic', rahmen(c){ kasten(c, 110, 110, B - 220, H - 220, ROT, 10); kasten(c, 140, 140, B - 280, H - 280, '#b48a3e', 5); } }
};
const VORLAGEN = { zeitung, noir, telegramm, urkunde };

/* ---------- Zusammensetzen ---------- */
const heute = l => { const d = new Date(), z = n => ('0' + n).slice(-2); return l === 'en' ? d.toLocaleDateString((navigator.language || '').startsWith('en') ? navigator.language : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : l === 'de' ? `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}` : `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}`; };
const datumText = (w, l) => { if (!w) return heute(l); const [j, m, t] = w.split('-').map(Number); if (!t) return heute(l); return l === 'en' ? new Date(j, m - 1, t).toLocaleDateString((navigator.language || '').startsWith('en') ? navigator.language : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : l === 'de' ? `${t}.${m}.${j}` : `${('0' + t).slice(-2)}/${('0' + m).slice(-2)}/${j}`; };
const mehrere = n => / (und|and|et|e|y|&|\+) |,/i.test(n);
/** Angaben prüfen und um alles ergänzen, was die Vorlagen brauchen */
function daten(e){
  const l = T[e.l] ? e.l : 'en', t = T[l], n = +e.n === 5 ? 5 : 3, sauber = (s, m) => String(s || '').replace(/[ \t]+/g, ' ').trim().slice(0, m);
  const a = t.a[e.anlass] || t.a.einfach, name = sauber(e.name, 60) || t.name0, von = sauber(e.von, 60), echt = MUSTERCODE.test(e.code || '') && e.code !== MUSTER;
  const wer = sauber(e.name, 60);
  return { l, t, n, dm: t.dm[n === 5 ? 1 : 0], name, von: von ? setze(t.von, { von }) : '', vonRoh: von, anlass: e.anlass === 'eigen' ? sauber(e.anlasstext, 50) || t.a.einfach[0] : a[0], unterzeile: a[1], gruss: e.text == null ? a[2] : String(e.text).trim().slice(0, 420),
    fuer: setze(t.fuer, { name }), schlagzeile: wer ? setze(mehrere(wer) ? t.zeitung.hm : t.zeitung.h, { name: wer }) : ({ de: 'Du übernimmst den Fall', en: 'You Take the Case', fr: 'Tu mènes l’enquête', it: 'Indaghi tu', es: 'Tú asumes el caso' })[l],
    faelle: setze(t.faelle, { n }), tag: datumText(e.datum, l), code: echt ? e.code : MUSTER, muster: !echt, schau: !!e.schau, motiv: ['london', 'zug', 'gasse', 'chicago'].includes(e.motiv) ? e.motiv : 'london', v: VORLAGEN[e.v] ? e.v : 'zeitung', format: e.format === 'karte' ? 'karte' : 'blatt', papier: e.papier === 'letter' ? 'letter' : 'a4', links: [], texte: [] };
}
function musterzeichen(c, d){ if (!d.muster || d.schau) return; c.save(); c.translate(B / 2, H * .47); c.rotate(-.62); c.globalAlpha = .2; zeile(c, d.t.muster.toUpperCase(), 0, 150, { sch: 'sans', w: 600, s: 480, sp: .08, f: '#d0302a', a: 'center', max: 2300 }); c.restore(); }
/** Innenseite links: der Gruß; steht auf dem Kopf im Druckbogen */
function gruss(c, d, V){
  const g = V.gruss; V.grund(c); g.rahmen(c); zeile(c, d.anlass, B / 2, 620, { sch: 'play', w: 900, s: 190, f: g.f2, a: 'center', max: 1600 });
  absatz(c, d.gruss, 270, 760, 1560, 1350, { sch: g.sch, k: g.k, s: 150, min: 70, zh: 1.42, f: g.f, a: 'center', va: 'mitte', aus: 1 }); if (d.von) zeile(c, d.von, B / 2, 2350, { sch: g.sch, k: g.k, s: 130, f: g.f2, a: 'center', max: 1560 });
}
function rueck(c, d, V, v){ if (v === 'urkunde'){ c.fillStyle = '#e2c88f'; c.fillRect(0, 0, B, H); } else V.grund(c); const hell = v === 'noir'; marke(c, B / 2, 1420, 190, hell ? CREME : TINTE, 'center'); zeile(c, d.t.spiel, B / 2, 1580, { sch: 'alt', k: 'italic', s: 96, a: 'center', max: 1600, f: hell ? MESSING : TINTE }); zeile(c, 'truthfiles.app', B / 2, 2680, { sch: 'alt', s: 96, a: 'center', f: hell ? MESSING : TINTE }); }

/** Zeichnet einen Bogen. breite = Bildpunkte in der Breite. nur = 'front' oder 'innen' für die Ansicht der Klappkarte. */
let nummer = 0;
async function zeichne(cv, e, breite, nur){
  const meine = cv._tfg = ++nummer, d = daten(e), V = VORLAGEN[d.v];
  const [m] = await Promise.all([Promise.all(V.bilder(d).map(n => bild(breite < 700 && V === noir ? n + '_k' : n))), ladeSchriften()]);
  if (cv._tfg !== meine) return null;   // inzwischen wurde etwas Neueres angefordert
  const letter = d.papier === 'letter' && !nur, BB = nur === 'innen' ? 2 * B : letter ? 2159 : B, HH = letter ? 2794 : H, k = breite / BB;
  cv.width = Math.round(breite); cv.height = Math.round(HH * k); const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high'; c.fillStyle = '#fff'; c.fillRect(0, 0, BB, HH);
  const karte = d.format === 'karte' || nur, feld = (f, x, y, s, um) => { c.save(); c.translate(x, y); if (um){ c.translate(B * s, H * s); c.rotate(Math.PI); } c.scale(s, s); c.beginPath(); c.rect(0, 0, B, H); c.clip(); f(); c.restore(); };
  const S = o => { V.seite(c, { ...d, karte: o }, m); musterzeichen(c, d); };
  if (nur === 'front') feld(() => V.front(c, d, m), 0, 0, 1);
  else if (nur === 'innen'){ feld(() => gruss(c, d, V), 0, 0, 1); feld(() => S(true), B, 0, 1); }
  else {
    const s = letter ? 2794 / H : 1; c.save(); c.translate((BB - B * s) / 2, 0); c.scale(s, s);
    if (!karte){
      // Weißer Rand rundum, weil Drucker nicht bis an die Kante drucken
      const r = d.v === 'noir' ? .945 : 1; feld(() => S(false), B * (1 - r) / 2, H * (1 - r) / 2, r);
    } else {
      // Ein Bogen, einseitig bedruckt, zweimal gefaltet: unten außen, oben auf dem Kopf innen
      feld(() => rueck(c, d, V, d.v), 0, H / 2, .5); feld(() => V.front(c, d, m), B / 2, H / 2, .5); feld(() => S(true), 0, 0, .5, true); feld(() => gruss(c, d, V), B / 2, 0, .5, true);
      [[B / 2, 0, B / 2, 45], [B / 2, H - 45, B / 2, H], [0, H / 2, 45, H / 2], [B - 45, H / 2, B, H / 2]].forEach(q => strich(c, ...q, '#999', 3));
    }
    c.restore();
  }
  d.px = k; return d;
}

/* ---------- Ausgabe ---------- */
const DPI = 300;
async function bogen(e){ const cv = document.createElement('canvas'), w = e.papier === 'letter' ? 8.5 : 210 / 25.4, d = await zeichne(cv, e, Math.round(w * DPI)); return { cv, d }; }
const alsJpg = (cv, q) => new Promise((ja, nein) => cv.toBlob(b => b ? ja(b) : nein(new Error('Bild')), 'image/jpeg', q));
async function jpg(e){ const { cv } = await bogen(e), b = await alsJpg(cv, .93); cv.width = 1; return b; }
/** PDF mit einer Seite: das Bild, darüber unsichtbar der Code zum Kopieren und ein Link auf dem QR-Code. */
async function pdf(e){
  const { cv, d } = await bogen(e), W = cv.width, Z = cv.height, roh = new Uint8Array(await (await alsJpg(cv, .93)).arrayBuffer()); cv.width = 1;
  const pw = d.papier === 'letter' ? 612 : 595.276, ph = d.papier === 'letter' ? 792 : 841.89, f = pw / W, r = x => (Math.round(x * 1000) / 1000).toString(), teile = [], enc = new TextEncoder(), lage = []; let pos = 0;
  const dazu = x => { const b = typeof x === 'string' ? enc.encode(x) : x; teile.push(b); pos += b.length; }, obj = (n, x) => { lage[n] = pos; dazu(`${n} 0 obj\n${x}\nendobj\n`); };
  const p = (m, x, y) => [(m.a * x + m.c * y + m.e) * f, ph - (m.b * x + m.d * y + m.f) * f];
  let text = ''; for (const t of d.texte){ const [x, y] = p(t.m, t.x, t.y), s = Math.hypot(t.m.a, t.m.b) * f, cs = Math.sign(t.m.a) || 1; text += `BT 3 Tr /F1 ${r(t.s * s)} Tf ${cs} 0 0 ${cs} ${r(x)} ${r(y)} Tm (${t.t}) Tj ET\n`; }
  const inhalt = `q ${r(pw)} 0 0 ${r(ph)} 0 0 cm /B Do Q\n${text}`, anm = d.links.map(q => { const a = p(q.m, q.x, q.y), b = p(q.m, q.x + q.b, q.y + q.h); return `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])].map(r).join(' ')}]/A<</S/URI/URI(${d.muster ? 'https://truthfiles.app/' : ZIEL + '#' + d.code})>>>>`; }).join('');
  dazu('%PDF-1.4\n'); dazu(new Uint8Array([37, 226, 227, 207, 211, 10])); obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${r(pw)} ${r(ph)}]/Resources<</XObject<</B 4 0 R>>/Font<</F1 6 0 R>>>>/Contents 5 0 R/Annots[${anm}]>>`);
  lage[4] = pos; dazu(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${W}/Height ${Z}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${roh.length}>>\nstream\n`); dazu(roh); dazu('\nendstream\nendobj\n');
  obj(5, `<</Length ${inhalt.length}>>\nstream\n${inhalt}\nendstream`); obj(6, '<</Type/Font/Subtype/Type1/BaseFont/Courier>>'); obj(7, '<</Title(Truth Files)/Producer(truthfiles.app)>>');
  const x = pos; dazu('xref\n0 8\n0000000000 65535 f \n' + lage.slice(1).map(o => ('0000000000' + o).slice(-10) + ' 00000 n \n').join('') + `trailer\n<</Size 8/Root 1 0 R/Info 7 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(teile, { type: 'application/pdf' });
}
/** Eingetippten Code in die feste Schreibweise bringen; leer, wenn er nicht stimmen kann */
function codeAus(s){ let z = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (z.length === 14 && z.startsWith('TF')) z = z.slice(2); z = 'TF-' + (z.match(/.{1,4}/g) || []).join('-'); return MUSTERCODE.test(z) ? z : ''; }
return { zeichne, pdf, jpg, daten, codeAus, MUSTER, VORLAGEN: Object.keys(VORLAGEN), MOTIVE: ['london', 'zug', 'gasse', 'chicago'], ANLAESSE: Object.keys(T.de.a) };
})();
