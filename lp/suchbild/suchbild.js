/* Suchbilder für Erwachsene: zwei Aufnahmen je Raum, sieben Unterschiede, gemeinsamer Zoom, Zwillingslupe und Blinkgerät.
   Beide Aufnahmen bestehen aus demselben Grundbild; der Flicken mit den Unterschieden liegt nur auf einer Seite (data-f am Paar). */
(() => {
  'use strict';
  const q = (s, o = document) => o.querySelector(s), qa = (s, o = document) => [...o.querySelectorAll(s)];
  const T = window.UB_T, U = T.U, l = document.documentElement.lang.slice(0, 2), Q = q('#ub-texte'), B = Q.src.replace(/[^/]+\/[^/]+$/, '');
  const W = q('.ub-spiel'), tisch = q('.ub-tisch', W), paar = q('.ub-paar', W), platten = qa('.ub-platte', paar), glaeser = platten.map(p => q('.ub-glas', p)), leiste = q('.ub-leiste', W), meldung = q('.ub-meld', W), karte = q('.ub-karte', W), buch = q('.ub-buch ol', W), platz = qa('.ub-platz i', W), reiter = qa('.ub-raeume button', W);
  const RUHE = matchMedia('(prefers-reduced-motion:reduce)').matches, MAUS = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const kn = n => q(`[data-tat=${n}]`, leiste), klemme = (x, a, b) => Math.min(b, Math.max(a, x)), fuell = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Suchbild', a, l + (w ? ' ' + w : '')]); } catch (e) { } };
  const R = T.raeume; R.forEach(r => { r.u.forEach(u => { u.id = u[0]; u.name = u[1]; u.a = u[2]; u.b = u[3]; u.r = u[4]; u.ringe = u[5]; u.sicht = u[6]; }); });
  const bild = (r, art = '') => `${B}bild/${r.id}${art}.webp`;

  /* ---------- Spielstand ---------- */
  const LS = 'tf_unterschiede'; let Z = { v: 1, r: 0, g: {}, t: {}, b: {}, h: {}, f: 0, ton: 1, ende: 0 };
  try { const x = JSON.parse(localStorage.getItem(LS)); if (x && x.v === 1) Z = Object.assign(Z, x); } catch (e) { }
  const sichern = () => { try { localStorage.setItem(LS, JSON.stringify(Z)); } catch (e) { } };
  const gef = r => Z.g[r.id] || [], hat = (r, id) => gef(r).some(x => x === id || x === '-' + id), offen = () => R.reduce((n, r) => n + 7 - gef(r).length, 0), gez = r => gef(r).filter(x => x[0] === '-').length;   // „-“ vor der Kennung: diese Stelle hat das Spiel gezeigt
  const dauer = ms => { const s = Math.max(1, Math.round(ms / 1000)); return s < 60 ? fuell(U.sek, { s }) : fuell(U.min, { m: Math.floor(s / 60), s: s % 60 }); };
  let R0 = R[klemme(Z.r | 0, 0, R.length - 1)];

  /* ---------- Ton: kurze, leise Geräusche aus dem Rechner ---------- */
  let ac = null; const klang = art => {
    if (!Z.ton) return; try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + .01, aus = ac.createGain(); aus.gain.value = .5; aus.connect(ac.destination);
      const rausch = (d, f, g, wo = t) => { const n = Math.ceil(ac.sampleRate * d), p = ac.createBuffer(1, n, ac.sampleRate), x = p.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6); const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = p; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .9; a.gain.value = g; s.connect(b).connect(a).connect(aus); s.start(wo); };
      const ton = (f, d, g, wo = t) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; a.gain.setValueAtTime(0, wo); a.gain.linearRampToValueAtTime(g, wo + .008); a.gain.exponentialRampToValueAtTime(.0001, wo + d); o.connect(a).connect(aus); o.start(wo); o.stop(wo + d + .02); };
      if (art === 'klick') { rausch(.03, 2600, .5); rausch(.05, 420, .5, t + .012); }
      if (art === 'strich') for (let i = 0; i < 5; i++) rausch(.075, 2300 + 500 * Math.sin(i * 2), .42, t + i * .055);
      if (art === 'daneben') rausch(.07, 240, .8);
      if (art === 'bruch') { rausch(.035, 3400, 1); rausch(.08, 900, .5, t + .03); }
      if (art === 'fertig') { ton(659, .9, .16); ton(880, 1.3, .14, t + .16); }
      if (art === 'glas') { ton(1870, .35, .05); rausch(.05, 3000, .22); }
    } catch (e) { }
  };

  /* ---------- Rotstift: ein von Hand gezogener Ring um eine Stelle ---------- */
  const saat = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const ringpfad = (u, r = u.ringe[0], id = u.id) => {
    const z = saat(id + r[0]), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, rx = klemme(r[2] / 2 * 1.16 + 12, 40, 800), ry = klemme(r[3] / 2 * 1.16 + 12, 40, 600), an = -2.2 + z() * .6, dreh = (z() - .5) * .16, n = 26; let d = '';
    for (let i = 0; i <= n; i++) { const w = an + i / n * Math.PI * 2.16, k = 1 + (i / n - .5) * .07 + (z() - .5) * .022, x = Math.cos(w) * rx * k, y = Math.sin(w) * ry * k; d += (i ? ' ' : 'M') + (cx + x * Math.cos(dreh) - y * Math.sin(dreh)).toFixed(1) + ' ' + (cy + x * Math.sin(dreh) + y * Math.cos(dreh)).toFixed(1) + (i ? '' : 'L'); }
    return d;
  };
  const NS = 'http://www.w3.org/2000/svg', svg = (n, a, o) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (o) o.append(e); return e; };
  const ringe = glaeser.map(g => q('.ub-ringe', g));
  const ring = (u, gezeigt, frisch) => ringe.forEach(s => u.ringe.forEach(r => { const p = svg('path', { d: ringpfad(u, r), class: 'ub-ring' + (gezeigt ? ' grau' : '') + (frisch ? ' frisch' : ''), pathLength: 1 }, s); if (frisch) p.addEventListener('animationend', () => p.classList.remove('frisch'), { once: true }); }));

  /* ---------- Ausschnitt: beide Aufnahmen zoomen und schieben gemeinsam ---------- */
  const v = { s: 1, x: 0, y: 0 }, weltW = glaeser.map(g => q('.ub-w', g));
  const setzen = () => {
    v.s = klemme(v.s, 1, 5); v.x = klemme(v.x, 0, 1600 - 1600 / v.s); v.y = klemme(v.y, 0, 1200 - 1200 / v.s);
    const t = v.s === 1 ? '' : `scale(${v.s}) translate(${-v.x / 16}%,${-v.y / 12}%)`; weltW.forEach(w => { w.style.transform = t; }); paar.classList.toggle('gross', v.s > 1); kn('minus').disabled = v.s <= 1; kn('plus').disabled = v.s >= 5;
  };
  const zoomen = (s, ux = v.x + 800 / v.s, uy = v.y + 600 / v.s) => { s = klemme(s, 1, 5); const k = v.s / s; v.x = ux - (ux - v.x) * k; v.y = uy - (uy - v.y) * k; v.s = s; setzen(); };
  const stelle = (cx, cy, g) => { const r = g.getBoundingClientRect(); return { x: v.x + (cx - r.left) / r.width * 1600 / v.s, y: v.y + (cy - r.top) / r.height * 1200 / v.s, e: 1600 / v.s / r.width, r }; };

  /* ---------- Zwillingslupe ---------- */
  const lupen = platten.map(p => { const d = document.createElement('div'); d.className = 'ub-lupe'; d.innerHTML = '<i class="ub-basis"></i><i class="ub-flick"></i><b></b>'; d.setAttribute('aria-hidden', 'true'); p.append(d); return d; });
  let lupeAn = MAUS && Z.lupe !== 0; const lupeWeg = () => paar.classList.remove('lupt');
  const lupeZu = (p, hoch = 0) => {   // p: Stelle in Einheiten, hoch: so viele Pixel über dem Finger
    const g = glaeser[0].getBoundingClientRect(), k = g.width / 1600 * v.s, F = klemme(1600 / (g.width * v.s) * .8, 1.5, 2.4), D = lupen[0].offsetWidth || 170;
    lupen.forEach(d => { d.style.transform = `translate(${(p.x - v.x) * k - D / 2}px,${(p.y - v.y) * k - D / 2 - hoch}px)`; for (const i of d.querySelectorAll('i')) { i.style.backgroundSize = `${1600 * k * F}px ${1200 * k * F}px`; i.style.backgroundPosition = `${D / 2 - p.x * k * F}px ${D / 2 - p.y * k * F}px`; } });
    paar.classList.add('lupt');
  };

  /* ---------- Raum zeigen ---------- */
  const seiteF = r => r.basis === 'a' ? 'b' : 'a';   // auf dieser Seite liegt der Flicken
  const vorladen = r => [bild(r), bild(r, '_f')].forEach(s => { const i = new Image(); i.src = s; });
  let lauf = 0;
  const zeigen = async (r, weich = true) => {
    const nr = ++lauf; R0 = r; Z.r = R.indexOf(r); sichern(); schweig(); blinkEnde(); karte.hidden = true; gegendWeg(); ziel = null; lupeWeg();
    if (weich && !RUHE) { paar.classList.add('wechsel'); klang('glas'); await new Promise(f => setTimeout(f, 230)); if (nr !== lauf) return; }
    const neu = [bild(r), bild(r, '_f')]; await Promise.all(neu.map(s => { const i = new Image(); i.src = s; return i.decode().catch(() => { }); })); if (nr !== lauf) return;
    v.s = 1; v.x = v.y = 0; setzen(); paar.dataset.f = seiteF(r); tisch.dataset.raum = r.id;
    glaeser.forEach((g, i) => { const a = q('.ub-basis', g), f = q('.ub-flick', g); if (a.getAttribute('src') !== neu[0]) a.src = neu[0]; if (f.getAttribute('src') !== neu[1]) f.src = neu[1]; a.alt = i ? '' : r.alt; });
    lupen.forEach(d => { q('.ub-basis', d).style.backgroundImage = `url("${neu[0]}")`; q('.ub-flick', d).style.backgroundImage = `url("${neu[1]}")`; });
    ringe.forEach(s => s.replaceChildren()); r.u.forEach(u => { if (hat(r, u.id)) ring(u, gef(r).includes('-' + u.id)); });
    paar.classList.remove('wechsel'); stand(); notizen(); meld(''); document.documentElement.classList.add('fo-bereit');
    const n = R[(R.indexOf(r) + 1) % R.length]; if (gef(r).length) vorladen(n);
  };
  const stand = () => {
    const n = gef(R0).length; platz.forEach((x, i) => { x.hidden = i < n; }); q('.ub-zahl b', leiste).textContent = n; q('.ub-zahl', leiste).setAttribute('aria-label', fuell(U.raum, { raum: R0.name, n }));
    qa('.ub-lampen i', leiste).forEach((i, k) => i.classList.toggle('an', k < 3 - (Z.b[R0.id] || 0))); kn('rat').disabled = kn('blink').disabled = n === 7;
    reiter.forEach((b, i) => { const r = R[i]; if (r) { const m = gef(r).length; b.classList.toggle('fertig', m === 7); b.setAttribute('aria-pressed', String(r === R0 && !W.classList.contains('am-ende'))); q('small', b).textContent = m + '/7'; b.setAttribute('aria-label', fuell(U.raum, { raum: r.name, n: m })); } else { const o = offen(); b.classList.toggle('auf', !o); b.setAttribute('aria-pressed', String(W.classList.contains('am-ende'))); q('small', b).textContent = o ? fuell(U.offen, { n: o }) : ''; } });
  };
  let meldZeit = 0; const meld = (s, art = '') => { clearTimeout(meldZeit); meldung.textContent = s; meldung.className = 'ub-meld ' + art; if (s) meldZeit = setTimeout(() => { meldung.className = 'ub-meld weg'; }, 5200); };

  /* ---------- Notizbuch: jeder Fund mit beiden Ausschnitten ---------- */
  const schnitt = (r, u, seite, b = 180, h = 135) => {   // ein Ausschnitt aus einer Aufnahme als Hintergrundbild, in Prozent und damit in jeder Breite richtig
    const [x, y, w, k] = u.sicht || u.r[0], z = u.sicht ? 1 : 1.5, s = klemme(Math.min(b / (w * z), h / (k * z)), Math.max(b / 1600, h / 1200), .8), W = 1600 * s, H = 1200 * s, px = klemme((x + w / 2) * s - b / 2, 0, W - b), py = klemme((y + k / 2) * s - h / 2, 0, H - h), f = seiteF(r) === seite;
    const e = document.createElement('span'); e.className = 'ub-schnitt'; e.style.cssText = `aspect-ratio:${b}/${h};background-image:${f ? `url("${bild(r, '_f')}"),` : ''}url("${bild(r)}");background-size:${W / b * 100}% ${H / h * 100}%;background-position:${W > b ? px / (W - b) * 100 : 0}% ${H > h ? py / (H - h) * 100 : 0}%`; return e;
  };
  const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };
  const mischen = L => { const z = [...L]; let h = 41; for (let i = z.length - 1; i > 0; i--) { h = (h * 73 + 29) % 1009; const j = h % (i + 1); [z[i], z[j]] = [z[j], z[i]]; } return z; };   // immer dieselbe Reihenfolge, am Bildschirm wie auf dem Papier
  const notiz = (u, frisch) => { const li = el('li', frisch ? 'frisch' : ''); li.append(el('b', '', u.name + (gef(R0).includes('-' + u.id) ? ` (${U.gezeigt})` : ''))); for (const s of ['a', 'b']) { const f = el('span', 'ub-nseite'); f.append(schnitt(R0, u, s), el('small', '', u[s])); li.append(f); } return li; };
  const notizen = () => { const L = gef(R0).map(x => R0.u.find(u => u.id === x.replace('-', ''))).filter(Boolean); buch.replaceChildren(...L.map(u => notiz(u))); W.classList.toggle('leeres-buch', !L.length); };

  /* ---------- Zeugen zum Anhören: eine Stimme zur Zeit. Wer einmal zugehört hat, hört die nächsten von selbst, solange der Ton an ist ---------- */
  let rede = null; const schweig = () => { if (!rede) return; const r = rede; rede = null; r.a.pause(); r.b.classList.remove('spricht'); r.b.lastChild.textContent = U.hoer; };
  const stimme = id => {
    const b = el('button', 'ub-hoer'), a = new Audio(); b.type = 'button'; a.preload = Z.hoert ? 'auto' : 'none'; a.src = `${B}${l}/z_${id}.mp3?v=1`; b.append(el('i'), el('span', '', U.hoer)); b.dataset.wer = id;
    a.onended = () => { if (rede && rede.a === a) schweig(); }; a.onerror = () => { if (rede && rede.a === a) schweig(); b.hidden = true; };   // ohne Aufnahme bleibt der Text
    b.los = () => { schweig(); rede = { a, b }; try { a.currentTime = 0; } catch (e) { } b.classList.add('spricht'); b.lastChild.textContent = U.stopp; const p = a.play(); if (p) p.catch(() => { if (rede && rede.a === a) schweig(); }); };
    b.onclick = () => { if (rede && rede.b === b) return schweig(); if (!Z.hoert) { Z.hoert = 1; sichern(); } b.los(); zaehl('Aussage gehört', id); }; return b;
  };
  addEventListener('pagehide', schweig); document.addEventListener('visibilitychange', () => { if (document.hidden) schweig(); });

  /* ---------- Finden, daneben, fertig ---------- */
  const fehl = []; let gesperrt = 0;
  const treffer = (x, y, rand) => { let best = null, d0 = 1e9; for (const u of R0.u) for (const [a, b, w, h] of u.r) { const dx = Math.max(a - x, 0, x - a - w), dy = Math.max(b - y, 0, y - b - h), d = Math.hypot(dx, dy) + (d0 < 1 ? .001 * w * h / 1e4 : 0); if (d <= rand && d < d0) { d0 = d; best = u; } } return best; };
  const finden = (u, gezeigt) => {
    (Z.g[R0.id] = Z.g[R0.id] || []).push((gezeigt ? '-' : '') + u.id); sichern(); gegendWeg(); ziel = null; ring(u, gezeigt, true); klang('strich'); if (!gezeigt && navigator.vibrate) try { navigator.vibrate(18); } catch (e) { }
    buch.prepend(notiz(u, true)); W.classList.remove('leeres-buch'); stand(); meld(fuell(gezeigt ? U.stelle : U.gefunden, { n: u.name }), gezeigt ? '' : 'gut');
    if (gef(R0).length === 1) { vorladen(R[(R.indexOf(R0) + 1) % R.length]); zaehl('angefangen', R0.id); } if (gef(R0).length === 7) fertig();
  };
  const antippen = (p, handy) => {
    if (performance.now() < gesperrt || gef(R0).length === 7) return; uhrAn();
    const u = treffer(p.x, p.y, (handy ? 20 : 9) * p.e); if (u) { if (hat(R0, u.id)) meld(U.schon); else finden(u); return; }
    const jetzt = performance.now(); fehl.push(jetzt); while (fehl[0] < jetzt - 8000) fehl.shift(); Z.f++; sichern();
    ringe.forEach(s => { const g = svg('g', { class: 'ub-kreuz', transform: `translate(${p.x} ${p.y}) scale(${1 / v.s})` }, s); svg('path', { d: 'M-24 -21L23 24M22 -24L-23 22' }, g); setTimeout(() => g.remove(), 1100); });
    if (fehl.length >= 5) { fehl.length = 0; gesperrt = jetzt + 2600; paar.classList.add('stumpf'); setTimeout(() => paar.classList.remove('stumpf'), 2600); klang('bruch'); meld(U.bruch, 'schlecht'); } else { klang('daneben'); meld(U.daneben); }
  };
  const fertig = () => {
    const r = R0, i = R.indexOf(r), t = Z.t[r.id] || 0, naechste = [...R.slice(i + 1), ...R.slice(0, i)].find(x => gef(x).length < 7); zaehl('Raum fertig', r.id); uhrAus();
    setTimeout(() => {
      if (R0 !== r) return; klang('fertig'); zoomen(1); meld(''); const [wer, was] = T.zeugen[r.id], zeuge = el('div', 'ub-kz'), ohr = stimme(r.id); zeuge.append(el('p', 'ub-ks', fuell(U.aussage, { wer })), ohr);
      karte.replaceChildren(el('p', 'ub-kh', fuell(U.fertig, { raum: r.name }) + (t ? ' ' + fuell(U.zeit, { t: dauer(t).replace(/ /g, '\u00a0') }) : '') + (gez(r) ? ' ' + fuell(U.davon, { n: gez(r) }) : '')), zeuge, el('p', 'ub-kw', was)); const z = el('p', 'ub-kk'), a = el('button', 'btn', naechste ? fuell(U.weiter, { raum: naechste.name }) : U.zum_urteil), b = el('button', 'ub-text', U.ansehen); a.type = b.type = 'button';
      a.onclick = () => { if (naechste) { zeigen(naechste); hoch(); } else urteil(); }; b.onclick = () => { karte.hidden = true; }; z.append(a, b); karte.append(z); karte.hidden = false; a.focus({ preventScroll: true }); stand(); if (Z.hoert && Z.ton) setTimeout(() => { if (ohr.isConnected && !karte.hidden && !rede) ohr.los(); }, 900);
    }, RUHE ? 200 : 1100);
  };
  const hoch = () => { const y = tisch.getBoundingClientRect().top + scrollY - (paar.offsetHeight + 90 > innerHeight || innerWidth < 760 ? 10 : 70); if (scrollY > y || scrollY < y - 260) scrollTo({ top: y, behavior: RUHE ? 'auto' : 'smooth' }); };

  /* ---------- Uhr: läuft ab dem ersten Tippen, nur solange das Spiel zu sehen ist ---------- */
  let uhr = 0, zuletzt = 0; const uhrAn = () => { zuletzt = performance.now(); if (!uhr) uhr = setInterval(() => { const j = performance.now(); if (document.visibilityState === 'visible' && j - zuletzt < 90000 && gef(R0).length < 7) Z.t[R0.id] = (Z.t[R0.id] || 0) + 1000; }, 1000); }, uhrAus = () => { clearInterval(uhr); uhr = 0; sichern(); };
  addEventListener('pagehide', sichern); W.addEventListener('pointermove', () => { zuletzt = performance.now(); }, { passive: true });

  /* ---------- Blinkgerät ---------- */
  let blinkUhr = 0, blinkRest = 0; const blinkEnde = () => { if (!blinkUhr) return; clearInterval(blinkUhr); blinkUhr = 0; paar.dataset.f = seiteF(R0); paar.classList.remove('blinkt'); kn('blink').classList.remove('laeuft'); };
  const blinken = () => {
    if (blinkUhr || gef(R0).length === 7) return; const n = Z.b[R0.id] || 0; if (n >= 3) { meld(U.leer); return; }
    Z.b[R0.id] = n + 1; sichern(); uhrAn(); stand(); karte.hidden = true; zaehl('geblinkt', R0.id); paar.classList.add('blinkt'); kn('blink').classList.add('laeuft'); blinkRest = RUHE ? 4 : 8;
    blinkUhr = setInterval(() => { if (blinkRest-- <= 0) { blinkEnde(); return; } paar.dataset.f = paar.dataset.f === 'a' ? 'b' : 'a'; klang('klick'); }, RUHE ? 900 : 400);
  };

  /* ---------- Hinweis: erst die Gegend, dann die Stelle ---------- */
  let ziel = null; const gegendWeg = () => { ringe.forEach(s => qa('.ub-gegend', s).forEach(e => e.remove())); };
  const hinweis = () => {
    if (gef(R0).length === 7) return; uhrAn(); Z.h[R0.id] = (Z.h[R0.id] || 0) + 1; blinkEnde();
    if (ziel && !hat(R0, ziel.id)) { const u = ziel; zeigeStelle(u); return; }
    const L = R0.u.filter(u => !hat(R0, u.id)); ziel = L[Math.floor(Math.random() * L.length)]; const [x, y, w, h] = ziel.r[0], g = 250, a = Math.random() * 6.28, d = Math.random() * 150, cx = klemme(x + w / 2 + Math.cos(a) * d, 130, 1470), cy = klemme(y + h / 2 + Math.sin(a) * d, 130, 1070); zoomen(1);
    gegendWeg(); ringe.forEach(s => { const p = svg('path', { class: 'ub-gegend', 'fill-rule': 'evenodd', d: `M0 0H1600V1200H0ZM${cx - g} ${cy}a${g} ${g} 0 1 0 ${2 * g} 0a${g} ${g} 0 1 0 ${-2 * g} 0Z` }); s.prepend(p); }); sichern(); meld(U.gegend); zaehl('Hinweis', R0.id);
  };
  const zeigeStelle = u => { zoomen(1); finden(u, true); };

  /* ---------- Bedienung: Maus ---------- */
  let zieh = null;
  glaeser.forEach(g => {
    g.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; if (zieh) { const dx = e.clientX - zieh.x, dy = e.clientY - zieh.y; if (zieh.weit || Math.hypot(dx, dy) > 5) { zieh.weit = true; if (v.s > 1) { const k = 1600 / v.s / zieh.w; v.x = zieh.vx - dx * k; v.y = zieh.vy - dy * k; setzen(); lupeWeg(); return; } } } if (lupeAn) lupeZu(stelle(e.clientX, e.clientY, g)); });
    g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lupeWeg(); });
    g.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; zieh = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, w: g.getBoundingClientRect().width, g }; if (v.s > 1) g.setPointerCapture(e.pointerId); });
    g.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' || !zieh) return; const z = zieh; zieh = null; if (!z.weit || v.s === 1) antippen(stelle(e.clientX, e.clientY, g)); });
    g.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const p = stelle(e.clientX, e.clientY, g); zoomen(v.s * Math.exp(-e.deltaY * .008), p.x, p.y); }, { passive: false });
    /* ---------- Bedienung: Finger ---------- */
    let t0 = null, langZeit = 0; const mitte = t => ({ x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) });
    g.addEventListener('touchstart', e => {
      clearTimeout(langZeit); const t = e.touches; if (t.length === 2) { e.preventDefault(); lupeWeg(); const m = mitte(t), p = stelle(m.x, m.y, g); t0 = { art: 'zwei', d: m.d, s: v.s, p }; return; }
      if (t.length > 2) { t0 = null; return; } t0 = { art: 'eins', x: t[0].clientX, y: t[0].clientY, vx: v.x, vy: v.y, w: g.getBoundingClientRect().width };
      langZeit = setTimeout(() => { if (t0 && t0.art === 'eins') { t0.art = 'lupe'; lupeZu(stelle(t0.x, t0.y, g), 92); if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) { } } }, 330);
    }, { passive: false });
    g.addEventListener('touchmove', e => {
      if (!t0) return; const t = e.touches;
      if (t0.art === 'zwei' && t.length === 2) { if (e.cancelable) e.preventDefault(); const m = mitte(t), r = g.getBoundingClientRect(); v.s = klemme(t0.s * m.d / t0.d, 1, 5); v.x = t0.p.x - (m.x - r.left) / r.width * 1600 / v.s; v.y = t0.p.y - (m.y - r.top) / r.height * 1200 / v.s; setzen(); return; }
      const dx = t[0].clientX - t0.x, dy = t[0].clientY - t0.y;
      if (t0.art === 'lupe') { if (e.cancelable) e.preventDefault(); const p = stelle(t[0].clientX, t[0].clientY, g); p.x = klemme(p.x, v.x, v.x + 1600 / v.s); p.y = klemme(p.y, v.y, v.y + 1200 / v.s); lupeZu(p, 92); return; }
      if (Math.hypot(dx, dy) > 9) { clearTimeout(langZeit); if (v.s > 1) { if (e.cancelable) e.preventDefault(); t0.art = 'schieben'; } else t0 = null; } if (t0 && t0.art === 'schieben') { if (e.cancelable) e.preventDefault(); const k = 1600 / v.s / t0.w; v.x = t0.vx - dx * k; v.y = t0.vy - dy * k; setzen(); }
    }, { passive: false });
    g.addEventListener('touchend', e => { clearTimeout(langZeit); lupeWeg(); if (t0 && t0.art === 'eins' && !e.touches.length) { if (e.cancelable) e.preventDefault(); antippen(stelle(t0.x, t0.y, g), true); } if (t0 && t0.art === 'zwei') { if (v.s < 1.06) zoomen(1); } t0 = null; });
    g.addEventListener('touchcancel', () => { clearTimeout(langZeit); lupeWeg(); t0 = null; });
    g.addEventListener('contextmenu', e => e.preventDefault());
  });

  /* ---------- Bedienung: Tasten ---------- */
  const F = { x: 800, y: 600 }, faden = () => { platten.forEach(p => { p.style.setProperty('--px', (F.x - v.x) * v.s / 1600); p.style.setProperty('--py', (F.y - v.y) * v.s / 1200); }); if (v.s > 1) { const b = 1600 / v.s, h = 1200 / v.s; if (F.x < v.x + 60 || F.x > v.x + b - 60 || F.y < v.y + 60 || F.y > v.y + h - 60) { v.x = F.x - b / 2; v.y = F.y - h / 2; setzen(); faden(); } } };
  paar.addEventListener('keydown', e => {
    if (e.target !== paar || e.ctrlKey || e.metaKey || e.altKey) return; const w = e.shiftKey ? 10 : 36, P = { ArrowLeft: [-w, 0], ArrowRight: [w, 0], ArrowUp: [0, -w], ArrowDown: [0, w] }[e.key], k = e.key.toLowerCase();
    if (P) { F.x = klemme(F.x + P[0], 0, 1600); F.y = klemme(F.y + P[1], 0, 1200); faden(); paar.classList.add('tastet'); if (Z.lupe !== 0) lupeZu(F); }
    else if (e.key === 'Enter' || e.key === ' ') antippen({ x: F.x, y: F.y, e: 1.4 }); else if (k === 'b') blinken(); else if (k === 'h') hinweis(); else if (k === 'l') lupeUm(); else if (k === '+') { zoomen(v.s * 1.5, F.x, F.y); faden(); } else if (k === '-') { zoomen(v.s / 1.5, F.x, F.y); faden(); } else return; e.preventDefault();
  });
  paar.addEventListener('blur', () => { paar.classList.remove('tastet'); lupeWeg(); });

  /* ---------- Knöpfe ---------- */
  const lupeUm = () => { lupeAn = !lupeAn; Z.lupe = lupeAn ? 1 : 0; sichern(); kn('lupe').setAttribute('aria-pressed', String(lupeAn)); if (!lupeAn) lupeWeg(); }, tonUm = () => { Z.ton = Z.ton ? 0 : 1; sichern(); kn('ton').setAttribute('aria-pressed', String(!!Z.ton)); klang('klick'); if (!Z.ton) schweig(); };
  leiste.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ({ blink: blinken, rat: hinweis, lupe: lupeUm, ton: tonUm, plus: () => zoomen(v.s * 1.6), minus: () => zoomen(v.s / 1.6) })[b.dataset.tat](); });
  kn('lupe').setAttribute('aria-pressed', String(lupeAn)); kn('ton').setAttribute('aria-pressed', String(!!Z.ton));
  reiter.forEach((b, i) => b.addEventListener('click', () => { if (R[i]) { zuBildern(); zeigen(R[i]); if (innerWidth < 760) hoch(); } else if (offen()) { meld(fuell(U.zu, { n: offen() })); b.classList.remove('nein'); void b.offsetWidth; b.classList.add('nein'); } else urteil(); }));
  const neu = q('[data-tat=neu]', W); let sicher = 0; neu.addEventListener('click', () => { if (Date.now() - sicher > 4000) { sicher = Date.now(); neu.textContent = U.neu_frage; setTimeout(() => { neu.textContent = U.neu; }, 4000); return; } sicher = 0; neu.textContent = U.neu; Z = { v: 1, r: 0, g: {}, t: {}, b: {}, h: {}, f: 0, n: 0, ton: Z.ton, lupe: Z.lupe, hoert: Z.hoert, ende: 0 }; sichern(); zuBildern(); zeigen(R[0]); hoch(); });

  /* ---------- Auflösung und übrige Teile kommen aus mehr.js ---------- */
  const laden = n => laden[n] = laden[n] || new Promise((ok, nein) => { const s = document.createElement('script'); s.src = `${B}${n}.js?v=${Q.dataset[n] || 1}`; s.onload = ok; s.onerror = () => { laden[n] = null; nein(); }; document.head.append(s); });
  const zuBildern = () => { W.classList.remove('am-ende'); stand(); }, urteil = async () => { await laden('mehr'); schweig(); W.classList.add('am-ende'); karte.hidden = true; stand(); window.UB.urteil(); };
  window.UB = { q, qa, T, U, l, B, W, R, RUHE, MAUS, Q, el, svg, bild, seiteF, schnitt, dauer, fuell, klang, zaehl, sichern, laden, ringpfad, klemme, zeigen, hoch, zuBildern, mischen, stimme, schweig, selbst: () => R.reduce((n, r) => n + gef(r).length - gez(r), 0), get Z() { return Z; } };
  zeigen(R0, false);

  /* ---------- Ausdrucken ---------- */
  const pdf = q('[data-tat=pdf]'), druck = q('#drucken'); if (pdf) {
    const sagt = q('.ub-sagt', druck), brief = q('[value=letter]', druck); if (/-(US|CA|MX|CL|CO|VE|PE|GT|CR|PA|DO|PR|SV|HN|NI|PH)\b/i.test(navigator.language || '')) brief.checked = true;   // dort liegt Letter im Drucker
    pdf.addEventListener('click', async () => {
      if (pdf.classList.contains('laeuft')) return; pdf.classList.add('laeuft'); const p = brief.checked ? 'letter' : 'a4'; sagt.textContent = U.pdf.laeuft;
      try { await laden('druck'); const b = await window.UB_DRUCK(p, n => { sagt.textContent = `${U.pdf.laeuft} ${n}\u00a0%`; }), a = el('a'); a.href = URL.createObjectURL(b); a.download = U.pdf.datei; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9e4); sagt.textContent = U.pdf.fertig; zaehl('PDF', p); } catch (e) { sagt.textContent = U.pdf.fehler; if (window.console) console.warn(e); }
      pdf.classList.remove('laeuft');
    });
  }
  // #lade steht als QR-Code auf dem letzten gedruckten Blatt: Wer auf Papier gelöst hat, kommt gleich zur Schublade
  const vomPapier = () => { if (location.hash === '#lade') laden('mehr').then(() => { W.classList.add('am-ende'); karte.hidden = true; stand(); window.UB.papier(); }); }; addEventListener('hashchange', vomPapier); vomPapier();

  // Über den Aufnahmen steht kein loser Menüknopf, er läge auf der rechten oberen Ecke
  new IntersectionObserver(L => { const e = L[L.length - 1]; document.body.classList.toggle('ub-spielt', e.isIntersecting && e.boundingClientRect.right > innerWidth - 130); }, { rootMargin: '0px 0px -86% 0px' }).observe(paar);
  const spaeter = qa('.ub-braucht'); if (spaeter.length) { const io = new IntersectionObserver(L => { if (L.some(x => x.isIntersecting)) { io.disconnect(); laden('mehr'); } }, { rootMargin: '900px' }); spaeter.forEach(e => io.observe(e)); }
})();
