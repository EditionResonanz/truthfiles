/* Truth Files · „Die Nachtglocke“: kostenloser Escape-Room auf der Website, kein Teil eines Falls.
   Diese Datei hält alles, was nicht 3D ist: Regeln, Uhr, Mappe, Tipps, Texte (lp/flucht/<sprache>.json) und den Rahmen um den Raum.
   Den Raum selbst zeigt lp/tatort/raum.js mit dem Ort orte/nachtglocke.js; er meldet über o.f, was die Hände tun, und bekommt über melde() gesagt, was geschieht.
   Zwei Stränge laufen nebeneinander: Brief → Uhr → Schubladen → Schlüssel und Tür → Alter → Kräuter → Waage → Päckchen. Erst mit beidem geht die Tür auf.
   Verlieren kann man nicht: Ein Fehlgriff kostet eine Minute auf der Uhr, Tipps kosten nichts und werden nur gezählt. Der Stand bleibt im Browser (tf_flucht). */
(() => {
'use strict';
/* ---------- Regeln, ohne Bildschirm (tests/regeln.cjs rechnet sie nach) ---------- */
const RATEN = ['rueck', 'uhr', 'schluessel', 'alter', 'kraut', 'paket'], KRAEUTER = ['eibisch', 'malve', 'anis'];
const REGEL = { uhr: 630, lade: 13, laden: { 0: 'eibisch', 1: 'anis', 12: 'malve' }, trug: 14, alter: 5, teil: 1 / 3, erwachsen: { eibisch: 15, malve: 21, anis: 6 }, gewichte: [1, 3, 9], raten: RATEN };
const soll = (k) => REGEL.erwachsen[k] * REGEL.teil;
/* Lateinische Schilder, wie sie am Schrank stehen: Teil der Pflanze und Name. 12 und 14 sind vertauscht */
const SCHILDER = ['Rad. Althaeae', 'Fruct. Anisi', 'Flor. Arnicae', 'Flor. Calendulae', 'Fruct. Carvi', 'Flor. Chamomillae', 'Cort. Cinnamomi', 'Fruct. Coriandri', 'Fruct. Foeniculi', 'Rad. Gentianae', 'Fruct. Juniperi', 'Flor. Lavandulae', 'Fol. Menthae', 'Fol. Melissae', 'Flor. Malvae', 'Fol. Rosmarini', 'Fol. Salviae', 'Flor. Tiliae'].map((s) => s.split(' '));
const frisch = () => ({ v: 1, ev: {}, kraut: {}, pack: {}, sek: 0, straf: 0, tipps: {}, druck: false, ton: true });
const hat = (S, w) => KRAEUTER.includes(w) ? !!S.kraut[w] : w === 'kraut' ? KRAEUTER.every((k) => S.kraut[k]) : w === 'paket' ? KRAEUTER.every((k) => S.pack[k]) : !!S.ev[w];
const geloest = (S) => RATEN.filter((r) => hat(S, r)).length, anzahlTipps = (S) => Object.values(S.tipps).reduce((a, b) => a + b, 0), minuten = (S) => Math.floor(S.sek / 60) + S.straf;
/* Woran man gerade arbeiten kann: nur dafür gibt es Tipps */
const offen = (S) => [S.ev.brief && !S.ev.rueck && 'rueck', S.ev.rueck && !S.ev.uhr && 'uhr', S.ev.karte && !S.ev.schluessel && 'schluessel', S.ev.rezept && !S.ev.alter && 'alter', S.ev.rezept && !hat(S, 'kraut') && 'kraut', S.ev.alter && hat(S, 'kraut') && !hat(S, 'paket') && 'paket'].filter(Boolean);
/* Was noch herumliegt oder wartet: Dafür gibt es kein Rätsel, aber einen Satz auf dem Tippblatt */
const rat = (S) => S.ev.ende || !S.ev.rezept ? [] : S.ev.schluessel && hat(S, 'paket') ? ['auf'] : [!S.ev.brief && !S.ev.uhr && 'brief', S.ev.uhr && !S.ev.karte && !S.ev.schluessel && 'karte'].filter(Boolean);
const zielVon = (S) => S.ev.ende ? '' : !S.ev.rezept ? 'tuer' : S.ev.schluessel ? hat(S, 'paket') ? 'auf' : 'arznei' : hat(S, 'paket') ? 'schluessel' : 'beides';
if (typeof document === 'undefined') { module.exports = { REGEL, SCHILDER, KRAEUTER, frisch, hat, geloest, anzahlTipps, minuten, offen, rat, zielVon, soll }; return; }

const HIER = new URL('.', document.currentScript.src).href, TATORT = new URL('../tatort/', HIER).href, WURZEL = new URL('../../', HIER).href, FASSUNG = 2;
const LANG = ['de', 'en', 'fr', 'it', 'es'].includes(document.documentElement.lang) ? document.documentElement.lang : 'en', FEIN = matchMedia('(pointer:fine)').matches;
const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; }, zwei = (n) => String(n).padStart(2, '0');
const zaehl = (a, n) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Escape-Room', a, n]); } catch (e) {} };

/* ---------- Spielstand ---------- */
let S = frisch(); const MERK = 'tf_flucht';
const lies = () => { try { const x = JSON.parse(localStorage.getItem(MERK) || 'null'); return x && x.v === 1 && x.ev && x.kraut && x.pack && x.tipps ? { ...frisch(), ...x } : null; } catch (e) { return null; } };
const speicherNot = (() => { let e = null; return ok => { if (ok) { if (e) e.hidden = true; return; } if (!e) { const T = {"de": "Dein Fortschritt ist gerade nur in diesem Fenster gespeichert. Lass die Seite offen, bis das Speichern wieder klappt.", "en": "Right now your progress is only kept in this window. Keep the page open until saving works again.", "fr": "Pour l’instant, ta progression n’est gardée que dans cette fenêtre. Laisse la page ouverte jusqu’à ce que l’enregistrement fonctionne à nouveau.", "it": "Per ora i tuoi progressi restano solo in questa finestra. Tieni aperta la pagina finché il salvataggio non torna a funzionare.", "es": "Ahora mismo tu progreso solo se guarda en esta ventana. Deja la página abierta hasta que se pueda volver a guardar."}; e = document.createElement('p'); e.setAttribute('role', 'status'); e.lang = T[document.documentElement.lang] ? document.documentElement.lang : 'en'; e.textContent = T[e.lang]; e.style.cssText = 'position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483647;margin:0 auto;max-width:560px;padding:12px 16px;border-radius:12px;background:#2a1414;color:#fbe9d0;border:1px solid #e8c27a;font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0008'; document.body.append(e); } e.hidden = false; }; })();
const sichere = () => { try { localStorage.setItem(MERK, JSON.stringify(S)); speicherNot(true); } catch (e) { speicherNot(false); } };

/* ---------- Kann dieses Gerät den Raum zeigen? (wie tatort.js) ---------- */
let kannEs = null, maxTex = 4096;
function kann() {
  if (kannEs !== null) return kannEs; kannEs = false;
  try {
    if (!HTMLElement.prototype.attachShadow || !window.AbortController || !window.ReadableStream || !window.PointerEvent || !window.FontFace) return false;
    const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; maxTex = g.getParameter(g.MAX_TEXTURE_SIZE); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); kannEs = maxTex >= 2048;
  } catch (e) {}
  return kannEs;
}
const klein = () => maxTex < 4096 || (navigator.deviceMemory || 8) < 4;

/* ---------- Schriften, Texte, Raum holen ---------- */
let X = null, texte = null, modul = null, schriften = null;
const holeTexte = () => texte || (texte = fetch(`${HIER}${LANG}.json?v=${FASSUNG}`).then((a) => { if (!a.ok) throw new Error('Texte: ' + a.status); return a.json(); }).then((x) => (X = x)).catch((e) => { texte = null; throw e; }));
const holeModul = () => modul || (modul = import(TATORT + 'raum.js').catch((e) => { modul = null; throw e; }));
/* Die Schilder, Briefe und Seiten im Raum werden auf Leinwände geschrieben, dafür müssen die Schriften vorher da sein */
const holeSchriften = () => schriften || (schriften = Promise.all([...[['TF Hand', 'labelleaurore'], ['TF Doktor', 'meddon']].map(([n, d]) => new FontFace(n, `url(${WURZEL}fonts/${d}-latin.woff2)`).load().then((f) => document.fonts.add(f))), document.fonts.load('700 40px "Playfair Display"'), document.fonts.load('italic 400 24px "Playfair Display"')]).catch(() => { schriften = null; }));

/* ---------- Aussehen ---------- */
const CSS = `:host{all:initial;position:fixed;inset:0;z-index:60;display:block;background:#080506;color:#f1e8d8;font-family:Inter,system-ui,sans-serif;overflow:hidden;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;outline:none;animation:her .3s}
@keyframes her{from{opacity:0}}
:host(.geht){opacity:0;pointer-events:none;transition:opacity .45s}
*{box-sizing:border-box}[hidden]{display:none!important}img{-webkit-user-drag:none}
#h{position:absolute;inset:0;--gold:#e8c27a;--hand:"TF Hand",cursive}
#c{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block;cursor:grab;outline:none}#c.zieht{cursor:grabbing}
#vig,#leuchten{position:absolute;inset:0;pointer-events:none}#vig{background:radial-gradient(ellipse at 50% 46%,transparent 52%,#05030499 100%)}#leuchten{overflow:hidden}
button{font:inherit;color:inherit;cursor:pointer;margin:0}:focus{outline:none}:focus-visible{outline:2px solid #e8c27a;outline-offset:3px}
/* Auftakt: die Geschichte über dem Gemälde, darunter kommt der Raum */
#auftakt{position:absolute;inset:0;z-index:20;transition:opacity 1.9s ease .15s;background:#080506}
#auftakt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#auftakt.durch{background:none}#auftakt.auf{opacity:0;pointer-events:none}
#laedt{position:absolute;inset:auto 0 0 0;max-height:100%;overflow:auto;padding:150px 24px max(34px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#080506c7 120px,#080506ed 220px,#080506f7);transition:opacity .45s}.durch #laedt{opacity:0;pointer-events:none}
#laedt>div{max-width:620px;margin:0 auto;text-align:center}#laedt h2{margin:0 0 14px;font:900 clamp(32px,7vw,50px)/1.05 'Playfair Display',serif;text-shadow:0 2px 18px #000}
#laedt p{margin:0 0 12px;font:17px/1.5 'Special Elite',monospace;color:#eadfca;text-wrap:pretty}#laedt .steuer{margin:16px 0 0;font:14.5px/1.4 Inter,system-ui,sans-serif;color:#cdbda6}
#fuss{min-height:62px;margin:22px 0 0;display:grid;place-items:center;gap:12px}#fuss p{margin:0}
#balken{height:3px;width:min(260px,70vw);border-radius:2px;background:#efe6d62e;overflow:hidden}#balken i{display:block;height:100%;width:0;background:#e8c27a;transition:width .35s}
/* Anzeigen oben */
.rund{position:relative;flex:none;width:46px;height:46px;padding:0;border-radius:50%;border:1px solid #ffffff2b;background:#140c0ec7;display:grid;place-items:center;pointer-events:auto}.rund svg{width:23px;height:23px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.rund i{position:absolute;right:-3px;top:-3px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#e8c27a;color:#1d130a;font:700 12.5px/20px Inter,sans-serif;font-style:normal;text-align:center}.rund.neu{animation:neu 1.1s ease-out 2}@keyframes neu{40%{transform:scale(1.18);box-shadow:0 0 0 9px #e8c27a3d}}.rund.stumm{color:#a99a86}
#raus{position:absolute;z-index:21;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top))}
header{position:absolute;z-index:4;inset:0 0 auto 0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 30px calc(max(12px,env(safe-area-inset-left)) + 58px);display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 9px;pointer-events:none;background:linear-gradient(#080506c4,transparent);opacity:0;transition:opacity .8s}.frei header{opacity:1}
#kopf{flex:1;min-width:0;display:flex;gap:18px;align-items:flex-start;padding-top:2px}#stand{position:relative}#stand>b{display:block;font:700 22px/1.15 'Playfair Display',serif}
#fort{display:flex;gap:6px;margin-top:8px}#fort i{width:10px;height:10px;border-radius:50%;border:1.5px solid #e8c27a99;transition:.5s}#fort i.da{background:#e8c27a;border-color:#e8c27a;box-shadow:0 0 9px #e8b45e}
#uhr{position:relative;margin-left:auto;padding:3px 8px 0 0;text-align:right;font-size:13.5px;line-height:1.3;color:#cdbda6;white-space:nowrap}#uhr b{display:block;font:400 19px/1.25 'Special Elite',monospace;color:#f1e8d8}
#uhr em,#stand em{position:absolute;top:100%;right:8px;font:800 15px/1 Inter,sans-serif;font-style:normal;white-space:nowrap;text-shadow:0 1px 4px #000;color:#ff8d84;pointer-events:none;animation:steigt 1.9s ease-out both}@keyframes steigt{0%{transform:translateY(12px);opacity:0}18%,70%{transform:none;opacity:1}100%{transform:translateY(-8px);opacity:0}}
#ziel{flex:0 0 100%;margin:0;font:400 15px/1.35 Inter,system-ui,sans-serif;color:#f3e9d6;text-shadow:0 1px 3px #000,0 0 5px #000,0 0 14px #000;opacity:0;transition:opacity .5s}#ziel.an{opacity:1;animation:zieln 2.8s ease-out}
#ziel b{margin-right:8px;font-weight:700;color:#e8c27a}#ziel b:after{content:":"}#ziel span{text-wrap:pretty}@keyframes zieln{0%{opacity:0;transform:translateY(-7px)}22%,55%{opacity:1;transform:none;color:#ffdf9f}}
#hinweis{position:absolute;z-index:4;left:50%;bottom:max(34px,calc(env(safe-area-inset-bottom) + 22px));transform:translateX(-50%);width:max-content;max-width:min(88vw,460px);margin:0;padding:11px 20px;border-radius:22px;background:#0e0809d9;border:1px solid #ffffff1f;font:16px/1.35 'Special Elite',monospace;text-align:center;text-wrap:balance;opacity:0;transition:opacity .6s;pointer-events:none}#hinweis.an{opacity:1}
#hand{position:absolute;z-index:4;left:50%;bottom:118px;width:64px;height:64px;margin-left:-32px;pointer-events:none;opacity:0;transition:opacity .5s}#hand.an{opacity:1;animation:wisch 2.6s ease-in-out infinite}#hand svg{width:64px;height:64px;filter:drop-shadow(0 3px 9px #000)}@keyframes wisch{0%,100%{transform:translateX(62px)}50%{transform:translateX(-62px)}}
.li{fill:none;stroke:#e8c27a;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}.fu{fill:#e8c27a}.ze{fill:#f4ead8;stroke:#2a1a16;stroke-width:2.2;stroke-linejoin:round}
.rand{position:absolute;z-index:4;top:50%;width:68px;height:104px;margin-top:-52px;padding:0;border:0;background:none;display:grid;place-items:center;opacity:0;pointer-events:none;touch-action:none;transition:opacity .35s}.frei .rand{opacity:.5;pointer-events:auto}.frei .rand:hover,.frei .rand:focus-visible{opacity:1}.frei .rand.weg,.unters .rand,.stufe .rand{opacity:0!important;pointer-events:none!important}
.rand svg{width:42px;height:42px;stroke:#ffdc9e;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px #000) drop-shadow(0 0 10px #000)}#dl{left:8px}#dr{right:8px}#dl svg{transform:scaleX(-1)}
/* Stellen im Raum */
.sp{position:absolute;z-index:3;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;border:0;background:none;padding:0;opacity:0;pointer-events:none;will-change:transform;touch-action:none}.sp.an{pointer-events:auto}
.sp i{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle,#fff6de 0 9%,#ffd68c 13%,#ffb84c55 32%,transparent 70%);animation:glimm 2.3s ease-in-out infinite}.sp i:after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid #ffe3b0;opacity:0;animation:ring 2.3s ease-out infinite}
@keyframes glimm{0%,100%{transform:scale(.82);opacity:.8}50%{transform:scale(1.12);opacity:1}}@keyframes ring{0%{transform:scale(.35);opacity:.85}80%,100%{transform:scale(1.35);opacity:0}}
.sp b{position:absolute;left:50%;top:50px;transform:translateX(-50%) scale(var(--m,1));transform-origin:50% 0;white-space:nowrap;text-align:center;font:700 17px/1 'Playfair Display',serif;color:#fff3dc;text-shadow:0 1px 3px #000,0 0 12px #000,0 0 22px #000;opacity:0;transition:opacity .35s}.sp small{display:block;margin-top:6px;font:600 12.5px/1 Inter,sans-serif;color:#f0dcb6}.sp small:empty{display:none}.sp.nah b{opacity:1}
.sp.da i{animation:none;inset:20px;background:radial-gradient(circle,#ffe2a8b3 0 20%,#e8c27a55 34%,transparent 64%)}.sp.da i:after{animation:none}
.sp.weist{z-index:4}.sp.weist b{opacity:1}.sp.weist i:after{inset:-15px;border-width:3px;animation-duration:1.6s}
#pfeil{position:absolute;z-index:4;top:50%;width:56px;height:76px;margin-top:-38px;border:0;background:none;opacity:0;pointer-events:none;transition:opacity .5s}#pfeil.an{opacity:1;pointer-events:auto}#pfeil svg{width:44px;height:44px;stroke:#ffdc9e;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px #000) drop-shadow(0 0 10px #ffb84c88);animation:stoss 1.3s ease-in-out infinite}#pfeil.r{right:4px}#pfeil.l{left:4px}#pfeil.l svg{transform:scaleX(-1);animation-name:stossl}@keyframes stoss{50%{transform:translateX(7px)}}@keyframes stossl{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(-1) translateX(7px)}}
/* Knöpfe über Sachen im Raum: für Tasten und Vorleseprogramme, der Finger greift hindurch */
.gf{position:absolute;left:0;top:0;width:44px;height:44px;padding:0;border:2px solid transparent;border-radius:9px;background:none;opacity:0;pointer-events:none;visibility:hidden}.gf.an{visibility:visible}.gf.an:focus-visible{opacity:1;outline:3px solid #ffdc9e;outline-offset:0}
.gf.gw{opacity:1;width:24px;height:24px;border-radius:12px;border-color:#e8c27a59;background:#140c0ee0;font:700 13px/18px Inter,sans-serif;color:#ffe9c2}
.gf.zp{opacity:1;border:0;border-radius:50%;background:radial-gradient(circle,#ffe6b0d9 0 11%,#ffcf7a66 24%,transparent 56%);animation:schimmer 2.3s ease-in-out infinite}@keyframes schimmer{0%,100%{opacity:.5}50%{opacity:1}} /* ohne transform: damit setzt der Raum sie auf die Zeigerspitzen */
/* Leiste unten: was man gerade sieht und tun kann */
#leiste{position:absolute;z-index:6;left:50%;bottom:max(14px,calc(env(safe-area-inset-bottom) + 8px));transform:translate(-50%,16px);width:min(calc(100vw - 24px),600px);padding:15px 18px 16px;border-radius:18px;border:1px solid #ffffff1f;background:#0e0809eb;box-shadow:0 14px 50px #000a;text-align:center;opacity:0;visibility:hidden;transition:opacity .35s,transform .35s,visibility .35s}#leiste.an{opacity:1;visibility:visible;transform:translate(-50%,0)}
#leiste p{margin:0;font:17px/1.42 'Special Elite',monospace;text-wrap:pretty}#leiste p.blink{animation:her .45s}.reihe{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 10px;margin-top:13px}.reihe:empty{display:none}
.haupt,.still,.wahl{min-height:48px;padding:9px 20px;border-radius:13px;font:700 16.5px/1.2 Inter,sans-serif}.haupt{border:0;color:#1d130a;background:linear-gradient(#f3d595,#d9a652);box-shadow:0 5px 22px #0009}.still{border:1px solid #e8c27a80;background:#1c1110e6;color:#f0d9a8}.wahl{min-height:46px;border:1px solid #ffffff33;background:#201417;font-weight:600;color:#f1e8d8}.wahl[aria-pressed=true]{border-color:#e8c27a;background:#3a2712;color:#ffe3ad}
.gross{min-height:54px;min-width:230px;padding:0 30px;font-size:18px}
/* Blatt: Papiere, Mappe, Tipps. Am Handy von unten, sonst rechts neben dem Bild */
#blatt{position:absolute;z-index:12;display:flex;flex-direction:column;background:#120b0cf7;border:1px solid #ffffff24;box-shadow:0 -12px 60px #000c;opacity:0;visibility:hidden;transition:opacity .3s,transform .35s,visibility .35s;left:0;right:0;bottom:0;max-height:min(74%,680px);border-radius:20px 20px 0 0;border-width:1px 0 0;transform:translateY(40px)}#blatt.an{opacity:1;visibility:visible;transform:none}
#bkopf{flex:none;display:flex;align-items:center;gap:10px;padding:12px 12px 10px 20px}#bkopf h2{flex:1;min-width:0;margin:0;font:700 21px/1.2 'Playfair Display',serif}#bkopf .rund{background:#ffffff14}
#reiter{flex:none;display:flex;gap:7px;padding:0 16px 11px;overflow-x:auto;scrollbar-width:none}#reiter:empty{display:none}#reiter button{flex:none;min-height:44px;padding:0 15px;border-radius:22px;border:1px solid #ffffff2b;background:none;font:600 15px/1 Inter,sans-serif;color:#d9cbb4}#reiter [aria-selected=true]{background:#e8c27a;border-color:#e8c27a;color:#1d130a}
#inhalt{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 16px 18px;-webkit-user-select:text;user-select:text}#bfuss{flex:none;display:flex;flex-wrap:wrap;gap:10px;padding:12px 16px max(16px,env(safe-area-inset-bottom));border-top:1px solid #ffffff17}#bfuss:empty{display:none}#bfuss>*{flex:1 1 auto}
.pap{position:relative;margin:0 auto;max-width:520px;padding:26px 24px 28px;background:#e3d3b2 url(${WURZEL}img/papier.webp) 50% 40%/150% auto;color:#2b2019;border-radius:3px;box-shadow:0 8px 30px #000a;font:400 25px/1.36 var(--hand)}.pap p{margin:0 0 .55em}.pap p:last-child{margin:0}.pap.dok{font-family:"TF Doktor",cursive;font-size:20px;line-height:2}.pap.blau{color:#25427a}.druck .pap,.druck .pap.dok{font:400 17.5px/1.55 Inter,system-ui,sans-serif}
.pap.buch{font:400 17.5px/1.5 Inter,system-ui,sans-serif}.pap h3{margin:0 0 .6em;font:700 23px/1.2 'Playfair Display',serif;text-align:center}.pap table{width:100%;border-collapse:collapse;margin-top:12px}.pap td{padding:8px 4px;border-top:1px solid #2b201940}.pap td:last-child{text-align:right;font:700 19px/1.2 Inter,system-ui,sans-serif;white-space:nowrap}
.pap canvas{display:block;width:100%;height:auto;border-radius:2px}.pap.bild{padding:0;max-width:330px}.unterschrift{margin:14px auto 0;max-width:520px;font:16px/1.45 'Special Elite',monospace;color:#dccfb8;text-align:center;text-wrap:balance}
.glas{margin:0 auto;max-width:520px;padding:44px 20px;border-radius:6px;background:radial-gradient(ellipse at 50% 45%,#8f8d88 0,#5b5a5c 46%,#232127 78%);text-align:center;font:400 46px/1 "TF Hand",cursive;color:#1b1a20}.glas span{display:inline-block;transform:scaleX(-1) rotate(2deg);font:600 46px/1 Inter,sans-serif;letter-spacing:.04em}
.schilder{list-style:none;margin:0 0 16px;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.schilder li{padding:7px 4px 8px;border:1px solid #6d4a2b;border-radius:3px;background:#d8c69f;color:#2a1a10;text-align:center;font:700 15px/1.15 'Playfair Display',serif;overflow-wrap:anywhere}.schilder small{display:block;font:italic 400 13px/1.25 'Playfair Display',serif}.zeile{margin:0 0 7px;font:600 14.5px/1.3 Inter,sans-serif;color:#d9cbb4}
.dinge{list-style:none;margin:0;padding:0;font:16.5px/1.45 Inter,sans-serif}.dinge li{display:flex;gap:14px;align-items:center;padding:11px 2px;border-top:1px solid #ffffff17}.dinge li:first-child{border:0}.dinge img{width:92px;height:auto}
.tipp{margin:0 0 14px;padding:15px 16px 16px;border-radius:14px;background:#ffffff0d;border:1px solid #ffffff17}.tipp h3{margin:0 0 8px;font:700 19px/1.25 'Playfair Display',serif}.tipp ol{margin:0 0 12px;padding:0 0 0 22px;font:16.5px/1.5 Inter,sans-serif}.tipp li{padding:3px 0}.tipp .reihe{justify-content:flex-start;margin:0}#inhalt>.klar{margin:0 0 14px;font:16px/1.5 Inter,sans-serif;color:#dccfb8}
/* Schluss */
#ende{position:absolute;inset:0;z-index:15;overflow:auto;display:grid;padding:76px 20px max(28px,env(safe-area-inset-bottom));background:linear-gradient(#0805068c,#080506e6 60%);opacity:0;visibility:hidden;transition:opacity .9s,visibility .9s}#ende.an{opacity:1;visibility:visible}#ende>div{margin:auto;width:min(600px,100%);text-align:center}
header{visibility:visible}.fertig header{visibility:hidden}
#ende h2{margin:0 0 12px;font:900 clamp(29px,6vw,44px)/1.1 'Playfair Display',serif;text-wrap:balance}#ende .bilanz{display:flex;justify-content:center;gap:28px;margin:0 0 20px;padding:0;list-style:none;font:15px/1.4 Inter,sans-serif;color:#d9cbb4}#ende .bilanz b{display:block;font:400 26px/1.2 'Special Elite',monospace;color:#f6ecd9}
#ende .pap{text-align:left;margin-bottom:22px}#ende .mehr{margin-top:28px;padding:22px 20px 24px;border-radius:18px;background:#1a1012f0;border:1px solid #e8c27a4d}#ende .mehr h3{margin:0 0 8px;font:700 25px/1.2 'Playfair Display',serif}#ende .mehr p{margin:0 0 16px;font:16.5px/1.5 Inter,sans-serif;color:#e0d3bd;text-wrap:pretty}#ende a{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}#ende .leise{margin-top:18px;font:15.5px/1.4 Inter,sans-serif;color:#d9cbb4}#ende .leise button{border:0;background:none;min-height:44px;padding:0 10px;text-decoration:underline;text-underline-offset:3px}
#ruckel,#karte,#griff,#schluss,#punkte{display:none!important}
@media (max-width:699px){#kopf{flex-direction:column;gap:0}#uhr{order:-1;margin:0;padding:0;text-align:left;display:flex;align-items:baseline;gap:9px}#uhr em{left:0;right:auto;top:0;min-width:100%;padding:3px 0 5px;background:#120a0b;box-sizing:border-box}#stand>b{display:none}#fort{margin-top:6px}#fort i{width:9px;height:9px}#uhr b{font-size:18px}}
@media (max-width:359px){header{gap:7px 6px}.rund{width:43px;height:43px}#uhr span{display:none}#fort{gap:4px}#bfuss .still,#bfuss .haupt,.wahl{padding-left:12px;padding-right:12px}.schilder li{padding:7px 2px 8px;font-size:13px}}
@media (max-width:309px){#uhr b{font-size:14.5px}#fort{gap:3px}#fort i{width:7px;height:7px}}
@media (min-width:700px),(orientation:landscape){#blatt{left:auto;top:0;right:0;bottom:0;width:min(47vw,470px);max-height:none;border-radius:18px 0 0 18px;border-width:0 0 0 1px;transform:translateX(40px)}}
@media (orientation:landscape) and (max-height:540px){header{padding-bottom:16px}#kopf{flex-direction:row}#uhr{display:block}#ziel{font-size:14px;margin-top:-4px}#hand{bottom:84px}#hinweis{bottom:18px}#laedt{padding-top:60px;padding-bottom:16px}#laedt h2{margin-bottom:8px;font-size:32px}#laedt p{margin-bottom:6px;font-size:15.5px}#laedt>div{max-width:760px}#fuss{margin-top:10px}#laedt .steuer{margin-top:8px}
#leiste{left:auto;right:max(12px,env(safe-area-inset-right));bottom:12px;width:min(290px,40vw);padding:12px 14px 13px;transform:translateY(12px)}#leiste.an{transform:none}#leiste p{font-size:15.5px;line-height:1.36}.haupt,.still,.wahl{min-height:44px;padding:7px 15px;font-size:15.5px}.reihe{margin-top:10px;gap:8px}#bkopf{padding:8px 10px 6px 16px}#bkopf h2{font-size:19px}#reiter{padding-bottom:8px}
#blatt{display:block;overflow:auto;overscroll-behavior:contain}#bkopf{position:sticky;top:0;z-index:2;background:#120b0c}#inhalt{overflow:visible}#bfuss{border-top:0;padding-top:0}}
@media (orientation:landscape) and (max-height:540px) and (min-width:740px){#ende{padding-top:22px}}
@media (min-width:1000px) and (min-height:541px){#ziel{font-size:16.5px}#leiste p{font-size:18px}.sp b{font-size:19px}.sp small{font-size:13.5px}#hinweis{bottom:44px}}
@media (prefers-reduced-motion:reduce){.sp i,.sp i:after,#pfeil svg,#hand.an,#uhr em,#ziel.an,.gf.zp,.rund.neu,#leiste p.blink{animation:none}}`;
const HAND = '<path class="ze" d="M26 34V15a5 5 0 0 1 10 0v15l11 3c4 1 6 4 5 8l-3 13H28L16 40c-3-4 2-8 6-5z"/>', MAUS = '<path class="fu" d="M59 10.500C49.500 11 44 17 44 26.500v4.500h15z"/><path class="li" d="M60 9.500c-10 0-17 6.500-17 17v19c0 10.500 7 17 17 17s17-6.500 17-17v-19c0-10.500-7-17-17-17zM60 10v21.500M43 31.500h34"/>';
const Z = { zurueck: '<path d="M15 5 8 12l7 7"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', mappe: '<path d="M3.500 7.500a2 2 0 0 1 2-2h4l2 2.300h7a2 2 0 0 1 2 2v7.700a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM7.500 12.500h9M7.500 15.500h6"/>', tipp: '<path d="M9 17.500h6M10 20.500h4M8.300 14.300a6 6 0 1 1 7.400 0c-.6.5-.9 1-.9 1.700v1.500H9.200V16c0-.7-.3-1.200-.9-1.700z"/>', ton: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path class="an" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', stumm: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', pfeil: '<path d="M9 4l8 8-8 8"/>' };
const zeichen = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${Z[n]}</svg>`, e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const HTML = () => { const k = X.k; return `<div id="h" lang="${LANG}"><canvas id="c" tabindex="-1" aria-label="${e(k.flaeche)}"></canvas><div id="vig"></div><div id="leuchten"></div>
<header><div id="kopf"><div id="stand"><b>${e(X.titel)}</b><div id="punkte"></div><div id="fort" role="img">${'<i></i>'.repeat(RATEN.length)}</div></div><div id="uhr"><b></b><span></span></div></div>
<button class="rund" id="mappe" aria-label="${e(k.mappe)}">${zeichen('mappe')}<i hidden></i></button><button class="rund" id="frag" aria-label="${e(k.tipp)}">${zeichen('tipp')}</button><button class="rund" id="tonb"></button><p id="ziel" aria-live="polite"><b>${e(k.zielT)}</b><span></span></p></header>
${FEIN ? `<button class="rand" id="dl" aria-label="${e(k.links)}">${zeichen('pfeil')}</button><button class="rand" id="dr" aria-label="${e(k.rechts)}">${zeichen('pfeil')}</button>` : ''}<button id="pfeil" aria-label="${e(k.pfeil)}">${zeichen('pfeil')}</button>
<div id="hand"><svg viewBox="${FEIN ? '24 0 72 72' : '0 0 64 64'}">${FEIN ? MAUS : HAND}</svg></div><p id="hinweis" aria-live="polite"></p>
<figure id="karte"><img id="kbild" alt=""><figcaption><small id="kneu"></small><b id="kname"></b></figcaption></figure><button id="ruckel"></button><div id="schluss"><p></p><button id="fertig"></button></div><button id="griff" tabindex="-1"></button>
<div id="leiste"><p aria-live="polite"></p><div class="reihe" id="auswahl"></div><div class="reihe" id="taten"></div></div>
<section id="blatt" tabindex="-1" aria-label=""><div id="bkopf"><h2></h2><button class="rund" id="bzu" aria-label="${e(k.zu)}">${zeichen('zu')}</button></div><div id="reiter" role="tablist"></div><div id="inhalt"></div><div id="bfuss"></div></section>
<div id="ende" role="dialog" aria-label="${e(X.titel)}"><div></div></div>
<div id="auftakt"><img src="${TATORT}orte/apotheke/gemaelde.webp" alt=""><div id="laedt"><div><h2>${e(X.titel)}</h2>${X.los.text.map((t) => `<p>${e(t)}</p>`).join('')}<div id="fuss"><p id="lt" role="status">${e(X.los.laden)}</p><div id="balken"><i></i></div></div><p class="steuer">${e(FEIN ? X.los.maus : X.los.finger)}</p></div></div></div>
<button class="rund" id="raus" aria-label="${e(k.raus)}">${zeichen('zurueck')}</button></div>`; };

/* Chrome verschluckt nach einem schnellen Wischen bis zu einer Sekunde lang jeden click, weil es noch „ausrollt“, auch wenn hier gar nichts rollt:
   pointerdown und pointerup kommen an, der click bleibt aus. Fehlt er nach dem Loslassen, lösen wir ihn selbst aus; käme er doch noch, zählt er nicht ein zweites Mal */
function tippenRetten(s) {
  let d = null, selbst = null; const nah = (a, e, w) => Math.hypot(a.x - e.clientX, a.y - e.clientY) < w;
  s.addEventListener('pointerdown', (e) => { const b = e.pointerType === 'touch' && e.isPrimary && e.target.closest && e.target.closest('button,a'); d = b ? { b, x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true);
  s.addEventListener('pointercancel', () => { d = null; }, true);
  s.addEventListener('pointerup', (e) => { const a = d; if (!a || !nah(a, e, 11) || performance.now() - a.t > 500) { d = null; return; } setTimeout(() => { if (d !== a) return; d = null; if (!a.b.isConnected || a.b.disabled) return; selbst = { x: a.x, y: a.y, t: performance.now() }; a.b.click(); }, 90); }, true);
  s.addEventListener('click', (e) => { if (!e.isTrusted) return; if (selbst && performance.now() - selbst.t < 700 && nah(selbst, e, 14)) { selbst = null; e.stopImmediatePropagation(); e.preventDefault(); return; } d = null; }, true);
}

/* ---------- Öffnen ---------- */
let auf = null, ac = null;
function tonwerk() { try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; ac = A ? new A() : null; } if (ac && ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ac = null; } return ac; }
async function starte(neu) {
  if (auf) return auf.fertig; tonwerk(); if (!X) await holeTexte(); if (auf) return auf.fertig;
  if (!kann()) { zaehl('kein 3D', LANG); return 'nicht'; }
  const alt = lies(), nurSchluss = !neu && !!alt && !!alt.ev.ende && !alt.gesehen; S = nurSchluss ? alt : neu || !alt || alt.ev.ende ? { ...frisch(), ...(alt ? { ton: alt.ton, druck: alt.druck, lehre: alt.lehre } : {}) } : alt; const fort = geloest(S) > 0 || S.ev.brief || S.ev.rezept; if (!fort) sichere(); if (!nurSchluss) zaehl(fort ? 'weitergespielt' : 'begonnen', LANG);
  const w = document.createElement('div'), html = document.documentElement, scroll = html.style.overflow, vorher = document.activeElement, z = { zu: false, raum: null }; z.fertig = new Promise((r) => { z.r = r; }); auf = z; w.id = 'tfFlucht'; w.tabIndex = 0; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', X.titel);
  const s = w.attachShadow({ mode: 'open' }); s.innerHTML = `<style>${CSS}</style>${HTML()}`; const $ = (q) => s.querySelector(q), h = $('#h'), daneben = [...document.body.children].filter((x) => !x.inert);
  document.body.append(w); html.style.overflow = 'hidden'; for (const x of daneben) x.inert = true; try { w.focus({ preventScroll: true }); } catch (e) {}
  w.addEventListener('pointerdown', () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); }); w.addEventListener('contextmenu', (e) => e.preventDefault()); w.addEventListener('dragstart', (e) => e.preventDefault());
  tippenRetten(s);
  /* Zurück-Geste des Handys: erst ein Schritt im Raum, dann hinaus auf die Seite */
  let merk = false; const merke = () => { try { history.pushState({ tfFlucht: 1 }, ''); merk = true; } catch (e) {} }; merke();
  const zurueck = () => { merk = false; if (z.raum && z.raum.stufe && z.raum.stufe()) merke(); else ende('zu'); }; addEventListener('popstate', zurueck);
  function ende(grund) {
    if (z.zu) return; z.zu = true; auf = null; sichere(); clearInterval(z.takt); clearTimeout(z.spaet); removeEventListener('popstate', zurueck); if (merk) try { history.back(); } catch (e) {}
    if (z.los) z.los(); if (z.raum) try { z.raum.halt(); } catch (e) {} html.style.overflow = scroll; for (const x of daneben) x.inert = false; w.classList.add('geht'); w.setAttribute('aria-hidden', 'true'); knopfText();
    setTimeout(() => { if (z.raum) try { z.raum.weg(); } catch (e) {} w.remove(); if (!auf && ac) ac.suspend().catch(() => {}); }, 480); try { if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); } catch (e) {} z.r(grund);
  }
  z.ende = ende; $('#raus').onclick = () => { if (!(z.raum && z.raum.stufe())) ende('zu'); }; $('#ende').onscroll = (e) => { $('#raus').style.transform = `translateY(${-e.target.scrollTop}px)`; }; // sonst läge der Pfeil auf dem Text

  /* ---------- Kleine Helfer ---------- */
  const ev = (n) => { if (S.ev[n]) return; S.ev[n] = 1; if (n === 'uhr' && !S.ev.rueck) { S.ev.rueck = 1; zaehl('Rätsel gelöst', 'rueck über uhr'); } zeig(); sichere(); if (RATEN.includes(n)) schritt(n); }, schritt = (n) => zaehl('Rätsel gelöst', n), melde = (a, b) => { if (z.raum) z.raum.melde(a, b); };
  const uhrzeit = (m, sek) => { m = ((m % 1440) + 1440) % 1440; const st = m / 60 | 0; return X.zeit.replace('{h12}', st % 12 || 12).replace('{ap}', st < 12 ? 'am' : 'pm').replace('{h}', st).replace('{m}', zwei(m % 60)); }, jetzt = () => uhrzeit(23 * 60 + minuten(S)), zeiger = (m) => { const st = (m / 60 | 0) % 12 || 12; return X.zifferblatt[st === 1 ? 1 : 0].replace('{h}', st).replace('{m}', zwei(m % 60)); };
  const kosten = () => { S.straf++; S.fehl = (S.fehl || 0) + 1; sichere(); };
  const imSatz = (k) => LANG === 'de' ? X.kraut[k] : X.kraut[k][0].toLowerCase() + X.kraut[k].slice(1), umEins = (t) => t.replace(/a las 1:/, 'a la 1:').replace(/alle 1:/, 'all’1:');
  const fuelle = (t, w) => t.replace(/\{(\w+)\}/g, (_, k) => w[k]);
  function zeig() { [...$('#fort').children].forEach((i, n) => i.classList.toggle('da', n < geloest(S))); $('#fort').setAttribute('aria-label', X.k.stand.replace('§', geloest(S))); const b = $('#tonb'); b.innerHTML = zeichen(S.ton ? 'ton' : 'stumm'); b.classList.toggle('stumm', !S.ton); b.setAttribute('aria-label', S.ton ? X.k.ton_aus : X.k.ton_an); const n = $('#mappe i'), a = papiere().length; n.textContent = a; n.hidden = !a; }
  $('#tonb').onclick = () => { S.ton = !S.ton; zeig(); sichere(); };

  /* ---------- Leiste ---------- */
  const L = $('#leiste'), LT = L.firstElementChild; let warten = 0;
  const knopf = (t, f, k = 'haupt') => { const b = el('button', k, t); b.type = 'button'; b.onclick = f; return b; };
  /* text, Knöpfe [[Beschriftung, tun, still]], Auswahl [[Beschriftung, tun, gewählt]] */
  function sage(text, taten = [], auswahl = []) { clearTimeout(warten); const fokus = L.contains(s.activeElement); if (LT.textContent !== text) { LT.textContent = text; LT.classList.remove('blink'); void LT.offsetWidth; LT.classList.add('blink'); } $('#taten').replaceChildren(...taten.map(([t, f, still]) => knopf(t, f, still ? 'still' : 'haupt'))); $('#auswahl').replaceChildren(...auswahl.map(([t, f, an]) => { const b = knopf(t, f, 'wahl'); if (an !== undefined) b.setAttribute('aria-pressed', !!an); return b; })); L.classList.add('an'); if (fokus || z.tasten) { const b = $('#taten button') || $('#auswahl button'); if (b) b.focus({ preventScroll: true }); } }
  const still = () => { clearTimeout(warten); L.classList.remove('an'); };
  const kurz = (text, ms = 5200) => { sage(text); warten = setTimeout(still, ms); }; // Bemerkung, wenn man frei im Raum steht

  /* ---------- Blatt ---------- */
  const B = $('#blatt'), I = $('#inhalt'); let blattEnde = null;
  function blatt(titel, kinder, fuss = [], dann) { B.querySelector('h2').textContent = titel; B.setAttribute('aria-label', titel); $('#reiter').replaceChildren(); I.replaceChildren(...kinder); $('#bfuss').replaceChildren(...fuss.map(([t, f, st]) => knopf(t, f, st ? 'still' : 'haupt'))); I.scrollTop = B.scrollTop = 0; B.classList.add('an'); h.classList.add('liest'); B.classList.toggle('druck', !!S.druck); blattEnde = dann || null; if (z.tasten) $('#bzu').focus({ preventScroll: true }); return { blatt: { x: B.offsetLeft, y: B.offsetTop } }; }
  function blattZu() { if (!B.classList.contains('an')) return; B.classList.remove('an'); h.classList.remove('liest'); const f = blattEnde; blattEnde = null; if (f) f(); }
  $('#bzu').onclick = blattZu;
  const absatz = (t, k = 'pap') => { const d = el('div', k); for (const a of [].concat(t).join('\n').split('\n')) d.append(el('p', '', a)); return d; }, unter = (t) => el('p', 'unterschrift', t);
  const schriftart = () => [S.druck ? X.k.hand : X.k.druck, (e) => { S.druck = !S.druck; sichere(); B.classList.toggle('druck', S.druck); e.target.textContent = S.druck ? X.k.hand : X.k.druck; }, true];
  /* Alles, was in der Mappe liegen kann */
  const SEITE = {
    brief: () => [absatz([X.brief.kopf, X.brief.vorn])], rueck: () => S.ev.rueck ? [unter(X.mappe.blau), absatz(X.brief.rueck, 'pap blau')] : [rueckbild(), unter(X.mappe.wirr)],
    rezept: () => [absatz([X.rezept.kopf, ...X.rezept.mittel, X.rezept.fuss], 'pap dok')], karte: () => [absatz(X.karte)],
    alter: () => { const g = el('div', 'glas'), t = el('span', '', X.alter); g.setAttribute('role', 'img'); g.setAttribute('aria-label', X.alter); g.append(t); return [g, unter(X.tuer.geschrieben)]; },
    buch: () => { const d = el('div', 'pap buch'), t = el('table'); d.append(el('h3', '', X.buch.titel), el('p', '', X.buch.satz), t); for (const [a, b] of X.buch.tafel) { const r = el('tr'); r.append(el('td', '', a), el('td', '', b)); t.append(r); } return [d]; },
    schilder: () => [0, 1].flatMap((r) => { const l = el('ul', 'schilder'); for (const [a, b] of SCHILDER.slice(r * 9, r * 9 + 9)) { const li = el('li'); li.append(el('small', '', a), b); l.append(li); } return [el('p', 'zeile', r ? X.mappe.unten : X.mappe.oben), l]; }),
    dabei: () => { const l = el('ul', 'dinge'), dazu = (t, bild) => { const li = el('li'); if (bild) { const i = el('img'); i.src = HIER + bild; i.alt = ''; li.append(i); } li.append(el('span', '', t)); l.append(li); }; if (S.ev.schluessel) dazu(X.mappe.schluessel, 'schluessel.webp'); if (hat(S, 'paket')) dazu(X.mappe.paket); else for (const k of KRAEUTER) if (S.kraut[k]) dazu(S.pack[k] ? fuelle(X.waage.gut, { g: S.pack[k], k: imSatz(k) }) : X.kraut[k]); return [l]; }
  };
  const papiere = () => [S.ev.brief && 'brief', S.ev.brief && 'rueck', S.ev.rezept && 'rezept', S.ev.alter && 'alter', S.ev.buch && 'buch', S.ev.karte && 'karte', S.ev.schrank && 'schilder', (S.ev.schluessel || KRAEUTER.some((k) => S.kraut[k])) && 'dabei'].filter(Boolean);
  function rueckbild() { const d = el('div', 'pap bild'), q = z.rueck, c = el('canvas'); c.width = 660; c.height = q ? Math.round(660 * q.height / q.width) : 933; if (q) c.getContext('2d').drawImage(q, 0, 0, c.width, c.height); c.setAttribute('role', 'img'); c.setAttribute('aria-label', X.mappe.wirr); d.append(c); return d; }
  let reiter = '';
  function mappe(welche) {
    const da = papiere(); if (!da.length) { blatt(X.k.mappe, [el('p', 'klar', X.mappe.leer)]); return; } const id = da.includes(welche) ? welche : da.includes(reiter) ? reiter : da[0]; reiter = id;
    blatt(X.k.mappe, SEITE[id](), ['brief', 'rueck', 'rezept', 'karte'].includes(id) && !(id === 'rueck' && !S.ev.rueck) ? [schriftart()] : []);
    const R = $('#reiter'); R.replaceChildren(...da.map((n) => { const b = knopf(X.mappe[n], () => mappe(n), ''); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', n === id); return b; })); const an = R.querySelector('[aria-selected=true]'); R.scrollLeft = Math.max(0, an.offsetLeft - R.clientWidth / 2 + an.offsetWidth / 2);
  }
  $('#mappe').onclick = () => { if (B.classList.contains('an') && $('#reiter').firstChild) blattZu(); else if (!z.raum || z.schluss) return; else { if (blattEnde) blattZu(); mappe(); } };
  const neuInMappe = (n) => { reiter = n; zeig(); const b = $('#mappe'); b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu'); };

  /* ---------- Tipps ---------- */
  const ORT = { rueck: 'n_kugel', uhr: 'n_uhr', schluessel: 'n_schrank', alter: 'n_tuer', kraut: 'n_schrank', paket: 'n_waage', brief: 'n_brief', karte: 'n_uhr', auf: 'n_tuer' }; let weise = '';
  function tippBlatt() {
    const T = X.tipp, raete = rat(S), liste = raete[0] === 'auf' ? [] : offen(S), kinder = liste.length || !raete.length ? [el('p', 'klar', liste.length ? T.p : T.keine)] : [], zeigWo = (r) => knopf(T.wo, () => { weise = ORT[r]; blattZu(); setTimeout(() => { if (weise === ORT[r]) weise = ''; }, 25000); }, 'still');
    for (const r of raete) { const d = el('div', 'tipp'); d.append(el('h3', '', T.rat[r])); if (!naheBei) { const reihe = el('div', 'reihe'); reihe.append(zeigWo(r)); d.append(reihe); } kinder.push(d); }
    for (const r of liste) { const n = S.tipps[r] || 0, [titel, ...t] = T.r[r], d = el('div', 'tipp'), reihe = el('div', 'reihe'); d.append(el('h3', '', titel)); if (n) { const o = el('ol'); t.slice(0, n).forEach((x) => o.append(el('li', '', x))); d.append(o); }
      if (n < 3) reihe.append(knopf(fuelle(T.n, { n: n + 1 }), () => { S.tipps[r] = n + 1; sichere(); zaehl('Tipp', `${r} ${n + 1}`); const y = I.scrollTop, y2 = B.scrollTop; tippBlatt(); I.scrollTop = y; B.scrollTop = y2; }, n ? 'still' : 'haupt'));
      if (n > 1 && !naheBei) reihe.append(zeigWo(r)); d.append(reihe); kinder.push(d); }
    kinder.push(el('p', 'klar', FEIN ? X.los.maus : X.los.finger)); blatt(T.h, kinder);
  }
  $('#frag').onclick = () => { if (!z.raum || z.schluss) return; if (B.classList.contains('an') && B.querySelector('h2').textContent === X.tipp.h) blattZu(); else { if (blattEnde) blattZu(); tippBlatt(); } };

  /* ---------- Was im Raum geschieht ---------- */
  let naheBei = '', gewichte = [0, 0], wahl = null, zeigerM = 0, ladeNr = -1, zuletzt = Date.now(), erinnert = 0, gelaeutet = 0;
  const T = X.tuer, W = X.waage, C = X.schrank, U = X.uhr, G = X.kugel;
  const nimmBlatt = (id, danach) => { ev(id); neuInMappe(id); blatt(X.mappe[id], SEITE[id](), [schriftart(), [X.k.einstecken, blattZu]], danach); };
  function tuer() {
    if (S.ev.ende) return sage(X.fenster.kind); S.ev.tuer = 1;
    if (!S.ev.rezept) { sage(T.ruf); setTimeout(() => { if (naheBei === 'tuer' && !S.ev.rezept) melde('zettel'); }, 2700); return; }
    if (S.ev.schluessel && hat(S, 'paket')) return sage(T.beides, [[T.auf, aufschliessen]]);
    if (!S.ev.alter) return S.ev.wer ? sage(T.wer_a, [[T.alt, frageAlter]]) : sage(T.sieht, [[T.wer, () => { S.ev.wer = 1; sichere(); sage(T.wer_a, [[T.alt, frageAlter]]); }]]);
    sage(hat(S, 'paket') ? T.paket : S.ev.schluessel ? T.schluessel : T.wartet);
  }
  function frageAlter() { sage(T.alt_a); melde('schreiben'); }
  function aufschliessen() {
    if (z.schluss) return; z.schluss = true; clearInterval(z.takt); ev('ende'); S.zeit = minuten(S); sichere(); zaehl('gelöst', `${S.zeit} Min., ${anzahlTipps(S)} Tipps`); h.classList.add('schluss'); sage(T.auf_a); melde('auf');
    const F = X.fenster, dann = (ms, f) => setTimeout(() => { if (!z.zu) f(); }, ms);
    dann(4600, () => sage(T.danke, [[X.k.weiter, () => { still(); melde('hinaus'); dann(500, () => { sage(F.geht); dann(6200, () => { melde('dunkel'); sage(F.aus, [[X.k.weiter, schlussblatt]]); }); }); }]]));
  }
  function nimm(i) {
    const k = REGEL.laden[i]; if (!k) { kosten(); return sage(i === REGEL.trug ? C.trug : C.falsch, ladenKnoepfe(i, true)); }
    S.kraut[k] = 1; sichere(); neuInMappe('dabei'); const alle = hat(S, 'kraut'); if (alle) schritt('kraut'); zeig(); sage((alle ? C.alle : C.hat).replace('§', X.kraut[k]), ladenKnoepfe(i));
  }
  const ladenKnoepfe = (i, ohne) => { const k = REGEL.laden[i], l = []; if (S.ev.rezept && !(k && S.kraut[k]) && !hat(S, 'kraut') && !ohne) l.push([C.nimm, () => nimm(i)]); if (S.ev.karte && !S.ev.schluessel) l.push([C.greif, () => greif(i), l.length > 0]); l.push([C.zu, () => melde('zuschieben'), true]); return l; };
  function greif(i) { if (i !== REGEL.lade) { kosten(); return sage(C.leer, ladenKnoepfe(i).filter(([t]) => t !== C.greif)); } melde('schluessel'); sage(C.da, [[C.ein, () => { ev('schluessel'); melde('schluessel', false); neuInMappe('dabei'); sage(C.hab, ladenKnoepfe(i)); }]]); }
  function waage() {
    const da = KRAEUTER.filter((k) => S.kraut[k] && !S.pack[k]); if (hat(S, 'paket')) return sage(W.voll); if (!da.length) return sage(W.leer); if (!da.includes(wahl)) wahl = da.length === 1 ? da[0] : null;
    const chips = da.map((k) => [X.krautk[k], () => { wahl = k; melde('leer'); waage(); }, k === wahl]); sage(wahl ? W.stell.replace('§', X.kraut[wahl]) : W.wahl, wahl ? [[W.wiegen, abwiegen]] : [], chips);
  }
  function abwiegen() { const [r, l] = gewichte; if (r <= l) return sage(W.geht_nicht, [[W.wiegen, abwiegen]], chipsNochmal()); $('#taten').replaceChildren(); melde('schuetten', +Object.keys(REGEL.laden).find((i) => REGEL.laden[i] === wahl)); }
  const chipsNochmal = () => KRAEUTER.filter((k) => S.kraut[k] && !S.pack[k]).map((k) => [X.krautk[k], () => { wahl = k; melde('leer'); waage(); }, k === wahl]);
  function gewogen(g) { const k = wahl, zurueckInsGlas = [W.aus, () => { melde('leer'); waage(); }, true]; if (!k) return;
    sage(fuelle(W.da, { g, k: imSatz(k) }), [[W.ein, () => {
      if (!S.ev.alter) return sage(W.alter, [zurueckInsGlas]); // auch wer richtig rät, braucht erst das Alter
      if (g === soll(k)) { S.pack[k] = g; sichere(); melde('leer'); wahl = null; zeig(); const fertig = hat(S, 'paket'); if (fertig) { schritt('paket'); neuInMappe('dabei'); } sage(fertig ? W.fertig : fuelle(W.gut, { g, k: imSatz(k) }), [], fertig ? [] : chipsNochmal()); return; }
      kosten(); sage(g === REGEL.erwachsen[k] ? W.erw : g > soll(k) ? W.viel : W.wenig, [zurueckInsGlas]); }], zurueckInsGlas]); }
  const papierwahl = () => sage(G.was, [], [[X.mappe.brief, () => sage(G.vorn, [[G.halten, papierwahl, true]])], [X.mappe.rueck, () => { melde('dahinter'); sage(G.schieb); }], ...['rezept', 'karte'].filter((n) => S.ev[n]).map((n) => [X.mappe[n], () => sage(G.gleich, [[G.halten, papierwahl, true]])])]);
  const uhrLeiste = () => S.ev.uhr ? S.ev.karte ? sage(fuelle(U.laeuft, { z: zeiger(zeigerM) })) : (melde('schwenk', 'ablage'), sage(U.zettel, [[X.k.lies, nimmKarte]])) : sage(fuelle(U.steht, { z: zeiger(zeigerM) }), [[U.stoss, () => melde('anstossen')]]);
  const nimmKarte = () => nimmBlatt('karte', () => { if (naheBei === 'uhr') { melde('schwenk', null); sage(fuelle(U.laeuft, { z: zeiger(630) })); } });
  /* Der Raum meldet, was die Hände tun */
  const MELD = {
    rein() { if (S.ev.ende) return; setTimeout(() => { if (!z.zu) { melde('laeuten', S.ev.tuer ? .6 : 1); gelaeutet = Date.now(); } }, 2100); },
    tuer, zettel() { if (naheBei === 'tuer') sage(T.zettel, [[X.k.nimm, () => nimmBlatt('rezept', () => { if (naheBei === 'tuer') { melde('schwenk', null); tuer(); } })]]); },
    geschrieben() { S.ev.gelesen = 1; if (naheBei === 'tuer') sage(T.geschrieben, [[X.k.abschreiben, () => { ev('alter'); neuInMappe('alter'); tuer(); }]]); else { ev('alter'); neuInMappe('alter'); } },
    fenster() { if (!z.schluss) sage(S.ev.wer ? X.fenster.kind : X.fenster.nebel); },
    kugel() { sage(G.sieht, S.ev.brief && !S.ev.rueck ? [[G.halten, papierwahl]] : []); },
    gelesen() { sage(G.fertig, [[X.k.abschreiben, () => { ev('rueck'); nimmBlatt('rueck', () => melde('weg')); }]]); },
    zeiger(m) { zeigerM = m; if (S.ev.uhr) return uhrLeiste(); const t = fuelle(L.classList.contains('an') ? U.zeigt : U.steht, { z: zeiger(m) }), neu = !L.classList.contains('an') || !$('#taten').firstChild; if (neu) sage(t, [[U.stoss, () => melde('anstossen')]]); else LT.textContent = t; },
    uhr(m) { zeigerM = m; if (m === REGEL.uhr) { ev('uhr'); sage(U.geht); return true; } kosten(); sage(fuelle(U.falsch, { z: zeiger(m) }), [[U.stoss, () => melde('anstossen')]]); return false; },
    karte() { if (naheBei === 'uhr') sage(U.zettel, [[X.k.lies, nimmKarte]]); },
    schrank() { S.ev.schrank = 1; sichere(); zeig(); sage(C.sieht); }, lade(i) { ladeNr = i; sage(C.inhalt[i], ladenKnoepfe(i)); }, zu() { sage(C.sieht); },
    waage(g) { gewichte = g; waage(); }, gewicht(g) { gewichte = g; if (naheBei === 'waage') waage(); }, gewogen
  };
  const f = { x: { ...X, schilder: SCHILDER }, hat: (n) => hat(S, n), meld: (was, wert) => { zuletzt = Date.now(); erinnert = 0; return MELD[was] ? MELD[was](wert) : undefined; }, taten: (x) => { if (!x) still(); }, ziel: () => X.ziel[zielVon(S)] || '',
    rueckbild: (c) => { z.rueck = c; }, nah: (id) => { naheBei = id; if (id) weise = ''; }, ruf: () => weise || (!S.ev.rezept ? 'n_tuer' : !S.ev.brief ? 'n_brief' : S.ev.schluessel && hat(S, 'paket') ? 'n_tuer' : ''),
    /* freie Ränder für den Blick aus der Nähe: Kopfzeile oben, Leiste unten oder rechts, am Rechner auch das Blatt */
    rand: () => { const k = $('#ziel').getBoundingClientRect(), l = L.getBoundingClientRect(), b = B.classList.contains('an') && B.offsetLeft > innerWidth * .34 ? innerWidth - B.offsetLeft : 0, quer = innerWidth > innerHeight && innerHeight < 541, an = L.classList.contains('an'); return { o: Math.max(64, Math.min(innerHeight * .3, k.bottom + 4)), u: quer ? 12 : (an ? innerHeight - l.top : 90) + 12, l: 14, r: Math.max(b, quer ? innerWidth - l.left : 0) + 14 }; } };
  const O = X.orte, o = { lang: LANG, f, spuren: [], extras: ['n_tuer', 'n_waage', 'n_kugel', 'n_schrank', 'n_uhr', 'n_fenster', 'n_brief', 'n_buch'].map((id) => ({ id, l: O[id][0], tun: O[id][1], lab: O[id][0], tat: id !== 'n_brief' && id !== 'n_buch' })), kosten: '', da: () => [], untersuche: () => ({}),
    extra(id) {
      if (id === 'n_buch') { ev('buch'); neuInMappe('buch'); return blatt(X.mappe.buch, SEITE.buch(), [[X.k.einstecken, blattZu]]); }
      const seite = (hinten) => blatt(X.mappe[hinten ? 'rueck' : 'brief'], SEITE[hinten ? 'rueck' : 'brief'](), [[X.k.umdrehen, () => seite(!hinten), true], ...(hinten ? [] : [schriftart()]), [X.k.einstecken, blattZu]], () => { ev('brief'); neuInMappe(hinten ? 'rueck' : 'brief'); }); return seite(false);
    },
    extraDa: (id) => id === 'n_buch' ? !!S.ev.buch : false, blatt: () => B.classList.contains('an'), blattZu, blattOrt: () => ({ x: B.offsetLeft, y: B.offsetTop }),
    uhr: () => ({ t: jetzt(), r: (n => n === 1 ? X.k.tipps1 : n ? X.k.tippsn.replace('§', n) : '')(anzahlTipps(S)), n: S.straf, p: 0, k: '', m: 1380, nacht: true }), minus: (n) => '+' + n + X.k.min, ton: () => S.ton ? { a: .85, f: .9 } : { a: 0, f: 0 }, redet: () => false, ruht: () => false, schon: () => false, geschehen() {},
    neuling: () => !S.lehre, gelernt() { S.lehre = 1; sichere(); }, hilfe: { auf: () => false, zu() {} }, zu: () => z.zu, raus: () => ende('zu'), verloren: () => ende('fehler'),
    bereit: () => new Promise((r) => { z.los = r; const b = knopf(fort ? X.los.weiter : X.los.an, () => { S.lehre = S.lehre || 0; r(); }, 'haupt gross'); $('#fuss').replaceChildren(b); if (fort) { const n = knopf(X.los.neu, () => { ende('neu'); setTimeout(() => starte(true), 520); }, 'still'); $('#fuss').append(n); } try { b.focus({ preventScroll: true }); } catch (e) {} }) };
  const t = { ...X.hinweis, ziel: '', raus: X.k.raus, zurueck: X.k.zurueck, stand: () => '', fertigLab: (l) => l, unterLab: (l) => l, tippBoden: '', klickBoden: '' };
  w.addEventListener('keydown', () => { z.tasten = true; }, true); w.addEventListener('pointerdown', () => { z.tasten = false; }, true);

  /* ---------- Zeit: Es zählt nur, solange der Raum offen und zu sehen ist ---------- */
  z.takt = setInterval(() => { if (z.zu || document.hidden || !z.raum || !h.classList.contains('frei') || z.schluss) return; S.sek++; if (S.sek % 10 === 0) sichere(); const still0 = Date.now() - zuletzt;
    if (!S.ev.tuer && gelaeutet && Date.now() - gelaeutet > 42000 && gelaeutet !== 1 && (z.nochmal = (z.nochmal || 0) + 1) <= 3) { gelaeutet = Date.now(); melde('laeuten', .8); }
    if (still0 > 240000 && !erinnert && !naheBei && !o.blatt() && (offen(S).length || rat(S).length)) { erinnert = 1; kurz(X.tipp.steckt, 9000); const b = $('#frag'); b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu'); } }, 1000);

  /* ---------- Schluss ---------- */
  function schlussblatt() {
    still(); const E = X.ende, D = $('#ende>div'), n = anzahlTipps(S), zeit = uhrzeit(23 * 60 + S.zeit), b = el('ul', 'bilanz'); [[fuelle(E.minuten, { n: Math.floor(S.sek / 60) + ':' + zwei(Math.floor(S.sek % 60)) }), 0], [n, 1], [S.straf, 2]].forEach(([w, i]) => { const li = el('li'); li.append(el('b', '', w), E.bilanz[i]); b.append(li); });
    const teil = el('div', 'reihe'), melden = el('p', 'unterschrift'); melden.setAttribute('role', 'status'); const text = umEins(fuelle(E.teiltext, { z: zeit, t: n ? n === 1 ? E.tipps1 : fuelle(E.tippsn, { n }) : E.tipps0 })), url = location.origin + location.pathname;
    teil.append(knopf(E.teilen, async () => { zaehl('geteilt', LANG); try { if (navigator.share && !FEIN) { await navigator.share({ text, url }); return; } await navigator.clipboard.writeText(`${text} ${url}`); melden.textContent = E.kopiert; } catch (e) { if (e && e.name === 'AbortError') return; melden.textContent = `${text} ${url}`; } }, 'still'));
    const m = el('div', 'mehr'), r = el('div', 'reihe'), a = el('a', 'haupt', E.mehr), g = el('a', 'still', E.store), d = document.querySelector('[data-flucht]'); a.href = d.dataset.spiel; g.href = d.dataset.store; g.target = '_blank'; g.rel = 'noopener'; a.onclick = () => zaehl('zu Akt I', LANG); g.onclick = () => zaehl('zu Google Play', LANG); r.append(a, g); m.append(el('h3', '', E.mehr_h), el('p', '', E.mehr_p), r);
    const l = el('p', 'leise'); l.append(knopf(E.nochmal, () => { ende('neu'); setTimeout(() => starte(true), 520); }, ''), knopf(E.raus, () => ende('zu'), '')); S.gesehen = 1; sichere(); D.replaceChildren(unter(E.anhaenger), absatz(E.zettel), el('h2', '', umEins(fuelle(E.h, { z: zeit }))), b, teil, melden, m, l); $('#ende').classList.add('an'); h.classList.add('fertig'); if (z.tasten) teil.firstChild.focus({ preventScroll: true });
  }

  /* ---------- Raum holen und bauen ---------- */
  if (nurSchluss) { z.schluss = true; h.classList.add('schluss'); zeig(); schlussblatt(); return z.fertig; }
  zeig(); const balken = $('#balken i'); balken.style.transition = 'width 9s cubic-bezier(.1,.6,.3,1)'; requestAnimationFrame(() => requestAnimationFrame(() => { if (!balken.dataset.echt) balken.style.width = '10%'; }));
  const fortschritt = (x) => { if (z.zu || !balken.isConnected) return; balken.dataset.echt = '1'; balken.style.transition = ''; balken.style.width = Math.min(99, Math.round(10 + x * .9)) + '%'; };
  Promise.all([holeModul(), holeSchriften()]).then(([m]) => m.laden('nachtglocke', klein(), fortschritt).then((d) => { if (z.zu) return null; balken.style.width = '100%'; return m.bauen(s, o, d, ac, t); })).then((r) => { if (!r) return; z.raum = r; if (z.zu) { r.halt(); r.weg(); } })
    .catch((e) => { if (z.zu) return; console.warn('Nachtglocke:', e); zaehl('Fehler', String(e && e.message).slice(0, 80)); ende('fehler'); });
  return z.fertig;
}

/* ---------- Knöpfe auf der Seite ---------- */
const KNOEPFE = [...document.querySelectorAll('[data-flucht]')], meldung = document.querySelector('[data-flucht-meldung]');
/* Meldung immer unter dem Knopf, der gedrückt wurde */
const sage = (b, text, ...mehr) => { if (!meldung) return; (b.closest('.tknopf') || b).after(meldung); meldung.replaceChildren(text, ...mehr); meldung.hidden = false; };
/* Ohne 3D: weiter zum Hotel oder noch einmal versuchen */
const ohne3d = (b) => { const r = document.createElement('span'), a = document.createElement('a'), n = document.createElement('button'); r.className = 'fwahl'; a.href = b.dataset.hotel || KNOEPFE[0].dataset.hotel; a.textContent = X.los.hotel; a.onclick = () => zaehl('ohne 3D zum Hotel', LANG); n.type = 'button'; n.textContent = X.los.nochmal; n.onclick = () => b.click(); r.append(a, n); return r; };
function knopfText() { const alt = lies(), an = alt && (alt.ev.ende ? !alt.gesehen : geloest(alt) > 0 || alt.ev.brief || alt.ev.rezept); for (const b of KNOEPFE) if (b.dataset.weiter) b.textContent = an ? b.dataset.weiter : b.dataset.flucht; }
for (const b of KNOEPFE) { b.addEventListener('click', () => { if (meldung) meldung.hidden = true; b.disabled = true; starte().then((r) => { if (r === 'nicht' || r === 'fehler') r === 'nicht' ? sage(b, X.los.nicht, ohne3d(b)) : sage(b, X.los.fehler); }).catch(() => sage(b, meldung && meldung.dataset.netz)).finally(() => { b.disabled = false; }); setTimeout(() => { b.disabled = false; }, 1500); }); b.addEventListener('pointerenter', () => { holeTexte().catch(() => {}); if (kann()) holeModul().catch(() => {}); }, { once: true }); }
knopfText();

/* ---------- Seite: Nebel hinter der Türscheibe ---------- */
const RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches, tuerbild = document.querySelector('.fbild img'), glas = document.querySelector('.fglas');
if (tuerbild && glas && !RUHIG) {
  /* Scheibe im Bild (x, y, Breite, Höhe in Anteilen), quer und hochkant; das Bild füllt sein Feld wie object-fit: cover */
  const SCHEIBE = { q: [.484, .083, .318, .836, 1, .4], h: [.115, 0, .773, .576, .5, 0] };
  const lege = () => {
    const B = tuerbild.clientWidth, H = tuerbild.clientHeight, b = tuerbild.naturalWidth, h = tuerbild.naturalHeight; if (!b || !B) return;
    const [x, y, w, k, px, py] = SCHEIBE[b > h ? 'q' : 'h'], m = Math.max(B / b, H / h);
    Object.assign(glas.style, { left: `${(B - b * m) * px + x * b * m}px`, top: `${(H - h * m) * py + y * h * m}px`, width: `${w * b * m}px`, height: `${k * h * m}px` }); glas.classList.add('an');
  };
  if (tuerbild.complete) lege(); tuerbild.addEventListener('load', lege); new ResizeObserver(lege).observe(tuerbild);
}

/* ---------- Seite: Rundblick ziehen, dazu einmal langsam von der Theke zur Tür ---------- */
const schau = document.querySelector('.fschau');
if (schau) {
  const streif = schau.firstElementChild, mitte = (x) => Math.max(0, Math.min(streif.offsetWidth - schau.clientWidth, streif.offsetWidth * x - schau.clientWidth / 2)), TUER = .385, THEKE = innerWidth < 700 ? .835 : .78;
  let lauf = 0, frei = false, griff = 0;
  /* Während der Fahrt liegt der Streifen per transform verschoben (ruhiger als ganze Bildpunkte), danach zählt wieder nur scrollLeft */
  const halt = () => { if (!lauf) return; cancelAnimationFrame(lauf); lauf = 0; const dx = new DOMMatrixReadOnly(getComputedStyle(streif).transform).m41; streif.style.transform = ''; schau.scrollLeft -= dx; };
  const fahr = () => { const weg = mitte(THEKE) - mitte(TUER), t0 = performance.now(), dauer = 11000; schau.scrollLeft = mitte(TUER); const bild = (t) => { const p = Math.min(1, (t - t0) / dauer), g = p * p * (3 - 2 * p); streif.style.transform = `translate3d(${-(1 - g) * weg}px,0,0)`; if (p < 1) lauf = requestAnimationFrame(bild); else { lauf = 0; streif.style.transform = ''; } }; bild(t0); };
  const anfang = () => { if (!frei && !lauf) schau.scrollLeft = mitte(RUHIG ? TUER : THEKE); };
  let breit = 0; new ResizeObserver(() => { if (schau.clientWidth === breit) return; breit = schau.clientWidth; halt(); anfang(); }).observe(schau);
  const los = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; los.disconnect(); if (!frei && !RUHIG) { frei = true; fahr(); } }, { threshold: .55 }); los.observe(schau);
  const greif = () => { frei = true; griff++; halt(); }; for (const n of ['pointerdown', 'touchstart', 'wheel', 'keydown']) schau.addEventListener(n, greif, { passive: true });
  schau.addEventListener('keydown', (e) => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!s) return; e.preventDefault(); schau.scrollBy({ left: s * schau.clientWidth * .4, behavior: RUHIG ? 'auto' : 'smooth' }); });
  /* Maus: ziehen und auslaufen lassen; Finger scrollen von selbst */
  let maus = null; schau.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; maus = { x: e.clientX, s: schau.scrollLeft, v: 0, t: e.timeStamp }; schau.setPointerCapture(e.pointerId); schau.classList.add('zieht'); });
  schau.addEventListener('pointermove', (e) => { if (!maus) return; const vor = schau.scrollLeft; schau.scrollLeft = maus.s - (e.clientX - maus.x); const dt = Math.max(1, e.timeStamp - maus.t); maus.v = maus.v * .6 + (schau.scrollLeft - vor) / dt * .4; maus.t = e.timeStamp; });
  const lass = (e) => { if (!maus) return; let v = e.timeStamp - maus.t > 90 ? 0 : maus.v * 16; maus = null; schau.classList.remove('zieht'); if (RUHIG) return; const g = griff, aus = () => { if (g !== griff || Math.abs(v) < .4) return; schau.scrollLeft += v; v *= .94; requestAnimationFrame(aus); }; aus(); };
  schau.addEventListener('pointerup', lass); schau.addEventListener('pointercancel', lass);
}
window.tfFlucht = { kann, starte, zu: () => { if (auf) auf.ende('zu'); }, get __() { return auf && { raum: auf.raum && auf.raum.__, melde: (a, b) => auf.raum.melde(a, b), S, z: auf }; } };
})();
