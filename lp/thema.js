/* Themenseiten: Hörproben mit Mitlesen, Abstimmung zu zweit, Regler der Druckfassungen */
(() => {
'use strict';
/* Hörproben: immer nur eine Stimme. Der Text wird Wort für Wort hell; die Länge des Wortes bestimmt, wie lange es dauert. */
let laeuft = null;
document.querySelectorAll('.hoer').forEach(b => {
  const box = b.closest('.stimme'), text = box && box.querySelector('.mitlesen'), lbl = b.querySelector('.hl');
  let ton = null, W = [], halt = [];
  if (text){
    const w = text.textContent.trim().split(/ /); text.textContent = ''; let s = 0;
    W = w.map((x, i) => { const el = document.createElement('i'); el.textContent = x; text.append(el, i < w.length - 1 ? ' ' : ''); s += x.length + 1 + (/[.!?,:]$/.test(x) ? 7 : 0); halt.push(s); return el; });
    halt = halt.map(h => h / s);
  }
  const zeige = an => { b.classList.toggle('an', an); b.setAttribute('aria-pressed', an); if (lbl) lbl.textContent = an ? b.dataset.an : b.dataset.aus; if (box) box.classList.toggle('spricht', an || !!(ton && ton.currentTime > 0 && !ton.ended)); };
  const lies = () => { if (!ton || ton.paused) return; const p = ton.currentTime / (ton.duration || 1) + .02; W.forEach((el, i) => el.classList.toggle('da', (i ? halt[i - 1] : 0) <= p)); requestAnimationFrame(lies); };
  b.addEventListener('click', () => {
    if (!ton){
      ton = new Audio(b.dataset.ton);
      ton.addEventListener('play', () => { zeige(true); lies(); });
      ton.addEventListener('pause', () => zeige(false));
      ton.addEventListener('ended', () => { ton.currentTime = 0; zeige(false); if (box) box.classList.remove('spricht'); });
      ton.addEventListener('error', () => zeige(false));
    }
    if (!ton.paused) return ton.pause();
    if (laeuft && laeuft !== ton) laeuft.pause();
    laeuft = ton; ton.play().catch(() => zeige(false));
  });
});

/* Zu zweit: Jeder tippt verdeckt, erst danach steht das Ergebnis da */
const T = document.querySelector('.ptisch');
if (T){
  const P = [...T.querySelectorAll('.platzp')], U = T.querySelector('.urteil'), satz = U.querySelector('p'), knopf = U.querySelector('span'), wahl = [null, null];
  P.forEach((f, i) => f.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    wahl[i] = b.dataset.w; f.querySelectorAll('button').forEach(x => { x.hidden = true; }); f.querySelector('.fertig').hidden = false;
    if (wahl[0] && wahl[1]){ satz.textContent = T.dataset[wahl[0] === wahl[1] ? wahl[0] + wahl[0] : 'ez']; knopf.hidden = false; }
    else { const n = P[1 - i].querySelector('button'); if (n && b.matches(':focus-visible')) n.focus(); }
  })));
  U.querySelector('[data-neu]').addEventListener('click', () => { wahl[0] = wahl[1] = null; satz.textContent = ''; knopf.hidden = true;
    P.forEach(f => { f.querySelectorAll('button').forEach(x => { x.hidden = false; }); f.querySelector('.fertig').hidden = true; }); });
}

/* Ausdrucken: Regler legt die tintensparende Fassung über die Prachtfassung */
const r = document.querySelector('.rb input');
if (r){ const s = () => r.parentElement.style.setProperty('--s', r.value + '%'); r.addEventListener('input', s); s(); }
})();
