/* Krimiabend planen: Einladung mitschreiben, teilen oder kopieren. Es wird nichts gespeichert und nichts gesendet. */
(() => {
'use strict';
const F = document.getElementById('aform'); if (!F) return;
const T = JSON.parse(document.getElementById('abend-daten').textContent), K = document.querySelector('.akarte'), meld = document.querySelector('.ameld');
const l = document.documentElement.lang, zwei = n => String(n).padStart(2, '0'), feld = n => K.querySelector(`[data-f="${n}"]`);
const lies = d => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
const heute = new Date(), sa = new Date(heute); sa.setDate(heute.getDate() + ((6 - heute.getDay() + 7) % 7 || 7));
F.tag.min = lies(heute); if (!F.tag.value) F.tag.value = lies(sa);
const uhr = d => new Intl.DateTimeFormat(l, {hour: 'numeric', minute: '2-digit'}).format(d);
let text = '';
const schreib = () => {
  const [j, m, t] = (F.tag.value || lies(sa)).split('-').map(Number), [h, min] = (F.zeit.value || '20:00').split(':').map(Number);
  const start = new Date(j, m - 1, t, h, min), plus = x => uhr(new Date(+start + x * 60000)), fall = F.querySelector('[name=fall]:checked');
  const w = {
    wann: T.wann_s.replace('{tag}', new Intl.DateTimeFormat(l, {weekday: 'long', day: 'numeric', month: 'long'}).format(start)).replace('{zeit}', uhr(start)),
    wo: F.ort.value.trim() || T.ort,
    fall: fall.dataset.name,
    ende: T.ende_s.replace('{a}', plus(90)).replace('{b}', plus(150)),
    mit: T.mit_s
  };
  for (const k in w) feld(k).textContent = w[k];
  const b = K.querySelector('img'), src = fall.nextElementSibling.getAttribute('src'); if (b.getAttribute('src') !== src) b.src = src;
  text = [T.titel, '', ...['wann', 'wo', 'fall', 'ende', 'mit'].map(k => `${T[k]}${l === "fr" ? " :" : ":"} ${w[k]}`), '', T.satz, T.link].join('\n');
};
F.addEventListener('input', () => { schreib(); meld.textContent = ''; });
F.addEventListener('submit', e => e.preventDefault());
const kopier = async () => {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return; }
  meld.textContent = T.kopiert;
};
document.querySelector('[data-a=kopier]').addEventListener('click', kopier);
const teil = document.querySelector('[data-a=teil]');
if (navigator.share){ teil.hidden = false; teil.addEventListener('click', () => navigator.share({title: T.titel, text}).catch(e => { if (e.name !== 'AbortError') kopier(); })); }
schreib();
})();
