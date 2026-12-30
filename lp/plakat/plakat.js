/* Fahndungsplakat zum Selbermachen (tools/themen.py plakat()): Foto wählen, Zeile auf dem Plakat antippen, Epoche wechseln, drucken oder an die Wand nageln.
   Setzen, Stechen und Drucken macht druck.js, das erst geladen wird, wenn jemand etwas tut. Bis dahin hängt ein fertig gedrucktes Beispiel an der Wand.
   Das Foto bleibt im Speicher dieser Seite. Die Texte merkt sich der Browser im localStorage (tf_plakat_<sprache>), das Foto nicht. */
(() => {
  'use strict';
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], werk = $('.fp-werk'), daten = $('#plakat-daten'); if (!werk || !daten) return;
  const D = JSON.parse(daten.textContent), l = D.l, U = D.ui, ORT = document.currentScript.src.replace(/[^/]*$/, '');
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]), klemme = (v, a, b) => Math.max(a, Math.min(b, v)), warte = ms => new Promise(r => setTimeout(r, ms));
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, zweispaltig = () => getComputedStyle(werk).display === 'grid', spalten = () => document.documentElement.classList.toggle('fp-einspaltig', !zweispaltig()); spalten();
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Plakat', a, w || l]); } catch (e) {} };

  /* ---------- Stand ---------- */
  const HOCH = { letter: 1294, a4: 1414 }, HAUS = l === 'en' ? 'letter' : 'a4', NUR_EPOCHE = ['kopf', 'unter', 'blatt'], TIER = { west: 'tamarin', echt: 'eule', newyork: 'sandkatze', bologna: 'ziege', sachsen: 'praerie', london: 'fischkatze', paris: 'iltis', chicago: 'opossum' };
  const region = () => { const s = navigator.language || ''; return /-(US|CA|MX|CO|CL|VE|PR|PH)$/i.test(s) ? 'letter' : /-[A-Z]{2}$/i.test(s) ? 'a4' : HAUS; };
  const ANFANG = { stil: 'west', eigen: {}, je: {}, alter: 50, stempel: 0, technik: '', geheim: '', leih: '', blatt: region(), grund: 'alt', teile: 1 }, FACH = 'tf_plakat_' + l;
  const Z = Object.assign({}, ANFANG, { eigen: {}, je: {} }); try { Object.assign(Z, JSON.parse(localStorage.getItem(FACH)) || {}); } catch (e) {}
  if (!D.st[Z.stil]) Z.stil = 'west'; if (!HOCH[Z.blatt]) Z.blatt = ANFANG.blatt; if (Z.leih && !U.tiere[Z.leih]) Z.leih = '';
  const sichern = () => { try { localStorage.setItem(FACH, JSON.stringify(Z)); } catch (e) {} };
  let foto = null;   // eigenes Foto { nr, c, b, h, x, y, z, hell }: Mitte des Ausschnitts als Anteil, z Vergrößerung
  const eigene = () => Object.keys(Z.eigen).length || Object.keys(Z.je).some(s => Object.keys(Z.je[s]).length);
  const geaendert = () => !!(foto || Z.leih || eigene() || +Z.alter !== 50 || Z.stempel || Z.technik || Z.geheim || Z.blatt !== HAUS);
  const wert = (k, stil) => { const s = stil || Z.stil, w = NUR_EPOCHE.includes(k) ? (Z.je[s] || {})[k] : Z.eigen[k]; return w == null ? D.st[s][k] : w; };

  /* ---------- Druckerei laden ---------- */
  let motor = null; const lade = () => motor || (motor = new Promise((gut, schlecht) => { const s = neu('script'); s.src = ORT + 'druck.js?v=' + D.v; s.onload = gut; s.onerror = () => { motor = null; schlecht(new Error('druck.js')); }; document.head.append(s); }));
  const bereit = stil => lade().then(() => TFSatz.laden(TFStile[stil].schriften.concat(['league', 'fell', 'standard7'])));
  const bilder = {}, holeBild = u => bilder[u] || (bilder[u] = (async () => { const i = new Image(); i.src = u; await i.decode(); return i; })().catch(e => { delete bilder[u]; throw e; }));
  const tier = async k => { const i = await holeBild(ORT + 'bild/' + k + '.webp'); return { nr: k, c: i, b: i.naturalWidth, h: i.naturalHeight, x: .5, y: .5, z: 1, hell: 0 }; };

  /* Französisch: Vor ; ! ? : und in « » steht ein Leerzeichen, an dem keine Zeile umbrechen darf, auch bei Eingetipptem */
  const franzoesisch = t => t.replace(/ ([;!?])/g, '\u202F$1').replace(/ ([:»%€])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
  /* Alle Angaben für den Setzer: allgemeiner Text, Beispiel der Epoche, darüber das Eigene */
  function angaben(stil, mehr) {
    const d = Object.assign({ sprache: l, L: D.L }, D.a, D.st[stil], Z.eigen, Z.je[stil], { geheim: Z.geheim, stempel: Z.stempel ? U.stempel_l[Z.stempel - 1] : '', mitfoto: true, zweifotos: stil === 'chicago' && !foto && (!Z.leih || Z.leih === 'opossum') });
    if (d.unter == null) d.unter = D.st[stil].unter;
    if (l === 'fr') Object.keys(d).forEach(k => { if (typeof d[k] === 'string') d[k] = franzoesisch(d[k]); }); return Object.assign(d, mehr);
  }
  const LEERE = ['name', 'alias', 'tat', 'gross', 'haar', 'schwach', 'merk', 'zuletzt', 'lohn', 'wer', 'ort', 'drahte'];
  function leereAngaben(stil) { const d = Object.assign({ sprache: l, L: D.L }, D.a, D.st[stil], { leer: true, mitfoto: true, zweifotos: false }); LEERE.forEach(k => { if (k in d) d[k] = ' '; }); if (stil === 'newyork') d.unter = '{name}'; return d; }

  /* Ausschnitt im Seitenverhältnis des Bildfelds, immer ganz im Foto */
  function ausschnitt(q, v) { const b = Math.min(q.b, q.h * v) / q.z, h = b / v; return { x: klemme(q.x * q.b - b / 2, 0, q.b - b), y: klemme(q.y * q.h - h / 2, 0, q.h - h), b, h }; }
  const toene = [];   // die letzten Tonwerte aufheben: Beim Schreiben ändert sich nur der Satz, nicht das Bild
  function ton(q, b) {
    const v = b.b / b.h, name = [q.nr, q.x.toFixed(4), q.y.toFixed(4), q.z.toFixed(3), q.hell, b.platte].join(), da = toene.find(t => t.name === name && Math.abs(t.v / v - 1) < .012); if (da) return da.ton;
    const t = { name, v, ton: TFDruck.tonwerte(q.c, ausschnitt(q, v), 480, Math.round(480 / v), { platte: b.platte, hell: q.hell / 10 }) }; toene.unshift(t); toene.length = Math.min(toene.length, 8); return t.ton;
  }
  async function vorlagen(stil) { if (foto) return [foto]; const k = Z.leih || TIER[stil], r = [await tier(k)]; if (stil === 'chicago' && k === 'opossum') r.push(await tier('opossum_profil')); return r; }
  async function satz(stil, d, blatt) { await bereit(stil); const q = d.leer ? [] : await vorlagen(stil), S = TFSatz.setze(stil, d, HOCH[blatt], Z.technik); if (!d.leer) S.bilder.forEach(b => { b.ton = ton(q[b.nr] || q[0], b); }); return S; }

  /* ---------- Das Plakat an der Wand ---------- */
  const buehne = $('.fp-buehne'), platz = $('.fp-platz'), blatt = $('.fp-blatt'), druck = $('.fp-druck'), tipp = $('.fp-tipp'), rand = neu('div', 'fp-rand'), LAGER = { voll: {}, grob: {} };
  let S = null, leinen = null, lauf = 0, dauer = 0, uhr1 = 0, uhr2 = 0, tippText = tipp.textContent; rand.hidden = true; blatt.append(rand);
  const beschreibung = () => setze(U.plakat, { name: wert('name') || '', tat: wert('tat') || '', lohn: wert('lohn') || '' }).replace(/([.!?…])\s*\./g, '$1').replace(/\s+\./g, '');
  function haenge(c) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', beschreibung()); const alt = leinen; blatt.style.setProperty('--h', HOCH[Z.blatt]); blatt.insertBefore(c, druck); druck.hidden = true; leinen = c; if (alt) { alt.remove(); alt.width = 0; } zeigeRand(); }
  const masstab = () => klemme(blatt.clientWidth * Math.min(devicePixelRatio || 1, 3) / 1000, .8, 1.25);
  /* Setzt und druckt den jetzigen Stand. Ein neuerer Auftrag verdrängt den älteren */
  async function drucke(grob) {
    const nr = ++lauf, neuS = await satz(Z.stil, angaben(Z.stil), Z.blatt); if (nr !== lauf) return false;
    const t = performance.now(); S = neuS; haenge(TFDruck.drucke(S, { s: grob ? .42 : masstab(), alter: Z.alter / 100, papier: 'alt', saat: 11, lager: LAGER[grob ? 'grob' : 'voll'] })); if (!grob) dauer = performance.now() - t; return true;
  }
  const melde = (e, t) => { if (e) e.textContent = t || ''; }, sagStill = () => buehne.classList.add('fp-still');
  const panne = () => { tipp.textContent = U.fehler; buehne.classList.remove('fp-still'); };
  function drucken() { return drucke().catch(e => { console.error(e); panne(); }); }
  /* Beim Schreiben: erst ein grober Andruck, dann in Ruhe der saubere */
  function gleich() { clearTimeout(uhr1); clearTimeout(uhr2); abhaengen(); const fix = dauer && dauer < 130; if (!fix) uhr1 = setTimeout(() => drucke(true).catch(() => {}), 130); uhr2 = setTimeout(drucken, fix ? 130 : 650); sichern(); vergleichAlt = true; }

  /* ---------- Zeile antippen und ändern ---------- */
  const zettel = $('.fp-zettel'), einFeld = k => $('#fp-' + k), mehr = $('.fp-mehr'), extra = $('.fp-extra'); let aktiv = '';
  const flaeche = id => { const f = S ? S.felder.filter(f => f.id === id) : []; return f.sort((a, b) => b.b * b.h - a.b * a.h)[0]; };
  const lege = (e, f, luft) => { const p = luft || 0, H = HOCH[Z.blatt]; e.style.cssText = `left:${(f.x - p) / 10}%;top:${(f.y - p) / H * 100}%;width:${(f.b + 2 * p) / 10}%;height:${(f.h + 2 * p) / H * 100}%`; };
  let unterMaus = '';
  function zeigeRand() { const f = flaeche(aktiv || unterMaus); rand.hidden = !f || nagelt(); if (f) lege(rand, f, 5); if (aktiv) lupe(); griffAuf(); }
  function feldBei(e, luft) {
    if (!S) return null; const r = blatt.getBoundingClientRect(), H = HOCH[Z.blatt], x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * H; let gut = null, weit = luft;
    S.felder.forEach(f => { const d = Math.hypot(Math.max(f.x - x, 0, x - f.x - f.b), Math.max(f.y - y, 0, y - f.y - f.h)); if (d < weit || (d === weit && gut && f.b * f.h < gut.b * gut.h)) { gut = f; weit = d; } }); return gut;
  }
  function oeffne(id) {
    if (id === 'foto' || id === 'foto2') { if (!foto) datei.click(); return; }
    const e = id === 'klein' ? $('#fp-geheim') : einFeld(id); if (!e) return; const auf = e.closest('details'); if (auf) auf.open = true;
    const p = e.closest('.fp-feld'); if (p.hidden) return; e.focus({ preventScroll: true }); if (e.select && e.value === (D.st[Z.stil][id] || '')) e.select(); if (zweispaltig()) p.scrollIntoView({ block: 'center', behavior: ruhig() ? 'auto' : 'smooth' });
  }
  an(blatt, 'click', async e => { if (nagelt() || e.target.closest('.fp-griff')) return; sagStill(); if (!S) await drucken(); const f = feldBei(e, matchMedia('(hover:none)').matches ? 34 : 14); if (f) oeffne(f.id); });
  an(blatt, 'pointermove', e => { if (e.pointerType !== 'mouse' || nagelt()) return; const f = feldBei(e, 6), id = f ? f.id : ''; if (id !== unterMaus) { unterMaus = id; zeigeRand(); } blatt.classList.toggle('fp-hand', !!f); });
  an(blatt, 'pointerleave', () => { unterMaus = ''; zeigeRand(); });

  function fuelle() {   // der Zettel zeigt die Angaben der gewählten Epoche
    U.reihe.forEach(k => { const e = einFeld(k); if (!e) return; const w = wert(k), da = k in D.st[Z.stil] && !/\{name\}/.test(D.st[Z.stil][k]); e.closest('.fp-feld').hidden = !da; if (e !== document.activeElement) { e.value = w == null ? '' : w; wachse(e); } });
    $$('input[name=stil]', zettel).forEach(e => { e.checked = e.value === Z.stil; });
    $('.fp-leeren').hidden = !eigene();
  }
  const wachse = e => { if (e.tagName === 'TEXTAREA') { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; } };
  [mehr, extra].forEach(d => an(d, 'toggle', () => $$('textarea', d).forEach(wachse)));
  function schreibe(k, w) { const ort = NUR_EPOCHE.includes(k) ? (Z.je[Z.stil] = Z.je[Z.stil] || {}) : Z.eigen; if (w === D.st[Z.stil][k]) delete ort[k]; else ort[k] = w; $('.fp-leeren').hidden = !eigene(); }
  U.reihe.forEach(k => { const e = einFeld(k); an(e, 'input', () => { const w = e.value.replace(/\s+/g, ' '); schreibe(k, w); wachse(e); markiere(); gleich(); }); an(e, 'keydown', x => { if (x.key === 'Enter') { x.preventDefault(); e.blur(); } }); if (e) e.enterKeyHint = 'done'; });
  an(zettel, 'submit', e => e.preventDefault());
  an($('.fp-leeren'), 'click', () => { Z.eigen = {}; Z.je = {}; fuelle(); markiere(); gleich(); });

  /* Am Handy fährt die Wand beim Tippen hoch und zeigt nur die Zeile, an der gerade gesetzt wird */
  const textfeld = e => e && e.matches && e.matches('.fp-feld input[type=text],.fp-feld textarea');
  an(zettel, 'focusin', e => { if (!textfeld(e.target)) return; aktiv = e.target.id === 'fp-geheim' ? 'klein' : e.target.name; werk.classList.add('fp-tippt'); sagStill(); if (!S) drucken(); zeigeRand(); platzFuer(); });
  an(zettel, 'focusout', () => setTimeout(() => { if (textfeld(document.activeElement)) return; aktiv = ''; werk.classList.remove('fp-tippt'); platz.style.removeProperty('--lupe'); zeigeRand(); }, 60));
  function lupe() {
    const f = flaeche(aktiv); if (!f || zweispaltig()) return platz.style.removeProperty('--lupe'); const H = HOCH[Z.blatt], B = buehne.clientWidth, b = blatt.offsetWidth, bh = blatt.offsetHeight;
    const g = klemme(Math.min(B * .95 / (f.b / 1000 * b), 92 / (f.h / H * bh)), .9, 3.4), x = blatt.offsetLeft + (f.x + f.b / 2) / 1000 * b, y = blatt.offsetTop + (f.y + f.h / 2) / H * bh; platz.style.setProperty('--lupe', `translate(${(B / 2 - x * g).toFixed(1)}px,${(84 - y * g).toFixed(1)}px) scale(${g.toFixed(3)})`);
  }
  const sicht = window.visualViewport;
  function platzFuer() {   // das Feld gleich unter den Streifen holen, dann verdeckt es keine Tastatur
    const e = document.activeElement; if (!textfeld(e) || zweispaltig()) return; const v = sicht || { offsetTop: 0 }; werk.style.setProperty('--vv', v.offsetTop + 'px');
    const r = e.getBoundingClientRect(), oben = v.offsetTop + 150 + 42; if (r.top < oben - 4 || r.top > oben + 60) scrollBy({ top: r.top - oben, behavior: 'instant' });
  }
  if (sicht) { an(sicht, 'resize', () => { if (aktiv) setTimeout(platzFuer, 40); }); an(sicht, 'scroll', () => { if (aktiv) werk.style.setProperty('--vv', sicht.offsetTop + 'px'); }); }
  const ausgeschrieben = () => { if (textfeld(document.activeElement)) document.activeElement.blur(); }; an($('.fp-fertig'), 'click', ausgeschrieben);
  an(werk, 'pointerdown', e => { if (!zweispaltig() && e.target.closest('.fp-zettel button,.fp-wahl,.fp-zeit,.fp-blatt')) ausgeschrieben(); });   // das iPhone lässt die Tastatur sonst stehen
  let breite = innerWidth; an(window, 'resize', () => { spalten(); if (innerWidth === breite) return; breite = innerWidth; if (leinen) { clearTimeout(uhr2); uhr2 = setTimeout(drucken, 300); } });

  /* ---------- Foto ---------- */
  const datei = $('.fp-datei'), regler = $('.fp-regler'), nah = $('#fp-nah'), hell = $('#fp-hell'), fotomeld = $('.fp-fotomeld'), roh = neu('div', 'fp-roh'), rohbild = neu('canvas'), stichel = neu('i', 'fp-stichel'), griff = neu('button', 'fp-griff'); let fotonr = 0;
  roh.append(rohbild); roh.hidden = true; stichel.hidden = true; griff.hidden = true; griff.setAttribute('aria-label', U.foto_schieb); blatt.append(roh, stichel, griff);
  const bildfeld = () => S && S.bilder[0];
  function griffAuf() { const b = bildfeld(); griff.hidden = !foto || !b || nagelt() || werk.classList.contains('fp-tippt') && !zweispaltig(); if (!griff.hidden) { lege(griff, b); griff.style.borderRadius = b.maske ? '50%' : ''; } }
  function zeigeRoh(q) {   // das unbearbeitete Foto im Bildfeld
    const b = bildfeld(); if (!b) return; const s = ausschnitt(q, b.b / b.h), w = Math.round(blatt.clientWidth * b.b / 1000 * Math.min(devicePixelRatio || 1, 2)), h = Math.round(w * b.h / b.b); if (rohbild.width !== w || rohbild.height !== h) { rohbild.width = w; rohbild.height = h; }
    const k = rohbild.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(q.c, s.x, s.y, s.b, s.h, 0, 0, w, h); lege(roh, b); roh.style.borderRadius = b.maske ? '50%' : ''; roh.style.transform = b.dreh ? `rotate(${b.dreh}rad)` : ''; roh.style.clipPath = ''; roh.style.opacity = ''; roh.hidden = false;
  }
  /* Der Stichel fährt von oben nach unten, darunter wird aus dem Foto ein Holzstich */
  async function stechen(ms) {
    const b = bildfeld(); if (roh.hidden || !b) return; const H = HOCH[Z.blatt], nr = stechen.nr = (stechen.nr || 0) + 1;
    if (ruhig()) { await roh.animate({ opacity: [1, 0] }, 250).finished; if (nr === stechen.nr) roh.hidden = true; return; }
    stichel.hidden = false; stichel.style.cssText = `left:${b.x / 10 - 1}%;right:auto;width:${b.b / 10 + 2}%`;
    await new Promise(fertig => { const t0 = performance.now(), lauf = t => { if (nr !== stechen.nr) return fertig(); const p = klemme((t - t0) / ms, 0, 1), q = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; roh.style.clipPath = `inset(${q * 100}% 0 0 0)`; stichel.style.top = (b.y + b.h * q) / H * 100 + '%'; p < 1 ? requestAnimationFrame(lauf) : fertig(); }; requestAnimationFrame(lauf); });
    if (nr === stechen.nr) { roh.hidden = true; stichel.hidden = true; }
  }
  async function lies(f) {
    const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const m = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = neu('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * m)); c.height = Math.max(1, Math.round(i.naturalHeight * m)); const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.fillStyle = '#d9d9d9'; k.fillRect(0, 0, c.width, c.height); k.drawImage(i, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(u); }
  }
  /* Gesichter suchen und den Ausschnitt darauf legen. Wird keins gefunden, bleibt die Mitte */
  async function rahme(q, v) {
    const G = (await Promise.race([TFGesicht.finde(ORT, q.c, q.b, q.h), warte(3500).then(() => [])]).catch(() => [])).slice(0, 8); if (!G.length) return null;
    const gross = Math.max(...G.map(g => g.g)), dabei = G.filter(g => g.g > gross * .5), a = q.b / q.h, x0 = Math.min(...dabei.map(g => g.x - g.g / 2)), x1 = Math.max(...dabei.map(g => g.x + g.g / 2)), y0 = Math.min(...dabei.map(g => g.y - g.g / 2)) * a, y1 = Math.max(...dabei.map(g => g.y + g.g / 2)) * a;   // x als Anteil der Breite, y als Anteil der Höhe
    const hoch = Math.max((y1 - y0) / .44, (x1 - x0) * a / (dabei.length > 1 ? .74 : .5) / v), voll = Math.min(q.b, q.h * v) / v / q.h; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + hoch * .045, z: klemme(voll / hoch, 1, 6) };
  }
  async function nimm(f) {
    if (!f) return; melde(fotomeld, U.laedt); abhaengen(); let c; try { c = await lies(f); } catch (e) { melde(fotomeld, U.foto_fehler); return; }
    sagStill(); zaehl('Foto'); foto = { nr: 'f' + ++fotonr, c, b: c.width, h: c.height, x: .5, y: c.height > c.width ? .42 : .5, z: 1, hell: 0 }; Z.leih = ''; hell.value = 0; tierAuf(); const q = foto, frueher = S && bildfeld();
    try {
      await bereit(Z.stil); const T = TFSatz.setze(Z.stil, angaben(Z.stil), HOCH[Z.blatt], Z.technik), b = T.bilder[0]; if (q !== foto) return;
      if (!frueher || Math.abs(frueher.x - b.x) + Math.abs(frueher.b - b.b) + Math.abs(frueher.y - b.y) > 4) await drucke(true); else S = T;
      if (q !== foto) return; zeigeRoh(q); const z = await rahme(q, b.b / b.h); if (q !== foto) return;
      if (z) { const a = { x: q.x, y: q.y, z: q.z }, n = ruhig() ? 1 : 18; for (let i = 1; i <= n; i++) { const p = i / n, e = 1 - Math.pow(1 - p, 3); q.x = a.x + (z.x - a.x) * e; q.y = a.y + (z.y - a.y) * e; q.z = a.z * Math.pow(z.z / a.z, e); zeigeRoh(q); await new Promise(requestAnimationFrame); if (q !== foto) return; } }
      nah.value = nahAus(q.z); fotoAuf(); await drucke(); melde(fotomeld, ''); vergleichAlt = true; await stechen(1500);
    } catch (e) { console.error(e); roh.hidden = true; melde(fotomeld, U.fehler); }
  }
  const nahAus = z => Math.round(Math.log(z) / Math.log(6) * 100), nahIn = v => Math.pow(6, v / 100);
  function fotoAuf() { regler.hidden = !foto; $('.fp-weg').hidden = !foto; $$('[data-foto]').forEach(b => { b.textContent = D.los[foto ? 1 : 0]; }); griffAuf(); }
  $$('[data-foto]').forEach(b => an(b, 'click', () => datei.click()));
  an(datei, 'change', () => { const f = datei.files[0]; datei.value = ''; if (!zweispaltig() && f && buehne.getBoundingClientRect().top > 60) werk.querySelector('.fp-buehne').scrollIntoView({ block: 'start', behavior: ruhig() ? 'auto' : 'smooth' }); nimm(f); });
  an($('.fp-weg'), 'click', () => { foto = null; roh.hidden = true; fotoAuf(); drucken(); $('.fp-mehrfoto').focus(); });
  let nachher = 0; const spaeter = ms => { clearTimeout(nachher); vergleichAlt = true; nachher = setTimeout(async () => { if (await drucke().catch(panne)) stechen(500); }, ms); };
  an(nah, 'input', () => { if (!foto) return; foto.z = nahIn(+nah.value); zeigeRoh(foto); spaeter(420); });
  an(hell, 'input', () => { if (!foto) return; foto.hell = +hell.value; clearTimeout(nachher); nachher = setTimeout(drucken, 220); });
  /* Schieben, auch mit zwei Fingern und mit den Pfeiltasten */
  const finger = new Map(); let greif = null;
  const halten = () => { const P = [...finger.values()], b = bildfeld(); greif = P.length && b ? { x: P.reduce((s, p) => s + p.x, 0) / P.length, y: P.reduce((s, p) => s + p.y, 0) / P.length, d: P.length > 1 ? Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) : 0, fx: foto.x, fy: foto.y, fz: foto.z } : null; };
  function ruecke(q, dx, dy, px) { const b = bildfeld(), s = ausschnitt(q, b.b / b.h), m = s.b / px; q.x = (s.x + s.b / 2 - dx * m) / q.b; q.y = (s.y + s.h / 2 - dy * m) / q.h; const n = ausschnitt(q, b.b / b.h); q.x = (n.x + n.b / 2) / q.b; q.y = (n.y + n.h / 2) / q.h; }
  an(griff, 'pointerdown', e => { if (!foto || nagelt()) return; griff.setPointerCapture(e.pointerId); finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); halten(); stechen.nr = (stechen.nr || 0) + 1; stichel.hidden = true; zeigeRoh(foto); blatt.classList.add('fp-zieht'); clearTimeout(nachher); });
  an(griff, 'pointermove', e => { if (!finger.has(e.pointerId) || !greif) return; finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); const P = [...finger.values()], x = P.reduce((s, p) => s + p.x, 0) / P.length, y = P.reduce((s, p) => s + p.y, 0) / P.length; foto.x = greif.fx; foto.y = greif.fy; foto.z = greif.fz; if (P.length > 1 && greif.d) { foto.z = klemme(greif.fz * Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y) / greif.d, 1, 6); nah.value = nahAus(foto.z); } ruecke(foto, x - greif.x, y - greif.y, griff.clientWidth); zeigeRoh(foto); });
  const lassen = e => { if (!finger.delete(e.pointerId)) return; if (finger.size) return halten(); greif = null; blatt.classList.remove('fp-zieht'); spaeter(60); }; an(griff, 'pointerup', lassen); an(griff, 'pointercancel', lassen);
  an(griff, 'keydown', e => { const R = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], N = { '+': 1.1, '-': 1 / 1.1 }[e.key]; if (!foto || !R && !N) return; e.preventDefault(); if (R) ruecke(foto, R[0] * 14, R[1] * 14, griff.clientWidth); else { foto.z = klemme(foto.z * N, 1, 6); nah.value = nahAus(foto.z); } zeigeRoh(foto); spaeter(500); });
  an(griff, 'wheel', e => { if (!foto || !e.ctrlKey) return; e.preventDefault(); foto.z = klemme(foto.z * Math.exp(-e.deltaY * .01), 1, 6); nah.value = nahAus(foto.z); zeigeRoh(foto); spaeter(300); }, { passive: false });
  /* Hineinziehen und Einfügen */
  const bilddatei = L => [...(L || [])].find(f => /^image\//.test(f.type)); ['dragenter', 'dragover'].forEach(t => an(buehne, t, e => { if (![...(e.dataTransfer || {}).types || []].includes('Files')) return; e.preventDefault(); buehne.classList.add('fp-drop'); }));
  an(buehne, 'dragleave', e => { if (!buehne.contains(e.relatedTarget)) buehne.classList.remove('fp-drop'); }); an(buehne, 'drop', e => { e.preventDefault(); buehne.classList.remove('fp-drop'); const f = bilddatei(e.dataTransfer.files); if (f) nimm(f); else melde(fotomeld, U.foto_fehler); });
  an(document, 'paste', e => { const f = bilddatei((e.clipboardData || {}).files); if (f) { e.preventDefault(); nimm(f); } });
  /* Geliehene Verdächtige */
  const tierAuf = () => $$('[data-leih]').forEach(b => b.setAttribute('aria-pressed', !foto && b.dataset.leih === (Z.leih || TIER[Z.stil]))); tierAuf();
  $$('[data-leih]').forEach(b => an(b, 'click', async () => { abhaengen(); foto = null; Z.leih = b.dataset.leih === TIER[Z.stil] ? '' : b.dataset.leih; sichern(); fotoAuf(); tierAuf(); sagStill(); vergleichAlt = true; const k = Z.leih; try { const q = await tier(k || TIER[Z.stil]); if (await drucke() && k === Z.leih && !foto) { zeigeRoh(q); stechen(1100); } } catch (e) { console.error(e); panne(); } }));

  /* ---------- Epoche wechseln: Das alte Plakat reißt durch, dahinter hängt das neue ---------- */
  const WAND = s => s === 'echt' ? 'west' : s;
  function riss() {   // zwei Hälften des jetzigen Plakats, bereit zum Fallen
    if (ruhig()) return () => {}; const q = leinen || druck, b = blatt.clientWidth, h = blatt.clientHeight, f = Math.min(1.5, devicePixelRatio || 1), P = []; if (!b || !leinen && !druck.complete) return () => {};
    let x = 50; for (let i = 0; i <= 22; i++) { x = klemme(x + (Math.random() - .5) * 5.5, 42, 58); P.push(`${x.toFixed(1)}% ${(i / 22 * 100).toFixed(1)}%`); }
    const H = [0, 1].map(s => { const c = neu('canvas', 'fp-riss'); c.width = b * f; c.height = h * f; c.getContext('2d').drawImage(q, 0, 0, c.width, c.height); c.style.clipPath = `polygon(${s ? '100% 0,' + P.join() + ',100% 100%' : '0 0,' + P.join() + ',0 100%'})`; return c; });
    return () => { blatt.append(...H); ton_.reissen(); H.forEach((c, s) => { const r = s ? 1 : -1; c.animate([{ transform: 'none' }, { transform: `translate(${r * 7}%,1%) rotate(${r * 3}deg)`, offset: .3 }, { transform: `translate(${r * 58}%,46%) rotate(${r * 24}deg)`, opacity: 0 }], { duration: 820, easing: 'cubic-bezier(.4,.1,.8,.6)', fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove()); }); };
  }
  let wandda = 'west';
  async function wandAuf(s) {
    const w = WAND(s); buehne.dataset.stil = s; if (w === wandda) return; wandda = w; const kiste = $('.fp-wand'), alt = kiste.lastElementChild, n = alt.cloneNode(); n.srcset = `${ORT}bild/wand_${w}_900.webp 900w, ${ORT}bild/wand_${w}_1600.webp 1600w`; n.src = `${ORT}bild/wand_${w}_900.webp`; n.className = '';
    try { await n.decode(); } catch (e) { return; } if (wandda !== w) return; n.style.opacity = 0; kiste.append(n); n.getBoundingClientRect(); n.style.opacity = ''; await warte(700); $$('img', kiste).forEach(i => { if (i !== kiste.lastElementChild) i.remove(); });
  }
  async function waehle(s) {
    if (!D.st[s] || s === Z.stil) return; abhaengen(); stechen.nr = (stechen.nr || 0) + 1; roh.hidden = stichel.hidden = true; clearTimeout(uhr1); clearTimeout(uhr2); Z.stil = s; sichern(); fuelle(); tierAuf(); wandAuf(s); sagStill(); zaehl('Epoche', s); const los = riss();
    try {
      if (!geaendert()) { const u = `${ORT}${l}/${s}.webp`; lauf++; const i = await holeBild(u); if (Z.stil !== s) return; druck.srcset = ''; druck.src = u; druck.alt = beschreibung(); druck.hidden = false; if (leinen) { leinen.remove(); leinen.width = 0; leinen = null; } S = null; zeigeRand(); los(); await i; await warte(900); if (Z.stil === s && !leinen) await drucke(); } else if (await drucke()) los();
    } catch (e) { console.error(e); panne(); }
  }
  $$('input[name=stil]', zettel).forEach(e => an(e, 'change', () => waehle(e.value)));
  const zurWand = () => (zweispaltig() ? werk : buehne).scrollIntoView({ block: 'start', behavior: ruhig() ? 'auto' : 'smooth' });
  $$('.fp-nimm').forEach(b => an(b, 'click', () => { zurWand(); setTimeout(() => { waehle(b.dataset.stil); zurWand(); }, ruhig() ? 0 : 500); }));

  /* ---------- Vergehen: Würfel und Liste ---------- */
  const TATEN = $$('.fp-tatk').map(b => ({ b, tat: $('b', b).textContent.replace(/\.$/, ''), alias: setze(D.alias, { a: $('i', b).textContent }), lohn: $('span', b).textContent })); let beutel = [];
  const zieh = L => L[Math.random() * L.length | 0];
  function markiere() { TATEN.forEach(t => t.b.setAttribute('aria-pressed', wert('tat') === t.tat)); }
  function begehe(t) { schreibe('tat', t.tat); schreibe('alias', t.alias); schreibe('lohn', t.lohn); fuelle(); markiere(); clearTimeout(uhr1); clearTimeout(uhr2); abhaengen(); sichern(); sagStill(); vergleichAlt = true; return drucken(); }
  an($('.fp-wurf'), 'click', e => { if (!beutel.length) beutel = TATEN.filter(t => t.tat !== wert('tat')).sort(() => Math.random() - .5); const w = $('i', e.currentTarget); w.style.transform = `rotate(${(w.dreh = (w.dreh || 0) + 360 + 90 * (1 + Math.random() * 3 | 0))}deg)`; Object.keys(D.wurf).forEach(k => { if (k in D.st[Z.stil]) Z.eigen[k] = zieh(D.wurf[k]); }); begehe(beutel.pop()); zaehl('Wuerfel'); });
  /* erst die Felder füllen, dann hinfahren: Die Texte ändern die Höhe des Zettels */
  TATEN.forEach(t => an(t.b, 'click', () => { begehe(t); zurWand(); zaehl('Vergehen'); })); markiere();
  const reiter = $('.fp-reiter'), gruppen = $$('.fp-gruppe');
  if (reiter && gruppen.length) {
    const R = gruppen.map((g, i) => { const b = neu('button', '', $('h3', g).textContent); b.setAttribute('role', 'tab'); b.id = 'vr' + i; b.setAttribute('aria-controls', g.id); g.setAttribute('role', 'tabpanel'); reiter.append(b); return b; }), auf = n => { R.forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; gruppen[i].hidden = i !== n; }); const b = R[n]; if (reiter.scrollWidth > reiter.clientWidth) reiter.scrollTo({ left: b.offsetLeft - (reiter.clientWidth - b.offsetWidth) / 2, behavior: ruhig() ? 'auto' : 'smooth' }); };
    R.forEach((b, i) => { an(b, 'click', () => auf(i)); an(b, 'keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + R.length) % R.length; auf(n); R[n].focus(); } }); }); $('.fp-gruppen').classList.add('fp-reihig'); auf(0);
  }

  /* ---------- Alter, Stempel, Bildtechnik, geheime Botschaft ---------- */
  const alter = $('#fp-alter'), geheim = $('#fp-geheim'), geheimmeld = $('.fp-geheimmeld'); alter.value = Z.alter; geheim.value = Z.geheim;
  an(alter, 'input', () => { Z.alter = +alter.value; gleich(); }); $$('input[name=stempel]').forEach(e => { e.checked = +e.value === +Z.stempel; an(e, 'change', () => { Z.stempel = +e.value; gleich(); if (Z.stempel) ton_.stempeln(); }); });
  $$('input[name=technik]').forEach(e => { e.checked = e.value === Z.technik; an(e, 'change', () => { Z.technik = e.value; gleich(); }); });
  an(geheim, 'input', async () => { Z.geheim = geheim.value; gleich(); await lade(); melde(geheimmeld, TFSatz.verstecke(D.a.klein, Z.geheim, D.a.vorrat).fehlt ? U.geheim_x : ''); });
  if (Z.geheim || Z.stempel || Z.technik || +Z.alter !== 50) extra.open = true;

  /* ---------- Drucken ---------- */
  const druckmeld = $('.fp-druckmeld'), danach = $('.fp-danach'), knoepfe = $$('.fp-knoepfe button,.fp-leer button'), slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const dateiname = () => [U.datei, slug(wert('name') || '')].filter(Boolean).join('-');
  function speichere(b, name) { const a = neu('a'), u = URL.createObjectURL(b); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  function fallZeigen() { const f = D.faelle[Z.stil], a = $('a', danach); a.href = f[0]; a.textContent = f[1]; danach.hidden = false; }
  async function arbeite(meld, tu, fertig) {
    knoepfe.forEach(b => { b.disabled = true; }); const p = q => melde(meld, setze(U.arbeitet, { p: Math.round(q * 100) })); p(0); await warte(30);
    try { await tu(p); melde(meld, fertig); return true; } catch (e) { console.error(e); melde(meld, U.fehler); return false; } finally { knoepfe.forEach(b => { b.disabled = false; }); }
  }
  an($('.fp-pdf'), 'click', () => arbeite(druckmeld, async p => { const S = await satz(Z.stil, angaben(Z.stil), Z.blatt), b = await TFAusgabe.druckdatei(S, { papier: Z.grund, alter: Z.alter / 100, saat: 11, blatt: Z.blatt, teile: +Z.teile, titel: beschreibung(), sprache: l, seite: U.blatt_n }, p); speichere(b, dateiname() + '.pdf'); zaehl('PDF', [Z.stil, Z.blatt, Z.teile].join('-')); fallZeigen(); }, +Z.teile > 1 ? U.fertig_t : U.fertig));
  const alsBild = async p => { const S = await satz(Z.stil, angaben(Z.stil), Z.blatt); return TFAusgabe.bilddatei(S, { art: 'jpg', papier: Z.grund, alter: Z.alter / 100, saat: 11 }, 1600, p); };
  an($('.fp-jpg'), 'click', () => arbeite(druckmeld, async p => { speichere(await alsBild(p), dateiname() + '.jpg'); zaehl('Bild', Z.stil); fallZeigen(); }, U.fertig_b));
  const kannTeilen = () => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(4)], 'a.jpg', { type: 'image/jpeg' })] })); } catch (e) { return false; } }, teilen = async (b, name) => { try { await navigator.share({ files: [new File([b], name, { type: 'image/jpeg' })] }); zaehl('Geteilt', Z.stil); } catch (e) { if (e.name !== 'AbortError') speichere(b, name); } };
  if (kannTeilen()) { const b = $('.fp-teilen'); b.hidden = false; an(b, 'click', () => { let bild; arbeite(druckmeld, async p => { bild = await alsBild(p); }, '').then(ok => ok && teilen(bild, dateiname() + '.jpg')).then(fallZeigen); }); }
  /* Größen in Zoll oder Zentimeter, passend zum Papier */
  function groessen() { const P = { letter: [612, 792], a4: [595.276, 841.89] }[Z.blatt], f = Z.blatt === 'letter' ? 1 / 72 : 2.54 / 72; $$('input[name=teile]').forEach(e => { const n = +e.value; if (n > 1) { let b = (P[0] - 52) * n, h = b * HOCH[Z.blatt] / 1000, m = (P[1] - 52) * n; if (h > m) { b *= m / h; h = m; } e.nextElementSibling.textContent = setze(U.teile[n - 1], { b: Math.round(b * f), h: Math.round(h * f), e: Z.blatt === 'letter' ? U.zoll : U.cm }); } }); }
  [['blatt', () => { groessen(); gleich(); }], ['grund'], ['teile']].forEach(([n, tu]) => $$(`input[name=${n}]`).forEach(e => { e.checked = e.value === String(Z[n]); an(e, 'change', () => { Z[n] = e.value; sichern(); melde(druckmeld, ''); if (tu) tu(); }); })); groessen();
  /* Leere Vorlagen */
  $$('input[name=leerblatt]').forEach(e => { e.checked = e.value === Z.blatt; });
  $$('[data-leer]').forEach(b => an(b, 'click', () => { const s = b.dataset.leer, p = ($('input[name=leerblatt]:checked') || {}).value || Z.blatt, jpg = b.dataset.art === 'jpg'; arbeite($('.fp-leermeld'), async q => { await bereit(s); const S = TFSatz.setze(s, leereAngaben(s), HOCH[p], ''), o = { papier: 'weiss', alter: .25, saat: 11 }; speichere(jpg ? await TFAusgabe.bilddatei(S, o, 1700, q) : await TFAusgabe.druckdatei(S, { ...o, blatt: p, teile: 1, titel: D.jahr[s], sprache: l }, q), [U.datei, slug(D.jahr[s]), p].join('-') + (jpg ? '.jpg' : '.pdf')); zaehl('Vorlage', s + (jpg ? '-jpg' : '')); }, jpg ? U.fertig_b : U.fertig); }));
  $$('.fp-leer img').forEach(i => { i.style.cursor = 'pointer'; an(i, 'click', () => $('[data-leer]', i.parentNode).click()); });

  /* ---------- An die Wand nageln ---------- */
  const zeile = $('.fp-nageln'), knAn = $('.fp-an'), hinweis = $('.fp-klein', zeile), ECKEN = [[3.6, 2.8], [96.4, 2.8], [3.6, 97.2], [96.4, 97.2]], hammer = neu('img', 'fp-hammer'); let naegel = [], drin = 0, mehrKn = [];
  hammer.alt = ''; hammer.hidden = true; platz.append(hammer);
  function nagelt() { return buehne.classList.contains('fp-nagelt'); }
  /* Die Schlagfläche liegt 15,8 % von links und 6,7 % von oben im Bild des Hammers */
  const hammerAn = (x, y) => { hammer.style.left = x - hammer.offsetWidth * .158 + 'px'; hammer.style.top = y - hammer.offsetHeight * .067 + 'px'; }, nagelOrt = b => { const r = b.getBoundingClientRect(), p = platz.getBoundingClientRect(); return [r.left - p.left + r.width * .30, r.top - p.top + r.height * .27]; };
  function abhaengen() { if (!nagelt()) return; naegel.forEach(b => b.remove()); naegel = []; mehrKn.forEach(b => b.remove()); mehrKn = []; hammer.hidden = true; buehne.classList.remove('fp-nagelt'); delete buehne.dataset.n; knAn.hidden = false; melde(hinweis, ''); zeigeRand(); }
  an(knAn, 'click', async () => {
    ausgeschrieben(); if (!leinen) await drucken(); aktiv = ''; if (!hammer.src) { hammer.src = ORT + 'bild/hammer.webp'; try { await hammer.decode(); } catch (e) {} } zurWand(); sagStill(); buehne.classList.add('fp-nagelt'); buehne.dataset.n = 0; drin = 0; rand.hidden = true; griff.hidden = true; roh.hidden = true; knAn.hidden = true; melde(hinweis, U.nagel_p); hammer.hidden = false; ton_.papier();
    naegel = ECKEN.map(([x, y]) => { const b = neu('button', 'fp-nagel'); b.setAttribute('aria-label', U.nagel_1); b.style.cssText = `left:${x}%;top:${y}%`; an(b, 'click', () => schlag(b)); blatt.append(b); return b; }); const [x, y] = nagelOrt(naegel[0]); hammerAn(x + 26, y - 22); if (zweispaltig()) naegel[0].focus({ preventScroll: true }); tonknopf();
  });
  an(buehne, 'pointermove', e => { if (!nagelt() || e.pointerType !== 'mouse' || drin === 4 || hammer.dataset.schlaegt) return; const p = platz.getBoundingClientRect(); hammerAn(e.clientX - p.left + 14, e.clientY - p.top - 18); });
  async function schlag(b) {
    if (b.dataset.t || hammer.dataset.schlaegt) return; hammer.dataset.schlaegt = 1;
    for (let t = 1; t < 3; t++) {
      const [x, y] = nagelOrt(b); hammerAn(x, y); if (!ruhig()) await hammer.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(32deg)', offset: .62, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'rotate(0)' }], { duration: t === 1 ? 300 : 260 }).finished; if (!nagelt()) { delete hammer.dataset.schlaegt; return; }
      b.dataset.t = t; ton_.hammer(t); if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {} kruemel(b); buehne.classList.remove('fp-ruckt'); buehne.getBoundingClientRect(); if (!ruhig()) buehne.classList.add('fp-ruckt'); if (t === 1) await warte(ruhig() ? 90 : 60);
    }
    delete hammer.dataset.schlaegt; buehne.dataset.n = ++drin; const n = naegel.find(q => !q.dataset.t);
    if (n) { const fokus = document.activeElement === b || document.activeElement === document.body; await warte(160); if (!nagelt()) return; if (!matchMedia('(hover:hover)').matches || ruhig()) { const [x, y] = nagelOrt(n); hammerAn(x + 26, y - 22); } if (fokus && zweispaltig()) n.focus({ preventScroll: true }); return; }
    zaehl('Genagelt', Z.stil); melde(hinweis, U.nagel_ok); const w = neu('button', 'fp-knopf', U.wand), a = neu('button', 'fp-text', U.ab); an(w, 'click', wandbild); an(a, 'click', () => { abhaengen(); knAn.focus({ preventScroll: true }); }); mehrKn.push(w, a); zeile.append(w, a);
  }
  function kruemel(b) { if (ruhig()) return; const r = b.getBoundingClientRect(), p = platz.getBoundingClientRect(); for (let i = 0; i < 7; i++) { const k = neu('i', 'fp-krume'), g = 2 + Math.random() * 3; k.style.cssText = `left:${r.left - p.left + r.width * .345}px;top:${r.top - p.top + r.height * .32}px;width:${g}px;height:${g}px`; platz.append(k); k.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 70}px,${-14 + Math.random() * 20}px)`, opacity: 1, offset: .35 }, { transform: `translate(${(Math.random() - .5) * 110}px,${90 + Math.random() * 90}px)`, opacity: 0 }], { duration: 500 + Math.random() * 350, easing: 'cubic-bezier(.3,.2,.7,1)' }).finished.then(() => k.remove(), () => k.remove()); } }
  const KOPFNAGEL = [.345, .32];
  async function wandbild() {
    let c; const ok = await arbeite(druckmeld, async p => {
      const B = 1080, H = 1350, w = await holeBild(`${ORT}bild/wand_${WAND(Z.stil)}_1600.webp`), nagelbild = await holeBild(ORT + 'bild/nagel.webp'), S = await satz(Z.stil, angaben(Z.stil), Z.blatt); p(.2); await warte(20); c = neu('canvas'); c.width = B; c.height = H; const k = c.getContext('2d'), f = Math.max(B / w.naturalWidth, H / w.naturalHeight), h = 1200, b = Math.round(h * 1000 / S.h), x = (B - b) / 2, y = (H - h) / 2; k.imageSmoothingQuality = 'high'; k.drawImage(w, (B - w.naturalWidth * f) / 2, (H - w.naturalHeight * f) / 2, w.naturalWidth * f, w.naturalHeight * f);
      const q = await TFAusgabe.male(S, { s: b / 1000 * 1.25, papier: 'png', alter: Z.alter / 100, saat: 11 }, { x: 0, y: 0, b: Math.round(b * 1.25), h: Math.round(h * 1.25) }, r => p(.2 + r * .7)); k.save(); k.shadowColor = 'rgba(0,0,0,.6)'; k.shadowBlur = 16; k.shadowOffsetY = 7; k.shadowOffsetX = 3; k.drawImage(q, x, y, b, h); k.restore(); const g = b * .15, n = nagelbild.naturalWidth / 3; ECKEN.forEach(e => k.drawImage(nagelbild, 2 * n, 0, n, nagelbild.naturalHeight, x + b * e[0] / 100 - g * KOPFNAGEL[0], y + h * e[1] / 100 - g * KOPFNAGEL[1], g, g));
    }, U.fertig_b); if (!ok) return; const b = await TFAusgabe.blob(c, 'image/jpeg', .9), name = dateiname() + '-wall.jpg'; zaehl('Wandbild', Z.stil); fallZeigen(); if (kannTeilen() && matchMedia('(hover:none)').matches) teilen(b, name); else speichere(b, name);
  }

  /* ---------- Geräusche, alle gerechnet: Hammer, reißendes Papier, Stempel ---------- */
  const ton_ = (() => {
    let A = null, still = false; try { still = localStorage.getItem('tf_plakat_still') === '1'; } catch (e) {}
    const auf = () => { if (still) return null; try { A = A || new (window.AudioContext || window.webkitAudioContext)(); if (A.state === 'suspended') A.resume(); return A; } catch (e) { return null; } };
    const rausch = (a, ms, form) => { const n = a.sampleRate * ms / 1000 | 0, p = a.createBuffer(1, n, a.sampleRate), d = p.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * form(i / n); const q = a.createBufferSource(); q.buffer = p; return q; };
    const durch = (a, q, art, f, g, v) => { const k = a.createBiquadFilter(), l = a.createGain(); k.type = art; k.frequency.value = f; k.Q.value = g; l.gain.value = v; q.connect(k).connect(l).connect(a.destination); return k; };
    const klang = (a, f0, f1, ms, v, art) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = art || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + ms / 1000); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + ms / 1000); o.connect(g).connect(a.destination); o.start(t); o.stop(t + ms / 1000); };
    return {
      get still() { return still; }, schalte() { still = !still; try { localStorage.setItem('tf_plakat_still', still ? '1' : '0'); } catch (e) {} },
      hammer(t) { const a = auf(); if (!a) return; const h = t > 1 ? 1.16 : 1; klang(a, 190 * h, 62, 130, .5); klang(a, 2350 * h, 2200 * h, 150, .07, 'triangle'); klang(a, 3710 * h, 3600 * h, 90, .035); const q = rausch(a, 60, x => Math.pow(1 - x, 5)); durch(a, q, 'bandpass', 1500 * h, .8, .55); q.start(); },
      reissen() { const a = auf(); if (!a) return; const q = rausch(a, 430, x => (Math.random() < .3 + x * .5 ? 1 : .22) * Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.05)), .6)), k = durch(a, q, 'bandpass', 2600, .7, .2); k.frequency.linearRampToValueAtTime(5200, a.currentTime + .43); q.start(); },
      papier() { const a = auf(); if (!a) return; const q = rausch(a, 260, x => Math.pow(1 - x, 2) * (Math.random() < .25 ? 1 : .15)); durch(a, q, 'highpass', 2200, .5, .12); q.start(); },
      stempeln() { const a = auf(); if (!a) return; klang(a, 120, 55, 110, .45); const q = rausch(a, 45, x => Math.pow(1 - x, 4)); durch(a, q, 'lowpass', 900, .6, .5); q.start(); }
    };
  })();
  function tonknopf() { if ($('.fp-ton', zeile)) return; const b = neu('button', 'fp-text fp-ton', ton_.still ? U.ton_an : U.ton_aus); an(b, 'click', () => { ton_.schalte(); b.textContent = ton_.still ? U.ton_an : U.ton_aus; }); zeile.append(b); }

  /* ---------- Film und Wirklichkeit: mit den eigenen Angaben, sobald jemand hinsieht ---------- */
  let vergleichAlt = geaendert(), vergleichNah = false, vergleichLauf = 0;
  async function vergleiche() {
    if (!vergleichAlt || !vergleichNah) return; vergleichAlt = false; const nr = ++vergleichLauf;
    for (const s of ['west', 'echt']) { const f = $(`[data-paar=${s}]`), i = f && $('img,canvas', f); if (!i) continue; try { const T = await satz(s, angaben(s, { mitfoto: false, stempel: '' }), HAUS); if (nr !== vergleichLauf) return; const c = TFDruck.drucke(T, { s: klemme(i.clientWidth * Math.min(devicePixelRatio || 1, 2) / 1000, .5, 1), alter: Z.alter / 100, papier: 'alt', saat: 11 }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', $('figcaption', f).textContent); i.replaceWith(c); } catch (e) { console.error(e); } await warte(30); }
  }
  if (window.IntersectionObserver) new IntersectionObserver(E => { vergleichNah = E[0].isIntersecting; if (vergleichNah) setTimeout(vergleiche, 250); }, { rootMargin: '200px' }).observe($('.fp-paar'));

  /* ---------- Los ---------- */
  fuelle(); fotoAuf(); if (Z.stil !== 'west') wandAuf(Z.stil);
  if (geaendert() && (eigene() || Z.leih || Z.stil !== 'west' || Z.blatt === HAUS)) drucken(); else if (Z.stil !== 'west') { druck.srcset = ''; druck.src = `${ORT}${l}/${Z.stil}.webp`; druck.alt = beschreibung(); }
  /* Sonst in Ruhe vorladen, damit das erste Antippen sofort trifft */
  const vor = () => { if (S || leinen || (navigator.connection || {}).saveData) return; bereit(Z.stil).then(async () => { if (!S && !leinen) { const T = TFSatz.setze(Z.stil, angaben(Z.stil), HOCH[HAUS], Z.technik); if (Z.blatt === HAUS && !S) { S = T; zeigeRand(); } } }).catch(() => {}); };
  an(window, 'load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(vor), 1200)); if (document.readyState === 'complete') setTimeout(vor, 1200); an(werk, 'pointerenter', vor, { once: true });
})();
