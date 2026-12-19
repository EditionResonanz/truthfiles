/* Truth Files – freies Verhör im Spiel (lp/verhoer.js, für spiel.html, /fall2/, /fall3/)
   Die Spiele rufen tfVerhoer.frage(…) statt selbst ein Sprachmodell zu fragen. Der Server
   (Worker truthfiles, /verhoer/frage) baut den Auftrag, zählt Kontingente und liefert Text und
   bei Käufern mit Zusatz „Live-Stimme“ eine Ton-Marke. Diese Datei kümmert sich um Gerätekennung,
   Verhörpass, Hinweise, Kaufblatt und Ton. Die Spiele behalten ihre eigene Anzeige. */
(function () {
  'use strict';
  var API = (window.__tfVerhoerApi || 'https://truthfiles.truthfiles.workers.dev');
  var T = {
    de: {
      kostprobe0: 'Kostprobe: Du darfst jeder Person zwei eigene Fragen stellen. Im ganzen Fall fragst du frei weiter.',
      kostprobe: 'Kostprobe: Du darfst jeder Person zwei eigene Fragen stellen. Im ganzen Fall mit dem Zusatz „Freies Verhör mit Live-Stimme“ antwortet jede Figur mit ihrer eigenen Stimme.',
      voll: 'Weitere eigene Fragen gibt es im ganzen Fall. Die vorgeschlagenen Fragen kannst du weiter stellen.',
      geduld: '{n} hat genug und beantwortet keine eigenen Fragen mehr. Die vorgeschlagenen Fragen gehen weiter.',
      genug: 'Für heute sind die eigenen Fragen in diesem Fall aufgebraucht. Die vorgeschlagenen Fragen gehen weiter.',
      weg: 'Eigene Fragen sind gerade nicht erreichbar. Nutze die vorgeschlagenen Fragen.',
      tempo: 'Zu viele Fragen auf einmal. Bitte kurz warten.',
      spaeter: '{n} spricht darüber erst später im Fall.',
      stimmeAus: 'Ab jetzt antworten die Figuren in diesem Fall schriftlich.',
      angebot: 'Mit dem Zusatz „Freies Verhör mit Live-Stimme“ ({preis}) antworten die Figuren mit ihrer eigenen Stimme.',
      melden: 'Antwort melden', gemeldet: 'Danke, gemeldet.',
      ki: 'Eigene Fragen beantwortet eine KI in der Rolle der Figur. Sie kann sich irren; die Akte zählt.'
    },
    en: {
      kostprobe0: 'A taste: you may ask each person two questions of your own. In the full case you can keep asking freely.',
      kostprobe: 'A taste: you may ask each person two questions of your own. In the full case with the add-on “Open Interrogation with Live Voice”, every character answers in their own voice.',
      voll: 'More questions of your own come with the full case. You can keep asking the suggested questions.',
      geduld: '{n} has had enough and will not answer any more questions of your own. The suggested questions still work.',
      genug: 'Your own questions in this case are used up for today. The suggested questions still work.',
      weg: 'Questions of your own are not available right now. Use the suggested questions.',
      tempo: 'Too many questions at once. Please wait a moment.',
      spaeter: '{n} will only speak about this later in the case.',
      stimmeAus: 'From now on the characters in this case answer in writing.',
      angebot: 'With the add-on “Open Interrogation with Live Voice” ({preis}) the characters answer in their own voice.',
      melden: 'Report answer', gemeldet: 'Thank you, reported.',
      ki: 'Your own questions are answered by an AI playing the character. It can be wrong; the file is what counts.'
    }
  };
  function tx(lang, k, n) { var s = (T[lang] || T.de)[k] || ''; return n ? s.replace('{n}', n) : s; }
  function lies(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function merk(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function geraet() {
    var g = lies('tf_vg'); if (g && /^[A-Za-z0-9_-]{16,64}$/.test(g)) return g;
    var a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    g = 'v' + Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); merk('tf_vg', g); return g;
  }
  var einmal = {};
  function einmalig(key) { if (einmal[key] || lies('tf_vh_' + key)) return false; einmal[key] = 1; merk('tf_vh_' + key, '1'); return true; }
  // Verhörpass vom Kaufbaustein (kauf.js). Ohne Kauf oder ohne kauf.js: null = Gratis-Kostprobe.
  function pass(fall, neu) {
    var K = window.tfKauf;
    if (!K || typeof K.verhoerPass !== 'function' || !(K.hat && K.hat(fall))) return Promise.resolve(null);
    return Promise.resolve(K.verhoerPass(!!neu)).catch(function () { return null; });
  }
  function hatStimme(p, fall) { return !!(p && p.stimme && p.stimme.indexOf(fall) >= 0); }
  var audio = null;
  function stopp() { if (audio) { try { audio.pause(); audio.src = ''; } catch (e) {} audio = null; } }
  function spiele(ton) {
    stopp();
    try { audio = new Audio(API + ton); audio.preload = 'auto'; var a = audio; a.play().catch(function () {}); return a; } catch (e) { return null; }
  }
  // Kaufblatt mit hervorgehobener Zeile „Live-Stimme“ (Häkchen nie vorausgewählt) (kauf.js); ohne kauf.js passiert nichts
  function kaufblatt(fall, lang) { var K = window.tfKauf; if (K && K.schranke) setTimeout(function () { try { K.schranke({ fall: fall, lang: lang, stimme: true, quelle: 'verhoer' }); } catch (e) {} }, 500); }
  async function frage(o) {
    // o: {fall, figur, name, frage, lang, stand, verlauf:[{w,t}], ton:true|false}
    var lang = o.lang === 'en' ? 'en' : 'de', p = await pass(o.fall), r, d;
    var body = { fall: o.fall, figur: o.figur, frage: o.frage, lang: lang, geraet: geraet(), stand: o.stand || {}, verlauf: (o.verlauf || []).slice(-12), ton: o.ton !== false };
    for (var v = 0; v < 2; v++) {
      if (p && p.pass) body.pass = p.pass; else delete body.pass;
      try {
        r = await fetch(API + '/verhoer/frage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
        d = await r.json();
      } catch (e) { return { fehler: tx(lang, 'weg') }; }
      if (d && d.sperre === 'pass' && v === 0) { p = await pass(o.fall, true); continue; }
      break;
    }
    if (!d) return { fehler: tx(lang, 'weg') };
    if (d.sperre) {
      var s = d.sperre;
      if (s === 'vollversion') { kaufblatt(o.fall, lang); return { fehler: tx(lang, 'voll'), sperre: s }; }
      if (s === 'geduld') return { fehler: tx(lang, 'geduld', o.name), sperre: s };
      if (s === 'deckel' || s === 'tag') return { fehler: tx(lang, 'genug'), sperre: s };
      if (s === 'tempo') return { fehler: tx(lang, 'tempo'), sperre: s, nochmal: true };
      if (s === 'akt') return { fehler: tx(lang, 'spaeter', o.name), sperre: s };
      return { fehler: tx(lang, 'weg'), sperre: s, nochmal: s === 'ausfall' };
    }
    var nach = [];
    if (einmalig('ki')) nach.push(tx(lang, 'ki'));
    var preis = window.tfKauf && tfKauf.stimmePreis ? String(tfKauf.stimmePreis(o.fall, lang) || '') : '';   // '' = Zusatz wird gerade nicht verkauft
    if (d.hinweis === 'stimme' && einmalig('kost_' + o.fall)) nach.push(tx(lang, preis ? 'kostprobe' : 'kostprobe0'));
    if (p && preis && !hatStimme(p, o.fall) && !(tfKauf.stimme && tfKauf.stimme(o.fall)) && einmalig('angebot_' + o.fall)) nach.push(tx(lang, 'angebot').replace('{preis}', preis));
    if (d.stimme === 'verbraucht' && einmalig('stimmeaus_' + o.fall)) nach.push(tx(lang, 'stimmeAus'));
    var a = null; if (d.ton && o.ton !== false) a = spiele(d.ton);
    return { antwort: d.antwort || '', ausweich: !!d.ausweich, freischalten: d.freischalten || [], hinweise: nach, audio: a, letzte: !!d.letzte };
  }
  // Kleiner Knopf „Antwort melden“ unter einer KI-Antwort (Vorgabe von Google Play für KI-Inhalte)
  function meldeKnopf(el, o) {
    if (!el || !el.parentNode) return;
    var lang = o.lang === 'en' ? 'en' : 'de', b = document.createElement('button');
    b.type = 'button'; b.className = 'tfv-melden'; b.textContent = tx(lang, 'melden');
    b.style.cssText = 'display:block;margin:2px 0 8px auto;background:none;border:0;color:inherit;opacity:.55;font:12px system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:2px 4px';
    b.addEventListener('click', function () {
      b.disabled = true; b.textContent = tx(lang, 'gemeldet');
      fetch(API + '/verhoer/melden', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fall: o.fall, figur: o.figur, frage: String(o.frage || '').slice(0, 300), antwort: String(o.antwort || '').slice(0, 600), lang: lang, geraet: geraet() }) }).catch(function () {});
    });
    el.parentNode.insertBefore(b, el.nextSibling);
  }
  window.tfVerhoer = { frage: frage, stopp: stopp, meldeKnopf: meldeKnopf, geraet: geraet, kaufblatt: kaufblatt, server: true };
})();
