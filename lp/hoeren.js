/* Hörübungen (tools/themen.py hoeren()): Aussage hören, Fragen beantworten, Protokoll berichtigen, Text nachlesen, am Ende das Schlussrätsel.
   Aufgaben und Zeiten kommen aus src/hoeren/<Tonsprache>.json und stehen als Daten in der Seite. Der Stand bleibt im Browser (tf_hoeren_<Tonsprache>). */
(() => {
'use strict';
const W = document.querySelector('.hoerraum'); if (!W) return;
const D = JSON.parse(document.getElementById('hoeren-daten').textContent), U = D.ui, R = D.r, l = document.documentElement.lang, LS = 'tf_hoeren_' + D.ton;
const q = (s, e = W) => e.querySelector(s), qa = (s, e = W) => [...e.querySelectorAll(s)];
const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
const knopf = (k, x, f) => { const b = el('button', k, x); b.type = 'button'; b.addEventListener('click', f); return b; };
const setze = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, breit = matchMedia('(min-width:880px),(min-width:640px) and (max-height:480px)');
const zaehl = (a, n) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Hörübungen', a, n]); } catch (e) {} };
const teilWort = w => w.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u).slice(1);   // Zeichen davor, Wort, Zeichen danach

/* ---------- Stand ---------- */
let S = {};
try { const x = JSON.parse(localStorage.getItem(LS)); if (x && typeof x === 'object') S = x; } catch (e) {}
const stand = p => S[p.id];
const speicherNot = (() => { let e = null; return ok => { if (ok) { if (e) e.hidden = true; return; } if (!e) { const T = {"de": "Dein Fortschritt ist gerade nur in diesem Fenster gespeichert. Lass die Seite offen, bis das Speichern wieder klappt.", "en": "Right now your progress is only kept in this window. Keep the page open until saving works again.", "fr": "Pour l’instant, ta progression n’est gardée que dans cette fenêtre. Laisse la page ouverte jusqu’à ce que l’enregistrement fonctionne à nouveau.", "it": "Per ora i tuoi progressi restano solo in questa finestra. Tieni aperta la pagina finché il salvataggio non torna a funzionare.", "es": "Ahora mismo tu progreso solo se guarda en esta ventana. Deja la página abierta hasta que se pueda volver a guardar."}; e = document.createElement('p'); e.setAttribute('role', 'status'); e.lang = T[document.documentElement.lang] ? document.documentElement.lang : 'en'; e.textContent = T[e.lang]; e.style.cssText = 'position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483647;margin:0 auto;max-width:560px;padding:12px 16px;border-radius:12px;background:#2a1414;color:#fbe9d0;border:1px solid #e8c27a;font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0008'; document.body.append(e); } e.hidden = false; }; })();
const merke = () => { try { localStorage.setItem(LS, JSON.stringify(S)); speicherNot(true); } catch (e) { speicherNot(false); } };

const P = D.reihe.map(id => ({id, ...D.leute[id], a: document.getElementById(id), kopf: q(`.hleute [data-z="${id}"]`)}));
P.forEach(p => { p.fig = q(`.hkarte[data-z="${p.id}"]`); q('.htisch').append(p.fig); });
{ const nr = (a, n) => [...new Set(Array.isArray(a) ? a : [])].filter(x => Number.isInteger(x) && x >= 0 && x < n);   // alter Stand passt auch dann noch, wenn sich die Aufgaben ändern
  P.forEach(p => { const s = S[p.id] || {}; S[p.id] = {...s, f: nr(s.f, p.fragen.length), p: nr(s.p, p.fehler.length)}; }); }
const geloest = p => stand(p).p.length >= p.fehler.length;
let A = null, reiter = 0;   // aktueller Zeuge, offener Reiter

/* ---------- Ton ---------- */
const ton = new Audio(); ton.preload = 'none'; ton.preservesPitch = true;
let bis = null, tempo = 1, geladen = '', lauf = 0;
const pfad = p => `${R}lp/hoeren/${D.ton}/${p.id}.mp3`;
let blobUrl = '', folge = 0;
function lade(p, u) { const alt = blobUrl; blobUrl = u || ''; ton.src = u || pfad(p); geladen = p.id; ton.defaultPlaybackRate = ton.playbackRate = tempo; if (alt && alt !== u) URL.revokeObjectURL(alt); }
const metadaten = () => new Promise((f, w) => { const ok = () => { weg(); f(); }, nein = () => { weg(); w(new Error('ton')); }, leer = () => { weg(); f(); }, weg = () => { ton.removeEventListener('loadedmetadata', ok); ton.removeEventListener('error', nein); ton.removeEventListener('emptied', leer); }; ton.addEventListener('loadedmetadata', ok); ton.addEventListener('error', nein); ton.addEventListener('emptied', leer); });
/* Springen geht erst, wenn der Browser die Länge kennt. Kann der Server keine Teilstücke liefern, wird die ganze Datei geholt. */
async function springe(p, t) {
  const nr = ++folge, alt = () => nr !== folge || geladen !== p.id;
  if (ton.readyState < 1) await metadaten();
  if (alt()) return;
  if (t > .1 && !(ton.seekable.length && ton.seekable.end(ton.seekable.length - 1) > t)) {
    const lief = !ton.paused; ton.pause(); const a = await fetch(pfad(p)); if (!a.ok) throw new Error(a.status); const b = await a.blob(); if (alt()) return;
    lade(p, URL.createObjectURL(b)); if (lief) ton.play().catch(panne); await metadaten(); if (alt()) return;
  }
  ton.currentTime = t;
}
function spiele(von, ende) {
  const p = A, neu = geladen !== p.id; if (neu) lade(p);
  bis = ende == null ? null : ende; warnung(false); belebe();
  if (von != null && (neu ? von > .1 : true)) { ziel = von; springe(p, von).then(() => { ziel = null; }).catch(panne); }
  ton.play().catch(e => { if (e.name !== 'AbortError') panne(); });
}
let ziel = null;   // wohin gerade gesprungen wird, damit nichts zurückspringt
const halt = () => { ton.pause(); };
function panne() { halt(); warnung(true); }
const wo = () => ziel != null ? ziel : geladen === A.id ? ton.currentTime : 0;
const stueck = t => { let n = 0; A.teile.forEach((x, i) => { if (t >= x.t - .75) n = i; }); return n; };
function takt() { lauf = 0; zeige(); if (!ton.paused) lauf = requestAnimationFrame(takt); }
function zeige() {
  const t = wo(), n = stueck(t), x = A.teile[n], an = !ton.paused;
  if (bis != null && an && ziel == null && t >= bis) { bis = null; halt(); return; }
  regler.value = t; draht.style.setProperty('--p', t / A.dauer * 100 + '%'); const z = Math.floor(t); if (z !== zeit.z) { zeit.z = z; zeit.textContent = `${Math.floor(z / 60)}:${String(z % 60).padStart(2, '0')}`; regler.setAttribute('aria-valuetext', zeit.textContent); }
  if (frage.n !== A.id + n) { frage.n = A.id + n; frage.textContent = x.q; }
  const dran = an || t > .1 ? n : -1;
  A.stuecke.forEach((s, i) => s.forEach(e => e.classList.toggle('jetzt', an && i === dran)));
  if (reiter === 2) { let k = -1; if (an) x.z.forEach((s, i) => { if (t >= s - .04) k = i; }); if (t > x.t + x.d + .3) k = -1; A.worte.forEach((w, i) => w.forEach((e, j) => e.classList.toggle('an', i === n && j === k))); }
}
ton.addEventListener('playing', () => { const p = A; if (!p || geladen !== p.id || stand(p).g) return; stand(p).g = 1; merke(); zaehl('gehört', p.id); });
ton.addEventListener('play', () => { W.classList.add('spricht'); spielKnopf(); if (!lauf) takt(); });
for (const e of ['pause', 'ended']) ton.addEventListener(e, () => { W.classList.remove('spricht'); spielKnopf(); zeige(); });
ton.addEventListener('ended', () => { bis = null; ton.currentTime = 0; zeige(); });
ton.addEventListener('timeupdate', () => { if (document.hidden) zeige(); });
ton.addEventListener('error', () => { if (ton.error && geladen) panne(); });

/* ---------- Bedienfeld ---------- */
const feld = q('.hspieler'), NS = 'http://www.w3.org/2000/svg';
const bild = (d, k) => { const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (k) s.setAttribute('class', k); p.setAttribute('d', d); s.append(p); return s; };
const fragezettel = el('p', 'hfrage'), frage = el('span'); fragezettel.lang = D.ton; fragezettel.append(el('b', '', 'Q.'), frage);
const leiste = el('div', 'hleiste'), abspielen = knopf('hplay', null, () => ton.paused ? spiele(ziel == null && geladen === A.id && ton.currentTime > .1 ? null : 0) : halt());
abspielen.append(bild('M6 3.5v17L20.5 12z', 'p1'), bild('M5.5 4h4.6v16H5.5zM13.9 4h4.6v16h-4.6z', 'p2'));
const spielKnopf = () => abspielen.setAttribute('aria-label', ton.paused ? U.play : U.pause);
const draht = el('div', 'hdraht'), regler = el('input'), zeit = el('span', 'hzeit');
regler.type = 'range'; regler.min = 0; regler.step = .1; regler.setAttribute('aria-label', U.pos); draht.append(regler);
regler.addEventListener('input', () => { bis = null; const t = +regler.value; if (geladen !== A.id) lade(A); if (ton.readyState < 1) ton.preload = 'auto'; ziel = t; zeige(); springe(A, t).then(() => { if (ziel === t) ziel = null; zeige(); }).catch(panne); });
regler.addEventListener('keydown', e => { const d = {ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2}[e.key]; if (d) { e.preventDefault(); regler.value = +regler.value + d; regler.dispatchEvent(new Event('input')); } });
const zurueck = knopf('hknopf', null, () => { bis = null; const t = Math.max(0, wo() - 5); if (geladen === A.id && ton.readyState) ton.currentTime = t; zeige(); }); zurueck.append(bild('M4 12a8 8 0 1 0 2.6-5.9M4 3.5v4.6h4.6'), '5'); zurueck.setAttribute('aria-label', U.rueck); zurueck.title = U.rueck;
const langsam = knopf('hknopf', l === 'en' ? '0.8×' : '0,8×', () => { tempo = tempo === 1 ? .8 : 1; ton.defaultPlaybackRate = ton.playbackRate = tempo; langsam.setAttribute('aria-pressed', tempo !== 1); }); langsam.setAttribute('aria-pressed', 'false'); langsam.setAttribute('aria-label', U.langsam); langsam.title = U.langsam;
leiste.append(abspielen, draht, zeit, zurueck, langsam);
const warn = el('p', 'hwarn', U.fehler); warn.hidden = true; warn.setAttribute('role', 'alert'); const warnung = an => { warn.hidden = !an; };
feld.append(fragezettel, leiste, warn);

/* ---------- Lebendes Bild: kommt erst beim ersten Abspielen, auf großen Schirmen auch in der Ruhe ---------- */
let lebt = false;
const jetzt = () => { if (geladen !== A.id || ziel != null) return null; const t = ton.currentTime, x = A.teile[stueck(t)]; return t < x.t - .02 || t > x.t + x.d + .25 ? null : {k: x.k, t: Math.max(0, t - x.t), l: !ton.paused && ton.readyState > 2, r: ton.playbackRate}; };
const figur = () => { try { window.tfLebend.an({ort: 'seite', img: q('img', A.fig), bild: A.id, lang: D.ton, jetzt}); } catch (e) {} };
function belebe() { if (lebt) return; lebt = true; const s = el('script'); s.type = 'module'; s.src = R + 'lp/lebend/lebend.js'; addEventListener('tflebend', figur, {once: true}); document.head.append(s); }
if (breit.matches && !(navigator.connection && navigator.connection.saveData)) addEventListener('load', () => (window.requestIdleCallback || setTimeout)(belebe, {timeout: 4000}));

/* ---------- Reiter ---------- */
const tafel = el('div', 'hreiter'); tafel.setAttribute('role', 'tablist');
const T = U.tabs.map((x, i) => { const b = knopf('', x, () => oeffne(i)); b.id = 'reiter' + i; b.setAttribute('role', 'tab'); tafel.append(b); return b; });
tafel.addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); oeffne((reiter + d + 3) % 3); T[reiter].focus(); } });
q('.hakte').prepend(tafel);
function oeffne(i, sprung) {
  reiter = i; zettelWeg();
  T.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  A.felder.forEach((f, n) => { f.hidden = n !== i; });
  zeige(); if (sprung) q('.hakte').scrollIntoView({block: 'start', behavior: ruhig ? 'auto' : 'smooth'});
}
const haken = () => { const s = stand(A); [s.f.length >= A.fragen.length, geloest(A)].forEach((ok, i) => { const h = q('.haken', T[i]); if (ok && !h) T[i].append(el('i', 'haken')); if (!ok && h) h.remove(); }); };

/* ---------- Satz einer Aussage abspielen ---------- */
const satz = (n, s0, s1 = s0) => { const z = A.teile[n].sz; spiele(z[s0][0], z[s1][1]); };
const text = (p, n, s0, s1) => { const x = p.teile[n], e = x.s[s1 + 1]; return x.w.slice(x.s[s0], e === undefined ? x.w.length : e).join(' '); };
const anf = x => l === 'de' ? `„${x}“` : l === 'en' ? `“${x}”` : l === 'fr' ? `«\u00a0${x}\u00a0»` : `«${x}»`;

/* ---------- Fragen ---------- */
function fragen(p) {
  const f = p.felder[0], fertig = el('div', 'hfertig'); fertig.append(el('p', '', U.alle), knopf('btn', U.zum, () => oeffne(1, true))); f.append(fertig);
  const ende = () => { fertig.hidden = stand(p).f.length < p.fragen.length; };
  qa('.hfragen>li', f).forEach((li, n) => {
    const F = p.fragen[n], melde = el('div', 'hrueck2'); melde.setAttribute('role', 'status'); li.append(melde);
    const B = qa('ul li', li).map((o, i) => { const b = knopf('hwahl', o.textContent, () => {
      if (li.classList.contains('ok')) return;
      if (i !== F.r) { b.classList.add('nein'); melde.replaceChildren(el('span', '', U.falsch), knopf('hstelle', U.stelle, () => satz(F.t, ...F.s))); return; }
      const s = stand(p); if (!s.f.includes(n)) s.f.push(n); merke(); richtig(); ende(); haken(); if (s.f.length === p.fragen.length) zaehl('Fragen gelöst', p.id); }); o.replaceChildren(b); return b; });
    function richtig() { li.classList.add('ok'); B.forEach((b, i) => { b.parentNode.hidden = i !== F.r; }); const i = el('i', '', anf(text(p, F.t, ...F.s))); i.lang = D.ton; const s = el('span', '', U.richtig + ' '); s.append(i); melde.replaceChildren(s); }
    li.neu = () => { li.classList.remove('ok'); B.forEach(b => { b.classList.remove('nein'); b.parentNode.hidden = false; }); melde.replaceChildren(); };
    if (stand(p).f.includes(n)) richtig();
  });
  p.fragenEnde = ende; ende();
}

/* ---------- Protokoll ---------- */
let zettel = null;
function zettelWeg(fokus) { if (!zettel) return; const b = zettel.b; zettel.remove(); zettel = null; if (fokus) b.focus({preventScroll: true}); }
function protokoll(p) {
  const f = p.felder[1], blatt = el('div', 'hprot'), melde = el('p', 'hmeld'), tasten = el('div', 'htasten'), fuss = el('div', 'hfuss'), wort = el('div', 'hwort'); melde.setAttribute('role', 'status'); blatt.lang = D.ton;
  let tipp = 0; p.worte1 = [];
  f.replaceChildren(el('p', 'hwas', setze(U.prot_p, {n: U.zahl[p.fehler.length]})), blatt, fuss);
  const falsch = (n, i) => p.fehler.findIndex(x => x.t === n && x.w === i);
  p.teile.forEach((x, n) => {
    const Q = el('p', 'hpq'), a = el('p', 'hpa'); Q.append(el('b', '', 'Q.'), x.q); a.append(el('b', '', 'A.')); p.stuecke[n].push(a);
    x.s.forEach((von, s) => { const sp = el('span', 'hsatz'), end = x.s[s + 1] === undefined ? x.w.length : x.s[s + 1];
      for (let i = von; i < end; i++) { const e = falsch(n, i), w = el('span', 'hw'); w.setAttribute('role', 'button'); w.tabIndex = -1; const [v, , h] = teilWort(x.w[i]); w.textContent = e < 0 ? x.w[i] : v + p.fehler[e].f + h; w.dataset.e = e; w.satz = [n, s]; w.right = x.w[i]; sp.append(w, ' '); p.worte1.push(w); }
      a.append(sp, ' '); });
    blatt.append(Q, a); });
  const L = p.worte1; L[0].tabIndex = 0;
  const richtig = (e, neu) => { const w = L.find(x => +x.dataset.e === e), [v, k, h] = teilWort(w.right), d = el('del', '', teilWort(w.textContent)[1]), i = el('ins', neu && !ruhig ? 'neu' : ''); i.append(v, el('b', '', k[0]), k.slice(1) + h); w.replaceChildren(d, i); w.classList.remove('zeig'); w.classList.add('fest'); w.removeAttribute('role'); };
  const stelle = () => { const s = stand(p), rest = p.fehler.length - s.p.length;
    tasten.replaceChildren(...p.fehler.map((x, i) => { const da = s.p.includes(i); return el('span', 'taste' + (da ? '' : ' leer'), da ? p.wort[i] : '·'); })); tasten.setAttribute('aria-hidden', 'true');
    hilfe.hidden = !rest; if (rest) { wort.replaceChildren(el('p', '', U.wort_p)); }
    else { const n = P[(P.indexOf(p) + 1) % P.length], alle = P.every(geloest), m = el('p'), [vor, nach] = U.wort.split('{w}'); m.append(vor, el('b', '', p.wort), nach + '. ', el('span', '', setze(U.sinn, {w: p.wort, s: p.sinn}))); const offen = P.find(x => !geloest(x));
      const k = el('p', 'tknopf'); k.append(alle ? knopf('btn', U.schluss, () => document.getElementById('schlussraetsel').scrollIntoView({behavior: ruhig ? 'auto' : 'smooth'})) : knopf('btn', setze(U.weiter, {n: (geloest(n) ? offen : n).name}), () => waehle(geloest(n) ? offen : n, true)), knopf('btn ghost', U.tabs[2], () => oeffne(2, true))); wort.replaceChildren(m, k); } };
  const treffe = w => { L.forEach(x => { x.tabIndex = -1; }); w.tabIndex = 0; const e = +w.dataset.e, lief = zettel ? zettel.lief : ton.paused || bis != null ? null : Math.max(0, wo() - 1); zettelWeg();
    if (w.classList.contains('fest')) return;
    if (e < 0) { w.classList.add('gut'); setTimeout(() => w.classList.remove('gut'), 900); melde.textContent = setze(U.passt, {w: teilWort(w.textContent)[1]}); return; }
    halt(); const F = p.fehler[e], z = el('div', 'hzettel'), nein = el('p', 'nein'); nein.setAttribute('role', 'status'); z.setAttribute('role', 'dialog'); z.setAttribute('aria-label', U.was); z.lang = l; z.b = w; z.lief = lief;
    z.append(el('p', '', U.was), ...F.o.map((o, i) => { const b = knopf('hopt', o, () => { if (i !== F.r) { b.disabled = true; nein.textContent = U.daneben; q('.hopt:not([disabled])', z).focus({preventScroll: true}); return; }
      const s = stand(p); if (!s.p.includes(e)) s.p.push(e); merke(); zettelWeg(true); richtig(e, true); tipp = 0; qa('.hilfe', blatt).forEach(x => x.classList.remove('hilfe')); stelle(); const r = p.fehler.length - s.p.length; melde.textContent = r > 1 ? setze(U.rest, {n: r}) : r ? U.rest1 : ''; if (!r) { haken(); koepfe(); ende(); zaehl('Protokoll gelöst', p.id); } else if (lief != null) spiele(lief); }); b.lang = D.ton; return b; }),
      nein, knopf('hstelle', U.stelle, () => satz(...w.satz)));
    const zu = knopf('hzu', '×', () => zettelWeg(true)); zu.setAttribute('aria-label', U.zu); z.append(zu);
    zettel = z; blatt.append(z); const B = blatt.clientWidth; z.style.left = Math.max(0, Math.min(w.offsetLeft - 24, B - z.offsetWidth)) + 'px'; z.style.top = w.offsetTop + w.offsetHeight + 7 + 'px';
    z.scrollIntoView({block: 'nearest', behavior: ruhig ? 'auto' : 'smooth'}); q('.hopt', z).focus({preventScroll: true}); };
  blatt.addEventListener('click', e => { const w = e.target.closest('.hw'); if (w) treffe(w); });
  blatt.addEventListener('keydown', e => { if (e.key === 'Escape') return zettelWeg(true); const w = e.target.closest('.hw'); if (!w) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return treffe(w); }
    const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); const z = L[(L.indexOf(w) + d + L.length) % L.length]; w.tabIndex = -1; z.tabIndex = 0; z.focus(); } });
  /* Hilfe in zwei Stufen: erst der Satz, dann das Wort */
  const hilfe = knopf('hhilfe', U.hilfe, () => { const s = stand(p), e = p.fehler.findIndex((_, i) => !s.p.includes(i)), w = L.find(x => +x.dataset.e === e); tipp++; if (tipp === 1) w.parentNode.classList.add('hilfe'); else w.classList.add('zeig'); w.scrollIntoView({block: 'nearest', behavior: ruhig ? 'auto' : 'smooth'}); if (!s.h) s.h = 0; s.h++; merke(); });
  fuss.append(tasten, melde, hilfe, wort); stand(p).p.forEach(e => richtig(e)); stelle(); p.protEnde = stelle;
}

/* ---------- Nachlesen ---------- */
function nachlesen(p) {
  const f = p.felder[2], ue = qa('.hue', f); p.worte = [];
  qa('.hstueck', f).forEach((d, n) => { p.stuecke[n].push(d); const x = p.teile[n], W1 = []; qa('.ha span', d).forEach((s, i) => { s.className = 'hs'; s.setAttribute('role', 'button'); s.tabIndex = 0; const end = x.s[i + 1] === undefined ? x.w.length : x.s[i + 1]; s.replaceChildren(); for (let k = x.s[i]; k < end; k++) { const w = el('i', '', x.w[k]); W1.push(w); s.append(w, k < end - 1 ? ' ' : ''); }
      const los = () => satz(n, i); s.addEventListener('click', los); s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); los(); } }); }); p.worte.push(W1); });
  if (ue.length) { let an = false; const b = knopf('hhilfe', '', () => { an = !an; schalte(); }), schalte = () => { ue.forEach(x => { x.hidden = !an; }); b.textContent = an ? U.ue_aus : U.ue_an; b.setAttribute('aria-expanded', an); }; q('.htext', f).before(b); schalte(); }
  const neu = knopf('hhilfe', U.neu, () => { S[p.id] = {f: [], p: [], g: 1}; merke(); qa('.hfragen>li', p.felder[0]).forEach(x => x.neu()); p.fragenEnde(); p.stuecke.forEach(s => { s.length = 1; }); protokoll(p); haken(); koepfe(); ende(); oeffne(0, true); }); f.append(neu);
}

/* ---------- Zeugen ---------- */
function koepfe() { P.forEach(p => { const t = q('.taste', p.kopf); if (geloest(p) && !t) { const x = el('span', 'taste', p.wort[0]); x.setAttribute('aria-hidden', 'true'); p.kopf.append(x); } if (!geloest(p) && t) t.remove(); }); }
P.forEach(p => { const [a, c] = qa('.hteil', p.a), b = el('section', 'hteil'); a.after(b); p.felder = [a, b, c]; p.felder.forEach((f, i) => { f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', 'reiter' + i); }); q('h3', a).remove(); q('h3', c).remove(); p.stuecke = p.teile.map(() => []); nachlesen(p); protokoll(p); fragen(p); });
function waehle(p, sprung) {
  if (A === p) { if (sprung) W.scrollIntoView({behavior: ruhig ? 'auto' : 'smooth'}); return; }
  halt(); zettelWeg(); const erst = !A; A = p; bis = ziel = null; P.forEach(x => { x.a.hidden = x.fig.hidden = x !== p; if (x === p) x.kopf.setAttribute('aria-current', 'true'); else x.kopf.removeAttribute('aria-current'); });
  if (!erst && !ruhig) { p.fig.classList.remove('rein'); p.fig.offsetWidth; p.fig.classList.add('rein'); }
  regler.max = p.dauer; qa('i', draht).forEach(x => x.remove()); p.teile.slice(1).forEach(x => { const k = el('i'); k.style.left = (x.t - .6) / p.dauer * 100 + '%'; draht.prepend(k); });
  const s = stand(p); oeffne(geloest(p) ? 2 : s.f.length >= p.fragen.length ? 1 : 0); haken(); if (lebt && window.tfLebend) figur();
  if (!erst) { try { history.replaceState(null, '', '#' + p.id); } catch (e) {} }
  if (sprung) (breit.matches ? W : q('.hleute')).scrollIntoView({block: 'start', behavior: ruhig ? 'auto' : 'smooth'});
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-z]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); waehle(P.find(p => p.id === a.dataset.z), !a.closest('.hleute')); });
document.addEventListener('click', e => { if (zettel && !zettel.contains(e.target) && !e.target.closest('.hw')) zettelWeg(); });
const ausAdresse = () => P.find(p => '#' + p.id === location.hash);
addEventListener('hashchange', () => { const p = ausAdresse(); if (p) waehle(p, true); });

/* ---------- Schlussrätsel: aus sechs Tasten erst SILENT, dann LISTEN ---------- */
const E = document.querySelector('.hendspiel'), auch = ['SILENT', 'LISTEN', 'TINSEL', 'ENLIST', 'INLETS'], ZIEL = ['SILENT', 'LISTEN'];
let wahl = [], tippen = 0;
function ende(meldung, art) {
  const offen = P.filter(p => !geloest(p)).length, stufe = offen ? 0 : S.ende || 0, reihe = el('div', 'hendtasten'), satzE = el('p', 'hendsatz'); satzE.setAttribute('role', 'status');
  const weiter = E.parentNode.querySelector('.tknopf'); weiter.hidden = stufe < 2; E.replaceChildren();
  P.forEach((p, i) => { const da = geloest(p); if (offen) { reihe.append(el('span', 'taste' + (da ? '' : ' leer'), da ? p.wort[0] : '·')); return; } const b = knopf('taste', p.wort[0], () => druecke(i)); if (wahl.includes(i) || stufe > 1) b.setAttribute('aria-disabled', 'true'); reihe.append(b); });
  if (offen) { satzE.textContent = offen > 1 ? setze(U.ende_zu, {n: offen}) : U.ende_zu1; E.append(reihe, satzE); return; }
  const streifen = el('div', 'hstreifen' + (art ? ' ' + art : '')); streifen.setAttribute('role', 'group');
  if (stufe > 1) { [...'LISTEN'].forEach(x => streifen.append(el('span', '', x))); streifen.classList.add('richtig'); }
  else for (let i = 0; i < 6; i++) { const b = i in wahl ? P[wahl[i]].wort[0] : ''; streifen.append(b ? knopf('', b, () => { wahl.length = i; ende(); }) : el('span')); }
  satzE.textContent = meldung || [U.ende_1, U.ende_1ja, U.ende_2ja][stufe]; E.append(satzE, reihe, streifen);
  if (stufe < 2) E.append(knopf('hhilfe', U.ende_tipp, () => { const z = ZIEL[stufe]; let n = 0; while (n < wahl.length && P[wahl[n]].wort[0] === z[n]) n++; wahl.length = n; druecke(P.findIndex(p => p.wort[0] === z[n])); }));
}
function druecke(i) {
  if (wahl.includes(i) || wahl.length > 5 || (S.ende || 0) > 1) return; wahl.push(i); ende(); const b = E.querySelectorAll('button.taste')[i]; if (b) b.focus({preventScroll: true});
  if (wahl.length < 6) return; const w = wahl.map(x => P[x].wort[0]).join(''), st = S.ende || 0, lauf = ++tippen;
  if (w === ZIEL[st]) { S.ende = st + 1; merke(); if (st) { zaehl('Schlussrätsel gelöst', l); wahl = []; ende(); } else setTimeout(() => { wahl = []; ende(); }, 700); return; }
  ende(setze(auch.includes(w) ? U.ende_auch : U.ende_nein, {w}), 'falsch'); setTimeout(() => { if (lauf === tippen && wahl.length === 6) { wahl = []; const t = E.querySelector('.hendsatz').textContent; ende(t); } }, 2600);
}

document.querySelectorAll('[data-blatt]').forEach(a => a.addEventListener('click', () => zaehl('Arbeitsblatt geladen', l)));
W.classList.add('da'); spielKnopf(); koepfe(); { const p = ausAdresse(); waehle(p || P[0]); if (p) requestAnimationFrame(() => W.scrollIntoView()); } ende();
W.dataset.bereit = '1';
})();
