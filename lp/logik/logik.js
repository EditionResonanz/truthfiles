/* Logikgitter: rechnet mit denselben sicheren Schlüssen wie ein Mensch (Zeile, Hinweis, Vergleich zweier Gitter).
   Die Hilfe auf der Seite Logikrätsel (lp/logik/logik.js) und die Prüfung in tests/ benutzen dieselben Regeln.
   Stühle 1 bis n im Uhrzeigersinn, Madame Vesper sitzt zwischen Stuhl n und Stuhl 1. Links von Stuhl k sitzt Stuhl k + 1.
   Stand p: je Ding eine Bitmaske aller Dinge, die noch zur selben Person gehören können. */
(function (raum) {
  'use strict';
  class Widerspruch extends Error {}
  const neben = (a, b) => Math.abs(a - b) === 1, links = (a, b) => a === b + 1, einzig = m => m !== 0 && (m & (m - 1)) === 0, nr = m => 31 - Math.clz32(m);

  class Gitter {
    /** gruppen: [[name, [dinge]]], werte: {gruppe: {ding: zahl}}, hinweise: [[art, …]] */
    constructor({ gruppen, werte = {}, hinweise }) {
      this.gruppen = gruppen; this.hinweise = hinweise; this.n = gruppen[0][1].length; this.k = gruppen.length;
      this.dinge = []; this.kat = []; this.idx = {};
      gruppen.forEach(([, d], g) => d.forEach(x => { this.idx[x] = this.dinge.length; this.dinge.push(x); this.kat.push(g); }));
      this.N = this.dinge.length; this.alle = 2 ** this.N - 1;
      this.maske = gruppen.map(([, d]) => d.reduce((m, x) => m | 1 << this.idx[x], 0));
      this.namen = gruppen.map(g => g[0]); this.st = this.namen.indexOf('stuhl');
      this.wert = {}; for (const w of Object.values(werte)) for (const [x, z] of Object.entries(w)) this.wert[this.idx[x]] = z;
      gruppen[this.st][1].forEach((x, i) => { this.wert[this.idx[x]] = i + 1; });
    }
    leer() { return this.dinge.map((_, a) => this.alle & ~this.maske[this.kat[a]] | 1 << a); }
    kann(p, a, b) { return a === b || this.kat[a] !== this.kat[b] && (p[a] >> b & 1) === 1; }
    /** Zahlen, die a in der Gruppe g noch haben kann */
    zahlen(p, a, g) { return this.kat[a] === g ? [this.wert[a]] : this.teile(p[a] & this.maske[g]).map(b => this.wert[b]); }
    teile(m) { const r = []; for (; m; m &= m - 1) r.push(nr(m & -m)); return r; }

    // ---- Grundschritte; neu sammelt die gestrichenen Paare
    weg(p, a, b, neu) {
      if (a === b) throw new Widerspruch();
      if (!(p[a] >> b & 1)) return;
      p[a] &= ~(1 << b); p[b] &= ~(1 << a); neu.push([a, b]);
      if (!(p[a] & this.maske[this.kat[b]]) || !(p[b] & this.maske[this.kat[a]])) throw new Widerspruch();
    }
    gleich(p, a, b, neu) {
      if (a === b) return;
      if (this.kat[a] === this.kat[b]) throw new Widerspruch();
      for (const x of this.teile(this.maske[this.kat[b]])) if (x !== b) this.weg(p, a, x, neu);
      for (const x of this.teile(this.maske[this.kat[a]])) if (x !== a) this.weg(p, x, b, neu);
    }
    trennen(p, a, b, neu) { if (a === b) throw new Widerspruch(); if (this.kat[a] !== this.kat[b]) this.weg(p, a, b, neu); }
    nur(p, a, g, erlaubt, neu) {
      if (this.kat[a] === g) { if (!erlaubt.includes(this.wert[a])) throw new Widerspruch(); return; }
      for (const x of this.teile(this.maske[g])) if (!erlaubt.includes(this.wert[x])) this.weg(p, a, x, neu);
    }

    /** Alles, was ein Hinweis beim jetzigen Stand hergibt. Ändert p und gibt die neuen Striche zurück. */
    hinweis(p, h) {
      const neu = [], [art] = h, n = this.n, st = this.st, I = x => this.idx[x];
      const paarweise = (a, b, g, ok) => {
        this.trennen(p, a, b, neu);
        this.nur(p, a, g, this.zahlen(p, a, g).filter(x => this.zahlen(p, b, g).some(y => ok(x, y))), neu);
        this.nur(p, b, g, this.zahlen(p, b, g).filter(y => this.zahlen(p, a, g).some(x => ok(x, y))), neu);
      };
      if (art === 'ist') this.gleich(p, I(h[1]), I(h[2]), neu);
      else if (art === 'nicht') this.trennen(p, I(h[1]), I(h[2]), neu);
      else if (art === 'neben') paarweise(I(h[1]), I(h[2]), st, neben);
      else if (art === 'nichtneben') paarweise(I(h[1]), I(h[2]), st, (x, y) => x !== y && !neben(x, y));
      else if (art === 'links') paarweise(I(h[1]), I(h[2]), st, links);
      else if (art === 'gegenueber') paarweise(I(h[1]), I(h[2]), st, (x, y) => Math.abs(x - y) === (n + 1) / 2);
      else if (art === 'mehr') paarweise(I(h[2]), I(h[3]), this.namen.indexOf(h[1]), (x, y) => x === y + h[4]);
      else if (art === 'groesser') paarweise(I(h[2]), I(h[3]), this.namen.indexOf(h[1]), (x, y) => x > y);
      else if (art === 'hand') this.nur(p, I(h[1]), st, [h[2] === 'rechts' ? 1 : n], neu);
      else if (art === 'ihrgegenueber') this.nur(p, I(h[1]), st, [(n + 1) / 2], neu);
      else if (art === 'max') { const g = this.namen.indexOf(h[1]); this.nur(p, I(h[2]), g, [Math.max(...this.teile(this.maske[g]).map(x => this.wert[x]))], neu); }
      else if (art === 'zwischen') {
        const [a, b, c] = h.slice(1).map(I), wo = x => this.zahlen(p, x, st), t = [];
        this.trennen(p, a, b, neu); this.trennen(p, a, c, neu); this.trennen(p, b, c, neu);
        for (const x of wo(a)) for (const y of wo(b)) for (const z of wo(c)) if (neben(x, y) && neben(x, z) && y !== z) t.push([x, y, z]);
        if (!t.length) throw new Widerspruch();
        [a, b, c].forEach((d, i) => this.nur(p, d, st, t.map(u => u[i]), neu));
      } else if (art === 'oder') {
        const [a, b, c] = h.slice(1).map(I);
        this.trennen(p, b, c, neu);
        const kb = this.kann(p, a, b), kc = this.kann(p, a, c);
        if (!kb && !kc) throw new Widerspruch();
        if (!kb) this.gleich(p, a, c, neu); else if (!kc) this.gleich(p, a, b, neu);
        else if (this.kat[b] === this.kat[c]) { for (const x of this.teile(this.maske[this.kat[b]])) if (x !== b && x !== c) this.weg(p, a, x, neu); }
        else for (let x = 0; x < this.N; x++) {   // was weder zu b noch zu c passt, passt auch nicht zu a
          if ([this.kat[a], this.kat[b], this.kat[c]].includes(this.kat[x]) || !(p[a] >> x & 1)) continue;
          if (!(p[b] >> x & 1) && !(p[c] >> x & 1)) this.weg(p, a, x, neu);
        }
      } else if (art === 'paar') {
        const [a, b, c, d] = h.slice(1).map(I);
        this.trennen(p, a, b, neu); this.trennen(p, c, d, neu);
        const eins = this.kann(p, a, c) && this.kann(p, b, d), zwei = this.kann(p, a, d) && this.kann(p, b, c);
        if (!eins && !zwei) throw new Widerspruch();
        if (eins !== zwei) { this.gleich(p, a, eins ? c : d, neu); this.gleich(p, b, eins ? d : c, neu); }
        else for (const [x, y, u, v] of [[a, b, c, d], [c, d, a, b]]) if (this.kat[u] === this.kat[v])
          for (const w of [x, y]) for (const z of this.teile(this.maske[this.kat[u]])) if (z !== u && z !== v && this.kat[w] !== this.kat[z]) this.weg(p, w, z, neu);
      } else if (art === 'verschieden') {
        const d = h.slice(1).map(I);
        d.forEach((a, i) => d.slice(i + 1).forEach(b => this.trennen(p, a, b, neu)));
        if (d.length === n) for (let y = 0; y < this.N; y++) {   // alle Personen kommen vor: Was nur noch bei einer geht, gehört ihr
          const kand = d.filter(x => this.kann(p, x, y));
          if (!kand.length) throw new Widerspruch();
          if (kand.length === 1 && kand[0] !== y) this.gleich(p, kand[0], y, neu);
        }
      } else throw new Error(art);
      return neu;
    }

    // ---- Hilfe: der leichteste nächste Schritt zum Stand auf dem Papier
    /** punkte und kreuze: Paare [a, b]. Gibt null zurück, wenn nichts mehr fehlt. */
    schritt(punkte, kreuze) {
      const p = this.leer(), da = new Set(), s = (a, b) => a < b ? a * 32 + b : b * 32 + a;
      for (const [a, b] of punkte) { this.gleich(p, a, b, []); da.add(s(a, b)); }
      for (const [a, b] of kreuze) this.weg(p, a, b, []);
      const gruppen = [...this.maske.keys()], fremd = (a, b) => gruppen.filter(g => g !== this.kat[a] && g !== this.kat[b]);
      // 1. In einer Zeile oder Spalte ist nur noch ein Feld frei
      for (let a = 0; a < this.N; a++) for (const g of gruppen) {
        const m = p[a] & this.maske[g]; if (g === this.kat[a] || !einzig(m) || da.has(s(a, nr(m)))) continue;
        return { art: 'zeile', punkte: [[a, nr(m)]], kreuze: [] };
      }
      // 2. Zwei Dinge hängen am selben dritten
      const paare = []; for (let a = 0; a < this.N; a++) for (let b = a + 1; b < this.N; b++) if (this.kat[a] !== this.kat[b] && p[a] >> b & 1 && !da.has(s(a, b))) paare.push([a, b]);
      for (const [a, b] of paare) for (const g of fremd(a, b)) {
        const m = p[a] & this.maske[g]; if (einzig(m) && m === (p[b] & this.maske[g])) return { art: 'gleich', a, b, g, punkte: [[a, b]], kreuze: [] };
      }
      // 3. Ein Hinweis gibt noch etwas her
      for (let i = 0; i < this.hinweise.length; i++) {
        const q = [...p], neu = this.hinweis(q, this.hinweise[i]); if (!neu.length) continue;
        const pu = new Map(), block = (a, b) => [this.kat[a], this.kat[b]].sort().join();
        for (const [a, b] of neu) for (const [x, g] of [[a, this.kat[b]], [b, this.kat[a]]]) { const m = q[x] & this.maske[g]; if (einzig(m) && !da.has(s(x, nr(m)))) pu.set(s(x, nr(m)), [x, nr(m)]); }
        const abgedeckt = ([a, b]) => [...pu.values()].some(([x, y]) => block(x, y) === block(a, b) && (x === a || x === b || y === a || y === b));
        return { art: 'hinweis', i, punkte: [...pu.values()], kreuze: neu.filter(k => !abgedeckt(k)) };
      }
      // 4. Zwei Zeilen haben in einer dritten Gruppe nichts mehr gemeinsam; zuerst die Fälle, in denen eine der beiden schon feststeht
      for (const nurFest of [true, false]) for (const [a, b] of paare) for (const g of fremd(a, b)) {
        const A = p[a] & this.maske[g], B = p[b] & this.maske[g]; if (A & B || nurFest && !einzig(A) && !einzig(B)) continue;
        return { art: 'vergleich', a, b, g, punkte: [], kreuze: [[a, b]] };
      }
      return null;
    }
    /** Hängen nach den Punkten alle Dinge in n vollständigen Reihen zusammen? Gibt die Reihen zurück, sonst null. */
    reihen(punkte) {
      const v = this.dinge.map((_, i) => i), wurzel = x => v[x] === x ? x : v[x] = wurzel(v[x]);
      for (const [a, b] of punkte) v[wurzel(a)] = wurzel(b);
      const r = new Map(); this.dinge.forEach((_, i) => { const w = wurzel(i); r.set(w, [...r.get(w) || [], i]); });
      return [...r.values()];
    }
  }
  if (typeof module !== 'undefined') module.exports = { Gitter, Widerspruch }; else raum.TFLogik = { Gitter };
})(this);

/* Logikrätsel (tools/themen.py logik(), logik.css): sechs Abende mit je einem Gitter, danach die Frage und „Licht an“, am Ende der Kreis der Hände.
   Ohne dieses Skript bleiben Geschichten, Hinweise, Lösungen und das PDF lesbar. Gespeichert wird nur auf dem Gerät (localStorage tf_logik). */
(() => {
  const daten = document.getElementById('logik-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), U = D.ui, F = D.fin, KEY = 'tf_logik', { Gitter } = window.TFLogik, BILD = '../../lp/logik/';
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], an = (e, a, f, o) => e.addEventListener(a, f, o);
  const setze = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m), gross = s => s[0].toUpperCase() + s.slice(1), zahlen = n => [...Array(n).keys()];
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const knopf = (k, x, f) => { const b = neu('button', k, x); b.type = 'button'; if (f) an(b, 'click', f); return b; };
  const svg = (p, k = '') => `<svg class="${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  const bildknopf = (k, name, p, f) => { const b = knopf(k, null, f); b.innerHTML = svg(p); b.setAttribute('aria-label', name); b.title = name; return b; };
  const foto = (n, alt, w, h, k) => { const i = neu('img', k); i.src = `${BILD}${n}.webp`; i.alt = alt; i.width = w; i.height = h; return i; };
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, warte = ms => new Promise(f => setTimeout(f, ruhig() ? 0 : ms));
  const hin = (e, block = 'start') => e.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth', block });
  const zaehl = a => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Logikrätsel', a, D.l]); } catch (e) {} };
  const PFEIL = { l: 'M14.5 5l-7 7 7 7', r: 'M9.5 5l7 7-7 7', zu: 'M6 6l12 12M18 6L6 18', rueck: 'M8.500 5.500L4 10l4.500 4.500M4.500 10h10a5 5 0 010 10H11', liste: 'M8.500 6H20M8.500 12H20M8.500 18H20M4 6h.01M4 12h.01M4 18h.01', ton: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 010 6M18 6.500a8 8 0 010 11' };

  // ---------- Stand je Abend: m Zeichen (Feld: 1 Kreuz, 2 Punkt), w abgehakte Hinweise, g gelöst (2 = Lösung gezeigt), f Frage beantwortet, l Licht an. fin: Schritt und Wahl im Finale ----------
  const leer = () => ({ m: {}, w: [], g: 0, f: 0, l: 0 }), Z = { a: 0, s: D.r.map(leer), fin: 0, wahl: -1 };
  try {
    const alt = JSON.parse(localStorage.getItem(KEY));
    if (alt) {
      if (alt.a >= 0 && alt.a < 6) Z.a = alt.a | 0; if (alt.fin >= 0 && alt.fin < 5) Z.fin = alt.fin | 0; if (alt.wahl === 0 || alt.wahl === 1) Z.wahl = alt.wahl;
      D.r.forEach((r, i) => {
        const x = alt.s && alt.s[i], z = Z.s[i], n = r.gruppen[0][1].length, max = n * r.gruppen.length; if (!x) return;
        for (const k in x.m) { const a = k >> 5, b = k & 31; if (a < b && b < max && (a / n | 0) !== (b / n | 0) && (x.m[k] === 1 || x.m[k] === 2)) z.m[k] = x.m[k]; }
        z.w = (Array.isArray(x.w) ? x.w : []).filter(h => r.hinweise[h]); z.g = [1, 2].includes(x.g) ? x.g : 0; z.f = x.f && z.g ? 1 : 0; z.l = x.l && z.f ? 1 : 0;
      });
    }
  } catch (e) {}
  const merke = () => { try { localStorage.setItem(KEY, JSON.stringify(Z)); } catch (e) {} };

  // ---------- Klänge, nur nach einem Klick: Klopfen auf Holz, Lichtschalter, Blitzpulver ----------
  let ctx; const klang = () => { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function rauschen(c, t, dauer, laut, filter, freq) {
    const b = c.createBuffer(1, c.sampleRate * dauer | 0, c.sampleRate), d = b.getChannelData(0), q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    q.buffer = b; f.type = filter; f.frequency.value = freq; g.gain.value = laut; q.connect(f).connect(g).connect(c.destination); q.start(t);
  }
  function klopfen(c, t, laut, hell) {
    for (const [hz, l, d] of [[172, 1, .17], [318, .45, .09]]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(hz * 1.25, t); o.frequency.exponentialRampToValueAtTime(hz, t + .03);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut * l, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02);
    }
    rauschen(c, t, .03, laut * .5, 'lowpass', hell);
  }
  const schalterton = () => { try { const c = klang(), t = c.currentTime + .01; rauschen(c, t, .012, .5, 'bandpass', 2600); rauschen(c, t + .045, .02, .7, 'bandpass', 1500); } catch (e) {} };
  const blitzton = () => { try { const c = klang(), t = c.currentTime + .01; rauschen(c, t, .5, .5, 'lowpass', 1700); rauschen(c, t, .06, .6, 'highpass', 2500); } catch (e) {} };

  // ---------- Namen ----------
  const nurZahl = d => /^s\d$/.test(d) ? d[1] : null;
  const N = d => nurZahl(d) ? setze(D.dinge.stuhl, { n: d[1] }) : D.wer[d] ? D.wer[d][0] : D.dinge[d], K = d => nurZahl(d) || N(d);

  // ---------- Ein Abend: Gitter, Tisch, Hinweise, Hilfe ----------
  function Abend(i) {
    const r = D.r[i], z = Z.s[i], G = new Gitter(r), n = G.n, k = G.k, art = $('#abend-' + (i + 1)), buch = $('.lg-buch', art), links = $('.lg-links', art), rechts = $('.lg-rechts', art), folge = $('.lg-folge', art);
    const reihe = []; r.loesung.forEach((x, j) => x.forEach(d => { reihe[G.idx[d]] = j; })); const wahr = (a, b) => reihe[a] === reihe[b];
    const id = (a, b) => a < b ? a << 5 | b : b << 5 | a, spalten = zahlen(k - 1).map(x => x + 1), zeilen = [0, ...zahlen(k - 2).map(x => k - 1 - x)], glied = g => zahlen(n).map(x => g * n + x);
    let rueck = [], ab = new Set(), block = 0, form = '', tisch = false, dran = 0;
    const punkte = () => Object.keys(z.m).filter(x => z.m[x] === 2).map(x => [x >> 5, x & 31]), kreuze = () => Object.keys(z.m).filter(x => z.m[x] === 1).map(x => [x >> 5, x & 31]);

    // ----- Gitter: außen die Treppe mit gemeinsamen Beschriftungen, jeder Block hat eigene für die Einzelansicht am Handy
    const gitter = neu('div', 'lg-gitter'), felder = new Map(), marken = zahlen(G.N).map(() => []), bloecke = [];
    gitter.style.cssText = `--n:${n};--b:${k - 1}`; gitter.setAttribute('role', 'group'); gitter.setAttribute('aria-label', U.gitter);
    const schild = (d, quer) => { const s = neu('span', quer && K(G.dinge[d]).length > 1 ? 'hoch' : '', K(G.dinge[d])); s.setAttribute('aria-hidden', 'true'); marken[d].push(s); return s; };
    const an_ = (e, sp, ze) => { e.style.gridArea = `${ze} / ${sp}`; gitter.append(e); return e; }, gname = g => D.gruppen[G.namen[g]];
    spalten.forEach((g, s) => { an_(neu('b', 'lg-gs', gname(g)), s + 3, 1); an_(neu('div', 'lg-ls'), s + 3, 2).append(...glied(g).map(d => schild(d, true))); });
    zeilen.forEach((g, y) => {
      an_(neu('b', 'lg-gz', gname(g)), 1, y + 3); an_(neu('div', 'lg-lz'), 2, y + 3).append(...glied(g).map(d => schild(d)));
      spalten.slice(0, k - 1 - y).forEach((h, x) => {
        const b = an_(neu('div', 'lg-block'), x + 3, y + 3), ecke = neu('p', 'lg-ecke'), feld = neu('div', 'lg-feld'), bs = neu('div', 'lg-ls'), bz = neu('div', 'lg-lz'), nr = bloecke.length;
        ecke.append(neu('b', '', gname(h)), neu('b', '', gname(g))); bs.append(...glied(h).map(d => schild(d, true))); bz.append(...glied(g).map(d => schild(d)));
        glied(g).forEach((a, zi) => glied(h).forEach((c, si) => {
          const t = knopf('lg-z v' + (zi * 3 + si * 2) % 5); t.tabIndex = -1; t.dataset.f = id(a, c); felder.set(id(a, c), { b: t, a, c, nr, x: x * n + si, y: y * n + zi }); feld.append(t);
        }));
        b.append(ecke, bs, bz, feld); bloecke.push({ e: b, g, h, x, y });
      });
    });
    const erste = felder.get(id(0, n)); erste.b.tabIndex = 0;

    // ----- Der Tisch von oben, mit Bleistift gezeichnet: Wer im Gitter einen Platz bekommt, setzt sich hin
    const tafel = neu('div', 'lg-tisch'), plaetze = []; tafel.setAttribute('role', 'group'); tafel.setAttribute('aria-label', U.tisch);
    tafel.innerHTML = '<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 45c31-1 55 24 55 54s-24 56-55 56-55-24-55-55 24-54 53-55"/><path d="M101 48c28 0 50 22 51 50s-22 54-52 54-51-23-52-51 21-52 51-53"/></svg>';
    zahlen(n + 1).forEach(p => {
      const w = p * 2 * Math.PI / (n + 1), e = p ? knopf('lg-platz', null, () => zeige(glied(G.st).slice(p - 1, p).concat(gruppe(G.st * n + p - 1)))) : neu('div', 'lg-platz lg-vesper');
      e.style.cssText = `--x:${(50 + 38 * Math.sin(w)).toFixed(2)}%;--y:${(51 - 37 * Math.cos(w)).toFixed(2)}%`; e.append(neu('i'), neu('b'), neu('small')); tafel.append(e); if (p) plaetze.push(e); else { e.firstChild.append(foto('wer_V', '', 360, 450)); e.children[1].textContent = D.wer.V[0]; }
    });
    const gruppe = d => (G.reihen(punkte()).find(x => x.includes(d)) || []).filter(x => x !== d);
    function maleTisch() {
      const R = G.reihen(punkte());
      plaetze.forEach((e, p) => {
        const d = G.st * n + p, x = R.find(y => y.includes(d)), wer = x.find(y => G.kat[y] === 0), rest = x.filter(y => G.kat[y] && y !== d), [kopf, name, mehr] = e.children, was = wer == null ? '' : G.dinge[wer];
        if (kopf.dataset.w !== was) { kopf.dataset.w = was; kopf.replaceChildren(was ? foto('wer_' + was, '', 360, 450) : document.createTextNode(p + 1)); }
        name.textContent = was ? K(was) : ''; mehr.textContent = rest.map(y => G.namen[G.kat[y]] === 'platte' ? `${D.gruppen.platte} ${K(G.dinge[y])}` : K(G.dinge[y])).join(', '); e.setAttribute('aria-label', `${N(G.dinge[d])}: ${[...(was ? [N(was)] : []), ...rest.map(y => N(G.dinge[y]))].join(', ') || U.frei}`);
      });
    }

    // ----- Übersicht für das Handy: die ganze Treppe klein, ein Block ist der offene
    const karte = neu('div', 'lg-karte'); karte.style.setProperty('--b', k - 1); karte.setAttribute('role', 'group'); karte.setAttribute('aria-label', U.karte);
    bloecke.forEach((b, nr) => { b.k = knopf('lg-kb', null, () => oeffne(nr)); b.k.style.gridArea = `${b.y + 1} / ${b.x + 1}`; b.k.innerHTML = `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true"><path/><path/></svg>`; b.k.setAttribute('aria-label', `${gname(b.g)}, ${gname(b.h)}`); karte.append(b.k); });
    const tischknopf = knopf('lg-kt', null, () => { tisch = !tisch; ansicht(); }); tischknopf.setAttribute('aria-label', U.tisch); tischknopf.title = U.tisch; tischknopf.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="9"/><path d="M20 4v3M33.900 12l-2.600 1.500M33.900 28l-2.600-1.500M20 36v-3M6.100 28l2.600-1.500M6.100 12l2.600 1.500"/></svg>'; karte.append(tischknopf);
    function oeffne(nr) { block = (nr + bloecke.length) % bloecke.length; tisch = false; ansicht(); }
    function ansicht() {
      bloecke.forEach((b, nr) => { b.e.classList.toggle('da', nr === block); b.k.setAttribute('aria-pressed', String(nr === block && !tisch)); }); tischknopf.setAttribute('aria-pressed', String(tisch)); blatt.classList.toggle('nurtisch', tisch);
    }

    // ----- Werkzeug und Meldung
    const wz = neu('div', 'lg-werkzeug'), meld = neu('div', 'lg-meld'), blatt = neu('div', 'lg-blatt'), pult = neu('div', 'lg-konsole'), fest = neu('div', 'lg-fest'); meld.setAttribute('role', 'status');
    const sicher = (b, ja, f) => { let uhr; const text = b.textContent; an(b, 'click', () => { if (b.dataset.ja) { clearTimeout(uhr); delete b.dataset.ja; b.textContent = text; f(); } else { b.dataset.ja = 1; b.textContent = ja; uhr = setTimeout(() => { delete b.dataset.ja; b.textContent = text; }, 4000); } }); return b; };
    const kHilfe = knopf('lg-haupt', U.hilfe, () => hilfe()), kPruef = knopf('', U.pruefen, () => pruefe()), kRueck = bildknopf('lg-sym', U.zurueck, PFEIL.rueck, () => { const a = rueck.pop(); if (a) { z.m = JSON.parse(a); neuGemalt(); melde(); } });
    const kErg = knopf('', U.kreuze, () => ergaenze()), kLeer = sicher(knopf('', U.leeren), U.leeren_ja, () => { merkZurueck(); z.m = {}; z.w = []; neuGemalt(); hakenMalen(); melde(U.tippen); }), kAuf = sicher(knopf('', U.aufloesen), U.aufloesen_ja, () => fertig(2));
    const mehrK = knopf('lg-mehrk', U.mehr, () => { const auf = wz.classList.toggle('auf'); mehrK.setAttribute('aria-expanded', String(auf)); }), mehr = neu('div', 'lg-weitere'); mehrK.setAttribute('aria-expanded', 'false'); mehr.append(kErg, kLeer, kAuf);
    const vor = bildknopf('lg-sym', U.davor, PFEIL.l, () => oeffne(block - 1)), nach = bildknopf('lg-sym', U.vor, PFEIL.r, () => oeffne(block + 1)), pfeile = neu('div', 'lg-pfeile'); pfeile.append(vor, nach);
    wz.append(kHilfe, kPruef, kRueck, mehrK, mehr); blatt.append(gitter, tafel); pult.append(karte, pfeile); fest.append(wz, meld, blatt, pult); rechts.append(fest);
    function melde(text, taten = [], dazu) {
      meld.replaceChildren(); loescheZiel(); if (!text) text = U.tippen;
      const p = neu('p', '', text); meld.append(p); if (dazu) meld.append(dazu); if (taten.length) { const s = neu('span', 'lg-taten'); taten.forEach(([x, f]) => s.append(knopf('', x, f))); meld.append(s); }
      meld.classList.toggle('wichtig', !!taten.length || !!dazu);
      if (taten.length) requestAnimationFrame(() => { const q = meld.getBoundingClientRect(); if (q.bottom > innerHeight || q.top < 0) hin(meld, 'nearest'); });
    }

    // ----- Zeichen setzen
    const merkZurueck = () => { rueck.push(JSON.stringify(z.m)); if (rueck.length > 300) rueck.shift(); };
    function male() {
      ab = new Set(); for (const [a, b] of punkte()) for (const [x, y] of [[a, b], [b, a]]) for (const d of glied(G.kat[y])) if (d !== y) ab.add(id(x, d));
      for (const [f, q] of felder) {
        const w = z.m[f] || (ab.has(f) ? 3 : 0), b = q.b; if (b.dataset.w === String(w)) continue;
        if (w) b.dataset.w = w; else b.removeAttribute('data-w'); b.setAttribute('aria-label', setze(U.zelle, { a: N(G.dinge[q.a]), b: N(G.dinge[q.c]), z: w === 2 ? U.z2 : w ? U.z1 : U.z0 }));
      }
      for (const f of felder.values()) if (!f.b.hasAttribute('aria-label')) f.b.setAttribute('aria-label', setze(U.zelle, { a: N(G.dinge[f.a]), b: N(G.dinge[f.c]), z: U.z0 }));
      bloecke.forEach(b => {
        let x = '', o = ''; glied(b.g).forEach((a, zi) => glied(b.h).forEach((c, si) => { const w = +felder.get(id(a, c)).b.dataset.w || 0; if (w === 2) o += `M${si + .5} ${zi + .5}h.01`; else if (w) x += `M${si + .3} ${zi + .3}l.4.4m0-.4l-.4.4`; }));
        const [p, q] = b.k.querySelectorAll('path'); p.setAttribute('d', x); q.setAttribute('d', o);
      });
      kRueck.disabled = !rueck.length || !!z.g; maleTisch();
    }
    function neuGemalt() {   // nach jeder Änderung: malen, merken, prüfen, ob alles aufgeht
      male(); merke(); if (z.g) return;
      const R = G.reihen(punkte()), voll = R.length === n && R.every(x => x.length === k && new Set(x.map(d => G.kat[d])).size === k); if (!voll) return;
      if (punkte().every(([a, b]) => wahr(a, b))) fertig(1); else melde(U.voll, [[U.zeigen, zeigeFalsche], [U.wegnehmen, nimmFalsche]]);
    }
    function setz(f, w, still) {
      if (!Object.keys(z.m).length && !still) zaehl(`Abend ${i + 1} begonnen`);
      if (w) z.m[f] = w; else delete z.m[f];
    }
    function tippe(f, w) {
      if (z.g) return; const q = felder.get(f), jetzt = z.m[f] || 0;
      if (!jetzt && ab.has(f)) { for (const [a, b] of punkte()) if (a === q.a || b === q.a || a === q.c || b === q.c) { const p = felder.get(id(a, b)); if (p.nr === q.nr) { p.b.classList.remove('wink'); void p.b.offsetWidth; p.b.classList.add('wink'); } } return; }
      merkZurueck(); setz(f, w == null ? (jetzt + 1) % 3 : jetzt === w ? 0 : w); loescheZiel(); neuGemalt();
    }
    an(gitter, 'click', e => { const b = e.target.closest('.lg-z'); if (b) { fokus(b); tippe(+b.dataset.f); } });
    an(gitter, 'contextmenu', e => { const b = e.target.closest('.lg-z'); if (b && matchMedia('(hover:hover)').matches) { e.preventDefault(); tippe(+b.dataset.f, 2); } });
    const fokus = b => { $$('.lg-z[tabindex="0"]', gitter).forEach(x => { x.tabIndex = -1; }); b.tabIndex = 0; };
    an(gitter, 'keydown', e => {
      const b = e.target.closest('.lg-z'); if (!b) return; const q = felder.get(+b.dataset.f), w = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (w) {
        e.preventDefault(); for (let x = q.x + w[0], y = q.y + w[1]; x >= 0 && y >= 0 && x < (k - 1) * n && y < (k - 1) * n; x += w[0], y += w[1]) {
          const t = [...felder.values()].find(p => p.x === x && p.y === y && (form !== 'block' || p.nr === q.nr)); if (t) { fokus(t.b); t.b.focus({ preventScroll: form !== 'block' && false }); return; }
        }
      } else if (/^[xX]$/.test(e.key)) tippe(+b.dataset.f, 1); else if (/^[oO.]$/.test(e.key)) tippe(+b.dataset.f, 2); else if (e.key === 'Backspace' || e.key === 'Delete') { if (z.m[b.dataset.f]) tippe(+b.dataset.f, z.m[b.dataset.f]); }
    });
    const kreuzung = f => { $$('.quer', gitter).forEach(x => x.classList.remove('quer')); const q = f != null && felder.get(f); if (q) for (const d of [q.a, q.c]) marken[d].forEach(s => s.classList.add('quer')); };
    an(gitter, 'pointerover', e => { if (e.pointerType === 'mouse') { const b = e.target.closest('.lg-z'); kreuzung(b ? +b.dataset.f : null); } }); an(gitter, 'pointerleave', () => kreuzung()); an(gitter, 'focusin', e => { if (e.target.matches('.lg-z:focus-visible')) kreuzung(+e.target.dataset.f); });

    // ----- Prüfen, Ergänzen, Hilfe in drei Schritten
    const falsche = () => Object.keys(z.m).filter(f => (z.m[f] === 2) !== wahr(f >> 5, f & 31)).map(Number);
    const loescheZiel = () => $$('.ziel,.grund,.rot', gitter).forEach(x => x.classList.remove('ziel', 'grund', 'rot'));
    const zeigeFalsche = () => { const f = falsche(); melde(f.length === 1 ? U.falsch1 : setze(U.falschn, { n: f.length }), [[U.wegnehmen, nimmFalsche]]); f.forEach(x => felder.get(x).b.classList.add('rot')); if (form === 'block' && f.length && !f.some(x => felder.get(x).nr === block)) oeffne(felder.get(f[0]).nr); };
    const nimmFalsche = () => { merkZurueck(); falsche().forEach(f => delete z.m[f]); melde(); neuGemalt(); };
    function pruefe() {
      if (z.g) return; const f = falsche(); if (!Object.keys(z.m).length) return melde(U.noch_leer);
      if (!f.length) melde(U.alles_gut); else melde(f.length === 1 ? U.falsch1 : setze(U.falschn, { n: f.length }), [[U.zeigen, zeigeFalsche], [U.wegnehmen, nimmFalsche]]);
    }
    function ergaenze() {   // was für das eine gilt, gilt auch für das andere: Kreuze und Punkte über die gesetzten Punkte weiterreichen
      if (z.g) return; const vorher = JSON.stringify(z.m); let neuDa = 0;
      for (let los = true; los;) {
        los = false; male();
        for (const [a, b] of punkte()) for (const [x, y] of [[a, b], [b, a]]) for (let c = 0; c < G.N; c++) {
          if (G.kat[c] === G.kat[a] || G.kat[c] === G.kat[b]) continue; const w = z.m[id(x, c)] || (ab.has(id(x, c)) ? 1 : 0), f = id(y, c); if (w && !z.m[f] && !ab.has(f)) { z.m[f] = w; neuDa++; los = true; }
        }
      }
      if (neuDa) { rueck.push(vorher); neuGemalt(); if (!z.g) melde(); }
    }
    const reiheKlein = (d, g) => { const t = neu('tr'); t.append(neu('th', '', N(G.dinge[d]))); glied(g).forEach(x => { const w = z.m[id(d, x)] || (ab.has(id(d, x)) ? 3 : 0), f = neu('td'); if (w) f.dataset.w = w; t.append(f); }); return t; };
    function vergleich(a, b, g) { const t = neu('table', 'lg-vgl'), kopf = neu('tr'); t.setAttribute('aria-hidden', 'true'); kopf.append(neu('td'), ...glied(g).map(x => neu('th', '', K(G.dinge[x])))); t.append(kopf, reiheKlein(a, g), reiheKlein(b, g)); return t; }
    function hilfe() {
      if (z.g) return; if (falsche().length) return pruefe();
      const s = G.schritt(punkte(), kreuze()); if (!s) return; zaehl(`Abend ${i + 1} Hilfe`);
      melde(s.art === 'hinweis' ? setze(U.h_hinweis, { n: s.i + 1 }) : s.art === 'zeile' ? U.h_zeile : U.h_ueber, [[U.genauer, () => genauer(s)]]); if (s.art === 'hinweis') blaettere(s.i);
    }
    function genauer(s) {
      const alle = [...s.punkte.map(x => [...x, 2]), ...s.kreuze.map(x => [...x, 1])];
      const tu = () => { merkZurueck(); alle.forEach(([a, b, w]) => setz(id(a, b), w, true)); melde(); neuGemalt(); };
      if (s.g != null) melde(setze(s.art === 'gleich' ? U.h_ueber3 : U.h_ueber2, { g: gname(s.g) }), [[U.eintragen, tu]], vergleich(s.a, s.b, s.g));
      else melde(s.art === 'zeile' ? U.h_zeile2 : setze(U.h_hinweis2, { n: s.i + 1 }), [[U.eintragen, tu]]);
      const ziel = alle.map(([a, b]) => felder.get(id(a, b))); ziel.forEach(f => f.b.classList.add('ziel')); if (form === 'block' && !ziel.some(f => f.nr === block)) oeffne(ziel[0].nr);
      if (s.g != null) for (const x of [s.a, s.b]) for (const d of glied(s.g)) felder.get(id(x, d)).b.classList.add('grund');
    }

    // ----- Hinweise: abhaken, antippen zeigt die Beteiligten im Gitter, am Handy einer nach dem anderen
    const liste = $('.lg-hinweise', art), zettel = [...liste.children], streifen = neu('div', 'lg-streifen'); liste.before(streifen);
    const hv = bildknopf('lg-sym', setze(U.hinweis, { n: '' }).trim() + ' −', PFEIL.l, () => blaettere(dran - 1)), hn = bildknopf('lg-sym', setze(U.hinweis, { n: '' }).trim() + ' +', PFEIL.r, () => blaettere(dran + 1)), stand = neu('span'), alleK = bildknopf('lg-sym', U.hinweise, PFEIL.liste, () => alleK.setAttribute('aria-expanded', String(buch.classList.toggle('alle')))), blaett = neu('div', 'lg-blaettern');
    alleK.setAttribute('aria-expanded', 'false'); blaett.append(hv, stand, hn, alleK); streifen.append(blaett, liste);
    zettel.forEach((li, h) => {
      const haken = knopf('lg-haken', h + 1, () => { z.w = z.w.includes(h) ? z.w.filter(x => x !== h) : [...z.w, h]; hakenMalen(); merke(); }); haken.setAttribute('aria-label', setze(U.hinweis, { n: h + 1 })); li.prepend(haken);
      an(li.lastElementChild, 'click', () => { if (buch.classList.contains('alle')) { buch.classList.remove('alle'); alleK.setAttribute('aria-expanded', 'false'); blaettere(h); } zeige(r.hinweise[h].slice(1).filter(x => x in G.idx).map(x => G.idx[x])); });
    });
    function hakenMalen() { zettel.forEach((li, h) => { li.classList.toggle('weg', z.w.includes(h)); li.firstElementChild.setAttribute('aria-pressed', String(z.w.includes(h))); }); }
    function blaettere(h) { dran = (h + zettel.length) % zettel.length; zettel.forEach((li, x) => li.classList.toggle('dran', x === dran)); stand.textContent = `${dran + 1} / ${zettel.length}`; }
    let licht; function zeige(d) {   // die genannten Personen und Dinge leuchten kurz auf
      marken.flat().forEach(s => s.classList.remove('an')); d.forEach(x => marken[x].forEach(s => s.classList.add('an'))); clearTimeout(licht); licht = setTimeout(() => marken.flat().forEach(s => s.classList.remove('an')), 3500);
      if (form === 'block' && d.length) { const g = [...new Set(d.map(x => G.kat[x]))]; if (g.length < 2) g.push(g[0] === G.st ? 0 : G.st); const nr = bloecke.findIndex(b => g.includes(b.g) && g.includes(b.h)); if (nr >= 0) oeffne(nr); }
    }

    // ----- Größen: Doppelseite, eine lange Seite oder am Handy ein Block zur Zeit
    const maler = document.createElement('canvas').getContext('2d'); let breiten;
    const messe = () => { maler.font = '15px "Special Elite"'; const w = d => maler.measureText(K(G.dinge[d])).width, hoch = spalten.flatMap(glied).filter(d => K(G.dinge[d]).length > 1).map(w); breiten = { l: Math.ceil(Math.max(...zeilen.flatMap(glied).map(w))) + 14, h: hoch.length ? Math.ceil(Math.max(...hoch)) + 14 : 26 }; };
    function groesse() {
      const W = buch.clientWidth; if (!W) return; if (!breiten) messe();
      const eng = innerWidth < 640 || innerHeight < 520, rand = eng ? 12 : 28, L = 26 + breiten.l, H = 24 + breiten.h, B = (k - 1) * n, finger = matchMedia('(pointer:coarse)').matches, min = finger ? 29 : 24, flach = innerHeight < 520;
      const passt = (frei, hoechst) => {   // größtes Feld, neben dem der Tisch noch Platz hat
        const oben = Math.min(hoechst, Math.floor((frei - L) / B)); let gut = null;
        for (let g = oben; g >= Math.max(22, min - 6); g--) { let T = 0, r0 = 0; for (let q = 1; q < k; q++) { const t = Math.min(frei - L - q * n * g - 14, q * n * g + (q === k - 1 ? H : 0) - 14); if (t > T) { T = t; r0 = q; } } if (T >= 228) { gut = { g, T: Math.min(T, 300), breit: Math.max(L + B * g, L + r0 * n * g + 14 + Math.min(T, 300)) }; break; } }
        return { oben, gut };
      };
      const nachHoehe = Math.max(min, Math.min(44, Math.floor((innerHeight - H - 150) / B))); let g, T = 0, art_ = 'lang', breit = 0;
      if (!eng && W >= 860) { const p = passt(W - (W > 1100 ? 400 : 340) - 2 * rand, nachHoehe); if (p.gut && p.gut.g >= Math.min(min, 23)) { art_ = 'doppel'; g = p.gut.g; T = p.gut.T; breit = p.gut.breit; } else if (p.oben >= min) { art_ = 'doppel'; g = p.oben; breit = L + B * g; } }
      if (art_ === 'lang') { const p = passt(W - 2 * rand, flach ? Math.min(40, Math.floor((innerHeight - H - 70) / B)) : Math.max(min, eng ? 40 : 44)); if (p.oben < (n * (k - 1) < 9 ? Math.min(min, 28) : min)) art_ = 'block'; else if (p.gut && !eng) { g = p.gut.g; T = p.gut.T; breit = p.gut.breit; } else { g = p.oben; breit = L + B * g; } }
      if (art_ === 'block') g = Math.floor(Math.min(54, (Math.min(W, flach ? W * .6 : W) - 2 * rand - breiten.l - 4) / n, flach ? Math.max(34, (innerHeight - breiten.h - 96) / n) : 99));
      form = art_; const s = buch.style; buch.classList.toggle('doppel', art_ === 'doppel'); buch.classList.toggle('einzeln', art_ === 'block'); buch.classList.toggle('eng', eng); buch.classList.toggle('ecke', T > 0); buch.classList.toggle('flach', flach);
      s.setProperty('--z', g + 'px'); s.setProperty('--t', (T || Math.min(340, W - 2 * rand)) + 'px'); s.setProperty('--breit', breit ? breit + 'px' : 'auto'); s.setProperty('--rand', rand + 'px');
    }

    // Auf dem Papier steht immer das ganze Gitter, auch wenn am Handy nur ein Block zu sehen ist
    function papier() { buch.classList.remove('doppel', 'einzeln', 'eng', 'flach', 'alle'); buch.classList.add('ecke'); buch.style.setProperty('--z', Math.max(18, Math.min(34, Math.floor(350 / ((k - 1) * n)))) + 'px'); }

    // ----- Gelöst: der Rest füllt sich von selbst, dann kommt die Frage und danach das Licht
    async function fertig(wie) {
      const offen = [...felder].filter(([f, q]) => (z.m[f] || 0) !== (wahr(q.a, q.c) ? 2 : 1) && !(ab.has(f) && !wahr(q.a, q.c))).sort((a, b) => a[1].x + a[1].y - b[1].x - b[1].y);
      if (wie === 1) zaehl(`Abend ${i + 1} gelöst`); else zaehl(`Abend ${i + 1} Lösung gezeigt`);
      z.g = wie; melde(U.fertig); offen.forEach(([f, q]) => { z.m[f] = wahr(q.a, q.c) ? 2 : 1; }); for (const [f, q] of felder) if (!wahr(q.a, q.c)) z.m[f] = 1; merke(); buch.classList.add('zu'); reiterMalen(); maleFinale();
      const vorbild = new Image(); vorbild.src = `${BILD}a${i + 1}_licht_1200.webp`;
      if (!ruhig()) offen.forEach(([, q]) => { q.b.style.setProperty('--d', (q.x + q.y) * 26 + 'ms'); q.b.classList.add('neu'); }); male(); await warte(offen.length ? 1300 : 400); offen.forEach(([, q]) => q.b.classList.remove('neu'));
      zeigeFolge(); if (Z.a === i) { hin(folge); folge.focus({ preventScroll: true }); }
    }
    function zeigeFolge() {
      const a = D.ab[i], kino = neu('div', 'lg-kino'), frage = neu('div', 'lg-frage'), dunkel = $('.lg-bild img', art), d = foto(`a${i + 1}_dunkel_1200`, dunkel.alt, 1200, 670), h = foto(`a${i + 1}_licht_1200`, $(`#loesung-${i + 1} img`).alt, 1200, 670, 'lg-hell');
      folge.hidden = false; folge.replaceChildren(kino, frage); kino.append(d, h); kino.classList.toggle('hell', !!z.l); h.setAttribute('aria-hidden', String(!z.l));
      frage.append(neu('h3', '', U.fertig)); if (z.g === 2) frage.append(neu('p', 'lg-mit', U.gezeigt)); if (a.p) frage.append(neu('p', '', a.p)); frage.append(neu('p', 'lg-zusatz', U.zusatz), neu('p', 'lg-f', a.f));
      const wahl = neu('div', 'lg-wahl'), antwort = neu('p', 'lg-antwort'); antwort.setAttribute('role', 'status'); const sprung = knopf('lg-nochmal lg-sprung', U.springen, () => { z.f = 1; merke(); richtig(); }); frage.append(wahl, antwort, sprung);
      const richtig = still => {
        sprung.remove(); wahl.classList.add('klar'); $$('button', wahl).forEach((b, j) => { b.disabled = true; b.classList.toggle('ja', j === a.ok); }); antwort.textContent = a.w[a.ok][1];
        if (z.l) return hell(true); const s = knopf('lg-schalter', null, () => { schalterton(); s.remove(); z.l = 1; merke(); zaehl(`Abend ${i + 1} Licht an`); kino.classList.add('geht'); hell(); }); s.append(neu('i'), neu('span', '', U.licht)); kino.append(s); if (!still) { hin(kino, 'nearest'); s.focus({ preventScroll: true }); }
      };
      const hell = async still => {
        kino.classList.add('hell'); h.setAttribute('aria-hidden', 'false'); d.setAttribute('aria-hidden', 'true'); reiterMalen(); if (!still) await warte(900);
        const w = $(`#loesung-${i + 1} .lg-wahr`).cloneNode(true), weiter = neu('p', 'lg-weiter'), offen = zahlen(6).map(x => (i + 1 + x) % 6).find(x => !Z.s[x].g); if (i === 0) $('h3:nth-of-type(2)', w).before(hoerprobe());
        weiter.append(offen == null ? knopf('btn big', U.zum_finale, () => { hin($('#finale')); }) : knopf('btn big', setze(U.naechster, { n: offen + 1, h: D.ab[offen].h }), () => { location.hash = '#abend-' + (offen + 1); }), knopf('lg-nochmal', U.nochmal, () => { z.m = {}; z.w = []; z.g = z.f = z.l = 0; rueck = []; merke(); buch.classList.remove('zu'); folge.hidden = true; male(); hakenMalen(); melde(); reiterMalen(); maleFinale(); hin(buch); }));
        frage.append(w, weiter);
      };
      a.w.forEach(([x, sagt], j) => wahl.append(knopf('', x, e => { if (j === a.ok) { z.f = 1; merke(); richtig(); } else { e.currentTarget.classList.add('nein'); e.currentTarget.disabled = true; antwort.textContent = sagt; } })));
      if (z.f) richtig(true);
    }

    // ----- Start
    hakenMalen(); blaettere(0); male(); ansicht(); melde(); if (z.g) { buch.classList.add('zu'); melde(U.fertig); zeigeFolge(); }
    const neuMessen = () => { groesse(); }; an(window, 'resize', neuMessen); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { breiten = null; groesse(); });
    return { groesse, papier, art, schritt: () => G.schritt(punkte(), kreuze()), z };
  }

  // Dasselbe Klopfen von drei Plätzen: neun Schläge, verschieden fest. Weiter weg gehen die leisen unter
  function hoerprobe() {
    const fest = [1, .5, .82, .32, .95, .6, .86, .44, .7], e = neu('div', 'lg-hoer'), zeile = neu('div'); let laeuft = 0; e.append(neu('p', '', U.hoer), zeile);
    [[1, 0], [2, .73], [3, .45]].forEach(([platz, ab]) => {
      const b = knopf('', null, async () => {
        const nr = ++laeuft, c = klang(), t = c.currentTime + .12, nah = platz === 1; $$('button', zeile).forEach(x => x.classList.remove('spielt')); b.classList.add('spielt'); zaehl('Klopfen angehört');
        fest.forEach((f, j) => { const da = f > ab; klopfen(c, t + j * .42, (nah ? .8 : platz === 3 ? .42 : .3) * f * (da ? 1 : .035), nah ? 1500 : platz === 3 ? 700 : 420); });
        for (let j = 0; j < 9; j++) { await new Promise(w => setTimeout(w, j ? 420 : 120)); if (nr !== laeuft) return; b.children[1].children[j].className = fest[j] > ab ? 'da' : 'leise'; } b.classList.remove('spielt'); b.children[2].textContent = fest.filter(f => f > ab).length;
      }); const p = neu('span', 'lg-schlaege'); p.append(...fest.map(() => neu('i'))); b.innerHTML = `<span>${svg(PFEIL.ton)}</span>`; b.firstChild.append(setze(U.platz, { n: platz })); b.append(p, neu('b')); zeile.append(b);
    });
    return e;
  }

  // ---------- Reiter und Wechsel ----------
  const reiter = $$('.lg-abende a'), abende = [];
  function reiterMalen() { reiter.forEach((a, i) => { a.setAttribute('aria-current', i === Z.a ? 'true' : 'false'); a.classList.toggle('hell', !!Z.s[i].l); a.classList.toggle('fertig', !!Z.s[i].g); const b = $('img', a), soll = `${BILD}a${i + 1}_${Z.s[i].l ? 'licht' : 'dunkel'}_700.webp`; if (b.getAttribute('src') !== soll) b.src = soll; const k = $('small', a); k.dataset.s = k.dataset.s || k.textContent; k.textContent = Z.s[i].g ? (Z.s[i].g === 2 ? U.gezeigt : U.geloest) : k.dataset.s; }); }
  function wechsle(i) { Z.a = i; $$('.lg-abend').forEach((e, j) => { e.hidden = j !== i; }); abende[i] = abende[i] || Abend(i); abende[i].groesse(); reiterMalen(); merke(); }
  const ausAdresse = () => { const m = /^#abend-([1-6])$/.exec(location.hash); if (m) { wechsle(m[1] - 1); return true; } };
  an(window, 'beforeprint', () => abende[Z.a].papier()); an(window, 'afterprint', () => abende[Z.a].groesse());
  an(window, 'hashchange', () => { if (ausAdresse()) hin($('#abend-' + (Z.a + 1))); });
  reiter.forEach((a, i) => an(a, 'click', e => { if (location.hash === '#abend-' + (i + 1)) { e.preventDefault(); wechsle(i); hin($('#abend-' + (i + 1))); } }));

  // ---------- Finale: der Kreis der Hände ----------
  const finale = $('#finale'), RING = ['V', 'J', 'P', 'M', 'R', 'W'], NEBEN = D.r.map(r => r.loesung.map(x => x.find(d => D.wer[d]))), wer = k => D.wer[k][1];
  function maleFinale() {
    const n = Z.s.filter(x => x.g).length; $$('.lg-zu li', finale).forEach((li, i) => li.classList.toggle('an', !!Z.s[i].g)); const s = $('.lg-stand', finale); if (s) s.textContent = n ? setze(F.bilanz, { n, a: Z.s.filter(x => x.g === 1).length, b: Z.s.filter(x => x.g === 2).length }) : setze(F.stand, { n });
    if (n === 6 && !finale.classList.contains('offen')) baueFinale();
  }
  function baueFinale() {
    finale.classList.add('offen'); const kopf = neu('div', 'lg-fk'), ring = neu('div', 'lg-ring'), reden = neu('ul', 'lg-reden'), meld = neu('p', 'lg-fmeld'), rest = neu('div', 'lg-frest'); meld.setAttribute('role', 'status');
    const bilanz = neu('p', 'lg-stand'); bilanz.setAttribute('role', 'status'); kopf.append(neu('h2', '', F.h), bilanz, ...F.p.map(x => neu('p', '', x))); finale.replaceChildren(kopf, ring, reden, meld, rest); maleFinale();
    const haende = {}; let erste = null; ring.setAttribute('role', 'group'); ring.setAttribute('aria-label', F.auf);
    RING.forEach((k, p) => {
      const w = p * Math.PI / 3, sitz = neu('div', 'lg-sitz'); sitz.style.cssText = `--x:${(50 + 42.5 * Math.sin(w)).toFixed(2)}%;--y:${(50 - 42.5 * Math.cos(w)).toFixed(2)}%`; sitz.append(foto('wer_' + k, '', 360, 450), neu('b', '', D.wer[k][0])); ring.append(sitz);
      [['l', 1], ['r', -1]].forEach(([s, v]) => {   // die linke Hand liegt im Uhrzeigersinn, zum linken Nachbarn hin
        const h = w + v * Math.PI / 6 * .62, b = knopf('lg-hand ' + k + s, null, () => greife(k + s)); b.style.cssText = `--x:${(50 + 27 * Math.sin(h)).toFixed(2)}%;--y:${(50 - 27 * Math.cos(h)).toFixed(2)}%;--w:${(h * 180 / Math.PI + v * 90).toFixed(1)}deg`;
        b.append(foto('hand_' + k + s, '', 220, 220)); b.setAttribute('aria-label', `${gross(wer(k))}, ${setze(F.hand, { s: F[s] })}: ${F.haende[k]}`); haende[k + s] = b; ring.append(b);
      });
    });
    RING.slice(1).forEach(k => { const li = neu('li'), d = neu('div'); li.append(foto('wer_' + k, '', 360, 450), d); d.append(neu('h3', '', gross(wer(k)))); ['l', 'r'].forEach((s, j) => { const p = neu('p'); p.append(neu('small', '', F[s]), neu('span', '', F.sagt[k][j])); d.append(p); }); reden.append(li); });
    const sage = (t, k = '') => { meld.className = 'lg-fmeld ' + k; meld.textContent = t; };
    function greife(h) {
      if (Z.fin) return; const b = haende[h];
      if (erste === h) { b.classList.remove('an'); erste = null; return sage(F.tipp); } if (!erste) { erste = h; b.classList.add('an'); return sage(F.n_eine); }
      const a = erste; erste = null; haende[a].classList.remove('an'); const [x, y] = [a, h].sort(), pa = RING.indexOf(a[0]), pb = RING.indexOf(h[0]);
      if (x === 'Jr' && y === 'Wl') { Z.fin = 1; merke(); zaehl('Finale Hände gefunden'); return schritt1(); }
      if (a[0] === h[0]) return sage(F.n_selbst, 'nein'); if (a[0] === 'V' || h[0] === 'V') return sage(F.n_vesper, 'nein');
      const nachbar = (a[1] === 'l' && (pa + 1) % 6 === pb && h[1] === 'r') || (h[1] === 'l' && (pb + 1) % 6 === pa && a[1] === 'r'); sage(nachbar ? F.n_paar : F.n_weit, 'nein');
    }
    const teil = (k, ...x) => { const e = neu('div', k); e.append(...x); rest.append(e); return e; };
    async function schritt1(still) {
      ring.classList.add('gefunden'); Object.values(haende).forEach(b => { b.disabled = true; }); sage(F.ja, 'ja'); if (!still) await warte(1700);
      const platte = neu('div', 'lg-platte'), b = foto('platte_1000', F.alt_platte, 1000, 1000), text = neu('div', 'lg-ptext'); platte.append(b); text.append(neu('p', '', F.echt)); if (!still) { finale.classList.add('blitz'); blitzton(); setTimeout(() => finale.classList.remove('blitz'), 1500); } teil('lg-teil', platte, text); frage2(still); if (!still) hin(platte, 'center');
    }
    function frage2(still) {
      const tische = neu('ol', 'lg-tische'), wahl = neu('div', 'lg-wahl lg-koepfe'), antwort = neu('p', 'lg-antwort'); antwort.setAttribute('role', 'status');
      NEBEN.forEach((g, i) => { const li = neu('li'), t = neu('div'); ['V', ...g].forEach((k, p) => { const w = p * 2 * Math.PI / (g.length + 1), im = foto('wer_' + k, D.wer[k][0], 360, 450); im.style.cssText = `--x:${(50 + 37 * Math.sin(w)).toFixed(1)}%;--y:${(50 - 37 * Math.cos(w)).toFixed(1)}%`; t.append(im); }); li.append(t, neu('span', '', setze(U.abend, { n: i + 1 }))); tische.append(li); });
      const klar = st => { $$('button', wahl).forEach(b => { b.disabled = true; b.classList.toggle('ja', b.dataset.k === 'J'); }); wahl.classList.add('klar'); antwort.textContent = F.f2_ja; tische.classList.add('klar'); szene(st); };
      ['W', 'P', 'J', 'R', 'M'].forEach(k => { const b = knopf('', null, () => { if (k === 'J') { Z.fin = 2; merke(); zaehl('Finale Frage 2'); klar(); } else { b.disabled = true; b.classList.add('nein'); antwort.textContent = F.f2_n[k]; } }); b.dataset.k = k; b.append(foto('wer_' + k, '', 360, 450), neu('span', '', gross(wer(k)))); wahl.append(b); });
      teil('lg-teil2', neu('p', 'lg-f', F.f2), tische, wahl, antwort); if (Z.fin >= 2) klar(true);
    }
    function szene(still) {
      const t = neu('div', 'lg-stext'), wahl = neu('div', 'lg-wahl'); t.append(...F.szene.map(x => neu('p', '', x)), neu('p', 'lg-f', F.f3), wahl); const e = teil('lg-szene', foto('richter_1200', F.alt_richter, 1200, 670), t);
      F.w3.forEach(([x], j) => wahl.append(knopf('', x, () => { Z.fin = 3; Z.wahl = j; merke(); zaehl('Finale Bericht ' + (j + 1)); schluss(e, wahl); }))); if (Z.fin >= 3) schluss(e, wahl, true); else if (!still) warte(900).then(() => hin(e));
    }
    function schluss(e, wahl, still) {
      $$('button', wahl).forEach((b, j) => { b.disabled = true; b.classList.toggle('ja', j === Z.wahl); }); wahl.classList.add('klar'); $$('.lg-ende', finale).forEach(x => x.remove());
      const s = neu('div', 'lg-ende'), taten = neu('p', 'lg-weiter'), kopiert = neu('p', 'lg-kopiert'), q = neu('div'), fall = neu('a', 'btn big', D.btn); kopiert.setAttribute('role', 'status'); q.innerHTML = D.quellen; fall.href = D.los;
      const teile = knopf('btn big ghost', F.teilen, async () => { zaehl('weitergesagt'); const url = location.href.split('#')[0]; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ text: F.text, url }); else { await navigator.clipboard.writeText(`${F.text} ${url}`); kopiert.textContent = F.kopiert; } } catch (x) {} });
      taten.append(fall, teile, knopf('lg-nochmal', F.noch, () => { Z.fin = 2; Z.wahl = -1; merke(); s.remove(); wahl.classList.remove('klar'); $$('button', wahl).forEach(b => { b.disabled = false; b.classList.remove('ja'); }); hin(wahl, 'center'); }));
      s.append(neu('p', 'lg-aus', F.w3[Z.wahl][1]), neu('p', 'lg-aus', F.ende), neu('p', 'lg-preis', F.preis), q.firstChild, neu('p', 'lg-fall', F.fall), taten, kopiert); e.after(s); if (!still) hin(s, 'center');
    }
    sage(F.auf + ' ' + F.tipp); if (Z.fin >= 1) schritt1(true);
  }

  $$('a[download]').forEach(a => an(a, 'click', () => zaehl('PDF')));
  if (!ausAdresse()) wechsle(Z.a);
  else {   // Verweis auf einen Abend: sofort hin, und noch einmal, wenn die Schriften da sind und sich die Höhen darüber geändert haben
    const hoch = () => $('#abend-' + (Z.a + 1)).scrollIntoView({ behavior: 'instant' }); let y = null; setTimeout(() => { hoch(); y = scrollY; }, 60);
    document.fonts.ready.then(() => setTimeout(() => { if (y === null || Math.abs(scrollY - y) < 4) hoch(); }, 120));
  }
  maleFinale();
  window.TFLogik.test = { Z, abende };
})();
