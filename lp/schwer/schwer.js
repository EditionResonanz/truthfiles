/* Schwere Rätsel mit Lösung (tools/themen.py schwer(), schwer.css): Antworten prüfen, die Werkzeuge der langen Rätsel und der Fortschritt auf den zwölf Marken.
   Ohne dieses Skript bleiben alle Rätsel, Hinweise und Lösungen lesbar. Gespeichert wird nur auf dem Gerät (localStorage tf_schwer). */
(() => {
  const daten = document.getElementById('schwer-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), U = D.ui, WORT = [...D.wort], KEY = 'tf_schwer';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const setze = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m), an = (e, a, f, o) => e && e.addEventListener(a, f, o);
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, warte = (f, ms) => setTimeout(f, ruhig() ? Math.min(ms, 60) : ms);
  const zaehl = (a, n) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Schwere Rätsel', a, 'Rätsel ' + n]); } catch (e) {} };

  // ---------- Fortschritt: g gelöst, l Lösung zuerst gelesen, h Hinweis benutzt ----------
  let S = { g: [], l: [], h: [] };
  try { const x = JSON.parse(localStorage.getItem(KEY)); for (const k in S) if (Array.isArray(x && x[k])) S[k] = x[k].filter(n => n > 0 && n < 13); } catch (e) {}
  const merke = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const stand = n => S.g.includes(n) ? 'gut' : S.l.includes(n) ? 'auf' : '';
  let begonnen = false; const start = n => { if (!begonnen) { begonnen = true; zaehl('begonnen', n); } };
  function male(frisch) {
    $$('.smarke[data-n]').forEach(m => {
      const n = +m.dataset.n, k = stand(n); m.classList.toggle('gut', k === 'gut'); m.classList.toggle('auf', k === 'auf');
      m.firstElementChild.textContent = k === 'gut' ? WORT[n - 1] : n;
      if (m.hasAttribute('aria-label')) m.setAttribute('aria-label', setze(k === 'gut' ? U.zu_g : k === 'auf' ? U.zu_l : U.zu, { n, h: D.h[n - 1] }));
      m.classList.remove('frisch'); if (n === frisch) { void m.offsetWidth; m.classList.add('frisch'); }
    });
    const g = S.g.length, fehlt = 12 - g, offen = D.h.map((h, i) => i + 1).filter(n => !stand(n)), E = D.ende;
    $('.sstand [role=status]').textContent = g ? g === 1 ? U.stand[1] : setze(U.stand[2], { n: g }) : U.stand[0];
    $('.slob').textContent = fehlt ? setze(E.teils[fehlt === 1 ? 0 : 1], { n: fehlt }) : S.g.some(n => S.h.includes(n)) ? E.alle : E.alle_ohne;
    const p = $('.soffen'), [vor, nach] = E.offen.split('{l}'); p.hidden = !offen.length; p.replaceChildren(vor);
    offen.forEach((n, i) => { const a = document.createElement('a'); a.href = '#r' + n; a.textContent = D.h[n - 1]; p.append(i ? ', ' : '', a); }); p.append(nach || '');
  }

  // ---------- Lösung aufklappen, selbst gelöst oder nachgelesen ----------
  const dazu = {};   // was ein Rätsel nach der Lösung noch zeigt
  const gezeigt = new Set(), zeigeDazu = n => { if (!gezeigt.has(n)) { gezeigt.add(n); dazu[n] && dazu[n]($('#r' + n)); } };
  function meld(n, text, ja) { const p = $('.smeld', $('#r' + n)); p.textContent = text; p.className = 'smeld nurjs ' + (ja || 'falsch'); if (!ja) zaehl('falsch', n); }
  function wackle(e) { e.classList.remove('swackeln'); void e.offsetWidth; e.classList.add('swackeln'); }
  function geloest(n, ms = 250, text) {
    const r = $('#r' + n), neu = !stand(n), l = $('.sloes', r), ja = $('.sja', r), wort = U.richtig[(n - 1) % U.richtig.length];
    if (neu) { S.g.push(n); merke(); zaehl('gelöst', n); if (S.g.length === 12) zaehl('alle gelöst', n); }
    r.classList.add('geloest'); ja.textContent = wort; ja.hidden = false; meld(n, text ? wort + ' ' + text : wort, text ? 'ja' : 'ja still');   // „Richtig“ steht groß in der Lösung, das kleine hört nur die Vorlesestimme
    male(neu ? n : 0);
    warte(() => { l.open = true; zeigeDazu(n); warte(() => { const o = (n === 12 ? $('.sbrief', r) : ja).getBoundingClientRect(); if (o.top > innerHeight * .82 || o.top < 0 || (n === 12 && o.bottom > innerHeight - 90)) scrollBy({ top: o.top - innerHeight * (n === 12 ? .16 : .34), behavior: ruhig() ? 'auto' : 'smooth' }); }, 420); }, ms);   // beim zwölften muss der Brief zu sehen sein
  }
  for (let n = 1; n < 13; n++) {
    const r = $('#r' + n), hinweise = $$('details[data-h]', r), dran = () => hinweise.forEach((d, i) => d.classList.toggle('dran', !i || hinweise[i - 1].open || hinweise[i - 1].classList.contains('war')));
    if (stand(n) === 'gut') r.classList.add('geloest'); $('.shilfe', r).classList.add('stufig'); dran();
    hinweise.forEach(d => an(d, 'toggle', () => { if (d.open) d.classList.add('war'); dran(); if (d.open && !stand(n) && !S.h.includes(n)) { S.h.push(n); merke(); } if (d.open) { start(n); zaehl('Hinweis ' + d.dataset.h, n); } }));
    an($('.sloes', r), 'toggle', e => { if (!e.target.open) return; if (!r.classList.contains('geloest') && !stand(n)) { S.l.push(n); merke(); male(n); zaehl('Lösung gelesen', n); } zeigeDazu(n); });
    an($('.sschick', r), 'click', e => teile(setze(U.schick_t, { h: D.h[n - 1] }), '#r' + n, e.currentTarget, n));
  }
  async function teile(text, hash, knopf, n) {
    const url = location.origin + location.pathname + hash; zaehl('geteilt', n);
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text, url }); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(text + ' ' + url); } catch (e) { const t = document.createElement('textarea'); t.value = text + ' ' + url; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); knopf.focus({ preventScroll: true }); }
    const alt = knopf.dataset.alt || (knopf.dataset.alt = knopf.textContent); knopf.textContent = U.kopiert; clearTimeout(knopf.uhr); knopf.uhr = setTimeout(() => knopf.textContent = alt, 2600);
  }

  // ---------- Kurze Rätsel: Antwort in Worten ----------
  const ARTIKEL = { de: /^(ich bin |du bist |es ist |das ist )?(der |die |das |den |ein |eine |einen |mein |meine )?/, en: /^(i am |i m |im |you are |youre |you re |it is |it s |its )?(the |a |an |my )?/, fr: /^(je suis |tu es |vous etes |c est )?(le |la |les |l |un |une |des |du |mon |ma |mes )?/, it: /^(io sono |sono |tu sei |sei |e )?(il |lo |la |l |i |gli |le |un |uno |una )?/, es: /^(yo soy |soy |tu eres |eres |es )?(el |la |los |las |un |una |mi |mis )?/ }[D.l];
  const norm = s => { let t = s.toLowerCase().replace(/ß/g, 'ss').replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); if (D.l === 'de') t = t.replace(/([aou])e/g, '$1'); return t.replace(ARTIKEL, '') || t; };
  const abstand = (a, b) => { let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const z = [i]; for (let j = 1; j <= b.length; j++) z[j] = Math.min(v[j] + 1, z[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); v = z; } return v[b.length]; };
  const fast = (a, b) => b.length > 5 && abstand(a, b) <= (b.length > 9 ? 2 : 1);
  function pruefe(r, wort) {   // '' heißt richtig, sonst kommt der passende Satz zurück. Die nahen Wörter zuerst, „Spiegel“ ist kein vertipptes „Siegel“
    const t = norm(wort), ok = r.ok.map(norm), nah = r.nah.flatMap(([a, s]) => a.split('|').map(x => [norm(x), s])), teile = t.split(' ');
    if (ok.includes(t)) return '';
    const n = nah.find(([x]) => x === t); if (n) return n[1];
    if (ok.some(x => fast(t, x))) return '';
    const m = nah.find(([x]) => fast(t, x) || teile.includes(x)); if (m) return m[1];
    return teile.length > 1 && ok.some(x => teile.some(y => y === x || fast(y, x))) ? '' : r.nein;
  }
  $$('.santw').forEach(f => {
    const n = +f.closest('.srl').dataset.n, feld = $('input', f);
    an(feld, 'input', () => start(n), { once: true });
    an(f, 'submit', e => {
      e.preventDefault(); if (!feld.value.trim()) { meld(n, U.leer); feld.focus({ preventScroll: true }); return; }
      const s = pruefe(D.r[n], feld.value); if (s) { meld(n, s); wackle($('.sdu', f)); return; }
      feld.blur(); geloest(n);
    });
  });

  // ---------- Lange Rätsel: eine Antwort antippen ----------
  const pause = { 5: 300, 7: 300, 8: 1300, 10: 500, 11: 700 };
  const waehle = (n, b, text) => { start(n); const alle = $$('[data-w]', $('#r' + n)); if (text) { b.classList.add('nein'); wackle(b); meld(n, text); } else { alle.forEach(x => x.classList.remove('nein', 'ja')); b.classList.add('ja'); geloest(n, pause[n]); } };
  [4, 5, 8, 10].forEach(n => $$('[data-w]', $('#r' + n)).forEach(b => an(b, 'click', () => waehle(n, b, D.r[n].grund[+b.dataset.w]))));

  // 1 · Die Tür: hinter dem Schlüsselloch liegt der Hafen von Rätsel 2
  {
    const t = $('.stuer'), bild = $('img', t);
    an(t, 'pointermove', e => { const o = t.getBoundingClientRect(); bild.style.setProperty('--x', ((e.clientX - o.left) / o.width - .5).toFixed(3)); bild.style.setProperty('--y', ((e.clientY - o.top) / o.height - .5).toFixed(3)); });
    an(t, 'click', e => {   // hindurch: das Loch wächst, bis der Hafen den Bildschirm füllt
      if (ruhig() || e.ctrlKey || e.metaKey || e.button) return; e.preventDefault();
      const o = $('span', t).getBoundingClientRect(), d = document.createElement('div'), x = o.left + o.width * .5, y = o.top + o.height * .46; d.className = 'sdurch'; d.style.cssText = `--l:${x}px;--t:${y}px;--r:${o.width * .05}px`; d.append(bild.cloneNode()); document.body.append(d);
      setTimeout(() => { document.documentElement.style.scrollBehavior = 'auto'; $('#r2').scrollIntoView(); document.documentElement.style.scrollBehavior = ''; history.replaceState(null, '', '#r2'); d.classList.add('weg'); }, 820); setTimeout(() => d.remove(), 1500);
    });
  }

  // 2 · Vier Kisten
  {
    const r = $('#r2'), kisten = $$('.skiste', r), g = D.r[2].grund, gewaehlt = () => kisten.filter(k => k.getAttribute('aria-pressed') === 'true');
    kisten.forEach(k => an(k, 'click', () => { start(2); if (r.classList.contains('geloest')) { k.classList.toggle('um'); return; } k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') !== 'true'); }));
    an($('.sdreh', r), 'click', () => {
      const w = gewaehlt().map(k => k.dataset.k), fehlt = ['rot', 'tabak'].filter(x => !w.includes(x)).length, zuviel = ['tee', 'blau'].filter(x => w.includes(x)).map(x => g[x]);
      if (!w.length) return meld(2, g.leer);
      if (fehlt || zuviel.length) { gewaehlt().forEach(k => { k.classList.remove('zu'); void k.offsetWidth; k.classList.add('zu'); }); return meld(2, [...(fehlt ? [] : [g.umsonst]), ...zuviel, ...(fehlt ? [zuviel.length ? fehlt === 1 ? g.eine : g.zwei : g.nur_eine] : [])].join(' ')); }
      gewaehlt().forEach((k, i) => { k.setAttribute('aria-pressed', 'false'); setTimeout(() => k.classList.add('um'), i * 180); }); $('.sdreh', r).disabled = true; geloest(2, 1700, D.r[2].danach);
    });
  }

  // 3 · Fingerabdrücke an jeder Stelle, die auf diesem Blatt berührt wurde
  {
    const r = $('#r3'), punkte = [];
    an(r, 'pointerdown', e => { const o = r.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top; if (punkte.length < 14 && !punkte.some(p => Math.hypot(p[0] - x, p[1] - y) < 46)) punkte.push([x, y]); }, { passive: true });
    dazu[3] = () => {
      const o = r.getBoundingClientRect(), f = $('input', r).getBoundingClientRect(), eigene = punkte.length > 1; if (!punkte.length) punkte.push([f.left - o.left + Math.min(f.width * .8, 260), f.top - o.top + 14]);
      $('.sfinger', r).innerHTML = punkte.map(([x, y], i) => `<i style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--w:${[-14, 21, -31, 8, 34, -6, 17][i % 7]}deg;--n:${i};--p:url(${$('script[src*="schwer/schwer.js"]').getAttribute('src').replace(/schwer\.js.*/, '')}finger${i % 4}.webp)"></i>`).join('');
      const p = $('.secho', r); p.textContent = D.r[3].echo[eigene ? 0 : 1]; p.hidden = false;
    };
  }

  // 4 · Hundert Droschken: die Ringe erscheinen einer nach dem anderen
  dazu[4] = r => $('.sliste', r).classList.add('malt');

  // 5 · Lupen im Schnee
  {
    const h = $('.shof'), glas = $('.sglas', h); let offen = null;
    const zu = () => { if (offen) { offen.setAttribute('aria-expanded', 'false'); offen = null; glas.hidden = true; } };
    $$('.slupe', h).forEach(b => an(b, 'click', e => {
      e.stopPropagation(); start(5); zu(); offen = b; b.setAttribute('aria-expanded', 'true'); glas.hidden = false; glas.style.backgroundImage = `url(${$('img', h).getAttribute('src').replace(/hof\.webp.*/, '')}lupe${b.dataset.i}.webp)`;
      const g = glas.offsetWidth, W = h.clientWidth, H = h.clientHeight, x = parseFloat(b.style.left) / 100 * W, y = parseFloat(b.style.top) / 100 * H;
      glas.style.left = Math.max(6, Math.min(W - g - 6, x - g / 2)) + 'px'; glas.style.top = Math.max(6, Math.min(H - g - 6, y - g / 2)) + 'px'; glas.style.transformOrigin = `${x - parseFloat(glas.style.left)}px ${y - parseFloat(glas.style.top)}px`; glas.style.animation = 'none'; void glas.offsetWidth; glas.style.animation = '';
    }));
    an(document, 'click', e => { if (offen && !(e.target.closest && e.target.closest('.slupe'))) { const b = offen; zu(); if (h.contains(e.target)) b.focus({ preventScroll: true }); } }); an(document, 'keydown', e => { if (e.key === 'Escape' && offen) { const b = offen; zu(); b.focus(); } });
  }

  // 6 · Ein Alibi mit echten Uhrzeiten
  dazu[6] = r => {
    const s = $('.sschein', r), sprache = D.l === 'en' ? /^en-(gb|au|nz|ie|in|za)/i.test(navigator.language) ? 'en-GB' : 'en-US' : D.l, von = new Date(performance.timeOrigin || Date.now()), bis = new Date();
    const uhr = d => { const z = new Intl.DateTimeFormat(sprache, { hour: 'numeric', minute: '2-digit' }).format(d); return D.l === 'fr' ? z.replace(':', '\u00a0h\u00a0') : z; }; let tag = new Intl.DateTimeFormat(sprache, { day: 'numeric', month: 'long', year: 'numeric' }).format(bis); if (D.l === 'fr') tag = tag.replace(/^1 /, '1er ');
    let satz = setze(D.r[6].echo[uhr(von) === uhr(bis) ? 3 : 1], { datum: tag, von: uhr(von), bis: uhr(bis) }); if (D.l === 'es') satz = satz.replace('a las 1:', 'a la 1:');   // in derselben Minute gelöst: eine Uhrzeit statt zweier gleicher
    $('p', s).textContent = satz; s.hidden = false;
  };

  // 7 · Der letzte Rundgang: durch jede Tür einmal
  {
    const r = $('#r7'), T = D.r[7], zimmer = $$('.szimmer', r), tueren = $$('[data-t]', r), lage = $('.slage', r);
    const STEH = { A: [208, 262], B: [600, 262], C: [992, 252], D: [192, 508], E: [912, 498], F: [236, 640], G: [958, 624], H: [462, 446], P: [508, 628] };   // hier steht die Laterne, im Plan 1200 x 900
    const mitte = t => { const [, x, y, w] = t.getAttribute('transform').match(/translate\((\S+) (\S+)\) rotate\((\S+)\)/).map(Number), a = w * Math.PI / 180; return [x + 28 * Math.cos(a), y + 28 * Math.sin(a)].map(Math.round); };
    let weg = ['P'], zu = [];
    const offen = () => tueren.filter(t => !zu.includes(t)), von = k => offen().filter(t => t.dataset.t.includes(k));
    function zeig(text) {
      const hier = weg[weg.length - 1], o = offen().length, frei = von(hier), wo = T.raum[hier][1];
      tueren.forEach(t => t.classList.toggle('zu', zu.includes(t)));
      zimmer.forEach(z => { const k = z.dataset.r, hin = k !== hier && frei.some(t => t.dataset.t.includes(k)); z.classList.toggle('hier', k === hier); z.classList.toggle('kann', hin); if (k === hier) z.setAttribute('aria-current', 'location'); else z.removeAttribute('aria-current'); });
      const [x, y] = STEH[hier]; $('.slaterne', r).style.transform = `translate(${x}px,${y}px)`;
      $('.sweg', r).setAttribute('d', 'M' + STEH.P + weg.slice(1).map((k, i) => `L${mitte(zu[i])}L${STEH[k]}`).join(''));
      $('[data-zurueck]', r).disabled = $('[data-neu]', r).disabled = !zu.length;
      lage.textContent = text || (!zu.length ? T.start : !o ? setze(T.ganz, { wo }) : !frei.length ? setze(T.fest[o === 1 ? 0 : 1], { wo, n: o }) : setze(T.geht[o === 1 ? 0 : 1], { wo, n: o }));
    }
    zimmer.forEach(z => an(z, 'click', () => {
      start(7); const hier = weg[weg.length - 1], k = z.dataset.r; if (k === hier) return;
      const t = von(hier).find(x => x.dataset.t.includes(k)); if (!t) { wackle($('span', z)); lage.textContent = T.keine; return; }
      zu.push(t); weg.push(k); zeig(); if (!offen().length) zaehl('Runde geschafft', 7);
    }));
    an($('[data-zurueck]', r), 'click', () => { zu.pop(); weg.pop(); zeig(); }); an($('[data-neu]', r), 'click', () => { zu = []; weg = ['P']; zeig(); });
    const zahl = k => tueren.filter(t => t.dataset.t.includes(k)).length;
    $$('[data-w]', r).forEach(b => an(b, 'click', () => { const k = b.dataset.w; waehle(7, b, k === 'egal' ? T.grund.egal : k === 'P' ? T.grund.P : zahl(k) % 2 ? '' : setze(T.grund.sonst, { n: zahl(k) })); }));
    zeig();
  }

  // 9 · Geheimtinte: Reiben wärmt das Blatt, die Schrift wird braun
  {
    const r = $('#r9'), c = $('.stinte', r), x = c.getContext('2d'), schrift = document.createElement('canvas'), waerme = document.createElement('canvas'), w = waerme.getContext('2d'), RAND = 40; let b = 0, h = 0, f = 1, bereit = false, letzter = null;
    function baue() {
      const o = c.getBoundingClientRect(); if (!o.width || (bereit && Math.abs(o.width - b) < 2)) return; b = o.width; h = o.height; f = Math.min(devicePixelRatio || 1, 2);
      for (const k of [c, schrift]) { k.width = Math.round(b * f); k.height = Math.round(h * f); } waerme.width = Math.ceil(b / 4); waerme.height = Math.ceil(h / 4);
      const s = schrift.getContext('2d'), text = D.r[9].tinte, platz = b - 2 * RAND; let g = (h - RAND) * .66; s.font = `${g}px "La Belle Aurore"`; const breit = s.measureText(text).width; if (breit > platz * .95) g *= platz * .95 / breit;
      s.setTransform(f, 0, 0, f, 0, 0); s.font = `${g}px "La Belle Aurore"`; s.fillStyle = '#5a2c0c'; s.textBaseline = 'middle'; s.translate(RAND + 6, h * .53); s.rotate(-.012); s.fillText(text, 0, 0); s.globalAlpha = .5; s.fillText(text, .7, .5); bereit = true;
    }
    function zeichne() {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(waerme, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.drawImage(schrift, 0, 0);
      x.globalCompositeOperation = 'destination-over'; x.globalAlpha = .16; x.filter = 'none'; const b2 = zeichne.braun || (zeichne.braun = document.createElement('canvas')); b2.width = waerme.width; b2.height = waerme.height; const y = b2.getContext('2d'); y.drawImage(waerme, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#a8651f'; y.fillRect(0, 0, b2.width, b2.height);
      y.globalCompositeOperation = 'destination-in'; for (const [x1, y1, rand] of [[b2.width, 0, 9], [0, b2.height, 6]]) { const q = y.createLinearGradient(0, 0, x1, y1), k = rand / (x1 || y1); q.addColorStop(0, 'transparent'); q.addColorStop(k, '#000'); q.addColorStop(1 - k, '#000'); q.addColorStop(1, 'transparent'); y.fillStyle = q; y.fillRect(0, 0, b2.width, b2.height); }
      x.drawImage(b2, 0, 0, c.width, c.height); x.globalAlpha = 1;
    }
    function heize(px, py, stark, radius = 15) { const g = w.createRadialGradient(px / 4, py / 4, 0, px / 4, py / 4, radius); g.addColorStop(0, `rgba(0,0,0,${stark})`); g.addColorStop(1, 'rgba(0,0,0,0)'); w.fillStyle = g; w.fillRect(0, 0, waerme.width, waerme.height); }
    const los = () => document.fonts && document.fonts.load ? document.fonts.load('40px "La Belle Aurore"', D.r[9].tinte).then(baue, baue) : baue();
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(e => { if (e.some(k => k.isIntersecting)) { io.disconnect(); los(); } }, { rootMargin: '600px' }); io.observe(c); } else los();
    let breite = innerWidth; an(window, 'resize', () => { if (innerWidth !== breite) { breite = innerWidth; if (bereit) { baue(); if (gezeigt.has(9)) dazu[9](); } } });
    an(c, 'pointermove', e => { if (!bereit) return; const o = c.getBoundingClientRect(), px = e.clientX - o.left, py = e.clientY - o.top, weit = letzter ? Math.hypot(px - letzter[0], py - letzter[1]) : 0; letzter = [px, py]; if (weit < 1.5) return; start(9); heize(px, py, Math.min(.055, weit * .004) * (e.pointerType === 'touch' ? 2.2 : 1)); zeichne(); });
    an(c, 'pointerleave', () => letzter = null); an(c, 'pointerdown', e => { const o = c.getBoundingClientRect(); letzter = [e.clientX - o.left, e.clientY - o.top]; if (bereit) { heize(...letzter, .08); zeichne(); } });
    dazu[9] = () => {   // gelöst: das ganze Blatt wird von links nach rechts warm
      baue(); const beginn = performance.now(), dauer = ruhig() ? 1 : 2200; let zuletzt = 0;
      const lauf = t => { const p = Math.min(1, (t - beginn) / dauer), bis = p * (b + 80); for (let q = zuletzt; q <= bis; q += 14) heize(q, h * .5, .5, h / 4 * .9); zuletzt = Math.max(zuletzt, bis); zeichne(); if (p < 1) requestAnimationFrame(lauf); }; requestAnimationFrame(lauf);
    };
  }

  // 10 · Die gelochte Fahrkarte: auflegen, drehen, lesen. Drei Uhren gehen wirklich, die vierte steht
  {
    const r = $('#r10'), tisch = $('.skartentisch', r), auf = $('[data-auf]', r), ab = $('[data-ab]', r), liest = $('.sliest', r), T = D.r[10], buch = $$('.sbuch li', r).map(x => x.textContent); let d = -1;
    const zeig = () => { tisch.classList.toggle('liegt', d >= 0); tisch.style.setProperty('--d', Math.max(d, 0)); auf.textContent = d < 0 ? T.auf : T.dreh; ab.hidden = d < 0;
      if (d < 0) { liest.textContent = ''; return; } let l = D.loch; for (let i = 0; i < d % 4; i++) l = l.map(([z, s]) => [s, 5 - z]); liest.textContent = setze(T.liest, { b: l.map(([z, s]) => z * 6 + s).sort((a, b) => a - b).map(i => buch[i]).join(' ') }); };
    an(auf, 'click', () => { start(10); d++; zeig(); }); an($('.skarte', r), 'click', () => { start(10); d++; zeig(); }); an(ab, 'click', () => { d = -1; zeig(); auf.focus({ preventScroll: true }); });
    const uhren = $$('.suhr', r), vor = [0, 5, -10], stelle = () => { const j = new Date(); vor.forEach((m, i) => { const s = j.getSeconds(), t = j.getHours() * 60 + j.getMinutes() + m + s / 60, z = (k, g) => $(k, uhren[i]).setAttribute('transform', `rotate(${g.toFixed(2)})`); z('.zs', t / 2 % 360); z('.zm', t * 6 % 360); z('.zq', s * 6); }); };
    let takt; const lauf = sicht => { clearInterval(takt); if (sicht) { stelle(); takt = setInterval(stelle, 1000); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(e => lauf(e[e.length - 1].isIntersecting)).observe($('.suhren', r)); else lauf(true);
  }

  // 11 · Abfahrtstafel: Züge mit Kreide streichen, dann einsteigen
  {
    const r = $('#r11'), T = D.r[11];
    $$('.szug', r).forEach(z => an(z, 'click', () => { start(11); z.setAttribute('aria-pressed', z.getAttribute('aria-pressed') !== 'true'); }));
    $$('.sein', r).forEach(b => an(b, 'click', () => { const w = b.dataset.w; waehle(11, b, w ? setze(T.grund[w], { z: T.zeit[+b.dataset.z], g: b.dataset.g }) : ''); }));
  }

  // 12 · Das Siegel brechen, darin steht das Ergebnis
  {
    const r = $('#r12'), brief = $('.sbrief', r), brich = $('.sbrich', r), ende = $('#ende');
    const oeffne = () => { if (brief.classList.contains('offen')) return; brief.classList.add('offen'); brich.hidden = true; male(); warte(() => { ende.hidden = false; warte(() => { ende.focus({ preventScroll: true }); ende.scrollIntoView({ block: 'center', behavior: ruhig() ? 'auto' : 'smooth' }); }, 80); }, 1500); };
    dazu[12] = () => { if (!brief.classList.contains('offen')) brich.hidden = false; }; an(brich, 'click', oeffne); an(brief, 'click', () => { if (!brich.hidden) oeffne(); });
    if (stand(12)) { brief.classList.add('offen'); ende.hidden = false; gezeigt.add(12); }
    an($('.steilen', r), 'click', e => teile(setze(D.ende.teil_t, { n: S.g.length, o: S.g.filter(n => !S.h.includes(n)).length }), '', e.currentTarget, 'Ergebnis'));
    const neu = $('.sneu', r), text = neu.textContent; let uhr; an(neu, 'click', () => { if (neu.textContent === text) { neu.textContent = D.ende.neu_f; clearTimeout(uhr); uhr = setTimeout(() => neu.textContent = text, 4000); return; } try { localStorage.removeItem(KEY); } catch (e) {} location.replace(location.pathname); });
  }
  $$('#druck a[download]').forEach(a => an(a, 'click', () => zaehl('PDF', 'alle')));
  male();
})();
