/* Krimiabend: Uhrzeiten, Daten und Mappen in der Sprache der Seite (lp/fest/). Reine Rechnung, ohne Seite prüfbar. */
(function (W) {
  'use strict';
  /* Schritte des Abends in Minuten; fall 1 bis 3 spielt sich in rund zwei Stunden, 4 bis 6 in rund zweieinhalb */
  function ablauf(fall, essen) {
    var a = fall > 3 ? [55, 55, 40] : [45, 45, 30], s = essen === 'pur' ? [['an', 10], ['tisch', 10], ['akt1', a[0]], ['zettel', 5], ['akt2', a[1]], ['pause', 10], ['akt3', a[2]], ['ende', 15]]
      : essen === 'buffet' ? [['an', 20], ['tisch', 10], ['akt1', a[0]], ['zettel', 5], ['pause', 15], ['akt2', a[1]], ['akt3', a[2]], ['ende', 20]]
      : [['an', 20], ['eins', 25], ['tisch', 10], ['akt1', a[0]], ['zettel', 5], ['zwei', 40], ['akt2', a[1]], ['drei', 20], ['akt3', a[2]], ['ende', 20]], t = 0;
    return s.map(function (x) { var r = { id: x[0], ab: t, dauer: x[1] }; t += x[1]; return r; });
  }
  /* Gebiet der Sprache: Englisch und Spanisch richten sich nach dem Browser, damit London nicht „1/16/2027“ liest */
  function gebiet(l, alle) { var g = { de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES' }[l] || l; (alle || []).some(function (n) { if (String(n).slice(0, 2).toLowerCase() === l && n.length > 2) { g = n; return true; } }); return g; }
  function zeit(l, g, h, m, kurz) {
    var mm = ('0' + m).slice(-2), zwoelf = /^en-(US|CA|AU|NZ|PH|IN)$/i.test(g) || /^es-(MX|CO|419|US|VE|PE|EC|GT|SV|HN|NI|DO|PR)$/i.test(g), h12 = h % 12 || 12;
    if (l === 'en') { if (!zwoelf && kurz) return h + ':' + mm; var am = zwoelf ? (h < 12 ? '\u00a0AM' : '\u00a0PM') : (h < 12 ? '\u00a0am' : '\u00a0pm'); return h12 + (m || kurz ? ':' + mm : '') + am; }
    if (l === 'fr') return h + '\u00a0h' + (m ? '\u00a0' + mm : '');
    if (l === 'es' && zwoelf) return h12 + ':' + mm + (h < 12 ? '\u00a0a.\u00a0m.' : '\u00a0p.\u00a0m.');
    if (l === 'es') return h + ':' + mm + (kurz ? '' : '\u00a0h');
    if (l === 'it') return kurz ? h + ':' + mm : 'ore\u00a0' + h + (m ? ':' + mm : '');
    return kurz ? h + ':' + mm : h + (m ? ':' + mm : '') + '\u00a0Uhr';
  }
  /* alles, was die Karten vom Tag brauchen; d = Date mit Uhrzeit des Beginns */
  function tag(l, g, d) {
    var f = function (o) { try { return new Intl.DateTimeFormat(g, o).format(d); } catch (e) { return new Intl.DateTimeFormat(l, o).format(d); } }, lang = f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), teile;
    try { teile = new Intl.DateTimeFormat(g, { weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(d); } catch (e) { teile = []; }
    var tele = teile.map(function (p) { return p.value.replace(/,/g, ' '); }).join('').replace(/\s+/g, ' ').trim(), nah = teile.map(function (p) { return p.value; }).join('');
    return { tag: gross1(lang), tagsatz: lang, tagnah: gross1(nah), tagtele: tele, tagkurz: f({ day: 'numeric', month: 'numeric', year: '2-digit' }), zeit: zeit(l, g, d.getHours(), d.getMinutes(), true).replace(/\u00a0/g, ' '), zeitlang: zeit(l, g, d.getHours(), d.getMinutes()), zeit24: d.getHours() + (d.getMinutes() ? ':' + ('0' + d.getMinutes()).slice(-2) : '') };
  }
  function gross1(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  /* sechs Mappen auf n Gäste: bis sechs hat jeder eine eigene zuerst, ab sieben teilen sich zwei eine */
  function mappe(nr, n) { return { mappe: nr % 6, mit: n > 6 ? (nr >= 6 ? nr - 6 : nr + 6 < n ? nr + 6 : -1) : -1 }; }
  /* Blätter des Drucksets: was darauf kommt, wie groß jedes Stück ist (Zehntelmillimeter) und wie es liegt */
  var REIHE = ['einladung', 'platz', 'menue', 'verdacht', 'urkunde', 'plan'];
  function boegen(teile, n, stil) {
    var liegt = stil === 1 || stil === 4, A = { einladung: [n, 2, liegt ? [1680, 1200] : [1200, 1680], liegt ? [1, 2] : [2, 1]], platz: [n, 6, [900, 880], [2, 3]], menue: [Math.ceil(n / 2), 2, [1200, 1680], [2, 1]], verdacht: [n, 4, [990, 1310], [2, 2]], urkunde: [4, 2, [1680, 1200], [1, 2]], plan: [1, 1, [1860, 2560], [1, 1]] }, aus = [];
    REIHE.forEach(function (art) { var a = A[art]; if (teile.indexOf(art) < 0) return; for (var i = 0; i < a[0]; i += a[1]) aus.push({ art: art, von: i, bis: Math.min(a[0], i + a[1]), masse: a[2], raster: a[3], quer: a[3][0] * a[2][0] > a[3][1] * a[2][1] }); });
    return aus;
  }
  W.TFZeit = { ablauf: ablauf, gebiet: gebiet, zeit: zeit, tag: tag, mappe: mappe, boegen: boegen, REIHE: REIHE };
})(typeof window === 'undefined' ? globalThis : window);
/* Krimiabend planen (tools/themen.py fest()): Aus Namen, Tag und Fall werden Einladungen, ein Ablauf mit Uhr, ein Druckset und ein Link je Gast.
   zeit.js (steht darüber in dieser Datei) rechnet Uhrzeiten und Mappen, karten.js zeichnet die Stücke, druck.js macht das PDF. Beide kommen erst, wenn sie gebraucht werden.
   Alle Angaben bleiben auf dem Gerät: der Entwurf im localStorage, die Einladung im Link hinter #e=. Diesen Teil schickt ein Browser nie an einen Server, und lp/zaehl.js zählt nur den Pfad. */
(() => {
  'use strict';
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], daten = $('#fest-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), Z = window.TFZeit, U = D.ui, l = D.l, ORT = document.currentScript.src.replace(/[^/]*$/, ''), form = $('.fe-form'), dform = $('#fe-druckform'), an = (e, t, f, o) => e && e.addEventListener(t, f, o);
  const G = Z.gebiet(l, navigator.languages), ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]), zwei = n => String(n).padStart(2, '0');
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Krimiabend', a, w || l]); } catch (e) {} }, einmal = {}, zaehlEinmal = (a, w) => { if (!einmal[a + w]) { einmal[a + w] = 1; zaehl(a, w); } };
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }, hin = e => e.scrollIntoView({ block: 'start', behavior: ruhig() ? 'auto' : 'smooth' });

  /* ---------- Angaben ---------- */
  const lies8 = d => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`, heute = new Date(); heute.setHours(0, 0, 0, 0);
  const samstag = () => { const d = new Date(heute); d.setDate(d.getDate() + (6 - d.getDay() + 7) % 7); while (d - heute < 9 * 864e5) d.setDate(d.getDate() + 7); return lies8(d); };   // gut eine Woche Vorlauf für die Einladungen
  const letter = /-(US|CA|MX|PH|CO|CL|VE|CR|GT|SV|DO|PR|PA|NI|HN)$/i.test(G) || (l === 'en' && !/-/.test(navigator.language || ''));
  /* Der Planer beginnt mit dem Fall aus der Nähe: Sachsen, Paris, Bologna, für britisches Englisch London, sonst Chicago 1924. Die zwanziger Jahre gehören in den USA zu den oft gesuchten Themen für solche Abende. */
  const HEIM = { de: 1, fr: 4, it: 5 }[l] || (/-(GB|IE|AU|NZ|ZA|IN)$/i.test(G) ? 2 : 3);
  const START = () => ({ fall: HEIM, tag: samstag(), zeit: '19:30', wirt: '', ort: '', gaeste: [], essen: 'gaenge', gang: ['', '', ''], buffet: '', losung: 0, papier: letter ? 'letter' : 'a4', ton: 'farbe', teile: Z.REIHE.slice() });
  let z = START(), gast = 0;
  const sichern = () => { try { localStorage.setItem('tf_fest', JSON.stringify(z)); } catch (e) {} };
  const holen = () => { try { const x = JSON.parse(localStorage.getItem('tf_fest')); if (x && x.fall >= 1 && x.fall <= 6 && Array.isArray(x.gaeste)) { z = Object.assign(START(), x); if (!/^\d{4}-\d\d-\d\d$/.test(z.tag) || new Date(z.tag + 'T12:00') < heute) z.tag = samstag(); return true; } } catch (e) {} };
  const wann = y => { const [j, m, t] = (y.tag || samstag()).split('-').map(Number), [h, n] = (y.zeit || '19:30').split(':').map(Number); return new Date(j, m - 1, t, h, n); };
  const namen = () => z.gaeste.length ? z.gaeste : U.probe;
  const speisen = y => { const a = D.ka.set.akte.map(x => ({ akt: x })), v = D.ka.menue[y.fall]; if (y.essen === 'pur') return a; if (y.essen === 'buffet') return [{ gang: D.dr.buffet, text: y.buffet.trim() || v.join(', ') }, ...a]; return [0, 1, 2].flatMap(i => [{ gang: D.dr.gang[i], text: y.gang[i].trim() || v[i] }, a[i]]); };
  /* alles, was karten.js für ein Stück wissen muss */
  const angaben = (y, g, nr) => {
    const m = Z.mappe(nr, g.length), d = wann(y), R = D.rollen[y.fall], uhr = ab => { const x = new Date(+d + ab * 6e4); return Z.zeit(l, G, x.getHours(), x.getMinutes(), true); };
    return Object.assign({ D: KD, stil: y.fall, fall: D.faelle[y.fall], nr, gast: g[nr] || '', gaeste: g, gastgeber: y.wirt || U.wirt_probe, ort: y.ort || U.ort_probe, losung: D.ka.losungen[y.losung % D.ka.losungen.length], rolle: R[m.mappe], teilt: m.mit >= 0 ? g[m.mit] : '', menue: speisen(y), qr: D.qr[y.fall],
      schritte: Z.ablauf(y.fall, y.essen).map(s => ({ zeit: uhr(s.ab), name: D.ab.s[s.id][0], text: D.ab.s[s.id][1], akt: /^akt/.test(s.id) })), mappen: g.map((x, i) => [x, R[Z.mappe(i, g.length).mappe][0]]) }, Z.tag(l, G, d));
  };
  const KD = Object.assign({ l, faelle: D.faelle, plan: D.plan, gang: D.dr.gang, buffet: D.dr.buffet }, D.ka);

  /* ---------- Zeichner nachladen ---------- */
  const skript = (n, v) => new Promise((f, w) => { const s = neu('script'); s.src = ORT + n + '?v=' + v; s.onload = f; s.onerror = () => { s.remove(); w(new Error(n)); }; document.head.append(s); });
  const bild = n => new Promise((f, w) => { const K = window.TFKarten; if (K.B[n]) return f(); const i = new Image(); i.onload = () => { K.B[n] = i; f(); }; i.onerror = w; i.src = `${ORT}bild/${n}.webp`; });
  let kern; const da = {};
  const bereit = (n, weiss) => {   // Zeichner, Schriften und Bilder für einen Stil
    kern = kern || skript('karten.js', D.v[0]).then(() => bild('korn')).catch(e => { kern = null; throw e; });
    const k = n + (weiss ? 'w' : ''); return da[k] = da[k] || kern.then(() => { const K = window.TFKarten, S = K.stile[n]; return Promise.all([...S.bilder.map(bild), ...(weiss && n === 5 ? [bild('hof')] : []), ...[...S.schriften, 'alt', 'hand', 'type'].flatMap(f => ['400', '700', 'italic 400'].map(a => document.fonts.load(`${a} 40px "${K.FAM[f]}"`, 'Aäé')))]); }).then(() => window.TFKarten).catch(e => { delete da[k]; throw e; });
  };
  const male = (c, art, w, o) => {   // ein Stück auf eine Leinwand, so scharf, wie sie auf dem Schirm steht
    const K = window.TFKarten, S = art === 'einladung' ? K.stile[w.stil] : K.teile[art], b = Math.min(S.b, Math.round((c.clientWidth || 320) * Math.max(2, window.devicePixelRatio || 1))), f = b / S.b, h = Math.round(S.h * f);
    if (c.width !== b || c.height !== h) { c.width = b; c.height = h; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, b, h); x.imageSmoothingQuality = 'high'; x.scale(f, f); S.male(x, w.D, w, o || {});
  };

  /* ---------- Einladung am Planer ---------- */
  const schau = $('.fe-karte'), wand = $('canvas', schau), wer = $('.fe-wer b'); let nah = false, dran = 0, gemalt = '';
  const zeigeKarte = (wie) => {
    const g = namen(); gast = Math.max(0, Math.min(gast, g.length - 1)); const w = angaben(z, g, gast); wer.textContent = w.gast; wand.setAttribute('aria-label', setze(U.bild, { name: w.gast, stil: U.stile[z.fall] })); $('.fe-muster').hidden = !!z.gaeste.length; $('.fe-losung').hidden = z.fall !== 3; $$('.fe-wer button').forEach(b => b.disabled = g.length < 2);
    if (!nah) return; const lauf = ++dran, n = z.fall;
    bereit(n).then(() => {
      if (lauf !== dran) return; const quer = n === 1 || n === 4, mal = () => { schau.classList.toggle('quer', quer); male(wand, 'einladung', w); schau.classList.add('da'); };
      if (!wie || !gemalt || ruhig() || !schau.animate) { mal(); gemalt = n + w.gast; return; }
      gemalt = n + w.gast; const s = wie < 0 ? -1 : 1, weg = wie === 9 ? [{ transform: 'none', opacity: 1 }, { transform: 'rotateY(88deg)', opacity: 1 }] : [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-s * 46}%) rotate(${-s * 7}deg)`, opacity: 0 }], her = wie === 9 ? [{ transform: 'rotateY(-88deg)' }, { transform: 'none' }] : [{ transform: `translateX(${s * 40}%) rotate(${s * 6}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }];
      schau.animate(weg, { duration: 170, easing: 'ease-in' }).onfinish = () => { if (lauf !== dran) return; mal(); schau.animate(her, { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
    }).catch(() => schau.classList.add('fehlt'));
  };

  /* ---------- Gästeliste ---------- */
  const ol = $('.fe-gaeste ol'), meld = $('.fe-gaeste .fe-meld'), dazu = $('.fe-dazu'); let zeilen = [];
  const sammeln = () => { zeilen = $$('input', ol).map(i => i.value.trim().replace(/\s+/g, ' ')); z.gaeste = zeilen.filter(Boolean); };
  const mappen = () => { const R = D.rollen[z.fall]; let n = 0; $$('li', ol).forEach((li, i) => { const x = zeilen[i], m = x && Z.mappe(n++, z.gaeste.length); $('small', li).textContent = x ? setze(U.mappe, { mappe: R[m.mappe][0] }) : ''; $('.fe-x', li).setAttribute('aria-label', setze(U.weg, { name: x || String(i + 1) })); }); dazu.hidden = zeilen.length >= 12; };
  const zeile = v => {
    const li = neu('li'), i = neu('input'), k = neu('button', 'fe-x', '×'), n = ol.children.length; i.type = 'text'; i.maxLength = 20; i.autocapitalize = 'words'; i.spellcheck = false; i.enterKeyHint = 'next'; i.value = v || ''; i.placeholder = U.probe[n] || U.neu; i.setAttribute('aria-label', U.neu + ' ' + (n + 1)); k.type = 'button'; li.append(i, neu('small'), k); ol.append(li);
    const stelle = () => $$('li', ol).indexOf(li), index = () => zeilen.slice(0, stelle()).filter(Boolean).length;
    an(i, 'input', () => { sammeln(); if (z.gaeste.length === 1) zaehlEinmal('Name'); gast = index(); meld.textContent = ''; mappen(); alles(); });
    an(i, 'focus', () => { if (i.value.trim() && gast !== index()) { gast = index(); zeigeKarte(1); } });
    an(i, 'keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const w = li.nextElementSibling; if (w) $('input', w).focus(); else if (ol.children.length < 12) zeile().focus(); else i.blur(); });
    an(k, 'click', () => { const s = stelle(), w = li.nextElementSibling || li.previousElementSibling; if (ol.children.length > 2) li.remove(); else i.value = ''; $$('input', ol).forEach((x, j) => { x.placeholder = U.probe[j] || U.neu; x.setAttribute('aria-label', U.neu + ' ' + (j + 1)); }); sammeln(); gast = Math.min(gast, Math.max(0, z.gaeste.length - 1)); mappen(); alles(); if (w && s >= 0) $('input', w).focus({ preventScroll: true }); });
    return i;
  };
  const liste = () => { ol.replaceChildren(); const n = Math.max(6, z.gaeste.length); for (let i = 0; i < n; i++) zeile(z.gaeste[i]); sammeln(); mappen(); };

  /* ---------- Ablauf und Taschenuhr ---------- */
  const zeit = $('.fe-zeit'), ab = $('.fe-liste'), dreh = $('.fe-dreh input'), jetzt = $('.fe-jetzt'), std = $('.fe-std'), min = $('.fe-min'), bogen = $('.fe-bogen'); let plan = [], stand = -1, start = 0;
  const uhrzeit = (m, kurz) => Z.zeit(l, G, Math.floor(m / 60) % 24, m % 60, kurz);
  const stelle = (m, kurz) => {   // Zeiger auf Minute m des Abends, die Teile des Abends heben sich mit
    const s = plan.reduce((a, x, i) => x.ab <= m ? i : a, 0), t = start + m; min.style.transform = `rotate(${t * 6}deg)`; std.style.transform = `rotate(${t / 2}deg)`; $('b', jetzt).textContent = uhrzeit(t); $('span', jetzt).textContent = D.ab.s[plan[s].id][0]; dreh.setAttribute('aria-valuetext', `${uhrzeit(t)}, ${D.ab.s[plan[s].id][0]}`); if (+dreh.value !== m) dreh.value = m;
    if (s === stand && !kurz) return; stand = s; $$('li', ab).forEach((li, i) => li.classList.toggle('an', i === s)); $$('path', bogen).forEach((p, i) => p.classList.toggle('an', i === s));
  };
  const zeigeAblauf = () => {
    const d = wann(z); start = d.getHours() * 60 + d.getMinutes(); plan = Z.ablauf(z.fall, z.essen); const ende = plan[plan.length - 1].ab + plan[plan.length - 1].dauer;
    ab.replaceChildren(...plan.map(s => { const li = neu('li', /^akt/.test(s.id) ? 'fe-spiel' : ''), p = neu('p', 'fe-wann'), k = neu('button', '', D.ab.s[s.id][0]), h = neu('h3'); k.type = 'button'; li.dataset.s = s.id; p.append(neu('time', '', uhrzeit(start + s.ab, true)), neu('span', '', setze(D.ab.min, { n: s.dauer }))); h.append(k); an(k, 'click', () => { stelle(s.ab); zaehlEinmal('Uhr'); }); li.append(p, h, neu('p', '', D.ab.s[s.id][1])); return li; }));
    $('.fe-ende').textContent = setze(D.ab.ende, { zeit: uhrzeit(start + ende) }); dreh.max = ende;
    const NS = 'http://www.w3.org/2000/svg', r = 55, pt = m => { const w = (start + m) / 2 * Math.PI / 180; return `${(Math.sin(w) * r).toFixed(2)} ${(-Math.cos(w) * r).toFixed(2)}`; };
    bogen.replaceChildren(...plan.map(s => { const p = document.createElementNS(NS, 'path'), e = s.ab + s.dauer - 1.4; p.setAttribute('d', `M${pt(s.ab + .4)}A${r} ${r} 0 0 1 ${pt(e)}`); p.setAttribute('class', /^akt/.test(s.id) ? 'fe-spiel' : /^(eins|zwei|drei)$/.test(s.id) ? 'fe-essen' : ''); an(p, 'click', () => stelle(s.ab)); return p; }));
    zeit.classList.add('lebt'); stand = -1; stelle(Math.min(+dreh.value, ende), true); $('li.an', ab) || stelle(0, true);
  };
  if (zeit) {
    an(dreh, 'input', () => { stelle(+dreh.value); zaehlEinmal('Uhr'); });
    /* am Zeiger drehen: eine Runde ist eine Stunde */
    const uhr = $('.fe-uhr'); let alt = null, m = 0; const winkel = e => { const r = $('svg', uhr).getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI; };
    an(uhr, 'pointerdown', e => { if (e.button) return; alt = winkel(e); m = +dreh.value; uhr.setPointerCapture(e.pointerId); uhr.classList.add('zieht'); }); an(uhr, 'pointermove', e => { if (alt === null) return; const w = winkel(e); let d = w - alt; if (d > 180) d -= 360; if (d < -180) d += 360; alt = w; m = Math.max(0, Math.min(+dreh.max, m + d / 6)); if (Math.round(m) !== +dreh.value) { dreh.value = Math.round(m); stelle(Math.round(m)); zaehlEinmal('Uhr'); } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => an(uhr, t, () => { alt = null; uhr.classList.remove('zieht'); }));
    /* neben der Liste dreht sich die Uhr beim Lesen mit */
    let warte = 0; an(window, 'scroll', () => { if (warte || alt !== null || innerWidth < 960) return; warte = requestAnimationFrame(() => { warte = 0; const y = innerHeight * .46, li = $$('li', ab), r = ab.getBoundingClientRect(); if (r.top > y || r.bottom < y) return; const i = li.findIndex(x => x.getBoundingClientRect().bottom > y); if (i >= 0 && i !== stand) stelle(plan[i].ab); }); }, { passive: true });
  }

  /* ---------- Druckset ---------- */
  const druck = $('.fe-druck'), stuecke = $$('.fe-stuecke li'), speise = $('.fe-speise div'), sagt = $('.fe-stand'), danach = $('.fe-danach'); let setNah = false, setLauf = 0, datei = null;
  const zeigeSpeisen = () => {
    const pur = z.essen === 'pur', v = D.ka.menue[z.fall]; $('.fe-speise').hidden = pur; $('[data-t=menue]').hidden = pur; if (pur) return; const art = z.essen + speise.childElementCount;
    if (speise.dataset.art !== z.essen) { speise.dataset.art = z.essen; const feld = (t, wert, setz) => { const la = neu('label', '', t), i = neu(z.essen === 'buffet' ? 'textarea' : 'input'); if (z.essen === 'buffet') i.rows = 3; else i.type = 'text'; i.maxLength = z.essen === 'buffet' ? 160 : 60; i.value = wert; an(i, 'input', () => { setz(i.value); sichern(); zeigeSet(); }); la.append(i); return la; }; speise.replaceChildren(...(z.essen === 'buffet' ? [feld(D.dr.buffet, z.buffet, x => z.buffet = x)] : D.dr.gang.map((t, i) => feld(t, z.gang[i], x => z.gang[i] = x)))); }
    $$('input,textarea', speise).forEach((i, n) => i.placeholder = z.essen === 'buffet' ? v.join(', ') : v[n]); $('.fe-vorschlag').textContent = setze(D.dr.vorschlag, { jahr: D.jahr[z.fall] });
  };
  const teile = () => z.teile.filter(t => t !== 'menue' || z.essen !== 'pur');
  const boegen = () => Z.boegen(teile(), Math.max(2, namen().length), z.fall);
  let setUhr = 0; const zeigeSet = () => {
    const n = boegen().length; if (!dform.dataset.laeuft) { sagt.textContent = n ? setze(D.dr.seiten, { n }) : D.dr.nichts; danach.hidden = true; datei = null; } stuecke.forEach(li => li.classList.toggle('aus', !$('input', li).checked)); for (const li of stuecke) $('.fe-stueck', li).dataset.quer = li.dataset.t === 'urkunde' || (li.dataset.t === 'einladung' && (z.fall === 1 || z.fall === 4)) ? 1 : ''; if (!setNah) return; clearTimeout(setUhr);
    setUhr = setTimeout(() => { const lauf = ++setLauf, weiss = z.ton === 'weiss'; bereit(z.fall, weiss).then(async () => { const g = namen(); for (const li of stuecke) { if (lauf !== setLauf) return; if (li.hidden) continue; const art = li.dataset.t, f = $('.fe-stueck', li); let c = $('canvas', f); if (!c) { c = neu('canvas'); f.append(c); } male(c, art, angaben(z, g, art === 'urkunde' ? 0 : Math.min(gast, g.length - 1)), { weiss }); f.classList.add('da'); await new Promise(r => setTimeout(r, 0)); } }).catch(() => {}); }, 160);
  };
  const fehlt = () => { if (z.gaeste.length < 2) return [$('input', ol), D.dr.erst]; if (!z.wirt) return [form.wirt, D.dr.erst_wirt]; if (!z.ort) return [form.ort, D.dr.erst_ort]; };
  stuecke.forEach(li => an($('input', li), 'change', () => { z.teile = stuecke.filter(x => $('input', x).checked).map(x => x.dataset.t); sichern(); zeigeSet(); }));
  an(dform, 'change', e => { if (e.target.name === 'papier' || e.target.name === 'ton') { z[e.target.name] = e.target.value; sichern(); zeigeSet(); } });
  an(dform, 'submit', async e => {
    e.preventDefault(); if (dform.dataset.laeuft) return; const f = fehlt(), b = boegen(); if (f) { sagt.textContent = f[1]; hin($('.fe-blatt')); setTimeout(() => { f[0].focus({ preventScroll: true }); const m = $('.fe-gaeste .fe-meld'); m.textContent = f[1]; }, ruhig() ? 0 : 700); return; } if (!b.length) { sagt.textContent = D.dr.nichts; return; }
    dform.dataset.laeuft = 1; const k = $('button[type=submit]', dform), y = JSON.parse(JSON.stringify(z)), g = y.gaeste, weiss = y.ton === 'weiss'; k.setAttribute('aria-disabled', 'true'); danach.hidden = true; sagt.textContent = setze(D.dr.laeuft, { i: 1, n: b.length });
    try {
      await bereit(y.fall, weiss); if (!window.TFFestDruck) await skript('druck.js', D.v[1]); const text = { platz: D.dr.falten, verdacht: D.dr.falten, plan: '' };
      const blob = await window.TFFestDruck.pdf(b, y.papier, (art, i) => angaben(y, g, i), (art, i) => (setze(D.dr.blatt, { i, was: D.dr.teile[art][0] }) + (l === 'fr' ? '\u00a0. ' : '. ') + (art in text ? text[art] : D.dr.schneiden)).replace(/\u00a0\. /, '. ').trim(), { weiss }, `${D.dr.datei}: ${y.wirt}`, l, (i, n) => sagt.textContent = setze(D.dr.laeuft, { i, n }));
      const name = `${D.dr.datei}-${y.wirt}`.normalize('NFC').replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/-+$/, '') + '.pdf', a = $('a', danach); if (a.dataset.url) URL.revokeObjectURL(a.dataset.url); a.href = a.dataset.url = URL.createObjectURL(blob); a.download = name; datei = new File([blob], name, { type: 'application/pdf' }); $('.fe-teilen').hidden = !(navigator.canShare && navigator.canShare({ files: [datei] })); danach.hidden = false; a.click(); sagt.textContent = setze(D.dr.fertig, { n: b.length }); zaehl('PDF', `${y.papier} ${y.fall}`);
    } catch (e2) { sagt.textContent = D.dr.fehler; zaehl('PDF misslungen'); }
    k.removeAttribute('aria-disabled'); delete dform.dataset.laeuft;
  });
  an($('.fe-teilen'), 'click', () => { if (datei) navigator.share({ files: [datei], title: D.dr.datei }).catch(() => {}); });

  /* ---------- Links ---------- */
  const ADRESSE = location.origin + location.pathname, packe = x => { let s = ''; new TextEncoder().encode(JSON.stringify(x)).forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '.').replace(/=+$/, '') + 'e'; };   // das e am Ende verrät einen abgeschnittenen Link
  const packeaus = t => { if (!/^[\w.-]+e$/.test(t)) return null; const s = atob(t.slice(0, -1).replace(/-/g, '+').replace(/\./g, '/')), x = JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); return Array.isArray(x) && x[0] === 1 && x[1] >= 1 && x[1] <= 6 && Array.isArray(x[8]) && x[8][x[7]] ? { fall: x[1], tag: String(x[2]), zeit: String(x[3]), wirt: String(x[4]).slice(0, 24), ort: String(x[5]).slice(0, 48), losung: x[6] | 0, nr: x[7] | 0, essen: ['gaenge', 'buffet', 'pur'][x[9]] || 'gaenge', gaeste: x[8].slice(0, 12).map(n => String(n).slice(0, 20)), gang: ['', '', ''], buffet: '' } : null; };
  const link = i => `${ADRESSE}#e=${packe([1, z.fall, z.tag, z.zeit, z.wirt, z.ort, z.losung, i, z.gaeste, ['gaenge', 'buffet', 'pur'].indexOf(z.essen)])}`, links = $('.fe-links'), lmeld = $('.fe-link .fe-meld'), hw = $('.fe-handy canvas'); let handyNah = false;
  const kopiere = async (t, wo) => { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = neu('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (e2) {} a.remove(); } if (ok) return true; const f = neu('textarea', 'fe-feld'); f.readOnly = true; f.rows = 4; f.value = t; wo.replaceChildren(f); f.focus({ preventScroll: true }); f.select(); return false; };
  const zeigeLinks = () => {
    const g = z.gaeste, fertig = g.length && z.wirt && z.ort; $('.fe-link .fe-leer').hidden = !!fertig; $('.fe-link .fe-leer').textContent = g.length ? (z.wirt ? D.dr.erst_ort : D.dr.erst_wirt) : D.li.leer; lmeld.textContent = '';
    links.replaceChildren(...(fertig ? g.map((n, i) => { const li = neu('li'), b = neu('b', '', n), p = neu('p'), text = setze(D.li.text, { name: n }), k = neu('button', '', D.li.kopieren), a = neu('a', '', D.li.ansehen); k.type = 'button'; const teil = navigator.share && neu('button', '', D.li.teilen); if (teil) { teil.type = 'button'; an(teil, 'click', () => { zaehl('Link geteilt'); navigator.share({ text, url: link(i) }).catch(() => {}); }); p.append(teil); }
      an(k, 'click', async () => { zaehl('Link kopiert'); if (await kopiere(`${text} ${link(i)}`, lmeld)) { $$('button.ok', links).forEach(x => { x.classList.remove('ok'); x.textContent = D.li.kopieren; }); k.classList.add('ok'); k.textContent = D.li.kopiert; lmeld.textContent = `${n}: ${D.li.kopiert}`; } }); a.href = link(i); a.target = '_blank'; a.rel = 'noopener'; [k, a, teil].forEach(x => x && x.setAttribute('aria-label', `${x.textContent}: ${n}`)); p.append(k, a); li.append(b, p); an(li, 'pointerenter', () => { if (gast !== i) { gast = i; handy(); } }); return li; }) : []));
    handy();
  };
  const handy = () => { if (handyNah) bereit(z.fall).then(() => { hw.parentNode.classList.toggle('quer', z.fall === 1 || z.fall === 4); male(hw, 'einladung', angaben(z, namen(), Math.min(gast, namen().length - 1))); }).catch(() => {}); };

  /* ---------- alles zusammen ---------- */
  let faellig = 0; const alles = wie => { sichern(); if (faellig) { if (wie) faelligWie = wie; return; } faelligWie = wie; faellig = requestAnimationFrame(() => { faellig = 0; zeigeKarte(faelligWie); zeigeAblauf(); zeigeSpeisen(); zeigeSet(); zeigeLinks(); mappen(); $$('a[href*="/g/?lang="]').forEach(a => { a.href = a.getAttribute('href').replace(/&f=fall\d|$/, '&f=fall' + z.fall).replace(/(&f=fall\d)&f=fall\d$/, '$1'); }); }); }; let faelligWie;
  const fuelle = () => { form.elements.fall.value = z.fall; form.tag.min = lies8(heute); form.tag.value = z.tag; form.zeit.value = z.zeit; form.wirt.value = z.wirt; form.ort.value = z.ort; form.elements.essen.value = z.essen; dform.elements.papier.value = z.papier; dform.elements.ton.value = z.ton; stuecke.forEach(li => $('input', li).checked = z.teile.includes(li.dataset.t)); speise.dataset.art = ''; liste(); mittig(); };
  /* Am Handy liegen die sechs Fälle in einer Reihe zum Wischen: den gewählten in die Mitte holen */
  const mittig = () => { const r = $('.fe-faelle>div'), f = $(`.fe-fall[data-n="${z.fall}"]`), a = r.getBoundingClientRect(), b = f.getBoundingClientRect(); r.scrollLeft += b.left - a.left - (a.width - b.width) / 2; };
  const planer = () => {
    holen(); fuelle(); alles();
    an(form, 'submit', e => e.preventDefault());
    an(form, 'input', e => { const n = e.target.name; if (n === 'fall') { z.fall = +e.target.value; zaehl('Fall', String(z.fall)); alles(9); } else if (n === 'essen') { z.essen = e.target.value; alles(); } else if (n === 'wirt' || n === 'ort') { z[n] = e.target.value.trim(); alles(); } else if ((n === 'tag' || n === 'zeit') && e.target.value) { z[n] = e.target.value; alles(); } });
    an(form.tag, 'change', () => { if (!form.tag.value || new Date(form.tag.value + 'T12:00') < heute) { form.tag.value = z.tag = samstag(); alles(); } }); an(form.zeit, 'change', () => { if (!form.zeit.value) { form.zeit.value = z.zeit = '19:30'; alles(); } });
    an(dazu, 'click', () => { if (ol.children.length < 12) { const i = zeile(); sammeln(); mappen(); i.focus({ preventScroll: true }); if (ol.children.length === 12) meld.textContent = U.voll; } });
    an($('.fe-leeren'), 'click', () => { try { localStorage.removeItem('tf_fest'); } catch (e) {} z = START(); gast = 0; fuelle(); alles(9); try { localStorage.removeItem('tf_fest'); } catch (e) {} });
    $$('.fe-wer button').forEach(b => an(b, 'click', () => { const n = namen().length; gast = (gast + +b.dataset.g + n) % n; zeigeKarte(+b.dataset.g); zeigeSet(); handy(); }));
    an($('.fe-losung'), 'click', () => { z.losung = (z.losung + 1) % D.ka.losungen.length; alles(); });
    $$('.fe-nimm').forEach(a => an(a, 'click', () => { z.fall = +a.dataset.n; form.elements.fall.value = z.fall; mittig(); zaehl('Fall', String(z.fall)); alles(9); }));
    const wache = (e, f, rand) => { if (!('IntersectionObserver' in window)) return f(); const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: rand }); o.observe(e); };
    wache($('.fe-plan'), () => { nah = true; zeigeKarte(); }, '700px 0px'); wache(druck, () => { setNah = true; zeigeSet(); }, '500px 0px'); wache($('.fe-handy'), () => { handyNah = true; handy(); }, '400px 0px');
    let breite = innerWidth; an(window, 'resize', () => { if (Math.abs(innerWidth - breite) < 40) return; breite = innerWidth; zeigeKarte(); zeigeSet(); handy(); });
  };

  /* ---------- Ansicht für den Gast ---------- */
  const empfang = $('#einladung'), gc = $('.fe-vorn canvas', empfang), gmeld = $('.fe-meld', empfang); let eigene = false;
  const empfange = () => {
    if (!/^#e=/.test(location.hash)) { if (!empfang.hidden) { empfang.hidden = true; document.documentElement.classList.remove('fe-fuer-gast'); scrollTo(0, 0); } if (!eigene) { eigene = true; planer(); } return; }
    let y = null; try { y = packeaus(decodeURIComponent(location.hash.slice(3))); if (y && isNaN(wann(y))) y = null; } catch (e) {}
    document.documentElement.classList.add('fe-fuer-gast'); empfang.hidden = false; scrollTo(0, 0); $$('.langbar a,a[data-lang]').forEach(a => { a.hash = location.hash; }); const wende = $('.fe-wende', empfang), dann = $('.fe-dann', empfang), auf = $('.fe-auf', empfang); wende.classList.remove('offen'); gmeld.textContent = '';
    if (!y) { $('.fe-von', empfang).textContent = D.ga.kaputt; wende.hidden = true; auf.parentNode.hidden = true; dann.hidden = false; $$('dl,p:not(.fe-mehr)', dann).forEach(x => x.hidden = true); $('.fe-worum', empfang).hidden = true; zaehl('Link kaputt'); return; }
    const w = angaben(y, y.gaeste, y.nr), quer = y.fall === 1 || y.fall === 4; $$('dl,p', dann).forEach(x => x.hidden = false); $('.fe-worum', empfang).hidden = false; wende.hidden = false; auf.parentNode.hidden = false; dann.hidden = true;
    $('.fe-von', empfang).textContent = setze(D.ga.von, { gastgeber: y.wirt }); const vorn = $('.fe-hinten b', empfang); vorn.textContent = w.gast; vorn.style.setProperty('--n', Math.max(4, w.gast.length));   // lange Namen kleiner, damit sie in einer Zeile bleiben
     wende.className = `fe-wende fe-a${y.fall}${quer ? ' quer' : ''}`; gc.setAttribute('aria-label', setze(U.bild, { name: w.gast, stil: U.stile[y.fall] }));
    const T = D.ka.stil[6]; $('dl', dann).replaceChildren(...[[T.wann, `${w.tag}, ${w.zeitlang}`], [T.wo, y.ort], [T.wer, y.wirt]].map(([a, b]) => { const d = neu('div'); d.append(neu('dt', '', a), neu('dd', '', b)); return d; })); $('.fe-worum', empfang).href = D.weg[y.fall];
    const fertig = bereit(y.fall).then(() => male(gc, 'einladung', w)); zaehl('angekommen', String(y.fall));
    auf.onclick = async () => { auf.setAttribute('aria-disabled', 'true'); try { await fertig; } catch (e) { wende.hidden = true; } auf.removeAttribute('aria-disabled'); wende.classList.add('offen'); auf.parentNode.hidden = true; dann.hidden = false; zaehl('umgedreht', String(y.fall)); };
    wende.onclick = () => { if (!auf.parentNode.hidden) auf.click(); };
    $('.fe-dabei', empfang).onclick = async () => { zaehl('Ich komme'); const t = setze(D.ga.dabei_text, { tag: w.tagnah, zeit: w.zeitlang }); if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } if (await kopiere(t, gmeld)) gmeld.textContent = `${D.li.kopiert}: ${t}`; };
    $('.fe-kal', empfang).onclick = () => { zaehl('Kalender'); const s = wann(y), a = Z.ablauf(y.fall, y.essen), e = new Date(+s + (a[a.length - 1].ab + a[a.length - 1].dauer) * 6e4), f = d => `${lies8(d).replace(/-/g, '')}T${zwei(d.getHours())}${zwei(d.getMinutes())}00`, sauber = x => x.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), falte = x => x.replace(/(.{60})(?=.)/gu, '$1\r\n ');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Truth Files//Krimiabend//' + l.toUpperCase(), 'BEGIN:VEVENT', `UID:${f(s)}-${y.fall}-${y.nr}@truthfiles.app`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(s)}`, `DTEND:${f(e)}`, 'SUMMARY:' + sauber(setze(D.ga.kal_titel, { fall: w.fall })), 'LOCATION:' + sauber(y.ort), 'DESCRIPTION:' + sauber(D.ga.kal_text), 'END:VEVENT', 'END:VCALENDAR'].map(falte).join('\r\n') + '\r\n', k = neu('a'); k.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })); k.download = D.dr.datei + '.ics'; document.body.append(k); k.click(); k.remove(); setTimeout(() => URL.revokeObjectURL(k.href), 6e4); };
  };
  an(window, 'hashchange', empfange); an($('.fe-selbst', empfang), 'click', e => { e.preventDefault(); history.pushState(null, '', location.pathname); empfange(); hin($('.fe-plan')); });
  empfange();
})();
