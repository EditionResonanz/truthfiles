/* Die Karten der Schatzsuche: eine Zeichnung für Vorschau, PDF und Suche per Link. Maße in Zehntelmillimetern, jede Karte 98 × 134 mm, vier passen auf ein Blatt. */
window.JG_KARTE = (() => {
'use strict';
const { T, U, l, ORT, setze, dp } = window.JG, B = 980, H = 1340, R = 60, INNEN = B - 2 * R, TINTE = '#1d150f', ROT = '#8e1b1b', GRAU = '#66543f', TUSCHE = '#24305a';

/* ---------- Was die Zeugen wissen, steht in der Liste auf der Seite ---------- */
const roh = (el, stern) => [...el.childNodes].map(k => k.nodeName === 'BR' ? '\n' : k.nodeName === 'I' && stern ? '*' + k.textContent + '*' : k.textContent).join(''), W = {}, ORTE = [];
document.querySelectorAll('.jg-alle article').forEach(a => { const id = a.id.slice(2), q = s => a.querySelector(s); ORTE.push(id); W[id] = { id, name: q('h4').textContent, auch: a.dataset.auch, hilfe: a.dataset.hilfe, reim: [...q('.jg-reim').children].map(z => z.textContent).join('\n'), aussage: roh(q('.jg-aussage'), true), wo: q('.jg-wo span').textContent, raum: [...document.querySelectorAll('.jg-liste>details')].indexOf(a.closest('details')) }; });
const zahl = n => { const w = T.zahlen[n - 3] || String(n); return w[0].toLocaleUpperCase(l) + w.slice(1); }, anlass = S => T.anlass.find(a => a[0] === S.anlass) || T.anlass[0], brieftext = S => setze(anlass(S)[1], { N: zahl(S.wahl.length) });
const wort = S => [...(S.wort || '').toLocaleUpperCase(l)].filter(z => /[\p{L}\p{N}]/u.test(z)).slice(0, 15), glatt = t => t.replace(/\*/g, '');
const TRICKS = ['schwarz', 'spiegel', 'luecken', 'streifen', 'vokale'], FOLGEN = [[2, 4, 1, 3, 0], [3, 0, 2, 4, 1], [1, 3, 0, 4, 2], [4, 1, 3, 0, 2], [2, 0, 4, 1, 3]];

/* ---------- Aus einer Auswahl werden Karten ---------- */
function karten(S) {
  const n = S.wahl.length, w = wort(S), eigen = {}; S.eigen.forEach(e => { eigen[e.id] = e; });
  const aus = [{ art: 'brief', an: S.name, von: S.von, text: (S.brief === null ? brieftext(S) : S.brief).trim(), schritte: S.stufe === 'bild' ? U.so_bild : U.so }];
  S.wahl.forEach((id, i) => {
    const e = eigen[id], z = e || W[id], k = { art: 'zeuge', k: i + 1, n: n + 1, id, name: z.name, stufe: S.stufe, text: glatt(e ? e.text : W[id].aussage), buchst: w.slice(Math.floor(i * w.length / n), Math.floor((i + 1) * w.length / n)).join(''), mitwort: w.length > 0 };
    if (S.stufe === 'bild' && !e) k.bild = id; else if (S.stufe === 'reim' && !e) { k.text = z.reim; k.reim = true; }
    else if (S.stufe === 'tuecke') { k.trick = e ? ['spiegel', 'streifen'][i % 2] : TRICKS[i % 5]; if (k.trick === 'schwarz') k.text = z.aussage; else if (k.trick === 'vokale' || k.trick === 'luecken') { k.reim = true; k.text = k.trick === 'vokale' ? ohneVokale(z.reim) : falscheLuecken(z.reim, i); } else if (k.trick === 'streifen') k.folge = FOLGEN[i % 5].slice(); }
    aus.push(k);
  });
  aus.push({ art: 'ende', k: n + 1, n: n + 1, text: anlass(S)[2], schatz: (S.schatz || '').trim(), von: S.von, wort: w.length }); aus.push({ art: 'protokoll', zeilen: n, wort: w.length }); return aus;
}
const ohneVokale = t => t.replace(/[aeiouäöüàâæéèêëîïôœùûáíóúìò]/gi, '·');
function falscheLuecken(t, saat) { const gruppen = [3, 5, 2, 4, 6, 3, 4, 2, 5]; let g = saat; return t.split('\n').map(z => { const b = [...z.toLocaleLowerCase(l)].filter(x => /[\p{L}\p{N}]/u.test(x)); let aus = ''; while (b.length) { let n = gruppen[g++ % 9]; if (b.length - n < 2) n = b.length; aus += (aus ? ' ' : '') + b.splice(0, n).join(''); } return aus; }).join('\n'); }

/* ---------- Schrift ---------- */
const FAM = { fett: g => `900 ${g}px "Playfair Display",Georgia,serif`, schraeg: g => `italic 400 ${g}px "Playfair Display",Georgia,serif`, type: g => `400 ${g}px "Special Elite","Courier New",monospace`, hand: g => `400 ${g}px "La Belle Aurore",cursive`, sans: g => `600 ${g}px Inter,Arial,sans-serif` };
const schriften = () => Promise.all(Object.values(FAM).map(f => Promise.resolve(document.fonts ? document.fonts.load(f(40), 'Aäéñß') : 0).catch(() => 0)));
const bilder = {}, bild = src => bilder[src] || (bilder[src] = new Promise(f => { const i = new Image(); i.onload = () => f(i); i.onerror = () => f(null); i.src = src; })), ding = id => bild(`${ORT}o/${id}.webp`), dinge = {}; let papier = null;
const bereit = liste => Promise.all([schriften(), bild(ORT + '../buch/papier.webp').then(i => { papier = i; }), ...liste.filter(k => k.bild).map(k => ding(k.bild).then(i => { dinge[k.bild] = i; }))]);

/* ---------- Satz: Wörter mit geschwärzten Stellen, Umbruch nur an Leerzeichen ---------- */
function woerter(t) { const aus = []; let schwarz = false, w = []; const zu = () => { if (w.length) aus.push(w); w = []; }; for (const x of t.split(/(\*| |\n)/)) { if (x === '*') schwarz = !schwarz; else if (x === ' ') { if (schwarz) w.bruecke = true; zu(); } else if (x === '\n') { zu(); aus.push(null); } else if (x) w.push([x, schwarz]); } zu(); return aus; }
function umbruch(c, ws, breite) { const leer = c.measureText(' ').width, zz = [[]]; let x = 0, zuBreit = false; for (const w of ws) { if (!w) { zz.push([]); x = 0; continue; } const b = w.reduce((s, [t]) => s + c.measureText(t).width, 0); if (b > breite) zuBreit = true; if (x && x + b > breite) { zz.push([]); x = 0; } zz[zz.length - 1].push([x, w, b]); x += b + leer; } zz.zuBreit = zuBreit; zz.leer = leer; return zz; }
function satz(c, art, t, breite, hoehe, gross, klein, zab) { const ws = woerter(t); let g = gross, zz; for (; ; g -= 1) { c.font = FAM[art](g); zz = umbruch(c, ws, breite); if (g <= klein || (!zz.zuBreit && zz.length * g * zab <= hoehe)) break; } return { zz, g, zab, art, hoehe: zz.length * g * zab }; }
function setzeSatz(c, s, x, y) { c.font = FAM[s.art](s.g); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; s.zz.forEach((z, i) => { const yy = y + s.g * (.8 + (s.zab - 1) / 2) + (s.hoch ? s.hoch[i] : i * s.g * s.zab); z.forEach(([dx, w], j) => { let xx = x + dx; for (const [t, schwarz] of w) { const b = c.measureText(t).width; if (schwarz) balken(c, xx, yy - s.g * .74, b + (w.bruecke && j < z.length - 1 ? s.zz.leer + 2 : 0), s.g * .94); else c.fillText(t, xx, yy); xx += b; } }); }); return y + s.hoehe; }
const wackel = (n, saat) => { const x = Math.sin(n * 12.9898 + saat * 78.233) * 43758.5453; return x - Math.floor(x); };
function balken(c, x, y, b, h) { const n = Math.max(3, Math.round(b / 26)), s = Math.round(x + y); c.save(); c.fillStyle = '#15100c'; c.beginPath(); c.moveTo(x - 3, y + wackel(0, s) * 4); for (let i = 1; i <= n; i++) c.lineTo(x + (b + 5) * i / n - 1, y + (wackel(i, s) - .4) * 5); for (let i = n; i >= 0; i--) c.lineTo(x + (b + 6) * i / n - 3 * (i === 0), y + h + (wackel(i + 40, s) - .5) * 5); c.closePath(); c.fill(); c.restore(); }
const passt = (c, art, g, t, max) => { c.font = FAM[art](g); while (c.measureText(t).width > max && g > 14) c.font = FAM[art](g -= 1); return g; };
function zeile(c, art, g, t, x, y, wie, max) { passt(c, art, g, t, max || 1e5); c.textAlign = wie || 'left'; c.textBaseline = 'alphabetic'; c.fillText(t, x, y); const b = c.measureText(t).width; c.textAlign = 'left'; return b; }
function strich(c, x, y, b, d, farbe) { c.fillStyle = farbe || TINTE; c.fillRect(x, y, b, d); }

/* ---------- Das Haus im Kopf der Karte: Mit jeder Karte brennt ein Licht mehr ---------- */
function haus(c, x, y, b, n, an, glut) {
  const sp = n - 1 <= 4 ? 2 : n - 1 <= 9 ? 3 : n - 1 <= 12 ? 4 : 5, rz = Math.ceil((n - 1) / sp), wand = b * .84, dach = b * .34, hoch = b * (rz === 1 ? .34 : rz === 2 ? .46 : .54), wx = x + (b - wand) / 2, wy = y + dach; c.save(); c.fillStyle = '#17100c';
  c.fillRect(x + b * .73, y + b * .02, b * .075, dach * .8); c.fillRect(x + b * .715, y + b * .01, b * .105, b * .03); c.beginPath(); c.moveTo(x + b / 2, y); c.lineTo(x + b, wy + b * .035); c.lineTo(x + b, wy + b * .065); c.lineTo(x, wy + b * .065); c.lineTo(x, wy + b * .035); c.closePath(); c.fill(); c.fillRect(wx, wy, wand, hoch); c.fillRect(x - b * .02, wy + hoch, b * 1.04, b * .018);
  const fenster = [], zb = wand / sp, zh = (hoch - b * .02) / rz; let rest = n - 1; for (let r = 0; r < rz; r++) for (let s = 0; s < sp; s++) { if (rest-- <= 0) continue; const h = zh * .56, w = Math.min(zb * .5, h * .82); fenster.push([wx + zb * (s + .5) - w / 2, wy + b * .03 + hoch - b * .02 - zh * (r + .5) - h / 2, w, h]); }
  fenster.push([x + b / 2 - b * .055, y + dach * .5, b * .11, b * .12]); fenster.forEach(([fx, fy, w, h], i) => { const hell = i < an; if (hell && glut) { c.shadowColor = 'rgba(255,190,70,.95)'; c.shadowBlur = glut; } c.fillStyle = hell ? '#f4bd4a' : '#4a3d33'; c.fillRect(fx, fy, w, h); c.shadowBlur = 0; c.fillStyle = '#17100c'; c.fillRect(fx + w / 2 - w * .05, fy, w * .1, h); c.fillRect(fx, fy + h * .44, w, w * .1); }); c.restore(); return dach + hoch + b * .02;
}

/* ---------- Die Karten ---------- */
function doppel(c, y) { strich(c, R, y, INNEN, 6); strich(c, R, y + 11, INNEN, 2); }
function fuss(c, links, platz) { c.fillStyle = GRAU; zeile(c, 'type', 29, links, R, H - 44); zeile(c, 'type', 29, 'truthfiles.app', B - R - (platz || 0), H - 44, 'right'); }
function kasten(c, k, y) { const g = 158, x = B - R - g; c.lineWidth = 4; c.strokeStyle = TINTE; c.strokeRect(x, y, g, g); c.fillStyle = GRAU; zeile(c, 'type', 25, U.k_buchst, x + g / 2, y + 33, 'center', g - 14); c.fillStyle = ROT; if (k.buchst) zeile(c, 'fett', k.buchst.length > 1 ? 84 : 112, k.buchst, x + g / 2, y + (k.buchst.length > 1 ? 122 : 134), 'center', g - 20); else strich(c, x + g / 2 - 22, y + 94, 44, 5, GRAU); }

function zeuge(c, k, o) {
  c.fillStyle = GRAU; zeile(c, 'type', 42, U.k_aussage, R, 104); c.fillStyle = ROT; c.font = FAM.fett(236); c.textBaseline = 'alphabetic'; c.fillText(String(k.k), R - 8, 306); haus(c, B - R - 318, 66, 318, k.n, k.k, k.glut); doppel(c, 338); let y = 384;
  if (k.bild) { const i = dinge[k.bild], h = INNEN * .75; if (i) c.drawImage(i, R, y, INNEN, h); c.strokeStyle = TINTE; c.lineWidth = 5; c.strokeRect(R, y, INNEN, h); }
  else {
    c.fillStyle = GRAU; const b = zeile(c, 'type', 37, U.k_zeuge + dp, R, y + 35), x = R + b + 22; balken(c, x, y - 1, Math.min(430, B - R - x), 46); c.fillStyle = GRAU; zeile(c, 'type', 30, U.k_anonym, x, y + 85, 'left', B - R - x); y += 128;
    if (k.trick) { c.fillStyle = TUSCHE; const s = satz(c, 'hand', o.link ? erster(T.tuecke[k.trick]) : T.tuecke[k.trick], INNEN, 116, 52, 38, 1.06); y = setzeSatz(c, s, R, y - 6) + 18; }
    const raum = 1094 - y, zer = k.trick === 'streifen', s = k.reim ? reim(c, k, raum) : satz(c, 'type', k.text, INNEN - (zer ? 56 : 0), raum - (zer ? 60 : 0), 55, 27, 1.4), yy = y + Math.max(0, (raum - s.hoehe) * .36); c.fillStyle = TINTE;
    if (zer) streifen(c, k, s, y, o); else if (k.trick === 'spiegel') { c.save(); c.translate(B, 0); c.scale(-1, 1); setzeSatz(c, s, R, yy); c.restore(); } else setzeSatz(c, s, R, yy);
  }
  strich(c, R, 1112, INNEN, 2.5); if (k.mitwort) kasten(c, k, 1130); c.fillStyle = TINTE; const f = satz(c, 'fett', (k.bild ? o.link ? erster(U.k_bild) : U.k_bild : U.k_frage).replace(/([.?!]) /, '$1\n'), INNEN - (k.mitwort ? 196 : 0), 134, 50, 26, 1.2); setzeSatz(c, f, R, 1128 + Math.max(0, (134 - f.hoehe) / 2)); fuss(c, setze(U.karte_n, { k: k.k, n: k.n }), k.mitwort ? 186 : 0);
}
const erster = t => t.split(/(?<=[.!?]) /)[0];
/* Ein Reim bleibt in seinen vier Zeilen. Wird die Schrift dafür zu klein (vor allem auf Englisch), bricht jede Zeile einmal an der besten Stelle, die zweite Hälfte rückt ein */
function reim(c, k, raum) {
  const art = k.trick ? 'type' : 'schraeg', zeilen = k.text.split('\n').map(z => woerter(z)), n = zeilen.length; c.font = FAM[art](100); const leer = c.measureText(' ').width, mass = ws => ws.map(w => w.reduce((s, [t]) => s + c.measureText(t).width, 0)), lang = (b, i, j) => b.slice(i, j).reduce((s, x) => s + x, 0) + Math.max(0, j - i - 1) * leer, B1 = zeilen.map(mass), EIN = 110;
  const g1 = Math.floor(Math.min(k.trick ? 54 : 66, INNEN / Math.max(...B1.map(b => lang(b, 0, b.length))) * 100, raum / n / 1.6)), teil = zeilen.map((ws, z) => { let gut = 1, wert = 1e9; for (let i = 1; i < ws.length; i++) { const l1 = lang(B1[z], 0, i), l2 = lang(B1[z], i, ws.length) + EIN, w = Math.max(l1, l2) - (/[,;:.!?]$/.test(ws[i - 1].map(t => t[0]).join('')) ? 330 : 0); if (w < wert) { wert = w; gut = i; } } return gut; });
  const g2 = Math.floor(Math.min(k.trick ? 46 : 54, INNEN / Math.max(...teil.map((i, z) => Math.max(lang(B1[z], 0, i), lang(B1[z], i, zeilen[z].length) + EIN))) * 100, raum / (n * 2.48 + (n - 1) * .36))), zwei = g1 < 46 && g2 > g1 * 1.12, g = zwei ? g2 : g1, zz = [], hoch = []; let y = 0; const reihe = (z, i, j, x) => { const r = []; for (let q = i; q < j; q++) { r.push([x * g / 100, zeilen[z][q], B1[z][q] * g / 100]); x += B1[z][q] + leer; } zz.push(r); hoch.push(y); };
  zeilen.forEach((ws, z) => { if (!zwei) { reihe(z, 0, ws.length, 0); y += g * 1.6; return; } reihe(z, 0, teil[z], 0); y += g * 1.2; reihe(z, teil[z], ws.length, EIN); y += g * 1.6; }); zz.leer = leer * g / 100; return { zz, g, zab: zwei ? 1.24 : 1.6, art, hoch, hoehe: zwei ? y - g * .36 : y };
}
function streifen(c, k, s, y, o) {
  const n = 5, h = Math.max(s.hoehe + 64, 340), b = INNEN / n, m = o.s, blatt = document.createElement('canvas'), oben = y + Math.max(0, (1094 - y - h) * .3); blatt.width = Math.ceil(INNEN * m); blatt.height = Math.ceil(h * m); const d = blatt.getContext('2d'); d.scale(m, m); d.fillStyle = TINTE; setzeSatz(d, s, 28, (h - s.hoehe) / 2);
  k.lage = { x: R, y: oben, b: INNEN, h, n }; k.folge.forEach((q, i) => { c.drawImage(blatt, Math.round(q * b * m), 0, Math.round(b * m), blatt.height, R + i * b, oben, b, h); }); c.save(); c.strokeStyle = GRAU; c.lineWidth = 2.5; c.setLineDash([12, 9]); c.strokeRect(R, oben, INNEN, h); c.beginPath(); for (let i = 1; i < n; i++) { c.moveTo(R + i * b, oben); c.lineTo(R + i * b, oben + h); } c.stroke(); c.restore(); blatt.width = blatt.height = 0;
}
function ende(c, k) {
  const h = haus(c, B / 2 - 205, 74, 410, k.n, k.n, k.glut), y0 = 74 + h + 44; c.save(); c.translate(B / 2, y0 + 78); c.rotate(-.045); c.strokeStyle = c.fillStyle = ROT; const g = passt(c, 'fett', 112, U.k_ende, INNEN - 110), b = c.measureText(U.k_ende).width; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(U.k_ende, 0, g * .34); c.lineWidth = 8; c.strokeRect(-b / 2 - 34, -g * .72, b + 68, g * 1.44); c.restore();
  const unten = k.wort ? 1086 : 1206, s = satz(c, 'type', k.text, INNEN, k.schatz ? 210 : 300, 46, 26, 1.38); c.fillStyle = TINTE; let y = setzeSatz(c, s, R, y0 + 196) + 26; c.fillStyle = TUSCHE; const t = satz(c, 'hand', k.schatz || U.schatz_hier + '.', INNEN, unten - y - (k.von ? 74 : 10), 92, 40, 1.12); setzeSatz(c, t, R, y);
  if (k.wort) kaestchen(c, k.wort, 1134, 1150); if (k.von) { c.fillStyle = TUSCHE; zeile(c, 'hand', 62, k.von, B - R, unten + (k.wort ? 44 : 0), 'right', INNEN * .6); } fuss(c, setze(U.karte_n, { k: k.k, n: k.n }));
}
function kaestchen(c, n, yt, y) { const g = Math.min(82, (INNEN - 4) / n); c.fillStyle = GRAU; zeile(c, 'type', 29, U.p_wort, R, yt); c.lineWidth = 4; c.strokeStyle = TINTE; for (let i = 0; i < n; i++) c.strokeRect(R + 2 + i * g, y, g, 84); }
function brief(c, k, o) {
  c.fillStyle = GRAU; zeile(c, 'type', 42, U.k_an, R, 104); c.fillStyle = TINTE; setzeSatz(c, satz(c, 'fett', k.an || U.k_alle, INNEN - 330, 196, k.an ? 96 : 62, 30, 1.08), R, 122); haus(c, B - R - 290, 70, 290, o.alle || 9, 0, 0); doppel(c, 338);
  const raum = k.von ? 452 : 560, s = satz(c, 'type', k.text, INNEN, raum, 47, 24, 1.42); c.fillStyle = TINTE; const y = setzeSatz(c, s, R, 384 + Math.max(0, (raum - s.hoehe) * .25)); if (k.von) { c.fillStyle = GRAU; const b = zeile(c, 'type', 30, U.k_von, R, Math.max(y + 74, 904)); c.fillStyle = TUSCHE; zeile(c, 'hand', 86, k.von, R + b + 22, Math.max(y + 80, 910), 'left', INNEN - b - 22); }
  strich(c, R, 964, INNEN, 2.5); c.fillStyle = TINTE; zeile(c, 'fett', 46, U.so_h, R, 1030, 'left', INNEN); let g = 36, teile; for (; ; g--) { teile = k.schritte.map(t => satz(c, 'type', t, INNEN - 56, 999, g, g, 1.26)); if (g <= 22 || teile.reduce((h, t) => h + t.hoehe + 6, 0) <= 196) break; } let yy = 1050; teile.forEach((t, i) => { c.fillStyle = ROT; c.font = FAM.fett(g * 1.12); c.fillText(String(i + 1), R, yy + g * .93); c.fillStyle = TINTE; yy = setzeSatz(c, t, R + 56, yy) + 6; }); fuss(c, '');
}
function protokoll(c, k) {
  c.fillStyle = TINTE; zeile(c, 'fett', 74, U.protokoll, R, 128, 'left', INNEN); doppel(c, 162); const n = k.zeilen, unten = k.wort ? 1000 : 1130, oben = 236, h = Math.min(86, (unten - oben) / n), g = Math.min(64, h - 10); c.fillStyle = GRAU; zeile(c, 'type', 28, U.p_zeuge, R + 74, 216); if (k.wort) zeile(c, 'type', 28, U.p_buchst, B - R, 216, 'right', 200);
  for (let i = 0; i < n; i++) { const y = oben + (i + 1) * h - 8; c.fillStyle = ROT; c.font = FAM.fett(Math.min(46, h * .66)); c.fillText(String(i + 1), R, y - 6); strich(c, R + 74, y, INNEN - 74 - (k.wort ? 180 : 0), 2.5); if (k.wort) { c.lineWidth = 3; c.strokeStyle = TINTE; c.strokeRect(B - R - g - 34, y - g + 2, g, g); } }
  if (k.wort) kaestchen(c, k.wort, 1058, 1078);
  c.fillStyle = GRAU; let b = zeile(c, 'type', 29, U.p_datum, R, 1232); strich(c, R + b + 14, 1236, 300 - b, 2); c.fillStyle = GRAU; b = zeile(c, 'type', 29, U.p_team, R + 350, 1232, 'left', 300); strich(c, R + 364 + b, 1236, INNEN - 364 - b, 2); fuss(c, '');
}
/* o.s: Bildpunkte je Zehntelmillimeter, o.schirm: Papierton und leuchtende Fenster, o.alle: Zahl der Karten, o.link: Suche am Bildschirm, es liegen keine Karten im Haus */
function male(c, k, o) {
  c.save(); c.setTransform(o.s, 0, 0, o.s, 0, 0); c.fillStyle = o.schirm ? '#f1e6cd' : '#fff'; c.fillRect(0, 0, B, H); if (o.schirm && papier) { c.globalAlpha = .42; c.drawImage(papier, 0, 0, 900, 900, 0, 0, B, B); c.drawImage(papier, 0, 0, 900, 330, 0, B, B, H - B); c.globalAlpha = 1; } k.glut = o.schirm ? 26 * o.s : 0;
  if (k.art === 'zeuge') zeuge(c, k, o); else if (k.art === 'ende') ende(c, k); else if (k.art === 'brief') brief(c, k, o); else protokoll(c, k); c.restore();
}
/* Derselbe Inhalt für Vorleseprogramme */
function vorlesen(k) { return k.art === 'brief' ? [U.k_an + ' ' + (k.an || U.k_alle), k.text, k.von].filter(Boolean).join('. ') : k.art === 'zeuge' ? setze(U.karte_n, { k: k.k, n: k.n }) + '. ' + (k.bild ? k.name : k.trick ? T.tuecke[k.trick] : k.text) : k.art === 'ende' ? `${U.k_ende}. ${k.text} ${k.schatz}` : U.protokoll; }
return { B, H, R, INNEN, TINTE, ROT, GRAU, TUSCHE, W, ORTE, FAM, karten, wort, brieftext, anlass, zahl, bereit, ding, male, satz, setzeSatz, zeile, strich, haus, vorlesen, glatt };
})();

/* Der Baukasten: Anlass, Stufe, Zeugen, Texte. Alles bleibt auf dem Gerät (localStorage tf_jagd), erst der Link trägt es weiter, und zwar hinter dem Rautezeichen. */
window.JG_WERK = (() => {
'use strict';
const { T, U, l, ORT, $, neu, setze, zaehl, druckVersion } = window.JG, K = window.JG_KARTE, form = $('.jg-fragen'), tisch = $('.jg-tisch'), alle = $('.jg-alle'), HOECHST = 15, SPEICHER = 'tf_jagd';
const VOR = 'sofa besteck bett becher mantel tisch korb socken tv ofen'.split(' '), OFT = 'kuehl ofen besteck muell tisch sofa regal tv pflanze bild vorhang bett schrank socken spiegel becher rolle waschm korb matte mantel schirm schalter'.split(' ');
const soll = s => T.stufe.find(x => x[0] === s)[1], LETTER = /-(US|CA|MX|PH|CO|CL)\b/i.test(navigator.language || '');
const frisch = () => ({ anlass: 'geburtstag', stufe: 'aussage', wahl: VOR.slice(0, soll('aussage')), eigen: [], name: '', von: '', brief: null, schatz: '', wort: '', papier: LETTER ? 'letter' : 'a4', frei: true });
const kurz = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
/* Fremde Daten (Link, Speicher) kommen nur geprüft herein */
function pruefe(a) {
  const s = frisch(), eigen = (Array.isArray(a.eigen) ? a.eigen : []).filter(e => e && /^e\d+$/.test(e.id) && kurz(e.name, 28).trim() && kurz(e.text, 260).trim()).map(e => ({ id: e.id, name: kurz(e.name, 28), text: kurz(e.text, 260) })), da = new Set(eigen.map(e => e.id));
  if (T.anlass.some(x => x[0] === a.anlass)) s.anlass = a.anlass; if (T.stufe.some(x => x[0] === a.stufe)) s.stufe = a.stufe; s.wahl = [...new Set(Array.isArray(a.wahl) ? a.wahl : [])].filter(i => K.W[i] || da.has(i)).slice(0, HOECHST); s.eigen = eigen.filter(e => s.wahl.includes(e.id));
  s.name = kurz(a.name, 30); s.von = kurz(a.von, 30); s.brief = typeof a.brief === 'string' ? kurz(a.brief, 420) : null; s.schatz = kurz(a.schatz, 120); s.wort = kurz(a.wort, 15); if (a.papier === 'a4' || a.papier === 'letter') s.papier = a.papier; s.frei = a.frei === true; return s;
}

/* ---------- Link: Fassung, Anlass, Stufe, Zeugen als Nummern, dann die eigenen Worte. Dieses Format und die Reihenfolge der vierzig Verstecke nie ändern ---------- */
function packe(s) { const e = {}; s.eigen.forEach(x => { e[x.id] = [x.name, x.text]; }); const b = new TextEncoder().encode(JSON.stringify([1, T.anlass.findIndex(a => a[0] === s.anlass), T.stufe.findIndex(a => a[0] === s.stufe), s.wahl.map(i => e[i] || K.ORTE.indexOf(i)), s.name.trim(), s.von.trim(), s.brief === null ? 0 : s.brief.trim(), s.schatz.trim(), s.wort.trim()])); let t = ''; b.forEach(x => { t += String.fromCharCode(x); }); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function entpacke(h) {
  try {
    if (!/^[\w-]+$/.test(h) || !h.endsWith('e')) return null; const t = atob(h.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/')), a = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(t, z => z.charCodeAt(0)))); if (a[0] !== 1 || !Array.isArray(a[3])) return null;
    const eigen = [], wahl = a[3].map(x => { if (Array.isArray(x)) { const id = 'e' + eigen.length; eigen.push({ id, name: x[0], text: x[1] }); return id; } return K.ORTE[x]; }), s = pruefe({ anlass: (T.anlass[a[1]] || [])[0], stufe: (T.stufe[a[2]] || [])[0], wahl, eigen, name: a[4], von: a[5], brief: a[6] || null, schatz: a[7], wort: a[8] }); return s.wahl.length === a[3].length && s.wahl.length > 2 ? s : null;
  } catch (e) { return null; }
}
const adresse = s => location.origin + location.pathname + '#j=' + packe(s) + 'e';

let S = frisch(), blatt = 1, liste = [], an = false;
const feld = n => form.elements[n], zahlfeld = $('.jg-zahl', form), route = $('.jg-route'), rahmen = $('.jg-karte'), flaeche = $('canvas', rahmen), hoer = $('.nurhoer', rahmen), nummer = $('.jg-nr'), melder = $('.jg-vorn>.jg-meld'), leiste = $('.jg-neu', form), zur = $('[data-tat=brief]', form);
const melde = (t, wo, ...mehr) => { const m = wo || melder; m.textContent = t; m.append(...mehr); };
const merke = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch (e) {} };

/* ---------- Vorschau ---------- */
let bald = 0, stand = 0;
function zeichne(hin) {
  const k = liste[blatt]; nummer.textContent = k.art === 'brief' ? U.brief : k.art === 'protokoll' ? U.protokoll : setze(U.karte_n, { k: k.k, n: k.n }); hoer.textContent = K.vorlesen(k); cancelAnimationFrame(bald); const nr = ++stand;
  K.bereit([k]).then(() => { if (nr !== stand) return; bald = requestAnimationFrame(() => { const b = Math.round(rahmen.clientWidth * Math.min(devicePixelRatio || 1, 2.5)); if (!b) return; const h = Math.round(b * K.H / K.B); if (flaeche.width !== b || flaeche.height !== h) { flaeche.width = b; flaeche.height = h; } K.male(flaeche.getContext('2d'), k, { s: b / K.B, schirm: true, alle: S.wahl.length + 1 }); if (hin) { rahmen.classList.remove('hin', 'her'); void rahmen.offsetWidth; rahmen.classList.add(hin > 0 ? 'hin' : 'her'); } }); });
}
function blaettere(d) { blatt = (blatt + d + liste.length) % liste.length; zeichne(d); }

/* ---------- Alles auf den neuen Stand bringen ---------- */
const bildchen = id => { if (!K.W[id]) return neu('i', 'jg-selbst', '?'); const i = neu('img'); i.src = `${ORT}o/${id}_k.webp`; i.alt = ''; i.width = 240; i.height = 180; return i; }, heisst = id => K.W[id] ? K.W[id].name : (S.eigen.find(e => e.id === id) || {}).name || '';
function zeige(ziel) {
  S.eigen = S.eigen.filter(e => S.wahl.includes(e.id)); const n = S.wahl.length;
  form.querySelectorAll('.jg-ding').forEach(b => { const i = S.wahl.indexOf(b.dataset.id); b.setAttribute('aria-pressed', String(i >= 0)); b.lastElementChild.textContent = i >= 0 ? i + 1 : ''; }); alle.querySelectorAll('[data-dazu]').forEach(b => { const da = S.wahl.includes(b.dataset.dazu); b.setAttribute('aria-pressed', String(da)); b.textContent = da ? U.drin : U.dazu; });
  zahlfeld.textContent = n === 1 ? U.zahl_1 : setze(U.zahl, { n }); if (S.brief === null) feld('brief').value = K.brieftext(S); zur.hidden = S.brief === null;
  route.replaceChildren(...S.wahl.map((id, i) => { const li = neu('li'), name = heisst(id), kn = (tat, wort, pfad, aus) => { const b = neu('button'); b.dataset.weg = tat; b.dataset.id = id; b.disabled = aus; b.setAttribute('aria-label', setze(wort, { x: name })); b.title = setze(wort, { x: name }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pfad}"/></svg>`; return b; }, wer = neu('span', 'jg-rname', name); if (i === n - 1) wer.append(neu('small', '', U.schatz_hier)); li.append(neu('b', '', String(i + 1)), bildchen(id), wer, kn('hoch', U.hoch, 'M6 15l6-6 6 6', !i), kn('runter', U.runter, 'M6 9l6 6 6-6', i === n - 1), kn('ab', U.weg, 'M7 7l10 10M17 7L7 17', false)); return li; }));
  melde('', leiste); document.querySelectorAll('[data-tat=drucken],[data-tat=link],[data-tat=zweite]').forEach(b => { b.disabled = n < 3; }); if (n < 3) melde(U.zuwenig); else if (melder.textContent === U.zuwenig || melder.textContent === U.zuviel) melde(''); liste = K.karten(S); if (ziel !== undefined) blatt = ziel; blatt = Math.max(0, Math.min(liste.length - 1, blatt)); zeichne(); merke();
}
function insFormular() { ['anlass', 'stufe'].forEach(n => { feld(n).value = S[n]; }); ['name', 'von', 'schatz', 'wort'].forEach(n => { feld(n).value = S[n]; }); if (S.brief !== null) feld('brief').value = S.brief; tisch.querySelectorAll('[name=papier]').forEach(r => { r.checked = r.value === S.papier; }); feld('schatz').placeholder = K.anlass(S)[3]; }

/* ---------- Route ---------- */
const wuerfle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, zimmer = id => K.W[id] ? K.W[id].raum : id;
function mische(a) { let gut = a, wert = 1e9; for (let i = 0; i < 240 && wert; i++) { const b = wuerfle(a), w = b.reduce((s, id, j) => s + (j && zimmer(id) === zimmer(b[j - 1]) ? 1 : 0), 0); if (w < wert) { wert = w; gut = b; } } return gut; }
/* Zweites Team: Der letzte Zeuge bleibt, davor wird neu gemischt. Am wichtigsten ist ein anderer Weg mit anderem Anfang, danach zählen Zimmerwechsel bis zum Ziel, zuletzt möglichst wenige Zeugen auf ihrem alten Platz. */
function zweite(a) { const ziel = a[a.length - 1], vorn = a.slice(0, -1); let gut = null, wert = 1e9; for (let i = 0; i < 600 && wert; i++) { const b = [...wuerfle(vorn), ziel], gleich = vorn.filter((id, j) => id === b[j]).length; if (gleich === vorn.length) continue; const w = (b[0] === a[0] ? 1000 : 0) + b.reduce((s, id, j) => s + (j && zimmer(id) === zimmer(b[j - 1]) ? 20 : 0), 0) + gleich; if (w < wert) { wert = w; gut = b; } } return gut || a; }
const gleichname = t => t.trim().replace(/\s+/g, ' ').toLocaleLowerCase(l), schonda = t => S.wahl.find(id => gleichname(heisst(id)) === gleichname(t));
function schalte(id, wo) { const i = S.wahl.indexOf(id); if (i >= 0) S.wahl.splice(i, 1); else if (schonda(heisst(id))) { melde(setze(U.doppelt, { x: heisst(id) }), wo); return; } else if (S.wahl.length >= HOECHST) { melde(U.zuviel); if (wo) melde(U.zuviel, wo); return; } else S.wahl.push(id); S.frei = false; zeige(i >= 0 ? Math.min(blatt, S.wahl.length) : S.wahl.length); }
function stufeNeu(s) { S.stufe = s; if (S.frei) { const n = soll(s); if (S.wahl.length > n) S.wahl = S.wahl.slice(0, n); else for (const id of [...VOR, ...OFT]) { if (S.wahl.length >= n) break; if (!S.wahl.includes(id)) S.wahl.push(id); } } zeige(Math.max(1, Math.min(blatt, S.wahl.length))); }

/* ---------- Drucken und verschicken ---------- */
let druck = null; const ladeDruck = () => druck || (druck = new Promise((gut, schlecht) => { const s = neu('script'); s.src = ORT + 'druck.js?v=' + druckVersion; s.onload = () => gut(window.JG_DRUCK); s.onerror = () => { druck = null; schlecht(new Error('druck')); }; document.head.append(s); }));
async function drucken() {
  const k = document.querySelectorAll('[data-tat=drucken]'), wo = [...document.querySelectorAll('.jg-vorn>.jg-meld,.jg-amende .jg-meld')], sage = t => wo.forEach(m => melde(t, m)); k.forEach(b => { b.disabled = true; }); sage(setze(U.warte, { p: 0 }));
  try { const pdf = await (await ladeDruck())(S, p => sage(setze(U.warte, { p }))), a = neu('a'); a.href = URL.createObjectURL(pdf); a.download = U.datei + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9e4); sage(U.fertig); zaehl('PDF', S.anlass + ' ' + S.stufe + ' ' + S.wahl.length); } catch (e) { sage(U.fehler); if (window.console) console.warn(e); }
  k.forEach(b => { b.disabled = false; });
}
async function verschicken() {
  const url = adresse(S), text = setze(U.link_text, { N: K.zahl(S.wahl.length) }), a = neu('a', '', U.link_selbst), p = neu('p'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; p.append(a); zaehl('Link', S.anlass + ' ' + S.stufe + ' ' + S.wahl.length);
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); melde('', null, p); return; } catch (e) { if (e && e.name === 'AbortError') { melde('', null, p); return; } } }
  try { await navigator.clipboard.writeText(url); melde(U.kopiert, null, p); } catch (e) { const f = neu('input'); f.readOnly = true; f.value = url; f.setAttribute('aria-label', 'Link'); melde('', null, f, p); f.focus(); f.select(); }
}

/* ---------- Bedienung ---------- */
function bediene() {
  an = true; try { const a = JSON.parse(localStorage.getItem(SPEICHER)); if (a && Array.isArray(a.wahl) && a.wahl.length) S = pruefe(a); } catch (e) {} insFormular();
  form.addEventListener('submit', e => e.preventDefault()); form.addEventListener('change', e => { if (e.target.name === 'anlass') { S.anlass = e.target.value; feld('schatz').placeholder = K.anlass(S)[3]; zeige(0); } else if (e.target.name === 'stufe') stufeNeu(e.target.value); });
  form.addEventListener('input', e => { const n = e.target.name; if (n === 'brief') { S.brief = e.target.value === K.brieftext(S) ? null : e.target.value; zeige(0); } else if (n === 'name' || n === 'von') { S[n] = e.target.value; zeige(0); } else if (n === 'schatz') { S.schatz = e.target.value; zeige(S.wahl.length + 1); } else if (n === 'wort') { S.wort = e.target.value; zeige(blatt > 0 && blatt <= S.wahl.length ? blatt : 1); } });
  tisch.addEventListener('change', e => { if (e.target.name === 'papier') { S.papier = e.target.value; merke(); } });
  form.addEventListener('click', e => { const d = e.target.closest('.jg-ding'); if (d) schalte(d.dataset.id, leiste); }); alle.addEventListener('click', e => { const d = e.target.closest('[data-dazu]'); if (d) schalte(d.dataset.dazu); });
  route.addEventListener('click', e => { const b = e.target.closest('[data-weg]'); if (!b) return; const id = b.dataset.id, i = S.wahl.indexOf(id), tat = b.dataset.weg; if (tat === 'ab') { schalte(id); const r = route.querySelectorAll('[data-weg=ab]'); if (r.length) r[Math.min(i, r.length - 1)].focus(); return; } const j = i + (tat === 'hoch' ? -1 : 1); [S.wahl[i], S.wahl[j]] = [S.wahl[j], S.wahl[i]]; S.frei = false; zeige(j + 1); let f = route.children[j].querySelector(`[data-weg=${tat}]`); if (f.disabled) f = route.children[j].querySelector(`[data-weg=${tat === 'hoch' ? 'runter' : 'hoch'}]`); f.focus(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-tat]'); if (!b || b.disabled) return; const t = b.dataset.tat;
    if (t === 'losen') { const n = S.wahl.length > 2 ? S.wahl.length : soll(S.stufe), eigene = S.eigen.map(x => x.id); S.wahl = mische([...eigene, ...wuerfle(OFT).filter(id => !S.eigen.some(x => gleichname(x.name) === gleichname(heisst(id)))).slice(0, Math.max(0, n - eigene.length))]); S.frei = !eigene.length; zeige(1); } else if (t === 'mischen') { S.wahl = mische(S.wahl); zeige(Math.max(1, Math.min(blatt, S.wahl.length))); } else if (t === 'zweite') { S.wahl = zweite(S.wahl); zeige(1); melde(setze(U.zweite_ok, { x: heisst(S.wahl[S.wahl.length - 1]) }), leiste); } else if (t === 'leeren') { S.wahl = []; S.eigen = []; S.frei = false; zeige(0); }
    else if (t === 'brief') { S.brief = null; zeige(0); feld('brief').focus(); } else if (t === 'neu') { S = frisch(); try { localStorage.removeItem(SPEICHER); } catch (f) {} insFormular(); melde(''); zeige(1); } else if (t === 'drucken') drucken(); else if (t === 'link') verschicken();
    else if (t === 'eigen') { const m = $('.jg-eigen .jg-meld'), n = $('#jg-en'), x = $('#jg-et'); if (!n.value.trim() || !x.value.trim()) { melde(U.eigen_leer, m); (n.value.trim() ? x : n).focus(); return; } if (S.wahl.length >= HOECHST) { melde(U.zuviel, m); return; } if (schonda(n.value)) { melde(setze(U.doppelt, { x: n.value.trim() }), m); n.focus(); return; } let i = 0; while (S.eigen.some(q => q.id === 'e' + i)) i++; S.eigen.push({ id: 'e' + i, name: n.value.trim(), text: x.value.trim().replace(/\s+/g, ' ') }); S.wahl.push('e' + i); S.frei = false; melde(setze(U.zahl, { n: S.wahl.length }), m); n.value = x.value = ''; zeige(S.wahl.length); n.focus(); } });
  tisch.addEventListener('click', e => { const p = e.target.closest('.jg-pfeil'); if (p) blaettere(+p.dataset.hin); }); let x0 = null; rahmen.addEventListener('pointerdown', e => { x0 = e.clientX; }); rahmen.addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; x0 = null; blaettere(d > 30 ? -1 : 1); }); rahmen.addEventListener('pointercancel', () => { x0 = null; });
  let breit = 0; if ('ResizeObserver' in window) new ResizeObserver(() => { if (rahmen.clientWidth !== breit) { breit = rahmen.clientWidth; zeichne(); } }).observe(rahmen); zeige(1);
}
if (!document.documentElement.classList.contains('jg-suche-an')) bediene();
return { entpacke, packe, pruefe, adresse, fall(ids) { if (!an || !S.frei) return; S.anlass = 'geburtstag'; S.stufe = 'aussage'; S.wahl = ids.slice(); S.brief = null; insFormular(); zeige(1); }, suche() { window.JG_SUCHE(entpacke(location.hash.slice(3))); } };
})();

/* Die Suche per Link (#j=…e): Anschreiben, dann eine Karte nach der anderen. Der nächste Zeuge spricht erst, wenn der vorige erkannt ist und jemand davorsteht. Der Fortschritt bleibt auf dem Gerät (localStorage tf_jagd_l). */
window.JG_SUCHE = S => {
'use strict';
const { T, U, l, ORT, dp, $, neu, setze, zaehl } = window.JG, K = window.JG_KARTE, nacht = $('.jg-nacht'), box = neu('div', 'jg-such'), rahmen = neu('div', 'jg-skarte'), flaeche = neu('canvas'), hoer = neu('p', 'nurhoer'), feld = neu('div', 'jg-sfeld'), SPEICHER = 'tf_jagd_l'; nacht.dataset.lage = 'suche'; flaeche.setAttribute('aria-hidden', 'true');
const selbst = () => { const a = neu('a', 'jg-sselbst', U.s_auch); a.href = location.pathname + '#werkstatt'; return a; }; addEventListener('hashchange', () => location.reload()); nacht.append(box); document.documentElement.classList.add('fo-bereit');
if (!S) { const p = neu('p', 'jg-skaputt', U.s_kaputt); feld.append(p, selbst()); box.append(feld); return; }
box.append(rahmen, feld); rahmen.append(flaeche, hoer); const liste = K.karten(S); liste[0].schritte = [...liste[0].schritte.slice(0, 2), U.s_geh]; const n = S.wahl.length, kenn = [...location.hash].reduce((h, z) => (h * 31 + z.charCodeAt(0)) >>> 0, 7).toString(36); let k = 0, da = false, falsch = 0, griff = -1;
try { const a = JSON.parse(localStorage.getItem(SPEICHER)) || {}; if (a.h === kenn && a.k > 0 && a.k <= n + 1) k = a.k; } catch (e) {} if (!k) zaehl('Link geöffnet', String(n));
const merke = () => { try { localStorage.setItem(SPEICHER, JSON.stringify({ h: kenn, k })); } catch (e) {} };

/* ---------- Karte ---------- */
const male = () => K.bereit([liste[k]]).then(() => { const b = Math.round(rahmen.clientWidth * Math.min(devicePixelRatio || 1, 2.5)), h = Math.round(b * K.H / K.B); if (!b) return; if (flaeche.width !== b) { flaeche.width = b; flaeche.height = h; } K.male(flaeche.getContext('2d'), liste[k], { s: b / K.B, schirm: true, link: true, alle: n + 1 }); reissen(); });
function reissen() { rahmen.querySelectorAll('.jg-riss').forEach(b => b.remove()); const c = liste[k]; if (!c.folge || !c.lage) return; const f = c.lage; c.folge.forEach((q, i) => { const b = neu('button', 'jg-riss'); b.style.cssText = `left:${(f.x + f.b * i / f.n) / K.B * 100}%;top:${f.y / K.H * 100}%;width:${f.b / f.n / K.B * 100}%;height:${f.h / K.H * 100}%`; b.setAttribute('aria-label', `${i + 1}`); b.classList.toggle('an', i === griff); b.addEventListener('click', () => { if (griff < 0) { griff = i; reissen(); rahmen.querySelectorAll('.jg-riss')[i].focus(); return; } [c.folge[griff], c.folge[i]] = [c.folge[i], c.folge[griff]]; griff = -1; male(); }); rahmen.append(b); }); }

/* ---------- Antwort prüfen: Groß und klein, Akzente, Artikel und kleine Tippfehler zählen nicht. Passt die Antwort besser zu einem anderen Versteck, gilt sie nicht ---------- */
const ART = { de: 'der|die|das|dem|den|des|ein|eine|einen|einem|einer|mein|meine|meinem|meiner|unser|unsere|unserem|unserer', en: 'the|a|an|my|our', fr: 'le|la|les|l|un|une|des|du|mon|ma|mes|notre|nos', it: 'il|lo|la|l|i|gli|le|un|uno|una|mio|mia|nostro|nostra', es: 'el|la|los|las|un|una|unos|unas|mi|mis|nuestro|nuestra' }[l] || 'the', art = new RegExp(`^(?:${ART}) `);
const kern = t => { let x = t.toLocaleLowerCase(l).replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), v; if (l === 'de') x = x.replace(/([aou])e/g, '$1'); do { v = x; x = x.replace(art, ''); } while (v !== x); return x; };
function abstand(a, b) { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const w = [i]; for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = w; } return v[b.length]; }
const worte = c => { const z = K.W[c.id]; return [...new Set([c.name, ...(z ? [z.name, ...z.auch.split(',')] : [])].map(kern))].filter(Boolean); };
function naehe(a, w) { let drin = 0, fast = 0; const teile = a.split(' '); for (const x of w) { if (a === x) return 1e6; const n = x.split(' ').length, darf = x.length > 8 ? 2 : x.length > 4 ? 1 : 0; let d = 9; for (let i = 0; i + n <= teile.length; i++) d = Math.min(d, abstand(teile.slice(i, i + n).join(' '), x)); if (!d) drin += x.length; else if (d > darf) d = Math.min(d, abstand(a, x)); if (d && d <= darf) fast = Math.max(fast, x.length - 3 * d); } return Math.max(drin, fast); }
let andere = null;
function stimmt(t, c) { const a = kern(t); if (!a) return false; const hier = naehe(a, worte(c)); if (!hier) return false; andere ||= [...K.ORTE.map(id => ({ id, name: K.W[id].name })), ...S.eigen]; return andere.every(o => o.id === c.id || naehe(a, worte(o)) <= hier); }
window.JG_SUCHE.stimmt = stimmt;

/* ---------- Ablauf ---------- */
const knopf = (t, tat, art) => { const b = neu('button', art || 'btn big', t); b.addEventListener('click', tat); return b; }, hinauf = () => { if (nacht.getBoundingClientRect().top < -40) nacht.scrollIntoView({ block: 'start' }); };
function weiter() { k++; da = false; falsch = 0; griff = -1; merke(); rahmen.classList.remove('neu'); void rahmen.offsetWidth; rahmen.classList.add('neu'); zeige(true); hinauf(); }
function zeige(neuKarte) {
  const c = liste[k]; hoer.textContent = K.vorlesen(c); feld.replaceChildren(); male();
  if (c.art === 'brief') { const h = neu('h2', '', S.name ? setze(U.s_fuer, { x: S.name }) : U.s_ohne); feld.append(h); if (S.von) feld.append(neu('p', 'jg-svon', setze(U.s_von, { x: S.von }))); feld.append(knopf(U.s_los, weiter)); return; }
  if (c.art === 'ende') { nacht.classList.add('jg-alleslicht'); const h = neu('h2', '', U.s_ziel); h.tabIndex = -1; feld.append(h); if (c.wort) feld.append(neu('p', 'jg-swort', setze(U.s_wort, { w: K.wort(S).join('') }))); feld.append(selbst()); if (neuKarte) { h.focus({ preventScroll: true }); zaehl('Link gelöst', String(n)); } tageslicht(); return; }
  if (c.bild) { feld.append(knopf(U.s_da, weiter)); return; } if (da) return erkannt(c, false);
  const f = neu('form'), lab = neu('label', '', U.s_wer), ein = neu('input'), ok = neu('button', 'btn big', U.s_ok), sagt = neu('p', 'jg-ssagt'), mehr = neu('p', 'jg-smehr'); ok.type = 'submit'; ein.id = 'jg-sein'; lab.htmlFor = 'jg-sein'; ein.type = 'text'; ein.placeholder = U.s_ph; ein.autocomplete = 'off'; ein.spellcheck = false; ein.enterKeyHint = 'go'; ein.maxLength = 60; sagt.setAttribute('role', 'status'); f.append(lab, ein, ok); if (c.folge) feld.append(neu('p', 'jg-shinweis', U.s_streifen)); feld.append(f, sagt, mehr);
  f.addEventListener('submit', e => { e.preventDefault(); if (!ein.value.trim()) { ein.focus(); return; } if (stimmt(ein.value, c)) { ein.blur(); erkannt(c, true); return; } const z = K.W[c.id]; sagt.textContent = U.s_nein[falsch % U.s_nein.length]; falsch++; if (z) sagt.append(neu('span', '', U.tipp + dp + ' ' + z.hilfe)); ein.select(); rahmen.classList.remove('nein'); void rahmen.offsetWidth; rahmen.classList.add('nein');
    if (falsch > 1 && z && !mehr.querySelector('.jg-sb')) mehr.append(knopf(U.s_bild, ev => { const i = neu('img', 'jg-sbild'); i.src = `${ORT}o/${c.id}.webp`; i.alt = ''; i.width = 480; i.height = 360; ev.target.replaceWith(i); }, 'jg-text jg-sb')); if (falsch > 2 && !mehr.querySelector('.jg-sz')) mehr.append(knopf(U.tipp_zeig, () => erkannt(c, true), 'jg-text jg-sz')); });
  if (neuKarte && matchMedia('(pointer:fine)').matches) ein.focus({ preventScroll: true });
}
function erkannt(c, frisch) { da = true; const h = neu('p', 'jg-sja', setze(U.s_ja, { x: c.name })), z = K.W[c.id], b = knopf(U.s_da, weiter); h.tabIndex = -1; feld.replaceChildren(h); if (z) { const i = neu('img', 'jg-sbild'); i.src = `${ORT}o/${c.id}.webp`; i.alt = ''; i.width = 480; i.height = 360; feld.append(i); } feld.append(neu('p', '', U.s_geh), b); if (frisch) h.focus({ preventScroll: true }); }
/* Am Ziel gehen im ganzen Haus die Lichter an */
function tageslicht() { const hoch = matchMedia(document.querySelector('.jg-bild source').media).matches, i = neu('img', 'jg-tagbild'); i.alt = ''; i.src = `${ORT}bild/tag_${hoch ? 'hoch_820' : 'breit_1280'}.webp`; i.onload = () => { $('.jg-bild').append(i); requestAnimationFrame(() => i.classList.add('an')); }; }
let breit = 0; if ('ResizeObserver' in window) new ResizeObserver(() => { if (rahmen.clientWidth !== breit) { breit = rahmen.clientWidth; male(); } }).observe(rahmen); zeige(false);
};
