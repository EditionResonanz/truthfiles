/* Einsteinrätsel (tools/themen.py einstein(), einstein.css): Fenster antippen, Licht machen, Notizen haken sich ab, Hinweise in drei Stufen.
   Ohne dieses Skript bleiben alle Notizen, Lösungen und das PDF lesbar. Gespeichert wird nur auf dem Gerät (localStorage tf_einstein). */
(() => {
  const daten = document.getElementById('einstein-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), U = D.ui, KEY = 'tf_einstein', STUFEN = Object.keys(D.stufen), REIHEN = ['ding', 'wer', 'tier', 'trank', 'tuer'], FARBEN = ['rot', 'gruen', 'blau', 'gelb', 'weiss'];
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], an = (e, a, f, o) => e.addEventListener(a, f, o);
  const setze = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m), N = d => D.dinge[d];
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const knopf = (k, x, f) => { const b = neu('button', k, x); b.type = 'button'; an(b, 'click', f); return b; };
  const svg = (p, k = '', b = 24) => `<svg class="${k}" viewBox="0 0 ${b} ${b}" aria-hidden="true"><path d="${p}"/></svg>`;
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, breit = () => matchMedia('(min-width:900px),(min-width:640px) and (max-height:500px)').matches;
  const zaehl = a => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Einsteinrätsel', a, s]); } catch (e) {} };
  const ZEICHEN = { ding: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', wer: 'M12 11.5a4 4 0 100-8 4 4 0 000 8zM4.5 21c.6-4.600 3.600-6.800 7.500-6.800s6.900 2.200 7.500 6.800', tier: 'M12 12.200c-2.600 0-5 2.700-5 5 0 1.700 1.200 2.600 2.600 2.600 1 0 1.500-.5 2.400-.5s1.400.5 2.400.5c1.400 0 2.600-.9 2.600-2.600 0-2.300-2.400-5-5-5zM6.600 10.600a1.500 1.900 0 11-3 0 1.500 1.900 0 013 0zM11 6.400a1.500 2 0 11-3 0 1.500 2 0 013 0zM16 6.400a1.500 2 0 11-3 0 1.500 2 0 013 0zM20.400 10.600a1.500 1.900 0 11-3 0 1.500 1.900 0 013 0z', trank: 'M5 8.500h11V15a4.500 4.500 0 01-4.500 4.500h-2A4.500 4.500 0 015 15zM16 10h1.500a2.500 2.500 0 010 5H16M8.500 5.500V3.500M12.500 5.500V3.500', tuer: 'M12 3.500c3.600 4.300 5.600 7.200 5.600 10.200a5.600 5.600 0 01-11.200 0c0-3 2-5.900 5.600-10.200z', land: 'M6 21V4M6 5c4-2 7.500 2 12.500 0v8.500c-5 2-8.500-2-12.500 0', spiel: 'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01' };
  const X = 'M5 5l14 14M19 5L5 19';

  // ---------- Was eine Notiz behauptet, a, b und c sind Hausnummern ----------
  const PASST = { gleich: (a, b) => a === b, nicht: (a, b) => a !== b, neben: (a, b) => Math.abs(a - b) === 1, nichtneben: (a, b) => Math.abs(a - b) > 1, direkt: (a, b) => b === a + 1, eins: (a, b) => Math.abs(a - b) === 2,
    zwischen: (a, b, c) => (a < b && b < c) || (c < b && b < a), mitten: (a, b, c) => Math.abs(a - b) === 1 && Math.abs(b - c) === 1 && a !== c, haus1: a => a === 1, haus2: a => a === 2, haus3: a => a === 3 };

  // ---------- Stand je Rätsel: p Licht (Ding: Haus), x Kreuze (Ding:Haus), l als gelogen markiert, h Hinweise, t Zeit in ms, f gelöst, b Zusatzfrage gelöst ----------
  const leer = () => ({ p: {}, x: [], l: 0, h: 0, t: 0, f: 0, b: 0 }), Z = { a: 'fuenf', s: {} };
  for (const k of STUFEN) { const S = D.stufen[k]; S.von = {}; for (const r in S.reihen) S.reihen[r].forEach(d => S.von[d] = r); Z.s[k] = leer(); }
  try {
    const alt = JSON.parse(localStorage.getItem(KEY)); if (alt && STUFEN.includes(alt.a)) Z.a = alt.a;
    for (const k of STUFEN) {
      const a = alt && alt.s && alt.s[k], S = D.stufen[k], z = Z.s[k], belegt = new Set(); if (!a) continue;
      for (const d in a.p) { const h = a.p[d], ort = S.von[d] + h; if (S.von[d] && h >= 1 && h <= S.n && !belegt.has(ort)) { belegt.add(ort); z.p[d] = h; } }
      z.x = (Array.isArray(a.x) ? a.x : []).filter(x => { const [d, h] = String(x).split(':'); return S.von[d] && h >= 1 && h <= S.n; });
      for (const f of ['l', 'h', 't', 'f', 'b']) z[f] = Math.max(0, +a[f] || 0); if (z.l > S.hinweise.length) z.l = 0;
    }
  } catch (e) {}
  const merke = () => { try { localStorage.setItem(KEY, JSON.stringify(Z)); } catch (e) {} };
  let s, S, z, zurueck = [], tipp = null;
  const inn = (h, r) => S.reihen[r] && S.reihen[r].find(d => z.p[d] === h), titel = r => D.namen[S.namen[r]], haeuser = () => [...Array(S.n).keys()].map(i => i + 1);

  // ---------- Bühne bauen ----------
  const gitter = $('.egrid'), links = $('.elinks'), hof = $('.ehof'), buehne = $('.ebuehne'), gasse = $('.egasse'), ende = $('.eende'), heft = $('.eheft'), kopf = [$('.ekopf h1'), $('.ekopf .lead')], TX = [2.2, 21.2, 40.5, 59.7, 78.9, 97.8];
  const lage = (e, w) => { for (const k in w) e.style.setProperty('--' + k, +w[k].toFixed(3)); return e; };
  const ZELLEN = [], voll = neu('i', 'evoll'), wand = neu('i', 'ewand');
  buehne.prepend(wand); buehne.setAttribute('role', 'group');
  D.fenster.forEach((f, i) => REIHEN.forEach(r => {
    const [x, y, w, h] = f[r], c = { h: i + 1, r, d: undefined };
    c.schein = lage(neu('i', 'eschein'), r === 'tuer' ? { sx: TX[i] - 1.6, sy: 72.4, sw: TX[i + 1] - TX[i] + 3.2, sh: 27.6 } : { sx: x - w * .2, sy: y - h * .15, sw: w * 1.4, sh: h * 1.36 });
    c.b = lage(knopf('ez ' + r, null, () => oeffne(c)), { x, y, w, h }); c.b.style.setProperty('--n', i + REIHEN.indexOf(r) * 2); c.b.setAttribute('aria-haspopup', 'dialog');
    c.glas = neu('span', 'eglas'); c.geist = neu('span'); c.punkte = neu('span', 'epunkte'); c.name = neu('span', 'ename');
    if (r === 'ding' || (r === 'wer' && i % 2)) c.glas.style.clipPath = `polygon(${D.bogen[r === 'wer' ? 'wer' : i % 2 ? 'flach' : 'hoch']})`;
    c.b.append(c.geist, c.punkte, c.glas, c.name); ZELLEN.push(c);
  }));
  gasse.append(...ZELLEN.map(c => c.schein), voll, ...ZELLEN.map(c => c.b), ...D.fenster.map((f, i) => { const e = lage(neu('span', 'enr', i + 1), { x: f.tuer[0] - 3.05 }); e.setAttribute('aria-hidden', 'true'); return e; }));
  const schild = neu('p', 'eschild'); buehne.append(schild); an(buehne, 'scroll', () => { buehne.scrollTop = buehne.scrollLeft = 0; });   // ältere Browser ohne overflow:clip
  const zelle = (h, r) => ZELLEN.find(c => c.h === h && c.r === r);
  an(gasse, 'keydown', e => {   // mit den Pfeiltasten von Fenster zu Fenster
    const c = ZELLEN.find(c => c.b === document.activeElement), g = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!c || !g) return;
    e.preventDefault(); const r = Object.keys(S.reihen), n = zelle(c.h + g[0], r[r.indexOf(c.r) + g[1]]); if (n && n.h <= S.n) { ZELLEN.forEach(x => x.b.tabIndex = x === n ? 0 : -1); n.b.focus({ preventScroll: true }); }
  });

  // Leiste und Zettel
  const leiste = neu('div', 'eleiste nurjs'), hin = knopf('ehin', U.hinweis, () => hinweis()), weiss = knopf('', U.weiss, () => frage()), rueck = knopf('ebild', null, () => { const a = zurueck.pop(); if (a) { Object.assign(z, JSON.parse(a)); geaendert(true); } }), tab = knopf('ebild', null, () => tafel(!gitter.classList.contains('alstab')));
  rueck.innerHTML = svg('M8.500 5.500L4 10l4.500 4.500M4.500 10h10a5 5 0 010 10H11'); rueck.title = U.zurueck; rueck.setAttribute('aria-label', U.zurueck); tab.innerHTML = svg('M4 5h16v14H4zM4 9.700h16M4 14.300h16M9.300 5v14M14.700 5v14'); tab.title = U.tabelle; tab.setAttribute('aria-label', U.tabelle);
  leiste.append(hin, weiss, rueck, tab);
  const zettel = neu('div', 'ezettel'), wort = neu('p'), zu = knopf('', null, () => { sag(''); hin.focus({ preventScroll: true }); }); zu.innerHTML = svg(X); zu.setAttribute('aria-label', U.schliessen); wort.setAttribute('role', 'status'); zettel.append(wort, zu); zettel.hidden = true;
  links.append(leiste, zettel);
  function sag(t) { wort.textContent = t || ''; zettel.hidden = !t; }

  // Notizbuch: jede Notiz lässt sich antippen, im Rätsel mit der Lüge auch abstempeln
  const stand = neu('p', 'estand nurjs'); stand.setAttribute('role', 'status'); $('.eblock').append(stand, knopf('eneu nurjs', U.neu, () => vonvorn()));
  $$('.estufe').forEach(a => {
    a.setAttribute('role', 'tabpanel'); a.setAttribute('aria-labelledby', 't' + a.id.slice(1)); const luege = D.stufen[a.dataset.s].falsch; $('.enotizen', a).classList.toggle('mitluege', !!luege);
    $$('.enotizen li', a).forEach((li, i) => {
      const b = knopf('en', li.textContent, () => heb(li.classList.contains('merk') ? 0 : [i + 1])), ob = neu('span', 'nurhoer'); b.append(ob); li.textContent = ''; li.append(b); li.insertAdjacentHTML('beforeend', svg('M6 17l7 8L27 6', '', 32));
      if (luege) { const l = knopf('estempel', null, () => { vorher(); z.l = z.l === i + 1 ? 0 : i + 1; geaendert(); }); l.append(neu('span', '', U.gelogen)); l.setAttribute('aria-label', setze(U.gelogen_l, { n: i + 1 })); li.append(l); }
    });
  });
  const notizen = () => $$('.estufe.an .enotizen li');
  function heb(nr, ruf) {   // Notizen anstreichen, dazu die Fenster, um die es darin geht
    notizen().forEach((li, i) => li.classList.toggle('merk', !!nr && nr.includes(i + 1)));
    const d = nr ? nr.flatMap(n => S.hinweise[n - 1].slice(1)) : []; ZELLEN.forEach(c => c.b.classList.toggle('heb', !!c.d && d.includes(c.d)));
    if (!ruf || !nr || !nr.length) return; const o = notizen()[nr[0] - 1].getBoundingClientRect(), oben = breit() ? 10 : Math.min(links.getBoundingClientRect().bottom, links.offsetHeight) + 8;
    if (o.top < oben || o.bottom > innerHeight - 10) scrollBy({ top: o.top - oben - (breit() ? innerHeight * .3 : 4), behavior: ruhig() ? 'auto' : 'smooth' });
  }

  // ---------- Malen ----------
  function pruefe(i) {   // 1 erfüllt, -1 geht nicht mehr auf, 0 noch offen
    const [art, ...d] = S.hinweise[i], orte = d.map(x => z.p[x] ? [z.p[x]] : haeuser().filter(h => !inn(h, S.von[x])));
    const geht = (k, o) => k === d.length ? PASST[art](...o) : orte[k].some(h => geht(k + 1, [...o, h]));
    return !geht(0, []) ? -1 : d.every(x => z.p[x]) ? 1 : 0;
  }
  const passe = (e, breite) => { e.style.setProperty('--s', 1); const w = e.offsetWidth; if (w > breite) e.style.setProperty('--s', Math.max(.6, breite / w).toFixed(3)); };
  const passeAlle = () => { const b = gasse.clientWidth * .191 - 3; ZELLEN.forEach(c => c.d && passe(c.name, b)); };
  function male(belebt, welle) {
    let v = 0;
    for (const c of ZELLEN) {
      const da = S.reihen[c.r] && c.h <= S.n, d = da ? inn(c.h, c.r) : undefined; c.b.hidden = !da;
      if (d !== c.d) {
        c.d = d; c.b.classList.toggle('an', !!d); c.schein.classList.toggle('an', !!d); [c.b, c.schein].forEach(e => { e.classList.remove('springt'); e.style.removeProperty('--v'); });
        if (d) {
          if (c.r === 'tuer') { c.glas.className = 'eglas t'; lage(c.glas, { c: c.h - 1, z: FARBEN.indexOf(d) }); } else { const [b, x, y] = D.glas[d]; c.glas.className = 'eglas b' + b; lage(c.glas, { c: x, z: y }); }
          c.name.textContent = N(d);
          if (belebt) { void c.b.offsetWidth; [c.b, c.schein].forEach(e => { if (welle) e.style.setProperty('--v', (c.h * 90 + REIHEN.indexOf(c.r) * 130) + 'ms'); e.classList.add('springt'); }); v++; }
        }
      }
      if (da) {
        c.b.setAttribute('aria-label', setze(U.zelle, { n: c.h, r: titel(c.r)[0], d: d ? N(d) : U.dunkel }));
        const weg = S.reihen[c.r].map(x => z.x.includes(x + ':' + c.h)); c.punkte.replaceChildren(...(weg.includes(true) ? weg.map(w => neu('i', w ? 'raus' : '')) : []));
      }
    }
    notizen().forEach((li, i) => {
      const gelogen = z.l === i + 1, w = gelogen ? 0 : pruefe(i); li.classList.toggle('gut', w === 1); li.classList.toggle('bruch', w === -1); li.classList.toggle('luege', gelogen);
      $('.nurhoer', li).textContent = w ? ', ' + (w > 0 ? U.passt : U.passt_nicht) : ''; const l = $('.estempel', li); if (l) l.setAttribute('aria-pressed', gelogen);
    });
    const m = Object.keys(S.von).length, n = Object.keys(z.p).length; stand.textContent = setze(U.stand, { n, m }); rueck.disabled = !zurueck.length;
    if (tafelteil) maleTafel(); passeAlle(); return v;
  }

  // ---------- Züge ----------
  const vorher = () => { zurueck.push(JSON.stringify({ p: z.p, x: z.x, l: z.l })); if (zurueck.length > 80) zurueck.shift(); };
  function geaendert(still) {
    tipp = null; hin.textContent = U.hinweis; sag(''); heb(0); male(!still); merke();
    if (Object.keys(z.p).length === Object.keys(S.von).length) { if (Object.keys(S.loesung).every(d => z.p[d] === S.loesung[d])) { z.b = S.zusatz && (!S.falsch || z.l === S.falsch) ? 1 : 0; fertig(); } else if (!still) sag(U.h_f1); }
  }
  function zuende(d, h) { const alt = inn(h, S.von[d]); if (alt) delete z.p[alt]; z.p[d] = h; z.x = z.x.filter(x => x !== d + ':' + h); }
  const setz = (d, h) => { vorher(); zuende(d, h); geaendert(); }, nimm = d => { vorher(); delete z.p[d]; geaendert(); };
  const kreuz = (d, h) => { vorher(); const k = d + ':' + h; if (z.x.includes(k)) z.x = z.x.filter(x => x !== k); else { z.x.push(k); if (z.p[d] === h) delete z.p[d]; } geaendert(); };
  let seit = 0, laeuft = false;   // die Uhr läuft nur, solange die Seite zu sehen ist
  const uhrAn = () => { if (!z.f && !seit && !document.hidden) seit = performance.now(); }, uhrHalt = () => { if (seit) { z.t += performance.now() - seit; seit = 0; } };
  const los = () => { if (!laeuft && !z.f) { laeuft = true; if (!z.t) zaehl('begonnen'); } if (laeuft) uhrAn(); };
  an(document, 'visibilitychange', () => { if (document.hidden) { uhrHalt(); merke(); } else if (laeuft) uhrAn(); }); an(window, 'pagehide', () => { uhrHalt(); merke(); });

  // ---------- Auswahl ----------
  let fach = null, offen = null;
  function schliess(zurueckzu) { if (!fach) return; fach.remove(); fach = null; ZELLEN.forEach(c => c.b.classList.remove('wahl')); const o = offen; offen = null; if (zurueckzu && o) o.focus({ preventScroll: true }); }
  function bild(d, h) { const r = S.von[d], i = neu('i'); if (r === 'tuer') { i.className = 'ek t'; lage(i, { c: h - 1, z: FARBEN.indexOf(d) }); } else { const [b, x, y] = D.glas[d]; i.className = 'ek b' + b; lage(i, { c: x, z: y }); } return i; }
  function kasten(anker, oben, klein, gross, dinge, tu, fuss) {
    schliess(); offen = anker; fach = neu('div', 'efach'); fach.setAttribute('role', 'dialog'); fach.setAttribute('aria-label', (klein ? klein + ': ' : '') + gross);
    const h = neu('h3'); if (klein) h.append(neu('small', '', klein)); const f = neu('span', '', gross); h.append(f); const ul = neu('ul', dinge.length === 3 ? 'drei' : dinge.length > 5 ? 'viele' : ''), x = knopf('ezu', null, () => schliess(true)); x.innerHTML = svg(X); x.setAttribute('aria-label', U.schliessen);
    ul.append(...dinge.map(tu)); fach.append(h, ul, ...(fuss || []), x); links.append(fach); $$('b', ul).forEach(b => passe(b.firstChild, b.clientWidth)); stelle(anker, oben);
    const k = $$('button', ul); (k.find(b => b.getAttribute('aria-pressed') === 'true') || k[0]).focus({ preventScroll: true });
    an(fach, 'keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); return schliess(true); }
      const i = k.indexOf(document.activeElement), n = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : -9; if (i >= 0 && k[n]) { e.preventDefault(); k[n].focus(); }
      if (/^[1-5]$/.test(e.key) && k[e.key - 1]) { e.preventDefault(); k[e.key - 1].click(); }
    });
    return f;
  }
  function stelle(anker, oben) {   // neben dem Fenster; am Handy unten, dann rückt die Gasse so weit hoch, dass das Fenster frei bleibt
    const a = anker.getBoundingClientRect(), f = fach.getBoundingClientRect(), o = links.getBoundingClientRect();
    if (!breit()) { const zuviel = a.bottom + 26 - (innerHeight - f.height); if (zuviel > 0) scrollBy({ top: zuviel, behavior: ruhig() ? 'auto' : 'smooth' }); return; }
    const m = a.left + a.width / 2 - o.left, x = Math.max(4, Math.min(o.width - f.width - 4, m - f.width / 2)), hoch = oben ?? a.top + a.height / 2 > innerHeight * .5, y = hoch ? a.top - o.top - f.height - 16 : a.bottom - o.top + 30;
    fach.classList.add(hoch ? 'oben' : 'unten'); fach.style.left = x + 'px'; fach.style.top = Math.max(4, y) + 'px'; fach.style.setProperty('--pfeil', (m - x).toFixed(0));
  }
  const teilbar = (d, h, f) => { const li = neu('li'), b = knopf('', null, () => f(b, d)), t = neu('b'); t.append(neu('span', '', N(d))); b.append(bild(d, h), t); li.append(b); return li; };
  function oeffne(c) {
    if (z.f) return; if (offen === c.b) return schliess(true); los(); let weg = false; const h = c.h;
    const zustand = () => $$('li button', fach).forEach((b, i) => { const d = S.reihen[c.r][i], wo = z.p[d]; b.setAttribute('aria-pressed', wo === h); b.classList.toggle('woanders', !!wo && wo !== h); b.classList.toggle('raus', z.x.includes(d + ':' + h)); b.lastChild.textContent = wo && wo !== h ? setze(U.schon, { n: wo }) : ''; });
    const waehl = (b, d) => { if (weg) { kreuz(d, h); zustand(); return; } const da = z.p[d] === h; schliess(true); da ? nimm(d) : setz(d, h); };
    const aus = knopf('', U.aus, () => { weg = !weg; aus.setAttribute('aria-pressed', weg); text.textContent = weg ? U.aus_tu : titel(c.r)[1]; }), dunkel = knopf('', U.leeren, () => { const d = inn(h, c.r); schliess(true); if (d) nimm(d); }), fuss = neu('div', 'efuss');
    aus.setAttribute('aria-pressed', 'false'); fuss.append(aus); if (inn(h, c.r)) fuss.append(dunkel);
    const text = kasten(c.b, undefined, setze(U.haus, { n: h }), titel(c.r)[1], S.reihen[c.r], d => { const li = teilbar(d, h, waehl); li.firstChild.append(neu('small')); return li; }, [fuss]);
    zustand(); ZELLEN.forEach(x => { x.b.classList.toggle('wahl', x === c); x.b.tabIndex = x === c ? 0 : -1; });
  }
  function frage() {   // „Ich weiß es“: wer es ist, steht fest, auch wenn noch nicht überall Licht brennt
    if (offen === weiss) return schliess(true); los(); const ziel = S.loesung[S.frage], meld = neu('p', 'efalsch'); meld.setAttribute('role', 'alert');
    kasten(weiss, true, '', S.f, S.reihen.wer, d => teilbar(d, 1, (b, d) => { if (S.loesung[d] === ziel) { schliess(); S.zusatz ? zusatz() : fertig(); } else { b.classList.add('raus'); z.h++; merke(); meld.textContent = setze(U.nein, { d: N(d) }); zaehl('falsch'); if (breit()) stelle(weiss, true); } }), [meld]);
  }
  function zusatz() {   // wer nur die Hauptfrage beantwortet hat, darf vor der Auflösung noch eine zweite lösen
    const meld = neu('p', 'efalsch'), fuss = neu('div', 'efuss'), gut = () => { schliess(); z.b = 1; zaehl('Zusatzfrage gelöst'); fertig(); }, nein = (b, t) => { b.classList.add('raus'); z.h++; merke(); meld.textContent = t; if (breit()) stelle(weiss, true); };
    if (S.falsch && z.l === S.falsch) return gut(); meld.setAttribute('role', 'alert'); fuss.append(knopf('', U.zeigen, () => { schliess(); fertig(); }));
    if (S.falsch) kasten(weiss, true, U.bonus, S.zusatz, S.hinweise.map((h, i) => i + 1), n => { const li = neu('li'), b = knopf('enummer', null, () => n === S.falsch ? gut() : nein(b, setze(U.wahr, { n }))), t = neu('b'); t.append(neu('span', '', n)); b.append(t); li.append(b); return li; }, [fuss, meld]);
    else kasten(weiss, true, U.bonus, S.zusatz, S.reihen.wer, d => teilbar(d, 1, (b, d) => S.loesung[d] === S.loesung.wasser ? gut() : nein(b, setze(U.nein, { d: N(d) }))), [fuss, meld]);
  }
  an(document, 'pointerdown', e => { if (fach && !fach.contains(e.target) && !(offen && offen.contains(e.target)) && !(e.target.closest && e.target.closest('.ez'))) schliess(); });
  an(document, 'keydown', e => { if (e.key === 'Escape') { if (fach) schliess(true); else heb(0); } });

  // ---------- Hinweise: erst die Notiz, dann das Ding, dann das Licht. Falsche Lichter und Kreuze gehen vor ----------
  const reihe = z => z.length > 1 ? [z.slice(0, -1).join(', '), U.und, z[z.length - 1]].join(' ') : '' + z[0];
  function naechster() {
    const L = S.loesung, d = S.kette.map(k => k[0]).find(d => z.p[d] && z.p[d] !== L[d]), x = z.x.find(x => { const [d, h] = x.split(':'); return L[d] === +h; });
    if (d) return { t: [U.h_f1, setze(U.h_f2, { d: N(d), n: z.p[d] })], tu: () => { nimm(d); return setze(U.h_f3, { d: N(d) }); } };
    if (x) { const [d, h] = x.split(':'); return { t: [U.h_k1, setze(U.h_k2, { d: N(d), n: h })], tu: () => { kreuz(d, +h); return U.h_k3; } }; }
    if (S.falsch && z.l !== S.falsch) return z.l ? { t: [setze(U.h_l, { n: z.l })] } : { t: S.luege.slice(0, 2), m: [[1, 4, 7, 10, 13], [2, 4, 6, 14, 15]], tu: () => { vorher(); z.l = S.falsch; geaendert(); return S.luege[2]; } };
    const [ding, haus, notiz, bekannt] = S.kette.find(k => !z.p[k[0]]) || []; if (!ding) return null;
    const eins = !notiz.length ? setze(U.h_0, { r: titel(S.von[ding])[0] }) : setze(notiz.length > 1 ? U.h_n : U.h_1, { n: reihe(notiz) });
    const zwei = [setze(U.h_d, { d: N(ding) }), S.gruende[ding] || (bekannt.length ? setze(U.h_b, { b: reihe(bekannt.map(b => setze(U.h_b1, { d: N(b), n: L[b] }))) }) : '')].join(' ').trim();
    return { t: [eins, zwei], m: [notiz, notiz], tu: () => { setz(ding, haus); return setze(U.h_z, { d: N(ding), n: haus }); } };
  }
  function hinweis() {
    if (z.f) return; los(); schliess(); if (!tipp) tipp = { ...naechster(), i: 0 }; if (!tipp.t) { tipp = null; return; }
    z.h++; zaehl('Hinweis'); const i = tipp.i++;
    if (i < tipp.t.length) { sag(tipp.t[i]); if (tipp.m) heb(tipp.m[i], !i); hin.textContent = i + 1 < tipp.t.length ? U.genauer : tipp.tu ? U.zeig : U.hinweis; if (i + 1 === tipp.t.length && !tipp.tu) tipp = null; merke(); }
    else { const t = tipp.tu(); if (!z.f) sag(t); }
  }

  // ---------- Tabelle ----------
  let tafelteil = null;
  function tafel(ja) {
    schliess(); if (tafelteil) { tafelteil.remove(); tafelteil = null; } gitter.classList.toggle('alstab', ja); hof.hidden = ja; tab.setAttribute('aria-pressed', ja); if (!ja) { passeAlle(); return; }
    const rolle = (e, r) => { e.setAttribute('role', r); return e; };   // die Zeilen sind in der Gestaltung Raster, für die Vorlesestimme bleiben sie eine Tabelle
    tafelteil = neu('div', 'etafel'); tafelteil.style.setProperty('--n', S.n); const t = rolle(neu('table'), 'table'), kopf = rolle(neu('tr'), 'row'), leib = rolle(neu('tbody'), 'rowgroup'), oben = rolle(neu('thead'), 'rowgroup'); kopf.append(rolle(neu('td'), 'cell'), ...haeuser().map(h => rolle(neu('th', '', setze(U.haus, { n: h })), 'columnheader'))); oben.append(kopf); t.append(oben, leib);
    for (const r of Object.keys(S.reihen)) {
      const zeile = rolle(neu('tr'), 'row'); leib.append(zeile);
      zeile.append(rolle(neu('th', '', titel(r)[0]), 'rowheader'), ...haeuser().map(h => { const td = rolle(neu('td'), 'cell'); td.append(...S.reihen[r].map(d => { const b = knopf('', null, () => { los(); if (z.f) return; const da = z.p[d] === h, weg = z.x.includes(d + ':' + h); da ? nimm(d) : weg ? setz(d, h) : kreuz(d, h); }); b.dataset.k = d + ':' + h; b.append(neu('span', '', N(d))); return b; })); return td; }));
    }
    tafelteil.append(neu('p', '', U.tab_tu), t); links.prepend(tafelteil); maleTafel(); $$('td button', tafelteil).forEach(b => passe(b.firstChild, b.clientWidth - 2)); if (!breit()) links.scrollIntoView({ block: 'start' });
  }
  function maleTafel() {
    $$('td button', tafelteil).forEach(b => {
      const [d, h] = b.dataset.k.split(':'), da = z.p[d] === +h, weg = !da && z.x.includes(b.dataset.k), fremd = !da && !weg && (z.p[d] || inn(+h, S.von[d]));
      b.className = da ? 'sitzt' : weg ? 'raus' : fremd ? 'fremd' : ''; b.setAttribute('aria-label', setze(U.h_b1, { d: N(d), n: h }) + (da ? ', ' + U.passt : weg || fremd ? ', ' + U.passt_nicht : ''));
    });
  }

  // ---------- Gelöst ----------
  const zeit = () => { const m = Math.round(z.t / 60000); return m < 1 ? U.zeit[0] : m === 1 ? U.zeit[1] : setze(U.zeit[2], { n: m }); }, hilfe = () => z.h > 1 ? setze(U.hilfe[2], { n: z.h }) : U.hilfe[z.h];
  function fertig() {
    schliess(); uhrHalt(); laeuft = false; sag(''); heb(0); if (tafelteil) tafel(false);
    Object.assign(z, { p: { ...S.loesung }, x: [], l: S.falsch, f: 1 }); zurueck = []; merke(); zaehl('gelöst'); if (STUFEN.every(k => Z.s[k].f)) zaehl('alle gelöst');
    const neues = male(true, true), ms = ruhig() ? 0 : neues ? 1500 : 900, y = scrollY + links.getBoundingClientRect().top; gitter.classList.add('fertig'); reiterMalen(); leiste.hidden = true;
    if (!breit()) scrollTo({ top: Math.max(0, scrollY + links.getBoundingClientRect().top), behavior: 'instant' });   // die Gasse klebt jetzt nicht mehr, bleibt aber genau dort stehen
    const jetzt = s; setTimeout(() => { if (s !== jetzt || !z.f) return; if (S.schild) { gitter.classList.add('gemalt'); } setTimeout(() => { if (s === jetzt && z.f) karte(true); }, S.schild && !ruhig() ? 3000 : 0); }, ms);
  }
  function karte(ruf) {
    const [h, t] = S.ende, k = neu('div', 'eknoepfe'), fall = neu('a', 'btn', D.btn), i = STUFEN.indexOf(s), n = [...STUFEN.slice(i + 1), ...STUFEN.slice(0, i)].find(x => !Z.s[x].f), teil = knopf('eneu', U.teil, () => teile(teil)); fall.href = D.los; an(fall, 'click', () => zaehl('zum Fall'));
    k.append(fall); if (n) k.append(knopf('btn ghost', setze(U.weiter, { h: D.stufen[n].h }), () => { stufe(n); zeigGasse(); })); k.append(teil, knopf('eneu', U.nochmal, () => { vonvorn(); zeigGasse(); }));
    ende.replaceChildren(neu('h2', '', h), neu('p', '', t), neu('p', 'ezeit', setze(U.geloest, { zeit: zeit(), hilfe: hilfe() }) + (n ? '' : ' ' + U.alle)), ...(z.b ? [neu('p', 'elohn', U.lohn)] : []), k); ende.hidden = false;
    if (!ruf) return; ende.focus({ preventScroll: true }); const o = ende.getBoundingClientRect().top, ziel = breit() ? 40 : innerHeight * .6; if (o < 0 || o > innerHeight * .6) scrollBy({ top: o - ziel, behavior: ruhig() ? 'auto' : 'smooth' });
  }
  const zeigGasse = () => { const o = links.getBoundingClientRect(); if (o.top < 0 || o.top > innerHeight * .4 || breit()) scrollTo({ top: breit() ? 0 : scrollY + o.top, behavior: ruhig() ? 'auto' : 'smooth' }); };
  async function teile(b) {
    const url = location.origin + location.pathname + '#r' + (STUFEN.indexOf(s) + 1), text = setze(U.teil_t, { h: S.h, zeit: zeit(), hilfe: hilfe() }); zaehl('geteilt');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); } catch (e) { const t = document.createElement('textarea'); t.value = text + ' ' + url; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); b.focus({ preventScroll: true }); }
    b.textContent = U.kopiert; clearTimeout(b.uhr); b.uhr = setTimeout(() => b.textContent = U.teil, 2600);
  }
  function vonvorn() { uhrHalt(); laeuft = false; seit = 0; Z.s[s] = leer(); merke(); stufe(s); }

  // ---------- Rätsel wechseln ----------
  const reiter = $$('.ereiter button'), reiterMalen = () => reiter.forEach(b => { const da = b.dataset.s === s; b.setAttribute('aria-selected', da); b.tabIndex = da ? 0 : -1; b.classList.toggle('fertig', !!Z.s[b.dataset.s].f); });
  function stufe(k, winken) {
    const hatte = !!tafelteil; if (s) { uhrHalt(); schliess(); if (hatte) tafel(false); } laeuft = false; s = Z.a = k; S = D.stufen[k]; z = Z.s[k]; zurueck = []; tipp = null; hin.textContent = U.hinweis; sag('');
    gitter.classList.add('gleich'); gitter.classList.toggle('fertig', !!z.f); gitter.classList.toggle('gemalt', !!z.f && !!S.schild); gitter.classList.toggle('nah', S.n === 3); leiste.hidden = !!z.f; ende.hidden = true; buehne.setAttribute('aria-label', setze(U.spiel, { n: S.n }));
    const weg = kopf[1].getBoundingClientRect().bottom < 0, vor = heft.offsetTop; kopf[0].textContent = S.kopf[0]; kopf[1].textContent = S.kopf[1]; if (weg && heft.offsetTop !== vor && !('overflowAnchor' in document.body.style)) scrollBy({ top: heft.offsetTop - vor, behavior: 'instant' });   // Überschrift und Vorspann gehören zum gewählten Rätsel
    schild.replaceChildren(...(S.schild ? [neu('b', '', S.schild[0]), S.schild[1]] : [])); $$('.estufe').forEach(a => a.classList.toggle('an', a.dataset.s === k)); reiterMalen();
    ZELLEN.forEach((c, i) => { c.d = undefined; c.b.classList.remove('an', 'springt', 'heb'); c.schein.classList.remove('an', 'springt'); c.geist.innerHTML = S.namen[c.r] ? svg(ZEICHEN[S.namen[c.r]], 'egeist') : ''; c.b.tabIndex = i === (S.n === 3 ? 1 : 0) ? 0 : -1; });
    heb(0); male(); if (z.f) karte(); if (hatte && !z.f) tafel(true); blaetter(); void gitter.offsetWidth; gitter.classList.remove('gleich');
    if (winken && !z.f && !Object.keys(z.p).length) { gasse.classList.add('winkt'); setTimeout(() => gasse.classList.remove('winkt'), 3400); }
  }
  reiter.forEach((b, i) => { an(b, 'click', () => { if (b.dataset.s === s) return; stufe(b.dataset.s); merke(); history.replaceState(null, '', '#r' + (i + 1)); const o = heft.getBoundingClientRect(), oben = breit() ? 0 : links.getBoundingClientRect().bottom; if (o.top < oben - 4 && !breit()) scrollBy({ top: o.top - oben - 14 }); }); an(b, 'keydown', e => { const n = reiter[i + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] || 9)]; if (n) { n.focus(); n.click(); } }); });
  const ausHash = () => { const i = /^#r([1-5])$/.exec(location.hash); return i && STUFEN[i[1] - 1]; };
  an(window, 'hashchange', () => { const k = ausHash(); if (k && k !== s) { stufe(k); zeigGasse(); } });

  // ---------- Bilder in passender Größe, Namen in passender Breite ----------
  let gross = 0; const ORT = $('script[src*="einstein/einstein.js"]').getAttribute('src').replace(/einstein\.js.*/, '');
  function blaetter() {
    const w = gasse.clientWidth * Math.min(devicePixelRatio || 1, 2), g = w <= 900 ? 800 : w <= 1350 ? 1200 : 1600; if (g > gross) { gross = g; gasse.style.setProperty('--licht', `url(${new URL(`${ORT}licht_${g}.webp`, location.href)})`); }
    const hol = [`licht_${gross}`, 'glas1', 'tueren', ...(S.namen.wer === 'land' ? ['glas2'] : []), ...(S.schild ? ['wand'] : [])], lade = () => hol.forEach(n => { new Image().src = ORT + n + '.webp'; }); window.requestIdleCallback ? requestIdleCallback(lade, { timeout: 1500 }) : setTimeout(lade, 400);
  }
  let uhr = 0; new ResizeObserver(() => { clearTimeout(uhr); uhr = setTimeout(() => { passeAlle(); blaetter(); if (fach && breit()) schliess(); }, 120); }).observe(buehne); if (document.fonts) document.fonts.ready.then(passeAlle);
  $$('.edruck a[download]').forEach(a => an(a, 'click', () => zaehl('PDF')));
  const start = ausHash(); stufe(start || Z.a, true); if (start && !breit()) links.scrollIntoView({ block: 'start' });
})();
