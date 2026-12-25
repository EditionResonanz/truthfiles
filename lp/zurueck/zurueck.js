/* Truth Files · Zurück-Taste und Zurück-Geste im Spiel (zurueck.js), Fall 1 bis 3
   Zurück schließt zuerst, was gerade offen ist, genau wie der Knopf im Spiel: Blatt, Kaufblatt, Verhör, dann die Akte (weiter ins Archiv).
   Erst danach führt es aus dem Spiel. Läuft eine Szene, passiert nichts: Wer beim Ziehen an den Rand gerät, soll sie nicht verlieren.
   Nur Bedienung: Regeln, Uhr und Spielstand bleiben, wie sie sind. Fehlt die Datei, führt Zurück wie bisher aus dem Spiel.

   Für jede offene Ansicht liegt ein eigener Eintrag im Verlauf (state.tfz = 1, 2, 3 …). Er entsteht erst mit einer Berührung,
   denn Chrome überspringt Einträge, die eine Seite ohne Zutun des Nutzers anlegt.
   Der begehbare Raum (tatort.js) hat seinen eigenen Eintrag und schließt sich selbst. */
(() => {
'use strict';
if (window.tfZurueck) return;
const $ = s => document.querySelector(s), an = s => { const e = $(s); return !!e && e.classList.contains('on'); };
const stufe = () => (history.state && history.state.tfz) || 0, raum = () => !!(history.state && history.state.tfTatort);
let ist = stufe(), raus = false;

/* Was liegt in der Bildmitte? Eine Bühne, die das Spiel selbst über alles legt, steht direkt im body */
function oben() {
  let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  while (e && e.parentElement && e.parentElement !== document.body) e = e.parentElement;
  return e && e.parentElement === document.body ? e : null;
}
const BEKANNT = '.scr,#sheet,#tonSh,#chat,.tfk';
const fremd = () => { const e = oben(); return e && !e.matches(BEKANNT) && !e.querySelector('.scr') && getComputedStyle(e).position === 'fixed' ? e : null; };
const szene = () => ['#show', '#film', '#chap'].some(an);
const tiefe = () => (an('#case') ? 1 : 0) + ['#chat', '#sheet', '#tonSh'].filter(an).length + ($('.tfk') ? 1 : 0) + (fremd() || szene() ? 1 : 0);

function merken() { if (raum() || raus) return; ist = stufe(); if (ist < tiefe()) try { history.pushState({ tfz: ++ist }, ''); } catch (e) {} }

/* true = es war etwas offen (geschlossen oder absichtlich stehen gelassen) */
function schliessen() {
  const k = $('.tfk'); if (k) { const b = k.querySelector('.sp'); if (b) b.click(); return true; }
  if (an('#tonSh')) { $('#tonSh').click(); return true; }
  const f = fremd();
  if (f && !szene()) { const b = [...f.querySelectorAll('[data-close],.x')].find(x => x.offsetParent !== null); if (b) b.click(); return true; }
  if (szene()) return true;
  if (an('#sheet')) { const b = $('#sheet [data-close]'); (b || $('#sheet')).click(); return true; }
  if (an('#chat')) { $('#chBack').click(); return true; }
  if (an('#case')) { $('#backBtn').click(); return true; }
  return false;
}

addEventListener('popstate', () => {
  const n = stufe(); if (raum()) return;
  if (raus) { raus = false; if (!n) history.back(); return; }
  if (n >= ist) { ist = n; return; }          // vorwärts, oder der begehbare Raum hat seinen eigenen Eintrag weggenommen
  ist = n;
  if (schliessen()) return void setTimeout(merken, 60);
  if (n) { raus = true; history.go(-n); } else history.back();
});
/* Erst handelt das Spiel, dann zählen wir nach. Manche Ansichten öffnen sich etwas später */
const nach = () => { setTimeout(merken, 0); setTimeout(merken, 700); };
for (const t of ['click', 'pointerup', 'keyup']) addEventListener(t, nach, { capture: true, passive: true });
window.tfZurueck = { merken, tiefe };
})();
