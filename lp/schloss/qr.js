/* QR-Codes für die Druckblätter (Escape-Room-Rätsel): Bytes, Fehlerkorrektur M, Version 1 bis 22, nach ISO/IEC 18004. TFQr.mach(text) gibt die Punkte als Zeilen aus 0 und 1 zurück. */
(function () {
  'use strict';
  /* je Version: Prüfzeichen je Block, Blöcke der ersten Gruppe, deren Datenzeichen, Blöcke der zweiten Gruppe (ein Datenzeichen mehr) */
  var M = [[10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0], [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1], [30, 1, 50, 4], [22, 6, 36, 2], [22, 8, 37, 1], [24, 4, 40, 5], [24, 5, 41, 5], [28, 7, 45, 3], [28, 10, 46, 1], [26, 9, 43, 4], [26, 3, 44, 11], [26, 3, 41, 13], [26, 17, 42, 0], [28, 17, 46, 0]];
  var ORTE = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98]];
  var E = [], L = [], x = 1, i; for (i = 0; i < 255; i++) { E[i] = x; L[x] = i; x <<= 1; if (x > 255) x ^= 285; } for (i = 255; i < 512; i++) E[i] = E[i - 255];
  function teiler(n) { var p = [1], i, j, q; for (i = 0; i < n; i++) { q = p.concat(0); for (j = 0; j < p.length; j++) if (p[j]) q[j + 1] ^= E[L[p[j]] + i]; p = q; } return p; }
  function pruef(d, n) { var g = teiler(n), r = d.concat(new Array(n).fill(0)), i, j, k; for (i = 0; i < d.length; i++) { k = r[i]; if (k) for (j = 0; j < g.length; j++) r[i + j] ^= E[L[k] + L[g[j]]]; } return r.slice(d.length); }

  function mach(text) {
    var b = Array.from(new TextEncoder().encode(text)), v = 0, m, platz, bits = [], leg = function (w, n) { for (var i = n - 1; i >= 0; i--) bits.push(w >> i & 1); }, i, j;
    for (; v < M.length; v++) { m = M[v]; platz = m[1] * m[2] + m[3] * (m[2] + 1); if (b.length * 8 + 4 + (v < 9 ? 8 : 16) <= platz * 8) break; } if (v === M.length) return null;
    leg(4, 4); leg(b.length, v < 9 ? 8 : 16); b.forEach(function (z) { leg(z, 8); }); leg(0, Math.min(4, platz * 8 - bits.length)); while (bits.length % 8) bits.push(0); for (i = 0; bits.length < platz * 8; i++) leg(i % 2 ? 17 : 236, 8);
    var d = [], p = 0, bl = [], pr = [], aus = [], N = 17 + 4 * (v + 1); for (i = 0; i < platz; i++) d.push(parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
    for (i = 0; i < m[1] + m[3]; i++) { var n = m[2] + (i >= m[1] ? 1 : 0); bl.push(d.slice(p, p + n)); pr.push(pruef(d.slice(p, p + n), m[0])); p += n; }
    for (j = 0; j <= m[2]; j++) bl.forEach(function (z) { if (j < z.length) aus.push(z[j]); }); for (j = 0; j < m[0]; j++) pr.forEach(function (z) { aus.push(z[j]); });
    /* feste Muster; Q merkt sich, was nicht maskiert wird */
    var Q = [], F = [], setz = function (y, x, w) { if (y >= 0 && x >= 0 && y < N && x < N) { Q[y][x] = w ? 1 : 0; F[y][x] = 1; } }; for (i = 0; i < N; i++) { Q.push(new Array(N).fill(0)); F.push(new Array(N).fill(0)); }
    [[0, 0], [0, N - 7], [N - 7, 0]].forEach(function (o) { for (var y = -1; y < 8; y++) for (var x = -1; x < 8; x++) { var r = Math.max(Math.abs(y - 3), Math.abs(x - 3)); setz(o[0] + y, o[1] + x, r === 3 || r < 2); } });
    for (i = 8; i < N - 8; i++) { setz(6, i, i % 2 === 0); setz(i, 6, i % 2 === 0); }
    ORTE[v].forEach(function (y) { ORTE[v].forEach(function (x) { if (F[y][x] && !(y === 6 || x === 6) || y === 6 && x === 6 || y === 6 && x === N - 7 || y === N - 7 && x === 6) return; for (var a = -2; a < 3; a++) for (var b = -2; b < 3; b++) setz(y + a, x + b, Math.max(Math.abs(a), Math.abs(b)) !== 1); }); });
    setz(N - 8, 8, 1); for (i = 0; i < 9; i++) { if (i !== 6) { F[8][i] = 1; F[i][8] = 1; } if (i < 8) { F[8][N - 1 - i] = 1; F[N - 1 - i][8] = 1; } }
    if (v > 5) { var w = v + 1, r = w; for (i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 7973; w = w << 12 | r; for (i = 0; i < 18; i++) { setz(Math.floor(i / 3), N - 11 + i % 3, w >> i & 1); setz(N - 11 + i % 3, Math.floor(i / 3), w >> i & 1); } }
    /* Daten im Zickzack */
    var k = 0, hoch = true, s, t; for (s = N - 1; s > 0; s -= 2) { if (s === 6) s--; for (t = 0; t < N; t++) { var yy = hoch ? N - 1 - t : t; for (j = 0; j < 2; j++) if (!F[yy][s - j]) { Q[yy][s - j] = k < aus.length * 8 ? aus[k >> 3] >> 7 - k % 8 & 1 : 0; k++; } } hoch = !hoch; }
    var MASKE = [function (y, x) { return (y + x) % 2; }, function (y) { return y % 2; }, function (y, x) { return x % 3; }, function (y, x) { return (y + x) % 3; }, function (y, x) { return (Math.floor(y / 2) + Math.floor(x / 3)) % 2; }, function (y, x) { return y * x % 2 + y * x % 3; }, function (y, x) { return (y * x % 2 + y * x % 3) % 2; }, function (y, x) { return ((y + x) % 2 + y * x % 3) % 2; }];
    var beste = null, wert = 1e9; MASKE.forEach(function (f, nr) {
      var A = Q.map(function (z, y) { return z.map(function (w, x) { return F[y][x] ? w : w ^ (f(y, x) === 0 ? 1 : 0); }); }), g = nr, r = g, i; for (i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 1335; g = (g << 10 | r) ^ 21522;   // Stufe M hat die Kennung 00
      for (i = 0; i < 15; i++) { var w = g >> i & 1; if (i < 6) A[i][8] = w; else if (i < 8) A[i + 1][8] = w; else A[N - 15 + i][8] = w; if (i < 8) A[8][N - 1 - i] = w; else if (i < 9) A[8][7] = w; else A[8][14 - i] = w; } A[N - 8][8] = 1;
      var e = strafe(A, N); if (e < wert) { wert = e; beste = A; } });
    return beste;
  }
  function strafe(A, N) {
    var s = 0, dunkel = 0, y, x, q; for (q = 0; q < 2; q++) for (y = 0; y < N; y++) { var lauf = 0, vor = -1, z = ''; for (x = 0; x < N; x++) { var w = q ? A[x][y] : A[y][x]; z += w; if (w === vor) { lauf++; if (lauf === 5) s += 3; else if (lauf > 5) s++; } else { lauf = 1; vor = w; } if (!q) dunkel += w; } for (x = 0; x < N - 10; x++) { var t = z.substr(x, 11); if (t === '10111010000' || t === '00001011101') s += 40; } }
    for (y = 1; y < N; y++) for (x = 1; x < N; x++) { q = A[y][x] + A[y - 1][x] + A[y][x - 1] + A[y - 1][x - 1]; if (q === 0 || q === 4) s += 3; } return s + Math.floor(Math.abs(dunkel * 20 / (N * N) - 10)) * 10;
  }
  var TF = { mach: mach }; if (typeof module !== 'undefined') module.exports = TF; else window.TFQr = TF;
})();
