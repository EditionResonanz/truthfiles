/* Truth Files · Ortskarte: ein gemaltes Stadtbild, auf dem jeder bekannte Ort ein Licht ist. Neue Spuren zünden neue Lichter an.
   Ein Modul für alle Fälle. Es kennt weder Spielstand noch Regeln: Der Fall sagt, welche Orte brennen und was man dort tun kann, und erfährt, was angetippt wurde.
     tfKarte.zeige(el, { titel, unter, bild:{quer:[src,b,h], hoch:[src,b,h], quer_licht, hoch_licht}, orte, wahl, rauch, t, tu })  → { waehle(id), wahl(), neu(orte), weg() }
     orte: { id, l:'Name', k:'kurzer Name', z:'Zeile', q:[x,y] Prozent im Querbild, h:[x,y] Prozent im Hochbild, r:Lichtkreis in Prozent der Breite, neu, leise,
             bild:'Vorschau', haupt:{id,l,klein}, zweit:{id,l}, leute:[{id,n,r,bild,marke,offen}], info:'kurze Notiz' oder ()=>'…' }
     neu(orte): derselbe Aufbau mit neuem Stand. Nur was sich geändert hat, wird neu gezeichnet, die gewählte Stelle bleibt offen.
       tu(art, id, ort): art = 'haupt' | 'zweit' | 'person' | 'wahl'
   Liegt das Spiel auf dem gemalten Schreibtisch (die Seite kennt dann --pap und --lieg), ist die Karte ein Blatt mit Papierrand, sonst ein Bild mit dunklem Rand. */
(() => {
const CSS = `
.ka{position:relative;width:100%;max-width:1160px;margin:0 auto;--ka-t:.9s;--ka-e:cubic-bezier(.3,.05,.15,1)}
.ka-b{position:relative;width:100%;height:var(--kh,520px);overflow:hidden;overflow:clip;border-radius:16px;background:#0b0d12;border:1px solid #57432f;box-shadow:0 18px 50px #0009;isolation:isolate}
.ka-w{position:absolute;left:0;top:0;transform-origin:0 0;transition:transform var(--ka-t) var(--ka-e);will-change:transform}
.ka-w img{position:absolute;inset:0;width:100%;height:100%;display:block;user-select:none;-webkit-user-drag:none;pointer-events:none}
.ka-l{transition:opacity 2.2s ease .5s}.ka-l.aus{opacity:0}
.ka-b:after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 80px 4px #05060aa6;border-radius:15px;z-index:3}
.ka-g{position:absolute;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(255,196,110,.62),rgba(255,170,80,.24) 42%,transparent);pointer-events:none;animation:kaF 4.6s ease-in-out infinite;opacity:.8}
.ka-s{position:absolute;inset:0;mix-blend-mode:screen;pointer-events:none}
.ka-g.leise{background:radial-gradient(closest-side,rgba(170,195,235,.40),rgba(140,170,220,.16) 45%,transparent)}
.ka-g.neu{animation:kaA 2.6s ease .4s both,kaF 4.6s ease-in-out 3s infinite}
@keyframes kaF{0%,100%{opacity:.78}22%{opacity:.90}37%{opacity:.70}58%{opacity:.94}76%{opacity:.76}}
@keyframes kaA{0%{opacity:0}35%{opacity:.35}42%{opacity:.08}60%{opacity:1}}
.ka-r{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:radial-gradient(closest-side,rgba(205,205,215,.32),transparent);animation:kaR 9s linear infinite;pointer-events:none;opacity:0}
@keyframes kaR{0%{transform:translate(0,0) scale(.35);opacity:0}14%{opacity:.75}100%{transform:translate(34px,-64px) scale(3.1);opacity:0}}
.ka-n{position:absolute;left:-20%;top:38%;width:140%;height:34%;pointer-events:none;background:radial-gradient(50% 50% at 30% 50%,rgba(150,165,190,.13),transparent),radial-gradient(40% 40% at 74% 46%,rgba(150,165,190,.11),transparent);animation:kaN 46s ease-in-out infinite alternate}
@keyframes kaN{to{transform:translateX(9%)}}
.ka-o{position:absolute;width:48px;height:48px;padding:0;border:0;background:none;color:#fff;font:inherit;cursor:pointer;transform:translate(-50%,-24px) scale(calc(1/var(--kz,1)));transform-origin:50% 24px;transition:transform var(--ka-t) var(--ka-e),opacity .35s;display:block;-webkit-tap-highlight-color:transparent;z-index:2}
.ka-o i{display:block;position:absolute;left:16px;top:16px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff3d6,#ffca6b 45%,#c9822a);box-shadow:0 0 0 3px #1a1109cc,0 0 16px 4px #ffb64f99}
.ka-o.leise i{background:radial-gradient(circle at 40% 35%,#f2f6ff,#b9c8e6 50%,#6f82a8);box-shadow:0 0 0 3px #0f1420cc,0 0 14px 3px #9db6e680}
.ka-o span{position:absolute;left:calc(24px + var(--sx,0px));top:calc(24px + var(--sy,25px));transform:translate(-50%,-50%);font:400 14px/1.15 "Special Elite",monospace;letter-spacing:.01em;padding:4px 8px 3px;border-radius:5px;background:#120b0edb;color:#f6ead6;white-space:nowrap;box-shadow:0 1px 0 #ffffff14 inset,0 3px 10px #000a}
.ka-o em{position:absolute;left:calc(50% + 7px);top:3px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e3392f;color:#fff;font:700 12px/20px Inter,sans-serif;text-align:center;box-shadow:0 2px 6px #0009}
.ka-o.neu i:after{content:"";position:absolute;inset:-7px;border-radius:50%;border:2px solid #ffd58a;animation:kaP 1.9s ease-out infinite}
@keyframes kaP{0%{transform:scale(.6);opacity:.95}100%{transform:scale(2.5);opacity:0}}
.ka-o:focus-visible{outline:none}.ka-o:focus-visible i{outline:3px solid #fff;outline-offset:4px}
@media(hover:hover){.ka-o:hover span{background:#e9b949;color:#1d130a}.ka-o:hover i{filter:brightness(1.2)}}
.ka.auf .ka-o:not(.an){opacity:.55}.ka.auf .ka-o:not(.an) span{opacity:0;pointer-events:none}.ka.auf .ka-o.an span{left:24px;top:49px}
.ka-o.an span{background:#e9b949;color:#1d130a}
.ka-t{position:absolute;left:16px;top:13px;z-index:4;pointer-events:none;text-shadow:0 2px 10px #000,0 0 3px #000;transition:opacity .4s}.ka-t b{display:block;font:600 24px/1.1 "Playfair Display",Georgia,serif;color:#f6ead6}.ka-t small{font:400 13px/1.3 "Special Elite",monospace;color:#d9c6a8}
.ka-h{margin:9px 0 0;color:var(--mute,#b5a3a9);font-size:14.5px;line-height:1.35;text-align:center;text-wrap:balance}
.ka-z{position:absolute;right:12px;top:12px;z-index:5;min-height:44px;padding:8px 16px;border:1px solid #ffffff2e;border-radius:22px;background:#120b0ee0;color:#f3ebe1;font:600 14.5px Inter,sans-serif;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .35s}
.ka.auf .ka-z{opacity:1;pointer-events:auto}
.ka-k{position:absolute;z-index:5;left:0;right:0;bottom:0;padding:14px 16px 16px;border-radius:16px 16px 0 0;background:linear-gradient(180deg,#2a1a22f7,#1b1016fa);border:solid #6b5138;border-width:1px 0 0;box-shadow:0 -10px 40px #000b;color:#f3ebe1;transform:translateY(calc(100% + 24px));opacity:0;visibility:hidden;transition:transform .55s var(--ka-e),opacity .3s,visibility 0s .55s;max-height:calc(100% - 76px);overflow:auto;overscroll-behavior:contain}
.ka.auf .ka-k{transform:none;opacity:1;visibility:visible;transition:transform .55s var(--ka-e) .12s,opacity .3s .12s}
.ka-kk{display:grid;grid-template-columns:minmax(0,1fr);gap:2px 14px;align-items:start}.ka-kk.mit{grid-template-columns:96px minmax(0,1fr)}
.ka-kk img{width:96px;height:72px;object-fit:cover;border-radius:8px;border:1px solid #0008;grid-row:1/3}
.ka-k h3{margin:0;font:600 23px/1.12 "Playfair Display",Georgia,serif;overflow-wrap:break-word}
.ka-k p{margin:4px 0 0;font-size:15.5px;line-height:1.42;color:#d9cbc4}
.ka-k .ka-i{margin-top:10px;padding-left:11px;border-left:3px solid #e9b949;color:#f0e4d4}
.ka-k .btn{margin-top:13px;min-height:54px;padding:8px 14px;flex-direction:column;gap:1px;line-height:1.2}.ka-k .btn small{font:500 13px Inter,sans-serif;opacity:.78}
.ka-k .tlink{display:block;margin:4px auto -8px}
.ka-p{display:grid;grid-template-columns:repeat(auto-fit,minmax(142px,1fr));gap:8px;margin-top:12px}
.ka-p button{position:relative;display:grid;grid-template-columns:52px minmax(0,1fr);gap:10px;align-items:center;min-height:62px;padding:5px 9px 5px 5px;border:1px solid #57432f;border-radius:11px;background:#120b0ea6;color:#f3ebe1;text-align:left;font:inherit;cursor:pointer}
.ka-p img{width:52px;height:52px;object-fit:cover;object-position:50% 16%;border-radius:8px}.ka-p b{display:block;font:600 15.5px/1.15 "Playfair Display",Georgia,serif;overflow-wrap:break-word}.ka-p small{display:block;margin-top:3px;font-size:13px;line-height:1.2;color:#cdb9b1}.ka-p small.off{color:#f0c465}
@media(hover:hover){.ka-p button:hover{border-color:#e9b949;background:#2c1b18}}
.ka-p button:focus-visible,.ka-z:focus-visible{outline:3px solid #e9b949;outline-offset:2px}
.ka.breit .ka-k{border:1px solid #6b5138;border-radius:14px;left:auto;right:18px;top:68px;bottom:auto;width:min(384px,40%);padding:18px;max-height:calc(100% - 86px);transform:translateX(calc(100% + 40px))}.ka.breit.links .ka-k{right:auto;left:18px;transform:translateX(calc(-100% - 40px))}.ka.breit.auf .ka-k{transform:none}
.ka.breit .ka-kk.mit{grid-template-columns:minmax(0,1fr)}.ka.breit .ka-kk img{width:100%;height:clamp(104px,calc(var(--kh)*.24),190px);grid-row:auto;margin-bottom:10px}.ka.breit.auf .ka-t{opacity:0}
.ka.tafel .ka-t{left:52%;top:15px;transform:translateX(-50%);text-align:center;white-space:nowrap}.ka.tafel .ka-t b{font-size:28px}.ka.breit .ka-t{left:45.5%;top:16px;transform:translateX(-50%);text-align:center;white-space:nowrap}.ka.breit .ka-t b{font-size:32px}.ka.breit .ka-t small{font-size:15px}.ka.breit .ka-o span{font-size:15.5px;padding:5px 10px 4px}.ka.breit .ka-p{grid-template-columns:minmax(0,1fr)}.ka.breit .ka-z{right:18px;top:16px}.ka.breit .ka-k h3{font-size:26px}
.ka.tisch{padding:11px 11px 12px;border-radius:2px;background:var(--pap);box-shadow:var(--lieg)}.ka.tisch .ka-b{border-radius:1px;border:1px solid #3a2a1bcc;box-shadow:0 0 0 3px #e8dbbe,0 0 0 4px #3a2a1b8c}.ka.tisch .ka-b:after{border-radius:0}.ka.tisch .ka-h{margin:11px 6px 0;color:#4f3b28;font-family:"Special Elite",monospace;font-size:14px}.ka.tisch:before,.ka.tisch:after{content:"";position:absolute;z-index:6;top:-7px;width:17px;height:17px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff2c4,#e2b04a 34%,#8f6118 72%,#5a3a0c);box-shadow:0 3px 4px #000a,0 7px 9px -1px #0006;pointer-events:none}.ka.tisch:before{left:50%;margin-left:-8px}.ka.tisch:after{display:none}
html.big .ka-k p,html.big .ka-h{font-size:17.5px}html.big .ka-o span{font-size:15.5px}html.big .ka-p b{font-size:17px}html.big .ka-p small,html.big .ka-k .btn small{font-size:14.5px}
@media(prefers-reduced-motion:reduce){.ka{--ka-t:.01s}.ka-g,.ka-r,.ka-n,.ka-o.neu i:after{animation:none}.ka-r{display:none}.ka-l,.ka-k,.ka.auf .ka-k{transition:none}}
`;
let css = false; const klemm = (v, a, b) => Math.min(b, Math.max(a, v));
const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x !== undefined) e.textContent = x; return e; };
function zeige(ziel, o) {
  if (!css) { css = true; const s = el('style'); s.id = 'kaCSS'; s.textContent = CSS; document.head.append(s); }
  if (ziel._ka) ziel._ka.weg();
  const t = { ganz: 'Ganze Karte', hinweis: '', neu: 'Neu', ...o.t }, aus = new AbortController(), W = el('div', 'ka' + (getComputedStyle(document.body).getPropertyValue('--pap').trim() ? ' tisch' : '')), B = el('div', 'ka-b'), w = el('div', 'ka-w'), K = el('div', 'ka-k'), knopf = {};
  let hochkant = null, schmal = false, wahl = null, zoom = 1, leiste = 0;
  const titel = el('div', 'ka-t'); titel.append(el('b', '', o.titel), el('small', '', o.unter || '')); const hin = el('p', 'ka-h', t.hinweis); if (!t.hinweis) hin.hidden = true;
  const zu = el('button', 'ka-z', t.ganz); zu.type = 'button'; zu.onclick = () => { waehle(null); };
  K.setAttribute('role', 'region'); B.append(w, titel, zu, K); W.append(B, hin); ziel.append(W);
  /* Bild für die passende Fassung (quer oder hoch), darüber Lichtbild, Nebel, Rauch, Lichter und Knöpfe */
  const hell = el('div'), schein = el('div', 'ka-s'), knoepfe = el('div'), stand = () => JSON.stringify(o.orte.map((p) => [p.id, !!p.neu, !!p.leise, p.marke, p.l]));
  const ort = (p) => p[hochkant ? 'h' : 'q']; let gemalt = '';
  function male() {
    const b = o.bild[hochkant ? 'hoch' : 'quer'], g = el('img'); g.src = b[0]; g.alt = ''; g.decoding = 'async'; w.replaceChildren(g, hell, el('div', 'ka-n'));
    for (const r of o.rauch || []) { const p = ort(r); if (!p) continue; for (let i = 0; i < 3; i++) { const e = el('i', 'ka-r'); e.style.cssText = `left:${p[0]}%;top:${p[1]}%;animation-delay:${(-i * 3 - p[0] % 3).toFixed(1)}s`; w.append(e); } }
    w.append(schein, knoepfe); punkte();
  }
  function punkte() {
    const b = o.bild[hochkant ? 'hoch' : 'quer'], f = hochkant ? 1.7 : 1, licht = o.bild[hochkant ? 'hoch_licht' : 'quer_licht'], ov = b[1] / b[2]; gemalt = stand(); hell.replaceChildren(); schein.replaceChildren(); knoepfe.replaceChildren(); for (const k in knopf) delete knopf[k];
    if (licht) for (const neu of [false, true]) { const L = o.orte.filter((p) => !!p.neu === neu && !p.leise); if (!L.length) continue; const m = L.map((p) => { const [x, y] = ort(p), r = (p.r || 8) * f; return `radial-gradient(ellipse ${r}% ${r * ov}% at ${x}% ${y}%,#000 52%,transparent 100%)`; }).join(','), l = el('img', 'ka-l' + (neu ? ' aus' : '')); l.src = licht; l.alt = ''; l.style.webkitMaskImage = l.style.maskImage = m; hell.append(l); if (neu) { const an = () => requestAnimationFrame(() => requestAnimationFrame(() => l.classList.remove('aus'))); if (l.complete) an(); else l.onload = an; } }
    o.orte.forEach((p, i) => {
      const [x, y] = ort(p), g = el('i', 'ka-g' + (p.leise ? ' leise' : '') + (p.neu ? ' neu' : '')), r = (p.r || 8) * f * (licht ? 1.5 : 2.1); g.style.cssText = `left:${x}%;top:${y}%;width:${r}%;aspect-ratio:1;animation-delay:${p.neu ? '' : `${(-i * 1.37).toFixed(2)}s`}`; schein.append(g);
    });
    o.orte.forEach((p) => {
      const [x, y] = ort(p), k = el('button', 'ka-o' + (p.neu ? ' neu' : '') + (p.leise ? ' leise' : '')); k.type = 'button'; k.dataset.ort = p.id; k.style.left = x + '%'; k.style.top = y + '%'; k.append(el('i'), el('span', '', (hochkant || schmal) && p.k || p.l)); if (p.marke) k.append(el('em', '', p.marke));
      k.setAttribute('aria-label', p.l + (p.neu ? ', ' + t.neu : '') + (p.lab ? ', ' + p.lab : '')); k.onclick = (e) => { e.stopPropagation(); if (wahl === p.id) return waehle(null); k.classList.remove('neu'); o.tu && o.tu('wahl', p.id, p.id); waehle(p.id); }; knoepfe.append(k); knopf[p.id] = k;
    });
    if (wahl && knopf[wahl]) knopf[wahl].classList.add('an'); schilder();
  }
  /* Karte füllt die Bühne, der gewählte Ort rückt neben das Blatt */
  function lage(sofort) {
    const bw = B.clientWidth, bh = B.clientHeight, b = o.bild[hochkant ? 'hoch' : 'quer'], ov = b[1] / b[2], ww = Math.max(bw, bh * ov), wh = ww / ov; w.style.width = ww + 'px'; w.style.height = wh + 'px';
    const p = wahl && o.orte.find((x) => x.id === wahl); let x = (bw - ww) / 2, y = (bh - wh) * .8; zoom = 1;   // wird es eng, fällt eher Himmel weg als Vordergrund
    if (p) { const [px, py] = p[hochkant ? 'h' : 'q']; zoom = p.zoom || (hochkant ? 1.7 : 1.75); const breit = W.classList.contains('breit'), kb = breit ? K.offsetWidth + 18 : 0, kh = breit ? 0 : K.offsetHeight, links = W.classList.contains('links'), mx = links ? kb + (bw - kb) / 2 : (bw - kb) / 2, my = breit ? bh * .52 : Math.max(92, (bh - kh) * .5); x = klemm(mx - px / 100 * ww * zoom, bw - ww * zoom, 0); y = klemm(my - py / 100 * wh * zoom, bh - Math.max(0, kh - 18) - wh * zoom, 0); }
    if (sofort) { w.style.transition = 'none'; } w.style.setProperty('--kz', zoom); w.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${zoom})`; if (sofort) { void w.offsetWidth; w.style.transition = ''; }
  }
  /* Schilder: jedes sucht sich unter, über oder neben seinem Licht den Platz, an dem es nichts verdeckt und nicht über den Rand ragt */
  function schilder() {
    const bw = B.clientWidth, bh = B.clientHeight, b = o.bild[hochkant ? 'hoch' : 'quer'], ov = b[1] / b[2], ww = Math.max(bw, bh * ov), wh = ww / ov, x0 = (bw - ww) / 2, y0 = (bh - wh) * .8, R = [], rand = 5; if (!bw) return;
    const kopf = titel.getBoundingClientRect(), bb = B.getBoundingClientRect(), T = [kopf.left - bb.left - 2, kopf.top - bb.top, kopf.right - bb.left + 2, kopf.bottom - bb.top], flaeche = (a, c) => Math.max(0, Math.min(a[2], c[2]) - Math.max(a[0], c[0])) * Math.max(0, Math.min(a[3], c[3]) - Math.max(a[1], c[1]));
    for (const p of o.orte) { const k = knopf[p.id], s = k && k.querySelector('span'); if (!s) continue; const [px, py] = ort(p); R.push({ k, x: x0 + px / 100 * ww, y: y0 + py / 100 * wh, w: s.offsetWidth, h: s.offsetHeight, i: 0 }); }
    for (const r of R) { const w = r.w / 2, h = r.h / 2, mitte = klemm(r.x, rand + w, bw - rand - w); r.l = [[mitte, r.y + 14 + h, 0], [mitte, r.y - 15 - h, 14], [r.x + 15 + w, r.y, 26], [r.x - 15 - w, r.y, 26], [klemm(r.x + w * .7, rand + w, bw - rand - w), r.y + 14 + h, 9], [klemm(r.x - w * .7, rand + w, bw - rand - w), r.y + 14 + h, 9], [klemm(r.x + w * .7, rand + w, bw - rand - w), r.y - 15 - h, 20], [klemm(r.x - w * .7, rand + w, bw - rand - w), r.y - 15 - h, 20], [mitte, r.y + 22 + h, 12], [klemm(r.x + w * .95, rand + w, bw - rand - w), r.y + 13 + h, 16], [klemm(r.x - w * .95, rand + w, bw - rand - w), r.y + 13 + h, 16], [klemm(r.x + w * .95, rand + w, bw - rand - w), r.y - 14 - h, 26], [klemm(r.x - w * .95, rand + w, bw - rand - w), r.y - 14 - h, 26]].map(([x, y, g]) => ({ x, y, g, r: [x - w - 2, y - h - 1, x + w + 2, y + h + 1] })); }
    const kosten = (r, c) => { let z = c.g + Math.max(0, rand - 3 - c.r[0], c.r[2] - bw + rand - 3) * 60 + Math.max(0, c.r[3] - bh + 4) * 40 + flaeche(c.r, T) * .6; for (const q of R) if (q !== r) z += flaeche(c.r, q.l[q.i].r) * 1.2 + flaeche(c.r, [q.x - 10, q.y - 10, q.x + 10, q.y + 10]) * 3; return z; };
    const ruhe = (fest) => { for (let n = 0; n < 6; n++) { let neu = false; for (const r of R) { if (r === fest) continue; let b = r.i, m = kosten(r, r.l[b]); r.l.forEach((c, i) => { const z = kosten(r, c); if (z < m - .01) { m = z; b = i; } }); if (b !== r.i) { r.i = b; neu = true; } } if (!neu) break; } }, summe = () => R.reduce((z, r) => z + kosten(r, r.l[r.i]), 0);
    ruhe();
    /* Klemmt noch eines: jeden seiner Plätze festhalten, die Nachbarn neu ordnen lassen, das beste Bild behalten */
    for (const r of R) { if (kosten(r, r.l[r.i]) < 40) continue; const alt = R.map((q) => q.i); let best = summe(), plan = alt; r.l.forEach((c, i) => { R.forEach((q, j) => { q.i = alt[j]; }); r.i = i; ruhe(r); const z = summe(); if (z < best - .01) { best = z; plan = R.map((q) => q.i); } }); R.forEach((q, j) => { q.i = plan[j]; }); }
    for (const r of R) { const c = r.l[r.i]; r.k.style.setProperty('--sx', (c.x - r.x).toFixed(1) + 'px'); r.k.style.setProperty('--sy', (c.y - r.y).toFixed(1) + 'px'); }
  }
  function blatt(p) {
    K.replaceChildren(); K.scrollTop = 0; K.setAttribute('aria-label', p.l); const k = el('div', 'ka-kk' + (p.bild ? ' mit' : '')); if (p.bild) { const i = el('img'); i.src = p.bild; i.alt = ''; if (p.pos) i.style.objectPosition = p.pos; k.append(i); }
    const h = el('div'); h.append(el('h3', '', p.l)); if (p.z) h.append(el('p', '', p.z)); k.append(h); K.append(k); const info = typeof p.info === 'function' ? p.info() : p.info; if (info) K.append(el('p', 'ka-i', info));
    if (p.haupt) { const b = el('button', 'btn gold', p.haupt.l); b.type = 'button'; b.dataset.tu = p.haupt.id; if (p.haupt.klein) b.append(el('small', '', p.haupt.klein)); b.onclick = () => o.tu('haupt', p.haupt.id, p.id); K.append(b); }
    if (p.leute && p.leute.length) { const L = el('div', 'ka-p'); for (const m of p.leute) { const b = el('button'); b.type = 'button'; b.dataset.tu = m.id; const i = el('img'); i.src = m.bild; i.alt = ''; i.loading = 'lazy'; const s = el('span'); s.append(el('b', '', m.n), el('small', m.offen ? 'off' : '', m.marke || m.r)); b.append(i, s); b.onclick = () => o.tu('person', m.id, p.id); L.append(b); } K.append(L); }
    if (p.zweit) { const b = el('button', 'tlink', p.zweit.l); b.type = 'button'; b.dataset.tu = p.zweit.id; b.onclick = () => o.tu('zweit', p.zweit.id, p.id); K.append(b); }
  }
  function waehle(id, sofort) {
    const p = id && o.orte.find((x) => x.id === id); if (wahl && knopf[wahl]) knopf[wahl].classList.remove('an'); wahl = p ? id : null;
    if (p) { blatt(p); knopf[id].classList.add('an'); W.classList.toggle('links', (p[hochkant ? 'h' : 'q'][0]) > 55); } W.classList.toggle('auf', !!p); if (sofort) { K.style.transition = 'none'; lage(true); void K.offsetWidth; K.style.transition = ''; } else lage();
    if (!p && !sofort) zu.blur();
    /* Kleines Handy quer: das Kärtchen ganz ins Bild rücken */
    if (p && !sofort) setTimeout(() => { if (wahl !== id) return; const r = K.getBoundingClientRect(), b = K.querySelector('.btn') || K, u = Math.min(r.bottom, b.getBoundingClientRect().bottom + 12) - window.innerHeight + 6; if (u > 0) window.scrollBy({ top: Math.min(u, Math.max(0, r.top - 8)), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }, 460);
  }
  /* Schmale Spalte: immer das hohe Gemälde. Am quer gehaltenen Handy in voller Höhe (die Seite rollt), sonst fehlten links und rechts Orte */
  /* Niedriges Fenster am Rechner: Die Karte wird schmaler statt oben beschnitten, sonst fehlt das Haus des Bürgermeisters */
  function mass() {
    const b = ziel.clientWidth || W.clientWidth; if (!b) return; const vh = window.innerHeight, q = b < 640 || (b < 1000 && vh > b * 1.2), flach = vh <= b * 1.05, breit = b >= 720 && !q; const r = W.getBoundingClientRect().top + window.scrollY, oben = klemm(r, 0, vh * .45);
    leiste = q ? (flach ? b * 4 / 3 : klemm(Math.min(b * 4 / 3, vh - oben - 62), 420, b < 640 ? 760 : 1100)) : breit ? klemm(Math.min(b, 1160) * 9 / 16, 380, Math.max(430, vh - oben - 62)) : klemm(b * 9 / 16, 330, vh - 90);
    B.style.setProperty('--kh', Math.round(leiste) + 'px'); W.style.maxWidth = breit ? Math.min(1160, Math.round(leiste * 2.14) + 22) + 'px' : ''; W.classList.toggle('breit', breit); W.classList.toggle('tafel', q && b >= 640); if (hochkant !== q || schmal !== b < 640) { hochkant = q; schmal = b < 640; male(); if (wahl) W.classList.toggle('links', (o.orte.find((x) => x.id === wahl)[q ? 'h' : 'q'][0]) > 55); } lage(true); schilder();
  }
  B.addEventListener('click', (e) => { if (wahl && !K.contains(e.target) && !e.target.closest('.ka-o,.ka-z')) waehle(null); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && wahl && W.offsetParent && W.contains(document.activeElement)) { const k = knopf[wahl]; waehle(null); k && k.focus(); } }, { signal: aus.signal });
  B.addEventListener('scroll', () => { B.scrollLeft = B.scrollTop = 0; });   // ältere Browser: ein angesprungenes Licht darf den Rahmen nicht verschieben
  const ro = new ResizeObserver(() => mass()); ro.observe(ziel); addEventListener('resize', mass, { signal: aus.signal });
  mass(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => W.isConnected && schilder()); if (o.wahl) waehle(o.wahl, true);
  function neu(orte) { o.orte = orte; if (stand() !== gemalt) punkte(); const p = wahl && orte.find((x) => x.id === wahl); if (p) { const y = K.scrollTop; blatt(p); K.scrollTop = y; lage(true); } else if (wahl) waehle(null); }
  const h = { waehle, neu, wahl: () => wahl, el: W, weg() { aus.abort(); ro.disconnect(); W.remove(); if (ziel._ka === h) ziel._ka = null; } }; ziel._ka = h; return h;
}
window.tfKarte = { zeige };
})();
