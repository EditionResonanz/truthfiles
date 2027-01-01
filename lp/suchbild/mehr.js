/* Suchbilder, zweiter Teil: die Auflösung des Falls, das Blinkgerät mit den echten Sternen und die drei Tricks. Wird erst geladen, wenn man es braucht. */
(() => {
  'use strict';
  const { q, qa, T, U, l, B, W, R, RUHE, Q, el, svg, bild, seiteF, schnitt, dauer, fuell, klang, zaehl, sichern, laden, ringpfad, klemme, zuBildern, hoch, mischen, stimme, schweig } = window.UB, Z = () => window.UB.Z, A = U.urteil, K = U.komp;
  const knopf = (t, f, c = 'btn') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; return b; }, warte = ms => new Promise(f => setTimeout(f, ms));

  /* ---------- Auflösung ---------- */
  const buehne = q('.ub-urteil', W), raumVon = id => R.find(r => r.u.some(u => u.id === id)), unter = id => raumVon(id).u.find(u => u.id === id);
  let schritt = 0; const szene = (...k) => { schweig(); buehne.replaceChildren(...k.filter(Boolean)); buehne.hidden = false; const h = q('h2', buehne); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } const y = W.getBoundingClientRect().top + scrollY + 10; if (Math.abs(scrollY - y) > 60) scrollTo({ top: y, behavior: RUHE ? 'auto' : 'smooth' }); };
  const start = () => { if (Z().ende) return ergebnis(true); notizen(); };

  // 1. Zehn Notizen, fünf davon unmöglich
  const notizen = () => {
    const gewaehlt = new Set(), L = el('ul', 'ub-zehn'), sagt = el('p', 'ub-sagt'), los = knopf(A.pruefen, () => pruefen()); let versuche = 0; sagt.setAttribute('role', 'status'); los.disabled = true;
    mischen(Object.keys(A.karten)).forEach((id, i) => { const li = el('li'), b = el('button', 'ub-notizkarte'), r = raumVon(id), u = unter(id), p = el('span', 'ub-kpaar'); b.type = 'button'; b.style.setProperty('--n', i); b.setAttribute('aria-pressed', 'false'); b.dataset.id = id; p.append(schnitt(r, u, 'a', 104, 78), schnitt(r, u, 'b', 104, 78)); b.append(p, el('span', 'ub-ktext', A.karten[id])); b.onclick = () => { if (gewaehlt.has(id)) gewaehlt.delete(id); else if (gewaehlt.size < 5) gewaehlt.add(id); else return; b.setAttribute('aria-pressed', String(gewaehlt.has(id))); klang('strich'); los.disabled = gewaehlt.size !== 5; }; li.append(b); L.append(li); });
    const pruefen = () => {
      const n = [...gewaehlt].filter(id => T.unmoeglich.includes(id)).length; if (n === 5) { klang('fertig'); Z().n = versuche + 1; sichern(); zaehl('Notizen', versuche + 1 + '. Versuch'); zettel(); return; }
      versuche++; klang('daneben'); sagt.textContent = A.n[n] + (versuche === 2 ? ' ' + A.aussagen : ''); L.classList.remove('nein'); void L.offsetWidth; L.classList.add('nein');
      if (versuche === 2) qa('.ub-notizkarte', L).forEach(b => { const r = raumVon(b.dataset.id); if (T.unmoeglich.includes(b.dataset.id)) b.append(el('span', 'ub-kaussage', T.zeugen[r.id][1])); });
      if (versuche === 3) fuss.append(knopf(A.zeig, () => { qa('.ub-notizkarte', L).forEach(b => { const ja = T.unmoeglich.includes(b.dataset.id); b.setAttribute('aria-pressed', String(ja)); }); Z().n = -1; sichern(); zaehl('Notizen', 'gezeigt'); sagt.textContent = ''; setTimeout(zettel, RUHE ? 400 : 1700); }, 'ub-text'));
    };
    const fuss = el('p', 'ub-kk'); fuss.append(los); const au = el('details', 'ub-aussagen'), ul = el('ul'); Object.entries(T.zeugen).forEach(([id, [wer, was]]) => { const li = el('li'); li.append(el('b', '', wer), el('span', '', was), stimme(id)); ul.append(li); }); au.addEventListener('toggle', () => { if (!au.open) schweig(); }); au.append(el('summary', '', U.pdf.aussagen), ul);
    szene(el('h2', '', A.h1), el('p', 'lead', A.p1), au, L, sagt, fuss);
  };

  // 2. Auf dem Tisch lügt etwas: die zwei Zettel
  const platte = (r, seite, z) => { const f = el('figure', 'ub-platte ub-klein'), g = el('span', 'ub-glas'), a = new Image(), b = new Image(); a.className = 'ub-basis'; b.className = 'ub-flick'; a.src = bild(r); b.src = bild(r, '_f'); a.alt = b.alt = ''; b.style.opacity = seiteF(r) === seite ? 1 : 0; g.append(a, b); f.append(g); if (z) f.append(z); return f; };
  const zettel = () => {
    const r = R.find(x => x.id === 'archiv'), t = el('div', 'ub-tausch'), sagt = el('p', 'ub-sagt', ''), S = T.zettel; sagt.setAttribute('role', 'status'); let falsch = 0, lose = false;
    const zt = [el('button', 'ub-zettel', S[0]), el('button', 'ub-zettel', S[1])], P = [platte(r, 'a'), platte(r, 'b')];
    P.forEach((p, i) => { const g = q('.ub-glas', p), b = el('button', 'ub-anfassen'); b.type = 'button'; b.setAttribute('aria-label', `${r.name}, ${S[i]}`); g.append(b); b.onclick = () => { klang('daneben'); sagt.textContent = A.bild + (++falsch > 1 ? ' ' + A.rat2 : ''); }; zt[i].type = 'button'; zt[i].onclick = () => fassen(); p.append(zt[i]); t.append(p); });
    const br = knopf('', () => { klang('daneben'); sagt.textContent = A.brief + (++falsch > 1 ? ' ' + A.rat2 : ''); }, 'ub-briefchen'); br.setAttribute('aria-label', T.brief.h); br.append(el('i'), el('i'), el('i'), el('i')); t.append(br);
    const fassen = async () => {
      if (!lose) { lose = true; klang('klick'); t.classList.add('lose'); sagt.textContent = A.los; return; } if (t.classList.contains('getauscht')) return;
      const dx = P[1].offsetLeft - P[0].offsetLeft, dy = P[1].offsetTop - P[0].offsetTop; klang('strich'); t.classList.add('getauscht'); zt.forEach((z, i) => { z.style.transform = `translate(${i ? -dx : dx}px,${i ? -dy : dy}px) rotate(${i ? -1.3 : 1.1}deg)`; }); sagt.textContent = ''; zaehl('Zettel getauscht'); await warte(RUHE ? 500 : 1500); klang('fertig'); zeitraffer(true);
    };
    szene(el('h2', '', A.h2), el('p', 'lead', A.p2), t, sagt);
  };

  // 3. Dieselbe Nacht richtig herum: erst der wahre Abend, dann wächst der wahre Morgen hinein
  const FOLGE = ['kuppel', 'teestube', 'rechenstube', 'diele', 'archiv'];
  const zeitraffer = async danach => {
    const g = el('div', 'ub-nacht'), a = new Image(), b = new Image(), s = el('p', 'ub-untertitel'), z = el('p', 'ub-zettel', T.zettel[0]), h = el('h2', '', A.h3); a.className = 'ub-basis'; b.className = 'ub-flick'; a.alt = b.alt = ''; g.append(a, b, el('i', 'ub-dunkel'), z); s.setAttribute('role', 'status'); szene(h, g, s);
    for (const id of FOLGE) {
      const r = R.find(x => x.id === id), morgen = seiteF(r) === 'a'; if (!g.isConnected) return;   // Flicken = Aufnahme mit dem Zettel „Abend“ = wahrer Morgen
      g.classList.add('zu'); await warte(RUHE ? 60 : 380); a.src = bild(r); b.src = bild(r, '_f'); await Promise.all([a, b].map(i => i.decode().catch(() => { })));
      b.style.transition = 'none'; b.style.opacity = morgen ? 0 : 1; z.textContent = T.zettel[0]; s.textContent = A.lauf[id]; void b.offsetWidth; g.classList.remove('zu'); await warte(RUHE ? 900 : 1500); if (!g.isConnected) return;
      b.style.transition = `opacity ${RUHE ? 300 : id === 'archiv' ? 2600 : 1900}ms ease-in-out`; b.style.opacity = morgen ? 1 : 0; klang(id === 'archiv' ? 'glas' : 'klick'); await warte(RUHE ? 700 : id === 'archiv' ? 2400 : 1500); z.textContent = T.zettel[1]; await warte(RUHE ? 1300 : id === 'archiv' ? 2200 : 1100);
    }
    if (danach && g.isConnected) { Z().ende = Math.max(1, Z().ende | 0); sichern(); zaehl('Fall gelöst'); } if (g.isConnected) ergebnis();
  };

  // 4. bis 6. Was geschehen ist, die Schublade und der Bericht
  const ergebnis = () => {
    const t = Object.values(Z().t).reduce((a, b) => a + b, 0), sum = o => Object.values(o).reduce((a, b) => a + b, 0), text = el('div', 'ub-schluss'); A.p4.forEach((p, i) => text.append(el('p', i === 2 ? 'ub-satz' : '', p))); text.append(el('p', 'ub-stern', A.stern));
    const belege = el('div', 'ub-belege'); belege.append(el('b', '', T.zettel[0]), el('b', '', T.zettel[1])); T.unmoeglich.forEach(id => { const r = raumVon(id), u = unter(id); belege.append(schnitt(r, u, 'b', 160, 120), schnitt(r, u, 'a', 160, 120)); });   // jetzt mit den richtigen Zetteln: links der wahre Abend
    const lade = el('div', 'ub-lade'), zu = knopf(A.auf5, () => auf()); lade.append(el('h3', '', A.h5), el('p', '', A.p5), zu);
    const auf = () => { zu.remove(); lade.classList.add('offen'); klang('glas'); const k = el('div', 'ub-komp'); lade.append(k); komp(k, { mitte: [12, 9], tage: T.tage[1], P: T.pluto[1], saat: 11, name: 'Schublade', da: () => { Z().ende = 2; sichern(); nach(); } }); k.scrollIntoView({ block: 'center', behavior: RUHE ? 'auto' : 'smooth' }); };
    const nach = () => { if (q('.ub-nach', lade)) return; const d = el('div', 'ub-nach'), a = el('a', '', A.wahr_q[0]), w = el('p', '', A.wahr + ' '); a.href = A.wahr_q[1]; a.rel = 'noopener'; w.append(a); d.append(el('h3', '', A.h6), el('p', '', A.p6), w); lade.append(d); d.append(bericht()); };
    const bericht = () => { const d = el('div', 'ub-bericht'), dl = el('dl'), n5 = Z().n, W6 = [`${window.UB.selbst()}/35`, dauer(t), `${sum(Z().b)}×`, String(sum(Z().h)), String(Z().f), n5 ? n5 < 0 ? A.gez : String(n5) : '']; if (t) A.b.forEach((n, i) => { if (!W6[i]) return; const x = el('div'); x.append(el('dt', '', n), el('dd', '', W6[i])); dl.append(x); }); /* wer auf Papier gelöst hat, bekommt keine Zahlen */ const f = el('p', 'ub-kk'), s = el('span', 'ub-sagt'); s.setAttribute('role', 'status'); const los = el('a', 'btn', A.fall); los.href = Q.dataset.fall; f.append(los); if (t) f.append(knopf(A.teilen, async () => { const url = location.href.replace(/[#?].*$/, ''), tx = fuell(A.text, { t: dauer(t), n: window.UB.selbst() }); zaehl('geteilt'); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ text: tx, url }); return; } } catch (e) { return; } try { await navigator.clipboard.writeText(tx + ' ' + url); s.textContent = A.geteilt; } catch (e) { s.textContent = url; } }, 'btn ghost'), s); if (t) d.append(el('h3', '', A.bericht), dl); d.append(f); return d; };
    const fu = el('p', 'ub-kk'); fu.append(knopf(A.nochmal, () => zeitraffer(false), 'ub-text'), knopf(U.zurueck, () => { zuBildern(); hoch(); }, 'ub-text')); text.append(fu); const zwei = el('div', 'ub-fallende'); zwei.append(text, belege); szene(el('h2', '', A.h4), zwei, lade); if (Z().ende > 1) { auf(); nach(); }
  };
  window.UB.urteil = start; window.UB.papier = () => { ergebnis(); q('.ub-lade', buehne).scrollIntoView({ block: 'center' }); };

  /* ---------- Blinkgerät mit den echten Sternen ----------
     himmel.bin: je Stern int16 x, int16 y (0,002 Bogenminuten nach rechts und nach oben, Osten links) und uint8 Helligkeit x 16, hell zuerst. Auf der Platte zählt y nach unten. Die Platte ist ein Negativ: dunkle Sterne auf hellem Grund. */
  let sterne = null; const himmel = () => sterne = sterne || fetch(`${B}himmel.bin?v=1`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { const d = new DataView(b), n = b.byteLength / 5, S = []; for (let i = 0; i < n; i++) S.push([d.getInt16(i * 5, true) * .002, -d.getInt16(i * 5 + 2, true) * .002, d.getUint8(i * 5 + 4) / 16]); return S; }).catch(e => { sterne = null; throw e; });
  const G = [96, 72], OK = 24;   // Platte 96 x 72 Bogenminuten, Okular 24
  const komp = async (wo, o) => {
    if (wo.dataset.da) return; wo.dataset.da = 1; const status = el('p', 'ub-sagt', K.laden), ok = el('div', 'ub-okular'), c = el('canvas'), seite = el('div', 'ub-kseite'), datum = el('p', 'ub-datum', o.tage[0]), u = el('canvas', 'ub-uebersicht'), kl = el('p', 'ub-kk'); status.setAttribute('role', 'status');
    c.width = c.height = 960; c.tabIndex = 0; c.setAttribute('role', 'application'); c.setAttribute('aria-label', K.okular); u.width = 384; u.height = 288; u.setAttribute('role', 'img'); u.setAttribute('aria-label', K.karte); ok.append(c); let S; seite.append(datum, u, kl, status); wo.append(ok, seite);
    try { S = await himmel(); } catch (e) { status.textContent = U.pdf.fehler; delete wo.dataset.da; return; }
    let h = o.saat * 7919; const z = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296, M = o.mitte, drin = s => Math.abs(s[0] - M[0]) < G[0] / 2 && Math.abs(s[1] - M[1]) < G[1] / 2, L = S.filter(drin).map(s => [s[0] - M[0] + 48, s[1] - M[1] + 36, s[2]]), P = o.P.map(p => [p[0] - M[0] + 48, -p[1] - M[1] + 36]);
    const staub = []; while (staub.length < 7) { const x = 6 + z() * 84, y = 6 + z() * 60; if (P.every(p => Math.hypot(p[0] - x, p[1] - y) > 9) && staub.every(s => Math.hypot(s[0] - x, s[1] - y) > 11)) staub.push([x, y, staub.length % 2, .8 + z() * .5]); }
    // Stempel je Helligkeit, damit das Zeichnen billig bleibt
    const px = 960 / OK, stempel = m => { const r = Math.max(1.5, 1.7 + (15.4 - m) * 1.32), a = klemme(.42 + (15.6 - m) * .30, .34, 1), R2 = Math.ceil(r * 1.9 + 3), k = document.createElement('canvas'); k.width = k.height = R2 * 2; const g = k.getContext('2d'), f = g.createRadialGradient(R2, R2, 0, R2, R2, r * 1.75 + 1.4); f.addColorStop(0, `rgba(22,17,14,${a})`); f.addColorStop(.52, `rgba(24,18,15,${a * .93})`); f.addColorStop(.78, `rgba(30,24,20,${a * .32})`); f.addColorStop(1, 'rgba(30,24,20,0)'); g.fillStyle = f; g.fillRect(0, 0, R2 * 2, R2 * 2); return [k, R2]; }, ST = {}, st = m => ST[Math.round(m * 4)] = ST[Math.round(m * 4)] || stempel(Math.round(m * 4) / 4);
    const korn = [0, 1].map(i => { const k = document.createElement('canvas'); k.width = k.height = 320; const g = k.getContext('2d'), d = g.createImageData(320, 320); for (let j = 0; j < d.data.length; j += 4) { const w = z() * 26 - 13; d.data[j] = 202 + w; d.data[j + 1] = 194 + w; d.data[j + 2] = 176 + w; d.data[j + 3] = 255; } g.putImageData(d, 0, 0); return k; });
    const v = { x: o.anfang ? o.anfang[0] : 14, y: o.anfang ? o.anfang[1] : 13 }, g = c.getContext('2d'), gu = u.getContext('2d'), war = document.createElement('canvas'); war.width = 384; war.height = 288; const gw = war.getContext('2d'); let i = 0, an = true, fund = false, gezeigt = false, viertel = null, t0 = 0, fehlt = null, sichtbar = false, uhr = 0;
    const malen = () => {
      const X = v.x - OK / 2, Y = v.y - OK / 2, k = korn[i]; g.globalAlpha = 1; for (let a = -((X * px) % 320 + 320) % 320; a < 960; a += 320) for (let b = -((Y * px) % 320 + 320) % 320; b < 960; b += 320) g.drawImage(k, a, b);
      const punkt = (x, y, m, f = 1) => { const a = (x - X) * px, b = (y - Y) * px; if (a < -60 || b < -60 || a > 1020 || b > 1020) return; const [s, r] = st(m); g.globalAlpha = f; g.drawImage(s, a - r, b - r); }; for (const s of L) punkt(s[0], s[1], s[2]); punkt(P[i][0], P[i][1], 13.9); g.globalAlpha = 1;
      g.fillStyle = 'rgba(40,30,24,.72)'; for (const s of staub) if (s[2] === i) { const a = (s[0] - X) * px, b = (s[1] - Y) * px; g.beginPath(); g.ellipse(a, b, 3.4 * s[3], 2.1 * s[3], s[3] * 5, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,.86)'; if (X < 0) g.fillRect(0, 0, -X * px, 960); if (Y < 0) g.fillRect(0, 0, 960, -Y * px); if (X + OK > 96) g.fillRect((96 - X) * px, 0, 960, 960); if (Y + OK > 72) g.fillRect(0, (72 - Y) * px, 960, 960);
      if (fund) { g.strokeStyle = gezeigt ? '#8a8378' : '#c33a2c'; g.lineWidth = 5; g.lineCap = 'round'; P.forEach((p, n) => { g.globalAlpha = n === i ? 1 : .45; g.beginPath(); g.ellipse((p[0] - X) * px, (p[1] - Y) * px, 25, 23, .3 + n, 0, 6.1); g.stroke(); }); g.globalAlpha = 1; } else if (fehlt) { g.strokeStyle = 'rgba(120,40,30,.75)'; g.lineWidth = 5; const [x, y] = fehlt, a = (x - X) * px, b = (y - Y) * px; g.beginPath(); g.moveTo(a - 13, b - 12); g.lineTo(a + 13, b + 13); g.moveTo(a + 12, b - 13); g.lineTo(a - 13, b + 12); g.stroke(); }
    };
    const uebersicht = () => { gw.fillStyle = 'rgba(30,22,17,.30)'; gu.clearRect(0, 0, 384, 288); gu.fillStyle = '#cbc3b0'; gu.fillRect(0, 0, 384, 288); gu.fillStyle = '#1b1512'; for (const s of L) { if (s[2] > 13) break; const r = Math.max(.7, (13.4 - s[2]) * .62); gu.beginPath(); gu.arc(s[0] * 4, s[1] * 4, r, 0, 7); gu.fill(); } gu.globalAlpha = .34; gu.drawImage(war, 0, 0); gu.globalAlpha = 1; if (viertel !== null) { gu.strokeStyle = '#b3862f'; gu.lineWidth = 5; gu.strokeRect((viertel % 2) * 192 + 3, (viertel > 1) * 144 + 3, 186, 138); } gu.strokeStyle = '#8e1b1b'; gu.lineWidth = 4; gu.beginPath(); gu.arc(v.x * 4, v.y * 4, OK * 2, 0, 7); gu.stroke(); if (fund) { gu.fillStyle = '#c33a2c'; for (const p of P) { gu.beginPath(); gu.arc(p[0] * 4, p[1] * 4, 5, 0, 7); gu.fill(); } } };
    const besucht = () => { gw.fillStyle = '#2a1f18'; gw.beginPath(); gw.arc(v.x * 4, v.y * 4, OK * 1.9, 0, 7); gw.fill(); }, neu = () => { v.x = klemme(v.x, 6, 90); v.y = klemme(v.y, 6, 66); besucht(); malen(); uebersicht(); };
    const wechsel = () => { if (!an || !sichtbar) return; i = 1 - i; datum.textContent = o.tage[i]; ok.classList.toggle('andere', i === 1); malen(); };
    const treff = (x, y) => {
      if (!t0) t0 = performance.now(); if (fund) return; const nah = (p, r) => Math.hypot(p[0] - x, p[1] - y) < r;
      if (P.some(p => nah(p, 1.15))) return gefunden(false); klang('daneben'); fehlt = [x, y]; setTimeout(() => { fehlt = null; malen(); }, 900); malen(); status.textContent = staub.some(s => nah(s, 1.2)) ? K.staub : L.some(s => s[2] < 15.6 && nah(s, .7)) ? K.stern : K.nichts;
    };
    const gefunden = zeig => { fund = true; gezeigt = zeig; const m = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2]; v.x = m[0]; v.y = m[1]; an = true; anh.textContent = K.halt; klang('strich'); setTimeout(() => klang('fertig'), 350); neu(); status.textContent = zeig || !t0 ? K.gezeigt : fuell(K.da, { t: dauer(performance.now() - t0) }); rat.remove(); wo.classList.add('gefunden'); zaehl('Planet', o.name + (zeig ? ' gezeigt' : '')); if (o.da) setTimeout(o.da, 900); };
    const anh = knopf(K.halt, () => { an = !an; anh.textContent = an ? K.halt : K.start; klang('klick'); }, 'ub-knopf'), rat = knopf(K.rat, () => { if (!t0) t0 = performance.now(); if (viertel === null) { viertel = (P[0][0] > 48) + (P[0][1] > 36) * 2; status.textContent = K.viertel; rat.textContent = K.zeig; uebersicht(); } else gefunden(true); }, 'ub-knopf'); kl.append(anh, rat);
    let zieh = null; c.addEventListener('pointerdown', e => { if (e.button) return; c.setPointerCapture(e.pointerId); if (!t0) t0 = performance.now(); zieh = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, weit: false }; });
    c.addEventListener('pointermove', e => { if (!zieh) return; const f = OK / c.getBoundingClientRect().width, dx = e.clientX - zieh.x, dy = e.clientY - zieh.y; if (!zieh.weit && Math.hypot(dx, dy) < 7) return; zieh.weit = true; v.x = zieh.vx - dx * f; v.y = zieh.vy - dy * f; neu(); });
    c.addEventListener('pointerup', e => { const s = zieh; zieh = null; if (!s || s.weit) return; const r = c.getBoundingClientRect(), f = OK / r.width; treff(v.x - OK / 2 + (e.clientX - r.left) * f, v.y - OK / 2 + (e.clientY - r.top) * f); }); c.addEventListener('pointercancel', () => { zieh = null; });
    c.addEventListener('keydown', e => { const s = e.shiftKey ? .5 : 2.5, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (d) { if (!t0) t0 = performance.now(); v.x += d[0]; v.y += d[1]; neu(); } else if (e.key === 'Enter' || e.key === ' ') treff(v.x, v.y); else return; e.preventDefault(); });
    u.addEventListener('pointerdown', e => { const r = u.getBoundingClientRect(); v.x = (e.clientX - r.left) / r.width * 96; v.y = (e.clientY - r.top) / r.height * 72; if (!t0) t0 = performance.now(); neu(); });
    new IntersectionObserver(E => { sichtbar = E[0].isIntersecting; }, { threshold: .15 }).observe(c); uhr = setInterval(wechsel, RUHE ? 1100 : 520); status.textContent = K.tipp; neu(); wo.classList.add('bereit');
    o.pruef && o.pruef({ v, P, neu, treff, L });
  };
  const pl = q('#planet .ub-komp'); if (pl) komp(pl, { mitte: [-12, -9], tage: T.tage[0], P: T.pluto[0], saat: 5, name: 'Flagstaff' });

  /* ---------- Trick 3: Blinken mit und ohne graue Pause ---------- */
  const demo = q('.ub-demo'); if (demo) {
    const bilder = qa('img', demo), ecke = demo.parentElement, tasten = qa('[data-pause]', ecke), zeig = q('[data-zeig]', ecke); let pause = true, k = 0, sicht = false, ring = false;
    const takt = async () => { for (; ;) { if (sicht) { bilder[1].style.opacity = k ? 1 : 0; demo.classList.remove('grau'); await warte(RUHE ? 1500 : 480); if (pause) { demo.classList.add('grau'); await warte(RUHE ? 400 : 110); } k = 1 - k; } else { demo.classList.remove('grau'); await warte(300); } } };
    tasten.forEach(b => b.addEventListener('click', () => { pause = b.dataset.pause === '1'; tasten.forEach(x => x.setAttribute('aria-pressed', String(x === b))); klang('klick'); zaehl('Pause', pause ? 'mit' : 'ohne'); }));
    zeig.addEventListener('click', () => { ring = !ring; demo.classList.toggle('zeigt', ring); klang('strich'); }); new IntersectionObserver(E => { sicht = E[0].isIntersecting; }, { threshold: .2 }).observe(demo); takt();
  }
})();
