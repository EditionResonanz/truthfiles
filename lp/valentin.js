/* Valentinstag: eine Vorladung schreiben und verschicken. Alles entsteht auf dem Gerät. Im Link stehen die Angaben hinter dem #, das kein Browser an den Server schickt; beim Öffnen verschwindet es sofort aus der Adresszeile. */
(() => {
'use strict';
const A = document.querySelector('.vorl'); if (!A) return;
const D = JSON.parse(document.getElementById('valentin-daten').textContent), l = document.documentElement.lang;
const q = s => A.querySelector(s), F = q('form'), C = q('canvas'), x = C.getContext('2d'), meld = q('.vmeld'), B = 1080, H = 1500;
const zaehl = a => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Vorladung', a, l]); } catch (e) {} };
const zwei = n => String(n).padStart(2, '0'), kurz = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const bild = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const TYPE = '"Special Elite","Courier New",monospace', SERIF = '"Playfair Display",Georgia,serif', TINTE = '#1f2c4d', BRAUN = '#3a2a1c', ROT = '#97201d';

/* ---------- Angaben ---------- */
const heute = new Date(); let jahr = heute.getFullYear(); if (heute > new Date(jahr, 1, 14, 23, 59)) jahr++;
F.tag.min = `${heute.getFullYear()}-${zwei(heute.getMonth() + 1)}-${zwei(heute.getDate())}`; if (!F.tag.value) F.tag.value = `${jahr}-02-14`;
const lies = () => ({a: kurz(F.an.value, 30), v: kurz(F.von.value, 30), d: F.tag.value, z: F.zeit.value, o: kurz(F.ort.value, 46), g: F.grund.value === 'x' ? kurz(F.eigen.value, 90) : +F.grund.value, f: +F.querySelector('[name=fall]:checked').value});
const gut = v => ({a: kurz(v.a, 30), v: kurz(v.v, 30), d: /^\d{4}-\d\d-\d\d$/.test(v.d) ? v.d : `${jahr}-02-14`, z: /^\d\d:\d\d$/.test(v.z) ? v.z : '19:30', o: kurz(v.o, 46), g: Number.isInteger(v.g) && v.g >= 0 && v.g < 5 ? v.g : kurz(v.g, 90) || 0, f: [1, 2, 3, 4].includes(v.f) ? v.f : 1});
const pack = v => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const auspack = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const ort = s => (navigator.language || '').toLowerCase().startsWith(s) ? navigator.language : s;
const wann = (v, s) => {
  const [j, m, t] = v.d.split('-').map(Number), [h, min] = v.z.split(':').map(Number), d = new Date(j, m - 1, t, h, min), o = ort(s);
  let uhr = new Intl.DateTimeFormat(o, {hour: 'numeric', minute: '2-digit'}).format(d), tag = new Intl.DateTimeFormat(o, {weekday: 'long', day: 'numeric', month: 'long'}).format(d);
  if (s === 'de') uhr += ' Uhr';
  if (s === 'fr' && /^\d\d:\d\d$/.test(uhr)) uhr = uhr.replace(/^0/, '').replace(':', ' h ').replace(/ h 00$/, ' h');
  if (s === 'es') tag = tag.replace(',', '');
  const fest = a => a.replace(/ /g, '\u00a0');   // Datum und Uhrzeit nie über zwei Zeilen trennen
  return {tag: tag.replace(/(\d\S*) (\S+)$/, '$1\u00a0$2'), zeit: fest(uhr), t: zwei(t), m: zwei(m)};
};
const teile = (v, s) => {
  const T = D.l[s], w = wann(v, s), setz = a => a.replace('{tag}', w.tag).replace('{zeit}', w.zeit).replace('{t}', w.t).replace('{m}', w.m).replace(/\.\.$/, '.');
  return {T, az: setz(T.az), wann: setz(T.wann), grund: typeof v.g === 'number' ? T.gruende[v.g] : v.g, ort: v.o || T.ort_p, fall: T.faelle[v.f - 1]};
};

/* ---------- Das Schriftstück ---------- */
let papier, siegel;
const zeilen = (text, breite) => { const z = []; let r = ''; for (const w of text.split(' ')) { const n = r ? r + ' ' + w : w; if (r && x.measureText(n).width > breite) { z.push(r); r = w; } else r = n; } z.push(r); return z; };
const satz = (text, stil, gr, fam, farbe, px, y, breite, max = 1, mitte = false) => {   // verkleinert, bis der Text in max Zeilen passt; gibt die Höhe der letzten Zeile zurück
  let z; do { x.font = `${stil} ${gr}px ${fam}`; z = zeilen(text, breite); gr -= 2; } while (gr > 20 && (z.length > max || z.some(r => x.measureText(r).width > breite)));
  gr += 2; if (z.length > 1) for (let b = breite, n; b > 200 && (n = zeilen(text, b -= 16)).length === z.length && !n.some(r => x.measureText(r).width > b); ) z = n;   // Zeilen ausgleichen
  x.fillStyle = farbe; x.textAlign = mitte ? 'center' : 'left'; z.forEach((r, i) => x.fillText(r, px, y + i * gr * 1.24)); return y + (z.length - 1) * gr * 1.24;
};
const strich = (x1, y, x2, dick = 1.6) => { x.strokeStyle = 'rgba(84,56,30,.6)'; x.lineWidth = dick; x.beginPath(); x.moveTo(x1, y); x.lineTo(x2, y); x.stroke(); };
const male = (v, s) => {
  const {T, az, wann: w, grund, ort: o, fall} = teile(v, s), L = 130, R = B - 130, W = R - L;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.textBaseline = 'alphabetic';
  x.fillStyle = '#eadfc9'; x.fillRect(0, 0, B, H);
  if (papier) { const f = Math.max(B / papier.width, H / papier.height); x.drawImage(papier, (B - papier.width * f) / 2, (H - papier.height * f) / 2, papier.width * f, papier.height * f); }
  const g = x.createRadialGradient(B / 2, H * .45, H * .3, B / 2, H / 2, H * .78); g.addColorStop(0, 'rgba(120,80,40,0)'); g.addColorStop(1, 'rgba(96,58,24,.34)'); x.fillStyle = g; x.fillRect(0, 0, B, H);
  x.strokeStyle = 'rgba(84,56,30,.7)'; x.lineWidth = 6; x.strokeRect(56, 56, B - 112, H - 112); x.lineWidth = 1.6; x.strokeRect(72, 72, B - 144, H - 144);
  satz('TRUTH FILES', '400', 34, TYPE, ROT, B / 2, 146, W, 1, true); satz(T.sub, '400', 28, TYPE, '#6b4a2b', B / 2, 188, W, 1, true);
  satz(T.titel, '900', 124, SERIF, '#1a120c', B / 2, 322, W, 1, true); strich(L, 362, R, 4); strich(L, 371, R);
  x.font = `400 28px ${TYPE}`; x.fillStyle = ROT; x.textAlign = 'right'; x.fillText(az, R, 418);
  const feld = (name, wert, y, max = 1, gr = 50) => { x.font = `400 30px ${TYPE}`; const b = Math.max(150, x.measureText(name).width + 26); x.fillStyle = BRAUN; x.textAlign = 'left'; x.fillText(name, L, y); const e = satz(wert, 'italic 400', gr, SERIF, TINTE, L + b, y, W - b, max); strich(L + b - 8, e + 16, R); return e; };
  let y = feld(T.an, v.a || T.an_p, 492, 1, 64);
  satz(T.last, '400', 32, TYPE, BRAUN, L, y + 92, W); y = satz(grund, 'italic 400', 62, SERIF, TINTE, L, y + 164, W, 2);
  y = satz(w, '400', 35, TYPE, '#1a120c', L, y + 92, W);
  y = feld(T.ort, o, y + 82, 1, 46); y = feld(T.fall, fall, y + 82, 2, 44);
  satz(T.satz, '400', 29, TYPE, BRAUN, L, y + 78, W, 3);
  /* Unterschrift, Siegel, Stempel */
  strich(R - 420, 1352, R); x.font = `400 26px ${TYPE}`; x.fillStyle = '#6b4a2b'; x.textAlign = 'right'; x.fillText(T.gez, R, 1390);
  x.save(); x.translate(R - 210, 1332); x.rotate(-.035); satz(v.v || T.von_p, 'italic 400', 74, SERIF, TINTE, 0, 0, 410, 1, true); x.restore();
  if (siegel) { x.save(); x.shadowColor = 'rgba(50,20,8,.45)'; x.shadowBlur = 20; x.shadowOffsetY = 10; x.translate(L + 98, 1318); x.rotate(-.16); x.drawImage(siegel, -112, -112, 224, 224); x.restore(); }
  x.save(); x.translate(R - 132, 559); x.rotate(-.1); x.globalAlpha = .66; x.globalCompositeOperation = 'multiply'; x.font = `400 27px ${TYPE}`; const st = zeilen(T.stempel.toUpperCase(), 215), sb = Math.max(...st.map(r => x.measureText(r).width)) + 36, sh = st.length * 32 + 24;
  x.strokeStyle = ROT; x.lineWidth = 4; x.strokeRect(-sb / 2, -sh / 2, sb, sh); x.lineWidth = 1.4; x.strokeRect(-sb / 2 + 6, -sh / 2 + 6, sb - 12, sh - 12); x.fillStyle = ROT; x.textAlign = 'center'; st.forEach((r, i) => x.fillText(r, 0, -sh / 2 + 38 + i * 32)); x.restore();
  C.setAttribute('aria-label', `${T.titel}. ${T.an} ${v.a || T.an_p}. ${T.last} ${grund}. ${w} ${T.ort}: ${o}. ${T.fall}: ${fall}. ${T.satz} ${T.gez}: ${v.v || T.von_p}.`);
};

/* ---------- Schreiben ---------- */
let v = null, da = false;
const sprache = () => da ? l : F.sprache.value;
const zeig = () => {
  v = da || gut(lies()); male(v, sprache());
};
const brief = () => { const t = D.l[sprache()].nachricht; return v.a ? t.replace('{an}', v.a) : t.replace(/^\{an\}, (.)/, (_, a) => a.toUpperCase()); };
const link = () => D.l[sprache()].u + '#v=' + pack(v);
const inZwischenablage = async (text, m) => {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return; }
  m.textContent = D.kopiert;
};
F.addEventListener('submit', e => e.preventDefault());
F.addEventListener('input', () => { q('.veigen').hidden = F.grund.value !== 'x'; zeig(); meld.textContent = ''; });
F.grund.addEventListener('change', () => { if (F.grund.value === 'x') F.eigen.focus(); });
q('[data-kopier]').addEventListener('click', () => { inZwischenablage(brief() + '\n' + link(), meld); zaehl('Link kopiert'); });
q('[data-bild]').addEventListener('click', () => C.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = D.l[sprache()].datei + '.jpg'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); meld.textContent = D.gesichert; zaehl('Bild gesichert'); }, 'image/jpeg', .93));
q('[data-druck]').addEventListener('click', () => { const i = q('.vdruck'); i.onload = () => { document.documentElement.classList.add('vdruckt'); print(); document.documentElement.classList.remove('vdruckt'); }; i.src = C.toDataURL('image/jpeg', .95); zaehl('gedruckt'); });
const teil = q('[data-teil]');
if (navigator.share) {
  teil.hidden = false;
  teil.addEventListener('click', () => {
    const text = brief() + '\n' + link();   // nur Text und Link: hängt ein Bild dabei, lassen manche Apps den Link weg
    navigator.share({text}).then(() => zaehl('verschickt')).catch(e => { if (e.name !== 'AbortError') inZwischenablage(text, meld); });
  });
}

/* ---------- Bekommen ---------- */
const amelden = q('.vantwort');
const bekommen = neu => {
  da = gut(neu); A.classList.add('bekommen'); document.getElementById('vorladung').classList.add('vda-ist'); zeig(); q('.vfallweg').href = D.weg[da.f - 1];
  requestAnimationFrame(() => document.getElementById('vorladung').scrollIntoView());
};
A.querySelectorAll('.vantw button').forEach((b, i) => b.addEventListener('click', () => {
  const t = D.antw[i], fertig = () => { A.classList.add('geantwortet'); zaehl('beantwortet'); };
  if (navigator.share) navigator.share({text: t}).then(fertig).catch(e => { if (e.name !== 'AbortError') inZwischenablage(t, amelden).then(fertig); });
  else inZwischenablage(t, amelden).then(fertig);
}));
q('[data-gegen]').addEventListener('click', () => {
  const alt = da; da = false; A.classList.remove('bekommen', 'geantwortet'); document.getElementById('vorladung').classList.remove('vda-ist'); F.an.value = alt.v; F.von.value = alt.a; F.tag.value = alt.d; F.zeit.value = alt.z; F.ort.value = alt.o; F.querySelector(`[name=fall][value="${alt.f}"]`).checked = true;
  try { sessionStorage.removeItem('vorladung'); } catch (e) {}
  zeig(); document.getElementById('vorladung').scrollIntoView(); F.grund.focus({preventScroll: true});
});
let roh = (location.hash.match(/^#v=([\w-]{10,900})$/) || [])[1];
if (roh) { history.replaceState(null, '', location.pathname + location.search); try { sessionStorage.setItem('vorladung', roh); } catch (e) {} } else if (!location.hash) { try { roh = sessionStorage.getItem('vorladung'); } catch (e) {} }

F.sprache.value = l; zeig();
if (roh) { try { bekommen(auspack(roh)); zaehl('bekommen'); } catch (e) {} }
const zeichen = 'AaÄéßłŁőşğçñ';
Promise.all([bild(D.papier), bild(D.siegel), ...(document.fonts ? [`400 30px "Special Elite"`, `900 100px "Playfair Display"`, `italic 400 60px "Playfair Display"`].map(f => document.fonts.load(f, zeichen).catch(() => {})) : [])]).then(([p, s]) => { papier = p; siegel = s; zeig(); });
})();
