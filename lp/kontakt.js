/* Kontaktformular: prüft die Felder, schickt sie an die Kasse (POST /kontakt), zeigt das Ergebnis.
   Die Texte stehen in der Seite (script type="application/json"), hier nur der Ablauf. Die Kasse reicht an tf-post/kontakt.php weiter. */
(() => {
  const KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev';
  const el = document.querySelector('[data-kontakt]'); if (!el) return;
  const q = s => el.querySelector(s), T = JSON.parse(q('script[type="application/json"]').textContent), f = q('form'), ok = q('.fertig'), m = q('.meldung');
  const z = q('.zaehler');
  const wert = n => f.elements[n].value.trim();
  const zaehlen = () => { z.textContent = T.zeichen.replace('{n}', f.elements.text.value.length.toLocaleString(document.documentElement.lang)); };
  f.hidden = false; zaehlen();
  f.elements.text.addEventListener('input', zaehlen);
  f.addEventListener('input', ev => { if (ev.target.getAttribute('aria-invalid') === 'true') { ev.target.removeAttribute('aria-invalid'); m.textContent = ''; } });
  const fehler = (n, t) => { f.elements[n].setAttribute('aria-invalid', 'true'); m.textContent = t; f.elements[n].focus(); };
  const b = f.querySelector('button[type=submit]');
  f.addEventListener('submit', async ev => {
    ev.preventDefault(); m.textContent = '';
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(wert('email'))) return fehler('email', T.fehlt.email);
    if (wert('text').length < 10) return fehler('text', T.fehlt.text);
    if (wert('text').length > 5000) return fehler('text', T.lang);
    if ((wert('text').match(/(https?:\/\/|www\.)/gi) || []).length > 3) return fehler('text', T.links);
    b.disabled = true; m.textContent = T.wartet;
    // Wer sehr schnell absendet, wartet kurz: das Skript verwirft Nachrichten, die unter 4 Sekunden nach dem Laden kommen (Roboter).
    const rest = 4500 - performance.now(); if (rest > 0) await new Promise(r => setTimeout(r, rest));
    const email = wert('email');
    const daten = new URLSearchParams({ a: 'senden', art: f.elements.art.value, name: wert('name'), email, text: wert('text'),
      l: document.documentElement.lang, t: String(Math.round(performance.now())), hp: f.elements.tf_hz.value });
    let s = 0, d = null;
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 30000);
    try {
      const r = await fetch(KASSE + '/kontakt', { method: 'POST', signal: ab.signal, headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: daten.toString() });
      s = r.status; d = await r.json();
    } catch (e) {}
    clearTimeout(uhr); b.disabled = false;
    const r = d && d.r;
    if (r === 'ok') {
      ok.querySelector('.danke').textContent = T.danke.replace('{e}', email);
      f.hidden = true; ok.hidden = false; m.textContent = '';
      const h = ok.querySelector('h2'); h.tabIndex = -1; h.focus();
      return;
    }
    if (r === 'adresse') return fehler('email', T.fehlt.email);
    if (r === 'kurz') return fehler('text', T.fehlt.text);
    if (r === 'lang') return fehler('text', T.lang);
    if (r === 'links') return fehler('text', T.links);
    m.textContent = r === 'alt' ? T.alt : (r === 'grenze' || r === 'zu_oft' || s === 429) ? T.grenze : T.stoerung;
  });
})();
