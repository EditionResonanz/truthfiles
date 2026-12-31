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
/* Die Maschine: bricht einfache Geheimschriften ohne Schlüssel auf. Läuft als Worker (knacken.js) und im Test.
   Wie gut etwas nach Sprache klingt, sagen Vierergruppen von Buchstaben aus gemeinfreien Büchern (modell/<sprache>_m4.gz mit Leerzeichen, _o4.gz ohne). */
(function (wo) {
'use strict';
const S = wo.TFSchrift || (typeof require !== 'undefined' ? require('./schrift.js') : null), AZ = S.AZ;
const tabellen = {};
function modell(name, bytes) { tabellen[name] = bytes; }
/* Durchschnitt je Vierergruppe, 0 bis 255: Klartext liegt deutlich über Zufall */
const zu = (t, mit) => { const a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t[i] === ' ' ? 26 : t.charCodeAt(i) - 65; return a; };
function wert(a, n, tab, basis) { let s = 0; const b2 = basis * basis, b3 = b2 * basis; for (let i = 0; i + 3 < n; i++) s += tab[a[i] * b3 + a[i + 1] * b2 + a[i + 2] * basis + a[i + 3]]; return n > 3 ? s / (n - 3) : 0; }
function klang(t, l) { const mit = / /.test(t), x = (mit ? ' ' + t + ' ' : t).replace(/[^A-Z ]/g, ''), a = zu(x), tab = tabellen[l + (mit ? '_m4' : '_o4')]; return tab ? wert(a, a.length, tab, mit ? 27 : 26) : 0; }
function beste(t, sprachen) { let b = { w: -1 }; for (const l of sprachen) { const w = klang(t, l); if (w > b.w) b = { w, l }; } return b; }

/* Alle 25 Verschiebungen, dazu das umgedrehte Alphabet und der Text rückwärts */
function alleCaesar(t, sprachen) { const aus = []; for (let k = 0; k < 26; k++) { const x = S.caesar(t, -k), b = beste(x, sprachen); aus.push({ art: k ? 'c' : 'klar', k, t: x, w: b.w, l: b.l }); } const u = [...t].map(z => AZ.includes(z) ? AZ[25 - AZ.indexOf(z)] : z).join(''), b = beste(u, sprachen); aus.push({ art: 'atbasch', t: u, w: b.w, l: b.l }); const r = [...t].reverse().join(''), c = beste(r, sprachen); aus.push({ art: 'rueck', t: r, w: c.w, l: c.l }); return aus; }
function alleZaeune(t, sprachen) { const o = t.replace(/ /g, ''), aus = []; for (let n = 2; n <= Math.max(2, Math.min(12, Math.floor(o.length / 2))); n++) { const x = S.entzaun(o, n), b = beste(x, sprachen); aus.push({ art: 'z', n, t: x, w: b.w, l: b.l }); } return aus; }

/* Vigenère: Länge des Schlüssels über die Häufung gleicher Buchstaben, dann Buchstabe für Buchstabe verbessern */
function vigenere(t, sprachen, hoechst) {
  const o = S.nur(t), a = zu(o), n = a.length; if (n < 24) return []; const aus = [];
  const treffer = L => { let s = 0, z = 0; for (let j = 0; j < L; j++) { const f = new Int32Array(26); let m = 0; for (let i = j; i < n; i += L) { f[a[i]]++; m++; } if (m > 1) { let q = 0; for (let k = 0; k < 26; k++) q += f[k] * (f[k] - 1); s += q / (m * (m - 1)); z++; } } return z ? s / z : 0; };
  const laengen = []; for (let L = 2; L <= Math.min(hoechst || 14, Math.floor(n / 4)); L++) laengen.push([L, treffer(L)]); laengen.sort((x, y) => y[1] - x[1]);
  for (const l of sprachen) { const tab = tabellen[l + '_o4']; if (!tab) continue; for (const [L] of laengen.slice(0, 6)) {
    const b = new Uint8Array(n); let bestW = -1, bestK = null;
    for (let versuch = 0; versuch < 3; versuch++) { const k = Array.from({ length: L }, (_, j) => (versuch * 7 + j * versuch * 11) % 26); const setz = () => { for (let i = 0; i < n; i++) b[i] = (a[i] - k[i % L] + 26) % 26; return wert(b, n, tab, 26); }; let w = setz(), besser = true; while (besser) { besser = false; for (let j = 0; j < L; j++) { const alt = k[j]; let bz = alt; for (let z = 0; z < 26; z++) { k[j] = z; const q = setz(); if (q > w + 1e-9) { w = q; bz = z; besser = true; } } k[j] = bz; } } if (w > bestW) { bestW = w; bestK = k.slice(); } }
    let wort = bestK.map(z => AZ[z]).join(''); for (let p = 1; p < L; p++) if (L % p === 0 && wort === wort.slice(0, p).repeat(L / p)) { wort = wort.slice(0, p); break; }
    const klar = S.vigenere(t, wort, true); aus.push({ art: 'v', wort, t: klar, w: klang(klar, l), l, straf: wort.length }); } }
  return aus;
}

/* Vertauschtes Alphabet: Paare tauschen, solange es besser klingt, viele Anfänge. zeige(text) meldet jeden besseren Stand */
function tausch(t, l, o) {
  o = o || {}; const mit = / /.test(t), tab = tabellen[l + (mit ? '_m4' : '_o4')]; if (!tab) return null; const x = (mit ? ' ' + t + ' ' : t).replace(/[^A-Z ]/g, ''), a = zu(x), n = a.length, basis = mit ? 27 : 26, b2 = basis * basis, b3 = b2 * basis;
  const stellen = Array.from({ length: 26 }, () => []); for (let i = 0; i < n; i++) if (a[i] < 26) for (let j = Math.max(0, i - 3); j <= Math.min(i, n - 4); j++) { const s = stellen[a[i]]; if (!s.length || s[s.length - 1] < j) s.push(j); }   // jede Stelle nur einmal, sonst dreht sich die Suche im Kreis
  const da = []; for (let i = 0; i < 26; i++) if (stellen[i].length) da.push(i); const haeufig = new Int32Array(26); a.forEach(z => { if (z < 26) haeufig[z]++; });
  const HAEUF = { de: 'ENIRSTAHDULCGMOBWFKZPVJYXQ', en: 'ETAOINSHRDLUCMWFGYPBVKJXQZ', fr: 'ESAITNRULODCMPVQFBGHJXYZKW', it: 'EAIONLRTSCDUPMVGHFBQZJKWXY', es: 'EAOSRNIDLCTUMPBGVYQHFZJXKW' }[l];
  let saat = 12345 + n; const zufall = m => { saat = (saat * 1103515245 + 12345) & 0x7fffffff; return (saat >> 8) % m; }, ende = Date.now() + (o.ms || 4000), k = new Uint8Array(27), marke = new Int32Array(n); let lauf = 0;
  const punkt = () => { let s = 0; for (let i = 0; i + 3 < n; i++) s += tab[k[a[i]] * b3 + k[a[i + 1]] * b2 + k[a[i + 2]] * basis + k[a[i + 3]]]; return s; };
  const teil = (p, q) => { let s = 0; lauf++; const A = stellen[p], B = stellen[q]; for (let u = 0; u < A.length; u++) { const i = A[u]; marke[i] = lauf; s += tab[k[a[i]] * b3 + k[a[i + 1]] * b2 + k[a[i + 2]] * basis + k[a[i + 3]]]; } for (let u = 0; u < B.length; u++) { const i = B[u]; if (marke[i] !== lauf) s += tab[k[a[i]] * b3 + k[a[i + 1]] * b2 + k[a[i + 2]] * basis + k[a[i + 3]]]; } return s; };
  let best = -1, bestK = null, mal = 0, runde = 0; const reihe = [...Array(26).keys()].sort((p, q) => haeufig[q] - haeufig[p]); k[26] = 26;
  const lies = s => { let aus = ''; for (let i = mit ? 1 : 0; i < (mit ? n - 1 : n); i++) aus += a[i] === 26 ? ' ' : AZ[s[a[i]]]; return aus; };
  while (runde < (o.runden || 400) && Date.now() < ende) {
    if (runde % 4 === 3 && bestK) { k.set(bestK); for (let i = 0; i < 6; i++) { const p = zufall(26), q = zufall(26), h = k[p]; k[p] = k[q]; k[q] = h; } } else { reihe.forEach((z, i) => { k[z] = AZ.indexOf(HAEUF[i]); }); if (runde) for (let i = 0; i < 4 + runde % 20; i++) { const p = zufall(26), q = zufall(26), h = k[p]; k[p] = k[q]; k[q] = h; } }
    let w = punkt(), besser = true; while (besser) { besser = false; for (let u = 0; u < da.length; u++) { const p = da[u]; for (let q = 0; q < 26; q++) { if (q === p || (stellen[q].length && q < p)) continue; const v = teil(p, q), h = k[p]; k[p] = k[q]; k[q] = h; const d = teil(p, q) - v; if (d > 0) { w += d; besser = true; } else { k[q] = k[p]; k[p] = h; } } } }
    if (w > best) { best = w; bestK = k.slice(); mal = 1; if (o.zeige) o.zeige(lies(bestK), best / Math.max(1, n - 3)); } else if (w === best) { mal++; if (mal >= 6 && runde > 30) break; } runde++;
  }
  const karte = {}; da.forEach(i => { karte[AZ[i]] = AZ[bestK[i]]; }); return { art: 'tausch', t: lies(bestK), w: best / Math.max(1, n - 3), l, karte, runde, mal };
}

/* Zeichen erkennen: Morse, Klopfzeichen, Zahlen (A = 1), Murciélago */
const REST = Object.fromEntries(Object.entries(S.MORSE).map(([a, b]) => [b, a]));
function ausMorse(t) { const x = t.replace(/[·•∙]/g, '.').replace(/[–—−_]/g, '-').replace(/[^.\-/|\s]/g, ''); if (!/^[.\-/|\s]+$/.test(t.replace(/[·•∙–—−_]/g, '.')) || !/[.\-]/.test(x)) return null; return x.trim().split(/\s*[/|]\s*|\s{3,}|\n+/).map(w => w.trim().split(/\s+/).map(z => REST[z] || '?').join('')).join(' '); }
function ausKlopf(t) { const p = t.trim().split(/\s*[/|]\s*|\n+/).map(w => (w.match(/[1-5]\s*[,.\-]?\s*[1-5]/g) || []).map(x => { const [r, s] = x.match(/[1-5]/g).map(Number); return S.TAFEL[(r - 1) * 5 + s - 1]; }).join('')); return /^[1-5\s,./|\-]+$/.test(t) && p.join('').length ? p.join(' ') : null; }
function ausZahlen(t, v) { if (!/^[\d\s,.;:/|\-]+$/.test(t)) return null; const w = t.trim().split(/\s*[/|]\s*|\n+/).map(x => (x.match(/\d+/g) || []).map(Number)); const f = w.flat(), o = Math.max(...f), u = Math.min(...f); if (!f.length || o > 26 && (o - u > 25 || o > 51)) return null; return w.map(x => x.map(n => AZ[(n + 25 + (v || 0)) % 26]).join('')).join(' '); }
/* Italienisch zählt nur 21 Buchstaben, und Bernardo Provenzano fing seine Zettel mit A = 4 an (Schneier on Security, 19.4.2006) */
const IT21 = 'ABCDEFGHILMNOPQRSTUVZ';
function ausZettel(t, a) { if (!/^[\d\s,.;:/|\-]+$/.test(t)) return null; const w = t.trim().split(/\s*[/|]\s*|\n+/).map(x => (x.match(/\d+/g) || []).map(Number)); if (!w.flat().length || w.flat().some(n => n < a || n > a + 20)) return null; return w.map(x => x.map(n => IT21[n - a]).join('')).join(' '); }
/* Meist ist M die 0, Pfadfinder fangen aber auch bei jeder anderen Ziffer an: alle zehn Stellungen, die beste gewinnt. Es gibt auch andere Merkwörter, sie zählen ab 0 oder 1 */
const ZIFFERN = ['MURCIELAGO', 'AGUJERITO', 'EUCALIPTO', 'ABUELITO'];
function ausMurci(t, v, wort) { const q = wort || ZIFFERN[0]; let ok = /\d/.test(t) && /[A-Za-z]/.test(t); const a = [...t.toUpperCase()].map(z => { if (!/\d/.test(z)) return z; const b = q[(+z - (v || 0) + 10) % 10]; if (!b) ok = false; return b; }).join(''); return ok ? a.replace(/[^A-Z]+/g, ' ').trim() : null; }
/* Paartausch: bei Pfadfindern in Spanien und Lateinamerika wechseln die zwei Buchstaben jeder Silbe den Platz, dazu das Alphabet der Carbonari */
const PAARE = { DAMETUPICO: ['es', 'DA ME TU PI CO'], SUFAMELICO: ['es', 'SU FA ME LI CO'], PARELINOFU: ['es', 'PA RE LI NO FU'], PALERINOFU: ['es', 'PA LE RI NO FU'], 'CENIT POLAR': ['es', 'CP EO NL IA TR'], 'BADEN POWEL': ['es', 'BP AO DW NL'], 'KARLINA BETFUSE': ['es', 'KB AE RT LF IU NS'], CARBONARI: ['it', 'AO BP CG DT EI FV LR MN SZ'] };
const paartausch = (t, name) => { const r = {}; PAARE[name][1].split(' ').forEach(([a, b]) => { r[a] = b; r[b] = a; }); return [...t].map(z => r[z] || z).join(''); };

/* Ab wann etwas als gelesen gilt, je nach Länge: gemessen an Klartext und an Zufall (test/tausch_messen.cjs). Ein vertauschtes Alphabet kann auch aus Unsinn etwas machen, das nach Sprache klingt, je kürzer, desto leichter. Darum gilt dort eine höhere Latte */
const schwelle = (n, mit) => n < 12 ? 150 : n < 20 ? 138 : mit ? 128 : 124;
const sicher = (n, mit) => mit ? (n < 50 ? 999 : n < 80 ? 160 : n < 120 ? 150 : 143) : (n < 80 ? 999 : n < 110 ? 159 : n < 160 ? 153 : 144), vielleicht = (n, mit) => mit ? (n < 34 ? 185 : n < 50 ? 167 : n < 80 ? 151 : 141) : (n < 34 ? 999 : n < 50 ? 171 : n < 80 ? 163 : n < 110 ? 153 : 142);
/* Schlüsselwort: Je weniger Text auf jeden Buchstaben des Worts kommt, desto leichter findet sich Zufall (test/vigenere_messen.cjs) */
const wortlatte = q => q < 5 ? [168, 160] : q < 6 ? [156, 148] : q < 8 ? [149, 142] : q < 12 ? [141, 131] : [134, 124];
/* 2 = gelesen, 1 = könnte es sein, 0 = Unsinn */
function urteil(x) { const n = x.t.replace(/[^A-Z]/g, '').length, mit = / /.test(x.t), [a, b] = x.art === 'tausch' ? [sicher(n, mit), vielleicht(n, mit)] : x.art === 'v' ? wortlatte(n / x.straf) : [schwelle(n, mit), 112]; return x.w >= a ? 2 : x.w >= b ? 1 : 0; }
const ordne = f => f.sort((x, y) => urteil(y) - urteil(x) || y.w - x.w);
function knacke(roh, sprachen, o) {
  o = o || {}; const melde = o.melde || (() => {}), l0 = sprachen[0], funde = [];
  for (const [art, f] of [['m', ausMorse], ['k', ausKlopf]]) { const t = f(roh); if (t) { const b = beste(t, sprachen); funde.push({ art, t, w: b.w, l: b.l }); } }
  /* Meist ist A die 1. Es gibt aber auch Reihen, die woanders anfangen: alle 26, die beste gewinnt */
  { let g = null; for (let v = 0; v < 26; v++) { const t = ausZahlen(roh, v); if (!t) break; const b = beste(t, sprachen); if (!g || b.w > g.w) g = { art: 'zahl', t, w: b.w, l: b.l, k: v, ...(/\b(2[7-9]|[345]\d)\b/.test(roh) ? { a: (26 - v) % 26 + 1 } : {}) }; } if (g) funde.push(g); }
  if (sprachen.includes('it')) { let g = null; for (let a = 1; a < 13; a++) { const t = ausZettel(roh, a), w = t ? klang(t, 'it') : 0; if (t && (!g || w > g.w)) g = { art: 'zahl21', t, w, l: 'it', a }; } if (g) funde.push(g); }
  if (sprachen.includes('es')) { let g = null; for (const wort of ZIFFERN) for (let v = 0; v < (wort === ZIFFERN[0] ? 10 : 2); v++) { const t = ausMurci(roh, v, wort), w = t ? klang(t, 'es') : 0; if (t && (!g || w > g.w)) g = { art: 'murci', wort, t, w, l: 'es', k: v }; } if (g) funde.push(g); }
  const t = S.grund(roh, l0).replace(/[0-9]+/g, ' ').replace(/ +/g, ' ').trim(), n = S.nur(t).length; if (n < 2) return ordne(funde); melde('c');
  const gleich5 = / /.test(t) && t.split(' ').slice(0, -1).every(w => w.length === 5) && t.split(' ').length > 3, formen = gleich5 ? [t.replace(/ /g, '')] : [t];
  for (const x of formen) { funde.push(...alleCaesar(x, sprachen)); for (const wort in PAARE) { const l = PAARE[wort][0]; if (sprachen.includes(l)) { const q = paartausch(x, wort); funde.push({ art: 'paar', wort, t: q, w: klang(q, l), l }); } } } melde('z'); funde.push(...alleZaeune(t, sprachen));
  const fertig = () => { const b = ordne(funde)[0]; return b && urteil(b) === 2; }; if (fertig() || n < 24 && !o.alles) return funde;
  melde('v'); funde.push(...vigenere(formen[0], sprachen).filter(f => n / f.straf >= 4)); if (fertig()) return funde;
  melde('tausch'); for (const l of sprachen) { const x = tausch(formen[0], l, { ms: (o.ms || 6000) / sprachen.length, zeige: o.zeige }); if (!x) continue; const mit = / /.test(x.t), q = beste(x.t, sprachen); funde.push(x); if (q.l === l && x.w >= Math.max(sicher(n, mit) + 13, 164) && n >= (mit ? 50 : 80)) break; if (q.l !== l && q.w > x.w) { x.l = q.l; x.w = q.w; } }
  return ordne(funde);
}
wo.TFKnacken = { modell, klang, beste, alleCaesar, alleZaeune, vigenere, tausch, ausMorse, ausKlopf, ausZahlen, ausZettel, ausMurci, paartausch, PAARE, schwelle, urteil, knacke, tabellen };
})(typeof self !== 'undefined' ? self : globalThis);
/* Die Maschine im Hintergrund: holt die Sprachtafeln und bricht auf, ohne dass die Seite stockt */
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  const K = self.TFKnacken, ORT = self.location.href.replace(/[^/]*$/, ''), da = {};
  const holen = n => da[n] || (da[n] = fetch(ORT + 'modell/' + n + '.gz?v=1').then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(async b => { let a = new Uint8Array(b); if (a[0] === 31 && a[1] === 139) a = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); K.modell(n, a); }).catch(e => { da[n] = null; throw e; }));
  self.onmessage = async e => {
    const { nr, text, sprachen, ms } = e.data;
    try {
      await Promise.all(sprachen.flatMap(l => [holen(l + '_m4'), holen(l + '_o4')])); let zuletzt = 0; postMessage({ nr, bereit: 1 });
      const f = K.knacke(text, sprachen, { ms: ms || 6000, melde: s => postMessage({ nr, stufe: s }), zeige: t => { const z = Date.now(); if (z - zuletzt > 60) { zuletzt = z; postMessage({ nr, stand: t.slice(0, 60) }); } } });
      postMessage({ nr, funde: f.map(x => ({ ...x, gut: K.urteil(x) === 2, halb: K.urteil(x) })).filter(x => x.halb).slice(0, 6) });
    } catch (x) { postMessage({ nr, fehler: String(x && x.message || x) }); }
  };
}
