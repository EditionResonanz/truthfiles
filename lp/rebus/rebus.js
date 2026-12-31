/* Die Karten der Bilderrätsel-Seite (lp/rebus/): TFKarte.svg(k, o) zeichnet eine Karte als SVG.
   k = { m: Muster, a: Wort, b: zweites Wort, t: Teile einer Kette }. Dieselben Muster benutzt „Schreib deine eigene Karte“.
   Teile, die sich beim Lösen bewegen, tragen Klassen k-…, die Bewegung steht in rebus.css. Maße der Karte: 640 x 400. */
(function () {
  'use strict';
  var W = /*BREITEN*/{"A":0.865,"B":0.816,"C":0.807,"D":0.858,"E":0.782,"F":0.73,"G":0.856,"H":0.92,"I":0.473,"J":0.646,"K":0.855,"L":0.725,"M":1.151,"N":0.917,"O":0.853,"P":0.793,"Q":0.872,"R":0.855,"S":0.762,"T":0.835,"U":0.869,"V":0.865,"W":1.314,"X":0.905,"Y":0.844,"Z":0.767,"a":0.683,"b":0.722,"c":0.584,"d":0.729,"e":0.604,"f":0.47,"g":0.667,"h":0.756,"i":0.433,"j":0.389,"k":0.723,"l":0.417,"m":1.102,"n":0.772,"o":0.646,"p":0.729,"q":0.708,"r":0.533,"s":0.573,"t":0.462,"u":0.752,"v":0.69,"w":1.033,"x":0.623,"y":0.69,"z":0.608,"Ä":0.865,"Ö":0.853,"Ü":0.869,"ä":0.683,"ö":0.646,"ü":0.752,"ß":0.793,"À":0.865,"Â":0.865,"Ç":0.807,"É":0.782,"È":0.782,"Ê":0.782,"Ë":0.782,"Î":0.473,"Ï":0.473,"Ô":0.853,"Ù":0.869,"Û":0.869,"Œ":1.173,"Æ":1.171,"à":0.683,"â":0.683,"ç":0.584,"é":0.604,"è":0.604,"ê":0.604,"ë":0.604,"î":0.433,"ï":0.433,"ô":0.646,"ù":0.752,"û":0.752,"œ":0.966,"æ":0.943,"Á":0.865,"Í":0.473,"Ó":0.853,"Ú":0.869,"Ñ":0.917,"á":0.683,"í":0.433,"ó":0.646,"ú":0.752,"ñ":0.772,"Ì":0.473,"Ò":0.853,"ì":0.433,"ò":0.646,"0":0.676,"1":0.475,"2":0.617,"3":0.627,"4":0.657,"5":0.627,"6":0.663,"7":0.61,"8":0.676,"9":0.663,".":0.304,",":0.304,";":0.304,":":0.304,"!":0.399,"?":0.619,"¿":0.619,"¡":0.399,"&":0.848,"+":0.586,"−":0.586,"–":0.5,"-":0.402,"/":0.425,"’":0.304,"‘":0.304,"“":0.606,"”":0.606,"„":0.606,"«":0.635,"»":0.635,"=":0.586,"%":0.901,"€":0.799,"$":0.674," ":0.206}/*ENDE*/, H = 0.777, TF = { muster: {}, vor: 'k' }, nr = 0;
  function sauber(t) { return String(t).replace(/[&<>"]/g, function (z) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[z]; }); }
  function zahl(x) { return Math.round(x * 10) / 10; }
  function breite(t, g, s) { var b = 0, n = 0; Array.from(t).forEach(function (z) { b += (W[z] || 0.8) * g; n++; }); return b + Math.max(0, n - 1) * (s || 0); }
  function passt(t, b, g, s) { var w = breite(t, 100, 0) / 100, n = Array.from(t).length - 1; return Math.min(g, (b - n * (s || 0)) / w); }
  /* Ein Wort, jeder Buchstabe mit eigener Stelle. o: x (Mitte), y (Grundlinie), g (Größe), s (Sperrung), f (Farbe), k (Klasse), einzeln (je Buchstabe ein Element) */
  function wort(t, o) {
    var g = o.g, s = o.s || 0, x = (o.links != null ? o.links : o.x - breite(t, g, s) / 2), xs = [], aus = '';
    Array.from(t).forEach(function (z, i) {
      xs.push(zahl(x));
      if (o.einzeln) { var m = zahl(x + (W[z] || 0.8) * g / 2), l = o.lage ? o.lage(i, m) : null; aus += '<g class="k-z" style="--i:' + i + '"' + (l ? ' transform="' + l + '"' : '') + '><text x="' + zahl(x) + '" y="' + zahl(o.y) + '">' + sauber(z) + '</text></g>'; }
      x += (W[z] || 0.8) * g + s;
    });
    if (!o.einzeln) aus = '<text x="' + xs.join(' ') + '" y="' + zahl(o.y) + '">' + sauber(t) + '</text>';
    return '<g class="k-w' + (o.k ? ' ' + o.k : '') + '" font-size="' + zahl(g) + '"' + (o.f ? ' fill="' + o.f + '"' : '') + (o.dreh ? ' transform="' + o.dreh + '"' : '') + '>' + aus + '</g>';
  }
  function linie(x1, y1, x2, y2, d, k) { return '<path class="k-l' + (k ? ' ' + k : '') + '" d="M' + zahl(x1) + ' ' + zahl(y1) + 'L' + zahl(x2) + ' ' + zahl(y2) + '" stroke-width="' + (d || 5) + '"/>'; }
  function bild(n, x, y, b, h, k) { return '<image class="k-b' + (k ? ' ' + k : '') + '" href="' + TF.ort + n + '.webp" x="' + zahl(x) + '" y="' + zahl(y) + '" width="' + zahl(b) + '" height="' + zahl(h) + '" preserveAspectRatio="xMidYMid meet"/>'; }
  function schraffur(x1, x2, y, h) { var d = '', i; for (i = x1; i < x2; i += 16) d += 'M' + i + ' ' + (y + 2) + 'l-' + h + ' ' + h; return '<path class="k-s" d="' + d + '"/>'; }
  TF.ort = '';

  var M = TF.muster, AKZENT = /[ÄÖÜÀÂÉÈÊËÎÏÔÙÛÁÍÓÚÑÌÒ]/;
  function mitte(g) { return 200 + g * H / 2; }
  /* a steht unter der Linie, darüber vielleicht b */
  M.unter = function (k) {
    var oben = k.b ? wort(k.b, { x: 320, y: 176, g: passt(k.b, 500, 100), k: 'k-oben' }) : schraffur(86, 572, 176, 13), g = passt(k.a, k.b ? 420 : 470, k.b ? 82 : 124);
    return '<g class="k-boden">' + linie(70, k.b ? 204 : 174, 570, k.b ? 204 : 174, 6) + (k.b ? '' : oben) + '</g>' + (k.b ? oben : '') + wort(k.a, { x: 320, y: k.b ? 232 + g * H : 214 + g * H, g: g, k: 'k-unten' });
  };
  M.ueber = function (k) { var g = passt(k.a, 460, 104), h = passt(k.b || 'X', 460, 104); return wort(k.a, { x: 320, y: 172, g: g, k: 'k-oben' }) + (k.b ? linie(80, 200, 560, 200, 6, 'k-boden') + wort(k.b, { x: 320, y: 230 + h * H, g: h, k: 'k-unten' }) : '<g class="k-boden">' + linie(70, 200, 570, 200, 6) + schraffur(86, 572, 202, 13) + '</g>'); };
  /* auf der schiefen Bahn */
  M.schief = function (k) {
    var g = passt(k.a, 380, 128), s = '', i; for (i = 0; i < 13; i++) s += '<path class="k-l" stroke-width="7" d="M' + (72 + i * 41) + ' 262v28"/>';
    return '<g transform="rotate(17 320 200)">' + wort(k.a, { x: 296, y: 250, g: g, einzeln: 1, k: 'k-rutsch' }) + s + linie(48, 262, 592, 262, 6) + linie(48, 290, 592, 290, 4) + '</g>';
  };
  M.lang = function (k) { var g = passt(k.a, 480, 120, 8); return '<g transform="translate(0 352) scale(1 ' + zahl(304 / (g * H)) + ')">' + wort(k.a, { x: 320, y: 0, g: g, s: 8, einzeln: 1, k: 'k-lang' }) + '</g>'; };
  /* nur die obere Hälfte, an der Mitte abgerissen */
  M.halb = function (k) {
    var g = passt(k.a, 530, 170), f = Math.min(2.4, Math.max(1, 236 / (g * H))), id = TF.vor + 'h' + (++nr), riss = '', i, w;
    for (i = 0; i <= 29; i++) riss += 'L' + (610 - i * 20) + ' ' + (i % 2 ? 204 : 197);
    w = '<g transform="translate(0 200) scale(1 ' + zahl(f) + ')">' + wort(k.a, { x: 320, y: g * H / 2, g: g }) + '</g>';
    return '<clipPath id="' + id + 'o"><path d="M30 30H610' + riss + 'L30 200Z"/></clipPath><clipPath id="' + id + 'u"><path d="M30 370H610' + riss + 'L30 200Z"/></clipPath><g class="k-haelfte-o"><g clip-path="url(#' + id + 'o)">' + w + '</g></g><g class="k-haelfte"><g clip-path="url(#' + id + 'u)">' + w + '</g></g>';
  };
  M.gitter = function (k) {
    var g = passt(k.a || 'X', 420, 176), s = '', i;
    for (i = 0; i < 6; i++) s += '<path class="k-luft" d="M' + (95 + i * 90) + ' 64V336"/><path d="M' + (95 + i * 90) + ' 56V344"/>';
    return '<g class="k-hinten">' + (k.p ? bild(k.p, 200, 76, 240, 248) : wort(k.a, { x: 320, y: mitte(g), g: g })) + '</g><g class="k-gitter">' + s + '<path class="k-duenn" d="M78 88H562M78 312H562"/></g>';
  };
  /* Bilder und Buchstaben nebeneinander, dazwischen ein Pluszeichen: 'pic:arm' oder Text */
  M.kette = function (k) {
    var t = k.t, n = t.length, l = t.map(function (e, i) { return i === n - 1 ? 0 : !k.o ? 46 : /^pic:/.test(e) || /^pic:/.test(t[i + 1]) ? 24 : 76; }), ll = l.reduce(function (a, b) { return a + b; }, 0), frei = 572 - ll, g = 122, bb = n > 2 ? 190 : 232, br, f, x, aus = '';
    function masse(gg, b) { return t.map(function (e) { return /^pic:/.test(e) ? b : breite(e, gg, 2); }); }
    function summe(z) { return z.reduce(function (a, b) { return a + b; }, 0); }
    br = masse(g, bb); f = Math.min(1, frei / summe(br)); g *= f; bb *= f; br = masse(g, bb); x = 320 - (summe(br) + ll) / 2;
    t.forEach(function (e, i) {
      var w = (320 - (x + br[i] / 2)) * 0.1;
      aus += '<g class="k-teil" style="--i:' + i + ';--w:' + zahl(w) + 'px">' + (/^pic:/.test(e) ? bild(e.slice(4), x, 200 - bb / 2, bb, bb) : wort(e, { x: x + br[i] / 2, y: mitte(g), g: g, s: 2 })) + '</g>';
      x += br[i]; if (i < n - 1) { if (!k.o) aus += '<path class="k-plus" d="M' + zahl(x + l[i] / 2 - 10) + ' 200h20m-10 -10v20"/>'; x += l[i]; }
    }); return aus;
  };
  /* vertauschte Buchstaben; k.n sagt, an welche Stelle jeder gehört */
  M.falsch = function (k) {
    var g = passt(k.a, 480, 176, 4), z = Array.from(k.a), n = k.n || [], x = 320 - breite(k.a, g, 4) / 2, w = z.map(function (c) { return (W[c] || 0.8) * g; }), alt = [], neu = [], p = x, i, j;
    for (i = 0; i < z.length; i++) { alt[i] = p; p += w[i] + 4; }
    for (p = x, j = 0; j < z.length; j++) for (i = 0; i < z.length; i++) if ((n[i] == null ? i : n[i]) === j) { neu[i] = p; p += w[i] + 4; }
    return '<g class="k-w k-tausch" font-size="' + zahl(g) + '">' + z.map(function (c, i) { return '<g class="k-z' + (Math.abs(neu[i] - alt[i]) > 8 ? ' k-weg' : '') + '" style="--i:' + i + ';--w:' + zahl(neu[i] - alt[i]) + 'px"><text x="' + zahl(alt[i]) + '" y="' + zahl(mitte(g)) + '">' + sauber(c) + '</text></g>'; }).join('') + '</g>';
  };
  M.doppelt = function (k) { var g = passt(k.a, 480, 116); return '<g class="k-oben">' + wort(k.a, { x: 320, y: 66 + g * H, g: g }) + linie(76, 178, 564, 178, 6) + '</g><g class="k-unten">' + wort(k.a, { x: 320, y: 214 + g * H, g: g }) + linie(76, 326, 564, 326, 6) + '</g>'; };
  M.zweimal = function (k) { var g = passt(k.a, 420, 122); return wort(k.a, { x: 320, y: 172, g: g, k: 'k-oben' }) + wort(k.a, { x: 320, y: 228 + g * H, g: g, k: 'k-unten' }); };
  M.dunkel = function (k) { var g = passt(k.a, 420, 270), id = TF.vor + 'd' + (++nr); return '<radialGradient id="' + id + '"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".55" stop-color="#e2ad5a" stop-opacity=".85"/><stop offset="1" stop-color="#8a5a22" stop-opacity="0"/></radialGradient><rect class="k-nacht" x="54" y="40" width="532" height="320"/><circle class="k-schein" cx="320" cy="200" r="158" fill="url(#' + id + ')"/><g class="k-imdunkeln">' + wort(k.a, { x: 320, y: mitte(g * 0.86), g: g }) + '</g>'; };
  M.bruch = function (k) { var g = passt(k.a.length > k.b.length ? k.a : k.b, 420, 176); return wort(k.a, { x: 320, y: 34 + g * H, g: g, k: 'k-oben' }) + '<g class="k-strich"><path d="M206 194H326L316 206H206Z"/></g><g class="k-strich k-strich2"><path d="M434 194H320L310 206H434Z"/></g>' + wort(k.b, { x: 320, y: 230 + g * H, g: g, k: 'k-unten' }); };
  /* zwei gleiche Wörter kreuzen sich im Buchstaben Nummer i */
  M.kreuz = function (k) {
    var z = Array.from(k.a), n = z.length, i = k.i == null ? Math.floor(n / 2) : k.i, luft = 0.16, hoehe = 0, g, y = [], p, xs = [], x = 0, aus = '';
    z.forEach(function (c) { hoehe += H + (AKZENT.test(c) ? 0.26 : 0) + luft; }); g = Math.min(328 / (hoehe - luft), 62); p = 200 - (hoehe - luft) * g / 2;
    z.forEach(function (c) { p += (H + (AKZENT.test(c) ? 0.26 : 0)) * g; y.push(p); p += luft * g; xs.push(x + (W[c] || 0.8) * g / 2); x += (W[c] || 0.8) * g + 7; });
    var mx = 320 - x / 2 + xs[i];
    z.forEach(function (c, j) { aus += '<g class="k-quer" style="--i:' + Math.abs(j - i) + '">' + wort(c, { x: mx + xs[j] - xs[i], y: y[i], g: g }) + '</g>'; if (j !== i) aus += '<g class="k-laengs" style="--i:' + Math.abs(j - i) + '">' + wort(c, { x: mx, y: y[j], g: g }) + '</g>'; });
    return aus;
  };
  M.weiss = function (k) { var g = passt(k.a, 420, 200); return '<rect class="k-tinte" x="54" y="62" width="532" height="276"/>' + wort(k.a, { x: 320, y: mitte(g), g: g, k: 'k-weiss' }); };
  M.kreuze = function () { return '<g class="k-x" style="--i:0"><path d="M116 108L276 292M276 108L116 292"/></g><g class="k-x" style="--i:1"><path d="M364 108L524 292M524 108L364 292"/></g>'; };
  M.satz = function (k) { var g = Math.min(178, 1000 / Math.max(5, k.a.length)); return '<g class="k-satz"><text x="320" y="' + zahl(200 + g * 0.3) + '" text-anchor="middle" font-size="' + zahl(g) + '">' + sauber(k.a) + '</text></g><path class="k-rotstift" pathLength="1" d="M' + (320 - g * 0.98) + ' ' + zahl(212 + g * 0.44) + 'C240 276 380 298 ' + (320 + g) + ' ' + zahl(206 + g * 0.44) + '"/>'; };
  M.fall = function (k) {
    var g = passt(k.a, 420, 138, 34), z = Array.from(k.a), n = z.length, x = 320 - breite(k.a, g, 34) / 2, st = Math.min(78, 200 / Math.max(1, n - 1)), y0 = 200 - st * (n - 1) / 2 + g * H / 2 + 14, w = '';
    var t = z.map(function (c, i) {
      var b = (W[c] || 0.8) * g, m = x + b / 2, y = y0 + i * st, o = y - g * H - 14; x += b + 34; w += '<path d="M' + zahl(m - 14) + ' ' + zahl(o - 12) + 'v-26M' + zahl(m + 12) + ' ' + zahl(o - 2) + 'v-40"/>';
      return '<g class="k-z" style="--i:' + i + ';--w:' + zahl(352 - y) + 'px"><g transform="rotate(' + (6 + i * 13) + ' ' + zahl(m) + ' ' + zahl(y - g * H / 2) + ')"><text x="' + zahl(m - b / 2) + '" y="' + zahl(y) + '">' + sauber(c) + '</text></g></g>';
    }).join('');
    return '<g class="k-wind">' + w + '</g><g class="k-w k-fall" font-size="' + zahl(g) + '">' + t + '</g>';
  };
  /* b steht klein im Wort a, vor dem Buchstaben Nummer i */
  M.drin = function (k) {
    var a = k.a, i = k.i == null ? Math.ceil(a.length / 2) : k.i, l = a.slice(0, i), r = a.slice(i), g = 150, gb = 44, ges = breite(l, g) + breite(k.b, gb, 1) + 30 + breite(r, g), f = Math.min(1, 584 / ges), b, x;
    g *= f; gb *= f; b = breite(k.b, gb, f); x = 320 - ges * f / 2;
    return wort(l, { links: x, y: mitte(g), g: g, k: 'k-links' }) + wort(k.b, { links: x + breite(l, g) + 15 * f, y: mitte(gb), g: gb, s: f, k: 'k-innen' }) + wort(r, { links: x + breite(l, g) + b + 30 * f, y: mitte(g), g: g, k: 'k-rechts' });
  };
  /* in einem Panzerschrank, mit Wort oder Bild */
  M.kasten = function (k) {
    var g = passt(k.a || 'X', 216, 104);
    return '<g class="k-tresor' + (k.p ? ' k-bleibt' : '') + '"><g class="k-schrank"><rect x="116" y="46" width="308" height="308" rx="10"/><rect x="138" y="68" width="264" height="264" rx="3" class="k-hohl"/></g><g class="k-innen">' + (k.p ? bild(k.p, 160, 90, 220, 220) : wort(k.a, { x: 270, y: mitte(g), g: g })) + '</g><g class="k-tuer"><path d="M402 68L520 30V370L402 332Z"/><g class="k-rad"><circle cx="466" cy="200" r="22"/><path d="M466 162v76M432 200h68"/></g></g><g class="k-tuerzu"><rect x="134" y="64" width="272" height="272" rx="3"/><g class="k-rad"><circle cx="270" cy="200" r="34"/><path d="M270 144v112M214 200h112"/></g></g></g>';
  };
  /* a hoch oben auf einem Gerüst, b am Boden */
  M.hochweg = function (k) {
    var g = passt(k.a, 200, 80), gb = passt(k.b, 330, 84), l = 82, r = 212;
    return wort(k.a, { x: 147, y: 98, g: g, k: 'k-oben' }) + '<g class="k-masten">' + linie(l, 116, l, 352, 7) + linie(r, 116, r, 352, 7) + linie(40, 113, 254, 113, 8) + '<path class="k-l" stroke-width="3.5" d="M' + l + ' 124L' + r + ' 200M' + r + ' 124L' + l + ' 200M' + l + ' 200L' + r + ' 276M' + r + ' 200L' + l + ' 276M' + l + ' 276L' + r + ' 352M' + r + ' 276L' + l + ' 352"/></g>' + wort(k.b, { x: 426, y: 350, g: gb, k: 'k-unten' });
  };
  /* Buchstaben an Haken */
  M.haengt = function (k) {
    var g = passt(k.a, 440, 138, 16), y0 = 70, x = 320 - breite(k.a, g, 16) / 2;
    return linie(50, y0, 590, y0, 9, 'k-stange') + '<g class="k-w k-haengt" font-size="' + zahl(g) + '">' + Array.from(k.a).map(function (z, i) {
      var b = (W[z] || 0.8) * g, m = x + b / 2, y = 236 + g * H / 2 + (i % 2 ? 14 : 0), o = y - g * H + 4, s = '<g class="k-z" style="--i:' + i + ';transform-origin:' + zahl(m) + 'px ' + y0 + 'px"><path class="k-l" stroke-width="3.5" d="M' + zahl(m) + ' ' + y0 + 'V' + zahl(o - 26) + 'M' + zahl(m) + ' ' + zahl(o - 26) + 'L' + zahl(m - b * 0.3) + ' ' + zahl(o) + 'M' + zahl(m) + ' ' + zahl(o - 26) + 'L' + zahl(m + b * 0.3) + ' ' + zahl(o) + '"/><circle cx="' + zahl(m) + '" cy="' + y0 + '" r="8"/><text x="' + zahl(x) + '" y="' + zahl(y) + '">' + sauber(z) + '</text></g>';
      x += b + 16; return s;
    }).join('') + '</g>';
  };
  /* a steht außerhalb eines Kastens mit b */
  M.draussen = function (k) { var g = passt(k.b, 236, 118), ga = passt(k.a, 170, 96); return '<g class="k-zaun"><rect x="290" y="80" width="292" height="240"/><rect x="303" y="93" width="266" height="214" class="k-duenn"/></g>' + wort(k.b, { x: 436, y: mitte(g), g: g, k: 'k-innen' }) + wort(k.a, { x: 160, y: mitte(ga), g: ga, k: 'k-aussen' }); };
  /* zweimal dasselbe Wort, auf das größere zeigt ein Pfeil */
  M.groesser = function (k) { var g = passt(k.a, 350, 140), gk = g * 0.4, x = 62 + breite(k.a, gk) / 2; return wort(k.a, { x: x, y: 278, g: gk, k: 'k-klein' }) + wort(k.a, { x: 404, y: 278, g: g, k: 'k-gross' }) + '<path class="k-pfeil" d="M404 46v82m-22 -26l22 28l22 -28"/>'; };
  M.zwischen = function (k) { var g = passt(k.a, 460, 104), h = g * 0.78; return '<g class="k-zeile1">' + linie(50, 200 - h, 590, 200 - h, 5) + linie(50, 200 - h * 1.8, 590, 200 - h * 1.8, 5) + '</g><g class="k-zeile2">' + linie(50, 200 + h, 590, 200 + h, 5) + linie(50, 200 + h * 1.8, 590, 200 + h * 1.8, 5) + '</g>' + wort(k.a, { x: 320, y: mitte(g), g: g, k: 'k-innen' }); };
  M.rueckwaerts = function (k) { var g = passt(k.a, 500, 150); return '<g transform="translate(640 0) scale(-1 1)">' + wort(k.a, { x: 320, y: mitte(g), g: g, k: 'k-kehrt' }) + '</g>'; };
  M.hoch = function (k) { var g = passt(k.a, 300, 124); return '<g transform="rotate(-90 320 200)">' + wort(k.a, { x: 320, y: mitte(g), g: g, k: 'k-kehrt' }) + '</g>'; };
  M.kopf = function (k) { var g = passt(k.a, 500, 150); return '<g transform="rotate(180 320 200)">' + wort(k.a, { x: 320, y: mitte(g), g: g, k: 'k-kehrt' }) + '</g>'; };
  /* winzig, mitten auf der Karte */
  M.klein = function (k) { var g = passt(k.a, 150, 30); return wort(k.a, { x: 320, y: mitte(g), g: g, k: 'k-winzig' }); };
  M.wort = function (k) { var g = passt(k.a, 500, 150); return wort(k.a, { x: 320, y: mitte(g), g: g }); };

  TF.svg = function (k, o) {
    o = o || {}; var f = M[k.m]; if (!f) return '';
    return '<svg class="k k-' + k.m + (o.k ? ' ' + o.k : '') + '" viewBox="0 0 640 400" ' + (o.alt ? 'role="img" aria-label="' + sauber(o.alt) + '"' : 'aria-hidden="true"') + '>' + f(k) + '</svg>';
  };
  TF.breite = breite;
  TF.kennt = function (z) { return z === ' ' || W[z] != null; };
  if (typeof module !== 'undefined') module.exports = TF; else window.TFKarte = TF;
})();
/* Bilderrätsel eines Hoteldiebs (tools/themen.py rebus()): elf Karten im leeren Schmuckkasten lösen, aus elf roten Buchstaben wird eine Frage, die zwölfte Karte verrät die Handschrift.
   Dazu die Regeln zum Antippen, eine Werkstatt für eigene Karten und die Ansicht für alle, denen jemand eine Karte geschickt hat. Gezeichnet wird mit karte.js (steht darüber in dieser Datei).
   Der Spielstand liegt nur im localStorage. Eine eigene Karte steckt im Link hinter #r=, diesen Teil schickt ein Browser nie an einen Server. Das Format von #r= und #k= darf sich nicht mehr ändern, sonst gehen verschickte Karten nicht mehr auf. */
(() => {
  'use strict';
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], daten = $('#rebus-daten'); if (!daten || !window.TFKarte) return;
  const D = JSON.parse(daten.textContent), T = window.TFKarte, l = D.l, K = D.k, ORT = document.currentScript.src.replace(/[^/]*$/, ''), SEITE = 'https://truthfiles.app' + location.pathname.replace(/^.*(?=\/(?:de|en|fr|it|es)\/)/, '');
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]);
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }, knopf = (k, x) => { const e = neu('button', k, x); e.type = 'button'; return e; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, hin = e => e.scrollIntoView({ block: 'start', behavior: ruhig() ? 'auto' : 'smooth' });
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Rebus', a, w || l]); } catch (e) {} };
  const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(k)) || sonst; } catch (e) { return sonst; } }, merke = (k, w) => { try { localStorage.setItem(k, JSON.stringify(w)); } catch (e) {} };
  const gross = t => String(t).replace(/ß/g, 'SS').toLocaleUpperCase(l), grob = t => gross(t).replace(/Œ/g, 'OE').replace(/Æ/g, 'AE').normalize('NFD').replace(/[^A-Z0-9]/g, '');
  const klar = t => { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); }, dicht = t => { let b = ''; new TextEncoder().encode(t).forEach(z => { b += String.fromCharCode(z); }); return btoa(b); };
  T.ort = ORT + 'bild/karte/'; const schrift = document.fonts ? Promise.all([document.fonts.load("40px 'Bevan'", 'A'), document.fonts.load("500 40px 'Playfair Display'", 'L')]).catch(() => {}) : Promise.resolve();

  /* ---------- Stand ---------- */
  const S = Object.assign({ g: {}, z: {}, k: 1, f: 0 }, lies('tf_rebus_' + l, {})), sichern = () => merke('tf_rebus_' + l, S), fertig = () => K.every((k, i) => S.g[i + 1]);
  let n = Math.min(11, Math.max(1, +S.k || 1)), gast = null;   // gast: eine verschickte Karte { k, l, g } oder null

  /* ---------- Die Bühne ---------- */
  const buehne = $('.rb-buehne'), karte = $('.rb-karte'), h1 = $('.rb-pult h1'), lead = $('.rb-pult .lead'), wo = $('.rb-wo'), form = $('.rb-wort'), felder = $('.rb-felder'), ein = $('#rb-ein'), meld = $('.rb-meld'), post = $('.rb-post'), zettel = $('.rb-text'), siegel = $('.rb-siegel'), danach = $('.rb-fertig'), reihe = $('.rb-reihe'), TITEL = [h1.innerHTML, lead.innerHTML];
  let loesung = '', kasten = [], voll = false, versuche = 0, zu = false;
  const istZeichen = z => /[\p{L}\p{N}]/u.test(z);
  function baueFelder(wort, rot) {   // je Buchstabe ein Kästchen, Wörter bleiben zusammen, Satzzeichen stehen fest da
    felder.textContent = ''; kasten = []; let i = 0, laengste = 1;
    wort.split(/\s+/).forEach(w => { const g = neu('span', 'rb-w'); let zahl = 0; Array.from(w).forEach(z => { const e = neu('i', istZeichen(z) ? '' : 'fest', istZeichen(z) ? '' : z); if (istZeichen(z)) { i++; zahl++; e.dataset.z = z; if (i === rot) e.classList.add('rot'); kasten.push(e); } else zahl += .5; g.append(e); }); laengste = Math.max(laengste, zahl); felder.append(g); });
    felder.style.setProperty('--n', laengste);
  }
  const passt = w => w === grob(loesung), laenge = () => kasten.length;
  function lese(v) {   // Ersatzschreibweise (OE statt Ö) nur dort, wo im gesuchten Wort wirklich ein Umlaut steht
    const w = grob(v); if (l !== 'de' || grob(loesung).startsWith(w)) return w; let i = 0, n = '';
    for (const c of Array.from(gross(loesung).normalize('NFC')).filter(grob)) { const kurz = grob(c), lang = { 'Ä': 'AE', 'Ö': 'OE', 'Ü': 'UE' }[c]; if (i >= w.length) break; if (lang && w.startsWith(lang, i)) { n += kurz; i += 2; } else if (w.startsWith(kurz, i)) { n += kurz; i += kurz.length; } else return w; }
    return i === w.length ? n : w;
  }
  function schreib() {   // Kästchen nach der Eingabe füllen; Umlaute und Akzente zählen als ihr Grundbuchstabe
    const w = lese(ein.value).slice(0, laenge()); kasten.forEach((e, i) => { e.textContent = w[i] || ''; e.classList.toggle('jetzt', i === w.length); }); return w;
  }
  function zeichne(k, alt, frisch) {
    const alteKarte = karte.firstElementChild, neueKarte = neu('div', 'rb-blatt'); neueKarte.innerHTML = T.svg(k, { alt }); if (gast || !frisch) { karte.replaceChildren(neueKarte); return; }
    karte.append(neueKarte); if (ruhig() || !neueKarte.animate) { alteKarte && alteKarte.remove(); return; }
    alteKarte && alteKarte.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(38%,-62%) rotate(9deg)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.9,.5)' }).finished.then(() => alteKarte.remove(), () => alteKarte.remove());
    neueKarte.animate([{ transform: 'translate(-6%,-58%) rotate(-7deg) scale(1.12)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, delay: 180, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
  }
  const chip = i => $(`[data-n="${i}"]`, reihe);
  function zeigeReihe() {
    const w = D.frage.split(' '); if (!reihe.firstChild) { let i = 0; w.forEach(x => { const g = neu('span', 'rb-w'); Array.from(x).forEach(() => { i++; const b = knopf('rb-chip'); b.dataset.n = i; an(b, 'click', () => geh(+b.dataset.n, true)); g.append(b); }); reihe.append(g); }); const e = knopf('rb-chip rb-zwoelfte', '12'); an(e, 'click', () => hin($('#zwoelf'))); e.setAttribute('aria-label', $('#zwoelf h2').textContent); reihe.append(e); }
    const b = Array.from(D.frage.replace(/ /g, '')); $$('[data-n]', reihe).forEach(e => { const i = +e.dataset.n, ok = S.g[i]; e.textContent = ok ? b[i - 1] : i; e.classList.toggle('rot', !!ok); e.setAttribute('aria-label', setze(D.st.karte, { n: i }) + ', ' + (ok ? setze(D.st.rot, { b: b[i - 1] }) : D.st.offen)); if (i === n && !gast) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
    zwoelfte();
  }
  function schreibZettel() {
    const k = K[n - 1], z = S.z[n] || 0, texte = z ? k.t.slice(0, z).concat(z > 2 ? [k.l + '. ' + k.w] : []) : [D.st.brief]; zettel.textContent = '';
    texte.forEach((x, i) => { const p = neu('p', '', x); if (z) p.setAttribute('aria-label', setze(D.st.zettel, { n: i + 1 }) + ': ' + x); zettel.append(p); }); post.dataset.z = z;
    siegel.hidden = z > 2; siegel.textContent = [D.st.siegel, D.st.siegel2, D.st.siegel3][Math.min(z, 2)];
  }
  function zeigeStand(ruhe) {   // Eingabe oder Auflösung
    const ok = gast ? gast.ok : S.g[n]; form.classList.toggle('fertig', !!ok); ein.disabled = !!ok; post.hidden = !!ok || !!gast && !gast.g; danach.hidden = !ok; const s = $('.k', karte); if (s) s.classList.toggle('geloest', !!ok);
    if (ok) { kasten.forEach(e => { e.textContent = e.dataset.z; e.classList.remove('jetzt'); }); if (!ruhe) form.classList.add('gerade'); }
    if (gast) return; const k = K[n - 1]; $('.rb-was').textContent = k.w; $('.rb-gag').textContent = k.n; const letzte = fertig(); $('.rb-weiter').textContent = letzte ? D.st.schluss : D.st.weiter;
  }
  function lade(frisch) {
    const k = gast ? gast.k : K[n - 1].k; loesung = gast ? gast.l : K[n - 1].l; voll = false; versuche = 0; meld.textContent = ''; ein.value = ''; form.classList.remove('gerade', 'falsch');
    baueFelder(loesung, gast ? 0 : K[n - 1].r); $('label', form).textContent = `${D.st.feld}, ${setze(D.st.buchstaben, { n: laenge() })}`; schreib(); zeichne(k, gast ? D.ga.h : K[n - 1].alt, frisch);
    if (!gast) { wo.hidden = false; $('b', wo).textContent = setze(D.st.karte, { n }); $('span', wo).textContent = setze(D.st.fehlt, { z: K[n - 1].z, was: K[n - 1].was }); S.k = n; sichern(); schreibZettel(); karte.dataset.nr = setze(D.nr, { n }); [K[n % 11]].forEach(x => (x.k.t || [x.k.p && 'pic:' + x.k.p]).forEach(b => { if (/^pic:/.test(b || '')) new Image().src = T.ort + b.slice(4) + '.webp'; })); }
    zeigeStand(true); zeigeReihe();
  }
  function geh(i, von) { if (gast) gastWeg(); n = i; lade(true); if (von && buehne.getBoundingClientRect().top < -80) hin(buehne); if (!S.g[n] && matchMedia('(hover:hover) and (min-width:900px)').matches) ein.focus({ preventScroll: true }); }

  an(ein, 'input', () => {
    if (voll && lese(ein.value).length > laenge()) ein.value = ein.value.slice(-1); voll = false; form.classList.remove('falsch'); const w = schreib(); if (w.length < laenge()) return;
    voll = true; if (passt(w)) { geloest(); return; }
    versuche++; form.classList.remove('falsch'); void form.offsetWidth; form.classList.add('falsch'); meld.textContent = D.st.falsch[Math.min(versuche, 3) - 1]; if (gast && versuche > 1) $('.rb-zeigen').hidden = false;
  });
  an(ein, 'focus', () => form.classList.add('an')); an(ein, 'blur', () => form.classList.remove('an')); an(form, 'submit', e => { e.preventDefault(); if (!ein.disabled && ein.value) { const w = schreib(); if (w.length < laenge()) meld.textContent = setze(D.st.buchstaben, { n: laenge() }); } });
  function geloest() {
    meld.textContent = gast ? D.ga.geloest : D.st.richtig; if (gast) { gast.ok = 1; ein.blur(); zeigeStand(); zaehl('Gast gelöst'); return; }
    const erstes = !S.g[n]; S.g[n] = 1; sichern(); ein.blur(); zeigeStand(); const vorher = kasten[K[n - 1].r - 1].getBoundingClientRect(); zeigeReihe(); if (erstes) { flug(vorher, chip(n)); zaehl('Karte gelöst', String(n)); if (fertig()) zaehl('Alle elf'); }
    const y = scrollY, nr = n; setTimeout(() => { if (nr === n && !gast && Math.abs(scrollY - y) < 4 && danach.getBoundingClientRect().bottom > innerHeight) danach.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' }); }, ruhig() ? 0 : 1900);   // erst zeigt die Karte ihre Lösung, dann rückt die Erklärung ins Bild
  }
  function flug(von, ziel) {   // der rote Buchstabe fliegt aus seinem Kästchen in die Frage
    if (ruhig() || !ziel || !ziel.animate) return; const z = ziel.getBoundingClientRect(), e = neu('b', 'rb-flug', ziel.textContent); e.style.cssText = `left:${von.left}px;top:${von.top}px;width:${von.width}px;height:${von.height}px;font-size:${von.height * .62}px`; document.body.append(e); ziel.classList.add('wartet');
    e.animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.5)', offset: .3 }, { transform: `translate(${z.left + z.width / 2 - von.left - von.width / 2}px,${z.top + z.height / 2 - von.top - von.height / 2}px) scale(${z.height / von.height})` }], { duration: 1150, easing: 'cubic-bezier(.45,0,.3,1)' }).finished.finally(() => { e.remove(); ziel.classList.remove('wartet'); });
  }
  an(siegel, 'click', () => { S.z[n] = (S.z[n] || 0) + 1; sichern(); zaehl('Zettel', `${n}-${S.z[n]}`); schreibZettel(); const p = zettel.lastElementChild; if (p && p.animate && !ruhig()) p.animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'ease-out' }); if (S.z[n] > 2) setTimeout(geloest, ruhig() ? 0 : 900); });
  an($('.rb-weiter'), 'click', () => { if (gast) { gastWeg(); history.pushState(null, '', location.pathname + location.search); lade(true); hin(buehne); return; } if (fertig()) { hin($('#zwoelf')); return; } let i = n; do i = i % 11 + 1; while (S.g[i]); geh(i, true); });

  /* ---------- Weitergeben ---------- */
  async function kopiere(text, k, sag, wo) { const alt = k.textContent; try { await navigator.clipboard.writeText(text); (wo || meld).textContent = sag; } catch (e) { prompt(sag, text); } k.textContent = alt; }
  async function gib(url, text, k, sag, wo) { if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch (e) {} } else await kopiere(url, k, sag, wo); }
  an($('.rb-schick'), 'click', e => { if (gast) { gastWeg(); history.pushState(null, '', location.pathname + location.search + '#eigene'); lade(); hin($('#eigene')); return; } zaehl('Karte verschickt', String(n)); gib(`${SEITE}#k=${n}`, D.st.schick_text, e.currentTarget, D.st.kopiert); });

  an(document, 'click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; if (/\.pdf$/.test(a.pathname)) zaehl('PDF'); else if (/\/(?:spiel|fall\d)/.test(a.pathname)) zaehl('Zum Fall', a.closest('.rb-ende') ? 'Auflösung' : 'Seite'); });

  /* ---------- Die zwölfte Schatulle ---------- */
  let Z = null, zuletzt = 0; const zw = $('#zwoelf'), etui = $('.rb-etui'), deckel = $('.rb-ezu'), auf = $('.rb-auf'), ende = $('.rb-ende'), papier = $('.rb-papier');
  an(papier, 'submit', e => {   // wer die elf Karten auf Papier gelöst hat, öffnet die zwölfte mit der Frage
    e.preventDefault(); const p = $('input', papier), mm = $('.rb-fmeld', papier); if (grob(p.value) !== grob(D.frage)) { mm.textContent = grob(p.value) ? D.fi.pap_nein : ''; p.focus(); return; }
    mm.textContent = ''; p.blur(); K.forEach((k, i) => { S.g[i + 1] = 1; }); S.p = 1; sichern(); zaehl('Papier'); lade(); hin(zw);
  });
  an(etui, 'click', () => { if (zw.classList.contains('offen')) return; etui.classList.remove('klemmt'); void etui.offsetWidth; etui.classList.add('klemmt'); zaehl('Schatulle klemmt'); });   // noch fehlen Buchstaben: Der Deckel gibt nicht nach
  function zwoelfte() {
    const b = Array.from(D.frage.replace(/ /g, '')), f = $('.rb-frage'); f.textContent = ''; let i = 0, offen = 0;
    D.frage.split(' ').forEach(w => { const g = neu('span', 'rb-w'); Array.from(w).forEach(() => { i++; const ok = S.g[i]; if (!ok) offen++; g.append(neu('i', ok ? 'rot' : '', ok ? b[i - 1] : '')); }); f.append(g); }); if (!offen) f.append(neu('span', 'rb-w', '?')); f.setAttribute('role', 'img'); f.setAttribute('aria-label', offen ? setze(D.fi.fehlen, { n: offen }) : D.frage + '?');
    const m = $('.rb-fehlen'); m.hidden = !offen; $('span', m).textContent = offen === 1 ? D.fi.fehlt1 : setze(D.fi.fehlen, { n: offen }); zw.classList.toggle('offen', !offen); auf.hidden = !!offen; papier.hidden = !offen;
    if (offen) { ende.hidden = true; etui.hidden = $('.rb-fp').hidden = false; etui.replaceChildren(deckel); etui.classList.remove('gerade'); $('.rb-fp').textContent = D.fi.p_zu; zuletzt = offen; return; } if (Z) return;
    Z = JSON.parse(klar(D.zwoelf)); $('.rb-fp').textContent = Z.p_auf; let irrt = 0;
    const blatt = neu('p', 'rb-karte12 rb-hand', Z.karte), proben = neu('div', 'rb-proben'), mm = neu('p', 'rb-fmeld'), tipp = neu('p', 'rb-ftipp rb-hand', Z.tipp); mm.setAttribute('role', 'status'); tipp.hidden = true;
    Z.proben.forEach((p, j) => { const k = knopf('rb-foto'); k.dataset.p = p.id; k.append(neu('span', 'rb-schrift p-' + p.id, p.text), neu('b', '', p.wer), neu('small', '', p.was)); proben.append(k); an(k, 'click', () => { if (p.nein) { k.classList.remove('nein'); void k.offsetWidth; k.classList.add('nein'); k.setAttribute('aria-disabled', 'true'); mm.textContent = p.nein; if (++irrt > 1) tipp.hidden = false; zaehl('Schrift falsch', p.id); return; } S.f = 1; sichern(); zaehl('Schrift erkannt'); aufloesen(true); }); });
    const samt = neu('img', 'rb-eauf'); samt.sizes = '(max-width:859px) 100vw, 540px'; samt.srcset = `${ORT}bild/kasten_760.webp 760w, ${ORT}bild/kasten_1144.webp 1144w`; samt.src = `${ORT}bild/kasten_1144.webp`; samt.alt = ''; samt.width = 1144; samt.height = 915; etui.replaceChildren(samt, blatt); etui.classList.toggle('gerade', zuletzt > 0); auf.replaceChildren(neu('h3', '', Z.frage), neu('p', 'rb-pfoto', Z.p_foto), proben, mm, tipp); if (S.f) aufloesen(false);
  }
  function aufloesen(gerade) {
    const zahl = Object.keys(S.z).reduce((a, k) => a + (S.z[k] || 0), 0), brief = S.p ? Z.briefp : zahl ? zahl === 1 ? Z.brief1 : setze(Z.briefn, { n: zahl }) : Z.brief0, bild = neu('img', 'rb-schreibtisch'), t = neu('div', 'rb-etext'), b = neu('div', 'rb-brief rb-hand'), w = neu('div', 'rb-wahr');
    bild.srcset = `${ORT}bild/redaktion_900.webp 900w, ${ORT}bild/redaktion_1600.webp 1600w`; bild.sizes = '100vw'; bild.src = `${ORT}bild/redaktion_1600.webp`; bild.alt = ''; bild.width = 1600; bild.height = 900;
    t.append(neu('h2', '', Z.jh), ...Z.jp.map(x => neu('p', '', x))); b.append(neu('p', '', brief), neu('p', 'rb-gez', Z.gez)); const ps = neu('p', 'rb-ps', Z.ps + ' '), a = neu('a', '', Z.ps_link); a.href = Z.andere; a.hreflang = Z.ps_l; ps.append(a); b.append(ps);
    const q = neu('a', 'blink', Z.quelle); q.href = 'https://www.atlasobscura.com/articles/burglar-countess-riviera-crime'; q.rel = 'noopener'; const wp = neu('p', '', Z.wahr + ' '); wp.append(q); w.append(neu('h3', '', Z.wahr_h), wp);
    const kn = neu('p', 'rb-knoepfe'), los = neu('a', 'btn big', Z.los[1]), te = knopf('btn', Z.teilen), nm = knopf('btn ghost', Z.nochmal), em = neu('p', 'rb-fmeld'); em.setAttribute('role', 'status'); los.href = Z.los[0]; kn.append(los, te, nm);
    an(te, 'click', () => { zaehl('Alle verschickt'); gib(SEITE, Z.teil_text, te, D.st.kopiert, em); }); an(nm, 'click', () => { S.g = {}; S.z = {}; S.k = 1; S.f = 0; S.p = 0; sichern(); Z = null; n = 1; lade(true); hin(buehne); });
    const innen = neu('div', 'inner'); innen.append(t, b, w, kn, em); ende.replaceChildren(bild, innen); auf.hidden = etui.hidden = $('.rb-fp').hidden = true; ende.hidden = false; if (gerade) { ende.classList.add('gerade'); hin(ende); }
  }

  /* ---------- Regeln: Karte antippen, sie bewegt sich, darunter steht die Lösung ---------- */
  schrift.then(() => $$('.rb-bild[data-r]').forEach(e => { e.innerHTML = T.svg(D.r[+e.dataset.r], { alt: $('img', e).alt }); }));
  $$('.rb-regel').forEach(d => an(d, 'toggle', () => { const s = $('.k', d); if (s) s.classList.toggle('geloest', d.open); if (d.open) zaehl('Regel'); }));

  /* ---------- Eine verschickte Karte ---------- */
  const NAMEN = Object.keys(D.ma.namen), MUSTER = Object.keys(D.muster), nurText = (t, n) => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').slice(0, n);
  function pruefe(o) {   // nichts aus einem Link wird ungeprüft gezeichnet: nur bekannte Muster und Bilder, kurze Wörter
    if (!o || typeof o !== 'object') return null; const wort = (t, n) => Array.from(gross(nurText(t, n))).filter(z => T.kennt(z)).join('').trim(), k = {}, loes = gross(nurText(o.l, 40)).trim(); if (!grob(loes)) return null;
    if (Array.isArray(o.t)) { k.m = 'kette'; k.t = o.t.slice(0, 5).map(e => /^pic:/.test(e) ? (NAMEN.includes(String(e).slice(4)) ? String(e) : '') : wort(e, 6)).filter(Boolean); if (l === 'fr') k.o = 1; if (!k.t.length) return null; }
    else { if (!MUSTER.includes(o.m)) return null; k.m = o.m; k.a = wort(o.a, 14); k.b = wort(o.b, 14); if (!k.b) delete k.b; if (!k.a || ZWEI.includes(k.m) && !k.b) return null; }
    return { k, l: loes, g: nurText(o.g, 90) };
  }
  const ZWEI = ['draussen', 'drin', 'hochweg'], packe = o => dicht(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + 'e';
  const zeigen = knopf('rb-knapp rb-zeigen', D.ga.loesung); zeigen.hidden = true; meld.after(zeigen); an(zeigen, 'click', () => { gast.ok = 1; zeigen.hidden = true; meld.textContent = setze(D.ga.war, { l: gast.l }); zeigeStand(true); });
  function gastWeg() { gast = null; zeigen.hidden = true; h1.innerHTML = TITEL[0]; lead.innerHTML = TITEL[1]; buehne.classList.remove('gast', 'dieb'); $('.rb-schick').textContent = D.st.schicken; $('.rb-was').hidden = $('.rb-gag').hidden = false; $('.rb-fuss').hidden = false; zettel.classList.add('rb-hand'); }
  function lies_link() {
    const h = location.hash, a = /^#r=([\w-]{4,1400})e$/.exec(h), b = /^#k=(\d{1,2})$/.exec(h); if (/^#r=/.test(h)) {
      let g = null; try { g = a && pruefe(JSON.parse(klar(a[1].replace(/-/g, '+').replace(/_/g, '/')))); } catch (e) {} if (!g) { gastWeg(); lade(); meld.textContent = D.ga.kaputt; return; }
      gast = g; h1.textContent = D.ga.h; lead.textContent = D.ga.p; buehne.classList.add('gast'); buehne.classList.remove('dieb'); wo.hidden = true; $('.rb-schick').textContent = D.ga.zurueck; $('.rb-weiter').textContent = D.ga.mehr; $('.rb-was').hidden = $('.rb-gag').hidden = true; $('.rb-fuss').hidden = true; zettel.classList.remove('rb-hand'); zettel.replaceChildren(neu('p', '', g.g)); zeigen.hidden = true; lade(); zaehl('Gast'); scrollTo(0, 0); return;
    }
    if (gast) gastWeg(); if (b && K[b[1] - 1]) { n = +b[1]; h1.textContent = D.ga.h_dieb; buehne.classList.add('dieb'); zaehl('Karte bekommen', b[1]); } lade();
  }

  /* ---------- Werkstatt ---------- */
  const macher = $('.rb-macher'); if (macher) {
    const w1 = $('#rb-w1'), w2 = $('#rb-w2'), wl = $('#rb-l'), wg = $('#rb-g'), muster = $('.rb-muster'), teile = $('.rb-teile'), probe = $('.rb-probe'), mm = $('.rb-meld2'), M = Object.assign({ art: 'wort', m: 'halb', t: [] }, {}), wort = e => Array.from(gross(e.value)).filter(z => T.kennt(z)).join('').trim().slice(0, 14);
    const jetzt = () => M.art === 'teile' ? { m: 'kette', t: M.t.filter(Boolean), o: l === 'fr' ? 1 : 0 } : (() => { const k = { m: M.m, a: wort(w1) || w1.placeholder }, b = wort(w2); if (b) k.b = b; return k; })(), leer = () => M.art === 'teile' ? !M.t.filter(Boolean).length : !wort(w1);
    const arten = () => MUSTER.filter(m => !ZWEI.includes(m) || wort(w2)).sort((a, b) => (wort(w2) ? ZWEI.includes(b) - ZWEI.includes(a) : 0));
    function karten() {   // die Auswahl zeigt immer das eigene Wort
      const a = wort(w1) || w1.placeholder, b = wort(w2), liste = arten(); if (!liste.includes(M.m)) M.m = 'halb';
      liste.forEach((m, i) => { let e = $(`[data-m="${m}"]`, muster); if (!e) { e = neu('label'); e.dataset.m = m; const r = neu('input'); r.type = 'radio'; r.name = 'rb-m'; r.value = m; r.setAttribute('aria-label', D.muster[m]); an(r, 'change', () => { M.m = m; M.art = 'wort'; zeige(); }); e.append(r, neu('span')); } const k = { m, a }; if (b) k.b = b; $('span', e).innerHTML = T.svg(k); if (muster.children[i] !== e) muster.insertBefore(e, muster.children[i] || null); }); $$('[data-m]', muster).forEach(e => { if (!liste.includes(e.dataset.m)) e.remove(); });
    }
    function zeige() { probe.innerHTML = T.svg(jetzt()); probe.classList.toggle('muster', leer()); $$('input[name="rb-m"]', muster).forEach(e => { e.checked = M.art === 'wort' && e.value === M.m; }); mm.textContent = ''; }
    let bald = 0; const spaeter = () => { cancelAnimationFrame(bald); bald = requestAnimationFrame(() => { karten(); zeige(); }); };
    [w1, w2].forEach(e => an(e, 'input', () => { M.art = 'wort'; spaeter(); }));
    function teilliste(fokus) {
      teile.textContent = ''; M.t.forEach((x, i) => { const li = neu('li'), weg = knopf('rb-weg', '×'); weg.setAttribute('aria-label', setze(D.ma.raus, { n: i + 1 })); an(weg, 'click', () => { M.t.splice(i, 1); if (!M.t.length) M.art = 'wort'; teilliste(); zeige(); });
        if (/^pic:/.test(x)) { const b = neu('img'); b.src = T.ort + x.slice(4) + '.webp'; b.alt = D.ma.namen[x.slice(4)]; b.width = b.height = 56; li.append(b); } else { const e = neu('input'); e.type = 'text'; e.maxLength = 6; e.value = x; e.autocomplete = 'off'; e.spellcheck = false; e.setAttribute('aria-label', setze(D.ma.teil, { n: i + 1 }) + ', ' + D.ma.text); an(e, 'input', () => { M.t[i] = wort(e).slice(0, 6); zeige(); }); li.append(e); if (fokus === i) setTimeout(() => e.focus({ preventScroll: true }), 0); }
        li.append(weg); teile.append(li); }); $('.rb-dazu').disabled = M.t.length > 4; $$('.rb-bilder button').forEach(b => { b.disabled = M.t.length > 4; });
    }
    $$('.rb-bilder button').forEach(b => { b.setAttribute('aria-label', setze(D.ma.bild_dazu, { b: $('span', b).textContent })); an(b, 'click', () => { M.t.push('pic:' + b.dataset.b); M.art = 'teile'; teilliste(); zeige(); }); });
    an($('.rb-dazu'), 'click', () => { M.t.push(''); M.art = 'teile'; teilliste(M.t.length - 1); zeige(); });
    const link = () => { const k = jetzt(), o = k.t ? { t: k.t } : { m: k.m, a: k.a }; if (k.b) o.b = k.b; o.l = gross(nurText(wl.value, 40)).trim(); const g = nurText(wg.value, 90).trim(); if (g) o.g = g; return '#r=' + packe(o); };
    const geht = () => { if (leer()) { mm.textContent = D.ma.fehlt_w; w1.focus(); return false; } if (!grob(wl.value)) { mm.textContent = D.ma.fehlt_l; wl.focus(); return false; } return true; };
    an($('.rb-link'), 'click', e => { if (!geht()) return; zaehl('Eigene Karte', M.art === 'wort' ? M.m : 'Bilder'); kopiere(SEITE + link(), e.currentTarget, D.ma.kopiert, mm); });
    an($('.rb-teilen'), 'click', e => { if (!geht()) return; zaehl('Eigene Karte', M.art === 'wort' ? M.m : 'Bilder'); gib(SEITE + link(), nurText(wg.value, 90).trim() || D.ma.teil_text, e.currentTarget, D.ma.kopiert, mm); });
    an($('.rb-ansehen'), 'click', e => { e.preventDefault(); if (!geht()) return; history.pushState(null, '', location.pathname + location.search + link()); lies_link(); });
    an($('.rb-png'), 'click', async e => { if (!geht()) return; const k = e.currentTarget; k.disabled = true; try { const b = await alsBild(jetzt(), gross(nurText(wl.value, 40)).trim()), a = neu('a'); a.href = URL.createObjectURL(b); a.download = D.ma.datei; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); zaehl('Bild gespeichert'); } catch (x) { mm.textContent = String(x && x.message || x); } k.disabled = false; });
    an(macher, 'submit', e => e.preventDefault()); schrift.then(() => { karten(); zeige(); }); teilliste();
  }
  const alsDaten = async u => { const b = await (await fetch(u)).blob(); return new Promise((f, w) => { const r = new FileReader(); r.onload = () => f(r.result); r.onerror = w; r.readAsDataURL(b); }); };
  async function alsBild(k, loes) {   // Karte mit leeren Kästchen als PNG, Schrift und Zeichnungen stecken mit im Bild
    let css = ''; for (const s of document.styleSheets) if (/lp\/rebus\/rebus\.css/.test(s.href || '')) for (const r of s.cssRules) if (/^\.k(?![\w-])/.test(r.selectorText || '') && !/geloest/.test(r.selectorText)) css += r.cssText;
    const bev = await alsDaten(ORT + 'schrift/bevan.woff2'); let s = T.svg(k); if (/k-satz/.test(s)) css += `@font-face{font-family:'Playfair Display';font-weight:400 900;src:url(${await alsDaten(ORT + '../../fonts/playfair-latin.woff2')})}`; for (const u of new Set([...s.matchAll(/href="([^"]+\.webp)"/g)].map(m => m[1]))) s = s.split(`"${u}"`).join(`"${await alsDaten(u)}"`);
    const w = loes.split(/\s+/).map(x => Array.from(x)), summe = w.reduce((a, x) => a + x.length, 0) + (w.length - 1) * .6, g = Math.min(58, 1060 / summe); let x = 600 - summe * g / 2, f = '';
    w.forEach(y => { y.forEach(z => { f += istZeichen(z) ? `<rect x="${x + 3}" y="768" width="${g - 6}" height="${g}" rx="3" fill="#fbf5e6" stroke="#1b1512" stroke-width="3"/>` : `<text x="${x + g / 2}" y="${768 + g * .8}" font-size="${g * .8}" text-anchor="middle">${z.replace(/[<>&]/g, '')}</text>`; x += g; }); x += g * .6; });
    const ganz = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><style>@font-face{font-family:Bevan;src:url(${bev})}${css.replace(/'Bevan'|"Bevan"/g, 'Bevan')}</style><rect width="1200" height="900" fill="#efe6d2"/>${s.replace('<svg class="', '<svg x="40" y="24" width="1120" height="700" class="')}<g font-family="Bevan" fill="#1b1512">${f}<text x="600" y="876" font-size="24" text-anchor="middle" fill="#6b5a48">${SEITE.replace('https://', '').replace(/\/$/, '')}</text></g></svg>`;
    const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ganz); await i.decode(); const c = neu('canvas'); c.width = 1200; c.height = 900; const t = c.getContext('2d'); t.drawImage(i, 0, 0); await new Promise(f => setTimeout(f, 120)); t.drawImage(i, 0, 0); return new Promise((f, w) => c.toBlob(b => b ? f(b) : w(new Error('PNG')), 'image/png'));
  }

  schrift.then(() => { lies_link(); buehne.classList.add('bereit'); }); an(window, 'hashchange', () => { if (/^#[rk]=/.test(location.hash) || gast) lies_link(); }); an(window, 'popstate', () => { if (gast && !/^#r=/.test(location.hash)) { gastWeg(); lade(); } });
})();
