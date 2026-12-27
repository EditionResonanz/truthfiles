/* Testermittler: Bewerbung und Fragebogen (tools/tester_seiten.py). Prüft die Pflichtangaben, macht aus den Antworten einen lesbaren Text
   und schickt ihn wie das Kontaktformular an die Kasse: POST /kontakt -> tf-post/kontakt.php -> post@truthfiles.app. */
(() => {
  'use strict';
  const KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev';
  const f = document.querySelector('[data-tbogen]'); if (!f) return;
  const T = JSON.parse(f.dataset.t), m = f.querySelector('.meldung'), b = f.querySelector('[data-senden]'), mail = f.querySelector('[type=email]');
  const falsch = (el, t) => { el.setAttribute('aria-invalid', 'true'); m.textContent = t; el.focus(); };
  const zitat = f.querySelector('[data-zitat]');
  if (zitat) zitat.addEventListener('change', () => { f.querySelector('.zname').hidden = !zitat.checked; });
  f.addEventListener('input', () => { f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); m.textContent = ''; });
  const antwort = g => [...g.querySelectorAll('input:not([type=radio]):not([type=checkbox]),select,textarea,:checked:not(option)')]
    .map(x => x.type === 'checkbox' && x.value === 'on' ? 'ja' : x.value.trim()).filter(Boolean).join(', ');

  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (b.disabled) return;
    m.textContent = '';
    const zeilen = [];
    for (const g of f.querySelectorAll('[data-frage]')) {
      if (g.closest('[hidden]')) continue;
      const w = antwort(g);
      if (!w && g.hasAttribute('data-pflicht')) {
        const el = g.querySelector('input,select');
        return falsch(el, el.type === 'email' ? T.mail : el.type === 'checkbox' && el.value === 'on' ? T.alt16 : T.fehlt + g.dataset.frage);
      }
      zeilen.push(g.dataset.frage + '\n' + (w || '-'));
    }
    const email = mail.value.trim();
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(email)) return falsch(mail, T.mail);
    const text = '[' + f.dataset.tbogen + ' ' + document.documentElement.lang + ']\n\n' + zeilen.join('\n\n');
    if (text.length > 5000) { m.textContent = T.lang; return; }

    b.disabled = true; m.textContent = T.wartet;
    // Das Skript auf dem Webspace verwirft alles, was unter 4 Sekunden nach dem Laden kommt (Roboter).
    const rest = 4500 - performance.now(); if (rest > 0) await new Promise(r => setTimeout(r, rest));
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 30000);
    let r = '', status = 0;
    try {
      const a = await fetch(KASSE + '/kontakt', { method: 'POST', signal: ab.signal, headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ a: 'senden', art: 'sonst', name: '', email, text, l: document.documentElement.lang, t: String(Math.round(performance.now())), hp: f.elements.tf_hz.value }).toString() });
      status = a.status; r = (await a.json()).r;
    } catch (e) {}
    clearTimeout(uhr); b.disabled = false;
    if (r === 'adresse') return falsch(mail, T.mail);
    if (r !== 'ok') {
      m.textContent = r === 'links' ? T.links : r === 'lang' ? T.lang : r === 'alt' ? T.alt : (r === 'grenze' || r === 'zu_oft' || status === 429) ? T.grenze : T.stoerung;
      return;
    }
    m.textContent = '';
    f.querySelector('.felder').hidden = true;
    const d = f.querySelector('.fertig'); d.hidden = false;
    const h = d.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true });
    f.scrollIntoView({ block: 'center' });
  });
})();
