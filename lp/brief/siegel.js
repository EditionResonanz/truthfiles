/* Ein Liebesbrief, den nur ein Rätsel öffnet (tools/themen.py siegel(), siegel.css): schreiben, falten, Link verschicken, Rätsel lösen, lesen.
   Der Brief steckt verschlüsselt hinter #b= im Link. Diesen Teil schickt ein Browser nie an einen Server, und lp/zaehl.js zählt nur den Pfad (darum hier auch nie den Seitentitel ändern).
   Gespeichert wird nichts, nur der Entwurf liegt bis zum Schließen des Fensters in sessionStorage (tf_brief_entwurf).

   Aufbau hinter #b= (Base64, + als -, / als Punkt, am Schluss ein e als Endmarke, damit ein abgeschnittener Link auffällt):
     1 Byte Fassung, 1 Byte Zahl n der gültigen Antworten, 12 Byte Salz, n × 32 Byte Briefschlüssel, je einmal mit jeder Antwort verschlossen,
     2 Byte Länge und der offene Teil {n Name, q Rätsel oder Frage, h Hinweis, m Marke, s Handschrift}, dann der Brief {t Text, v von}, verschlossen mit AES-GCM.
   KLEIN, norm() und schluessel() nie ändern, sonst gehen verschickte Briefe nicht mehr auf. Eine neue Fassung bekommt eine neue Nummer im ersten Byte. */
(() => {
  const daten = document.getElementById('siegel-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), U = D.ui, ENTWURF = 'tf_brief_entwurf', ORT = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '../../lp/brief/';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], an = (e, a, f, o) => e.addEventListener(a, f, o);
  const setze = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m);
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const knopf = (k, x, f) => { const b = neu('button', k, x); b.type = 'button'; an(b, 'click', f); return b; };
  const bild = (n, k = '', alt = '') => { const i = neu('img', k); i.src = ORT + n + '.webp'; i.alt = alt; i.draggable = false; return i; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, warte = ms => new Promise(f => setTimeout(f, ruhig() ? 0 : ms)), zeigNah = e => e.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' });
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Versiegelter Brief', a, w || D.l]); } catch (e) {} };
  const wurzel = document.documentElement, platz = $('.sstart'), kopf = $('.skopf'), form = $('.sform'), buehne = $('.sbuehne'), F = form.elements, blatt = $('.sblatt', form), rest = $('.srest'), meld = $('.smeld'), frage = $('.sfrage'), eigen = $('.seigen');
  const hoch = () => scrollTo({ top: 0, behavior: 'instant' }), fokus = e => { e.tabIndex = -1; e.style.outline = '0'; e.focus({ preventScroll: true }); }, druckbar = typeof window.print === 'function';

  // ---------- Verschließen und Öffnen ----------
  const TE = new TextEncoder(), TD = new TextDecoder('utf-8', { fatal: true }), GCM = 'AES-GCM', NULL12 = new Uint8Array(12), kann = !!(window.crypto && crypto.subtle);   // jeder Schlüssel verschließt genau einen Text, darum genügt ein fester Startwert
  const ohne = s => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/ł/g, 'l');
  const KLEIN = new Set(ohne('der die das den dem des ein eine einen einem einer eines im in ins am an auf aus bei beim zu zum zur vom von mein meine dein deine unser unsere a the of at on my your our to le la les un une l d du de des au aux à en dans sur chez mon ma ton ta notre votre il lo gli i uno una del dell della dei delle dello al all alla nel nell nella nello sul sull sulla mio mia tuo tua nostro nostra el los las unos unas con mi tu su nuestro nuestra').split(' '));
  function norm(s) {   // „In Lissabon!“, „lissabon“ und „LISSABON“ gelten gleich
    const w = ohne(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' '); while (w.length > 1 && KLEIN.has(w[0])) w.shift(); return w.join('');
  }
  const gcm = (roh, was) => crypto.subtle.importKey('raw', roh, GCM, false, [was]);
  async function schluessel(antwort, salz, was) {
    const k = await crypto.subtle.importKey('raw', TE.encode(antwort), 'PBKDF2', false, ['deriveBits']); return gcm(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: 60000 }, k, 128), was);
  }
  const verbinde = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
  async function verschliessen(offen, geheim, antworten) {
    const salz = crypto.getRandomValues(new Uint8Array(12)), brief = crypto.getRandomValues(new Uint8Array(16)), w = [...new Set(antworten)].slice(0, 6), o = TE.encode(JSON.stringify(offen)); let b = verbinde([1, w.length], salz);
    for (const a of w) b = verbinde(b, new Uint8Array(await crypto.subtle.encrypt({ name: GCM, iv: NULL12 }, await schluessel(a, salz, 'encrypt'), brief)));
    b = verbinde(b, [o.length >> 8, o.length & 255], o); b = verbinde(b, new Uint8Array(await crypto.subtle.encrypt({ name: GCM, iv: NULL12, additionalData: b }, await gcm(brief, 'encrypt'), TE.encode(JSON.stringify(geheim)))));
    let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '.') + 'e';
  }
  function lesen(s) {   // der offene Teil und alles, was zum Öffnen nötig ist; null, wenn etwas fehlt
    try {
      if (!/^[\w.-]+e$/.test(s)) return null; const b = Uint8Array.from(atob(s.slice(0, -1).replace(/-/g, '+').replace(/\./g, '/')), c => c.charCodeAt(0)), n = b[1], i = 14 + n * 32, l = b[i] << 8 | b[i + 1];
      if (b[0] !== 1 || !n || n > 6 || b.length < i + 2 + l + 17) return null; const o = JSON.parse(TD.decode(b.subarray(i + 2, i + 2 + l))), t = (x, m) => typeof x === 'string' ? x.slice(0, m).trim() : '';
      const r = D.r.find(x => x[0] === o.q); if (!r && !t(o.q, 160)) return null;
      return { n: t(o.n, 40), r, q: r ? r[1] : t(o.q, 160), h: t(o.h, 140), m: D.marken[o.m] ? o.m : 0, s: [0, 1, 2].includes(o.s) ? o.s : 0, salz: b.subarray(2, 14), w: Array.from({ length: n }, (_, k) => b.subarray(14 + k * 32, 46 + k * 32)), kopf: b.subarray(0, i + 2 + l), zu: b.subarray(i + 2 + l) };
    } catch (e) { return null; }
  }
  const nah = (a, b) => {   // ein Tippfehler geht durch: ein Buchstabe anders, zu viel oder zu wenig
    if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0; while (i < a.length && a[i] === b[i]) i++; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j < 2;
  };
  async function oeffnen(L, eingabe) {   // der Brief oder null
    let a = norm(eingabe); if (!a) return null; if (L.r) { if (![L.r[2].split(/\s*[:,]/)[0], ...L.r[3]].map(norm).some(x => x === a || nah(x, a))) return null; a = 'r:' + L.r[0]; }
    const k = await schluessel(a, L.salz, 'decrypt');
    for (const w of L.w) try { const o = JSON.parse(TD.decode(await crypto.subtle.decrypt({ name: GCM, iv: NULL12, additionalData: L.kopf }, await gcm(await crypto.subtle.decrypt({ name: GCM, iv: NULL12 }, k, w), 'decrypt'), L.zu))); return { t: String(o.t || '').slice(0, 1400), v: String(o.v || '').slice(0, 40) }; } catch (e) {}
    return null;
  }

  // ---------- Schreiben ----------
  const text = F.text, wahl = F.schloss, liste = () => F.antwort.value.split(/[,;]/).map(norm).filter(Boolean), FELDER = ['an', 'text', 'von', 'hand', 'schloss', 'frage', 'antwort', 'tipp', 'marke'];
  const passt = () => { if (!text.offsetWidth) return; text.style.height = 'auto'; text.style.height = text.scrollHeight + 'px'; };
  function male() {
    blatt.className = 'sblatt h' + F.hand.value; const n = 700 - text.value.length, x = wahl.value === 'x'; rest.textContent = setze(U.rest, { n }); rest.classList.toggle('knapp', n < 60);
    eigen.hidden = !x; frage.hidden = x; if (!x) frage.textContent = (D.r.find(r => r[0] === wahl.value) || D.r[0])[1]; passt();
  }
  const merke = () => { try { sessionStorage.setItem(ENTWURF, JSON.stringify(Object.fromEntries(FELDER.map(k => [k, F[k].value])))); } catch (e) {} };
  try { const w = JSON.parse(sessionStorage.getItem(ENTWURF)) || {}; for (const k of FELDER) if (typeof w[k] === 'string') F[k].value = w[k]; if (wahl.selectedIndex < 0) wahl.selectedIndex = 0; } catch (e) {} male();
  const vorwahl = () => { const m = /^#r=(\w+)$/.exec(location.hash); if (m && D.r.some(r => r[0] === m[1])) { wahl.value = m[1]; male(); merke(); } }; vorwahl();
  an(form, 'input', () => { meld.textContent = ''; delete text.dataset.fremd; male(); merke(); }); an(window, 'resize', passt); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', passt);

  function schreiben() {   // zurück zum Blatt
    wurzel.classList.remove('empfang'); if (/^#b=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); buehne.hidden = true; buehne.replaceChildren(); form.hidden = kopf.hidden = false; male(); hoch();
  }
  // Sätze und Beispielbriefe wandern auf das Blatt
  const aufsBlatt = (x, was) => { if (form.hidden) schreiben(); text.value = x; male(); merke(); zaehl(was); blatt.scrollIntoView({ block: 'start', behavior: ruhig() ? 'auto' : 'smooth' }); setTimeout(() => { text.focus({ preventScroll: true }); text.setSelectionRange(x.length, x.length); }, ruhig() ? 0 : 600); };
  $$('.sgruppen button').forEach(b => an(b, 'click', () => { const t = text.value.trimEnd(), x = (t ? t + '\n' : '') + b.textContent + ' '; aufsBlatt(x.length > 700 ? text.value : x, 'Satz genommen'); }));
  $$('.sbeispiele article').forEach((a, i) => an($('button', a), 'click', () => { F.hand.value = String(i); aufsBlatt($$('.sblatt p', a).map(p => p.textContent).join('\n\n'), 'Beispiel genommen'); }));

  an(form, 'submit', async e => {
    e.preventDefault(); const x = wahl.value === 'x', fehlt = (k, f) => { meld.textContent = k; f.focus(); }, w = k => F[k].value.trim();
    if (!kann) { meld.textContent = U.geht_nicht; return; } if (!w('text')) return fehlt(U.fehlt_text, text); if (x && !w('frage')) return fehlt(U.fehlt_frage, F.frage); if (x && !liste().length) return fehlt(U.fehlt_antwort, F.antwort);
    const offen = { n: w('an'), q: x ? w('frage') : wahl.value, m: +F.marke.value, s: +F.hand.value }, B = { t: w('text'), v: w('von') }; if (x && w('tipp')) offen.h = w('tipp');
    let b; try { b = await verschliessen(offen, B, x ? liste() : ['r:' + wahl.value]); } catch (e2) { meld.textContent = U.geht_nicht; return; }
    zaehl('versiegelt', x ? 'eigene Frage' : wahl.value); versiegelt(location.origin + location.pathname + '#b=' + b, { ...B, n: offen.n, s: offen.s, q: x ? offen.q : D.r.find(r => r[0] === wahl.value)[1] });
  });

  // ---------- Das Päckchen: Vier Ecken klappen über dem Brief zusammen, das Siegel hält sie ----------
  function paket(zu, s, t) {
    const p = neu('div', 'spaket' + (zu ? ' zu gesiegelt' : '')), i = neu('div', 'sinnen h' + s), w = neu('div', 'ssiegel'); p.style.setProperty('--v', Math.min(6.4, 122 / Math.max(...D.vers.map(v => v.length))).toFixed(2) + 'cqw'); p.setAttribute('role', 'img'); p.setAttribute('aria-label', U.alt_paket + '. ' + D.vers.join(' ')); if (t) i.append(neu('p', '', t)); p.append(i);
    ['oben', 'links', 'rechts', 'unten'].forEach((k, n) => { const e = neu('div', 'secke e-' + k), a = neu('div', 'saussen'); a.append(neu('span', '', D.vers[n]), neu('b', '', n + 1)); e.append(neu('div', 'sback'), a); p.append(e); });
    w.append(neu('i'), neu('i')); p.append(w); return p;
  }
  const worte = (h, p) => { const k = neu('div', 'sworte'), t = neu('h2', '', h); k.append(t); if (p) k.append(neu('p', '', p)); k.titel = t; return k; };
  const zeige = (art, ...e) => { form.hidden = kopf.hidden = true; buehne.hidden = false; buehne.className = 'sbuehne b-' + art; buehne.replaceChildren(...e); hoch(); };
  const druckknopf = B => druckbar ? [knopf('blink', U.drucken, () => drucken(B))] : [];

  async function versiegelt(url, B) {
    const p = paket(false, B.s, B.t), k = worte(U.fertig_h, U.fertig_p), w = neu('div', 'sknoepfe'), m = neu('p', 'smeld'), voll = U.nachricht + '\n' + url, selbst = neu('a', 'blink', U.selbst), teilt = !!navigator.share; m.setAttribute('role', 'status');
    const kopie = async () => {
      zaehl('Link kopiert'); let ok = false; const t = neu('textarea', 'slink'); t.readOnly = true; t.rows = 4; t.value = voll;
      try { await navigator.clipboard.writeText(voll); ok = true; } catch (e) { m.replaceChildren(t); t.focus({ preventScroll: true }); t.select(); try { ok = document.execCommand('copy'); } catch (e2) {} }
      if (ok) m.textContent = U.kopiert;
    };
    selbst.href = url; selbst.target = '_blank'; selbst.rel = 'noopener';
    if (teilt) w.append(knopf('btn big', U.teilen, async () => { zaehl('verschickt'); try { await navigator.share({ text: U.nachricht, url }); } catch (e) { if (e && e.name !== 'AbortError') kopie(); } }));
    w.append(knopf(teilt ? 'btn' : 'btn big', U.kopieren, kopie), selbst, ...druckknopf(B), knopf('blink', U.aendern, () => { schreiben(); text.focus({ preventScroll: true }); })); k.append(w, m); zeige('fertig', p, k); fokus(k.titel);
    await warte(500); p.classList.add('zu'); await warte(1500); p.classList.add('gesiegelt');
  }

  // ---------- Ein Brief ist da: Umschlag, Päckchen, Rätsel, lesen ----------
  let L = null;
  function huelle(m, n, h) {
    const u = neu('div', 'sumschlag m' + m), i = bild('umschlag_1100', '', U.alt_umschlag); i.srcset = `${ORT}umschlag_700.webp 700w, ${ORT}umschlag_1100.webp 1100w`; i.sizes = '(min-width:900px) 560px, 90vw'; u.append(i, bild('marke_240', 'smk'));
    if (n) { const x = neu('span', 'h' + h, n); x.style.fontSize = Math.min(13, 100 / Math.max(7, [...n].length)) * [1, .9, .8][h] + 'cqw'; u.append(x); } return u;
  }
  function kommt() {
    const m = /^#b=(.*)$/.exec(location.hash); if (!m) return false; let s = m[1]; try { s = decodeURIComponent(s); } catch (e) {} L = lesen(s.replace(/\s+/g, '')); wurzel.classList.add('empfang');
    const mit = () => $$('.langbar a,a[data-lang]').forEach(a => { a.hash = location.hash; }); mit(); setTimeout(mit, 0);   // wer hier die Sprache wechselt, nimmt den Brief mit
    if (!L || !kann) { const k = worte(U.fuer_dich, L ? U.geht_nicht : U.kaputt), w = neu('div', 'sknoepfe'); w.append(knopf('btn', D.h, schreiben)); k.append(w); zaehl(L ? 'geht nicht' : 'Link kaputt'); zeige('umschlag', huelle(0), k); return true; }
    zaehl('angekommen', L.r ? L.r[0] : 'eigene Frage'); umschlag(); return true;
  }
  function umschlag() {
    const u = huelle(L.m, L.n, L.s), k = worte(L.n ? setze(U.fuer, { name: L.n }) : U.fuer_dich, U.intro), w = neu('div', 'sknoepfe'), auf = () => raetsel(true); if (L.m) k.append(neu('p', 'ssagt', setze(U.marke_t, { t: D.marken[L.m][0] })));
    w.append(knopf('btn big', U.oeffnen, auf)); k.append(w); an(u, 'click', auf); zeige('umschlag', u, k); for (const n of ['paket_900', 'herzsiegel', 'bogen_900']) new Image().src = ORT + n + '.webp';
  }
  function raetsel(rein) {
    const p = paket(true, L.s), k = neu('div', 'sworte'), f = neu('form', 'santwort'), q = neu('p', 'sraetsel', L.q), l = neu('label', 'nurhoer', U.feld), i = neu('input'), b = neu('button', 'btn', U.pruefen), m = neu('p', 'smeld'), w = neu('div', 'sknoepfe'); let falsch = 0, stufe = 0, laeuft = false;
    i.id = 's-antwort'; l.htmlFor = i.id; i.placeholder = U.feld; i.autocomplete = 'off'; i.spellcheck = false; i.maxLength = 200; i.enterKeyHint = 'go'; m.setAttribute('role', 'status'); f.noValidate = true; b.type = 'submit';
    const hin = knopf('blink', U.hilfe, () => {
      zaehl('Hinweis ' + ++stufe); if (!L.r) { m.textContent = L.h || U.keine_hilfe; hin.remove(); } else if (stufe < 2) { m.textContent = setze(U.hilfe_kurz, { a: L.r[4], n: L.r[5] }); hin.textContent = U.zeig; } else { m.textContent = setze(U.zeig_t, { a: L.r[2] }); hin.remove(); } i.focus({ preventScroll: true }); zeigNah(m);
    });
    an(f, 'submit', async e => {
      e.preventDefault(); if (laeuft) return; laeuft = true; const B = await oeffnen(L, i.value).catch(() => null); if (B) { i.blur(); aufklappen(p, B); return; } laeuft = false;
      m.textContent = U.falsch[Math.min(falsch++, 2)]; hin.classList.toggle('lockt', falsch > 2); p.classList.remove('haelt'); void p.offsetWidth; p.classList.add('haelt'); zaehl('falsch'); i.select(); zeigNah(m);
    });
    f.append(l, i, b); w.append(hin); k.append(q, f, m, w); zeige('raetsel', p, k); buehne.classList.toggle('rein', !!rein); if (matchMedia('(pointer:fine)').matches) i.focus({ preventScroll: true }); else fokus(q);
  }
  async function aufklappen(p, B) {
    zaehl('geöffnet', L.r ? L.r[0] : 'eigene Frage'); const i = $('.sinnen', p); i.append(neu('p', '', B.t)); buehne.classList.add('geht'); p.classList.remove('haelt'); hoch(); p.classList.add('bricht'); await warte(800);
    const r = p.getBoundingClientRect(); p.style.translate = `${innerWidth / 2 - r.left - r.width / 2}px ${Math.max(0, innerHeight * .46 - r.top - r.height / 2)}px`; p.classList.remove('zu'); await warte(1700); zeigeBrief(B, i.getBoundingClientRect());
  }
  // Steht im Brief der Code eines Gutscheins von Truth Files, führt er zum Einlösen. Andere Adressen bleiben Text: Ein fremder Brief soll nirgendwohin locken.
  function mitGutschein(t) {
    const k = neu('div', 'stext'); t.split(/(\bTF(?:-[A-HJKMNP-Z2-9]{4}){3}(?![\w-]))/).forEach((x, i) => {
      if (!(i % 2)) return k.append(x); const a = neu('a', '', x); a.href = `../../einloesen/?lang=${D.l}#${x}`; an(a, 'click', () => zaehl('Gutschein')); k.append(a);
    }); return k;
  }
  function zeigeBrief(B, von) {
    const s = neu('article', 'sblatt sbrief h' + L.s), k = neu('div', 'sworte'), w = neu('div', 'sknoepfe'), druck = knopf('blink', U.druck, () => { druck.textContent = s.classList.toggle('gedruckt') ? U.schrift : U.druck; });
    if (L.n) s.append(neu('p', 'sgruss', L.n)); s.append(mitGutschein(B.t)); if (B.v) s.append(neu('p', 'sname', B.v)); s.tabIndex = -1;
    w.append(knopf('btn big', U.zurueck, () => { zaehl('zurückschreiben'); if (B.v) F.an.value = B.v; schreiben(); merke(); (B.v ? text : F.an).focus({ preventScroll: true }); }), druck, ...druckknopf({ ...B, n: L.n, s: L.s, q: L.q }), knopf('blink', U.nochmal, () => raetsel()));
    k.append(w, neu('p', 'shinweis', U.hinweis)); zeige('brief', s, k); s.focus({ preventScroll: true });
    if (von && !ruhig()) { const r = s.getBoundingClientRect(); s.animate([{ transform: `translate(${von.left - r.left}px,${von.top - r.top}px) scale(${von.width / r.width})`, transformOrigin: '0 0', opacity: .5 }, { transform: 'none', transformOrigin: '0 0', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.3,.1,.2,1)' }); }   // aus dem aufgeklappten Quadrat heraus
  }

  // ---------- Drucken: ein Quadrat, dessen Ecken zur Mitte gefaltet werden, der Brief steht in der Raute dazwischen ----------
  function drucken(B) {
    zaehl('gedruckt'); $$('.sdruck').forEach(x => x.remove()); const d = neu('div', 'sdruck'), r = neu('div', 'sbogen'), i = neu('div', 'smitte h' + B.s); r.innerHTML = '<svg viewBox="0 0 190 190" aria-hidden="true"><path d="M.3.3h189.4v189.4H.3Z"/><path class="sfalz" d="M95 .3 189.7 95 95 189.7.3 95Z"/></svg>';
    if (B.n) i.append(neu('p', 'sgruss', B.n)); i.append(neu('div', 'stext', B.t)); if (B.v) i.append(neu('p', 'sname', B.v)); r.append(i); d.append(r, neu('p', '', U.schneid), neu('p', '', U.schneid2), neu('p', 'sraetsel', B.q)); document.body.append(d);
    const los = () => { let g = 7.6; do { i.style.fontSize = g + 'mm'; g -= .15; } while (g > 2.8 && i.scrollHeight > i.clientHeight + 1); wurzel.classList.add('sdruckt'); an(window, 'afterprint', () => { wurzel.classList.remove('sdruckt'); d.remove(); }, { once: true }); print(); };
    if (document.fonts) document.fonts.load('20px ' + ['Schraeg', 'Flink', 'Rund'][B.s]).then(los, los); else los();
  }

  // Store-App: kein Hinweis auf Käufe außerhalb von Google Play (gleiche Merkmale wie storeApp() in lp/kauf.js)
  let app = /[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || ''); try { app = app || sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
  $$('.sgleich a').forEach(a => an(a, 'click', () => zaehl('gleich zu den Beispielen')));
  const gabe = $('.sgabe'); if (gabe) { gabe.hidden = app; an($('.btn', gabe), 'click', () => zaehl('Gutscheine ansehen')); }

  an(window, 'hashchange', () => { if (!kommt()) vorwahl(); }); kommt();
})();
