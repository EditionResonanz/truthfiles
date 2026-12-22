/* Truth Files · Den Tatort betreten (Fall 1, Carls Zimmer)
   Das Gemälde des Tatorts als begehbarer 3D-Raum: wischen = umsehen, auf ein Leuchten tippen = hingehen und untersuchen.
   Diese kleine Datei liegt immer im Kopf der Seite, den Raum selbst (raum.js, Gitter, Bilder, Klänge) holt sie erst, wenn er gebraucht wird.
   Das Spiel behält alles in der Hand: Uhr, Kosten, Texte, Stimmen, Indizien und Spielstand. Der Raum meldet nur, was angetippt wurde.
     tfTatort.kann()      kann dieses Gerät den Raum zeigen (WebGL2 mit echter Grafikkarte)?
     tfTatort.gut()       … und reichen Netz und Speicher, um ihn von sich aus anzubieten? (gilt für die ganze Sitzung)
     tfTatort.vor()       leise vorladen (rund 4 MB)
     tfTatort.oeffne(o)   → 'zu' (verlassen) | 'bild' (lieber das Bild) | 'fehler' (Raum geht hier nicht, dann zeigt das Spiel das Bild)
     tfTatort.zu(), auf() sofort schließen, ist er offen?
   o = { lang, spuren:[{id,l}], kosten, da(), untersuche(id), blatt(), blattZu(), uhr(), minus(m), ton(), redet(), ruht(), tonBlatt() } */
(() => {
'use strict';
const HIER = new URL('.', document.currentScript.src).href;
const TEXT = {
  de: { titel: 'Carls Zimmer', laden: 'Der Raum entsteht …', bild: 'Lieber als Bild ansehen', raus: 'Tatort verlassen', ton: 'Ton und Lautstärke', pfeil: 'Zur nächsten Stelle drehen',
    wischen: 'Wische, um dich umzusehen', ziehen: 'Ziehe mit der Maus, um dich umzusehen', tippLeuchten: 'Tippe auf ein Leuchten, um hinzugehen', klickLeuchten: 'Klicke auf ein Leuchten, um hinzugehen',
    tippBoden: 'Tippe auf den Boden, um dorthin zu gehen', klickBoden: 'Klicke auf den Boden, um dorthin zu gehen. Die Pfeiltasten gehen auch.', alle: 'Alle Stellen untersucht', ruckel: 'Ruckelt es? Als Bild ansehen',
    flaeche: 'Carls Zimmer. Wischen zum Umsehen, tippen zum Hingehen.', stand: (n, a) => `${n} von ${a} Stellen untersucht`, unterLab: (l) => `${l} untersuchen`, fertigLab: (l) => `${l}, untersucht` },
  en: { titel: 'Carl’s room', laden: 'The room is taking shape …', bild: 'View it as a picture instead', raus: 'Leave the scene', ton: 'Sound and volume', pfeil: 'Turn to the next spot',
    wischen: 'Swipe to look around', ziehen: 'Drag with the mouse to look around', tippLeuchten: 'Tap a glow to walk over to it', klickLeuchten: 'Click a glow to walk over to it',
    tippBoden: 'Tap the floor to walk there', klickBoden: 'Click the floor to walk there. The arrow keys work too.', alle: 'Every spot examined', ruckel: 'Not running smoothly? View it as a picture',
    flaeche: 'Carl’s room. Swipe to look around, tap to walk over.', stand: (n, a) => `${n} of ${a} spots examined`, unterLab: (l) => `Examine: ${l}`, fertigLab: (l) => `${l}, examined` }
};

/* ---------- Kann und soll dieses Gerät? ---------- */
let kannEs = null, sollEs = null, maxTex = 4096;
function kann() {
  if (kannEs !== null) return kannEs; kannEs = false;
  try {
    if (!HTMLElement.prototype.attachShadow || !window.AbortController || !window.ReadableStream || !window.PointerEvent) return false;
    const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !window.tfTatortProbe }); if (!g) return false;
    maxTex = g.getParameter(g.MAX_TEXTURE_SIZE); const x = g.getExtension('WEBGL_lose_context'), i = g.getExtension('WEBGL_debug_renderer_info'), name = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)); if (x) x.loseContext(); kannEs = maxTex >= 2048 && (!!window.tfTatortProbe || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)); // ohne Grafikkarte ruckelt es: lieber das Bild
  } catch (e) {}
  return kannEs;
}
function gut() {
  if (sollEs !== null) return sollEs; if (!kann()) return sollEs = false; const n = navigator.connection || {};
  return sollEs = !(n.saveData || /2g|3g/.test(n.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 2));
}
const klein = () => maxTex < 4096 || (navigator.deviceMemory || 8) < 4;

/* ---------- Laden ---------- */
let modul = null;
const hole = () => modul || (modul = import(HIER + 'raum.js').catch((e) => { modul = null; throw e; }));
const vor = () => { if (kann()) hole().then((m) => m.laden(klein())).catch(() => {}); };

/* ---------- Aussehen ---------- */
const CSS = `:host{all:initial;position:fixed;inset:0;z-index:21;display:block;background:#080506;color:#f1e8d8;font-family:Inter,system-ui,sans-serif;overflow:hidden;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;outline:none;animation:her .3s}
@keyframes her{from{opacity:0}}
:host(.geht){opacity:0;pointer-events:none;transition:opacity .45s}
*{box-sizing:border-box}[hidden]{display:none!important}
#h{position:absolute;inset:0;--gold:#e8c27a}
#c{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block;cursor:grab;outline:none}#c.zieht{cursor:grabbing}
#vig,#leuchten{position:absolute;inset:0;pointer-events:none}#vig{background:radial-gradient(ellipse at 50% 46%,transparent 52%,#05030499 100%)}#leuchten{overflow:hidden}
button{font:inherit;color:inherit;cursor:pointer;margin:0}:focus{outline:none}:focus-visible{outline:2px solid #e8c27a;outline-offset:3px}
/* Vom Gemälde in den Raum */
#auftakt{position:absolute;inset:0;z-index:10;transition:opacity 1.9s ease .15s;background:#080506 var(--b) 50% 50%/cover}
#auftakt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#auftakt.durch{background:none}#auftakt.auf{opacity:0;pointer-events:none}
#laedt{position:absolute;inset:auto 0 0 0;padding:110px 24px max(30px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#080506d9 46%,#080506f2);text-align:center;transition:opacity .45s}
.durch #laedt{opacity:0;pointer-events:none}
#laedt p{margin:0 0 12px;font:18px/1.4 'Special Elite',monospace}
#balken{height:3px;width:min(260px,70vw);margin:0 auto 16px;border-radius:2px;background:#efe6d62e;overflow:hidden}#balken i{display:block;height:100%;width:0;background:#e8c27a;transition:width .35s}
.leise{min-height:44px;padding:8px 18px;border-radius:999px;border:1px solid #ffffff2b;background:#140c0ec7;font-size:15px;line-height:1.25}
#lieber{visibility:hidden;opacity:0;transition:opacity .6s}#lieber.an{visibility:visible;opacity:1}
/* Anzeigen */
#raus{position:absolute;z-index:11;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top))}
.rund{flex:none;width:46px;height:46px;padding:0;border-radius:50%;border:1px solid #ffffff2b;background:#140c0ec7;display:grid;place-items:center;pointer-events:auto}.rund svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
header{position:absolute;z-index:4;inset:0 0 auto 0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 30px calc(max(12px,env(safe-area-inset-left)) + 58px);display:flex;align-items:flex-start;gap:10px;pointer-events:none;background:linear-gradient(#080506c4,transparent);opacity:0;transition:opacity .8s}
.frei header{opacity:1}
#stand{position:relative;flex:1;min-width:0;padding-top:3px}#stand>b{display:block;font:700 19px/1.15 'Playfair Display',serif}
#punkte{display:flex;gap:6px;margin-top:8px}#punkte i{width:10px;height:10px;border-radius:50%;border:1.5px solid #e8c27a99;transition:.5s}#punkte i.da{background:#e8c27a;border-color:#e8c27a;box-shadow:0 0 9px #e8b45e}
#uhr{position:relative;padding-top:4px;text-align:right;font-size:12.5px;line-height:1.3;color:#cdbda6;white-space:nowrap}#uhr b{display:block;font:400 16.5px/1.25 'Special Elite',monospace;color:#f1e8d8}#uhr.hot b,#uhr.ot b,#uhr.ot span{color:#ff6a5e}
#uhr em,#stand em{position:absolute;top:100%;font:800 15px/1 Inter,sans-serif;font-style:normal;white-space:nowrap;text-shadow:0 1px 4px #000;pointer-events:none;animation:steigt 1.9s ease-out both}#uhr em{right:0;color:#ff8d84}#stand em{left:0;top:calc(100% + 6px);color:#e8c27a}
@keyframes steigt{0%{transform:translateY(12px);opacity:0}18%,70%{transform:none;opacity:1}100%{transform:translateY(-8px);opacity:0}}
#hinweis{position:absolute;z-index:4;left:50%;bottom:max(34px,calc(env(safe-area-inset-bottom) + 22px));transform:translateX(-50%);width:max-content;max-width:min(88vw,420px);margin:0;padding:11px 20px;border-radius:22px;background:#0e0809d9;border:1px solid #ffffff1f;font:16px/1.35 'Special Elite',monospace;text-align:center;text-wrap:balance;opacity:0;transition:opacity .6s;pointer-events:none}
#hinweis.an{opacity:1}
#hand{position:absolute;z-index:4;left:50%;bottom:118px;width:64px;height:64px;margin-left:-32px;pointer-events:none;opacity:0;transition:opacity .5s}
#hand.an{opacity:1;animation:wisch 2.6s ease-in-out infinite}#hand svg{width:64px;height:64px;filter:drop-shadow(0 3px 9px #000)}
@keyframes wisch{0%,100%{transform:translateX(62px)}50%{transform:translateX(-62px)}}
/* Stellen */
.sp{position:absolute;z-index:3;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;border:0;background:none;padding:0;opacity:0;pointer-events:none;will-change:transform;touch-action:none}
.sp.an{pointer-events:auto}
.sp i{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle,#fff6de 0 9%,#ffd68c 13%,#ffb84c55 32%,transparent 70%);animation:glimm 2.3s ease-in-out infinite}
.sp i:after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid #ffe3b0;opacity:0;animation:ring 2.3s ease-out infinite}
@keyframes glimm{0%,100%{transform:scale(.82);opacity:.8}50%{transform:scale(1.12);opacity:1}}
@keyframes ring{0%{transform:scale(.35);opacity:.85}80%,100%{transform:scale(1.35);opacity:0}}
.sp b{position:absolute;left:50%;top:50px;transform:translateX(-50%) scale(var(--m,1));transform-origin:50% 0;white-space:nowrap;text-align:center;font:700 17px/1 'Playfair Display',serif;color:#fff3dc;text-shadow:0 1px 3px #000,0 0 12px #000,0 0 22px #000;opacity:0;transition:opacity .35s}
.sp small{display:block;margin-top:6px;font:600 12.5px/1 Inter,sans-serif;color:#f0dcb6}
.sp.nah b{opacity:1}
.sp.da i{animation:none;inset:22px;background:radial-gradient(circle,#e8c27a99 0 22%,transparent 60%)}.sp.da i:after{animation:none}.sp.da small{display:none}.sp.da b:after{content:" ✓"}
#pfeil{position:absolute;z-index:4;top:50%;width:56px;height:76px;margin-top:-38px;border:0;background:none;opacity:0;pointer-events:none;transition:opacity .5s}
#pfeil.an{opacity:1;pointer-events:auto}#pfeil svg{width:44px;height:44px;stroke:#ffdc9e;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px #000) drop-shadow(0 0 10px #ffb84c88);animation:stoss 1.3s ease-in-out infinite}
#pfeil.r{right:4px}#pfeil.l{left:4px}#pfeil.l svg{transform:scaleX(-1);animation-name:stossl}
@keyframes stoss{50%{transform:translateX(7px)}}@keyframes stossl{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(-1) translateX(7px)}}
/* Fundstück aus der Nähe: liegt frei über dem Raum, neben dem Blatt des Spiels (Platz rechnet raum.js aus) */
#karte{position:absolute;z-index:6;left:var(--mx,50%);top:var(--my,34%);width:var(--mb,260px);margin:0;transform:translate(-50%,-50%) perspective(900px) translateY(70px) rotateX(24deg) scale(.72);opacity:0;transition:transform .75s cubic-bezier(.2,.9,.25,1),opacity .45s;pointer-events:none;border:7px solid #ece2cf;border-radius:4px;box-shadow:0 26px 70px #000d,0 0 0 1px #0008;background:#ece2cf;color:#2a1d14;text-align:center}
#karte img{width:100%;aspect-ratio:1;display:block;object-fit:cover}
#karte figcaption{padding:9px 8px 5px}#karte small{display:block;margin-bottom:3px;font:700 11.5px/1.3 Inter,sans-serif;letter-spacing:.13em;text-transform:uppercase;color:#c12c23}#karte b{display:block;font:400 17px/1.25 'Special Elite',monospace}
#karte.an{opacity:1;transform:translate(-50%,-50%) perspective(900px) rotateX(var(--kx,0deg)) rotateY(var(--ky,0deg)) rotateZ(-1.2deg)}#karte.weg{transition-duration:.4s,.3s}
/* Am Ende und falls es ruckelt */
#schluss{position:absolute;z-index:5;left:50%;bottom:max(26px,calc(env(safe-area-inset-bottom) + 16px));transform:translate(-50%,30px);width:max-content;max-width:88vw;text-align:center;opacity:0;visibility:hidden;transition:.6s}
#schluss.an{opacity:1;visibility:visible;transform:translate(-50%,0)}.unters #schluss{opacity:0;visibility:hidden}
#schluss p{margin:0 0 12px;font:17px/1.3 'Special Elite',monospace;text-shadow:0 1px 4px #000,0 0 16px #000}
.haupt{font:700 18px/1.2 Inter,sans-serif;color:#1d130a;background:linear-gradient(#f3d595,#d9a652);border:0;border-radius:14px;padding:0 30px;min-height:54px;min-width:230px;box-shadow:0 6px 30px #000a,0 0 40px #e8b45e40}
#ruckel{position:absolute;z-index:5;left:50%;top:calc(max(12px,env(safe-area-inset-top)) + 74px);transform:translateX(-50%);width:max-content;max-width:88vw;display:none}#ruckel.an{display:block}.unters #ruckel{display:none}
[lang=en] #uhr b{font-size:14.5px}
@media (max-width:389px){header{gap:8px}#stand>b{font-size:17px;white-space:nowrap}}
@media (max-width:359px){header{gap:7px}#stand>b{font-size:16px}#punkte{gap:4px}#punkte i{width:9px;height:9px}#uhr{font-size:12px}#uhr b{font-size:15px}[lang=en] #uhr b{font-size:13px}}
@media (orientation:landscape) and (max-height:540px){#hand{bottom:84px}#hinweis{bottom:18px}#laedt{padding:60px 24px 16px}#schluss{bottom:14px}#schluss p{margin-bottom:8px}.haupt{min-height:46px}}
@media (min-width:1000px) and (min-height:541px){#stand>b{font-size:23px}#uhr{font-size:14px}#uhr b{font-size:19px}#hinweis{bottom:44px;max-width:640px}.sp b{font-size:19px}.sp small{font-size:13.5px}}
:host(.gross) #hinweis,:host(.gross) #laedt p,:host(.gross) #schluss p{font-size:19px}:host(.gross) .sp b{font-size:20px}:host(.gross) .sp small{font-size:14.5px}:host(.gross) #karte b{font-size:19px}:host(.gross) .leise{font-size:17px}
@media (prefers-reduced-motion:reduce){.sp i,.sp i:after,#pfeil svg,#hand.an,#uhr em,#stand em{animation:none}}`;
const HTML = (t, titel, lang) => `<div id="h" lang="${lang}"><canvas id="c" tabindex="-1" aria-label="${t.flaeche}"></canvas><div id="vig"></div><div id="leuchten"></div>
<header><div id="stand"><b>${titel}</b><div id="punkte" role="img"></div></div><div id="uhr"><b></b><span></span></div><button class="rund" id="tonb" aria-label="${t.ton}"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button></header>
<button id="pfeil" aria-label="${t.pfeil}"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button>
<div id="hand"><svg viewBox="0 0 64 64"><path d="M26 34V15a5 5 0 0 1 10 0v15l11 3c4 1 6 4 5 8l-3 13H28L16 40c-3-4 2-8 6-5z" fill="#f4ead8" stroke="#2a1a16" stroke-width="2.5" stroke-linejoin="round"/></svg></div>
<p id="hinweis" aria-live="polite"></p>
<figure id="karte"><img id="kbild" alt=""><figcaption><small id="kneu"></small><b id="kname"></b></figcaption></figure>
<button class="leise" id="ruckel">${t.ruckel}</button>
<div id="schluss"><p>${t.alle}</p><button class="haupt" id="fertig">${t.raus}</button></div>
<div id="auftakt"><img src="${HIER}raum/gemaelde.webp" alt=""><div id="laedt"><p id="lt" role="status">${t.laden}</p><div id="balken"><i></i></div><button class="leise" id="lieber">${t.bild}</button></div></div>
<button class="rund" id="raus" aria-label="${t.raus}"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></button></div>`;

/* ---------- Öffnen und Schließen ---------- */
const MERK = 'tf_tatort_lehre'; let offen = null, ac = null;
function tonwerk() { try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; ac = A ? new A() : null; } if (ac && ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ac = null; } return ac; }
function oeffne(o) {
  if (offen) return offen.fertig; if (!kann()) return Promise.resolve('fehler');
  const t = TEXT[o.lang === 'en' ? 'en' : 'de'], w = document.createElement('div'), z = { zu: false, raum: null }, html = document.documentElement, alt = html.style.overflow, app = document.querySelector('.app');
  z.fertig = new Promise((r) => { z.r = r; }); offen = z; w.id = 'tfTatort'; w.tabIndex = -1; if (o.gross) w.className = 'gross'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', t.titel);
  const s = w.attachShadow({ mode: 'open' }); s.innerHTML = `<style>${CSS}</style>${HTML(t, t.titel, o.lang === 'en' ? 'en' : 'de')}`; const $ = (q) => s.querySelector(q);
  if (o.vorschau) $('#auftakt').style.setProperty('--b', `url("${o.vorschau}")`);
  const vorher = document.activeElement; document.body.append(w); html.style.overflow = 'hidden'; if (app) app.inert = true; try { w.focus({ preventScroll: true }); } catch (e) {}
  tonwerk(); w.addEventListener('pointerdown', () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); });
  /* Zurück-Taste und Zurück-Geste führen aus dem Raum ins Spiel, nicht aus dem Spiel hinaus */
  let merk = false; try { history.pushState({ tfTatort: 1 }, ''); merk = true; } catch (e) {}
  const zurueck = () => { merk = false; ende('zu'); }; addEventListener('popstate', zurueck);
  let stumm = 0; const wache = () => { clearTimeout(stumm); stumm = setTimeout(() => ende('fehler'), 45000); }, spaet = setTimeout(() => { const b = $('#lieber'); if (b) b.classList.add('an'); }, 6000);
  function ende(grund) {
    if (z.zu) return; z.zu = true; offen = null; clearTimeout(stumm); clearTimeout(spaet); removeEventListener('popstate', zurueck); if (merk) try { history.back(); } catch (e) {}
    if (z.raum) try { z.raum.halt(); } catch (e) {} html.style.overflow = alt; if (app) app.inert = false; w.classList.add('geht'); w.setAttribute('aria-hidden', 'true');
    setTimeout(() => { if (z.raum) try { z.raum.weg(); } catch (e) {} w.remove(); if (!offen && ac) ac.suspend().catch(() => {}); }, 480);
    try { if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); } catch (e) {} z.r(grund);
  }
  z.ende = ende; $('#raus').onclick = $('#fertig').onclick = () => ende('zu'); $('#lieber').onclick = $('#ruckel').onclick = () => ende('bild'); $('#tonb').onclick = () => o.tonBlatt();
  let gelernt = false; try { gelernt = !!localStorage.getItem(MERK); } catch (e) {}
  const an = { ...o, zu: () => z.zu, raus: () => ende('zu'), verloren: () => ende('fehler'), neuling: () => !gelernt || !o.da().length, gelernt: () => { try { localStorage.setItem(MERK, '1'); } catch (e) {} } };
  // solange das Programm selbst noch kommt (keine Zahlen vom Netz), kriecht der Balken bis 10 %, danach zeigt er echte Anteile
  const balken = $('#balken i'); balken.style.transition = 'width 9s cubic-bezier(.1,.6,.3,1)'; requestAnimationFrame(() => requestAnimationFrame(() => { if (!balken.dataset.echt) balken.style.width = '10%'; }));
  const fort = (x) => { wache(); if (z.zu) return; balken.dataset.echt = '1'; balken.style.transition = ''; balken.style.width = Math.min(99, Math.round(10 + x * .9)) + '%'; };
  wache(); hole().then((m) => m.laden(klein(), fort).then((d) => { if (z.zu) return null; balken.style.transition = ''; balken.style.width = '100%'; return m.bauen(s, an, d, ac, t); }))
    .then((r) => { clearTimeout(stumm); clearTimeout(spaet); if (!r) return; z.raum = r; if (z.zu) { r.halt(); r.weg(); } })
    .catch((e) => { if (!z.zu) { console.warn('Tatort im Raum:', e); ende('fehler'); } });
  return z.fertig;
}
window.tfTatort = { kann, gut, vor, oeffne, zu: () => { if (offen) offen.ende('zu'); }, auf: () => !!offen, bild: HIER + 'raum/gemaelde.webp', get __() { return offen && offen.raum && offen.raum.__; } };
})();
