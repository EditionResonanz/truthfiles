/* Geheimschriften (tools/themen.py geheim()): reine Rechnung, läuft auf der Seite, im Worker und im Test.
   Kürzel nie ändern, sie stehen in verschickten Links: c Caesar, f Freimaurer, t Tanzende Männchen, m Morse, k Klopfzeichen, z Zaun, v Vigenère, b Akten-Code, s Spiegel, l Geheimsprache des Landes, p Fingerabdruck, e eigene Zeichen ohne Schlüssel. */
(function (wo) {
'use strict';
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ORD = 'cftmkzvbslpe';
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const MURCI = { M: 0, U: 1, R: 2, C: 3, I: 4, E: 5, L: 6, A: 7, G: 8, O: 9 };
const VOK = 'aeiouyàâäæáéèêëíîïìóôöœòúùûüŷÿý';

/* Klartext auf A bis Z bringen: Umlaute auflösen, Akzente weg, Wörter durch genau ein Leerzeichen getrennt */
function grund(t, l) {
  t = String(t).normalize('NFC'); if (l === 'de') t = t.replace(/[äÄ]/g, 'ae').replace(/[öÖ]/g, 'oe').replace(/[üÜ]/g, 'ue');
  if (l === 'es') t = t.replace(/[ñÑ]/g, 'nn');   // so schrieb man sie im Mittelalter, bevor aus dem zweiten N ein Strich wurde (RAE)
  t = t.replace(/ß/g, 'ss').replace(/[œŒ]/g, 'oe').replace(/[æÆ]/g, 'ae').replace(/[øØ]/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  t = t.replace(/[’'`´]/g, l === 'en' ? '' : ' '); return t.replace(/[^A-Z0-9]+/g, ' ').trim();
}
const nur = t => t.replace(/[^A-Z]/g, '');
const versetzt = (z, k) => { const i = AZ.indexOf(z); return i < 0 ? z : AZ[(i + k % 26 + 26) % 26]; };
const caesar = (t, k) => [...t].map(z => versetzt(z, k)).join('');
function vigenere(t, w, zurueck) { const s = nur(grund(w)) || 'A'; let i = 0; return [...t].map(z => AZ.includes(z) ? versetzt(z, (zurueck ? -1 : 1) * AZ.indexOf(s[i++ % s.length])) : z).join(''); }

/* Zaun: im Zickzack über n Latten schreiben, Latte für Latte ablesen */
function bahn(len, n) { const a = []; let r = 0, d = 1; for (let i = 0; i < len; i++) { a.push(r); if (n > 1) { if (r === n - 1) d = -1; else if (r === 0) d = 1; r += d; } } return a; }
function reihen(len, n) { const b = bahn(len, n), aus = []; for (let r = 0; r < n; r++) b.forEach((x, i) => { if (x === r) aus.push(i); }); return aus; }
const zaun = (t, n) => { t = t.replace(/ /g, ''); return reihen(t.length, n).map(i => t[i]).join(''); };
const entzaun = (t, n) => { t = t.replace(/ /g, ''); const a = []; reihen(t.length, n).forEach((i, j) => { a[i] = t[j]; }); return a.join(''); };
const gruppen = (t, n) => t.replace(new RegExp('(.{' + (n || 5) + '})(?=.)', 'g'), '$1 ');

/* Klopfzeichen: fünf mal fünf Felder, C und K teilen sich eines */
const TAFEL = 'ABCDEFGHIJLMNOPQRSTUVWXYZ', klopf = z => { const i = TAFEL.indexOf(z === 'K' ? 'C' : z); return i < 0 ? null : [Math.floor(i / 5) + 1, i % 5 + 1]; };

/* Akten-Code: Zeile und Wort auf dem Blatt, gemeint ist der erste Buchstabe */
function verzeichnis(seite, l) { const v = {}; seite.forEach((z, i) => z.split(' ').forEach((w, j) => { const a = grund(w, l)[0]; if (a) (v[a] = v[a] || []).push([i + 1, j + 1]); })); return v; }
function akte(t, seite, l) { const v = verzeichnis(seite, l), n = {}; return [...t].map(z => { const a = v[z]; if (!a) return z === ' ' ? ' ' : z; n[z] = n[z] === undefined ? (z.charCodeAt(0) * 7 + t.length) % a.length : (n[z] + 1) % a.length; return a[n[z]].join('·'); }); }

/* Clave murciélago benutzt die Ziffern für Buchstaben, darum stehen Zahlen aus der Nachricht dort in Worten */
const EINER = 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' '), ZEHNER = 'treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' ');
const zahlwort = z => z.length > 2 || z.length === 2 && z[0] === '0' ? [...z].map(x => EINER[+x]).join(' ') : +z < 30 ? EINER[+z] : ZEHNER[z[0] - 3] + (z[1] === '0' ? '' : ' y ' + EINER[+z[1]]);
const inWorten = t => String(t).replace(/(\blas?\s+)?(\d+)/gi, (x, vor, z) => (vor || '') + (vor ? zahlwort(z).replace(/uno$/, 'una') : zahlwort(z)));

/* Geheimsprachen zum Sprechen, je Sprache eine */
const gross = (vor, nach) => /^\p{Lu}/u.test(vor) ? nach[0].toLocaleUpperCase() + nach.slice(1).toLocaleLowerCase() : nach;
const SPRICH = {
  de: t => t.replace(/(ie|ei|ai|eu|äu|au|aa|ee|oo|[aeiouäöü])/gi, v => v + 'lew' + v.toLowerCase()),
  en: t => t.replace(/[A-Za-z][A-Za-z’']*/g, w => { const m = w.match(/^((?:[^aeiouyAEIOUY’']*qu)|[^aeiouAEIOU’'][^aeiouyAEIOUY’']*)?(.*)$/); const a = m[1] || '', r = m[2]; if (!r) return gross(w, w.toLowerCase() + 'ay'); return gross(w, a ? r + a.toLowerCase() + 'ay' : w + 'way'); }),
  fr: t => t.replace(/(qu|gu(?=[eéèêëiîïy])|)([aeiouyàâäæéèêëîïôöœùûüÿ]+)/gi, (x, q, v, i, s) => { const vor = s.slice(0, i), wortanfang = !/\p{L}$/u.test(vor), o = q ? q + 'av' + v : 'av' + v; return !q && wortanfang && /^\p{Lu}/u.test(v) ? 'Av' + v.toLowerCase() : o; }),
  it: t => t.replace(/[aeiouàèéìíòóùú]/gi, v => v + 'f' + v.toLowerCase()),
  es: t => [...grund(inWorten(t), 'es')].map(z => z in MURCI ? MURCI[z] : z).join('')
};

/* Ein Text in einer Geheimschrift, zerlegt für den Stift: Wörter aus Zeichen { a: Art, c: Zeichen, q: Buchstabe im Klartext } */
function schreibe(art, text, o, l) {
  o = o || {}; const g = grund(text, l), w = g.split(' ').filter(Boolean), je = f => w.map(x => [...x].map(f));
  switch (art) {
    case 'c': return je(z => ({ a: 'b', c: versetzt(z, o.k || 0), q: z }));
    case 'f': return je(z => ({ a: AZ.includes(z) ? 'f' : 'b', c: z, q: z }));
    case 't': return w.map(x => [...x].map((z, i, a) => ({ a: AZ.includes(z) ? 't' : 'b', c: z, q: z, ende: i === a.length - 1 })));
    case 'm': return je(z => ({ a: 'm', c: MORSE[z], q: z }));
    case 'k': return je(z => { const p = klopf(z); return p ? { a: 'k', c: p, q: z } : { a: 'b', c: z, q: z }; });
    case 'z': { const t = g.replace(/ /g, ''), n = o.n || 3, r = reihen(t.length, n); return gruppen(r.map(i => t[i]).join('')).split(' ').map((x, j) => [...x].map((z, i) => ({ a: 'b', c: z, q: z, i: r[j * 5 + i] }))); }
    case 'v': { const t = vigenere(g, o.w || ''); return t.split(' ').filter(Boolean).map((x, j) => [...x].map((z, i) => ({ a: 'b', c: z, q: w[j][i] }))); }
    case 'b': { const a = akte(g, o.seite, l), aus = [[]]; [...g].forEach((z, i) => { if (z === ' ') aus.push([]); else aus[aus.length - 1].push({ a: a[i].includes('·') ? 'n' : 'b', c: a[i], q: z }); }); return aus.filter(x => x.length); }
    case 'l': if (l === 'es') return grund(inWorten(text), 'es').split(' ').filter(Boolean).map(x => [...x].map(z => ({ a: 'b', c: String(z in MURCI ? MURCI[z] : z), q: z }))); return SPRICH[l](String(text).trim()).split(/\s+/).filter(Boolean).map(x => [{ a: 'w', c: x }]);
    case 's': return String(text).trim().split(/\s+/).filter(Boolean).map(x => [{ a: 'w', c: x }]);
    case 'p': return je(z => ({ a: 'm', c: MORSE[z], q: z }));
    case 'e': return je(z => ({ a: AZ.includes(z) ? 'e' : 'b', c: z, q: z }));   // eigene Zeichen ohne Schlüssel, nur im Fall
  }
  return [];
}
/* Dasselbe als Text zum Kopieren */
function alsText(art, text, o, l) {
  if (art === 's') return [...String(text)].reverse().join(''); if (art === 'l') return SPRICH[l](String(text));
  const w = schreibe(art, text, o, l); if (art === 'm' || art === 'p') return w.map(x => x.map(z => z.c.replace(/\./g, '·').replace(/-/g, '–')).join(' ')).join(' / ');
  if (art === 'k') return w.map(x => x.map(z => Array.isArray(z.c) ? z.c.join(',') : z.c).join(' ')).join(' / '); if (art === 'b') return w.map(x => x.map(z => z.c).join(' ')).join(' / '); return w.map(x => x.map(z => z.c).join('')).join(' ');
}
wo.TFSchrift = { AZ, ORD, MORSE, MURCI, TAFEL, grund, nur, versetzt, caesar, vigenere, bahn, reihen, zaun, entzaun, gruppen, klopf, verzeichnis, akte, SPRICH, schreibe, alsText };
})(typeof self !== 'undefined' ? self : globalThis);
/* Feder und Tinte: Buchstaben, Freimaurer-Alphabet, tanzende Männchen, Morse und Klopfzeichen als Federzüge auf Leinwand.
   Jeder Zug ist eine Mittellinie mit wechselndem Druck: abwärts dick, aufwärts und waagerecht dünn. Dadurch kann sich eine Karte auch von selbst schreiben. */
(function (wo) {
'use strict';
/* Alle Zeichen in einem Feld von 100 Höhe (0 oben, 100 Grundlinie). Züge: [weich 0|1, x, y, x, y, …], b = Breite */
const BUCHSTABEN = {
  A: [76, [0, 37, 1, 21, 50, 3, 100], [0, 36, 2, 55, 52, 73, 100], [1, 15, 67, 36, 64, 63, 65]],
  B: [62, [0, 9, 1, 8, 50, 8, 100], [1, 7, 4, 30, 0, 47, 8, 50, 25, 40, 42, 12, 48], [1, 12, 48, 42, 48, 58, 60, 60, 78, 48, 94, 28, 100, 6, 99]],
  C: [74, [1, 69, 21, 62, 8, 45, 1, 26, 6, 10, 24, 4, 50, 9, 77, 24, 95, 45, 100, 62, 93, 72, 79]],
  D: [76, [0, 9, 2, 8, 50, 8, 99], [1, 6, 4, 32, 1, 55, 10, 69, 30, 72, 52, 66, 76, 48, 94, 26, 100, 7, 99]],
  E: [60, [0, 9, 2, 8, 50, 8, 99], [1, 7, 4, 30, 2, 55, 3], [1, 9, 49, 26, 48, 45, 48], [1, 7, 99, 32, 98, 58, 95]],
  F: [56, [0, 9, 2, 8, 50, 7, 101], [1, 6, 4, 30, 2, 55, 3], [1, 9, 49, 26, 48, 44, 48]],
  G: [80, [1, 70, 20, 62, 7, 45, 1, 26, 6, 10, 24, 4, 50, 9, 77, 24, 95, 46, 100, 64, 93, 72, 78], [0, 46, 57, 73, 56, 73, 100]],
  H: [74, [0, 9, 1, 8, 50, 8, 100], [0, 66, 0, 66, 50, 65, 100], [1, 9, 50, 36, 47, 66, 48]],
  I: [32, [0, 16, 2, 16, 50, 15, 99], [0, 5, 3, 27, 2], [0, 4, 100, 26, 99]],
  J: [48, [1, 36, 2, 37, 30, 36, 66, 30, 90, 17, 100, 4, 91, 3, 80], [0, 22, 3, 47, 2]],
  K: [68, [0, 9, 1, 8, 50, 8, 100], [1, 61, 1, 40, 26, 9, 57], [0, 27, 41, 46, 70, 67, 100]],
  L: [56, [0, 9, 1, 8, 50, 8, 98], [1, 7, 99, 30, 98, 54, 95]],
  M: [92, [0, 6, 100, 11, 50, 15, 2], [0, 15, 2, 30, 38, 46, 74], [0, 46, 74, 61, 38, 76, 2], [0, 76, 2, 81, 50, 87, 100]],
  N: [76, [0, 9, 100, 9, 50, 9, 2], [0, 9, 2, 38, 50, 67, 99], [0, 67, 99, 67, 50, 67, 0]],
  O: [84, [1, 44, 1, 24, 6, 9, 24, 4, 50, 9, 77, 24, 95, 43, 100, 62, 94, 76, 76, 80, 50, 75, 23, 61, 6, 41, 1]],
  P: [60, [0, 9, 2, 8, 50, 8, 100], [1, 6, 4, 32, 0, 51, 9, 56, 27, 48, 46, 30, 54, 10, 54]],
  Q: [86, [1, 44, 1, 24, 6, 9, 24, 4, 50, 9, 77, 24, 95, 43, 100, 62, 94, 76, 76, 80, 50, 75, 23, 61, 6, 41, 1], [1, 44, 74, 58, 82, 70, 98, 87, 108]],
  R: [68, [0, 9, 2, 8, 50, 8, 100], [1, 6, 4, 32, 0, 51, 8, 56, 25, 48, 44, 30, 51, 10, 52], [1, 28, 52, 44, 74, 66, 101]],
  S: [60, [1, 54, 17, 46, 5, 30, 0, 13, 7, 7, 22, 15, 37, 32, 47, 49, 58, 56, 74, 49, 92, 30, 100, 12, 95, 3, 82]],
  T: [70, [1, 2, 5, 34, 2, 68, 3], [0, 36, 3, 35, 50, 34, 101]],
  U: [74, [1, 9, 1, 8, 32, 9, 64, 17, 90, 36, 100, 55, 91, 64, 66, 66, 32, 66, 0]],
  V: [74, [0, 3, 1, 20, 51, 37, 99], [0, 37, 99, 54, 50, 71, 0]],
  W: [106, [0, 3, 1, 15, 50, 28, 99], [0, 28, 99, 41, 60, 53, 22], [0, 53, 22, 65, 60, 78, 99], [0, 78, 99, 91, 50, 103, 0]],
  X: [70, [0, 6, 1, 35, 50, 65, 100], [0, 64, 0, 35, 49, 4, 101]],
  Y: [70, [0, 3, 1, 19, 27, 35, 52], [0, 67, 0, 51, 26, 35, 52], [0, 35, 52, 34, 76, 33, 101]],
  Z: [66, [1, 5, 5, 32, 2, 62, 3], [0, 62, 3, 33, 51, 3, 98], [1, 3, 99, 32, 97, 64, 95]],
  0: [62, [1, 33, 1, 16, 9, 6, 32, 5, 60, 14, 88, 31, 100, 48, 90, 57, 65, 57, 38, 49, 12, 31, 1]],
  1: [36, [0, 4, 22, 21, 2], [0, 21, 2, 21, 50, 20, 100]],
  2: [60, [1, 6, 20, 16, 4, 34, 1, 50, 10, 53, 28, 43, 50, 22, 76, 3, 98], [1, 3, 98, 30, 96, 58, 96]],
  3: [58, [1, 6, 14, 20, 2, 38, 2, 50, 14, 46, 34, 26, 46], [1, 26, 46, 46, 50, 56, 68, 50, 90, 32, 100, 14, 97, 3, 84]],
  4: [64, [0, 42, 1, 22, 38, 3, 72], [1, 3, 72, 32, 70, 61, 70], [0, 45, 38, 44, 70, 44, 101]],
  5: [58, [0, 15, 3, 11, 24, 8, 46], [1, 8, 46, 26, 38, 44, 44, 55, 62, 51, 86, 35, 99, 16, 97, 3, 84], [0, 15, 3, 34, 3, 52, 1]],
  6: [60, [1, 50, 5, 32, 10, 14, 34, 6, 64, 13, 91, 32, 100, 50, 89, 55, 70, 46, 52, 29, 49, 12, 60, 7, 72]],
  7: [58, [1, 4, 5, 30, 3, 55, 3], [0, 55, 3, 36, 50, 19, 101]],
  8: [58, [1, 48, 16, 36, 2, 18, 3, 8, 18, 14, 35, 31, 48, 49, 62, 54, 80, 43, 97, 23, 100, 7, 89, 5, 72, 17, 56, 37, 43, 49, 28, 48, 16]],
  9: [60, [1, 53, 30, 46, 46, 28, 52, 11, 43, 6, 25, 14, 7, 32, 1, 48, 11, 54, 30, 53, 58, 45, 84, 30, 100]]
};
/* Freimaurer: Gitter ohne und mit Punkt, danach das Kreuz ohne und mit Punkt */
const KASTEN = { l: [0, 4, 6, 4, 94], r: [0, 88, 6, 88, 94], o: [0, 2, 8, 90, 7], u: [0, 2, 92, 90, 93] };
const GITTER = ['ru', 'lru', 'lu', 'oru', 'lrou', 'lou', 'or', 'lor', 'lo'];
function maurer(z) {
  const i = z.charCodeAt(0) - 65, g = i < 18, mit = g ? i > 8 : i > 21, zug = [];
  if (g) { const s = GITTER[i % 9]; for (const k of 'loru') if (s.includes(k)) zug.push(KASTEN[k]); if (mit) zug.push([2, 46, 50, 9]); }
  else { const j = (i - 18) % 4, F = [[[0, 4, 10, 46, 88], [0, 46, 88, 88, 10], 46, 34], [[0, 8, 6, 84, 48], [0, 84, 48, 8, 92], 32, 49], [[0, 84, 6, 8, 48], [0, 8, 48, 84, 92], 60, 49], [[0, 4, 90, 46, 12], [0, 46, 12, 88, 90], 46, 66]][j]; zug.push(F[0], F[1]); if (mit) zug.push([2, F[2], F[3], 9]); }
  return [92, ...zug];
}
/* Tanzende Männchen. A, B, C, D, E, G, H, I, L, M, N, O, R, S, T, V, Y stehen so bei Conan Doyle (1903), P ist dort dasselbe Männchen wie V und hier gespiegelt,
   F, J, K, Q, U, W, X, Z kommen bei ihm nicht vor und sind eigene. Kürzel: Arme links, Arme rechts, Bein links, Bein rechts, k = Kopfstand */
const ARM = { v: [[-17, 26, -34, 12], [17, 26, 34, 12]], w: [[-24, 24, -28, 8], [24, 30, 32, 13]], t: [[-18, 28, -36, 29], [18, 28, 36, 29]], h: [[-21, 40, -3, 56], [21, 40, 3, 56]], u: [[-14, 42, -22, 58], [14, 42, 22, 58]] };
const BEIN = { g: [[-9, 79, -18, 98, -26, 94], [9, 79, 18, 98, 26, 94]], z: [[-1, 79, -2, 99, -10, 99], [1, 79, 2, 99, 10, 99]], s: [[-3, 79, -5, 99, -14, 97], [3, 79, 5, 99, 14, 97]], k: [[-26, 68, -17, 90, -28, 92], [24, 74, 14, 97, 25, 99]], w: [[-20, 62, -39, 64, -40, 55], [20, 62, 39, 66, 40, 57]], o: [[-26, 52, -20, 76, -30, 77], [26, 52, 20, 76, 30, 77]], a: [[-24, 68, -30, 86, -38, 85], [22, 70, 14, 92, 24, 94]], x: [[-14, 74, -30, 88, -36, 80], [14, 74, 30, 88, 36, 80]] };
const POSE = { A: 'vvsk', B: '--kk', C: 'v-kk', D: 'k-1', E: 'vvgg', F: 'ttzz', G: 'k1-', H: 'vvzz', I: 'vvws', J: 'hhgg', K: 'ttgg', L: 'whak', M: 'vvkk', N: 'hvkk', O: 'vvos', P: '--sw', Q: 'hhzz', R: 'vvsw', S: 'wwok', T: 'k11', U: 'ttkk', V: '--ws', W: 'wwgg', X: 'ttsw', Y: '-vkk', Z: 'ttos' };
function mann(z, fahne) {
  const p = POSE[z], zug = [], M = 44;
  if (p[0] === 'k') { zug.push([2, M, 88, 11], [0, M, 84, M, 34]); if (p[1] === '1') zug.push([0, M, 76, M - 28, 99]); if (p[2] === '1') zug.push([0, M, 76, M + 28, 99]); zug.push([0, M, 34, M - 13, 16, M - 24, 4, M - 31, 11], [0, M, 34, M + 13, 16, M + 24, 4, M + 31, 11]); if (fahne) zug.push([3, p[2] === '1' ? M + 25 : M + 24, p[2] === '1' ? 96 : 2]); return [88, ...zug]; }
  const [al, ar, bl, br] = p, HU = 60;
  zug.push([2, M, 11, 11.5], [0, M, 18, M, HU]); const an = (a, x, y) => { const q = [0, x, y]; for (let i = 0; i < a.length; i += 2) q.push(M + a[i], a[i + 1]); zug.push(q); };
  if (al !== '-') an(ARM[al][0], M, 34); if (ar !== '-') an(ARM[ar][1], M, 34); an(BEIN[bl][0], M, HU); an(BEIN[br][1], M, HU);
  if (fahne) { if (ar === '-') an([18, 28, 33, 14], M, 34); const a = ar === '-' ? [33, 14] : ARM[ar][1].slice(2); zug.push([0, M + a[0], a[1], M + a[0] + 1, a[1] - 22], [3, M + a[0] + 1, a[1] - 22]); } return [88, ...zug];
}

/* Eigene Zeichen ohne Schlüssel, für die letzte Karte im Fall und „Eigene Zeichen“: 26 Stück, je Buchstabe eines */
const EIGEN = [
  [88, [1, 46, 14, 22, 20, 8, 44, 12, 72, 34, 88, 60, 84, 78, 64, 78, 38, 62, 18, 42, 14], [2, 44, 51, 9]],
  [80, [0, 40, 4, 76, 92], [0, 76, 92, 4, 90], [0, 4, 90, 41, 5]],
  [70, [0, 35, 4, 35, 96], [0, 6, 36, 64, 35]],
  [84, [1, 60, 8, 32, 12, 14, 34, 14, 62, 32, 86, 62, 92], [1, 60, 8, 42, 24, 36, 50, 44, 76, 62, 92]],
  [92, [1, 3, 40, 16, 26, 30, 40, 44, 54, 58, 40, 72, 26, 88, 40], [1, 3, 72, 16, 58, 30, 72, 44, 86, 58, 72, 72, 58, 88, 72]],
  [76, [0, 5, 6, 70, 5], [0, 70, 5, 7, 94], [0, 7, 94, 70, 93], [0, 70, 93, 6, 7]],
  [84, [0, 42, 4, 42, 96], [0, 6, 26, 78, 74], [0, 78, 26, 6, 74]],
  [60, [0, 14, 4, 13, 96], [0, 46, 4, 46, 96], [0, 14, 34, 46, 33], [0, 14, 66, 46, 65]],
  [96, [1, 4, 50, 24, 26, 48, 18, 72, 26, 92, 50, 72, 74, 48, 82, 24, 74, 4, 50], [2, 48, 50, 13]],
  [70, [0, 42, 3, 12, 50], [0, 12, 50, 56, 48], [0, 56, 48, 26, 98]],
  [84, [0, 42, 4, 42, 92], [0, 18, 24, 66, 23], [1, 6, 58, 14, 84, 42, 94, 70, 84, 78, 58]],
  [88, [1, 44, 50, 50, 44, 56, 52, 48, 62, 36, 58, 32, 44, 42, 32, 60, 34, 70, 50, 62, 70, 42, 78, 22, 68, 14, 46, 24, 22, 50, 12]],
  [98, [1, 49, 50, 34, 26, 14, 30, 6, 50, 16, 72, 36, 72, 49, 50, 64, 26, 84, 30, 92, 50, 82, 72, 62, 72, 49, 50]],
  [74, [1, 26, 6, 10, 16, 8, 34, 24, 44, 42, 34, 42, 16, 27, 6], [0, 26, 44, 27, 96], [0, 27, 74, 50, 73], [0, 27, 92, 54, 91]],
  [80, [0, 40, 96, 40, 6], [0, 40, 6, 14, 36], [0, 40, 6, 67, 36]],
  [84, [1, 18, 94, 26, 76, 8, 54, 10, 26, 34, 8, 60, 12, 76, 36, 70, 60, 56, 78, 66, 94], [0, 18, 94, 4, 93], [0, 66, 94, 82, 93]],
  [80, [0, 8, 8, 72, 7], [0, 72, 7, 71, 92], [0, 71, 92, 8, 91], [0, 8, 91, 8, 8], [0, 8, 50, 72, 49]],
  [78, [1, 40, 5, 18, 40, 8, 66, 20, 88, 40, 94, 60, 87, 70, 66, 60, 40, 41, 6]],
  [92, [1, 4, 32, 30, 60, 60, 66, 78, 48, 60, 30, 30, 36, 4, 66], [2, 60, 46, 5]],
  [84, [0, 6, 94, 6, 40], [0, 24, 94, 24, 20], [0, 42, 94, 42, 6], [0, 60, 94, 60, 20], [0, 78, 94, 78, 40]],
  [88, [1, 46, 14, 22, 20, 8, 44, 12, 72, 34, 88, 60, 84, 78, 64, 78, 38, 62, 18, 42, 14], [0, 10, 88, 80, 12]],
  [76, [0, 6, 6, 38, 60], [0, 70, 6, 38, 60], [0, 38, 60, 38, 96], [2, 38, 18, 8]],
  [86, [1, 8, 30, 8, 60, 24, 84, 43, 92, 62, 84, 78, 60, 78, 30], [0, 43, 92, 43, 10]],
  [90, [0, 4, 90, 24, 40], [0, 24, 40, 45, 88], [0, 45, 88, 66, 14], [0, 66, 14, 86, 90]],
  [70, [1, 12, 10, 40, 6, 58, 24, 46, 46, 34, 58, 34, 70], [2, 34, 90, 8]],
  [84, [0, 10, 6, 10, 96], [1, 10, 8, 40, 20, 56, 4, 76, 14], [1, 10, 46, 40, 58, 56, 42, 76, 52], [0, 76, 14, 76, 52]]
];
/* kleine Zufallsfolge, je Zeichen gleich, damit beim Tippen nichts zappelt */
const folge = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/* Mittellinie dicht abtasten: weiche Züge als Catmull-Rom, harte gerade mit einem Hauch Bogen */
function linie(z, r, wackel) {
  const p = []; for (let i = 1; i < z.length; i += 2) p.push([z[i] + (r() - .5) * wackel, z[i + 1] + (r() - .5) * wackel]); const aus = [];
  if (z[0] === 1 && p.length > 2) for (let i = 0; i + 1 < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < 7; j++) { const t = j / 7, t2 = t * t, t3 = t2 * t; aus.push([.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * t2 + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * t3), .5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * t2 + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * t3)]); } }
  else for (let i = 0; i + 1 < p.length; i++) { const b = p[i], c = p[i + 1], q = (r() - .5) * wackel * .9, L = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, nx = -(c[1] - b[1]) / L, ny = (c[0] - b[0]) / L; for (let j = 0; j < 8; j++) { const t = j / 8, h = 4 * t * (1 - t) * q; aus.push([b[0] + (c[0] - b[0]) * t + nx * h, b[1] + (c[1] - b[1]) * t + ny * h]); } }
  aus.push(p[p.length - 1]); return aus;
}
const laenge = l => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };
/* Ein Zug als Fläche: links und rechts der Mittellinie, Breite nach Richtung */
function flaeche(c, l, breit, spitz, gleich, bis) {
  if (l.length < 2) return; const n = l.length, ges = laenge(l), halt = bis === undefined ? ges : Math.min(ges, bis); if (halt <= .5) return; let s = 0, w = null; const li = [], re = []; let ex = l[0];
  for (let i = 0; i < n; i++) {
    const a = l[Math.max(0, i - 1)], b = l[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; if (i) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    const druck = gleich ? 1 : .52 + .72 * Math.max(0, dy / L) + .1 * Math.max(0, -dy / L), an = gleich ? 1 : Math.min(1, .62 + s / 14), aus = spitz ? Math.min(1, .35 + (ges - s) / 26) : 1; let z = breit * druck * an * aus / 2; w = w === null ? z : w + (z - w) * .45;
    const nx = -dy / L * w, ny = dx / L * w, q = l[i]; li.push([q[0] + nx, q[1] + ny]); re.push([q[0] - nx, q[1] - ny]); ex = q; if (s >= halt) break;
  }
  const u = li.length - 1, kreis = (m, a, b) => { const q = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2; c.moveTo(m[0] + q, m[1]); c.arc(m[0], m[1], q, 0, Math.PI * 2); };
  for (let i = 0; i < u; i++) viereck(c, li[i], li[i + 1], re[i + 1], re[i]); kreis(l[0], li[0], re[0]); kreis(ex, li[u], re[u]); if (gleich) for (let i = 1; i < u; i++) kreis(l[i], li[i], re[i]);
}
/* Vierecke immer im selben Drehsinn, dann ergibt die ganze Figur eine Fläche ohne Löcher */
function viereck(c, a, b, d, e) { const f = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) + (d[0] - a[0]) * (e[1] - a[1]) - (d[1] - a[1]) * (e[0] - a[0]); const p = f < 0 ? [a, e, d, b] : [a, b, d, e]; c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); c.lineTo(p[3][0], p[3][1]); c.closePath(); }
/* Ein Zeichen auf ein Feld von 100 Höhe bringen: { b: Breite, zug: [...] } */
function form(t) {
  switch (t.a) {
    case 'b': case 'w': { const f = BUCHSTABEN[t.c]; return f ? { b: f[0], zug: f.slice(1) } : { b: 30, zug: [] }; }
    case 'f': { const f = maurer(t.c); return { b: f[0], zug: f.slice(1), art: 'f' }; }
    case 't': { const f = mann(t.c, t.ende && t.fahne !== false); return { b: f[0], zug: f.slice(1), art: 't' }; }
    case 'e': { const f = EIGEN[t.c.charCodeAt(0) - 65]; return { b: f[0], zug: f.slice(1), art: 'e' }; }
    case 'm': { const zug = []; let x = 6; for (const c of t.c) { if (c === '.') { zug.push([2, x + 5, 60, 8.5]); x += 27; } else { zug.push([4, x, 60, x + 40, 59]); x += 57; } } return { b: x - 8, zug, art: 'm' }; }
    case 'k': { const zug = []; let x = 6; t.c.forEach((n, i) => { for (let j = 0; j < n; j++) { zug.push([2, x + 5, 60, 7.5]); x += 21; } if (!i) x += 17; }); return { b: x - 4, zug, art: 'k' }; }
    case 'n': { const zug = []; let x = 0; for (const c of t.c) { if (c === '·') { zug.push([2, x + 7, 56, 5.5]); x += 20; continue; } const f = BUCHSTABEN[c]; f.slice(1).forEach(z => zug.push(z.map((v, i) => i === 0 ? v : i % 2 ? v + x : v))); x += f[0] + 9; } return { b: x - 6, zug, art: 'n' }; }
  }
  return { b: 30, zug: [] };
}
const ABSTAND = { b: 17, f: 26, e: 24, t: 7, m: 46, k: 56, n: 62 }, LUECKE = { b: 62, f: 74, e: 74, t: 26, m: 78, k: 78, n: 74 };
/* Zeilen brechen und die größte Schrift suchen, die ins Feld passt. woerter kommt aus TFSchrift.schreibe */
function satz(woerter, b, h, o) {
  o = o || {}; const art = (woerter[0] && woerter[0][0] && woerter[0][0].a) || 'b', ab = ABSTAND[art] || 17, lu = LUECKE[art] || 62, z = o.zeile || (art === 't' ? 1.5 : art === 'm' || art === 'k' ? .98 : 1.62), W = woerter.map(w => { const f = w.map(t => Object.assign(form(t), { t })); return { f, b: f.reduce((s, x) => s + x.b + ab, -ab) }; });
  const eng = 'bfe'.includes(art), versuch = g => { const m = g / 100, zeilen = [[]]; let x = 0, bruch = 0; for (const w of W) { const stuecke = []; if (w.b * m > b) { let st = { f: [], b: -ab }; for (const f of w.f) { if ((st.b + ab + f.b + (eng ? 40 : 0)) * m > b && st.f.length) { st.strich = eng; bruch++; stuecke.push(st); st = { f: [], b: -ab }; } st.f.push(f); st.b += f.b + ab; } stuecke.push(st); } else stuecke.push(w); for (const s of stuecke) { const br = s.b * m; if (x > 0 && x + lu * m + br > b) { zeilen.push([]); x = 0; } if (x > 0) x += lu * m; zeilen[zeilen.length - 1].push({ f: s.f, x, b: br, strich: s.strich }); x += br; } } return { zeilen, bruch, hoch: (zeilen.length - 1) * g * z + g }; };
  let g = o.max || 40, v = versuch(g); const klein = o.min || 7; while (v.hoch > h && g > klein) { g *= .955; v = versuch(g); }
  /* Ein Wort bricht erst, wenn es auch in etwas kleinerer Schrift nicht passt, und dann mit Trennstrich. Männchen, Morse und Klopfzeichen zeigen das Wortende selbst. */
  if (v.bruch && eng) { let q = g, u = v; while (u.bruch && q * .97 >= Math.max(klein, g * .72)) { q *= .97; u = versuch(q); } if (!u.bruch) { g = q; v = u; } }
  const teile = []; let nr = 0; v.zeilen.forEach((zl, i) => { const br = zl.length ? zl[zl.length - 1].x + zl[zl.length - 1].b : 0, dx = o.mitte ? (b - br) / 2 : 0; zl.forEach((w, wi) => { let x = w.x + dx; w.f.forEach((f, j) => { teile.push({ ...f, x, y: i * g * z, nr: nr++, wort: w }); x += (f.b + ab) * g / 100; if ((art === 'm' || art === 'k') && j < w.f.length - 1) teile.push({ b: 0, zug: [], x, y: i * g * z, nr: nr - 1, trenn: 1 }); }); if (w.strich) teile.push({ b: 26, zug: [[0, 0, 60, 29, 56]], x: x - (ab - 14) * g / 100, y: i * g * z, nr: nr - 1, art: 'strich' }); if ((art === 'm' || art === 'k') && !(i === v.zeilen.length - 1 && wi === zl.length - 1)) teile.push({ b: 20, zug: [[0, 20, 28, 2, 92]], x: w.x + dx + w.b + (lu * .5 - 12) * g / 100, y: i * g * z, nr: nr - 1, art: 'strich' }); }); });
  return { teile: teile.filter(t => t.zug.length), g, hoch: v.hoch, zeilen: v.zeilen.length, passt: v.hoch <= h + 1, n: nr };
}
/* Zeichnen. o: { x, y, farbe, breit, schief, bis: Zahl der Zeichen (auch Bruchteil), saat, ruhig } */
function male(c, s, o) {
  o = o || {}; const g = s.g / 100, bis = o.bis === undefined ? 1e9 : o.bis; c.save(); c.translate(o.x || 0, o.y || 0); c.fillStyle = o.farbe || '#1c2436'; const grund = o.alpha || 1;
  for (const t of s.teile) {
    if (t.nr >= bis) continue; const r = folge((o.saat || 7) * 7919 + t.nr * 104729 + (t.t && t.t.q ? t.t.q.charCodeAt(0) : 0)); r(); const anteil = bis - t.nr < 1 ? bis - t.nr : 1; c.save(); c.translate(t.x, t.y); c.scale(g, g);
    const art = t.art || 'b', ruhe = o.ruhig ? 0 : 1; c.translate(t.b / 2, 60); c.rotate(((r() - .5) * .05 + (o.schief || 0)) * ruhe); c.scale(1 + (r() - .5) * .05 * ruhe, 1 + (r() - .5) * .05 * ruhe); c.translate(-t.b / 2, -60 + (r() - .5) * 4 * ruhe); if (o.neig !== 0 && (art === 'b' || art === 'n')) c.transform(1, 0, -(o.neig === undefined ? .09 : o.neig), 1, 5, 0);
    c.globalAlpha = grund * (ruhe ? .8 + .2 * (1 - ((t.nr * .137 + r() * .16) % 1)) : 1); const breit = (o.breit || 1) * (art === 't' ? 8 : art === 'f' || art === 'e' ? 8.8 : 10.5), wackel = ruhe * (art === 't' ? 1.7 : 2.2);
    const zuege = t.zug.map(z => z[0] < 2 ? linie(z, r, wackel) : z), ges = zuege.reduce((q, z) => q + (Array.isArray(z[0]) ? laenge(z) : 30), 0); let rest = anteil >= 1 ? 1e9 : ges * anteil;
    c.beginPath(); zuege.forEach((z, i) => { if (rest <= 0) return; if (Array.isArray(z[0])) { flaeche(c, z, breit, art === 'b' || art === 'n' || art === 'e', art === 't', rest); rest -= laenge(z); return; } if (z[0] === 2) { fleck(c, z[1] + (r() - .5) * 2 * ruhe, z[2] + (r() - .5) * 2 * ruhe, z[3] * (1 + (r() - .5) * .16 * ruhe) * Math.min(1, rest / 30), r); } else if (z[0] === 3) viereck(c, [z[1], z[2]], [z[1] + 18, z[2] + 1], [z[1] + 17, z[2] + 15], [z[1], z[2] + 14]); else if (z[0] === 4) { const e = Math.min(1, rest / 30); flaeche(c, [[z[1], z[2]], [z[1] + (z[3] - z[1]) * .25 * e, z[2] - .8], [z[1] + (z[3] - z[1]) * .5 * e, z[2] + .4], [z[1] + (z[3] - z[1]) * .75 * e, z[4] - .4], [z[1] + (z[3] - z[1]) * e, z[4]]], breit * 1.25, 0, 1); } rest -= 30; }); c.fill();
    c.restore();
  }
  c.restore();
}
/* ein Tintenpunkt ist nie ganz rund */
function fleck(c, x, y, r, z) { const n = 26, d = z() * 6; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 + d, q = r * (1 + .035 * Math.sin(a * 2 + d) + .03 * Math.sin(a * 3 + d * 2)); if (i) c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else c.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }
wo.TFTinte = { BUCHSTABEN, EIGEN, POSE, maurer, mann, form, satz, male, linie, flaeche, viereck, fleck, folge, laenge };
})(typeof self !== 'undefined' ? self : globalThis);
/* Fingerabdruck, der eine Nachricht trägt: eine einzige Linie läuft von der Mitte nach außen, ihre kurzen und langen Stücke sind Morsezeichen.
   Feld 700 × 900. Nach der Nachricht läuft die Linie wie bei jedem Abdruck weiter, mit Poren, Lücken und kleinen Gabeln. */
(function (wo) {
'use strict';
const S = wo.TFSchrift || (typeof require !== 'undefined' ? require('./schrift.js') : null), T = wo.TFTinte || (typeof require !== 'undefined' ? require('./tinte.js') : null);
const B = 700, H = 900, MX = 350, MY = 438, RAND = 322, HALB = 96;
/* ruhiges Rauschen, damit benachbarte Linien gemeinsam schwanken */
function rauschen(saat) { const r = T.folge(saat), g = Array.from({ length: 400 }, () => r() * 2 - 1), w = t => t * t * (3 - 2 * t); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = w(x - i), b = w(y - j), q = (u, v) => g[(((u * 37 + v * 101) % 400) + 400) % 400]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; }
/* Die Schnecke: Ringe um einen senkrechten Kern, jede Runde um p weiter außen */
function schnecke(p, saat) {
  const n = rauschen(saat), aus = []; let u = 0, runde = 0, weg = 0, vor = null; const r0 = 7;
  for (let r = r0; r < RAND; ) {
    const um = 2 * Math.PI * r + 4 * HALB * Math.min(1, r / 60), h = HALB * Math.min(1, r / 60), s = u * um; let x, y; const b = Math.PI * r;
    if (s < b) { const a = Math.PI + s / r; x = Math.cos(a) * r; y = -h + Math.sin(a) * r; } else if (s < b + 2 * h) { x = r; y = -h + (s - b); } else if (s < 2 * b + 2 * h) { const a = (s - b - 2 * h) / r; x = Math.cos(a) * r; y = h + Math.sin(a) * r; } else { x = -r; y = h - (s - 2 * b - 2 * h); }
    const dreh = .3 - .34 * r / RAND, c = Math.cos(dreh), d = Math.sin(dreh); let X = x * c - y * d, Y = x * d + y * c; const q2 = (r / RAND) ** 2; if (Y > 0) { const u = Math.min(1, Y / 260); X *= 1 + .07 * q2 * u * u * (3 - 2 * u); Y *= 1 + .1 * q2 + .26 * q2 * (X / 320) ** 2; } else X *= 1 + Y / 440 * .16 * q2; const k = Math.min(1, r / 90); X += n(X / 95 + 7, Y / 95 + 3) * 13 * k + n(X / 34 + 1, Y / 34 + 9) * 2.6; Y += n(X / 95 + 31, Y / 95 + 17) * 13 * k + n(X / 34 + 21, Y / 34 + 5) * 2.6;
    const q = [MX + X, MY + Y]; if (vor) weg += Math.hypot(q[0] - vor[0], q[1] - vor[1]); q.push(weg, r); aus.push(q); vor = q; const ds = 3.2 / um; u += ds; r += p * ds; if (u >= 1) { u -= 1; runde++; }
  }
  return aus;
}
/* Nachricht in Längen: Punkt 1, Strich 3, dazwischen 1, zwischen Buchstaben 3, zwischen Wörtern 7 */
function takt(text, l) { const w = S.grund(text, l).split(' ').filter(Boolean), aus = []; w.forEach((x, i) => { if (i) aus[aus.length - 1].nach = 6.4; [...x].forEach((z, j) => { if (j) aus[aus.length - 1].nach = 2.9; const m = S.MORSE[z] || ''; [...m].forEach((c, k) => aus.push({ c, lang: c === '.' ? 1 : 3, nach: .95, q: z, erst: k === 0, letzt: k === m.length - 1, wort: i })); }); }); return aus; }
function baue(text, l, saat) {
  saat = saat || 11; const z = takt(text, l), summe = z.reduce((s, t) => s + t.lang + t.nach, 0) || 1; let p = 18.5, sp = schnecke(p, saat), lang = sp[sp.length - 1][2], e = (lang - 60) * .8 / summe; e = Math.min(17.5, Math.max(9.5, e)); if (summe * e > lang - 80) { p = Math.max(12, p * (lang - 80) / (summe * e)); sp = schnecke(p, saat); lang = sp[sp.length - 1][2]; e = Math.max(p * .5, Math.min(e, (lang - 60) / summe)); }
  const passt = summe * e <= lang - 20, r = T.folge(saat * 31 + 5), stuecke = []; let pos = 22; for (const t of z) { stuecke.push({ von: pos, bis: pos + t.lang * e, z: t }); pos += (t.lang + t.nach) * e; } const ende = pos; pos += e * 5;
  while (pos < lang) { const L = 40 + r() * r() * 760; stuecke.push({ von: pos, bis: Math.min(lang, pos + L) }); pos += L + e * (.55 + r() * .6); }
  let i = 0; for (const s of stuecke) { while (i < sp.length - 1 && sp[i][2] < s.von) i++; const a = []; let j = i; while (j < sp.length && sp[j][2] <= s.bis) a.push(sp[j++]); if (a.length < 2 && j < sp.length) a.push(sp[j]); s.pts = a; }
  return { stuecke: stuecke.filter(s => s.pts.length > 1), sp, p, e, ende, lang, passt, saat, takte: z };
}
/* Zeichnen auf 700 × 900; o: { farbe, bis: Weg auf der Linie, hell: Weg des Fingers, hellfarbe, fein: false = ohne Druckerschwärze-Rand } */
function zuege(c, a, o, wahl) {
  const n = rauschen(a.saat + 3), breit = a.p * .62, bis = o.bis === undefined ? 1e9 : o.bis; c.beginPath();
  for (const s of a.stuecke) { if (s.von > bis) break; if (wahl && !wahl(s)) continue; const pts = s.pts, m = pts.length; let vl = null, vr = null; for (let i = 0; i < m; i++) { const u = pts[Math.max(0, i - 1)], v = pts[Math.min(m - 1, i + 1)], L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, rand = Math.max(0, Math.min(1, (RAND + 4 - pts[i][3]) / 44)), druck = .86 + .3 * n(pts[i][0] / 70, pts[i][1] / 70) + .16 * n(pts[i][0] / 9, pts[i][1] / 9), an = Math.min(1, .7 + Math.min(i, m - 1 - i) * .18), w = breit / 2 * druck * (.4 + .6 * rand) * an, nx = -(v[1] - u[1]) / L * w, ny = (v[0] - u[0]) / L * w, l = [pts[i][0] + nx, pts[i][1] + ny], q = [pts[i][0] - nx, pts[i][1] - ny]; if (vl) T.viereck(c, vl, l, q, vr); vl = l; vr = q; if (!i || i === m - 1 || i % 4 === 0) { c.moveTo(pts[i][0] + w, pts[i][1]); c.arc(pts[i][0], pts[i][1], w, 0, Math.PI * 2); } } }
  c.fill();
}
const zahl = f => { const m = /^#(..)(..)(..)$/.exec(f); return m ? m.slice(1).map(x => parseInt(x, 16)) : [26, 29, 40]; };
function male(c, a, o) {
  o = o || {}; if (o.fein === false || typeof document === 'undefined') { c.fillStyle = o.farbe || '#1a1d28'; zuege(c, a, o); if (o.hell !== undefined) { c.fillStyle = o.hellfarbe || '#8e1b1b'; zuege(c, a, o, s => s.z && s.von < o.hell); } return; }
  /* wie von einem echten Finger: Rand der Linien ausgefranst, Farbe ungleich dick, Falten und Poren */
  const l = document.createElement('canvas'); l.width = B; l.height = H; const x = l.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; zuege(x, a, o); const r = T.folge(a.saat * 17 + 9); x.globalCompositeOperation = 'destination-out'; x.lineCap = 'round';
  for (const s of a.stuecke) for (let i = 5; i < s.pts.length - 5; i += 5 + Math.floor(r() * 8)) { x.beginPath(); x.arc(s.pts[i][0] + (r() - .5) * 3, s.pts[i][1] + (r() - .5) * 3, a.p * (.05 + r() * .045), 0, 7); x.fill(); }
  for (let k = 0; k < 6; k++) { const y = 480 + r() * 330, X = 40 + r() * 440; x.lineWidth = .8 + r() * 1.7; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + 60 + r() * 60, y + (r() - .5) * 46, X + 120 + r() * 130, y + (r() - .5) * 90); x.stroke(); }
  const d = x.getImageData(0, 0, B, H), q = d.data, n1 = rauschen(a.saat + 40), n2 = rauschen(a.saat + 41), [R, G, Bl] = zahl(o.farbe || '#1a1d28'), z = T.folge(a.saat + 77), al = new Uint8Array(B * H); for (let i = 0; i < al.length; i++) al[i] = q[i * 4 + 3];
  for (let y = 0; y < H; y++) for (let X = 0; X < B; X++) { const i = y * B + X; let s = al[i] * 2; if (X && X < B - 1 && y && y < H - 1) s += al[i - 1] + al[i + 1] + al[i - B] + al[i + B]; else s = al[i] * 6; s /= 1530; if (!s) { q[i * 4 + 3] = 0; continue; } const g = n1(X / 88, y / 88), k = s + n2(X / 3.1, y / 3.1) * .2 + g * .17 - .06; let v = Math.max(0, Math.min(1, (k - .3) / .34)); v *= .84 + .1 * g + z() * .1; q[i * 4] = R; q[i * 4 + 1] = G; q[i * 4 + 2] = Bl; q[i * 4 + 3] = Math.max(0, Math.min(255, v * 255)); }
  x.globalCompositeOperation = 'source-over'; x.putImageData(d, 0, 0); if (o.hell !== undefined) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = o.hellfarbe || '#8e1b1b'; zuege(x, a, o, s => s.z && s.von < o.hell); } c.drawImage(l, 0, 0);
}
/* Punkt auf der Linie zu einem Weg, und der Weg zum nächsten Punkt (für den Finger) */
function ort(a, weg) { let lo = 0, hi = a.sp.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a.sp[m][2] < weg) lo = m + 1; else hi = m; } return a.sp[lo]; }
wo.TFAbdruck = { B, H, baue, male, ort, takt, rauschen };
})(typeof self !== 'undefined' ? self : globalThis);
/* Die geheime Postkarte: Rückseite mit Tinte, Marke und Poststempel, Vorderseite mit gemaltem Bild. Alles auf Leinwand, quer 1240 × 790 oder hoch 790 × 1180. */
(function (wo) {
'use strict';
const S = wo.TFSchrift, T = wo.TFTinte, A = wo.TFAbdruck, HAND = "'La Belle Aurore'", TITEL = "'Playfair Display'", TYPE = "'Special Elite'", DRUCK = '#5b4630';
const FARBEN = { blau: '#1d2740', sepia: '#4a2c17', violett: '#43265c', rot: '#7c1a1c' }, MARKEN = { rot: '#a5352c', gruen: '#3e6b4a', blau: '#2f5479', violett: '#6a4a83' };
/* Lage der Marke in Achteln, das Kürzel im Link ist die Stelle in dieser Liste */
const LAGEN = [0, 45, 90, 135, 180, 225, 270, 315];
const lw = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* Papier: vergilbt, Fasern, Flecken, abgestoßene Kanten. Einmal je Größe */
const papiere = {};
function papier(w, h, saat) {
  const k = [w, h, saat].join(); if (papiere[k]) return papiere[k]; const c = lw(w, h), x = c.getContext('2d'), r = T.folge(saat || 3), n1 = A.rauschen(saat || 3), n2 = A.rauschen((saat || 3) + 9), d = x.createImageData(w, h), q = d.data;
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) { const i = (y * w + X) * 4, kante = Math.min(X, y, w - 1 - X, h - 1 - y) / (Math.min(w, h) * .11), g = n1(X / 170, y / 150) * 7 + n2(X / 46, y / 40) * 3 + n1(X / 7, y / 2.6) * 2.2 + (r() - .5) * 8 - Math.max(0, 1 - kante) ** 2 * (20 + 16 * n2(X / 60, y / 60)); q[i] = 233 + g; q[i + 1] = 218 + g * 1.05; q[i + 2] = 186 + g * 1.35; q[i + 3] = 255; }
  x.putImageData(d, 0, 0); for (let i = 0; i < 4; i++) { const X = r() * w, Y = r() * h, R = 26 + r() * 74, f = r() * 6; for (let j = 0; j < 9; j++) { x.beginPath(); for (let u = 0; u <= 40; u++) { const a = u / 40 * Math.PI * 2, q = (R - j * 2.2) * (1 + .1 * Math.sin(a * 2 + f) + .06 * Math.sin(a * 5 + f * 3) + .03 * Math.sin(a * 9 + f)); if (u) x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); else x.moveTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fillStyle = 'rgba(122,84,34,.011)'; x.fill(); } }
  return papiere[k] = c;
}
/* Marke: eigener Stich mit Schlüsselloch, gezähnt, 150 × 184 um den Mittelpunkt */
const marken = {};
function marke(farbe, wert) {
  const k = farbe + wert; if (marken[k]) return marken[k]; const w = 300, h = 368, c = lw(w, h), x = c.getContext('2d'), f = MARKEN[farbe] || MARKEN.rot; x.fillStyle = '#efe5cd'; x.fillRect(12, 12, w - 24, h - 24); x.globalCompositeOperation = 'destination-out'; const loch = (X, Y) => { x.beginPath(); x.arc(X, Y, 7.4, 0, 7); x.fill(); }; for (let i = 0; i <= 13; i++) { const X = 12 + i * (w - 24) / 13; loch(X, 11); loch(X, h - 11); } for (let i = 0; i <= 16; i++) { const Y = 12 + i * (h - 24) / 16; loch(11, Y); loch(w - 11, Y); } x.globalCompositeOperation = 'source-over';
  x.fillStyle = f; x.fillRect(32, 32, w - 64, h - 64); const M = w / 2, MY = 176, hell = 'rgba(240,229,206,'; x.save(); x.beginPath(); x.rect(38, 38, w - 76, h - 76); x.clip(); x.strokeStyle = hell + '.34)'; x.lineWidth = 1.5; for (let i = 0; i < 74; i++) { x.beginPath(); x.moveTo(0, i * 5 + 3); x.lineTo(w, i * 5 + 3); x.stroke(); } x.restore();
  x.fillStyle = f; x.beginPath(); x.ellipse(M, MY, 92, 104, 0, 0, 7); x.fill(); x.strokeStyle = hell + '.95)'; x.lineWidth = 4; x.stroke(); x.lineWidth = 1.6; x.beginPath(); x.ellipse(M, MY, 84, 96, 0, 0, 7); x.stroke();
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r1 = i % 2 ? 50 : 42, r2 = i % 3 ? 76 : 80; x.lineWidth = i % 2 ? 1.5 : 2.4; x.strokeStyle = hell + (i % 2 ? '.6)' : '.85)'); x.beginPath(); x.moveTo(M + Math.cos(a) * r1, MY + Math.sin(a) * r1 * 1.15); x.lineTo(M + Math.cos(a) * r2, MY + Math.sin(a) * r2 * 1.15); x.stroke(); }
  x.fillStyle = '#efe5cd'; x.beginPath(); x.arc(M, MY - 14, 21, 0, 7); x.fill(); x.beginPath(); x.moveTo(M - 9, MY); x.lineTo(M + 9, MY); x.lineTo(M + 19, MY + 44); x.lineTo(M - 19, MY + 44); x.closePath(); x.fill();
  x.fillStyle = f; x.fillRect(32, 280, w - 64, 56); x.strokeStyle = hell + '.95)'; x.lineWidth = 2.5; x.strokeRect(39, 39, w - 78, h - 78); x.beginPath(); x.moveTo(39, 283); x.lineTo(w - 39, 283); x.stroke(); x.fillStyle = '#efe5cd'; x.textAlign = 'center'; x.font = `700 28px ${TITEL}`; x.fillText('TRUTH FILES', M, 318); for (const s of [-1, 1]) { x.fillStyle = f; x.beginPath(); x.arc(M + s * 88, 62, 27, 0, 7); x.fill(); x.strokeStyle = hell + '.95)'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = '#efe5cd'; x.font = `700 36px ${TITEL}`; x.fillText(wert || '2', M + s * 88, 75); }
  const r = T.folge(8), d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const g = (r() - .5) * 20; d.data[i] += g; d.data[i + 1] += g; d.data[i + 2] += g; } x.putImageData(d, 0, 0); return marken[k] = c;
}
/* Tagesstempel mit Wellen, ungleich gedrückt */
function stempel(c, X, Y, ort, datum, welle, saat) {
  const l = lw(520, 220), x = l.getContext('2d'); x.strokeStyle = x.fillStyle = '#15130f'; x.lineWidth = 4; const M = 100, my = 110; x.beginPath(); x.arc(M, my, 82, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(M, my, 52, 0, 7); x.stroke(); x.textAlign = 'center'; x.font = `21px ${TYPE}`; const rund = (t, r, von, um) => { const z = [...t], b = z.map(q => x.measureText(q).width + 3), s = b.reduce((p, q) => p + q, 0); let a = von - (um ? -1 : 1) * s / 2 / r; z.forEach((q, i) => { a += (um ? -1 : 1) * b[i] / 2 / r; x.save(); x.translate(M + Math.cos(a) * r, my + Math.sin(a) * r); x.rotate(a + (um ? -Math.PI / 2 : Math.PI / 2)); x.fillText(q, 0, um ? 14 : 0); x.restore(); a += (um ? -1 : 1) * b[i] / 2 / r; }); };
  rund(ort.toUpperCase(), 59, -Math.PI / 2); x.font = `26px ${TYPE}`; datum.forEach((t, i) => x.fillText(t, M, my - 12 + i * 27 + (datum.length < 3 ? 10 : 0))); x.font = `17px ${TYPE}`; rund('✦', 60, Math.PI / 2, true);
  if (welle) { x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); for (let u = 0; u <= 60; u++) { const a = 192 + u * 5.2, b = 56 + i * 22 + Math.sin(u * .33) * 6.5; if (u) x.lineTo(a, b); else x.moveTo(a, b); } x.stroke(); } }
  const n = A.rauschen((saat || 4) + 60), d = x.getImageData(0, 0, 520, 220); for (let i = 3; i < d.data.length; i += 4) { const p = (i - 3) / 4, u = p % 520, v = (p / 520) | 0; d.data[i] *= Math.max(.12, Math.min(.86, .6 + n(u / 60, v / 60) * .5 + n(u / 2.4, v / 2.4) * .34)); } x.putImageData(d, 0, 0); c.save(); c.translate(X, Y); c.rotate(-.12); c.globalCompositeOperation = 'multiply'; c.drawImage(l, -M, -my); c.restore();
}
/* Handschrift mit der Schriftart der Seite: Zeilen brechen, größte passende Größe, für Spiegelschrift gewendet */
function hand(c, text, x, y, b, h, o) {
  const w = String(text).split(/(\s+)/).filter(t => t.trim() || /\n/.test(t)); let g = o.max || 44, zl; const brich = () => { c.font = `${g}px ${HAND}`; zl = [[]]; let br = 0; const lz = c.measureText(' ').width * 1.25; for (const t of w) { if (/\n/.test(t)) { zl.push([]); br = 0; continue; } const m = c.measureText(t).width; if (br && br + lz + m > b) { zl.push([]); br = 0; } if (br) br += lz; zl[zl.length - 1].push([t, br]); br += m; } return zl.length * g * 1.18 <= h && zl.every(z => !z.length || z[z.length - 1][1] + c.measureText(z[z.length - 1][0]).width <= b + 1); }; while (!brich() && g > 9) g *= .95;
  c.save(); if (o.spiegel) { c.translate(x * 2 + b, 0); c.scale(-1, 1); } c.fillStyle = o.farbe; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; let nr = 0; const r = T.folge(o.saat || 5); zl.forEach((z, i) => z.forEach(([t, br]) => { nr++; c.globalAlpha = .8 + .2 * r(); if (o.bis === undefined || nr <= o.bis) { c.save(); c.translate(x + br, y + g * .86 + i * g * 1.18 + (r() - .5) * g * .06); c.rotate((r() - .5) * .02); c.fillText(t, 0, 0); c.restore(); } })); c.restore(); return { g, hoch: zl.length * g * 1.18, n: nr };
}
/* Der Geheimtext in ein Feld: Federzeichen, Handschrift oder Fingerabdruck. d: { art, text, k, n, w, seite, l } */
function geheim(c, d, x, y, b, h, o) {
  o = o || {}; const farbe = o.farbe || FARBEN.blau;
  if (d.art === 'p') { const a = A.baue(d.text, d.l, o.saat || 11), s = Math.min(b / A.B, h / A.H); c.save(); c.translate(x + (b - A.B * s) / 2, y + (h - A.H * s) / 2); c.scale(s, s); A.male(c, a, { farbe, bis: o.weg, hell: o.hell, fein: o.fein }); c.restore(); return { abdruck: a, s, x: x + (b - A.B * s) / 2, y: y + (h - A.H * s) / 2 }; }
  if (d.art === 'h') return hand(c, d.text, x, y, b, h, { farbe, max: o.max || 62, bis: o.bis });   // gewöhnliche Schrift, nur für die letzte Karte im Fall
  if (d.art === 's') return hand(c, d.text, x, y, b, h, { farbe, spiegel: true, max: o.max || 46, bis: o.bis });
  if (d.art === 'l' && d.l !== 'es') return hand(c, S.SPRICH[d.l](d.text), x, y, b, h, { farbe, max: o.max || 46, bis: o.bis });
  const w = S.schreibe(d.art, d.text, d, d.l), s = T.satz(w, b, h, { max: o.max || (d.art === 't' ? 74 : d.art === 'm' || d.art === 'k' ? 46 : 44), min: o.min || 6, mitte: o.mitte }); T.male(c, s, { x, y: y + (d.art === 't' ? s.g * .24 : 0), farbe, bis: o.bis, saat: o.saat, ruhig: o.ruhig }); return s;
}
/* Rückseite. d: { l, art, text, …, an, von, tinte, marke, lage, tag, ort, titel, platzL, platzR } */
function rueck(c, W, H, d, o) {
  o = o || {}; const hoch = H > W; c.save(); c.drawImage(papier(W, H, d.saat || 3), 0, 0); c.textBaseline = 'alphabetic'; c.fillStyle = c.strokeStyle = DRUCK; c.globalAlpha = .82; c.textAlign = 'center'; const farbe = FARBEN[d.tinte] || FARBEN.blau;
  const f = hoch ? { titelx: 268, titely: 92, tg: 46, fx: 46, fy: 420, fb: W - 92, fh: H - 474, ax: 50, ay: 214, ab: 440, mx: W - 128, my: 148, ms: .5, sx: W - 268, sy: 152 } : { titelx: W / 2, titely: 88, tg: 56, fx: 52, fy: 176, fb: 596, fh: H - 232, ax: 716, ay: 430, ab: 470, mx: W - 128, my: 146, ms: .5, sx: W - 316, sy: 150 };
  c.font = `900 ${f.tg}px ${TITEL}`; c.fillText(d.titel || 'POST CARD', f.titelx, f.titely); c.lineWidth = 2; const tb = c.measureText(d.titel || 'POST CARD').width; c.beginPath(); c.moveTo(f.titelx - tb * .32, f.titely + 20); c.lineTo(f.titelx - 14, f.titely + 20); c.moveTo(f.titelx + 14, f.titely + 20); c.lineTo(f.titelx + tb * .32, f.titely + 20); c.stroke(); c.save(); c.translate(f.titelx, f.titely + 20); c.rotate(Math.PI / 4); c.fillRect(-5, -5, 10, 10); c.restore();
  c.font = `17px ${TYPE}`; c.globalAlpha = .66; if (hoch) { c.beginPath(); c.moveTo(46, 392); c.lineTo(W - 46, 392); c.stroke(); } else { if (d.platzL) c.fillText(d.platzL, 350, 146); if (d.platzR) c.fillText(d.platzR, 890, 346, 420); c.beginPath(); c.moveTo(682, 150); c.lineTo(682, H - 50); c.stroke(); }
  c.setLineDash([3, 6]); c.strokeRect(f.mx - 80, f.my - 97, 160, 194); c.setLineDash([]); for (let i = 0; i < (hoch ? 2 : 4); i++) { c.beginPath(); c.moveTo(f.ax, f.ay + i * 82); c.lineTo(f.ax + f.ab, f.ay + i * 82); c.stroke(); } c.globalAlpha = 1;
  if (d.zeilen) d.zeilen.forEach((t, i) => hand(c, t, f.ax + 12 + (hoch ? 0 : i * 7), f.ay - 58 + i * 82, f.ab - 24, 74, { farbe, max: 52, saat: 5 + i })); else if (d.an) hand(c, d.an, f.ax + 12, f.ay - 58, f.ab - 24, 74, { farbe, max: 52 }); if (d.von) { c.font = `17px ${TYPE}`; c.fillStyle = DRUCK; c.globalAlpha = .7; c.textAlign = 'left'; if (d.vonwort) c.fillText(d.vonwort, f.ax, f.ay + (hoch ? 1 : 3) * 82 - 14); c.globalAlpha = 1; const vb = d.vonwort ? c.measureText(d.vonwort).width + 14 : 0; hand(c, d.von, f.ax + 12 + vb, f.ay + (hoch ? 1 : 3) * 82 - 54, f.ab - 30 - vb, 66, { farbe, max: 44 }); }
  const m = marke(d.marke || 'rot', d.wert); c.save(); c.translate(f.mx, f.my); c.rotate(LAGEN[d.lage || 0] * Math.PI / 180 + .02); const enge = (d.lage || 0) % 2 ? .82 : 1; c.shadowColor = 'rgba(40,24,8,.45)'; c.shadowBlur = 7; c.shadowOffsetY = 3; c.drawImage(m, -75 * enge, -92 * enge, 150 * enge, 184 * enge); c.restore();
  if (o.stempel !== false && d.tag) stempel(c, f.sx, f.sy, d.ort || 'Truth Files', d.tag, true, d.saat); let erg = null; if (d.text && o.text !== false) erg = geheim(c, d, f.fx, f.fy, f.fb, f.fh, { farbe, bis: o.bis, weg: o.weg, hell: o.hell, max: hoch ? undefined : o.max }); c.restore(); return { erg, feld: f };
}
/* Vorderseite: gemaltes Bild mit weißem Rand und gedruckter Zeile, wie um 1909 */
function front(c, W, H, bild, zeile, o) {
  o = o || {}; c.save(); c.drawImage(papier(W, H, 21), 0, 0); const r = Math.round(Math.min(W, H) * .035), un = zeile ? Math.round(Math.min(W, H) * .078) : r, b = W - 2 * r, h = H - r - un; if (bild) { const iw = bild.naturalWidth || bild.width, ih = bild.naturalHeight || bild.height, s = Math.max(b / iw, h / ih), sw = b / s, sh = h / s; c.filter = 'none'; c.drawImage(bild, (iw - sw) * (o.fx === undefined ? .5 : o.fx), (ih - sh) * (o.fy === undefined ? .4 : o.fy), sw, sh, r, r, b, h); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(214,170,98,.5)'; c.fillRect(r, r, b, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(238,222,190,.55)'; c.fillRect(r, r, b, h); c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(60,40,20,.5)'; c.lineWidth = 1.5; c.strokeRect(r, r, b, h); }
  if (zeile) { c.fillStyle = '#5a2a1c'; c.textAlign = 'left'; c.textBaseline = 'middle'; let g = Math.round(un * .52); do { c.font = `italic 400 ${g}px ${TITEL}`; g--; } while (c.measureText(zeile).width > b - 20 && g > 10); c.fillText(zeile, r + 6, H - un * .5); } c.restore();
}
wo.TFKarte = { FARBEN, MARKEN, LAGEN, papier, marke, stempel, hand, geheim, rueck, front, lw };
})(typeof self !== 'undefined' ? self : globalThis);
/* Die Messingscheibe: zwei Ringe mit eingravierten Buchstaben, echtes Licht auf gebürstetem Metall (kleiner WebGL-Zeichner), ohne WebGL gemalt.
   Außen steht das Zeichen auf der Karte, innen der Klartext. drehen(k) stellt innen A unter den k-ten Buchstaben außen. */
(function (wo) {
'use strict';
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TAU = Math.PI * 2, G = 1024;
const RA = .985, RI = .735, RM = .5, RK = .1;   // Außenrand, Rand der inneren Scheibe, innerer Zierring, Knopf
/* Höhenbild: Rot = äußerer Ring, Grün = innere Scheibe (dreht sich), Blau = Schmutz und Kratzer. 128 = Fläche, dunkler = tiefer */
function hoehen(schrift) {
  const c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d'), M = G / 2, bild = (fn) => { x.globalCompositeOperation = 'source-over'; x.fillStyle = '#808080'; x.fillRect(0, 0, G, G); fn(); return x.getImageData(0, 0, G, G).data; };
  const kreis = (r, w, f) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(M, M, r * M, 0, TAU); x.stroke(); }, strich = (a, r1, r2, w, f) => { x.strokeStyle = f; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(M + Math.sin(a) * r1 * M, M - Math.cos(a) * r1 * M); x.lineTo(M + Math.sin(a) * r2 * M, M - Math.cos(a) * r2 * M); x.stroke(); };
  const buch = (r, px, f) => { x.fillStyle = f; x.font = `700 ${px}px ${schrift}`; x.textAlign = "center"; x.textBaseline = 'alphabetic'; [...AZ].forEach((b, i) => { x.save(); x.translate(M, M); x.rotate(i / 26 * TAU); x.translate(0, -r * M); const m = x.measureText(b); x.fillText(b, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.restore(); }); };
  const a = bild(() => { kreis(RA - .012, 9, '#b4b4b4'); kreis(RA - .034, 5, '#3c3c3c'); kreis(RI + .02, 5, '#3c3c3c'); buch(.866, 92, '#101010'); for (let i = 0; i < 26; i++) { strich((i + .5) / 26 * TAU, .775, .95, 3.2, '#4a4a4a'); strich(i / 26 * TAU, .762, .785, 5, '#2a2a2a'); } });
  const b = bild(() => { kreis(RI - .012, 9, '#b4b4b4'); kreis(RI - .036, 5, '#3c3c3c'); kreis(RM, 5, '#3c3c3c'); kreis(RM - .022, 3, '#4a4a4a'); buch(.618, 84, '#101010'); for (let i = 0; i < 26; i++) { strich((i + .5) / 26 * TAU, .525, .69, 3.2, '#4a4a4a'); strich(i / 26 * TAU, .7, .72, 5, '#2a2a2a'); }
    /* Zierde: Strahlenkranz wie auf einem alten Zifferblatt */
    for (let i = 0; i < 52; i++) strich(i / 52 * TAU, i % 2 ? .3 : .24, .43, i % 2 ? 2.2 : 4, '#4e4e4e'); kreis(.455, 3, '#4a4a4a'); kreis(.215, 5, '#404040'); for (let i = 0; i < 13; i++) { const w = i / 13 * TAU; x.fillStyle = '#404040'; x.beginPath(); x.arc(M + Math.sin(w) * .4775 * M, M - Math.cos(w) * .4775 * M, 5, 0, 7); x.fill(); } });
  const s = bild(() => { let z = 5; const r = () => (z = (z * 1664525 + 1013904223) >>> 0) / 4294967296; for (let i = 0; i < 260; i++) { x.globalAlpha = .05 + r() * .16; x.fillStyle = r() < .6 ? '#000' : '#fff'; x.beginPath(); x.ellipse(r() * G, r() * G, 6 + r() * 60, 4 + r() * 34, r() * 3, 0, 7); x.fill(); } for (let i = 0; i < 90; i++) { x.globalAlpha = .1 + r() * .3; x.strokeStyle = r() < .5 ? '#fff' : '#111'; x.lineWidth = .6 + r() * 1.2; const X = r() * G, Y = r() * G, w = r() * TAU, L = 20 + r() * 160; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(w) * L, Y + Math.sin(w) * L); x.stroke(); } x.globalAlpha = 1; });
  const d = x.createImageData(G, G); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = a[i]; d.data[i + 1] = b[i]; d.data[i + 2] = s[i]; d.data[i + 3] = 255; } return d;
}
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform float w;uniform vec2 l;uniform float g;uniform float px;
const float TAU=6.2831853;
float h(vec2 p,float k){vec4 c=texture2D(t,p*.5+.5);return k<.5?c.r:c.g;}
float rausch(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ring(float r,float a){float f=0.,s=1.;for(int i=0;i<4;i++){f+=(rausch(vec2(floor(r*340.*s)+7.,3.))-.5)/s;s*=1.9;}return f+.12*sin(a*3.)*(rausch(vec2(floor(r*90.),9.))-.5);}
void main(){vec2 p=vec2(v.x,-v.y)*1.045;float r=length(p);float weich=px*1.6;float rand=1.-smoothstep(${RA.toFixed(3)}-weich,${RA.toFixed(3)}+weich,r);
 float schatten=(1.-smoothstep(.93,1.045,length(p-vec2(.012,.022))))*.62;
 if(rand<=0.){gl_FragColor=vec4(0.,0.,0.,schatten);return;}
 float innen=1.-smoothstep(${RI.toFixed(3)}-weich,${RI.toFixed(3)}+weich,r);float c=cos(w),s=sin(w);vec2 q=mat2(c,-s,s,c)*p;vec2 u=mix(p,q,step(.5,innen));float k=step(.5,innen);
 float e=max(px*1.3,.0016);vec2 dh=vec2(h(u+vec2(e,0.),k)-h(u-vec2(e,0.),k),h(u+vec2(0.,e),k)-h(u-vec2(0.,e),k))/(2.*e);if(k>.5)dh=mat2(c,s,-s,c)*dh;
 float tief=1.-smoothstep(.12,.46,h(u,k));vec2 rd=r>0.?p/r:vec2(0.);float a=atan(p.y,p.x);
 vec3 n=vec3(-dh*.030,1.);
 float kante=smoothstep(${RA.toFixed(3)}-.02,${RA.toFixed(3)},r)*1.1+smoothstep(${RI.toFixed(3)}-.016,${RI.toFixed(3)},r)*innen*1.2;n.xy+=rd*kante;
 float knopf=1.-smoothstep(${RK.toFixed(3)}-weich,${RK.toFixed(3)}+weich,r);if(knopf>.5){vec2 b=p/${RK.toFixed(3)};n=vec3(b*1.15,sqrt(max(.05,1.-dot(b,b)*.82)));tief=0.;}
 else{float kerbe=smoothstep(${RK.toFixed(3)}+.022,${RK.toFixed(3)},r);n.xy-=rd*kerbe*.7;}
 float bs=ring(r,k>.5?a-w:a);n.xy+=rd*bs*.10;n=normalize(n);
 vec3 L=normalize(vec3(l-p,.92)),V=vec3(0.,0.,1.),H=normalize(L+V);vec3 T=normalize(vec3(-rd.y,rd.x,0.));if(knopf>.5)T=vec3(0.);
 float th=dot(T,H);float ani=pow(sqrt(max(0.,1.-th*th)),70.)*max(0.,dot(n,L));float nh=max(0.,dot(n,H));float blank=pow(nh,42.);
 vec3 L2=normalize(vec3(vec2(1.25,.55)-p,.8)),H2=normalize(L2+V);float th2=dot(T,H2);float ani2=pow(sqrt(max(0.,1.-th2*th2)),46.)*max(0.,dot(n,L2));
 float ab=1.-.33*length(l-p);ab=clamp(ab,.42,1.);float sch=texture2D(t,p*.5+.5).b;float alt=clamp((sch-.5)*1.6,-.5,.5);
 vec3 mess=mix(vec3(.62,.41,.15),vec3(.80,.57,.25),.5+alt*.6);mess=mix(mess,vec3(.40,.30,.14),smoothstep(.56,1.,r)*.22);
 float diff=max(0.,dot(n,L));vec3 f=mess*(.27+.47*diff*ab)+vec3(1.,.80,.46)*ani*.62*ab+vec3(1.,.90,.66)*blank*.55*ab+vec3(.62,.60,.56)*ani2*.24;
 if(knopf>.5)f=mess*(.12+.55*diff*ab)+vec3(1.,.88,.62)*pow(nh,64.)*1.1*ab+vec3(.45,.58,.75)*pow(max(0.,dot(n,H2)),40.)*.25;
 float ao=1.-.55*smoothstep(${RI.toFixed(3)}+.045,${RI.toFixed(3)},r)*(1.-innen);ao*=1.-.5*smoothstep(${RK.toFixed(3)}+.05,${RK.toFixed(3)},r)*(1.-knopf);f*=ao;
 f=mix(f,vec3(.055,.034,.02)+f*.10,tief*.93);f*=1.+alt*.16;f+=(rausch(gl_FragCoord.xy)-.5)*.028;
 f+=vec3(1.,.62,.2)*g*(.10+.5*ani)*step(.5,innen);
 f=f/(1.+f*.18);f=pow(max(f,0.),vec3(.94));gl_FragColor=vec4(f*rand,mix(schatten,1.,rand));}`;
/* leinwand füllen; o: { schrift, still (kein Ton), klick(k) bei jeder Raste } */
function bauen(cv, o) {
  o = o || {}; const gl = o.ohne ? null : cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); let W = 0, winkel = 0, ziel = 0, licht = [-.55, -.75], lz = [-.55, -.75], glut = 0, raf = 0, weg = false, z = null, bereit = false, ctx = null, malt = null, ersatz = null;
  const st = { get winkel() { return winkel; }, webgl: !!gl, setze, ziele, licht: (x, y) => { lz = [x, y]; an(); }, leuchte: v => { glut = v; an(); }, groesse, weg: () => { weg = true; cancelAnimationFrame(raf); if (ersatz) ersatz.remove(); }, zeichne: () => bild(), get bereit() { return bereit; } };
  function setze(w) { winkel = ziel = w; an(); } function ziele(w) { ziel = w; an(); }
  function groesse() { const d = Math.min(2, wo.devicePixelRatio || 1), b = cv.clientWidth || cv.width; const n = Math.round(b * d); if (n && n !== W) { W = n; cv.width = cv.height = n; if (ersatz) ersatz.width = ersatz.height = n; an(); } }
  if (gl) {
    const sh = (a, q) => { const s = gl.createShader(a); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    try { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); z = { w: gl.getUniformLocation(pr, 'w'), l: gl.getUniformLocation(pr, 'l'), g: gl.getUniformLocation(pr, 'g'), px: gl.getUniformLocation(pr, 'px') };
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); const lade = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hoehen(o.schrift || 'serif')); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); bereit = true; an(); }; lade(); if (document.fonts && document.fonts.load) document.fonts.load(`700 80px ${o.schrift || 'serif'}`).then(lade, () => {}); } catch (e) { z = null; }
  }
  /* Gibt die Grafikkarte auf, liegt die gemalte Scheibe unter der leeren Leinwand; gegriffen wird weiter an der alten */
  function vonHand() { z = null; st.webgl = false; if (ctx || weg) return; let wohin = cv; if (gl) { ersatz = wohin = document.createElement('canvas'); ersatz.className = cv.className; ersatz.setAttribute('aria-hidden', 'true'); ersatz.width = ersatz.height = W || 300; cv.before(ersatz); cv.style.opacity = 0; } ctx = wohin.getContext('2d'); if (!ctx) return; const mach = () => { malt = gemalt(o.schrift || 'serif'); bereit = true; an(); }; mach(); if (document.fonts && document.fonts.load) document.fonts.load(`700 80px ${o.schrift || 'serif'}`).then(mach, () => {}); }
  if (!z) vonHand(); else cv.addEventListener('webglcontextlost', vonHand);
  function bild() { if (!W) return; if (z) { gl.viewport(0, 0, W, W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(z.w, winkel); gl.uniform2f(z.l, licht[0], licht[1]); gl.uniform1f(z.g, glut); gl.uniform1f(z.px, 2 / W); gl.drawArrays(gl.TRIANGLES, 0, 3); } else if (ctx && malt) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, W); const s = W / G; ctx.setTransform(s, 0, 0, s, 0, 0); ctx.drawImage(malt[0], 0, 0); ctx.translate(G / 2, G / 2); ctx.rotate(winkel); ctx.drawImage(malt[1], -G / 2, -G / 2); ctx.rotate(-winkel); ctx.drawImage(malt[2], -G / 2, -G / 2); } }
  function takt() { raf = 0; if (weg) return; const d = ziel - winkel; winkel += Math.abs(d) < .0006 ? d : d * .3; for (let i = 0; i < 2; i++) licht[i] += (lz[i] - licht[i]) * .08; bild(); if (o.takt) o.takt(winkel); if (Math.abs(ziel - winkel) > .0005 || Math.abs(lz[0] - licht[0]) + Math.abs(lz[1] - licht[1]) > .004) an(); }
  function an() { if (!raf && !weg) raf = requestAnimationFrame(takt); }
  groesse(); return st;
}
/* ohne WebGL: dieselbe Scheibe einmal gemalt, außen, innen und der Knopf getrennt */
function gemalt(schrift) {
  const lage = (r0, r1, fn) => { const c = document.createElement('canvas'); c.width = c.height = G; const x = c.getContext('2d'), M = G / 2; const g = x.createConicGradient ? x.createConicGradient(-2.2, M, M) : x.createLinearGradient(0, 0, G, G); [[0, '#f0cf86'], [.09, '#a87a33'], [.24, '#6d4a1c'], [.36, '#a5772f'], [.5, '#e2bb6b'], [.62, '#9a6d2b'], [.76, '#604016'], [.9, '#a87a33'], [1, '#f0cf86']].forEach(([a, f]) => g.addColorStop(a, f)); x.fillStyle = g; x.beginPath(); x.arc(M, M, r1 * M, 0, TAU); if (r0) x.arc(M, M, r0 * M, 0, TAU, true); x.fill(); fn(x, M); return c; };
  const kr = (x, M, r, w, f) => { x.strokeStyle = f; x.lineWidth = w; x.beginPath(); x.arc(M, M, r * M, 0, TAU); x.stroke(); }, bu = (x, M, r, px) => { x.font = `700 ${px}px ${schrift}`; x.textAlign = "center"; [...AZ].forEach((b, i) => { x.save(); x.translate(M, M); x.rotate(i / 26 * TAU); x.translate(0, -r * M); const m = x.measureText(b), y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; x.fillStyle = 'rgba(255,232,170,.5)'; x.fillText(b, 1.5, y + 2); x.fillStyle = '#1b1008'; x.fillText(b, 0, y); x.restore(); }); };
  const kn = f => f / 1.045; return [lage(kn(RI - .02), kn(RA), (x, M) => { kr(x, M, kn(RA - .03), 4, '#4a3010'); kr(x, M, kn(RI + .02), 5, '#3a250c'); bu(x, M, kn(.866), 82); }), lage(0, kn(RI), (x, M) => { kr(x, M, kn(RI - .01), 5, '#f2d592'); kr(x, M, kn(RI - .035), 4, '#4a3010'); kr(x, M, kn(RM), 4, '#4a3010'); bu(x, M, kn(.618), 74); for (let i = 0; i < 52; i++) { const a = i / 52 * TAU; x.strokeStyle = 'rgba(40,24,8,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(M + Math.sin(a) * .25 * M, M - Math.cos(a) * .25 * M); x.lineTo(M + Math.sin(a) * .41 * M, M - Math.cos(a) * .41 * M); x.stroke(); } }), lage(0, kn(RK), (x, M) => { const g = x.createRadialGradient(M - 16, M - 20, 4, M, M, RK * M); g.addColorStop(0, '#fff0c4'); g.addColorStop(.4, '#c89545'); g.addColorStop(1, '#4e3311'); x.fillStyle = g; x.beginPath(); x.arc(M, M, kn(RK) * M, 0, 7); x.fill(); })];
}
wo.TFScheibe = { bauen, hoehen, AZ };
})(typeof self !== 'undefined' ? self : globalThis);
/* Ein Blatt mit Geheimtext in Tinte, darunter mit Bleistift, was man schon herausgelesen hat. Zeichen antippen, Buchstaben setzen; gleiche Zeichen gehen zusammen.
   woerter kommt aus TFSchrift.schreibe; id(t) nennt gleiche Zeichen gleich. */
(function (wo) {
'use strict';
const T = wo.TFTinte, K = wo.TFKarte, DPR = () => Math.min(2, wo.devicePixelRatio || 1);
const kennung = t => t.a === 'k' || t.a === 'm' ? t.a + String(t.c) : t.a + t.c;
function Blatt(cv, o) {
  const c = cv.getContext('2d'), b = { stift: {}, wahl: null, woerter: o.woerter, fest: {} }; let W = 0, H = 0, satz = null, tinte = null, grund = null, raf = 0, bis = o.schreibt ? 0 : 1e9, an = [], glanz = 0, tot = false; const id = o.id || kennung;
  const zfaktor = () => o.zeile || (o.ohneStift ? undefined : 2.34);
  b.neu = woerter => { b.woerter = woerter; b.stift = {}; b.fest = {}; b.wahl = null; bis = o.schreibt ? 0 : 1e9; b.passe(true); };
  b.passe = zwang => {
    const w = cv.clientWidth || o.breite || 600, fest = typeof o.hoehe === 'function' ? o.hoehe(w) : o.hoehe; if (!w || w === W && !zwang) return; W = w; const rand = o.rand === undefined ? Math.max(14, W * .05) : o.rand, max = o.max || Math.max(20, Math.min(o.gross || 38, W / (o.teiler || 14))), art = ((b.woerter[0] || [])[0] || {}).a;
    satz = T.satz(b.woerter, W - 2 * rand, fest ? fest - 2 * rand - max * .9 : 1e6, { max: art === 't' ? max * 1.7 : max, zeile: zfaktor() && (art === 't' ? 2.02 : zfaktor()), min: 9 }); const oben = rand * .8 + (art === 't' ? satz.g * .22 : 0); H = Math.round(fest || satz.hoch + oben + rand + (o.ohneStift ? 0 : satz.g * .95)); b.rand = rand; b.oben = oben; b.satz = satz;
    const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.height = H + 'px'; tinte = null; grund = null; an = satz.teile.filter(t => t.t); b.anzahl = satz.n; b.zeichne();
  };
  function untergrund() { const d = DPR(), g = K.lw(cv.width, cv.height), x = g.getContext('2d'); if (!o.ohnePapier) { const p = K.papier(1240, 790, o.saat || 3), s = Math.max(g.width / 1240, g.height / 790); x.drawImage(p, 0, 0, g.width / s, g.height / s, 0, 0, g.width, g.height); } return g; }
  function schrift() { const d = DPR(), g = K.lw(cv.width, cv.height), x = g.getContext('2d'); x.scale(d, d); T.male(x, satz, { x: b.rand, y: b.oben, farbe: o.farbe || K.FARBEN.blau, bis, saat: o.saat || 7 }); return g; }
  b.zeichne = () => { if (!raf && !tot) raf = requestAnimationFrame(male); };
  function male() {
    raf = 0; if (!satz || tot) return; const d = DPR(); grund = grund || untergrund(); tinte = tinte || schrift(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(grund, 0, 0); c.setTransform(d, 0, 0, d, 0, 0); const g = satz.g, f = g / 100;
    if (b.wahl !== null) { const k = an[b.wahl] ? id(an[b.wahl].t) : null; an.forEach((t, i) => { if (id(t.t) !== k) return; const x = b.rand + t.x - g * .1, y = b.oben + t.y - g * .1, w = t.b * f + g * .2, h = g * 1.2; c.fillStyle = i === b.wahl ? 'rgba(214,150,40,.42)' : 'rgba(214,150,40,.2)'; c.beginPath(); c.moveTo(x + w * .06, y + h * .03); c.lineTo(x + w * .99, y - h * .02); c.lineTo(x + w * .95, y + h * .99); c.lineTo(x - w * .02, y + h * 1.02); c.closePath(); c.fill(); }); }
    c.drawImage(tinte, 0, 0, cv.width, cv.height, 0, 0, W, H);
    if (!o.ohneStift) for (const t of an) { const s = b.stift[id(t.t)] || (o.lesen && o.lesen(t)); if (!s) { if (o.striche !== false && t.nr < bis) { c.fillStyle = 'rgba(70,58,44,.3)'; c.fillRect(b.rand + t.x + t.b * f / 2 - g * .2, b.oben + t.y + g * 1.7, g * .4, 1); } continue; } const z = T.form({ a: 'b', c: s }), gr = g * (t.t.a === 't' ? .42 : .62), x = b.rand + t.x + t.b * f / 2 - z.b * gr / 200, rot = b.falsch && b.falsch[id(t.t)]; T.male(c, { g: gr, teile: [{ ...z, x: 0, y: 0, nr: t.nr, t: { q: s } }] }, { x, y: b.oben + t.y + g * 1.2, farbe: rot ? '#a3201c' : b.fertig || b.fest[id(t.t)] ? '#8e1b1b' : '#3f4046', breit: b.fertig ? 1.15 : 1, neig: .05 }); }
    if (o.nach) o.nach(c, W, H, satz, b);
  }
  /* Tinte schreibt sich von selbst: Zeichen je Sekunde */
  b.schreibe = (je, fertig) => { let vor = 0; const takt = z => { if (tot) return; if (!vor) vor = z; bis = Math.min(satz.n, (z - vor) / 1000 * (je || 22)); tinte = null; male(); if (bis < satz.n) requestAnimationFrame(takt); else { bis = 1e9; tinte = null; b.zeichne(); if (fertig) fertig(); } }; if (wo.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { bis = 1e9; tinte = null; b.zeichne(); if (fertig) fertig(); } else requestAnimationFrame(takt); };
  b.zeige = n => { bis = n; tinte = null; b.zeichne(); };
  b.sofort = () => { bis = 1e9; tinte = null; b.zeichne(); };
  b.finde = (x, y) => { let r = null, a = 1e9; an.forEach((t, i) => { const g = satz.g, f = g / 100, X = b.rand + t.x + t.b * f / 2, Y = b.oben + t.y + g * .85, dx = Math.max(0, Math.abs(x - X) - t.b * f / 2), dy = Math.max(0, Math.abs(y - Y) - g * .95), q = dx * dx + dy * dy; if (q < a) { a = q; r = i; } }); return a < 400 ? r : null; };
  b.kennung = i => i === null || !an[i] ? null : id(an[i].t); b.zeichen = i => an[i] && an[i].t; b.alle = () => an.map(t => t.t);
  b.waehle = i => { b.wahl = i === null ? null : (i + an.length) % an.length; b.zeichne(); if (o.gewaehlt) o.gewaehlt(b.wahl, b.wahl === null ? null : an[b.wahl].t); };
  b.setze = (k, s) => { if (s) b.stift[k] = s; else delete b.stift[k]; b.falsch = null; b.zeichne(); };
  b.naechstes = () => { const n = an.length, s = b.wahl === null ? -1 : b.wahl; for (let i = 1; i <= n; i++) { const j = (s + i) % n; if (!b.stift[id(an[j].t)]) return j; } return null; };
  b.text = () => { let aus = '', w = null; an.forEach(t => { if (w && t.wort !== w && t.t.wo !== undefined) aus += ' '; w = t.wort; aus += b.stift[id(t.t)] || (o.lesen && o.lesen(t)) || '·'; }); return aus; };
  b.lage = i => { const t = an[i]; if (!t) return null; const f = satz.g / 100; return { x: b.rand + t.x, y: b.oben + t.y, b: t.b * f, g: satz.g }; };
  b.weg = () => { tot = true; cancelAnimationFrame(raf); };
  if (!o.stumm) { cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), i = b.finde(e.clientX - r.left, e.clientY - r.top); if (i !== null) b.waehle(i); }); }
  b.passe(true); return b;
}
wo.TFBlatt = { Blatt, kennung };
})(typeof self !== 'undefined' ? self : globalThis);
/* Geheimschrift (tools/themen.py geheim()): gemeinsame Helfer, Geräusche und die Lösebretter. Im Fall und bei empfangenen Karten arbeiten dieselben Bretter. */
window.TFGeheim = (() => {
  'use strict';
  const daten = document.getElementById('geheim-daten'); if (!daten || !window.TFTinte) return null;
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], D = JSON.parse(daten.textContent), l = D.l, L = D.loes, S = window.TFSchrift, T = window.TFTinte, K = window.TFKarte, AZ = S.AZ, TAU = Math.PI * 2, ORT = document.currentScript.src.replace(/[^/]*$/, '');
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]), klemme = (v, a, b) => Math.max(a, Math.min(b, v)), warte = ms => new Promise(r => setTimeout(r, ms));
  const DP = l === 'fr' ? '\u00a0: ' : ': ';
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }, melde = (e, t) => { if (e) e.textContent = t || ''; };
  const zeichen = (d, t, k) => { const b = neu('button', k); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; if (t) b.setAttribute('aria-label', t); return b; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, dichte = n => Math.min(window.devicePixelRatio || 1, n || 2), hin = (e, b) => e.scrollIntoView({ block: b || 'start', behavior: ruhig() ? 'auto' : 'smooth' });
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Geheimschrift', a, l + (w ? ' ' + w : '')]); } catch (e) {} };
  const lager = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, merken = (k, w) => { try { localStorage.setItem(k, w); } catch (e) {} };
  const schriften = document.fonts ? Promise.allSettled(["900 40px 'Playfair Display'", "italic 400 30px 'Playfair Display'", "20px 'Special Elite'", "40px 'La Belle Aurore'"].map(f => document.fonts.load(f, 'AÄgß'))) : Promise.resolve();
  const inSicht = (e, f, rand) => { const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: rand || '300px 0px' }); o.observe(e); return o; };

  /* ---------- Verschicken und Speichern ---------- */
  const dicht = t => { let b = ''; new TextEncoder().encode(t).forEach(z => { b += String.fromCharCode(z); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, klar = t => { const b = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); };
  async function kopiere(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const x = neu('textarea', 'nurhoer'); x.value = t; document.body.append(x); x.select(); let g = false; try { g = document.execCommand('copy'); } catch (f) {} x.remove(); return g; } }
  function speichere(b, n) { const a = neu('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  const APFEL = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  /* auf dem iPhone führt der Weg in die Fotos über das Teilen-Blatt, sonst wird die Datei gespeichert */
  async function sichere(b, n) { if (APFEL && navigator.canShare) { try { const f = new File([b], n, { type: b.type }); if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return true; } } catch (e) { if (e.name === 'AbortError') return false; } } speichere(b, n); return true; }
  /* 'geteilt', 'kopiert', '' nach Abbruch, oder die Adresse selbst, wenn beides nicht geht */
  async function teile(t, u) { if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: t, url: u }); return 'geteilt'; } catch (e) { if (e.name === 'AbortError') return ''; } } return await kopiere(u) ? 'kopiert' : u; }
  const skript = {}; const lade = n => skript[n] || (skript[n] = new Promise((gut, schlecht) => { const s = neu('script'); s.src = ORT + n + '.js?v=' + ((D.v || {})[n] || 1); s.onload = gut; s.onerror = () => { skript[n] = null; s.remove(); schlecht(new Error(n)); }; document.head.append(s); }));
  const bild = u => new Promise((gut, schlecht) => { const b = new Image(); b.onload = () => gut(b); b.onerror = () => schlecht(new Error(u)); b.src = u; });

  /* ---------- Geräusche, alle berechnet ---------- */
  const ton = (() => {
    let c = null, aus = null, r = null, still = lager('tf_geheim_still') === '1', morse = null;
    const da = () => { if (still) return null; try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); aus = c.createGain(); aus.gain.value = .55; aus.connect(c.destination); r = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = r.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (c.state === 'suspended') c.resume(); return c; } catch (e) { return null; } };
    const huelle = (v, t, an_, ab) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + an_); g.gain.exponentialRampToValueAtTime(.0001, t + an_ + ab); g.connect(aus); return g; };
    const klang = (f, v, an_, ab, t0, art) => { const t = c.currentTime + (t0 || 0), o = c.createOscillator(); o.type = art || 'sine'; o.frequency.value = f; o.connect(huelle(v, t, an_, ab)); o.start(t); o.stop(t + an_ + ab + .02); };
    const zisch = (f, q, v, an_, ab, t0, nach) => { const t = c.currentTime + (t0 || 0), s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = r; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (nach) b.frequency.linearRampToValueAtTime(nach, t + an_ + ab); b.Q.value = q; s.connect(b); b.connect(huelle(v, t, an_, ab)); s.start(t, Math.random() * .6, an_ + ab + .05); };
    return {
      get still() { return still; }, schalte() { still = !still; merken('tf_geheim_still', still ? '1' : '0'); if (still && morse) this.morse(false); return still; },
      rast() { if (!da()) return; zisch(3400 + Math.random() * 500, 2.4, .5, .001, .022); klang(1750 + Math.random() * 120, .05, .001, .05); klang(210, .09, .001, .035, 0, 'triangle'); },
      stift() { if (!da()) return; for (let i = 0; i < 2; i++) zisch(3000 + Math.random() * 900, .9, .11, .012, .05 + Math.random() * .03, i * .075, 4200); },
      papier() { if (!da()) return; zisch(1500, .5, .22, .09, .22, 0, 3800); zisch(5200, .8, .05, .03, .2, .05); },
      nein() { if (!da()) return; klang(165, .14, .003, .09, 0, 'triangle'); klang(128, .14, .003, .13, .09, 'triangle'); },
      ja() { if (!da()) return; [[1318.5, .1], [1975.5, .05], [2637, .035], [3951, .014]].forEach(([f, v], i) => klang(f, v, .002, 1.1 - i * .2, .02)); zisch(4200, 1.6, .16, .001, .03); },
      stempel() { if (!da()) return; klang(88, .34, .002, .12, 0, 'triangle'); zisch(700, .7, .4, .001, .06); },
      zug() { if (!da()) return; zisch(900, .8, .2, .05, .5, 0, 2300); },
      morse(an_) { if (an_ && !morse) { if (!da()) return; const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 610; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.1, c.currentTime + .005); o.connect(g); g.connect(aus); o.start(); morse = [o, g]; } else if (!an_ && morse) { const [o, g] = morse; morse = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(.1, c.currentTime); g.gain.linearRampToValueAtTime(0, c.currentTime + .008); o.stop(c.currentTime + .03); } }
    };
  })();

  /* ---------- Schlüsselblätter: mit Tinte gezeichnet, darüber echte Knöpfe ---------- */
  const PAPIER = '#e6dac0', TINTE = '#1d2740';
  /* art: f Gitter, t Männchen, m Morse, k Klopftafel, e eigene Zeichen, l Zahlen (Spanisch). klick(buchstabe, knopf). o.ziffern: beim Morsen auch 1 bis 0 */
  function tafel(art, klick, o) {
    o = o || {}; const kasten = neu('div', 'gs-tafel'), cv = neu('canvas'), knoepfe = {}; kasten.dataset.art = art; cv.setAttribute('aria-hidden', 'true'); kasten.append(cv); let W = 0; const nenne = b => setze(L.taste, { z: art === 'm' ? S.MORSE[b].replace(/\./g, '·').replace(/-/g, '–') : art === 'k' ? S.klopf(b).join(', ') : art === 'l' ? S.MURCI[b] : '', b }).replace(/^, /, '');
    const knopf = (b, x, y, w, h) => { const e = knoepfe[b] || (knoepfe[b] = neu('button', 'gs-taste')); if (!e.isConnected) { e.dataset.b = b; e.setAttribute('aria-label', nenne(b)); if (klick) an(e, 'click', () => klick(b, e)); kasten.append(e); } e.style.cssText = `left:${x / W * 100}%;top:${y}px;width:${w / W * 100}%;height:${h}px`; };
    function male() {
      const w = kasten.clientWidth; if (!w || w === W) return; W = w; const d = dichte(2), c = cv.getContext('2d'), wort = (b, x, y, g, f) => T.male(c, { g, teile: [{ ...T.form({ a: 'b', c: b }), x: 0, y: 0, nr: 0, t: { q: b } }] }, { x: x - T.form({ a: 'b', c: b }).b * g / 200, y: y - g / 2, farbe: f || '#7c1a1c', ruhig: 1, neig: 0 });
      const strich = (a, breit) => { c.beginPath(); T.flaeche(c, T.linie([0, ...a], T.folge(Math.round(a[0] * 7 + a[1] * 13 + 5)), 1.6), breit || 3, 0, 1); c.fill(); }; let H = 0; const auf = h => { H = h; cv.width = Math.round(W * d); cv.height = Math.round(H * d); kasten.style.height = H + 'px'; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = TINTE; };
      if (art === 'f') {
        const z = klemme(W / 7.6, 34, 54), g3 = z * 3, luft = Math.max(12, (W - 2 * g3) / 3), zwei = W < 560, y2 = zwei ? g3 + z * .62 : 0; auf(zwei ? y2 + g3 * .94 + 14 : g3 + 16); const xg = i => zwei ? luft + (i % 2) * (g3 + luft) : (W - 4 * g3) / 5 * (i + 1) + i * g3, yg = i => zwei && i > 1 ? y2 : 8;
        for (let i = 0; i < 2; i++) { const X = xg(i), Y = yg(i); for (const q of [1, 2]) { strich([X + q * z, Y, X + q * z, Y + g3]); strich([X, Y + q * z, X + g3, Y + q * z]); } for (let j = 0; j < 9; j++) { const b = AZ[i * 9 + j], x = X + (j % 3) * z, y = Y + Math.floor(j / 3) * z; wort(b, x + z * .5, y + z * (i ? .42 : .5), z * .46); if (i) { c.fillStyle = TINTE; c.beginPath(); T.fleck(c, x + z * .5, y + z * .82, 2.9, T.folge(j + 3)); c.fill(); } knopf(b, x, y, z, z); } }
        for (let i = 0; i < 2; i++) { const X = xg(i + 2), Y = yg(i + 2), s = g3 * .94, M = X + g3 / 2, N = Y + s / 2, r = s * .47; strich([M - r, N - r, M + r, N + r]); strich([M + r, N - r, M - r, N + r]); [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([a, b], j) => { const t = AZ[18 + i * 4 + j], x = M + a * r * .72, y = N + b * r * .72; wort(t, x, y - (i ? 3 : 0), z * .46); if (i) { c.fillStyle = TINTE; c.beginPath(); T.fleck(c, M + a * r * .3 + (a ? 0 : 0), N + b * r * .3, 2.9, T.folge(j + 13)); c.fill(); } knopf(t, x - z * .52, y - z * .48, z * 1.04, z * .96); }); }
      } else if (art === 'k') {
        const z = klemme((W - 40) / 5.7, 40, 58), X0 = (W - z * 5.6) / 2 + z * .6, Y0 = z * .56, h = z * .8; auf(Y0 + h * 5 + 8); for (let i = 0; i < 5; i++) { wort(String(i + 1), X0 + (i + .5) * z, Y0 * .48, z * .32, TINTE); wort(String(i + 1), X0 - z * .34, Y0 + (i + .5) * h, z * .32, TINTE); } for (let i = 0; i < 6; i++) { strich([X0 + i * z, Y0, X0 + i * z, Y0 + 5 * h], 2.2); strich([X0, Y0 + i * h, X0 + 5 * z, Y0 + i * h], 2.2); }
        [...S.TAFEL].forEach((b, i) => { const x = X0 + (i % 5) * z, y = Y0 + Math.floor(i / 5) * h; if (b === 'C') { wort('C', x + z * .34, y + h / 2, z * .34); wort('K', x + z * .68, y + h / 2, z * .34); } else wort(b, x + z / 2, y + h / 2, z * .38); knopf(b, x, y, z, h); });
      } else {
        const alle = art === 'l' ? Object.keys(S.MURCI) : [...AZ, ...(art === 'm' && o.ziffern ? '1234567890' : '')], u = klemme(W / 340, 1, 1.45), breit = (art === 'm' ? 66 : art === 'l' ? 62 : 45) * u, n = Math.max(3, Math.min(art === 'l' ? 5 : 13, Math.floor(W / breit))), z = W / n, h = (art === 't' ? 58 : art === 'm' ? 40 : art === 'l' ? 46 : 52) * u; auf(Math.ceil(alle.length / n) * h + 6);
        alle.forEach((b, i) => { const x = (i % n) * z, y = 3 + Math.floor(i / n) * h; if (art === 'm') { const f = T.form({ a: 'm', c: S.MORSE[b] }), g = Math.min(23 * u, (z - 37 * u) / f.b * 100); wort(b, x + 14 * u, y + h / 2, 17 * u); T.male(c, { g, teile: [{ ...f, x: 0, y: 0, nr: i, t: { q: b } }] }, { x: x + 27 * u, y: y + h / 2 - g * .6, farbe: TINTE, ruhig: 1 }); } else if (art === 'l') { wort(String(S.MURCI[b]), x + z * .32, y + h / 2, 22 * u, TINTE); wort(b, x + z * .68, y + h / 2, 20 * u); } else { const g = (art === 't' ? 36 : 29) * u, f = T.form({ a: art, c: b }); T.male(c, { g, teile: [{ ...f, x: 0, y: 0, nr: i, t: { q: b } }] }, { x: x + z * .42 - f.b * g / 200, y: y + (h - g) / 2 - 1, farbe: TINTE, saat: 3 }); wort(b, x + z * .82, y + h - 13 * u, 13 * u); } knopf(b, x, y, z, h); });
      }
    }
    new ResizeObserver(() => { W = kasten.clientWidth === W ? W : 0; male(); }).observe(kasten); return { el: kasten, knoepfe, male };
  }

  return { $, $$, DP, D, l, L, S, T, K, AZ, TAU, ORT, an, setze, klemme, warte, neu, melde, zeichen, ruhig, dichte, hin, zaehl, lager, merken, schriften, inSicht, dicht, klar, kopiere, speichere, sichere, teile, lade, bild, ton, tafel, PAPIER, TINTE };
})();
/* Der sprechende Fingerabdruck: Ein Licht läuft die Linie entlang, kurze und lange Stücke piepsen als Morsezeichen. Für den Abschnitt „Fingerabdruck“ und für empfangene Karten.
   o: { text, farbe, saat, papier: true = eigenes Blatt darunter, zeichen(n, takt): das n-te Zeichen beginnt, buchstabe(n, q): der n-te Buchstabe ist ganz, ende(), lauf(true|false) } */
(() => {
  'use strict';
  const G = window.TFGeheim; if (!G) return; const { an, l, K, T, klemme, dichte, ton, ruhig } = G, A = window.TFAbdruck;
  G.Finger = (cv, o) => {
    const c = cv.getContext('2d'); let a = null, W = 0, dunkel = null, rot = null, gelesen = null, gx = null, weg = 0, nr = -1, bu = 0, an_ = false, raf = 0, vor = 0, tot = false, wartet = 0; const ich = { neu, los, halt, get laeuft() { return an_; }, get a() { return a; }, get zeichen() { return nr + 1; }, weg() { tot = true; halt(); m.disconnect(); }, male };
    /* Der feine Abdruck kostet rund 100 ms, darum einmal dunkel und einmal rot gerechnet; das Licht deckt dann nur noch auf */
    function druck() { const s = W / A.B * dichte(2), mach = f => { const x = K.lw(Math.round(A.B * s), Math.round(A.H * s)), y = x.getContext('2d'); y.scale(s, s); A.male(y, a, { farbe: f }); return x; }; dunkel = mach(o.farbe || K.FARBEN.blau); rot = null; gelesen = K.lw(dunkel.width, dunkel.height); gx = gelesen.getContext('2d'); rest(); }
    const rest = () => { if (weg > 0) deck(0, weg); };
    function deck(von, bis) { if (!rot) { const s = dunkel.width / A.B; rot = K.lw(dunkel.width, dunkel.height); const y = rot.getContext('2d'); y.scale(s, s); A.male(y, a, { farbe: '#a3201c' }); } const s = dunkel.width / A.B, p = a.sp; gx.save(); gx.beginPath(); let i = 0; while (i < p.length && p[i][2] < von - 6) i++; for (; i < p.length && p[i][2] <= bis; i += 2) { gx.moveTo(p[i][0] * s + a.p * .52 * s, p[i][1] * s); gx.arc(p[i][0] * s, p[i][1] * s, a.p * .52 * s, 0, 7); } gx.clip(); gx.drawImage(rot, 0, 0); gx.restore(); }
    function male() {
      if (!dunkel || tot) return; const w = cv.width, h = cv.height; c.clearRect(0, 0, w, h); if (o.papier) { const p = K.papier(1240, 790, 5), s = Math.max(w / 790, h / 1240); c.save(); c.translate(w, 0); c.rotate(Math.PI / 2); c.drawImage(p, 0, 0, h / s, w / s, 0, 0, h, w); c.restore(); } c.drawImage(dunkel, 0, 0); c.drawImage(gelesen, 0, 0);
      if (weg > 0) { const q = A.ort(a, weg), s = w / A.B, x = q[0] * s, y = q[1] * s, r = 30 * s, g = c.createRadialGradient(x, y, 0, x, y, r * 1.6); g.addColorStop(0, 'rgba(255,214,120,.95)'); g.addColorStop(.3, 'rgba(255,176,60,.6)'); g.addColorStop(1, 'rgba(255,160,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.6, 0, 7); c.fill(); c.fillStyle = '#7c1a1c'; c.beginPath(); c.arc(x, y, 7 * s, 0, 7); c.fill(); }
    }
    function passe() { const w = cv.clientWidth; if (!w || w === W || tot) return; W = w; const d = dichte(2); cv.width = Math.round(w * d); cv.height = Math.round(w * A.H / A.B * d); if (a) { druck(); male(); } }
    function neu(text) { halt(); a = A.baue(text, l, o.saat || 11); weg = 0; nr = -1; bu = 0; if (W) { clearTimeout(wartet); wartet = setTimeout(() => { if (!tot) { druck(); male(); } }, o.traege || 0); } return a; }
    function takt(z) {
      raf = 0; if (!an_ || tot) return; if (!vor) vor = z; const dt = Math.min(.05, (z - vor) / 1000); vor = z; const alt = weg, je = o.tempo || 13; weg = Math.min(a.ende, (weg || 20) + dt * a.e * je); deck(alt, weg); const st = a.stuecke; let hoer = false;
      while (nr + 1 < a.takte.length && st[nr + 1] && st[nr + 1].von <= weg) { nr++; if (o.zeichen) o.zeichen(nr, a.takte[nr]); } if (nr >= 0) { const s = st[nr]; hoer = weg >= s.von && weg <= s.bis; if (a.takte[nr].letzt && weg > s.bis && bu <= nr) { bu = nr + 1; if (o.buchstabe) o.buchstabe(a.takte.slice(0, nr + 1).filter(t => t.letzt).length, a.takte[nr].q); } } ton.morse(hoer); male();
      if (weg >= a.ende) { an_ = false; ton.morse(false); if (o.lauf) o.lauf(false); if (o.ende) o.ende(); return; } raf = requestAnimationFrame(takt);
    }
    function los() { if (an_ || !a || tot) return; if (weg >= a.ende) { weg = 0; nr = -1; bu = 0; gx.clearRect(0, 0, gelesen.width, gelesen.height); if (o.anfang) o.anfang(); } an_ = true; vor = 0; if (o.lauf) o.lauf(true); raf = requestAnimationFrame(takt); }
    function halt() { if (!an_) return; an_ = false; cancelAnimationFrame(raf); ton.morse(false); if (o.lauf) o.lauf(false); }
    const m = new ResizeObserver(passe); m.observe(cv); an(document, 'visibilitychange', () => { if (document.hidden) halt(); }); neu(o.text); passe(); return ich;
  };
})();
/* Ein Geheimtext zum Lösen. o: { d: Karte {art,text,k,n,w,l}, blatt: Leinwand, brett: Kasten für das Werkzeug, meld: Statuszeile, blattwahl: Einstellungen fürs Blatt, hilfe: 0|1|2, tipps: [..], erledigt(nr, hat): Hinweis nr ist schon überholt, fertig(), schritt() } */
(() => {
  'use strict';
  const G = window.TFGeheim; if (!G) return; const { $, D, l, L, S, T, K, AZ, TAU, an, setze, klemme, warte, neu, melde, ruhig, dichte, ton, tafel } = G;
  const gleich = (a, b) => S.nur(S.grund(a, l)) === S.nur(S.grund(b, l));

  G.Loeser = o => {
    const d = o.d, brett = o.brett, woerter = S.schreibe(d.art, d.text, d, d.l || l), art = d.art === 'l' && l === 'es' ? 'zahl' : d.art; let zu = false, b = null, tippnr = 0, weiter = null, offenbart = false;
    brett.replaceChildren(); brett.dataset.art = d.art; brett.hidden = false; const ich = { get fertig() { return zu; }, get blatt() { return b; }, get aufgeloest() { return offenbart; }, tipp, loese, weg };
    const sage = t => melde(o.meld, t), eigen = Object.assign({ woerter, farbe: K.FARBEN[d.tinte] || K.FARBEN.blau, saat: d.saat }, o.blattwahl);
    const mitStift = !'zsl'.includes(d.art) || art === 'zahl'; if (!mitStift) eigen.ohneStift = true; const wege = [], tipps = (o.tipps || (L.tipps || {})[art === 'zahl' ? 'zahl' : art] || []).map(t => setze(t, { n: art === 'v' ? S.nur(S.grund(d.w, l)).length : d.n, b: art === 'v' ? S.nur(S.grund(d.w, l))[0] : S.versetzt('A', d.k || 0) }));

    /* Was ohne Schlüssel dasteht (Ziffern, Buchstaben ohne eigenes Zeichen), schreibt der Stift gleich ab */
    const klar = t => !!t && t.a === 'b' && t.c === t.q, vorab = fest => { b.alle().forEach(t => { if (klar(t)) { b.stift[TFBlatt.kennung(t)] = t.q; if (fest) b.fest[TFBlatt.kennung(t)] = 1; } }); b.zeichne(); return Object.keys(b.stift).length; };
    function gut() { if (zu) return; zu = true; ton.ja(); if (b) { b.fertig = true; b.wahl = null; b.zeichne(); } brett.classList.add('gs-aus'); if (o.fertig) o.fertig(); }
    function weg() { wege.forEach(f => f()); if (b) b.weg(); brett.replaceChildren(); }
    /* nächster Hinweis; danach verrät das Brett selbst etwas */
    const hat = s => !!b && [...S.nur(S.grund(s, l))].every(z => b.alle().every(t => t.q !== z || b.stift[TFBlatt.kennung(t)] === z)), erledigt = o.erledigt || (i => art === 'e' && !i && hat('E'));
    function tipp() { while (tippnr < tipps.length && erledigt(tippnr, hat)) tippnr++; const t = tipps[tippnr++]; if (t) { sage(t); return tippnr; } if (weiter) weiter(); return tippnr; }
    async function loese() { if (zu) return; offenbart = true; if (b && mitStift && art !== 'c') { const alle = b.alle(), offen = [...new Set(alle.map(t => TFBlatt.kennung(t)))]; for (const k of offen) { const t = alle.find(x => TFBlatt.kennung(x) === k); if (b.stift[k] !== t.q) { b.setze(k, t.q); if (!ruhig()) await warte(55); } } } gut(); }
    /* Wellenartig den Rest eintragen */
    async function rest() { const alle = b.alle(), offen = []; alle.forEach(t => { const k = TFBlatt.kennung(t); if (!b.stift[k] && !offen.some(x => x[0] === k)) offen.push([k, t.q]); }); if (offen.length) { sage(L.rest); for (const [k, q] of offen) { if (zu) return; b.setze(k, q); ton.stift(); if (!ruhig()) await warte(130); } } gut(); }

    /* ---------- Caesar: die Messingscheibe ---------- */
    if (art === 'c') {
      let k = 0, w = 0, uhr = 0, selbst = false; const R = TAU / 26, kasten = neu('div', 'gs-scheibe'), cv = neu('canvas'), stand = neu('p', 'gs-stand'), reihe = neu('div', 'gs-stufen'), li = G.zeichen('M14 5l-7 7 7 7', D.kopf.links, 'gs-rund'), re = G.zeichen('M10 5l7 7-7 7', D.kopf.rechts, 'gs-rund');
      eigen.lesen = t => AZ.includes(t.t.c) ? S.versetzt(t.t.c, -k) : t.t.c; b = TFBlatt.Blatt(o.blatt, eigen);
      kasten.append(cv); reihe.append(li, stand, re); brett.append(kasten, reihe); if (G.scheibenbild) kasten.style.backgroundImage = `url(${G.scheibenbild})`; let sch = null; const wach = () => { if (sch) return; sch = TFScheibe.bauen(cv, { schrift: "'Playfair Display'" }); sch.setze(w); kasten.classList.add('da'); const m = new ResizeObserver(() => sch.groesse()); m.observe(kasten); wege.push(() => { m.disconnect(); sch.weg(); }); };
      G.schriften.then(() => (window.requestIdleCallback || setTimeout)(wach, { timeout: 700 }));
      cv.setAttribute('role', 'slider'); cv.tabIndex = 0; cv.setAttribute('aria-label', D.kopf.scheibe); cv.setAttribute('aria-valuemin', 0); cv.setAttribute('aria-valuemax', 25);
      const zeige = () => { const t = setze(D.kopf.stand, { a: AZ[k], b: 'A' }); stand.textContent = t; cv.setAttribute('aria-valuenow', k); cv.setAttribute('aria-valuetext', t + '. ' + b.text().slice(0, 40)); }; zeige();
      const auf = (x, leise) => { w = x; if (sch) sch.ziele(w); const n = ((Math.round(w / R) % 26) + 26) % 26; if (n === k) return; k = n; if (!leise) ton.rast(); b.zeichne(); zeige(); clearTimeout(uhr); if (k === d.k && !leise) uhr = setTimeout(() => { if (k === d.k && !zu) { w = Math.round(w / R) * R; if (sch) { sch.ziele(w); sch.leuchte(1); } gut(); } }, 420); if (!leise && o.schritt) o.schritt(); };
      const dreh = s => { selbst = true; wach(); auf((Math.round(w / R) + s) * R); }; an(li, 'click', () => dreh(-1)); an(re, 'click', () => dreh(1)); an(cv, 'keydown', e => { const s = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (s) { e.preventDefault(); dreh(s); } });
      let alt = null; const win = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
      an(cv, 'pointerdown', e => { if (zu) return; selbst = true; wach(); alt = win(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} kasten.classList.add('zieht'); });
      an(cv, 'pointermove', e => { const r = cv.getBoundingClientRect(); if (sch) sch.licht((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); if (alt === null || zu) return; const a = win(e); let q = a - alt; if (q > Math.PI) q -= TAU; if (q < -Math.PI) q += TAU; alt = a; auf(w + q); });
      const los = () => { if (alt === null) return; alt = null; kasten.classList.remove('zieht'); auf(Math.round(w / R) * R); }; an(cv, 'pointerup', los); an(cv, 'pointercancel', los);
      /* kurz vormachen, dass sie sich drehen lässt */
      ich.winke = async () => { if (ruhig() || k || selbst) return; wach(); for (const s of [1, 2, 1, 0]) { if (selbst || zu) return; auf(s * R, true); await warte(260); } };
      ich.stelle = async () => { const z = d.k; let n = k; offenbart = true; while (n !== z && !zu) { n = (n + ((z - n + 26) % 26 <= 13 ? 1 : 25)) % 26; dreh((z - k + 26) % 26 <= 13 ? 1 : -1); await warte(ruhig() ? 0 : 110); } }; weiter = ich.stelle; ich.loese = ich.stelle;
    }

    /* ---------- Schlüsselblatt: Zeichen auf der Karte und auf dem Blatt zusammenbringen ---------- */
    else if ('ftmkep'.includes(art) && !(art === 'e' && o.hilfe !== 0) || art === 'zahl') {
      if (art === 'p') eigen.schreibt = true; b = TFBlatt.Blatt(o.blatt, eigen); const vor = vorab(), alle = b.alle(), arten = new Set(alle.filter(t => !klar(t)).map(t => TFBlatt.kennung(t))), genug = Math.max(Math.min(6, arten.size), Math.ceil(arten.size * .55)); let fehl = 0, da = art === 'p' ? 0 : 1e9; if (!arten.size) setTimeout(gut, 900);
      /* beim leichtesten Grad leuchtet kurz auf, wo das Zeichen auf dem Blatt steht */
      const leuchte = ms => { const t = b.zeichen(b.wahl), e = t && (tf.knoepfe[t.q] || t.q === 'K' && tf.knoepfe.C); if (e) { e.classList.add('gs-zeig'); setTimeout(() => e.classList.remove('gs-zeig'), ms); } }, waehle = i => b.waehle(i !== null && i >= da ? null : i); if (o.leuchte) eigen.gewaehlt = (i, t) => { if (t && i !== zuletzt) { zuletzt = i; leuchte(1100); } }; let zuletzt = 0;
      const nimm = (z, knopf) => {
        if (zu) return; if (b.wahl === null || b.wahl >= da || klar(b.zeichen(b.wahl))) { const i = b.naechstes(); if (i === null || i >= da) return; b.waehle(i); } const t = b.zeichen(b.wahl), recht = art === 'k' ? String(S.klopf(z)) === String(t.c) : art === 'zahl' ? String(S.MURCI[z]) === String(t.c) : z === t.q;
        if (!recht) { fehl++; ton.nein(); knopf.classList.remove('gs-nein'); void knopf.offsetWidth; knopf.classList.add('gs-nein'); sage(art === 'f' && Math.abs(AZ.indexOf(z) - AZ.indexOf(t.q)) === (AZ.indexOf(t.q) < 18 ? 9 : 4) ? L.punkt : L.falsch[(fehl - 1) % L.falsch.length]); return; }
        b.setze(b.kennung(b.wahl), t.q); ton.stift(); knopf.classList.add('gs-hat'); sage(''); if (o.schritt) o.schritt(); if (Object.keys(b.stift).length - vor >= genug) { if (art === 'p') { if (finger) finger.halt(); da = 1e9; b.sofort(); } b.waehle(null); rest(); return; } waehle(b.naechstes());
      };
      let finger = null; const tf = tafel(art === 'zahl' ? 'l' : art === 'p' ? 'm' : art, nimm, { ziffern: /\d/.test(S.grund(d.text, l)) }); weiter = () => { if (da < 1e9) { da = 1e9; b.sofort(); if (finger) finger.halt(); } if (b.wahl === null) b.waehle(b.naechstes()); leuchte(1600); };
      if (art === 'p') {   // erst läuft das Licht, dabei erscheinen die Morsezeichen auf dem Zettel
        const kn = neu('button', 'btn', L.halten), zeile = neu('p', 'gs-zeile'); zeile.append(kn); o.finger.after(zeile); wege.push(() => zeile.remove()); finger = ich.finger = G.Finger(o.finger, { text: d.text, farbe: eigen.farbe, papier: true, buchstabe: n => { da = n; b.zeige(n); if (o.hilfe === 0) { const t = alle[n - 1]; b.setze(TFBlatt.kennung(t), t.q); if (n === alle.length) gut(); } else if (b.wahl === null) { const i = b.naechstes(); if (i !== null && i < da) waehle(i); } }, lauf: x => { kn.textContent = x ? L.anhalten : L.halten; }, ende: () => { da = 1e9; b.sofort(); if (o.hilfe !== 0 && b.wahl === null) waehle(b.naechstes()); } });
        const um = () => { if (zu) return; if (finger.laeuft) finger.halt(); else { finger.los(); if (o.schritt) o.schritt(); } }; an(kn, 'click', um); an(o.finger, 'click', um); wege.push(() => finger.weg()); b.zeige(0); if (o.hilfe !== 0) brett.append(tf.el);
      } else { brett.append(tf.el); b.waehle(b.naechstes()); if (o.leuchte) setTimeout(() => leuchte(1400), 900); }
    }

    /* ---------- Akten-Code: das Blatt liegt bei, jedes Wort lässt sich antippen ---------- */
    else if (art === 'b') {
      b = TFBlatt.Blatt(o.blatt, eigen); const vor = vorab(), alle = b.alle(), arten = new Set(alle.filter(t => !klar(t)).map(t => TFBlatt.kennung(t))), genug = Math.max(Math.min(6, arten.size), Math.ceil(arten.size * .4)), blatt = neu('div', 'gs-seite'), ol = neu('ol'), wo = {}; let fehl = 0; const suche = neu('p', 'gs-suche'), code = neu('b'), wie = neu('span'); suche.append(code, wie); blatt.append(suche, neu('p', 'gs-seiteh', D.seite_h), ol);
      const zeig = () => { const t = b.zeichen(b.wahl); if (t && String(t.c).includes('·')) { const [z, w] = t.c.split('·'); code.textContent = t.c; wie.textContent = setze(L.zeile, { z, w }); suche.hidden = false; } else suche.hidden = true; }, waehle = i => { b.waehle(i); zeig(); }; eigen.gewaehlt = () => zeig();
      const nimm = (z, w, k) => { if (zu) return; if (b.wahl === null || klar(b.zeichen(b.wahl))) { const i = b.naechstes(); if (i === null) return; b.waehle(i); } const t = b.zeichen(b.wahl); if (t.c !== z + '·' + w) { fehl++; ton.nein(); k.classList.remove('gs-nein'); void k.offsetWidth; k.classList.add('gs-nein'); if (o.leuchte || fehl % 3 === 0) { const x = ol.children[+t.c.split('·')[0] - 1]; if (x) { x.classList.add('gs-zeig'); setTimeout(() => x.classList.remove('gs-zeig'), 1500); } } return; } b.setze(b.kennung(b.wahl), t.q); ton.stift(); k.classList.add('gs-hat'); if (o.schritt) o.schritt(); if (Object.keys(b.stift).length - vor >= genug) { b.waehle(null); rest(); return; } waehle(b.naechstes()); };
      D.seite.forEach((z, i) => { const li = neu('li'); z.split(' ').forEach((w, j) => { const k = wo[(i + 1) + '·' + (j + 1)] = neu('button', 'gs-wo', w); an(k, 'click', () => nimm(i + 1, j + 1, k)); li.append(k, ' '); }); ol.append(li); }); brett.append(blatt); if (arten.size) waehle(b.naechstes()); else setTimeout(gut, 900); weiter = () => { if (b.wahl === null) b.waehle(b.naechstes()); const t = b.zeichen(b.wahl), k = t && wo[t.c]; if (k) { k.classList.add('gs-zeig'); setTimeout(() => k.classList.remove('gs-zeig'), 1800); } };
    }

    /* ---------- Schlüsselwort: beim Tippen verwandelt sich der ganze Text ---------- */
    else if (art === 'v') {
      const roh = woerter.flat(), such = roh.map(t => t.q).join(''), geheim = roh.map(t => t.c).join(''), jetzt = new Map(); eigen.lesen = t => jetzt.get(t.t); b = TFBlatt.Blatt(o.blatt, eigen); const kasten = neu('div', 'gs-wortfeld'), la = neu('label', '', L.wort), inp = neu('input'); la.htmlFor = inp.id = 'gs-schluesselwort'; Object.assign(inp, { type: 'text', maxLength: 16, autocomplete: 'off', spellcheck: false }); inp.setAttribute('autocapitalize', 'characters'); kasten.append(la, inp); brett.append(kasten); let uhr = 0;
      const lies = () => { const w = S.nur(S.grund(inp.value, l)), t = w ? S.vigenere(geheim, w, true) : ''; jetzt.clear(); [...t].forEach((z, i) => jetzt.set(roh[i], z)); b.zeichne(); clearTimeout(uhr); if (t === such) uhr = setTimeout(gut, 450); }; an(inp, 'input', () => { ton.stift(); lies(); if (o.schritt) o.schritt(); }); ich.loese = weiter = async () => { offenbart = true; const w = S.nur(S.grund(d.w, l)); for (let i = 1; i <= w.length && !zu; i++) { inp.value = w.slice(0, i); ton.stift(); lies(); await warte(ruhig() ? 0 : 160); } if (!w) gut(); };
    }

    /* ---------- Spiegelschrift: der Handspiegel zeigt, was unter ihm liegt, richtig herum ---------- */
    else if (art === 's' || art === 'l') {
      const cv = o.blatt, sp = art === 's', satz = sp ? d.text : S.SPRICH[l](d.text); let bild = null, W = 0, H = 0; cv.setAttribute('role', 'img');
      const blatt = () => { const w = cv.clientWidth; if (!w) return; const dd = dichte(2), max = klemme(w / 11, 28, 40), rand = klemme(w * .06, 16, 40), probe = K.lw(4, 4).getContext('2d'), m = K.hand(probe, satz, 0, 0, w - 2 * rand, 1e6, { max, farbe: '#000' }); W = w; H = Math.round(m.hoch + 2 * rand + (sp ? 26 : 6)); bild = K.lw(Math.round(W * dd), Math.round(H * dd)); const x = bild.getContext('2d'), p = K.papier(1240, 790, d.saat || 3), s = Math.max(bild.width / 1240, bild.height / 790); x.drawImage(p, 0, 0, bild.width / s, bild.height / s, 0, 0, bild.width, bild.height); x.scale(dd, dd); K.hand(x, satz, rand, rand, W - 2 * rand, 1e6, { max: m.g, farbe: eigen.farbe, spiegel: sp }); cv.width = bild.width; cv.height = bild.height; cv.style.height = H + 'px'; cv.getContext('2d').drawImage(bild, 0, 0); if (sp) lege(); };
      let lege = () => {}; const mm = new ResizeObserver(() => { if (cv.clientWidth !== W) blatt(); }); mm.observe(cv); wege.push(() => mm.disconnect());
      if (sp) {
        const R = 74, sg = neu('canvas', 'gs-spiegel'), hal = neu('p', 'gs-zeile'), ok = neu('button', 'btn', L.gelesen); let x = null, y = 0, zug = null; sg.tabIndex = 0; sg.setAttribute('role', 'img'); sg.setAttribute('aria-label', L.spiegel); cv.after(sg); hal.append(ok); brett.append(hal); an(ok, 'click', gut); wege.push(() => sg.remove());
        lege = () => { if (!bild) return; const dd = dichte(2), B = 2 * R + 20, HH = 2 * R + 104, c = sg.getContext('2d'); if (x === null) { x = W - R - 8; y = Math.min(H * .5, R * .86); } x = klemme(x, 0, W); y = klemme(y, 0, H); if (sg.width !== B * dd) { sg.width = B * dd; sg.height = HH * dd; sg.style.width = B + 'px'; sg.style.height = HH + 'px'; } sg.style.transform = `translate(${x - R - 10}px,${y - R - 10}px)`; c.setTransform(dd, 0, 0, dd, 0, 0); c.clearRect(0, 0, B, HH); const M = R + 10;
          /* Griff */ const g0 = c.createLinearGradient(M - 10, 0, M + 10, 0); g0.addColorStop(0, '#5f4118'); g0.addColorStop(.35, '#e8c987'); g0.addColorStop(.6, '#a87a34'); g0.addColorStop(1, '#4b3212'); c.fillStyle = g0; c.beginPath(); c.moveTo(M - 6, M + R); c.lineTo(M - 9, M + R + 52); c.quadraticCurveTo(M - 13, M + R + 78, M, M + R + 82); c.quadraticCurveTo(M + 13, M + R + 78, M + 9, M + R + 52); c.lineTo(M + 6, M + R); c.closePath(); c.fill();
          c.save(); c.beginPath(); c.arc(M, M, R, 0, 7); c.fillStyle = '#d8c9a5'; c.fill(); c.clip(); c.translate(M + x, 0); c.scale(-1, 1); c.drawImage(bild, 0, 0, bild.width, bild.height, 0, M - y, W, H); c.restore();
          const gl = c.createLinearGradient(M - R, M - R, M + R, M + R); gl.addColorStop(0, 'rgba(255,255,255,.34)'); gl.addColorStop(.32, 'rgba(255,255,255,.05)'); gl.addColorStop(.7, 'rgba(120,140,160,.08)'); gl.addColorStop(1, 'rgba(60,70,90,.2)'); c.fillStyle = gl; c.beginPath(); c.arc(M, M, R, 0, 7); c.fill(); const ri = c.createLinearGradient(M - R, M - R, M + R, M + R); ri.addColorStop(0, '#f3dca4'); ri.addColorStop(.4, '#b5873f'); ri.addColorStop(.75, '#6d4b1c'); ri.addColorStop(1, '#d1a95e'); c.strokeStyle = ri; c.lineWidth = 8; c.beginPath(); c.arc(M, M, R + 2, 0, 7); c.stroke(); c.strokeStyle = 'rgba(40,24,8,.7)'; c.lineWidth = 1.2; c.beginPath(); c.arc(M, M, R - 2, 0, 7); c.stroke(); };
        an(sg, 'pointerdown', e => { zug = [e.clientX - x, e.clientY - y]; try { sg.setPointerCapture(e.pointerId); } catch (f) {} ton.papier(); if (o.schritt) o.schritt(); }); an(sg, 'pointermove', e => { if (!zug) return; x = e.clientX - zug[0]; y = e.clientY - zug[1]; lege(); }); const los = () => { zug = null; }; an(sg, 'pointerup', los); an(sg, 'pointercancel', los); an(sg, 'keydown', e => { const s = { ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[e.key]; if (s) { e.preventDefault(); x += s[0]; y += s[1]; lege(); } });
      } else {
        const w1 = d.text.split(/\s+/), w2 = satz.split(/\s+/), i = Math.max(0, w1.findIndex((w, j) => S.grund(w, l).length > 2 && w !== w2[j])), putz = t => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''), form = neu('form', 'gs-wortfeld'), la = neu('label', '', setze(L.erstes, { w: putz(w2[i] || '') })), inp = neu('input'), kn = neu('button', 'gs-knopf', L.pruefen); kn.type = 'submit'; la.htmlFor = inp.id = 'gs-erstes'; Object.assign(inp, { type: 'text', maxLength: 40, autocomplete: 'off', spellcheck: false }); form.append(la, inp, kn); brett.append(form); an(form, 'submit', e => { e.preventDefault(); if (!inp.value.trim()) return; if (o.schritt) o.schritt(); if (gleich(inp.value, w1[i]) || gleich(inp.value, d.text)) gut(); else { ton.nein(); sage(L.erstes_nein); } }); weiter = () => { inp.value = putz(w1[i] || ''); };
      }
      blatt(); if (sp) cv.setAttribute('aria-label', L.spiegel); else cv.setAttribute('aria-label', satz);
    }

    /* ---------- Ohne Schlüssel: Buchstaben setzen wie beim Kryptogramm ---------- */
    else if (art === 'e') {
      b = TFBlatt.Blatt(o.blatt, eigen); vorab(true); const gab = Object.keys(b.fest).length, alle = b.alle(), je = {}; alle.forEach(t => { je[TFBlatt.kennung(t)] = t.q; }); const tasten = neu('div', 'gs-abc'), kn = {}, unten = neu('div', 'gs-reihe'), pr = neu('button', 'gs-knopf', L.pruefen), ve = neu('button', 'gs-knopf', L.verraten);
      const mal = () => { const da = new Set(Object.values(b.stift)); AZ.split('').forEach(z => kn[z].classList.toggle('gs-hat', da.has(z))); }, richtig = () => alle.filter(t => b.stift[TFBlatt.kennung(t)] === t.q).length;
      const ende = () => { mal(); offenbart = Object.keys(b.fest).length - gab > Object.entries(b.stift).filter(([k, z]) => !b.fest[k] && z === je[k]).length; /* mehr verraten als selbst gefunden */ const r = richtig(), falsch = Object.entries(b.stift).some(([k, z]) => je[k] !== z); if (r === alle.length) { gut(); return true; } if (!falsch && r >= alle.length * .86) { b.waehle(null); rest(); return true; } return false; };
      const nimm = z => { if (zu) return; if (b.wahl === null) { const i = b.naechstes(); if (i === null) return; b.waehle(i); } const k = b.kennung(b.wahl); if (b.fest[k]) { b.waehle(b.naechstes()); return; } for (const [q, x] of Object.entries(b.stift)) if (x === z && q !== k) { if (b.fest[q]) { ton.nein(); return; } b.setze(q, ''); } b.setze(k, z); ton.stift(); sage(''); if (o.schritt) o.schritt(); if (!ende()) { const i = b.naechstes(); if (i !== null) b.waehle(i); } };
      AZ.split('').forEach(z => { const e = kn[z] = neu('button', 'gs-buch', z); an(e, 'click', () => nimm(z)); tasten.append(e); }); unten.append(pr, ve); brett.append(tasten, unten); o.blatt.tabIndex = 0; o.blatt.setAttribute('role', 'application');
      an(pr, 'click', () => { const x = Object.keys(b.stift).filter(k => !b.fest[k]); if (!x.length) { sage(L.leer); return; } b.falsch = {}; x.forEach(k => { if (je[k] !== b.stift[k]) b.falsch[k] = 1; }); const f = Object.keys(b.falsch).length; if (!f) b.falsch = null; b.zeichne(); if (f) ton.nein(); else ton.rast(); sage(f ? L.rot : L.stimmt); });
      const verrate = () => { if (zu) return; let k = b.wahl === null ? null : b.kennung(b.wahl); if (k === null || b.stift[k] === je[k]) { const i = alle.findIndex(t => b.stift[TFBlatt.kennung(t)] !== t.q); if (i < 0) return; k = TFBlatt.kennung(alle[i]); } const z = je[k]; for (const [q, x] of Object.entries(b.stift)) if (x === z && q !== k) b.setze(q, ''); b.fest[k] = 1; b.setze(k, z); ton.stift(); if (!ende()) b.waehle(b.naechstes()); }; an(ve, 'click', verrate); weiter = verrate;
      const taste = e => { if (zu || e.ctrlKey || e.metaKey || e.altKey) return; if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return; const r = o.blatt.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; const z = S.nur(S.grund(e.key, l)); if (e.key.length === 1 && z.length === 1) { e.preventDefault(); nimm(z); } else if (b.wahl !== null && (e.key === 'Backspace' || e.key === 'Delete')) { const k = b.kennung(b.wahl); if (!b.fest[k]) { b.setze(k, ''); mal(); } e.preventDefault(); } else if (document.activeElement === o.blatt && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); b.waehle((b.wahl || 0) + (e.key === 'ArrowRight' ? 1 : -1)); } }; document.addEventListener('keydown', taste); wege.push(() => document.removeEventListener('keydown', taste)); b.waehle(b.naechstes()); if (b.wahl === null) setTimeout(gut, 900); mal();
      ich.stand = () => ({ stift: b.stift, fest: b.fest }); ich.setze = s => { Object.assign(b.stift, s.stift || {}); Object.assign(b.fest, s.fest || {}); mal(); b.waehle(b.naechstes()); };
    }

    /* ---------- Zaun: Zahl der Latten stellen, am Faden entlang lesen ---------- */
    else if (art === 'z') {
      b = TFBlatt.Blatt(o.blatt, eigen); const roh = woerter.flat().map(t => t.c).join(''); let n = d.n === 2 ? 3 : 2, uhr = 0, raf = 0, von = null, seit = 0; const cv = neu('canvas', 'gs-zaun'), reihe = neu('div', 'gs-stufen'), li = G.zeichen('M5 12h14', L.weniger, 'gs-rund'), re = G.zeichen('M12 5v14M5 12h14', L.mehr, 'gs-rund'), stand = neu('p', 'gs-stand'); reihe.append(li, stand, re); brett.append(cv, reihe); cv.setAttribute('role', 'img');
      const lage = (m, W) => { const r = S.reihen(roh.length, m), bahn = S.bahn(roh.length, m), sp = (W - 34) / 17.6, h = 40, p = []; r.forEach((i, j) => { p[j] = [22 + i * sp, 26 + bahn[i] * h, i]; }); return p; };
      const male = z => { raf = 0; const W = cv.clientWidth; if (!W) return; const dd = dichte(2), H = 26 + 5 * 40 + 62, c = cv.getContext('2d'); if (cv.width !== Math.round(W * dd)) { cv.width = Math.round(W * dd); cv.height = Math.round(H * dd); cv.style.height = H + 'px'; } c.setTransform(dd, 0, 0, dd, 0, 0); c.clearRect(0, 0, W, H); const p = lage(n, W), q = von ? klemme(((z || 0) - seit) / 520, 0, 1) : 1, w = q * q * (3 - 2 * q), P = p.map((x, j) => von && von[j] ? [von[j][0] + (x[0] - von[j][0]) * w, von[j][1] + (x[1] - von[j][1]) * w - Math.sin(w * Math.PI) * 14, x[2]] : x);
        const r = T.folge(9); for (let i = 0; i < 5; i++) { const X = 6 + i * (W - 12) / 4, br = 13; const g = c.createLinearGradient(X - br / 2, 0, X + br / 2, 0); g.addColorStop(0, '#3a2516'); g.addColorStop(.4, '#6b4a2e'); g.addColorStop(1, '#2a1a0f'); c.fillStyle = g; c.fillRect(X - br / 2, 4, br, 26 + n * 40 - 8); }
        for (let i = 0; i < n; i++) { const y = 26 + i * 40; const g = c.createLinearGradient(0, y - 15, 0, y + 15); g.addColorStop(0, '#a5794d'); g.addColorStop(.15, '#8d643d'); g.addColorStop(.8, '#6f4c2c'); g.addColorStop(1, '#402817'); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y - 11, W, 30); c.fillStyle = g; c.fillRect(0, y - 15, W, 29); c.strokeStyle = 'rgba(44,24,10,.35)'; c.lineWidth = .8; for (let j = 0; j < 5; j++) { const v = y - 12 + r() * 23; c.beginPath(); c.moveTo(0, v); c.bezierCurveTo(W * .3, v + r() * 5 - 2.5, W * .6, v + r() * 5 - 2.5, W, v); c.stroke(); } }
        const nach = P.slice().sort((x, y) => x[2] - y[2]).filter(x => x[0] < W + 30); c.strokeStyle = 'rgba(150,28,24,.92)'; c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath(); nach.forEach((x, i) => i ? c.lineTo(x[0], x[1]) : c.moveTo(x[0], x[1])); c.stroke();
        P.forEach((x, j) => { if (x[0] > W + 20) return; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(x[0] + 1, x[1] + 2.2, 12.6, 0, 7); c.fill(); c.fillStyle = '#efe4cb'; c.beginPath(); c.arc(x[0], x[1], 12.2, 0, 7); c.fill(); const f = T.form({ a: 'b', c: roh[j] }), g = 14.5; T.male(c, { g, teile: [{ ...f, x: 0, y: 0, nr: j, t: { q: roh[j] } }] }, { x: x[0] - f.b * g / 200, y: x[1] - g / 2, farbe: '#1d2740', ruhig: 1, neig: 0, breit: 1.15 }); });
        const Y = 26 + n * 40 + 4, les = nach.map(x => x[2]), t = S.entzaun(roh, n); les.forEach((i, j) => { const x = nach[j], f = T.form({ a: 'b', c: t[i] }), g = 17; if (x[0] < W - 6) T.male(c, { g, teile: [{ ...f, x: 0, y: 0, nr: i, t: { q: t[i] } }] }, { x: x[0] - f.b * g / 200, y: Y, farbe: zu ? '#ff9d86' : '#e6dac0', breit: 1.1 }); });
        if (q < 1) raf = requestAnimationFrame(male); else von = null; };
      const zeige = () => { stand.textContent = L.latten + G.DP + n; cv.setAttribute('aria-label', `${L.latten}${G.DP}${n}. ${S.entzaun(roh, n).slice(0, 18)}`); li.disabled = n <= 2; re.disabled = n >= 5; };
      const stell = m => { if (zu) return; m = klemme(m, 2, 5); if (m === n) return; const W = cv.clientWidth; von = ruhig() ? null : lage(n, W); seit = performance.now(); n = m; ton.rast(); zeige(); cancelAnimationFrame(raf); raf = requestAnimationFrame(male); clearTimeout(uhr); if (o.schritt) o.schritt(); if (n === d.n) uhr = setTimeout(() => { if (n === d.n) { gut(); male(); } }, 1500); };
      an(li, 'click', () => stell(n - 1)); an(re, 'click', () => stell(n + 1)); zeige(); const m = new ResizeObserver(() => male()); m.observe(cv); wege.push(() => { m.disconnect(); cancelAnimationFrame(raf); }); weiter = ich.loese = () => { offenbart = true; stell(d.n); };
    }
    return ich;
  };
})();
/* Der Fall im Kopf der Seite: vier Karten, eine Frage, ein Handgriff. */
(() => {
  'use strict';
  const G = window.TFGeheim; if (!G) return; const { $, D, l, L, K, an, setze, klemme, warte, neu, melde, ruhig, ton, hin, zaehl, lager, merken, ORT } = G, F = D.fall, kasten = $('.gs-fall'); if (!kasten) return;
  const feld = $('.gs-feld', kasten), karte = $('.gs-karte', kasten), bild = $('.gs-kbild', kasten), szene = $('.gs-szene', kasten), zeit = $('.gs-zeit', szene), ort = $('.gs-ort', szene), rede = $('.gs-rede', szene), wz = $('.gs-werkzeug', kasten), tu = $('.gs-tu', szene), brett = $('.gs-brett', wz), meld = $('.gs-meld', wz), danach = $('.gs-danach', wz), dazu = $('.gs-dazu', szene), knopf = k => $(`[data-f="${k}"]`, kasten);
  let st = { n: 0, da: 0 }, los = null, fehl = 0, spiel = 0; try { st = Object.assign(st, JSON.parse(lager('tf_geheim_fall') || '{}')); } catch (e) {} const sichern = () => merken('tf_geheim_fall', JSON.stringify(st));
  G.scheibenbild = ORT + 'bild/scheibe.webp'; G.fallGeloest = () => !!(st.da || G.gewonnen);

  function baue(n) {
    const d = F.karten[n], bogen = d.art === 'e'; if (los) los.weg(); const alt = $('.gs-blatt', karte), cv = neu('canvas', 'gs-blatt'); alt.replaceWith(cv); kasten.dataset.n = n; kasten.classList.remove('gs-geloest'); feld.classList.toggle('gs-bogen', bogen); bild.src = `${ORT}bild/karte_${n + 1}.webp`;
    zeit.textContent = d.zeit; ort.hidden = n > 0; rede.textContent = d.rede; dazu.textContent = d.dazu || ''; dazu.hidden = !d.dazu; tu.textContent = d.tu; tu.hidden = false; brett.hidden = false; wz.classList.remove('gs-weg'); danach.hidden = true; danach.replaceChildren(); melde(meld, ''); fehl = 0; wz.style.minHeight = '';
    knopf('hilfe').hidden = false; knopf('loesen').hidden = true; knopf('neu').hidden = !n;
    cv.setAttribute('role', 'img'); const wahl = bogen ? { gross: innerWidth < 700 ? 20 : klemme((innerHeight - 300) / 16, 21, 28), saat: 9 } : { ohnePapier: true, rand: 2, gross: innerWidth < 700 ? 24 : 34, teiler: 11.5, hoehe: () => cv.parentNode.clientHeight * .706 };
    los = G.Loeser({ d: { ...d, l, tinte: 'blau', saat: n + 3 }, blatt: cv, brett, meld, blattwahl: wahl, hilfe: bogen ? 2 : 0, tipps: d.tipps, erledigt: (i, hat) => n === 1 ? i === 1 && hat('E') : bogen && hat(d.text.split(' ').slice(i ? -1 : -3).join('')), fertig: () => geloest(n), schritt: () => { if (!spiel) { spiel = 1; zaehl('Karte ' + (n + 1) + ' angefasst'); } if (bogen) { st.s = los.stand(); sichern(); } name(); } }); G.loeser = los; if (bogen && st.s) los.setze(st.s); name(); rueck();
  }
  /* am Handy verschwindet die Karte unter der letzten Zeile im Dunkeln, dort beginnt das Werkzeug */
  const rueck = () => { const b = los && los.blatt, cv = $('.gs-blatt', karte); if (!b || !b.satz || feld.classList.contains('gs-bogen')) { feld.style.removeProperty('--bis'); return; } feld.style.setProperty('--bis', Math.round(Math.min(karte.offsetHeight + 12, cv.offsetTop + b.oben + b.satz.hoch + b.satz.g * .5 + 64)) + 'px'); };
  new ResizeObserver(() => { if (!los || !los.blatt) return; los.blatt.passe(); rueck(); }).observe(karte);
  const name = () => { const cv = $('.gs-blatt', karte); if (los && los.blatt) cv.setAttribute('aria-label', setze(L.blattname, { t: los.blatt.text() })); };
  const p = (t, k) => neu('p', k, t), kn = (t, k, f) => { const b = neu('button', k, t); an(b, 'click', f); return b; };

  async function geloest(n) {
    const d = F.karten[n], auf = los.aufgeloest; spiel = 0; zaehl('Karte ' + (n + 1) + (auf ? ' aufgelöst' : ' gelöst')); G.aufgedeckt = st.v = auf ? st.v | 1 << n : st.v & ~(1 << n); knopf('hilfe').hidden = knopf('loesen').hidden = true; melde(meld, ''); name(); if (n < 3) { new Image().src = `${ORT}bild/karte_${n + 2}.webp`; st.n = Math.max(st.n, n + 1); } sichern();
    await warte(ruhig() ? 200 : 900); wz.style.minHeight = wz.offsetHeight + 'px'; wz.classList.add('gs-weg'); await warte(ruhig() ? 0 : 350); brett.hidden = true; tu.hidden = true; kasten.classList.add('gs-geloest');
    danach.replaceChildren(p(d.text, 'gs-klar'), p(d.ja)); if (n < 3) danach.append(kn(F.weiter[n], 'btn', () => weiter(n + 1))); else frage(); danach.hidden = false; const k = $('button', danach); if (k) k.focus({ preventScroll: true }); wz.style.minHeight = '';
  }
  async function weiter(n) {
    ton.papier(); if (!ruhig()) { karte.classList.add('gs-raus'); await warte(420); karte.classList.remove('gs-raus'); karte.classList.add('gs-rein'); } baue(n); if (bild.decode) await bild.decode().catch(() => {}); if (!ruhig()) { void karte.offsetWidth; karte.classList.remove('gs-rein'); } const r = kasten.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) hin(szene, 'start');
  }
  function frage() { const w = neu('div', 'gs-antworten'); F.wahl.forEach(([t, r]) => w.append(kn(t, 'gs-knopf', () => { ton.papier(); danach.replaceChildren(p(r), kn(F.zieh, 'btn', () => G.handschuh && G.handschuh())); $('button', danach).focus({ preventScroll: true }); }))); danach.append(w); }

  an(knopf('hilfe'), 'click', () => { const x = los.tipp(); fehl++; if (fehl >= 2) knopf('loesen').hidden = false; if (los.winke && fehl === 1) los.winke(); }); an(knopf('loesen'), 'click', () => { knopf('loesen').hidden = true; los.loese(); }); an(knopf('neu'), 'click', () => { st = { n: 0, da: st.da || G.gewonnen ? 1 : 0 }; sichern(); weiter(0); });
  G.schriften.then(() => { baue(Math.min(st.n, 3)); if (!st.n) setTimeout(() => los.winke && los.winke(), 1400); document.documentElement.classList.add('gs-bereit'); });
})();
/* Der letzte Handgriff: den Handschuh an den Fingerspitzen abziehen. Darunter liegt das Bild der bloßen Hand. */
(() => {
  'use strict';
  const G = window.TFGeheim; if (!G || !$q('.gs-fall')) return; function $q(s) { return document.querySelector(s); }
  const { $, D, l, K, S, an, warte, neu, ruhig, ton, dichte, klemme, hin, zaehl, lager, merken, ORT } = G, F = D.fall, kasten = $('.gs-fall'), feld = $('.gs-feld', kasten), wz = $('.gs-werkzeug', kasten), danach = $('.gs-danach', wz), p = (t, k) => neu('p', k, t), lade = u => new Promise((j, n) => { const b = new Image(); b.onload = () => j(b); b.onerror = n; b.src = u; });
  /* Die Hand liegt nach rechts: Richtung der Finger in Bildanteilen */
  const VON = [.70, .56], WEG = [.62, .10];
  G.handschuh = async () => {
    zaehl('Handschuh'); kasten.classList.add('gs-geloest', 'gs-schluss'); $('.gs-szene', kasten).hidden = true; $('.gs-hilfen', kasten).hidden = true; const [hand, schuh] = await Promise.all([lade(ORT + 'bild/hand.webp'), lade(ORT + 'bild/handschuh.webp')]);
    const kiste = neu('div', 'gs-hand'), cv = neu('canvas'); kiste.append(cv); feld.classList.remove('gs-bogen'); feld.classList.add('gs-mithand'); feld.replaceChildren(kiste); feld.style.removeProperty('--bis'); danach.replaceChildren(p(F.zieh_p, 'gs-tu')); const kn = neu('button', 'gs-knopf', F.zieh); danach.append(kn);
    const c = cv.getContext('2d'); let W = 0, H = 0, x = 0, y = 0, zug = null, ab = false, raf = 0, zittern = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', F.zieh);
    const male = () => { raf = 0; const d = dichte(2), w = kiste.clientWidth, h = Math.round(w * hand.naturalHeight / hand.naturalWidth); if (w !== W) { W = w; H = h; cv.width = W * d; cv.height = H * d; cv.style.height = H + 'px'; } c.setTransform(d, 0, 0, d, 0, 0); c.drawImage(hand, 0, 0, W, H); if (ab && x > W * 1.05) return; const q = klemme(x / (W * WEG[0]), 0, 1), px = VON[0] * W, py = VON[1] * H; c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6 + 22 * q; c.shadowOffsetY = 3 + 16 * q; c.translate(px + x, py + y); c.rotate(.10 * q + Math.sin(zittern) * .006); c.scale(1 + .10 * Math.sin(Math.min(1, q * 2.4) * Math.PI) , 1 - .16 * q); c.drawImage(schuh, -px, -py, W, H); c.restore(); }, an_ = () => { if (!raf) raf = requestAnimationFrame(male); };
    new ResizeObserver(an_).observe(kiste); if (!ruhig()) { const t0 = performance.now(), z = t => { const s = (t - t0) / 1000; if (zug || ab || s > 1.5) { zittern = 0; if (!zug && !ab) { x = 0; an_(); } return; } zittern = s * 26; x = Math.sin(s / 1.5 * Math.PI) * W * .012; an_(); requestAnimationFrame(z); }; setTimeout(() => requestAnimationFrame(z), 700); }
    const weg = async () => { if (ab) return; ab = true; zug = null; ton.zug(); const x0 = x, y0 = y, t0 = performance.now(), dauer = ruhig() ? 1 : 620; await new Promise(f => { const z = t => { const s = klemme((t - t0) / dauer, 0, 1), e = s * s * (1.6 - .6 * s); x = x0 + (W * 1.12 - x0) * e; y = y0 + H * .5 * e * e; male(); if (s < 1) requestAnimationFrame(z); else f(); }; requestAnimationFrame(z); }); cv.setAttribute('aria-label', F.ende[0]); schluss(); };
    an(cv, 'pointerdown', e => { if (ab) return; zug = [e.clientX - x, e.clientY - y]; try { cv.setPointerCapture(e.pointerId); } catch (f) {} ton.papier(); }); an(cv, 'pointermove', e => { if (!zug) return; x = klemme(e.clientX - zug[0], 0, W); y = klemme((e.clientY - zug[1]) * .5, -H * .12, H * .16); an_(); if (x > W * WEG[0] * .62) weg(); });
    const los = () => { if (!zug || ab) return; zug = null; const x0 = x, y0 = y, t0 = performance.now(), z = t => { if (zug || ab) return; const s = klemme((t - t0) / 260, 0, 1), e = 1 - (1 - s) ** 3; x = x0 * (1 - e); y = y0 * (1 - e); male(); if (s < 1) requestAnimationFrame(z); }; requestAnimationFrame(z); }; an(cv, 'pointerup', los); an(cv, 'pointercancel', los); an(kn, 'click', weg); if (kiste.getBoundingClientRect().top < 0 || kiste.getBoundingClientRect().bottom > innerHeight) hin(kiste, 'center');
  };
  /* Auflösung, die fünfte Karte und der Lohn */
  async function schluss() {
    zaehl('Fall gelöst'); G.gewonnen = true; let st = {}; try { st = JSON.parse(lager('tf_geheim_fall') || '{}'); } catch (e) {} const selbst = [0, 1, 2, 3].filter(i => !(G.aufgedeckt >> i & 1)).length; st.da = 1; st.n = 0; delete st.s; delete st.v; merken('tf_geheim_fall', JSON.stringify(st)); danach.replaceChildren(); for (const t of F.ende) { const e = p(t, 'gs-ein'); danach.append(e); if (!ruhig()) await warte(900); }
    const fig = neu('figure', 'gs-fuenf'), cv = neu('canvas'), cap = neu('figcaption', 'nurhoer', F.karte5_p + G.DP + F.karte5); cv.width = 1240; cv.height = 790; cv.setAttribute('aria-hidden', 'true'); K.rueck(cv.getContext('2d'), 1240, 790, { l, art: 'h', text: F.karte5, titel: 'POST CARD', platzL: 'This space may be used for a message.', platzR: 'This space for address only.', zeilen: ['Ciphers of Every Kind', 'Royal Street', 'New Orleans'], tinte: 'blau', marke: 'gruen', wert: '1', lage: 4, saat: 19 }); fig.append(cv, cap); danach.append(fig); ton.papier(); if (!ruhig()) await warte(700);
    if (selbst) danach.append(p(selbst > 3 ? F.selbst[1] : G.setze(F.selbst[0], { n: selbst }), 'gs-bilanz')); const lohn = p(F.lohn, 'gs-lohn'), kn = (t, k, f) => { const b = neu('button', k, t); an(b, 'click', f); return b; }, r = neu('p', 'gs-zeile'); r.append(kn(F.lohn_k, 'btn', () => { if (G.nimm) G.nimm('e'); hin($('#werkstatt')); }), kn(F.wahr_k, 'gs-knopf', () => { const d = $('#wahr'); d.open = true; hin(d, 'center'); }), kn(F.teilen_k, 'gs-knopf', () => G.teile && G.teile(F.teilen, location.href.split('#')[0]))); const [vor, nach] = F.gross.split('{fall}'), gr = neu('p', 'gs-gross'), a = neu('a', '', D.spiel[1]); a.href = D.spiel[0]; gr.append(vor, a, nach); danach.append(lohn, r, gr); if (G.aufschluss) G.aufschluss();
  }
})();
/* Die Werkstatt: Nachricht tippen, zwölf Papierstreifen zeigen sie in zwölf Geheimschriften, daraus wird eine Postkarte zum Verschicken, Speichern und Drucken. */
(() => {
  'use strict';
  const G = window.TFGeheim, form = G && G.$('.gs-form'); if (!form) return;
  const { $, $$, D, l, S, T, K, an, setze, klemme, neu, melde, ruhig, dichte, hin, zaehl, lager, merken, ton, schriften, inSicht } = G, W = D.werk, A = window.TFAbdruck, LAGER = 'tf_geheim_' + l;
  const text = $('#gs-text'), wort = $('#gs-w'), rest = $('.gs-rest', form), zu = $('.gs-zu', form), schl = $('.gs-schl', form), post = $('.gs-post', form), pk = $('.gs-pkarte', form), hinten = $('.gs-hinten', form), vorne = $('.gs-vorne', form), meld = $('.gs-wmeldung', form), marke = $('.gs-lage b', form);
  const ANFANG = { t: W.bsp[0], a: 'f', k: 3, n: 3, w: wort.value, i: 0, m: 'rot', y: 0, b: 'blau', an: '', von: '', h: 1 };

  /* Was im Link oder im Speicher steht, erst prüfen: Unbekanntes wird durch den Anfangswert ersetzt. Kürzel nie ändern, sie stehen in verschickten Karten */
  const pruefe = o => {
    const z = (v, a, b, s) => Number.isInteger(v) && v >= a && v <= b ? v : s, t = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').slice(0, n) : '', aus = (v, m, s) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(m, v) ? v : s;
    return { t: t(o.t, 240), a: typeof o.a === 'string' && o.a.length === 1 && S.ORD.includes(o.a) ? o.a : 'f', k: z(o.k, 1, 25, 3), n: z(o.n, 2, 5, 3), w: t(o.w, 16), i: z(o.i, 0, D.bilder.length - 1, 0), m: aus(o.m, K.MARKEN, 'rot'), y: z(o.y, 0, 7, 0), b: aus(o.b, K.FARBEN, 'blau'), an: t(o.an, 40), von: t(o.von, 40), h: z(o.h, 0, 2, 1), d: typeof o.d === 'string' && /^\d{6}$/.test(o.d) ? o.d : '' };
  };
  let st = pruefe(ANFANG); try { const s = JSON.parse(lager(LAGER) || 'null'); if (s) st = pruefe({ ...ANFANG, ...s }); } catch (e) {} if (st.a === 'e' && !G.fallGeloest()) st.a = 'f';
  const heute = () => { const d = new Date(); return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join(''); };
  const packe = s => { const o = { t: s.t.trim(), a: s.a, i: s.i, m: s.m, y: s.y, b: s.b, h: s.h, d: s.d || heute() }; if (s.a === 'c') o.k = s.k; if (s.a === 'z') o.n = s.n; if (s.a === 'v') o.w = s.w; if (s.an.trim()) o.an = s.an.trim(); if (s.von.trim()) o.von = s.von.trim(); return location.origin + location.pathname + '#g=' + G.dicht(JSON.stringify(o)) + 'e'; };
  const entpacke = h => { try { if (!h.endsWith('e')) return null; const o = JSON.parse(G.klar(h.slice(0, -1))), k = o && typeof o === 'object' ? pruefe(o) : null; return k && S.grund(k.t, l) ? k : null; } catch (e) { return null; } };
  let uhrS = 0; const sichern = () => { clearTimeout(uhrS); uhrS = setTimeout(() => merken(LAGER, JSON.stringify(st)), 300); };
  /* Tag auf dem Poststempel, so wie man ihn im Land schreibt */
  const tag = d => { d = d || heute(); const [j, m, t] = [d.slice(0, 2), +d.slice(2, 4), +d.slice(4, 6)]; return [l === 'en' ? 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[m - 1] + ' ' + t : l === 'de' ? `${t}.${m}.` : `${t}/${m}`, '20' + j]; };
  const daten = s => ({ l, art: s.a, text: s.t, k: s.k, n: s.n, w: s.w, seite: D.seite, an: s.an, von: s.von, vonwort: D.karte.von, tinte: s.b, marke: s.m, lage: s.y, tag: tag(s.d), ort: D.karte.stempel, titel: D.karte.titel, platzL: D.karte.links, platzR: D.karte.rechts, saat: 3 + s.i });
  const vorderseite = async i => G.bild(D.bilder[i]);

  /* ---------- Die zwölf Streifen ---------- */
  const GROSS = { b: 25, f: 25, t: 35, m: 25, k: 23, n: 22, e: 26 }, streifen = $$('.gs-streif', form).map(e => ({ e, art: e.dataset.art, cv: $('canvas', e), r: $('input', e) }));
  function streif(s) {
    const cv = s.cv, w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const d = dichte(2), c = cv.getContext('2d'); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); const farbe = K.FARBEN[st.b], t = st.t.trim() || W.bsp[0], art = s.art;
    if (art === 's' || art === 'l' && l !== 'es') { c.save(); c.fillStyle = farbe; c.font = "31px 'La Belle Aurore'"; c.textBaseline = 'alphabetic'; if (art === 's') { c.translate(w, 0); c.scale(-1, 1); } let q = (art === 'l' ? S.SPRICH[l](t.slice(0, 80)) : t.slice(0, 80)).replace(/\s+/g, ' ').trim(); while (q && c.measureText(q).width > w - 4) q = q.slice(0, -1); c.fillText(q.trim(), 2, h * .72); c.restore(); return; }
    if (art === 'p') { const m = .62; c.save(); c.translate(w * .5 - 350 * m, h * .5 - 470 * m); c.scale(m, m); A.male(c, A.baue(t, l, 11), { farbe, fein: false }); c.restore(); return; }
    const woerter = S.schreibe(art, t, { k: st.k, n: st.n, w: st.w, seite: D.seite }, l).slice(0, 14); if (!woerter.length) return; const g = GROSS[woerter[0][0].a] || 25, satz = T.satz(woerter, 1e6, 1e6, { max: g }); satz.teile = satz.teile.filter(x => x.x + x.b * g / 100 < w - 3); T.male(c, satz, { x: 3, y: (h - g) / 2 + (art === 't' ? 2 : 0), farbe, saat: 7 });
  }
  let bildS = 0; const alleStreifen = () => { if (bildS) return; bildS = requestAnimationFrame(() => { bildS = 0; streifen.forEach(streif); }); };
  const schloss = () => { const f = G.fallGeloest(), s = streifen.find(x => x.art === 'e'); s.e.classList.toggle('gs-ab', !f); const i = $('.gs-sname i', s.e); i.textContent = f ? D.art.e[1] : W.zu_i; }; G.aufschluss = () => { schloss(); zu.hidden = true; };

  /* ---------- Die Karte ---------- */
  let da = false, uhrK = 0, vornNr = 0;
  function malHinten() { const c = hinten.getContext('2d'); c.clearRect(0, 0, 1240, 790); const r = K.rueck(c, 1240, 790, daten(st)); hinten.setAttribute('aria-label', [W.hinten, D.art[st.a][0], st.an && W.an + ' ' + st.an].filter(Boolean).join(', ')); return r; }
  async function malVorne() { const nr = ++vornNr, i = st.i; vorne.setAttribute('aria-label', W.vorn + ', ' + D.fronten[i]); try { const b = await vorderseite(i); if (nr !== vornNr) return; const c = vorne.getContext('2d'); c.clearRect(0, 0, 1240, 790); K.front(c, 1240, 790, b, D.fronten[i]); } catch (e) { console.error(e); } }
  const um = z => { const vorn = z === undefined ? !pk.classList.contains('gs-um') : z; if (vorn === pk.classList.contains('gs-um')) return; pk.classList.toggle('gs-um', vorn); hinten.setAttribute('aria-hidden', vorn); vorne.setAttribute('aria-hidden', !vorn); ton.papier(); };
  const karteNeu = schnell => { if (!da) return; clearTimeout(uhrK); uhrK = setTimeout(malHinten, schnell ? 0 : 130); };
  for (const c of [hinten, vorne]) { c.width = 1240; c.height = 790; }

  /* ---------- Schlüssel und Einstellungen ---------- */
  const stand = $('#gs-kstand'), latten = $('#gs-nstand'), kopierbar = 'czvmkbsl';
  function zeig() {
    $$('[data-nur]', schl).forEach(e => { e.hidden = e.dataset.nur !== st.a; }); schl.hidden = !'czvb'.includes(st.a); $('.gs-langp', form).hidden = !(st.a === 'p' && st.t.trim() && !A.baue(st.t, l, 11).passt); stand.textContent = setze(W.k, { n: st.k, b: S.versetzt('A', st.k) }) + (W.namen && W.namen[st.k] ? ' ' + W.namen[st.k] : ''); latten.textContent = setze(W.n, { n: st.n }); marke.textContent = W.lagen[st.y];
    const ohne = st.a === 'v' && !S.nur(S.grund(st.w, l)); melde($('.gs-wmeld', schl), ohne ? W.w_leer : W.w_p); $('[data-w="text"]', form).hidden = !kopierbar.includes(st.a); streifen.forEach(s => s.e.classList.toggle('gs-da', s.art === st.a)); $$('[data-n]', schl).forEach(b => { b.disabled = st.n + +b.dataset.n < 2 || st.n + +b.dataset.n > 5; });
  }
  const zaehle = () => { const n = 240 - text.value.length; rest.textContent = n < 60 ? setze(W.rest, { n }) : ''; };
  const radio = (n, w) => { const r = $(`[name="gs-${n}"][value="${w}"]`, form); if (r) r.checked = true; };
  function fuelle() { text.value = st.t; wort.value = st.w; $('#gs-an').value = st.an; $('#gs-von').value = st.von; radio('art', st.a); radio('bild', st.i); radio('tinte', st.b); radio('marke', st.m); radio('hilfe', st.h); zaehle(); zeig(); }
  const neuAlles = schnell => { sichern(); zeig(); alleStreifen(); karteNeu(schnell); melde(meld, ''); };
  function nimm(a) { if (a === 'e' && !G.fallGeloest()) { radio('art', st.a); zu.hidden = false; hin(zu, 'nearest'); return false; } st.a = a; radio('art', a); zu.hidden = true; um(false); neuAlles(true); return true; }
  /* von außen: mit Text direkt zur Karte, sonst zum Zettel */
  G.nimm = (a, t) => { if (t) { text.value = st.t = t.slice(0, 240); frisch = false; zaehle(); } const r = nimm(a); if (r) hin(t ? $('#karte') : $('#werkstatt')); return r; };

  let frisch = st.t === W.bsp[0]; an(text, 'focus', () => { if (frisch) text.select(); }); an(text, 'input', () => { frisch = false; st.t = text.value.slice(0, 240); zaehle(); um(false); neuAlles(); });
  let vor = W.bsp.indexOf(st.t); const vorschlag = () => { vor = (vor + 1) % W.bsp.length; text.value = st.t = W.bsp[vor]; frisch = true; zaehle(); um(false); ton.papier(); neuAlles(true); };
  streifen.forEach(s => an(s.r, 'change', () => { if (nimm(s.art)) { ton.stift(); zaehl('Schrift', s.art); } })); an($('button', zu), 'click', () => hin($('#karten')));
  $$('[data-k]', schl).forEach(b => an(b, 'click', () => { st.k = (st.k - 1 + +b.dataset.k + 25) % 25 + 1; ton.rast(); neuAlles(true); })); $$('[data-n]', schl).forEach(b => an(b, 'click', () => { st.n = klemme(st.n + +b.dataset.n, 2, 5); ton.rast(); neuAlles(true); })); an(wort, 'input', () => { st.w = wort.value.slice(0, 16); neuAlles(); });
  an(form, 'change', e => { const n = e.target.name, w = e.target.value; if (n === 'gs-bild') { st.i = +w; sichern(); malVorne(); um(true); } else if (n === 'gs-tinte') { st.b = w; um(false); neuAlles(true); } else if (n === 'gs-marke') { st.m = w; um(false); ton.stempel(); neuAlles(true); } else if (n === 'gs-hilfe') { st.h = +w; sichern(); } });
  for (const k of ['an', 'von']) an($('#gs-' + k), 'input', e => { st[k] = e.target.value.slice(0, 40); sichern(); um(false); karteNeu(); });
  const dreh = () => { st.y = (st.y + 1) % 8; um(false); ton.stempel(); neuAlles(true); };
  an(form, 'submit', e => e.preventDefault());

  /* ---------- Hinaus in die Welt ---------- */
  let arbeit = false; const name = () => [W.datei, st.an.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24)].filter(Boolean).join('-');
  const leer = () => { if (S.grund(st.t, l)) return false; melde(meld, W.leer); text.focus(); return true; };
  async function tue(f, ok) { if (arbeit || leer()) return; arbeit = true; melde(meld, W.arbeitet); const B = $$('.gs-raus button', form); B.forEach(b => b.setAttribute('aria-disabled', 'true')); try { await schriften; await new Promise(r => setTimeout(r, 30)); const r = await f(); melde(meld, r === false ? '' : typeof r === 'string' ? r : ok || ''); } catch (e) { console.error(e); melde(meld, W.fehler); } finally { arbeit = false; B.forEach(b => b.removeAttribute('aria-disabled')); } }
  const alsJpg = c => new Promise((gut, schlecht) => setTimeout(() => { try { const [, b] = c.toDataURL('image/jpeg', .9).split(','), x = atob(b), u = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) u[i] = x.charCodeAt(i); gut(new Blob([u], { type: 'image/jpeg' })); } catch (e) { schlecht(e); } }, 0));
  /* Beide Seiten auf einem Bild, oben das Gemälde, unten die Schrift */
  async function beide() { const c = K.lw(1320, 1724), x = c.getContext('2d'); x.fillStyle = '#1a110b'; x.fillRect(0, 0, 1320, 1724); const v = K.lw(1240, 790), h = K.lw(1240, 790); K.front(v.getContext('2d'), 1240, 790, await vorderseite(st.i), D.fronten[st.i]); K.rueck(h.getContext('2d'), 1240, 790, daten(st)); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 22; x.shadowOffsetY = 8; x.drawImage(v, 40, 36); x.drawImage(h, 40, 862); x.shadowColor = 'transparent'; x.fillStyle = '#c9a25c'; x.textAlign = 'center'; x.font = "26px 'Special Elite'"; x.fillText(W.jpg_fuss, 660, 1696); return c; }
  G.alsJpg = alsJpg; const TUN = {
    um: () => um(), lage: dreh, vor: vorschlag,
    link: () => tue(async () => { const r = await G.teile(W.link_text, packe(st)); if (r) zaehl('Verschickt', st.a + ' ' + st.h); return r === 'kopiert' ? W.link_ok : r === 'geteilt' || !r ? false : r; }),
    jpg: () => tue(async () => { const r = await G.sichere(await alsJpg(await beide()), name() + '.jpg'); zaehl('Bild', st.a); return r; }, W.fertig),
    pdf: () => tue(async () => { await G.lade('druck'); const b = await window.GS_DRUCK(st, daten(st), await vorderseite(st.i)); G.speichere(b, name() + '.pdf'); zaehl('PDF', st.a); }, W.pdf_ok),
    text: () => tue(async () => { const t = S.alsText(st.a, st.t.trim(), { k: st.k, n: st.n, w: st.w, seite: D.seite }, l), r = await G.kopiere(t); zaehl('Text', st.a); return r ? W.text_ok : t; }),
    probe: () => { if (!leer() && G.empfang) { zaehl('Probe'); G.empfang({ ...st, d: heute() }, true); } }
  };
  an(form, 'click', e => { const b = e.target.closest('[data-w]'); if (b && TUN[b.dataset.w]) TUN[b.dataset.w](); });

  /* ---------- Antworten: dieselbe Schrift, Namen vertauscht ---------- */
  G.antworte = k => { const a = k.a === 'e' && !G.fallGeloest() ? 'f' : k.a; Object.assign(st, { t: '', a, k: k.k, n: k.n, w: a === 'v' ? k.w : st.w, an: k.von, von: k.an }); frisch = false; fuelle(); neuAlles(true); hin($('#werkstatt')); setTimeout(() => text.focus({ preventScroll: true }), ruhig() ? 0 : 700); };
  Object.assign(G, { pruefe, packe, entpacke, daten, vorderseite, heute, get karte() { return st; } });

  /* ---------- Anfang ---------- */
  fuelle(); schloss(); $$('.gs-mfarbe', form).forEach(e => { const m = K.marke(e.dataset.m), c = K.lw(120, 147); schriften.then(() => { c.getContext('2d').drawImage(K.marke(e.dataset.m), 0, 0, 120, 147); }); if (m) $('i', e).append(c); });
  schriften.then(() => { let breite = 0; new ResizeObserver(() => { const w = streifen[0].cv.clientWidth; if (w && w !== breite) { breite = w; alleStreifen(); } }).observe(form); inSicht(post, () => { da = true; malHinten(); malVorne(); }, '500px 0px'); });
})();
/* Unterhalb der Werkstatt: der sprechende Fingerabdruck, die Schubladen, die Maschine und das Blatt mit dem Wachs. Alles wird erst gezeichnet, wenn es in Sicht kommt. */
(() => {
  'use strict';
  const G = window.TFGeheim; if (!G) return; const { $, $$, D, l, S, T, K, AZ, TAU, ORT, an, setze, klemme, warte, neu, melde, ruhig, dichte, hin, zaehl, schriften, inSicht, ton, tafel } = G;

  /* ---------- Fingerabdruck: das Licht läuft, der Papierstreifen schreibt mit ---------- */
  (() => {
    const ab = $('.gs-finger'); if (!ab || !G.Finger) return; const F = D.finger, L = D.loes, kn = $('[data-p=halt]', ab), feld = $('#gs-ftext', ab), bb = $('.gs-streifband canvas', ab), klar = $('.gs-fklar', ab), me = $('.gs-fmeld', ab), bild = $('.gs-fbild', ab); let f = null, plan = [], nr = 0, bu = 0, vor = 0, raf = 0, uhr = 0;
    /* Wo jedes Zeichen auf dem Streifen steht */
    const lege = a => { let x = 0; plan = a.takte.map((t, i) => { const b = t.lang > 1 ? 25 : 8, p = { x, b, q: t.q, letzt: t.letzt }; x += b + (t.letzt ? (t.nach > 4 ? 40 : 21) : 7); return p; }); let von = 0; plan.forEach((p, i) => { if (p.letzt) { p.mitte = (plan[von].x + p.x + p.b) / 2; von = i + 1; } }); };
    function band() {
      raf = 0; const w = bb.clientWidth; if (!w) return; const d = dichte(2), h = 92, c = bb.getContext('2d'); if (bb.width !== Math.round(w * d)) { bb.width = Math.round(w * d); bb.height = h * d; bb.style.height = h + 'px'; } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
      const letzt = nr ? plan[nr - 1] : null, ziel = letzt ? Math.max(0, letzt.x + letzt.b + 60 - w * .86) : 0; vor += ruhig() ? ziel - vor : (ziel - vor) * .16; if (Math.abs(ziel - vor) < .4) vor = ziel;
      c.save(); c.shadowColor = 'rgba(40,20,6,.45)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.fillStyle = '#f7f0dd'; c.beginPath(); c.moveTo(0, 9); c.lineTo(w, 6); c.lineTo(w, 77); c.lineTo(0, 80); c.closePath(); c.fill(); c.restore(); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(96,62,24,.4)'); g.addColorStop(.1, 'rgba(96,62,24,.06)'); g.addColorStop(.5, 'rgba(255,255,255,.2)'); g.addColorStop(.93, 'rgba(96,62,24,.05)'); g.addColorStop(1, 'rgba(96,62,24,.34)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 9); c.lineTo(w, 6); c.lineTo(w, 77); c.lineTo(0, 80); c.closePath(); c.fill();
      c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.translate(18 - vor, 0); for (let i = 0; i < nr; i++) { const p = plan[i]; if (p.x - vor > w || p.x + 60 - vor < 0) { if (!p.letzt) continue; } c.fillStyle = '#1d2740'; c.beginPath(); const y = 31, r = 4.1; c.moveTo(p.x + r, y - r); c.lineTo(p.x + p.b - r, y - r + .5); c.arc(p.x + p.b - r, y, r, -Math.PI / 2, Math.PI / 2); c.lineTo(p.x + r, y + r); c.arc(p.x + r, y, r, Math.PI / 2, Math.PI * 1.5); c.fill(); if (p.letzt && i < bu) { const fo = T.form({ a: 'b', c: p.q }), gr = 21; T.male(c, { g: gr, teile: [{ ...fo, x: 0, y: 0, nr: i, t: { q: p.q } }] }, { x: p.mitte - fo.b * gr / 200, y: 47, farbe: '#a3201c', breit: 1.15, saat: 4 }); } } c.restore();
      if (vor !== ziel) raf = requestAnimationFrame(band);
    }
    /* Vorgemacht wird der erste Buchstabe */
    const erst = () => { nr = bu = Math.max(0, plan.findIndex(p => p.letzt) + 1); vor = 0; };
    const zieh = () => { if (!raf) raf = requestAnimationFrame(band); };
    const text = () => feld.value.trim() || F.bsp, setz = traege => { const a = f.neu(text()); lege(a); erst(); klar.textContent = ''; melde(me, a.passt ? '' : F.zu_lang); zieh(); };
    inSicht(ab, async () => {
      await schriften; const cv = neu('canvas', 'gs-fcv'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', F.alt); bild.append(cv);
      f = G.Finger(cv, { text: text(), farbe: '#231c33', saat: 11, traege: 180, anfang: () => { nr = bu = 0; vor = 0; klar.textContent = ''; zieh(); }, zeichen: n => { nr = n + 1; zieh(); }, buchstabe: n => { bu = nr; zieh(); }, ende: () => { klar.textContent = text(); }, lauf: x => { kn.textContent = x ? L.anhalten : L.halten; } }); lege(f.a); erst(); band(); ab.classList.add('da');
      const los = () => { if (f.laeuft) f.halt(); else { if (!f.zeichen) { nr = bu = 0; vor = 0; zieh(); } f.los(); zaehl('Finger', 'gelesen'); } }; an(kn, 'click', los); an(cv, 'click', los); an(feld, 'input', () => { clearTimeout(uhr); uhr = setTimeout(setz, 120); }); new ResizeObserver(zieh).observe(bb);
      an($('[data-p=karte]', ab), 'click', () => { f.halt(); G.nimm('p', text()); }); an($('[data-p=jpg]', ab), 'click', () => { const c = K.lw(1400, 1800), x = c.getContext('2d'), p = K.papier(1240, 790, 6); x.save(); x.translate(1400, 0); x.rotate(Math.PI / 2); x.drawImage(p, 0, 0, 1800, 1400); x.restore(); x.save(); x.translate(110, 60); x.scale(1180 / 700, 1180 / 700); window.TFAbdruck.male(x, f.a, { farbe: '#231c33' }); x.restore(); x.fillStyle = 'rgba(60,40,20,.75)'; x.font = "30px 'Special Elite'"; x.textAlign = 'center'; x.fillText(D.werk.jpg_fuss, 700, 1756); G.alsJpg(c).then(b => { G.sichere(b, F.datei || 'truth-files.jpg'); zaehl('Finger', 'Bild'); }); });
    });
  })();

  /* ---------- Schubladen: Zeichen antippen und lesen ---------- */
  (() => {
    const sch = $('.gs-schrank'); if (!sch) return; const A = D.laden;
    const fuelle = lade => {
      const k = $('.gs-lesen', lade), art = lade.dataset.art; if (!k || k.dataset.da) return; const kopf = $('.gs-klein', k);
      /* Den zwölften Schlüssel gibt es erst, wenn die vier Karten gelöst sind */
      if (art === 'e' && !G.fallGeloest()) { kopf.textContent = A.zu + ' '; const a = neu('a', '', A.zu_k); a.href = '#karten'; kopf.append(a); return; } if (art === 'e') kopf.textContent = A.tipp; k.dataset.da = 1; let t = ''; const zettel = neu('p', 'gs-lzettel'), reihe = neu('p', 'gs-zeile'); zettel.setAttribute('role', 'status'); const zeig = () => { zettel.textContent = t || ' '; zettel.classList.toggle('gs-leer', !t); }, tu = f => () => { f(); ton.stift(); zeig(); };
      const tf = tafel(art, (z, e) => { t = (t + (art === 'k' && z === 'C' ? 'C' : z)).slice(-120); ton.stift(); zeig(); e.classList.add('gs-zeig'); setTimeout(() => e.classList.remove('gs-zeig'), 260); }); [[A.weg, () => { t = t.slice(0, -1); }], [A.leer, () => { if (t && !/ $/.test(t)) t += ' '; }], [A.neu, () => { t = ''; }]].forEach(([n, f]) => { const b = neu('button', 'gs-knopf', n); an(b, 'click', tu(f)); reihe.append(b); }); k.append(zettel, tf.el, reihe); zeig();
    };
    $$('.gs-lade', sch).forEach(x => an(x, 'toggle', () => { if (!x.open) return; fuelle(x); ton.papier(); zaehl('Schublade', x.dataset.art); }));
    $$('[data-nimm]', sch).forEach(a => an(a, 'click', e => { if (!G.nimm) return; e.preventDefault(); G.nimm(a.dataset.nimm); }));
    const ziel = () => { const e = location.hash && document.getElementById(location.hash.slice(1)); if (e && e.matches('.gs-lade') && !e.open) { e.open = true; requestAnimationFrame(() => hin(e)); } }; an(window, 'hashchange', ziel); ziel();
  })();

  /* ---------- Die Maschine: Walzen wie an einem Zählwerk, dahinter rechnet knacken.js ---------- */
  (() => {
    const ab = $('.gs-maschine'), form = ab && $('.gs-mform', ab); if (!form) return; const M = D.maschine, feld = $('#gs-roh', ab), los = $('button[type=submit]', ab), kasten = $('.gs-walzen', ab), me = $('.gs-meld', ab), funde = $('.gs-funde', ab), ABC = AZ + ' ';
    const TAUSCH = 'QKZDWHNCAXGTRIBYLSFOVJPEUM', geheim = { c: x => S.alsText('c', x[1], { k: x[2] }, l), z: x => S.alsText('z', x[1], { n: x[2] }, l), v: x => S.alsText('v', x[1], { w: x[2] }, l), m: x => S.alsText('m', x[1], {}, l), l: x => S.alsText('l', x[1], {}, l), n: x => { const a = l === 'it' ? 'ABCDEFGHILMNOPQRSTUVZ' : AZ; return S.grund(x[1], l).split(' ').map(w => [...w].map(z => a.indexOf(z) + x[2]).join(' ')).join(' / '); }, t: x => [...S.grund(x[1], l)].map(z => AZ.includes(z) ? TAUSCH[AZ.indexOf(z)] : z).join('') };
    (M.bsp || []).forEach(x => { const t = geheim[x[0]](x).trim(), b = neu('button', 'gs-schnipsel', t.slice(0, 15).trim() + ' …'); an(b, 'click', () => { feld.value = t; ton.papier(); starte(); }); $('.gs-mbsp', ab).append(b); });
    const cv = neu('canvas'); kasten.append(cv); let rollen = [], raf = 0, W = 0, dreht = false, vor = 0;
    const masse = () => { const w = kasten.clientWidth; if (!w || w === W) return; W = w; const n = Math.floor((w - 44) / 30), alt = rollen; rollen = Array.from({ length: n }, (_, i) => alt[i] || { p: Math.random() * 27, v: 0, z: null }); cv.width = Math.round(w * dichte(2)); cv.height = 104 * dichte(2); cv.style.height = '104px'; };
    function male(z) {
      raf = 0; masse(); if (!W) return; const c = cv.getContext('2d'), d = dichte(2), n = rollen.length, dt = Math.min(.05, (z - (vor || z)) / 1000), x0 = (W - n * 30) / 2; vor = z; let ruht = true; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, 104);
      const m = c.createLinearGradient(0, 0, 0, 104); m.addColorStop(0, '#8a6a34'); m.addColorStop(.09, '#e0c385'); m.addColorStop(.16, '#7d5c28'); m.addColorStop(.84, '#5a3f18'); m.addColorStop(.93, '#c5a05a'); m.addColorStop(1, '#4a3210'); c.fillStyle = m; c.beginPath(); c.roundRect ? c.roundRect(0, 0, W, 104, 7) : c.rect(0, 0, W, 104); c.fill(); c.fillStyle = '#120b06'; c.fillRect(x0 - 5, 15, n * 30 + 10, 74); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "29px 'Special Elite'";
      rollen.forEach((r, i) => { if (dreht && r.z === null) { r.v = 9 + (i * 7 % 5) * 2.2; r.p += r.v * dt; ruht = false; } else if (r.z !== null) { let q = ((r.z - r.p) % 27 + 27) % 27; if (q > 13.5) q -= 27; if (Math.abs(q) > .01) { r.p += Math.abs(q) < .05 ? q : q * Math.min(1, dt * 11); ruht = false; } else r.p = r.z; } r.p = (r.p % 27 + 27) % 27;
        const x = x0 + i * 30; c.save(); c.beginPath(); c.rect(x + 1, 15, 28, 74); c.clip(); c.fillStyle = '#efe5cd'; c.fillRect(x, 15, 30, 74); c.fillStyle = r.z !== null && !dreht ? '#7c1a1c' : '#23180f'; const b = Math.floor(r.p), f = r.p - b; for (let k = -1; k <= 2; k++) { const a = (k - f) * .82; if (Math.abs(a) > 1.45) continue; c.save(); c.translate(x + 15, 53 + Math.sin(a) * 37); c.scale(1, Math.cos(a)); c.fillText(ABC[((b + k) % 27 + 27) % 27], 0, 1); c.restore(); } const s = c.createLinearGradient(0, 15, 0, 89); s.addColorStop(0, 'rgba(22,12,4,.86)'); s.addColorStop(.28, 'rgba(60,38,14,.2)'); s.addColorStop(.46, 'rgba(255,255,255,.16)'); s.addColorStop(.7, 'rgba(60,38,14,.22)'); s.addColorStop(1, 'rgba(22,12,4,.88)'); c.fillStyle = s; c.fillRect(x, 15, 30, 74); c.restore(); });
      for (const x of [11, W - 11]) { c.fillStyle = '#d9bd80'; c.beginPath(); c.arc(x, 52, 5.4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(40,24,6,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 3.6, 50); c.lineTo(x + 3.6, 54); c.stroke(); }
      if (!ruht) raf = requestAnimationFrame(male); else vor = 0;
    }
    const lauf = () => { if (!raf) raf = requestAnimationFrame(male); }, zeige = t => { const x = (t || '').replace(/[^A-Z ]/g, ''); rollen.forEach((r, i) => { r.z = i < x.length ? ABC.indexOf(x[i]) : 26; }); lauf(); };
    let w = null, nr = 0, laeuft = false, seit = 0, klick = 0; const SPR = [l, ...['de', 'en', 'fr', 'it', 'es'].filter(x => x !== l)];
    const ende = () => { laeuft = false; dreht = false; clearInterval(klick); los.textContent = M.los; form.classList.remove('gs-laeuft'); };
    const name = x => setze((M.paare && M.paare[x.wort]) || M.arten[x.art] || '', { k: x.k, n: x.n, ...(x.a !== undefined ? { b: 'A', a: x.a } : x.k > 16 || !x.k ? { b: 'A', a: (26 - (x.k || 0)) % 26 + 1 } : { b: S.AZ[x.k], a: 1 }), ...(x.art === 'murci' ? { b: x.wort[0] } : {}), w: x.art === 'paar' ? x.wort.toLowerCase().replace(/(^| )[a-z]/g, c => c.toUpperCase()) : x.wort });
    const zettel = (x, art) => { const z = neu('article', 'gs-fund gs-ein'), kopf = neu('p', 'gs-fkopf'); kopf.append(neu('b', '', name(x)), neu('span', '', M.spr[x.l] || '')); z.append(neu('p', 'gs-klein', art), kopf, neu('p', 'gs-ftext2', x.t.replace(/ +/g, ' ').trim())); if (x.art === 'c' && D.werk.namen && D.werk.namen[x.k]) z.append(neu('p', 'gs-klein', D.werk.namen[x.k])); if (x.karte) { const t = neu('div', 'gs-karte2'); t.setAttribute('aria-label', M.schl); Object.keys(x.karte).sort().forEach(k => { const s = neu('span'); s.append(neu('i', '', k), neu('b', '', x.karte[k])); t.append(s); }); z.append(t); } return z; };
    const fertig = async f => { const rest = 1300 - (performance.now() - seit), n0 = nr; if (rest > 0 && !ruhig()) await warte(rest); if (n0 !== nr) return; ende(); const b = f[0]; if (!b) { rollen.forEach(r => { r.z = 26; }); lauf(); ton.nein(); melde(me, M.nichts); zaehl('Maschine', 'nichts'); return; } zeige(b.t); melde(me, ''); (b.gut ? ton.ja : ton.rast)(); funde.replaceChildren(zettel(b, b.gut ? M.fund : M.unsicher)); zaehl('Maschine', b.gut ? b.art : 'unsicher'); const mehr = f.slice(1).filter(x => x.w > (b.gut ? Math.max(118, b.w - 25) : 100) && S.nur(x.t) !== S.nur(b.t)).slice(0, 3); if (mehr.length) { const d = neu('details', 'gs-auch'), s = neu('summary', '', M.auch); d.append(s, ...mehr.map(x => zettel(x, ''))); funde.append(d); } if (!b.gut && S.nur(b.t).length < 40) funde.append(neu('p', 'gs-klein', M.rat)); const r = funde.getBoundingClientRect(); if (r.top > innerHeight - 120) hin(kasten, 'center'); };
    function starte() {
      if (laeuft) { nr++; if (w) { w.terminate(); w = null; } ende(); melde(me, ''); zeige(''); return; } const t = feld.value.trim(); funde.replaceChildren(); kasten.hidden = false; masse(); const zeichen = t.replace(/[^\p{L}\p{N}.\-·–]/gu, '').length; if (zeichen < 12) { melde(me, M.kurz); kasten.hidden = true; feld.focus(); return; }
      if (!w) { try { w = new Worker(ORT + 'knacken.js?v=' + (D.v.knacken || 1)); } catch (e) { ende(); melde(me, D.werk.fehler); return; } w.onmessage = e => { const m = e.data; if (m.nr !== nr) return; if (m.stufe) melde(me, M.laeuft[{ c: 0, z: 1, v: 1, tausch: 2 }[m.stufe]]); else if (m.stand) zeige(m.stand); else if (m.funde) fertig(m.funde); else if (m.fehler) { ende(); zeige(''); melde(me, D.werk.fehler); w.terminate(); w = null; } }; w.onerror = () => { ende(); zeige(''); w = null; melde(me, D.werk.fehler); }; }
      nr++; laeuft = true; dreht = !ruhig(); seit = performance.now(); rollen.forEach(r => { r.z = null; }); form.classList.add('gs-laeuft'); los.textContent = M.stopp; melde(me, M.laeuft[0]); vor = 0; lauf(); clearInterval(klick); let k = 0; klick = setInterval(() => { if (++k < 40) ton.rast(); }, 110); w.postMessage({ nr, text: t.slice(0, 2000), sprachen: SPR }); const r = kasten.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 60) hin(kasten, 'center');
    }
    an(form, 'submit', e => { e.preventDefault(); starte(); }); new ResizeObserver(() => { if (!kasten.hidden) { W = 0; lauf(); } }).observe(kasten); schriften.then(() => { if (!kasten.hidden) lauf(); });
  })();

  /* ---------- Kerze und Wasserfarbe: Das Wachs nimmt keine Farbe an ---------- */
  (() => {
    const k = $('.gs-wachs'); if (!k) return; const cv = $('canvas', k), knopf = $('button', k); let W = 0, H = 0, d = 1, wachs, aussen, innen, papier, p1, p2, wolke, vor = null, nr = 0, frei = 0, gelesen = false, raf = 0; const text = D.tinte, zufall = T.folge(23);
    /* feine Körner: dort hält das Wachs nicht, es bleibt ein Farbtupfen */
    const korn = (() => { const c = K.lw(160, 160), x = c.getContext('2d'), b = x.createImageData(160, 160), r = T.folge(17); for (let i = 0; i < b.data.length; i += 4) { const v = r(); b.data[i + 3] = v < .13 ? 230 : v < .26 ? 90 : 0; } x.putImageData(b, 0, 0); return c; })();
    const lage = () => { const c = K.lw(cv.width, cv.height), x = c.getContext('2d'); x.scale(d, d); return c; };
    function neues() {
      W = cv.clientWidth; if (!W) return; d = dichte(1.5); H = Math.round(W * .7); cv.width = Math.round(W * d); cv.height = Math.round(H * d); cv.style.height = H + 'px'; [wachs, aussen, innen, papier, p1, p2, wolke] = [1, 2, 3, 4, 5, 6, 7].map(lage);
      let x = papier.getContext('2d'); x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, W, H); x.globalAlpha = .12; x.drawImage(K.papier(1240, 790, 8), 0, 0, W, H);
      /* Pigment sammelt sich in Wolken: grobes Rauschen, weich hochgezogen */
      x = wolke.getContext('2d'); x.fillStyle = 'rgba(52,96,156,.62)'; x.fillRect(0, 0, W, H); const r = T.folge(41); for (const [n, a] of [[9, .3], [22, .2], [70, .1]]) { const g = K.lw(n, Math.round(n * .7)), y = g.getContext('2d'); for (let i = 0; i < g.width; i++) for (let j = 0; j < g.height; j++) { y.fillStyle = r() < .5 ? `rgba(18,44,98,${a * r() * 1.6})` : `rgba(150,186,222,${a * r() * 1.3})`; y.fillRect(i, j, 1, 1); } x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(g, 0, 0, W, H); }
      x = wachs.getContext('2d'); const m = K.hand(x, text, W * .09, 0, W * .82, 1e6, { max: klemme(W / 6.2, 46, 92), farbe: '#000' }), y0 = (H - m.hoch) / 2; x.clearRect(0, 0, W, H); for (const [a, b] of [[0, 0], [1.6, .5], [-.8, 1.4], [.6, -1.2]]) K.hand(x, text, W * .09 + a, y0 + b, W * .82, 1e6, { max: m.g, farbe: '#000' }); x.globalCompositeOperation = 'destination-out'; x.fillStyle = x.createPattern(korn, 'repeat'); x.fillRect(0, 0, W, H); vor = null; gelesen = false; frei = 0; zeig();
    }
    const auf = (c, was, art) => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = art; if (typeof was === 'string') { x.fillStyle = was; x.fillRect(0, 0, c.width, c.height); } else x.drawImage(was, 0, 0); };
    /* Fläche mit Wolken, außen der dunklere Trockenrand, dann das Wachs wieder frei */
    function zeig() { raf = 0; auf(p1, innen, 'copy'); auf(p1, wolke, 'source-in'); auf(p2, aussen, 'copy'); auf(p2, innen, 'destination-out'); auf(p2, 'rgba(24,52,108,.78)', 'source-in'); auf(p1, p2, 'source-over'); auf(p1, wachs, 'destination-out'); auf(cv, papier, 'copy'); auf(cv, p1, 'source-over'); }
    const bald = () => { if (!raf) raf = requestAnimationFrame(zeig); };
    const tupf = (x, y, r) => { const a = aussen.getContext('2d'), i = innen.getContext('2d'); for (let j = 0; j < 4; j++) { const w = zufall() * TAU, q = j ? r * .3 * zufall() : 0, X = x + Math.cos(w) * q, Y = y + Math.sin(w) * q, R = j ? r * (.74 + zufall() * .1) : r * .92; a.beginPath(); a.arc(X, Y, R, 0, TAU); a.fill(); i.beginPath(); i.arc(X, Y, R - 1.7, 0, TAU); i.fill(); } };
    const strich = (x, y) => { const r0 = klemme(W * .068, 25, 46); if (!vor) { tupf(x, y, r0); vor = [x, y]; return; } const s = Math.hypot(x - vor[0], y - vor[1]), n = Math.max(1, Math.ceil(s / (r0 * .34))); for (let i = 1; i <= n; i++) tupf(vor[0] + (x - vor[0]) * i / n, vor[1] + (y - vor[1]) * i / n, r0 * (1 + Math.sin(++nr * .23) * .08)); vor = [x, y]; frei += s; if (!gelesen && frei > W * 3.2) { gelesen = true; zaehl('Wachs', 'gelesen'); cv.setAttribute('aria-label', text); } };
    inSicht(k, async () => {
      await schriften; const hinweis = neu('p', 'gs-klein gs-pinsel', D.pinsel); cv.after(hinweis); cv.tabIndex = 0; neues(); new ResizeObserver(() => { if (cv.clientWidth !== W) neues(); }).observe(cv); const ort = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }; let zug = false, eigen = false;
      an(cv, 'pointerdown', e => { zug = eigen = true; vor = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} strich(...ort(e)); bald(); ton.papier(); }); an(cv, 'pointermove', e => { if (!zug) return; for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e])) strich(...ort(q)); bald(); }); for (const x of ['pointerup', 'pointercancel']) an(cv, x, () => { zug = false; vor = null; });
      const alles = async () => { eigen = true; for (let y = H * .1; y < H; y += H * .125) { vor = null; for (let i = 0; i <= 9; i++) { strich(W * i / 9, y); if (!ruhig()) { bald(); await warte(14); } } } vor = null; zeig(); }; an(cv, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alles(); } }); an(knopf, 'click', () => { neues(); ton.papier(); });
      /* ein erster Strich zeigt, was passiert */
      const y = H * .36; for (let i = 0; i <= 14 && !eigen; i++) { strich(W * (.02 + i * .021), y + Math.sin(i * .6) * 6); if (!ruhig()) { bald(); await warte(26); } } if (!eigen) { vor = null; frei = 0; } bald();
    });
  })();
})();
/* Eine empfangene Karte, Adresse mit #g=…e: Sie liegt auf dem Tisch, wird umgedreht, die Tinte schreibt sich, dann wird entschlüsselt. Der Fall räumt solange den Tisch. */
(() => {
  'use strict';
  const G = window.TFGeheim, kopf = G && G.$('.gs-kopf'); if (!kopf || !G.entpacke) return;
  const { $, D, l, L, K, an, setze, warte, neu, melde, ruhig, ton, hin, zaehl, schriften } = G, P = D.post, W = D.werk, html = document.documentElement, vorn = $('.gs-vorn', kopf), h1 = $('h1', vorn), lead = $('.lead', vorn), alt = [h1.textContent, lead.textContent], fall = $('.gs-fall', kopf);
  /* welcher Teil des Gemäldes im Hochformat zu sehen ist */
  const FX = [.18, .93, .2, .42, .4, .62, .62, .16, .62];
  let gast = null, los = null, nr = 0;
  const kn = (t, k, f) => { const b = neu('button', k, t); an(b, 'click', f); return b; }, p = (t, k) => neu('p', k, t);

  function schliesse() { nr++; if (los) { los.weg(); los = null; } if (gast) { gast.remove(); gast = null; } html.classList.remove('gs-gastda', 'gs-gloest'); h1.textContent = alt[0]; lead.textContent = alt[1]; if (/^#g=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); dispatchEvent(new Event('resize')); }

  G.empfang = async (k, probe) => {
    schliesse(); const ich = ++nr, d = G.daten(k); html.classList.add('gs-gastda'); h1.textContent = k.von ? setze(P.h_von, { von: k.von }) : P.h; lead.textContent = P.p; if (!probe) zaehl('Empfangen', k.a + ' ' + k.h);
    gast = neu('div', 'gs-gast'); const links = neu('div', 'gs-gkarte'), kasten = neu('div', 'gs-kasten'), dreher = neu('div', 'gs-dreher'), vorne = neu('canvas', 'gs-vorne'), hinten = neu('canvas', 'gs-hinten'), decke = kn('', 'gs-umknopf', () => { if (gedreht) um(); else weiter(); }), rechts = neu('div', 'gs-gtext'), zeile = p('', 'gs-zeile'), haupt = kn(P.um, 'btn big', () => weiter());
    decke.tabIndex = -1; decke.setAttribute('aria-hidden', 'true'); vorne.setAttribute('role', 'img'); vorne.setAttribute('aria-label', W.vorn + ', ' + D.fronten[k.i]); hinten.setAttribute('role', 'img'); hinten.setAttribute('aria-hidden', 'true'); hinten.setAttribute('aria-label', W.hinten); zeile.append(haupt); if (probe) zeile.append(kn(P.zurueck, 'gs-text', zurueck)); dreher.append(vorne, hinten); kasten.append(dreher, decke); links.append(kasten); rechts.append(zeile); gast.append(links, rechts); vorn.after(gast); scrollTo({ top: 0, behavior: 'instant' });
    let gedreht = false, hoch = null, basis = null, feld = null, fertig = false, raf = 0; dreher.classList.add('gs-vorneauf');
    const farbe = K.FARBEN[k.b];
    function zurueck() { schliesse(); hin($('#karte')); }
    /* Beide Seiten zeichnen, am Handy im Hochformat */
    async function seiten() {
      const h = matchMedia('(max-width:699.9px)').matches; if (h === hoch) return; hoch = h; const B = h ? 790 : 1240, H = h ? 1180 : 790; kasten.classList.toggle('gs-hoch', h); for (const c of [vorne, hinten]) { c.width = B; c.height = H; } const bild = await G.vorderseite(k.i).catch(() => null); await schriften; if (ich !== nr) return;
      K.front(vorne.getContext('2d'), B, H, bild, D.fronten[k.i], h ? { fx: FX[k.i] } : {}); basis = K.lw(B, H); feld = K.rueck(basis.getContext('2d'), B, H, { ...d, text: '' }).feld; tinte(fertig ? undefined : 0); links.classList.add('gs-da');
    }
    function tinte(bis) { if (!basis) return; const c = hinten.getContext('2d'); c.clearRect(0, 0, hinten.width, hinten.height); c.drawImage(basis, 0, 0); if (bis === 0) return; const o = { farbe }; if (bis !== undefined) { if (k.a === 'p') { o.weg = bis; o.fein = false; } else o.bis = bis; } return K.geheim(c, d, feld.fx, feld.fy, feld.fb, feld.fh, o); }
    function schreibe() { const c = K.lw(4, 4).getContext('2d'), r = k.a === 'p' ? null : K.geheim(c, d, feld.fx, feld.fy, feld.fb, feld.fh, { farbe, bis: 0 }), n = r ? r.n : 21000, dauer = ruhig() ? 0 : r ? Math.min(2600, 500 + n * 42) : 2400, t0 = performance.now(), z = t => { if (ich !== nr) return; const s = dauer ? Math.min(1, (t - t0) / dauer) : 1; if (s < 1) { tinte(Math.max(1, (k.a === 'p' ? s * s : s) * n)); raf = requestAnimationFrame(z); } else { fertig = true; tinte(); } }; raf = requestAnimationFrame(z); }
    const um = z => { dreher.classList.toggle('gs-vorneauf', z); const v = dreher.classList.contains('gs-vorneauf'); vorne.setAttribute('aria-hidden', !v); hinten.setAttribute('aria-hidden', v); ton.papier(); };
    async function weiter() { if (gedreht) { loesen(); return; } if (!basis) return; gedreht = true; um(false); haupt.textContent = P.los; if (!ruhig()) await warte(480); if (ich !== nr) return; schreibe(); await warte(ruhig() ? 0 : 900); if (ich !== nr) return; const m = neu('span', 'gs-ein'); m.append(P.marke + ' ', neu('b', '', W.lagen[k.y])); lead.replaceChildren(m); }

    /* ---------- Entschlüsseln ---------- */
    function loesen() {
      cancelAnimationFrame(raf); mm.disconnect(); ton.papier(); const f = neu('div', 'gs-fall gs-gfall'), szene = neu('div', 'gs-szene'), name = p('', 'gs-zeit'), tu = p((L.tu || {})[k.a === 'e' && k.h ? 'e2' : k.a === 'l' && l === 'es' ? 'zahl' : k.a] || '', 'gs-tu'), tisch = neu('div', 'gs-tisch'), fe = neu('div', 'gs-feld gs-bogen'), ka = neu('div', 'gs-karte'), cv = neu('canvas', 'gs-blatt'), wz = neu('div', 'gs-werkzeug'), brett = neu('div', 'gs-brett'), meld = p('', 'gs-meld'), danach = neu('div', 'gs-danach'), hilfen = p('', 'gs-hilfen'), h = kn(L.hilfe, 'gs-text', () => { los.tipp(); if (++fehl >= 2) auf.hidden = false; }), auf = kn(L.loesen, 'gs-text', () => { auf.hidden = true; los.loese(); }); let fehl = 0; auf.hidden = true; danach.hidden = true; meld.setAttribute('role', 'status'); name.textContent = setze(P.name, { n: D.art[k.a][0] }); szene.append(name, tu); ka.append(cv); fe.append(ka); wz.append(brett, meld, danach); tisch.append(fe, wz); hilfen.append(h, auf); if (probe) hilfen.append(kn(P.zurueck, 'gs-text', zurueck)); f.append(szene, tisch, hilfen); f.dataset.art = k.a; let druck = null;
      if (k.a === 'p') { druck = neu('canvas', 'gs-druckbild'); ka.append(druck); wz.prepend(cv); } gast.replaceChildren(f); html.classList.add('gs-gloest'); cv.setAttribute('role', 'img'); const klein = innerWidth < 700;
      los = G.Loeser({ d: { ...d, saat: 4 + k.i }, blatt: cv, finger: druck, brett, meld, hilfe: k.a === 'e' && k.h ? 2 : k.h, leuchte: k.h === 0, blattwahl: { gross: klein ? (k.a === 'p' ? 19 : 22) : k.a === 'p' ? 19 : 30, teiler: k.a === 'p' ? 16 : 13 }, fertig: gelesen, schritt: () => {} });
      if (k.h === 0 && 'czv'.includes(k.a)) melde(meld, L.bei + ' ' + (k.a === 'c' ? setze(D.kopf.stand, { a: K && G.S.versetzt('A', k.k), b: 'A' }) : k.a === 'z' ? k.n + ' ' + L.latten : G.S.nur(G.S.grund(k.w, l)) || '–')); if (los.winke && k.h) setTimeout(() => los && los.winke && los.winke(), 1200);
      if (k.h === 2) {   // nichts liegt bei: erst erkennen, womit geschrieben wurde
        name.hidden = tu.hidden = brett.hidden = hilfen.hidden = true; const q = neu('div', 'gs-womit'), reihe = neu('div', 'gs-namen'); q.append(p(L.womit, 'gs-tu'), reihe); [...G.S.ORD].filter(x => x !== 'e' || k.a === 'e').forEach(x => reihe.append(kn(D.art[x][0], 'gs-knopf', e => { if (x !== k.a) { ton.nein(); e.currentTarget.classList.add('gs-durch'); melde(meld, L.womit_nein); return; } ton.ja(); melde(meld, ''); q.remove(); name.hidden = tu.hidden = brett.hidden = hilfen.hidden = false; dispatchEvent(new Event('resize')); }))); wz.prepend(q); if (k.a === 'p') wz.prepend(cv);
      }
      if (innerWidth < 900 || h1.getBoundingClientRect().top < 0) hin(h1);
      async function gelesen() {
        if (!probe) zaehl(los.aufgeloest ? 'Aufgelöst' : 'Gelesen', k.a); h.hidden = auf.hidden = true; melde(meld, ''); await warte(ruhig() ? 100 : 1100); if (ich !== nr) return; brett.hidden = true; tu.hidden = true; f.classList.add('gs-geloest'); const kl = p(k.t, 'gs-klar gs-ein'); danach.append(kl); if (k.von) danach.append(p(k.von, 'gs-klar gs-von')); const z = p('', 'gs-zeile'); if (!probe) z.append(kn(P.antwort, 'btn', () => { const x = k; schliesse(); G.antworte(x); })); z.append(kn(P.eigen, probe ? 'btn' : 'gs-knopf', () => { schliesse(); hin($('#werkstatt')); })); if (!probe) z.append(kn(P.zu, 'gs-knopf', () => { schliesse(); scrollTo({ top: 0, behavior: ruhig() ? 'instant' : 'smooth' }); })); danach.append(z); danach.hidden = false; const u = danach.getBoundingClientRect(); if (u.bottom > innerHeight || u.top < 70) hin(danach, 'center');
      }
    }
    const mm = new ResizeObserver(() => seiten()); mm.observe(kopf); await seiten(); haupt.focus({ preventScroll: true });
  };

  const schau = () => { const m = /^#g=([\w-]+)$/.exec(location.hash); if (!m) return; const k = G.entpacke(m[1]); if (k) { G.empfang(k); return; } html.classList.remove('gs-gastda'); const x = $('.gs-kaputt', vorn) || neu('p', 'gs-ohne gs-kaputt'); x.textContent = P.kaputt; x.setAttribute('role', 'status'); lead.after(x); history.replaceState(null, '', location.pathname + location.search); };
  an(window, 'hashchange', schau); schau();
})();
