/* Wer schrieb den Liebesbrief? (tools/themen.py brief(), brief.css): Umschlag aufschlitzen, Karte aufklappen, fünf Zettel gegen fünf Zeilen halten, Klappe heben, antworten.
   Ohne dieses Skript stehen Karte, Zettel, Hinweise und Lösung lesbar auf der Seite. Gespeichert wird nur auf dem Gerät (localStorage tf_brief). */
(() => {
  const daten = document.getElementById('brief-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), U = D.ui, KEY = 'tf_brief', ORT = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '../../lp/brief/';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], an = (e, a, f, o) => e.addEventListener(a, f, o);
  const setze = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m);
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const knopf = (k, x, f) => { const b = neu('button', k, x); b.type = 'button'; an(b, 'click', f); return b; };
  const bild = (n, k = '', alt = '') => { const i = neu('img', k); i.src = ORT + n + '.webp'; i.alt = alt; i.draggable = false; return i; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, breit = () => matchMedia('(min-width:900px),(min-width:640px) and (max-height:500px)').matches;
  const nach = (ms, f) => setTimeout(f, ruhig() ? 0 : ms);
  const zaehl = (a, was = 'Liebesbrief') => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', was, a, D.l]); } catch (e) {} };
  const vers = (z, t = 'p') => { const p = neu(t); p.append(neu('b', '', z[0]), z.slice(1)); return p; };

  // ---------- Stand: s Stufe (0 Flur, 1 Umschlag, 2 Vorderseite, 3 Kästen, 5 Klappe offen, 6 gelöst), r erledigte Kästen, h Hinweise, d Druckschrift, a Antwortfeld offen, g Lösung nur gezeigt ----------
  const Z = { s: 0, r: [], h: 0, d: 0, a: 0, g: 0 };
  try {
    const a = JSON.parse(localStorage.getItem(KEY)); if (a) {
      Z.s = [0, 1, 2, 3, 5, 6].includes(a.s) ? a.s : 0; Z.r = Array.isArray(a.r) ? [...new Set(a.r)].filter(i => D.leute[i]) : [];
      Z.h = Math.min(3, Math.max(0, a.h | 0)); for (const k of ['d', 'a', 'g']) Z[k] = a[k] ? 1 : 0; if (Z.s === 5 && Z.r.length < 5 && Z.h < 3) Z.s = 3;
    }
  } catch (e) {}
  const merke = () => { try { localStorage.setItem(KEY, JSON.stringify(Z)); } catch (e) {} };

  const start = $('.bstart'), spiel = $('.bspiel'), flur = $('.bflur'), links = neu('div', 'blinks'), rechts = neu('div', 'brechts'), hoer = neu('p', 'nurhoer'), loesung = $('.bloes'); hoer.setAttribute('role', 'status');
  const los = $('.blos'); spiel.append(links, rechts, hoer); spiel.tabIndex = -1;
  let karte, stand, kasten = [], offen = null, antwort;
  const fokus = e => { e.tabIndex = e.tabIndex < 0 && !/BUTTON|INPUT/.test(e.tagName) ? -1 : e.tabIndex; e.focus({ preventScroll: true }); };
  const zeigHin = (e, block = 'start') => e.scrollIntoView({ block, behavior: ruhig() ? 'auto' : 'smooth' });   // 'nearest' rollt nur, wenn etwas unter dem Rand steht

  if (Z.s) los.textContent = U.weiter;
  an(los, 'click', () => beginne()); an(flur, 'click', () => beginne());

  function beginne() {
    const r = flur.getBoundingClientRect(), b = breit(), q = b ? [.661, .372, .063] : [.606, .606, .15], k = b ? Math.max(r.width / 16, r.height / 9) : r.width, w = b ? k * 16 : k;
    const von = { x: r.left + (r.width - w) / 2 + w * q[0], y: r.top + (b ? k * 9 : k) * q[1], w: w * q[2] };   // dort steckt der Umschlag im Bild
    start.classList.add('spielt'); spiel.hidden = false; zaehl(Z.s ? 'weiter' : 'start');
    for (const n of ['auf_1000', 'rueck_1000', 'zu_1000', 'innen_1000', 'vorn_1000']) new Image().src = ORT + n + '.webp';
    scrollTo({ top: 0, behavior: 'instant' }); if (Z.s < 2) umschlag(von); else if (Z.s === 2) vorderseite(); else { karteBauen(true); if (Z.s === 6) geloest(true); else kaesten(); } fokus(spiel);
  }

  // ---------- 1 Umschlag: am Brieföffner nach links ziehen, --p ist die Stelle, bis zu der noch zu ist ----------
  function huelle() {
    const u = neu('div', 'bum'), h = neu('div', 'bu-vh'), v = neu('div', 'bu-v'), k = bild('vorn_640', 'bu-k'), i = bild('umschlag_1100', '', U.alt_umschlag); i.srcset = `${ORT}umschlag_700.webp 700w, ${ORT}umschlag_1100.webp 1100w`; i.sizes = '(min-width:900px) 560px, 92vw';
    v.append(i, bild('marke_240', 'bu-m'), neu('span', 'bu-n', 'No. 6')); h.append(k); u.append(neu('i', 'bu-h'), h, v); return u;
  }
  function umschlag(von) {
    Z.s = 1; merke(); spiel.className = 'bspiel s1';
    const u = huelle(), o = bild('oeffner_700', 'bu-o'), z = neu('div', 'bu-z'); u.insertBefore(o, u.lastChild); u.append(z);
    links.replaceChildren(u); const w = neu('div', 'bwahl'); w.append(knopf('blink', U.schlitz_b, () => allein())); rechts.replaceChildren(neu('p', 'bsage', U.schlitz), w);
    let p = 1, x0 = null, p0 = 1; const setzeP = n => { p = Math.min(p, Math.max(0, n)); u.style.setProperty('--p', p.toFixed(4)); if (p < .02) fertig(); else if (p < .34 && x0 != null) { x0 = null; allein(); } };   // das letzte Drittel reißt von selbst auf
    const fertig = () => { if (u.classList.contains('auf')) return; x0 = null; u.style.setProperty('--p', 0); u.classList.remove('zieht'); u.classList.add('auf'); zaehl('Umschlag offen'); nach(620, () => u.classList.add('fort')); nach(980, vorderseite); };
    an(z, 'pointerdown', e => { x0 = e.clientX; p0 = p; z.setPointerCapture(e.pointerId); u.classList.add('zieht'); });
    an(z, 'pointermove', e => { if (x0 != null) setzeP(p0 + (e.clientX - x0) / u.offsetWidth * 1.12); });
    for (const a of ['pointerup', 'pointercancel']) an(z, a, () => { x0 = null; u.classList.remove('zieht'); });
    function allein() { if (ruhig()) return fertig(); u.classList.add('zieht'); const t0 = performance.now(), ab = p; const s = t => { if (!u.isConnected || u.classList.contains('auf')) return; setzeP(ab - Math.max(0, t - t0) / 900); requestAnimationFrame(s); }; requestAnimationFrame(s); }
    if (von && von.w > 10 && !ruhig()) { const r = u.getBoundingClientRect(); u.animate([{ transform: `translate(${von.x - r.left}px,${von.y - r.top}px) scale(${von.w / r.width}) rotate(-3deg)`, transformOrigin: '0 0', opacity: .9 }, { transform: 'none', transformOrigin: '0 0', opacity: 1 }], { duration: 760, easing: 'cubic-bezier(.3,.05,.2,1)' }); }
  }

  // ---------- 2 Die Vorderseite, 3 die offene Karte ----------
  function karteBauen(auf) {
    const w = neu('div', 'bkw' + (auf ? ' offen' : '')), k = neu('div', 'bk'), t = neu('div', 'bt'), v = neu('div', 'bv'), kl = neu('div', 'bkl'), dk = neu('div', 'bdeckel');
    D.z.forEach((z, i) => { const p = vers(z); an(p, 'click', () => offen && offen.tippe && offen.tippe(i)); t.append(p); }); D.v.forEach(z => v.append(vers(z)));
    $$('b', t).concat($$('b', v)).forEach((b, i) => b.style.setProperty('--n', i)); v.hidden = true;
    const kb = knopf('', null, () => klappe()); kb.setAttribute('aria-label', U.klappe); kl.append(neu('i'), bild('klappe_900'), kb);
    dk.append(bild('vorn_1000', '', U.alt_vorn), bild('innen_1000')); k.append(bild('innen_1000', 'bki'), t, v, kl, dk); w.append(k); links.replaceChildren(w);
    karte = { w, k, t, v, kl, kb, dk }; an(dk, 'click', () => { if (!w.classList.contains('offen')) aufklappen(); }); return karte;
  }
  function vorderseite() {
    Z.s = 2; merke(); spiel.className = 'bspiel s2'; karteBauen(false); const w = neu('div', 'bwahl'); w.append(knopf('btn big', U.aufklappen, aufklappen)); rechts.replaceChildren(w);
    if (!ruhig()) karte.w.animate([{ opacity: 0, transform: 'translateY(46px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'ease-out' });
  }
  function aufklappen() {
    if (Z.s >= 3) return; Z.s = 3; merke(); zaehl('Karte offen'); karte.w.classList.add('offen'); rechts.replaceChildren(); nach(560, () => { kaesten(); if (!ruhig()) rechts.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'ease-out' }); });
  }
  const darf = () => Z.r.length === 5 || Z.h >= 3;   // ab dann gibt der Leim nach
  function klappe() {
    if (Z.s >= 5) return;
    if (!darf()) { karte.kl.classList.remove('zuckt'); void karte.kl.offsetWidth; karte.kl.classList.add('zuckt'); melde(U.klappe); return; }
    Z.s = 5; Z.a = 1; merke(); zaehl('Blumen angehoben'); karte.v.hidden = false; karte.k.classList.remove('los'); karte.k.classList.add('gehoben'); karte.kb.remove();
    hoer.textContent = D.v.join(' '); nach(900, () => { kaesten(); if (breit()) fokus(antwort.feld); });
  }
  const melde = t => { hoer.textContent = t; if (stand) { stand.textContent = t; clearTimeout(melde.t); melde.t = setTimeout(maleStand, 4200); } };
  const maleStand = () => { if (stand) stand.textContent = setze(U.stand, { n: Z.r.length }); };

  // ---------- Die sechs Briefkästen, die Fundstücke, das Antwortfeld ----------
  function kaesten() {
    spiel.className = 'bspiel s' + Z.s; schliess(true); const alle = Z.r.length === 5, teile = [];
    karte.k.classList.toggle('los', darf() && Z.s < 5); if (Z.s >= 5) { karte.v.hidden = false; karte.k.classList.add('gehoben'); karte.kb.remove(); }
    if (Z.s >= 5) teile.push(antwortfeld());
    if (alle && Z.s < 5) { const a = neu('div', 'balle'); a.append(neu('p', '', U.alle), neu('p', '', U.leim), knopf('btn big', U.heben, () => { if (!breit()) zeigHin(karte.kl, 'center'); nach(breit() ? 0 : 420, klappe); })); teile.push(a); }
    stand = neu('p', 'bstand'); maleStand(); teile.push(stand); if (!alle && Z.s < 5) teile.push(neu('p', 'baufg', U.aufgabe));
    const ka = neu('div', 'bka'); ka.setAttribute('role', 'group'); ka.setAttribute('aria-label', U.kaesten);
    kasten = [0, 1, 2, 3, 4, 5].map(i => {
      const f = neu('div', 'bfa'), t = neu('div', 'btuer'), v = neu('div', 'btv'), p = D.leute[i]; f.style.setProperty('--c', i % 3); f.style.setProperty('--r', i / 3 | 0);
      v.append(neu('span', 'bname', p ? p.k : U.deiner)); t.append(v, neu('div', 'btr')); if (p) { const b = knopf('', null, () => oeffne(i)); b.setAttribute('aria-label', setze(U.kasten, { n: i + 1, name: p.n }) + (Z.r.includes(i) ? ', ' + U.erledigt : '')); f.append(b); } else t.classList.add('fest');
      f.append(neu('div', 'bin'), t); f.classList.toggle('gestr', Z.r.includes(i)); ka.append(f); return f;
    });
    const fuss = neu('div', 'bfuss'), sp = neu('div', 'bspur'); sp.append(neu('span', '', U.spuren), ...[['zettel', () => { const e = neu('div'); e.innerHTML = D.schein; return e.firstChild; }], ['boden', () => bild('boden_1000', '', U.alt_boden)], ['umschlag', huelle], ['zuklappen', () => bild('vorn_1000', '', U.alt_vorn)]].map(([k, f]) => knopf('blink', U[k], () => { zeige(null, U[k], null, [f()]); zaehl('Fundstück ' + k); })));
    fuss.append(sp); teile.push(ka, fuss); if (Z.s < 5) { if (Z.a) teile.push(antwortfeld()); else { const b = knopf('blink', U.weiss, () => { Z.a = 1; merke(); const a = antwortfeld(); b.replaceWith(a); fokus(antwort.feld); }); teile.push(b); } }
    const sprung = knopf('bsprung', U.kaesten, () => { const unten = ka.getBoundingClientRect().top < innerHeight * .55; zeigHin(unten ? karte.k : stand, 'start'); });
    links.querySelectorAll('.bsprung').forEach(x => x.remove()); rechts.replaceChildren(...teile); if (Z.s < 5) spiel.insertBefore(sprung, rechts);
    $$('.bsprung', spiel).filter(x => x !== sprung || Z.s >= 5).forEach(x => x.remove());
    if (sicht) sicht.disconnect(); sicht = new IntersectionObserver(e => { sprung.textContent = e[0].isIntersecting ? U.karte : U.kaesten; }, { threshold: .4 }); sicht.observe(ka);
  }
  let sicht = null;

  // Ein Blatt über den Kästen (am Handy von unten). Zurück kommt das Blatt selbst
  function zeige(von, titel, klein, inhalt) {
    schliess(true); const z = neu('div', 'bza' + (Z.d ? ' druckt' : '')), h = neu('h3', '', titel), x = knopf('bzu', null, () => schliess()); if (klein) h.append(neu('small', '', klein));
    h.id = 'bza-h'; z.setAttribute('role', 'dialog'); z.setAttribute('aria-labelledby', 'bza-h'); x.setAttribute('aria-label', U.schliessen); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
    z.append(h, ...inhalt, x); rechts.append(z); offen = { z, von, zurueck: document.activeElement }; passeBlatt(true); h.tabIndex = -1; h.style.outline = '0'; h.focus({ preventScroll: true }); return z;
  }
  function passeBlatt(erst) {
    if (!offen) return; const { z } = offen; if (!breit()) { z.style.top = ''; rechts.style.minHeight = ''; return; }
    if (erst) { const r = rechts.getBoundingClientRect(); z.style.top = Math.max(0, 14 - r.top) + 'px'; } rechts.style.minHeight = z.offsetTop + z.offsetHeight + 20 + 'px';
  }
  function schliess(still) {
    if (!offen) return; const { z, von, zurueck } = offen; z.remove(); rechts.style.minHeight = ''; if (von != null) kasten[von].classList.remove('tuerauf'); links.classList.remove('waehlt'); offen = null;
    if (!still && zurueck && zurueck.isConnected) zurueck.focus({ preventScroll: true });
  }
  an(document, 'keydown', e => { if (e.key === 'Escape' && offen) schliess(); });
  an(document, 'pointerdown', e => { if (offen && !breit() && !offen.z.contains(e.target)) { e.preventDefault(); schliess(); } });
  an(window, 'resize', () => passeBlatt());

  function oeffne(i) {
    schliess(true); const p = D.leute[i]; kasten[i].classList.add('tuerauf');
    nach(430, () => {
      if (!kasten[i].classList.contains('tuerauf')) return; let fehl = 0;
      const b = neu('article', 'bblatt b' + i); b.append(neu('p', '', p.an), ...p.t.map(x => neu('p', '', x)), neu('p', 'bgruss', p.u));
      const druck = knopf('bdruck1', U.druck, () => { Z.d = Z.d ? 0 : 1; merke(); z.classList.toggle('druckt', !!Z.d); druck.setAttribute('aria-pressed', !!Z.d); passeBlatt(); }); druck.setAttribute('aria-pressed', !!Z.d);
      const frage = neu('p', 'bfrage', setze(U.frage, { name: p.n })), liste = neu('ol', 'bzeilen'), zeig = knopf('bzeig', U.zeig, () => tippe(p.x)); zeig.hidden = true;
      const zeilen = D.z.map((t, k) => { const li = neu('li'); li.append(knopf('', t, () => tippe(k))); liste.append(li); return li; });
      const treffer = neu2 => {
        const li = zeilen[p.x], s = neu('p'); s.append(neu('b', '', setze(U.richtig, { name: p.n })), ' ' + p.ja); $$('p', liste).forEach(x => x.remove()); li.classList.add('treffer'); li.append(s); zeig.hidden = true;
        $$('button', liste).forEach(x => x.disabled = true); const zu = knopf('btn', U.zu, () => { schliess(); if (neu2) erledigt(i); }); z.append(zu); offen.tippe = null; offen.neu2 = neu2 ? i : null; links.classList.remove('waehlt'); passeBlatt();
        if (neu2) { hoer.textContent = s.textContent; zu.focus({ preventScroll: true }); if (!breit()) zu.scrollIntoView({ block: 'end', behavior: ruhig() ? 'auto' : 'smooth' }); }
      };
      const tippe = k => {
        if (Z.r.includes(i)) return; if (k === p.x) { Z.r.push(i); merke(); zaehl('Kasten ' + (i + 1)); treffer(true); return; }
        fehl++; $$('p', liste).forEach(x => x.remove()); const s = neu('p', '', setze(U.passt, { name: p.n }) + ' ' + p.nein[k]); zeilen[k].append(s); hoer.textContent = s.textContent; if (fehl > 1) zeig.hidden = false; passeBlatt(); if (!breit()) s.scrollIntoView({ block: 'nearest' });
      };
      const z = zeige(i, setze(U.kasten, { n: i + 1, name: p.n }), p.b, [b, druck, frage, liste, zeig]); offen.tippe = tippe; if (Z.r.includes(i)) treffer(false); else links.classList.add('waehlt');
    });
  }
  function erledigt(i) {
    const f = kasten[i]; nach(420, () => { f.classList.add('gestr'); maleStand(); if (Z.r.length === 5 && Z.s < 5) { zaehl('alle fünf'); kaesten(); zeigHin(rechts, 'start'); fokus($('.balle .btn', rechts)); } });
  }

  // ---------- Die Antwort ----------
  const glatt = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim(), M = Object.entries(D.wort).map(([k, r]) => [k, new RegExp(r)]);
  function antwortfeld() {
    const a = neu('div', 'bant'), f = neu('form'), l = neu('label', 'nurhoer', U.feld), i = neu('input'), m = neu('p', 'bmeld'), t = neu('ol', 'btipps'), w = neu('div', 'bwahl'), b = neu('button', 'btn', U.pruefen);
    i.id = 'bantwort'; l.htmlFor = i.id; i.placeholder = U.feld; i.autocomplete = 'off'; i.spellcheck = false; i.maxLength = 60; i.enterKeyHint = 'go'; m.setAttribute('role', 'status'); f.noValidate = true;
    const zeigTipps = () => { t.replaceChildren(...D.tipps.slice(0, Z.h).map(x => neu('li', '', x))); hin.textContent = Z.h < 3 ? setze(U.tipp, { n: Z.h + 1 }) : U.aufloesen; };
    const hin = knopf('blink', '', () => { if (Z.h > 2) { Z.g = 1; geloest(); return; } Z.h++; merke(); zaehl('Hinweis ' + Z.h); zeigTipps(); hoer.textContent = D.tipps[Z.h - 1]; zeigHin(w, 'nearest'); if (darf() && Z.s < 5) karte.k.classList.add('los'); });
    an(f, 'submit', e => {
      e.preventDefault(); const s = glatt(i.value), k = s ? (M.find(([, r]) => r.test(s)) || ['sonst'])[0] : 'leer'; if (k === 'richtig' || k === 'ueberall') { geloest(); return; }
      m.textContent = D.falsch[k]; zaehl(k === 'leer' ? 'leer' : 'falsch: ' + k); i.select(); zeigHin(m, 'nearest');
    });
    f.append(l, i, b); w.append(hin); zeigTipps(); a.append(neu('h2', '', U.wer), f, m, t, w); antwort = { a, feld: i }; return a;
  }

  // ---------- 6 Gelöst: Buchstaben einkreisen, danach die Spuren und das Schlussbild ----------
  function geloest(wieder) {
    Z.s = 6; merke(); schliess(true); spiel.className = 'bspiel s6'; $$('.bsprung', spiel).forEach(x => x.remove()); if (sicht) sicht.disconnect(); stand = null; if (!wieder) zaehl(Z.g ? 'Lösung gezeigt' : 'gelöst');
    karte.w.classList.add('offen'); karte.v.hidden = false; karte.k.classList.remove('los'); karte.k.classList.add('gehoben'); if (karte.kb.isConnected) karte.kb.remove();
    const s = neu('div', 'bsatz'), h = neu('h2', '', D.loes.h), w = neu('div', 'bwahl'), weiter = neu('a', 'btn big', D.loes.h2); weiter.href = '#loesung'; h.tabIndex = -1; h.style.outline = '0';
    an(weiter, 'click', e => { e.preventDefault(); zeigHin(loesung); });
    w.append(weiter, knopf('blink', U.neu, () => { Object.assign(Z, { s: 0, r: [], h: 0, a: 0, g: 0 }); merke(); location.hash = ''; location.reload(); }));
    s.append(h, neu('p', '', D.loes.p), neu('h3', '', D.loes.erste_h), neu('p', '', D.loes.erste), w); rechts.replaceChildren(s); spiel.insertBefore(knopf('bsprung', D.loes.h, () => zeigHin(rechts)), rechts);
    loesung.classList.add('offen'); $('details', loesung).open = true; $$('.rv', loesung).forEach(x => x.classList.add('in'));
    if (!breit()) scrollTo({ top: 0, behavior: ruhig() ? 'instant' : 'smooth' }); else { scrollTo({ top: 0, behavior: 'instant' }); } nach(wieder ? 0 : 500, () => karte.k.classList.add('gross')); h.focus({ preventScroll: true });
  }

  // Schlussbild: drei Antworten, danach geht es weiter
  const worte = $('.bworte'), wahl = () => { worte.replaceChildren(...D.ende.w.map(([a, x], i) => knopf('', a, () => {
    const f = neu('div', 'bfolge'); f.append(...x.map(y => neu('p', '', y))); worte.replaceChildren(f, knopf('blink', D.ende.noch, () => { wahl(); worte.firstChild.focus({ preventScroll: true }); })); f.tabIndex = -1; f.style.outline = '0'; f.focus({ preventScroll: true }); zaehl('Schluss ' + (i + 1));
  }))); }; wahl();
  const meld = $('.bschluss .bmeld');
  an($('.bteil'), 'click', async () => {
    const url = location.origin + location.pathname, text = D.ende.text; zaehl('weitergegeben');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch (e) {} return; }
    let ok = false; try { await navigator.clipboard.writeText(text + ' ' + url); ok = true; } catch (e) { const t = neu('textarea'); t.value = text + ' ' + url; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); }
    if (ok) meld.textContent = D.ende.kopiert;
  });

  // ---------- Die Margerite: abwechselnd ein Blatt oder zwei nebeneinander, das letzte gewinnt ----------
  const bl = $('.bbl'); if (bl) {
    const T = D.marg, B = $$('button', bl), m = $('.bblume .bmeld'), zug = $('.bzug'), ich = $('.bich'), du = $('.bdu'), zieh = knopf('btn', T.zieh, () => nimm(wahlB)), N = 13;
    let da = [], wahlB = [], dran = false, runde = 0;
    const g = [0]; for (let n = 1; n <= N; n++) { const s = new Set(); for (let k = 1; k <= 2; k++) for (let a = 0; a + k <= n; a++) s.add(g[a] ^ g[n - k - a]); let x = 0; while (s.has(x)) x++; g[n] = x; }   // Grundwerte der Reihen
    const reihen = d => { if (d.every(Boolean)) return [N]; const s = d.indexOf(false), r = []; let n = 0; for (let i = 1; i <= N; i++) { if (d[(s + i) % N]) n++; else { if (n) r.push(n); n = 0; } } return r; };
    const wert = d => reihen(d).reduce((x, n) => x ^ g[n], 0), zuege = d => { const z = []; for (let i = 0; i < N; i++) if (d[i]) { z.push([i]); if (d[(i + 1) % N]) z.push([i, (i + 1) % N]); } return z; };
    const male = () => { bl.classList.toggle('dran', dran); B.forEach((b, i) => { b.setAttribute('aria-pressed', wahlB.includes(i)); b.disabled = !dran || !da[i]; }); };
    const zupf = (a) => a.forEach((i, k) => { da[i] = false; const b = B[i], r = runde; b.style.setProperty('--x', Math.round((Math.random() - .5) * 150)); b.style.setProperty('--d', Math.round((Math.random() - .5) * 190)); b.classList.add('ab'); setTimeout(() => { if (r === runde) { b.classList.remove('ab'); b.classList.add('fort'); } }, ruhig() ? 0 : 1080); });
    const aus = sieg => { dran = false; male(); m.textContent = sieg ? T.sieg : T.pech; ich.textContent = T.nochmal; zug.replaceChildren(ich); ich.onclick = anfang; zaehl(sieg ? 'gewonnen' : 'verloren', 'Margerite'); };
    const nimm = a => { if (!a.length) return; const x = a; wahlB = []; dran = false; zug.replaceChildren(); zupf(x); male(); if (!da.some(Boolean)) return aus(true); m.textContent = ''; const r = runde; setTimeout(() => { if (r === runde) seite(); }, ruhig() ? 200 : 900); };
    const seite = () => { const z = zuege(da), gut = z.filter(a => { const d = da.slice(); a.forEach(i => d[i] = false); return !wert(d); }), w = gut.length ? gut : z; zupf(w[Math.random() * w.length | 0]); if (!da.some(Boolean)) return aus(false); dran = true; male(); m.textContent = T.dran; };
    const anfang = () => { runde++; da = Array(N).fill(true); wahlB = []; dran = false; B.forEach(b => b.classList.remove('ab', 'fort')); male(); m.textContent = ''; ich.textContent = ich.dataset.t; zug.replaceChildren(ich, du); ich.onclick = () => { zug.replaceChildren(); dran = true; male(); m.textContent = T.dran; zaehl('ich', 'Margerite'); }; du.onclick = () => { zug.replaceChildren(); zaehl('du', 'Margerite'); seite(); }; };
    ich.dataset.t = ich.textContent; B.forEach((b, i) => an(b, 'click', () => {
      if (!dran || !da[i]) return; if (wahlB.includes(i)) { wahlB = []; zug.replaceChildren(); m.textContent = T.dran; male(); return; }
      if (!wahlB.length) { wahlB = [i]; m.textContent = T.eins; zug.replaceChildren(zieh); male(); return; }
      const d = Math.abs(i - wahlB[0]); if (d === 1 || d === N - 1) { wahlB.push(i); male(); const a = wahlB; setTimeout(() => nimm(a), 160); } else { m.textContent = T.nach; }
    })); anfang();
  }
  $$('a[download]').forEach(a => an(a, 'click', () => zaehl('PDF'))); an($('.bgleich a'), 'click', () => zaehl('gleich zu den Rätseln'));
})();
