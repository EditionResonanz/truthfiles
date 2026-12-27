/* Widerruf in zwei Schritten (§ 356a BGB): 1. Angaben, 2. „Widerruf bestätigen“. Ohne Anmeldung, ohne Frage nach dem Grund.
   Die Texte stehen in der Seite (data-…), hier nur der Ablauf. */
(() => {
  const KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev';
  const el = document.querySelector('[data-widerruf]'); if (!el) return;
  const q = s => el.querySelector(s), T = JSON.parse(q('script[type="application/json"]').textContent), f = q('form'), pr = q('.pruefen'), ok = q('.fertig'), m = q('.meldung');
  // Eine Nummer je Erklärung: Ein zweiter Versuch mit denselben Angaben behält sie, geänderte Angaben bekommen eine neue.
  const neueNr = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  let nr = '', zuletzt = '';
  const wert = n => f.elements[n].value.trim();
  const zeig = x => { [f, pr, ok].forEach(y => { y.hidden = y !== x; }); m.textContent = ''; const h = x.querySelector('h2') || x; h.tabIndex = -1; if (x !== f) h.focus(); };
  f.hidden = false;
  f.addEventListener('submit', ev => {
    ev.preventDefault(); m.textContent = '';
    for (const n of ['was', 'name', 'email']) {
      const gut = n === 'email' ? /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(wert(n)) : wert(n) !== '';
      f.elements[n].setAttribute('aria-invalid', String(!gut));
      if (!gut) { m.textContent = T.fehlt[n]; f.elements[n].focus(); return; }
    }
    const dl = pr.querySelector('dl'); dl.textContent = '';
    const w = f.elements.was;
    [[T.was, w.options[w.selectedIndex].text], [T.angabe, wert('angabe')], [T.name, wert('name')], [T.email, wert('email')]].forEach(([a, b]) => {
      if (!b) return; const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; dl.append(dt, dd); });
    zeig(pr);
  });
  // Hinweis verschwindet, sobald das Feld geändert wird
  f.addEventListener('input', ev => { if (ev.target.getAttribute('aria-invalid') === 'true') { ev.target.removeAttribute('aria-invalid'); m.textContent = ''; } });
  pr.querySelector('.zurueck').addEventListener('click', () => { zeig(f); f.elements.was.focus(); });
  const b = pr.querySelector('.bestaetigen');
  b.addEventListener('click', async () => {
    b.disabled = true; m.textContent = T.wartet;
    let d = null;
    const g = {was: wert('was'), angabe: wert('angabe'), name: wert('name'), email: wert('email')}, inhalt = JSON.stringify(g);
    if (inhalt !== zuletzt){ nr = neueNr(); zuletzt = inhalt; }
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 30000);
    try {
      const r = await fetch(KASSE + '/widerruf', {method: 'POST', signal: ab.signal, headers: {'content-type': 'application/json'},
        body: JSON.stringify({nr, ...g, lang: document.documentElement.lang})});
      d = await r.json();
    } catch (e) {}
    clearTimeout(uhr); b.disabled = false;
    if (!d || !d.ok) { m.textContent = d && d.grund === 'adresse' ? T.fehlt.email : T.stoerung; return; }
    const wann = new Date(d.zeit * 1000).toLocaleString(T.gebiet, {dateStyle: 'long', timeStyle: 'medium', timeZone: 'Europe/Berlin'});
    ok.querySelector('.wann').textContent = T.eingang.replace('{t}', wann);
    ok.querySelector('.mail').textContent = (d.mail ? T.mail : d.unzustellbar && T.mailNein ? T.mailNein : T.mailSpaeter).replace('{e}', g.email);
    zeig(ok);
  });
})();
