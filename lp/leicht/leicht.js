/* Truth Files · leicht.js (Fassung 1, 23.12.2026): Bedienung mit Tastatur und Vorleseprogramm.
   Sichtbar ändert sich nichts, am Spielstand auch nicht. Fehlt diese Datei, läuft das Spiel wie vorher.
   - Geht ein Blatt, das Verhör oder die Gegenüberstellung auf, springt der Fokus hinein, die Tabulatortaste bleibt darin, danach geht es zurück zur alten Stelle.
   - Escape schließt das oberste Fenster, genau wie der Knopf mit dem Kreuz oder das Tippen daneben.
   - Neue Antworten und Meldungen werden vorgelesen (Antworten nur, wenn die Stimmen aus sind).
   - Die sechs Reiter sind als Reiter erkennbar und gehen auch mit den Pfeiltasten. */
(() => {
'use strict';
const $ = s => document.querySelector(s), L = (document.documentElement.lang || navigator.language || 'de').slice(0, 2);
const T = {
  de: { neu: 'neu', blatt: 'Blatt', kapitel: 'Kapitel', titel: 'Truth Files, zum Titelbild' },
  en: { neu: 'new', blatt: 'Sheet', kapitel: 'Chapter', titel: 'Truth Files, to the title page' },
  fr: { neu: 'nouveau', blatt: 'Feuille', kapitel: 'Chapitre', titel: 'Truth Files, vers l’écran titre' },
  it: { neu: 'nuovo', blatt: 'Foglio', kapitel: 'Capitolo', titel: 'Truth Files, alla copertina' },
  es: { neu: 'nuevo', blatt: 'Hoja', kapitel: 'Capítulo', titel: 'Truth Files, a la portada' },
}[L] || null, W = T || { neu: 'new', blatt: 'Sheet', kapitel: 'Chapter', titel: 'Truth Files, to the title page' };
const setze = (e, o) => { if (e) for (const k in o) if (e.getAttribute(k) !== o[k]) e.setAttribute(k, o[k]); };
const stand = () => { try { return JSON.parse(localStorage.getItem({ '/fall2/': 'truthfiles_fall2_v1', '/fall3/': 'truthfiles_fall3_v1', '/fall4/': 'truthfiles_fall4_v1', '/fall5/': 'truthfiles_fall5_v1', '/fall6/': 'truthfiles_fall6_v1', '/fall0/': 'truthfiles_finale_v1' }[location.pathname.replace(/index\.html$/, '')] || 'kaltakte_fall1_v2')) || {}; } catch (e) { return {}; } };

// Fenster, das oberste zuerst. zu: was Escape auslöst (nur Wege, die es per Fingertipp schon gibt).
const F = [
  { s: '#tonSh' },                                                    // schließt schon von selbst mit Escape
  { s: '#sheet', name: e => (e.querySelector('h1,h2,h3') || {}).textContent || W.blatt, zu: e => e.click() },
  { s: '#wk' },
  { s: '#chap', name: () => ($('#chapT') || {}).textContent || W.kapitel },
  { s: '#show', name: () => ($('#shName') || {}).textContent },
  { s: '#chat', name: () => ($('#chName') || {}).textContent, zu: () => { const q = $('#q'), b = $('#chBack'); if (b && !(q && q.value)) b.click(); } },
].map(f => ({ ...f, e: $(f.s) })).filter(f => f.e);
const auf = f => f.e.classList.contains('on');
const deckt = e => { const r = e.getBoundingClientRect(); return r.width >= innerWidth * .97 && r.height >= innerHeight * .97; };
const obenauf = f => { const m = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return !!m && f.e.contains(m); };
const ziele = e => [...e.querySelectorAll('button,a[href],input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')].filter(x => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');

// Den Ausgangspunkt auch dann wiederfinden, wenn die Ansicht inzwischen neu gezeichnet wurde
const merke = e => { if (!e || e === document.body) return null; const p = e.closest('.pane,.scr,.chat'), d = [...e.attributes].filter(a => /^data-/.test(a.name) && a.value && !/^data-wf/.test(a.name));
  return { e, w: e.id ? '#' + CSS.escape(e.id) : d.length ? (p && p.id ? '#' + p.id + ' ' : '') + e.tagName + d.map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('') : '' }; };
const hin = m => { if (!m) return; let e = m.e.isConnected && m.e.getClientRects().length ? m.e : null; if (!e && m.w) try { e = document.querySelector(m.w); } catch (x) {} if (e && e.getClientRects().length) e.focus({ preventScroll: true }); };

let offen = [], letzter = null;
addEventListener('focusin', e => { const l = e.target.closest && e.target.closest('.sheet,.chat,.show,.chap,.wk'); if (!l || !F.some(f => f.e === l && !offen.includes(f))) letzter = merke(e.target) || letzter; });
function pruefe() {
  const jetzt = F.filter(auf), neu = jetzt.filter(f => !offen.includes(f)), weg = offen.filter(f => !jetzt.includes(f)); offen = jetzt;
  for (const f of neu) {
    const n = f.name && (f.name(f.e) || '').trim(); setze(f.e, { role: 'dialog', tabindex: '-1', 'aria-modal': deckt(f.e) ? 'true' : 'false', ...(n ? { 'aria-label': n.slice(0, 90) } : {}) });
    f.von = merke(f.e.contains(document.activeElement) ? null : document.activeElement) || letzter;
  }
  if (neu.length) { const f = jetzt[0]; stimmen(); if (neu.includes(f) && !f.e.contains(document.activeElement)) { f.e.style.outline = 'none'; f.e.focus({ preventScroll: true }); } }
  else if (weg.length) { const a = document.activeElement; if (!a || a === document.body || !a.getClientRects().length || weg.some(f => f.e.contains(a))) { const u = jetzt[0]; hin(weg[0].von); if (u && !u.e.contains(document.activeElement)) u.e.focus({ preventScroll: true }); } }
}
// Antworten vorlesen lassen, aber nie gleichzeitig mit der gesprochenen Stimme
function stimmen() { const S = stand(), still = S.snd === false || S.vo === false; for (const s of ['#msgs', '#shMsgs']) setze($(s), { role: 'log', 'aria-live': still ? 'polite' : 'off', 'aria-relevant': 'additions' }); }

let warte = 0;
const spaeter = () => { if (!warte) warte = setTimeout(() => { warte = 0; pruefe(); }, 30); };
const mo = new MutationObserver(spaeter);
for (const f of F) mo.observe(f.e, { attributes: true, attributeFilter: ['class'] });

addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  const fx = $('#fx');
  if (fx && fx.childElementCount && (e.key === 'Escape' || (/^(Enter| )$/.test(e.key) && (document.activeElement === document.body || (offen[0] && document.activeElement === offen[0].e))))) { e.preventDefault(); fx.click(); return; }
  const f = offen[0]; if (!f || !auf(f) || !obenauf(f)) return;
  if (e.key === 'Escape' && f.zu) { e.preventDefault(); f.zu(f.e); return; }
  if (e.key !== 'Tab' || !deckt(f.e)) return;
  const z = ziele(f.e), a = document.activeElement; if (!z.length) return;
  if (!f.e.contains(a) || a === f.e) { e.preventDefault(); z[e.shiftKey ? z.length - 1 : 0].focus(); }
  else if (e.shiftKey ? a === z[0] : a === z[z.length - 1]) { e.preventDefault(); z[e.shiftKey ? z.length - 1 : 0].focus(); }
});

// Reiter
const tabs = $('#tabs');
if (tabs) {
  const B = [...tabs.querySelectorAll('button[data-p]')];
  const reiter = () => { for (const b of B) { const an = b.classList.contains('on'); setze(b, { 'aria-selected': String(an) }); b.tabIndex = an ? 0 : -1; } };
  setze(tabs, { role: 'tablist' });
  for (const b of B) { b.id = b.id || 'tab-' + b.dataset.p; setze(b, { role: 'tab', 'aria-controls': 'p-' + b.dataset.p }); setze($('#p-' + b.dataset.p), { role: 'tabpanel', 'aria-labelledby': b.id }); const d = b.querySelector('.dot'); setze(d, { role: 'img', 'aria-label': W.neu }); }
  reiter(); const rm = new MutationObserver(reiter); B.forEach(b => rm.observe(b, { attributes: true, attributeFilter: ['class'] }));
  tabs.addEventListener('keydown', e => { const i = B.indexOf(document.activeElement), r = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i < 0 || (!r && e.key !== 'Home' && e.key !== 'End')) return; e.preventDefault(); const n = r ? (i + r + B.length) % B.length : e.key === 'Home' ? 0 : B.length - 1; B[n].click(); B[n].focus(); });
}
setze($('.app'), { role: 'main' });
setze($('#toast'), { role: 'status', 'aria-live': 'polite' });
setze($('#fx'), { role: 'status', 'aria-live': 'polite' });
setze($('#hLogo'), { 'aria-label': W.titel });
stimmen(); pruefe();
})();
