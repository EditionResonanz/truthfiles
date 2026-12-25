/* Ermittlungstafel zum Selberbauen (Themenseite „tafel“, tools/themen.py). Alles läuft im Browser: Eigene Fotos und die Tafel verlassen das Gerät nicht.
   Zustand Z = {w,h,i:[{id,t,b,q,x,y,s,r,c,text}],f:[{a,b,text}]}; t: p Bild, n Zettel, h Überschrift; x,y ist die Mitte in Tafelmaßen.
   Dieselbe Umbruch- und Maßfunktion (mass) gilt für Bildschirm und Bilddatei, deshalb sieht die Datei aus wie die Tafel. */
(() => {
'use strict';
const D = JSON.parse(document.getElementById('tafel-daten').textContent), U = D.ui, R = D.r, $ = s => document.querySelector(s);
const rahmen = $('#tafel'), brett = $('#brett'), leiste = $('#auswahl'), wahl = $('#sammlung'), meldung = $('#tmeldung'), feld = $('#ttext');
const NS = 'http://www.w3.org/2000/svg', KEY = 'tf_tafel', FARBEN = ['#efe2c3', '#d9b566', '#b9c7bd'];
const TYPE = "'Special Elite','Courier New',monospace", SERIF = "'Playfair Display',Georgia,serif";
const BILDER = { p: 14, d: 8, o: 6 };
const bekannt = b => /^[pdo]\d+$/.test(b) && +b.slice(1) >= 1 && +b.slice(1) <= BILDER[b[0]];
const eigen = b => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(b);
const quelle = b => bekannt(b) ? R + 'lp/tafel/' + b + '.webp' : b;
let Z, an = null, fadenAn = null, fadenModus = false, zurueck = [], k = 1, svg, tid;
const mc = document.createElement('canvas').getContext('2d');
const klemm = (v, a, b) => Math.max(a, Math.min(b, v)), neueId = () => 'i' + Math.random().toString(36).slice(2, 9);

/* ---------- Maße ---------- */
function umbruch(text, font, breite){
  mc.font = font; const L = [];
  for (const abs of String(text || '').split('\n')){
    let z = '';
    for (let w of abs.split(' ')){
      while (mc.measureText(w).width > breite){ let n = w.length; while (n > 1 && mc.measureText(w.slice(0, n)).width > breite) n--; if (z){ L.push(z); z = ''; } L.push(w.slice(0, n)); w = w.slice(n); }
      const t = z ? z + ' ' + w : w; if (mc.measureText(t).width > breite){ L.push(z); z = w; } else z = t;
    }
    L.push(z);
  }
  return text ? L : [];
}
function mass(o){
  const s = o.s || 1;
  if (o.t === 'p'){ const b = o.b && o.b[0] === 'o' && bekannt(o.b) ? 264 : 190, font = `19px ${TYPE}`, L = umbruch(o.text, font, b - 24), ih = (b - 20) * o.q; return { s, b, h: 10 + ih + (L.length ? 9 + L.length * 23 : 0) + 13, L, font, ih, zh: 23, ty: 10 + ih + 9 }; }
  if (o.t === 'h'){ const font = `900 36px ${SERIF}`, L = umbruch(o.text || U.titelleer, font, 560); mc.font = font; return { s, b: Math.max(120, ...L.map(x => mc.measureText(x).width)) + 44, h: L.length * 42 + 38, L, font, zh: 42, ty: 25 }; }
  const font = `20px ${TYPE}`, L = umbruch(o.text, font, 176); return { s, b: 208, h: Math.max(3, L.length) * 25 + 40, L, font, zh: 25, ty: 24 };
}
const nadel = o => { const m = mass(o), w = o.r * Math.PI / 180, y = (-m.h / 2 + 9) * m.s; return [o.x - Math.sin(w) * y, o.y + Math.cos(w) * y]; };
const bogen = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + Math.min(46, d * .09)]; };

/* ---------- Zustand ---------- */
const abzug = () => JSON.stringify(Z);
function merke(){ const s = abzug(); if (zurueck[zurueck.length - 1] !== s){ zurueck.push(s); if (zurueck.length > 60) zurueck.shift(); } $('[data-tu=zurueck]').disabled = false; }
function sichern(){ clearTimeout(tid); tid = setTimeout(jetztSichern, 250); }
function jetztSichern(){ clearTimeout(tid); try { localStorage.setItem(KEY, abzug()); } catch (e) { sag(U.voll); } }
addEventListener('pagehide', () => Z && jetztSichern());
/* Nur bekannte Felder übernehmen: So kann eine fremde Datei nichts einschleusen */
function pruefe(z){
  if (!z || !Array.isArray(z.i) || !Array.isArray(z.f)) return null;
  const hoch = z.h > z.w, w = hoch ? 900 : 1600, h = hoch ? 1200 : 900, zahl = (v, a, b, n) => Number.isFinite(+v) ? klemm(+v, a, b) : n;
  const i = z.i.slice(0, 200).filter(o => o && ['p', 'n', 'h'].includes(o.t) && (o.t !== 'p' || bekannt(String(o.b)) || eigen(String(o.b)))).map(o => ({ id: /^\w{1,12}$/.test(o.id) ? o.id : neueId(), t: o.t, ...(o.t === 'p' ? { b: String(o.b), q: zahl(o.q, .3, 2.5, 1) } : {}), x: zahl(o.x, 0, w, w / 2), y: zahl(o.y, 0, h, h / 2), s: zahl(o.s, .5, 2.2, 1), r: zahl(o.r, -180, 180, 0), c: zahl(o.c, 0, 2, 0) | 0, text: String(o.text || '').slice(0, 400) }));
  const ids = new Set(i.map(o => o.id));
  return { w, h, i, f: z.f.slice(0, 400).filter(x => x && ids.has(x.a) && ids.has(x.b) && x.a !== x.b).map(x => ({ a: x.a, b: x.b, text: String(x.text || '').slice(0, 60) })) };
}
const leer = () => innerWidth < 700 ? { w: 900, h: 1200, i: [], f: [] } : { w: 1600, h: 900, i: [], f: [] };
function beispiel(){
  const hoch = innerWidth < 700, z = leer();
  z.i = D.beispiel.map((o, n) => ({ id: 'b' + n, t: o.t, b: o.b, q: o.b ? (o.b[0] === 'o' ? 2 / 3 : o.b[0] === 'd' ? 1 : 440 / 360) : undefined, x: (hoch ? o.h : o.q)[0], y: (hoch ? o.h : o.q)[1], s: (hoch ? o.h : o.q)[2] || 1, r: o.r || 0, c: o.c || 0, text: o.text }));
  z.f = D.faeden.map(f => ({ a: 'b' + f[0], b: 'b' + f[1], text: f[2] || '' })); return z;
}

/* ---------- Zeichnen auf dem Bildschirm ---------- */
const el = (n, a = {}) => { const x = document.createElementNS(NS, n); for (const j in a) x.setAttribute(j, a[j]); return x; };
function groesse(){ k = rahmen.clientWidth / Z.w; rahmen.style.height = Z.h * k + 'px'; brett.style.cssText = `width:${Z.w}px;height:${Z.h}px;transform:scale(${k})`; }
function male(){
  groesse(); const da = new Map([...brett.querySelectorAll('.ding')].map(x => [x.dataset.id, x]));
  Z.i.forEach((o, n) => {
    let d = da.get(o.id); da.delete(o.id);
    if (!d){ d = document.createElement('div'); d.dataset.id = o.id; d.tabIndex = 0; d.setAttribute('role', 'button'); if (o.t === 'p'){ const b = new Image(); b.alt = ''; b.draggable = false; b.src = quelle(o.b); d.append(b); } d.append(document.createElement('span')); brett.insertBefore(d, svg); }
    const m = mass(o), t = d.lastElementChild; d.className = `ding ${o.t} c${o.c || 0}` + (an === o.id ? ' an' : '') + (fadenAn === o.id ? ' start' : '');
    d.style.cssText = `width:${m.b}px;height:${m.h}px;left:${o.x - m.b / 2}px;top:${o.y - m.h / 2}px;transform:rotate(${o.r}deg) scale(${m.s});z-index:${n + 1}`;
    if (o.t === 'p') d.firstElementChild.style.height = m.ih + 'px';
    t.style.cssText = `top:${m.ty}px;font:${m.font};line-height:${m.zh}px`; t.textContent = m.L.join('\n');
    d.setAttribute('aria-label', (o.text || (o.t === 'p' ? U.bildname : U.zettelleer)).replace(/\n/g, ' '));
  });
  da.forEach(x => x.remove()); faeden();
}
function faeden(ziel){
  svg.setAttribute('viewBox', `0 0 ${Z.w} ${Z.h}`); svg.replaceChildren(); const by = new Map(Z.i.map(o => [o.id, o]));
  Z.f.forEach((f, n) => {
    const p = nadel(by.get(f.a)), q = nadel(by.get(f.b)), m = bogen(p, q), d = `M${p} Q${m} ${q}`, g = el('g', { class: 'faden' + (an === 'f' + n ? ' an' : ''), 'data-f': n, tabindex: 0, role: 'button', 'aria-label': U.faden + (f.text ? ': ' + f.text : '') });
    g.append(el('path', { d, class: 'griff' }), el('path', { d, class: 'schatten' }), el('path', { d, class: 'schnur' }));
    if (f.text){ mc.font = `18px ${TYPE}`; const b = mc.measureText(f.text).width + 18, x = (p[0] + 2 * m[0] + q[0]) / 4, y = (p[1] + 2 * m[1] + q[1]) / 4; g.append(el('rect', { x: x - b / 2, y: y - 14, width: b, height: 28 })); const t = el('text', { x, y: y + 6 }); t.textContent = f.text; g.append(t); }
    svg.append(g);
  });
  if (ziel) svg.append(el('path', { d: `M${ziel[0]} L${ziel[1]}`, class: 'schnur neu' }));
  Z.i.forEach(o => { const [x, y] = nadel(o), g = el('g', { class: 'nadel', 'data-n': o.id }); g.append(el('circle', { cx: x, cy: y, r: Math.max(20, 15 / k), class: 'griff' }), el('circle', { cx: x + 2, cy: y + 4, r: 9, class: 'nsch' }), el('circle', { cx: x, cy: y, r: 9, class: 'nk' }), el('circle', { cx: x - 3, cy: y - 3, r: 2.6, class: 'nl' })); svg.append(g); });
}
function sag(t){ meldung.textContent = t || ''; }
function hinweis(){ sag(fadenModus ? (fadenAn ? U.h_faden2 : U.h_faden1) : an ? '' : Z.i.length ? U.h_leer : U.h_start); }
function waehle(id, zeig){
  an = id; const f = id && /^f\d+$/.test(id) ? Z.f[+id.slice(1)] : null, o = id && !f ? Z.i.find(x => x.id === id) : null;
  leiste.hidden = !(o || f); leiste.dataset.art = f ? 'f' : o ? o.t : '';
  if (o || f){ feld.value = (f || o).text || ''; feld.maxLength = f ? 60 : 400; $('#ttextname').textContent = f ? U.fadentext : U.text; const r = leiste.getBoundingClientRect(); if (zeig && r.bottom > innerHeight) leiste.scrollIntoView({ block: 'nearest' }); }
  hinweis(); male();
}
const dran = () => an && (/^f\d+$/.test(an) ? Z.f[+an.slice(1)] : Z.i.find(o => o.id === an));

/* ---------- Bedienen ---------- */
function verbinde(a, b){ if (!a || !b || a === b) return; const n = Z.f.findIndex(f => (f.a === a && f.b === b) || (f.a === b && f.b === a)); if (n >= 0) return waehle('f' + n); merke(); Z.f.push({ a, b, text: '' }); sichern(); male(); }
function modus(x){ fadenModus = x; fadenAn = null; $('[data-tu=faden]').setAttribute('aria-pressed', x); rahmen.classList.toggle('fadenmodus', x); }
function tippe(id){ if (!fadenModus) return waehle(id, true); if (!fadenAn){ fadenAn = id; male(); return hinweis(); } if (fadenAn !== id) verbinde(fadenAn, id); modus(false); waehle(null); }
const ort = e => { const r = rahmen.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
rahmen.addEventListener('pointerdown', e => {
  if (e.button) return; const n = e.target.closest('[data-n]'), d = e.target.closest('.ding'), f = e.target.closest('.faden');
  if (!n && !d) { if (f) waehle('f' + f.dataset.f, true); else if (!fadenModus) waehle(null); return; }
  const id = n ? n.dataset.n : d.dataset.id, o = Z.i.find(x => x.id === id), s = ort(e), x0 = o.x, y0 = o.y; let zog = false; const pid = e.pointerId;
  if (e.pointerType === 'mouse') e.preventDefault();
  const zug = ev => { if (ev.pointerId !== pid) return; const p = ort(ev); if (!zog && Math.hypot(p[0] - s[0], p[1] - s[1]) * k < 5) return;
    if (!zog){ zog = true; if (!n){ merke(); if (!fadenModus) { an = id; leiste.hidden = true; } } rahmen.classList.add('zieht'); }
    if (n) return faeden([nadel(o), p]); o.x = klemm(x0 + p[0] - s[0], 20, Z.w - 20); o.y = klemm(y0 + p[1] - s[1], 20, Z.h - 20); male(); };
  const los = ev => { if (ev.pointerId !== pid) return; removeEventListener('pointermove', zug); removeEventListener('pointerup', los); removeEventListener('pointercancel', los); rahmen.classList.remove('zieht');
    if (!zog){ if (ev.type === 'pointerup'){ tippe(id); const q = brett.querySelector(`[data-id="${id}"]`); if (q) q.focus({ preventScroll: true }); } return; }
    if (n){ const p = ort(ev), z = ev.type === 'pointerup' && [...Z.i].reverse().find(x => { if (x.id === id) return false; const m = mass(x), w = -x.r * Math.PI / 180, dx = p[0] - x.x, dy = p[1] - x.y; return Math.abs(dx * Math.cos(w) - dy * Math.sin(w)) < m.b * m.s / 2 + 8 && Math.abs(dx * Math.sin(w) + dy * Math.cos(w)) < m.h * m.s / 2 + 8; }); if (z) verbinde(id, z.id); else faeden(); return; }
    sichern(); if (!fadenModus) waehle(id); };
  addEventListener('pointermove', zug); addEventListener('pointerup', los); addEventListener('pointercancel', los);
});
rahmen.addEventListener('keydown', e => {
  const d = e.target.closest('.ding'), f = e.target.closest('.faden'); if (!d && !f) return; const id = d ? d.dataset.id : 'f' + f.dataset.f;
  const w = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
  if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if (d) tippe(id); else waehle(id); if (!leiste.hidden) feld.focus(); }
  else if (w && d){ e.preventDefault(); const o = Z.i.find(x => x.id === id); if (!e.repeat) merke(); o.x = klemm(o.x + w[0], 20, Z.w - 20); o.y = klemm(o.y + w[1], 20, Z.h - 20); sichern(); male(); }
  else if (e.key === 'Delete' || e.key === 'Backspace'){ e.preventDefault(); an = id; TU.weg(); }
  else if (e.key === 'Escape'){ modus(false); waehle(null); }
});
let altText = null;
feld.addEventListener('focus', () => { altText = abzug(); });
feld.addEventListener('input', () => { const o = dran(); if (!o) return; if (altText){ zurueck.push(altText); altText = null; $('[data-tu=zurueck]').disabled = false; } o.text = feld.value; sichern(); male(); });
feld.addEventListener('blur', () => { altText = null; });

let versatz = 0;
function dazu(o){ merke(); versatz = (versatz + 1) % 9; const n = { id: neueId(), s: 1, r: Math.round((Math.random() * 7 - 3.5) * 10) / 10, c: 0, text: '', x: Z.w * (.32 + .18 * (versatz % 3)), y: Z.h * (.3 + .17 * Math.floor(versatz / 3)), ...o }; Z.i.push(n); sichern(); waehle(n.id, true); return n; }
function zeigeBrett(){ const r = rahmen.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .6) rahmen.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
async function foto(datei){
  try { const u = URL.createObjectURL(datei), b = new Image(); b.src = u; await b.decode(); const f = Math.min(1, 520 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(b.naturalWidth * f); c.height = Math.round(b.naturalHeight * f); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    dazu({ t: 'p', b: c.toDataURL('image/jpeg', .82), q: klemm(c.height / c.width, .3, 2.5) }); }
  catch (e) { sag(U.fotofehler); }
}
$('#tfoto').addEventListener('change', async e => { const L = [...e.target.files]; e.target.value = ''; for (const d of L) await foto(d); zeigeBrett(); });
$('#tdatei').addEventListener('change', async e => { const d = e.target.files[0]; e.target.value = ''; if (!d) return; try { const z = pruefe(JSON.parse(await d.text())); if (!z) throw 0; merke(); Z = z; jetztSichern(); waehle(null); sag(U.geoeffnet); } catch (x) { sag(U.dateifehler); } });
wahl.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (!b) return; const n = b.dataset.b; dazu({ t: 'p', b: n, q: n[0] === 'o' ? 2 / 3 : n[0] === 'd' ? 1 : 440 / 360 }); oeffne(null); zeigeBrett(); });
function oeffne(art){ const auf = art && (wahl.hidden || wahl.dataset.art !== art); wahl.hidden = !auf; wahl.dataset.art = auf ? art : ''; document.querySelectorAll('[data-tu=personen],[data-tu=dinge]').forEach(b => b.setAttribute('aria-expanded', !!auf && b.dataset.tu === art));
  if (auf){ wahl.replaceChildren(...(art === 'personen' ? ['p'] : ['d', 'o']).flatMap(a => Array.from({ length: BILDER[a] }, (_, n) => { const b = document.createElement('button'), i = new Image(); b.type = 'button'; b.dataset.b = a + (n + 1); b.setAttribute('aria-label', U.nimm + ' ' + (n + 1)); i.alt = ''; i.src = quelle(a + (n + 1)); b.append(i); return b; }))); } }

/* ---------- Bilddatei und Druck ---------- */
const lade = u => new Promise(f => { const b = new Image(); b.onload = () => f(b); b.onerror = () => f(null); b.src = u; });
async function leinwand(f = 2){
  await document.fonts.load(`19px ${TYPE}`); await document.fonts.load(`900 36px ${SERIF}`);
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Z.w * f; c.height = Z.h * f; x.scale(f, f);
  const [kork, ...B] = await Promise.all([lade(R + 'lp/tafel/kork.webp'), ...Z.i.map(o => o.t === 'p' ? lade(quelle(o.b)) : null)]);
  if (kork){ x.fillStyle = x.createPattern(kork, 'repeat'); } else x.fillStyle = '#5d4127'; x.fillRect(0, 0, Z.w, Z.h);
  const g = x.createRadialGradient(Z.w * .5, Z.h * .36, Z.h * .15, Z.w * .5, Z.h * .5, Math.max(Z.w, Z.h) * .68); g.addColorStop(0, 'rgba(255,214,150,.13)'); g.addColorStop(.45, 'rgba(20,11,6,.18)'); g.addColorStop(1, 'rgba(9,6,4,.78)'); x.fillStyle = g; x.fillRect(0, 0, Z.w, Z.h);
  Z.i.forEach((o, n) => {
    const m = mass(o); x.save(); x.translate(o.x, o.y); x.rotate(o.r * Math.PI / 180); x.scale(m.s, m.s); x.translate(-m.b / 2, -m.h / 2);
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 16 * f; x.shadowOffsetY = 7 * f; x.fillStyle = o.t === 'n' ? FARBEN[o.c || 0] : '#efe6d2'; x.fillRect(0, 0, m.b, m.h); x.shadowColor = 'transparent';
    if (o.t === 'p' && B[n]){ const b = B[n], zw = m.b - 20, zh = m.ih, v = Math.max(zw / b.naturalWidth, zh / b.naturalHeight), sw = zw / v, sh = zh / v; x.drawImage(b, (b.naturalWidth - sw) / 2, (b.naturalHeight - sh) / 2, sw, sh, 10, 10, zw, zh); }
    x.fillStyle = '#21170f'; x.font = m.font; x.textBaseline = 'middle'; x.textAlign = o.t === 'n' ? 'left' : 'center'; m.L.forEach((t, z) => x.fillText(t, o.t === 'n' ? 16 : m.b / 2, m.ty + z * m.zh + m.zh / 2)); x.restore();
  });
  const by = new Map(Z.i.map(o => [o.id, o])); x.lineCap = 'round';
  Z.f.forEach(a => { const p = nadel(by.get(a.a)), q = nadel(by.get(a.b)), m = bogen(p, q), zug = (dy, w, s) => { x.beginPath(); x.moveTo(p[0], p[1] + dy); x.quadraticCurveTo(m[0], m[1] + dy, q[0], q[1] + dy); x.lineWidth = w; x.strokeStyle = s; x.stroke(); }; zug(6, 4, 'rgba(0,0,0,.35)'); zug(0, 3.6, '#b3201f');
    if (a.text){ x.font = `18px ${TYPE}`; const b = x.measureText(a.text).width + 18, X = (p[0] + 2 * m[0] + q[0]) / 4, Y = (p[1] + 2 * m[1] + q[1]) / 4; x.fillStyle = '#efe6d2'; x.fillRect(X - b / 2, Y - 14, b, 28); x.fillStyle = '#7c1414'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a.text, X, Y + 1); } });
  Z.i.forEach(o => { const [X, Y] = nadel(o), kreis = (a, b, r, s) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = s; x.fill(); }; kreis(X + 2, Y + 4, 9, 'rgba(0,0,0,.45)'); kreis(X, Y, 9, '#c4302b'); kreis(X - 3, Y - 3, 2.6, 'rgba(255,255,255,.75)'); });
  x.font = `17px ${TYPE}`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.fillStyle = 'rgba(238,228,210,.72)'; x.fillText('truthfiles.app', Z.w - 18, Z.h - 16); return c;
}
const blob = c => new Promise(f => c.toBlob(f, 'image/png'));
function herunter(b, name){ const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
const TU = {
  personen: () => oeffne('personen'), dinge: () => oeffne('dinge'), foto: () => $('#tfoto').click(), datei: () => $('#tdatei').click(),
  notiz: () => { dazu({ t: 'n' }); zeigeBrett(); feld.focus({ preventScroll: true }); }, titel: () => { dazu({ t: 'h', y: Z.h * .1, x: Z.w / 2, r: -1 }); zeigeBrett(); feld.focus({ preventScroll: true }); },
  faden: () => { const v = !fadenModus, s = an && !/^f\d+$/.test(an) ? an : null; modus(v); if (v){ if (s) fadenAn = s; an = null; leiste.hidden = true; male(); hinweis(); zeigeBrett(); } else waehle(null); },
  zurueck: () => { const s = zurueck.pop(); if (s){ Z = JSON.parse(s); sichern(); modus(false); waehle(null); } $('[data-tu=zurueck]').disabled = !zurueck.length; },
  weg: () => { if (!an) return; merke(); if (/^f\d+$/.test(an)) Z.f.splice(+an.slice(1), 1); else { Z.i = Z.i.filter(o => o.id !== an); Z.f = Z.f.filter(f => f.a !== an && f.b !== an); } sichern(); waehle(null); },
  gross: () => stelle(o => { o.s = klemm(o.s * 1.15, .5, 2.2); }), klein: () => stelle(o => { o.s = klemm(o.s / 1.15, .5, 2.2); }), links: () => stelle(o => { o.r -= 4; }), rechts: () => stelle(o => { o.r += 4; }), farbe: () => stelle(o => { o.c = ((o.c || 0) + 1) % 3; }), vorn: () => stelle(o => { Z.i.push(Z.i.splice(Z.i.indexOf(o), 1)[0]); }), fertig: () => waehle(null),
  leer: () => { merke(); Z = leer(); sichern(); modus(false); waehle(null); sag(U.geleert); }, beispiel: () => { merke(); Z = beispiel(); sichern(); modus(false); waehle(null); },
  format: () => { merke(); const h = Z.h > Z.w, w2 = h ? 1600 : 900, h2 = h ? 900 : 1200; Z.i.forEach(o => { o.x *= w2 / Z.w; o.y *= h2 / Z.h; }); Z.w = w2; Z.h = h2; sichern(); male(); },
  bild: async () => { sag(U.moment); const b = await blob(await leinwand()), d = new File([b], U.dateiname + '.png', { type: 'image/png' }); sag(U.gespeichert); if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [d] })){ try { return await navigator.share({ files: [d] }); } catch (e) { if (e.name === 'AbortError') return; } } herunter(b, d.name); },
  druck: async () => { sag(U.moment); const p = $('#tdruck'), u = URL.createObjectURL(await blob(await leinwand())); p.src = u; await p.decode().catch(() => {}); $('#tseite').textContent = `@page{size:${Z.h > Z.w ? 'portrait' : 'landscape'};margin:8mm}`; document.body.classList.add('tafeldruck'); sag(''); const zu = () => { document.body.classList.remove('tafeldruck'); $('#tseite').textContent = ''; }; addEventListener('afterprint', zu, { once: true }); window.print(); },
  sichern: () => { herunter(new Blob([abzug()], { type: 'application/json' }), U.dateiname + '.json'); sag(U.gesichert); }
};
function stelle(f){ const o = dran(); if (!o || !o.t) return; merke(); f(o); sichern(); male(); }
document.querySelectorAll('[data-tu]').forEach(b => b.addEventListener('click', () => { if (!['personen', 'dinge'].includes(b.dataset.tu)) oeffne(null); TU[b.dataset.tu](); }));

/* ---------- Start ---------- */
svg = el('svg'); brett.append(svg);
let alt = null; try { alt = pruefe(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
Z = alt || beispiel(); $('[data-tu=zurueck]').disabled = true; waehle(null); if (alt) sag(U.wieder);
new ResizeObserver(() => { const b = k; groesse(); if (Math.abs(b - k) > .001) faeden(); }).observe(rahmen);
Promise.all([document.fonts.load(`19px ${TYPE}`), document.fonts.load(`900 36px ${SERIF}`)]).then(male);
document.documentElement.dataset.tafel = 'da';
})();
