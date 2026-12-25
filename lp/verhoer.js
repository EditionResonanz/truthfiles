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
      // Karte nach der ersten Gratisfrage; *…* wird hervorgehoben. Fragen gehören zum Fall, nur die Stimme ist ein Zusatz.
      karteT: 'Noch eine eigene Frage an {n}',
      karteFall: 'Zum Kennenlernen hast du bei jeder Person zwei. Im vollen Fall verhörst du alle *fast unbegrenzt*.',
      karteStimme: 'Und mit dem Zusatz *Live-Stimme* hörst du ihre Antworten, jede Figur mit ihrer eigenen Stimme.',
      voll: 'Im vollen Fall verhörst du alle fast unbegrenzt weiter. Die vorgeschlagenen Fragen stehen dir auch jetzt offen.',
      vollBlatt: 'Im vollen Fall stellst du deine eigenen Fragen fast unbegrenzt.',
      geduld: '{n} hat genug und beantwortet keine eigenen Fragen mehr. Die vorgeschlagenen Fragen gehen weiter.',
      genug: 'Für heute sind die eigenen Fragen aufgebraucht. Morgen geht es weiter, die vorgeschlagenen Fragen gehen schon jetzt.',
      deckel: 'In diesem Fall sind die eigenen Fragen aufgebraucht. Die vorgeschlagenen Fragen gehen weiter.',
      stimmeTag: 'Die Live-Stimme macht für heute Pause. Die Antworten kommen bis morgen als Text.',
      stimmeWeg: 'Die Live-Stimme ist gerade nicht erreichbar. Die Antwort kommt als Text.',
      nochmalHoeren: 'Antwort anhören', meldenNein: 'Meldung nicht gesendet. Noch einmal versuchen', meldenVoll: 'Meldungen sind für heute voll. Bitte morgen noch einmal.',
      weg: 'Eigene Fragen sind gerade nicht erreichbar. Nutze die vorgeschlagenen Fragen.',
      tempo: 'Zu viele Fragen auf einmal. Bitte kurz warten.',
      netz: 'Aus diesem Netz kamen heute schon sehr viele Gratisfragen. Morgen geht es weiter, die vorgeschlagenen Fragen gehen schon jetzt.',
      spaeter: '{n} spricht darüber erst später im Fall.',
      stimmeAus: 'Ab jetzt antworten die Figuren in diesem Fall schriftlich.',
      angebot: 'Willst du die Antworten hören? Mit dem Zusatz „Freies Verhör mit Live-Stimme“ ({preis}) spricht jede Figur mit ihrer eigenen Stimme zu dir.',
      melden: 'Antwort melden', gemeldet: 'Danke, gemeldet.'
    },
    it: {"karteT": "Un’altra domanda tua a {n}", "karteFall": "Per fare conoscenza ne hai due a persona. Nel caso completo interroghi tutti, *quasi senza limiti*.", "karteStimme": "E con l’opzione *Voce dal vivo* senti le risposte, ogni personaggio con la propria voce.", "voll": "Nel caso completo continui a interrogare tutti, quasi senza limiti. Le domande già pronte restano disponibili da subito.", "vollBlatt": "Nel caso completo fai le tue domande quasi senza limiti.", "geduld": "{n} ne ha abbastanza e non risponde più alle tue domande libere. Le domande già pronte restano possibili.", "genug": "Per oggi hai esaurito le domande libere. Domani tornano; le domande già pronte restano disponibili.", "deckel": "In questo caso hai esaurito le domande libere. Le domande già pronte restano possibili.", "stimmeTag": "Per oggi la voce dal vivo si riposa. Fino a domani le risposte arrivano per iscritto.", "stimmeWeg": "La voce dal vivo al momento non è raggiungibile. La risposta arriva per iscritto.", "nochmalHoeren": "Ascolta la risposta", "meldenNein": "Segnalazione non inviata. Riprova", "meldenVoll": "Troppe segnalazioni per oggi. Riprova domani.", "weg": "Le domande libere al momento non sono disponibili. Usa le domande già pronte.", "tempo": "Troppe domande tutte insieme. Aspetta un momento.", "netz": "Oggi da questa rete sono già arrivate molte domande gratuite. Domani tornano; le domande già pronte restano disponibili.", "spaeter": "{n} ne parlerà solo più avanti nel caso.", "stimmeAus": "Da adesso i personaggi di questo caso rispondono per iscritto.", "angebot": "Vuoi sentire le risposte? Con l’opzione «Interrogatorio libero con voce dal vivo» ({preis}) ogni personaggio ti parla con la propria voce.", "melden": "Segnala la risposta", "gemeldet": "Grazie, segnalazione inviata."},
    fr: {"karteT": "Encore une question de ton cru à {n}", "karteFall": "Pour faire connaissance, tu en as deux par personne. Dans l’affaire complète, tu interroges tout le monde *presque sans limite*.", "karteStimme": "Et avec l’option *Voix en direct*, tu entends leurs réponses, chaque personnage avec sa propre voix.", "voll": "Dans l’affaire complète, tu continues d’interroger tout le monde, presque sans limite. Les questions proposées restent disponibles dès maintenant.", "vollBlatt": "Dans l’affaire complète, tu poses tes propres questions presque sans limite.", "geduld": "{n} en a assez et ne répond plus à tes questions libres. Les questions proposées restent possibles.", "genug": "Tes questions libres sont épuisées pour aujourd’hui. Elles reviennent demain ; les questions proposées restent disponibles.", "deckel": "Tes questions libres sont épuisées dans cette affaire. Les questions proposées restent possibles.", "stimmeTag": "La voix en direct fait une pause pour aujourd’hui. Jusqu’à demain, les réponses arrivent par écrit.", "stimmeWeg": "La voix en direct est injoignable pour le moment. La réponse arrive par écrit.", "nochmalHoeren": "Écouter la réponse", "meldenNein": "Signalement non envoyé. Réessayer", "meldenVoll": "Trop de signalements pour aujourd’hui. Réessaie demain.", "weg": "Les questions libres sont indisponibles pour le moment. Utilise les questions proposées.", "tempo": "Trop de questions à la fois. Patiente un instant.", "netz": "Beaucoup de questions gratuites sont déjà venues de ce réseau aujourd’hui. Elles reviennent demain ; les questions proposées restent disponibles.", "spaeter": "{n} n’en parlera que plus tard dans l’affaire.", "stimmeAus": "À partir de maintenant, les personnages de cette affaire répondent par écrit.", "angebot": "Envie d’entendre les réponses ? Avec l’option « Interrogatoire libre avec voix en direct » ({preis}), chaque personnage te parle de sa propre voix.", "melden": "Signaler la réponse", "gemeldet": "Merci, c’est signalé."},
  es: {"karteT": "Otra pregunta tuya para {n}", "karteFall": "Para empezar tienes dos con cada persona. En el caso completo interrogas a todos *casi sin límite*.", "karteStimme": "Y con el extra *Voz en directo* oyes sus respuestas, cada personaje con su propia voz.", "voll": "En el caso completo sigues interrogando a todos casi sin límite. Las preguntas sugeridas ya están disponibles.", "vollBlatt": "En el caso completo haces tus propias preguntas casi sin límite.", "geduld": "{n} ya tiene bastante y no responde a más preguntas propias. Las preguntas sugeridas siguen disponibles.", "genug": "Por hoy se han agotado las preguntas propias. Mañana habrá más; las preguntas sugeridas siguen disponibles.", "deckel": "En este caso se han agotado las preguntas propias. Las preguntas sugeridas siguen disponibles.", "stimmeTag": "La voz en directo descansa por hoy. Hasta mañana, las respuestas llegan por escrito.", "stimmeWeg": "La voz en directo no está disponible en este momento. La respuesta llega por escrito.", "nochmalHoeren": "Escuchar la respuesta", "meldenNein": "No se ha enviado el aviso. Reintentar", "meldenVoll": "Hoy ya no se admiten más avisos. Inténtalo mañana.", "weg": "Las preguntas propias no están disponibles en este momento. Usa las preguntas sugeridas.", "tempo": "Demasiadas preguntas a la vez. Espera un momento.", "netz": "Hoy ya se han hecho muchas preguntas gratuitas desde esta red. Mañana habrá más; las preguntas sugeridas siguen disponibles.", "spaeter": "{n} no hablará de eso hasta más adelante en el caso.", "stimmeAus": "A partir de ahora, los personajes de este caso responden por escrito.", "angebot": "¿Quieres oír las respuestas? Con el extra “Interrogatorio libre con voz en directo” ({preis}), cada personaje te habla con su propia voz.", "melden": "Denunciar la respuesta", "gemeldet": "Gracias, hemos recibido tu aviso."},
    en: {
      karteT: 'One more question of your own for {n}',
      karteFall: 'To get you started, you have two for each person. In the full case you can question everyone *almost without limit*.',
      karteStimme: 'And with the *Live Voice* add-on you hear their answers, every character in their own voice.',
      voll: 'In the full case you can go on questioning everyone, almost without limit. The suggested questions are open to you right now.',
      vollBlatt: 'In the full case you can ask your own questions almost without limit.',
      geduld: '{n} has had enough and will not answer any more questions of your own. The suggested questions still work.',
      genug: 'Your own questions are used up for today. They return tomorrow; the suggested questions work right now.',
      deckel: 'Your own questions in this case are used up. The suggested questions still work.',
      stimmeTag: 'Live Voice is taking a break for today. Answers come as text until tomorrow.',
      stimmeWeg: 'Live Voice cannot be reached right now. This answer comes as text.',
      nochmalHoeren: 'Play answer', meldenNein: 'Report not sent. Try again', meldenVoll: 'Reports are full for today. Please try again tomorrow.',
      weg: 'Questions of your own are not available right now. Use the suggested questions.',
      tempo: 'Too many questions at once. Please wait a moment.',
      netz: 'Very many free questions came from this network today. They return tomorrow; the suggested questions work right now.',
      spaeter: '{n} will only speak about this later in the case.',
      stimmeAus: 'From now on the characters in this case answer in writing.',
      angebot: 'Want to hear the answers? With the add-on “Open Interrogation with Live Voice” ({preis}) every character speaks to you in their own voice.',
      melden: 'Report answer', gemeldet: 'Thank you, reported.'
    }
  };
  function tx(lang, k, n) { var s = (T[lang] || T.de)[k] || ''; return n ? s.replace('{n}', n) : s; }
  function lies(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function merk(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  // Kennung für die Kostprobe: einmal je Seite festgelegt; kann das Gerät nicht speichern, hält der Fensterspeicher sie (H10).
  var gMem = '';
  function geraet() {
    if (gMem) return gMem;
    var gut = function (x) { return !!x && /^[A-Za-z0-9_-]{16,64}$/.test(x); };
    var g = lies('tf_vg'); if (!gut(g)) { try { g = sessionStorage.getItem('tf_vg'); } catch (e) { g = null; } }
    if (!gut(g)) { var a = new Uint8Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
      g = 'v' + Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
    merk('tf_vg', g); try { sessionStorage.setItem('tf_vg', g); } catch (e) {}
    return gMem = g;
  }
  var einmal = {};
  function einmalig(key) { if (einmal[key] || lies('tf_vh_' + key)) return false; einmal[key] = 1; merk('tf_vh_' + key, '1'); return true; }
  // Verhörpass vom Kaufbaustein (kauf.js). Ohne Kauf oder ohne kauf.js: null = Gratis-Kostprobe.
  // Zustände (M05): null = Gast (Kostprobe), {pass…} = Käufer, {stoerung:true} = Kauf auf dem Gerät, aber gerade nicht prüfbar.
  // Bei einer Störung wird keine Frage als Gratisfrage geschickt.
  function pass(fall, neu) {
    var K = window.tfKauf;
    if (!K || !(K.hat && K.hat(fall))) return Promise.resolve(null);
    if (typeof K.verhoerPassInfo === 'function') return Promise.resolve(K.verhoerPassInfo(!!neu)).then(function (e) {
      return e && e.p ? e.p : e && e.grund === 'netz' ? { stoerung: true } : null; }, function () { return { stoerung: true }; });
    if (typeof K.verhoerPass !== 'function') return Promise.resolve(null);
    return Promise.resolve(K.verhoerPass(!!neu)).catch(function () { return null; });
  }
  function hatStimme(p, fall) { return !!(p && p.stimme && p.stimme.indexOf(fall) >= 0); }
  var audio = null, letzte = null;   // letzte gesprochene Antwort: meldeKnopf setzt daneben „Antwort anhören“
  // tfAus: selbst angehalten. Das Leeren der Quelle löst beim Browser ein Fehlerereignis aus, das ist keine Störung (22.12.)
  function stopp() { if (audio) { audio.tfAus = true; try { audio.pause(); audio.src = ''; } catch (e) {} audio = null; } }
  // a.tfFehler: true, wenn der Browser den Start blockiert hat oder der Ton nicht kam. Das Spiel kann dann tfVerhoer.hoerKnopf anbieten (H11).
  function spiele(ton) {
    stopp();
    try { audio = new Audio(); if (window.tfLebend) audio.crossOrigin = 'anonymous'; audio.src = API + ton; audio.preload = 'auto'; var a = audio; a.tfTon = ton; a.tfFehler = false;
      var stoer = function () { if (a.tfAus) return; a.tfFehler = true; if (a.tfMeld) a.tfMeld(); };
      a.addEventListener('error', stoer); a.play().catch(stoer); return a; } catch (e) { return null; }
  }
  // Kleiner Knopf „Antwort anhören“ unter einer gesprochenen Antwort. Spielt dieselbe Aufnahme noch einmal (kostet keine weitere Antwort).
  function hoerKnopf(el, a, lang) {
    if (!el || !el.parentNode || !a || !a.tfTon) return;
    lang = lang === 'en' || lang === 'fr' || lang === 'it' || lang === 'es' ? lang : 'de';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tfv-hoeren'; b.textContent = '▶ ' + tx(lang, 'nochmalHoeren');
    b.style.cssText = 'display:block;margin:2px auto 4px 0;background:none;border:0;color:inherit;opacity:.7;font:12px system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:2px 4px';
    b.addEventListener('click', function () { var n = spiele(a.tfTon); if (n) n.tfMeld = function () { b.textContent = tx(lang, 'stimmeWeg'); b.disabled = true; }; });
    el.parentNode.insertBefore(b, el.nextSibling);
  }
  // Kaufblatt mit hervorgehobener Zeile „Live-Stimme“ (Häkchen nie vorausgewählt) (kauf.js); ohne kauf.js passiert nichts
  function kaufblatt(fall, lang) { var K = window.tfKauf; if (K && K.schranke) setTimeout(function () { try { K.schranke({ fall: fall, lang: lang, stimme: true, quelle: 'verhoer', text: tx(lang, 'vollBlatt') }); } catch (e) {} }, 500); }
  // M31: jede Frage trägt eine Vorgangsnummer. Wiederholt das Spiel dieselbe Frage nach einer Störung,
  // geht dieselbe Nummer mit, damit der Server die schon bezahlte Antwort liefert statt neu zu zählen.
  // Prüfung 23.12. (M06): Sie liegt bis zur Antwort auch im Speicher des Tabs, damit ein Neuladen nicht doppelt zählt. Statt der Frage steht dort nur ein Prüfwert.
  var vorgaenge = {}; try { vorgaenge = JSON.parse(sessionStorage.getItem('tf_vorgang') || '{}') || {}; } catch (e) {}
  function vMerken() { try { sessionStorage.setItem('tf_vorgang', JSON.stringify(vorgaenge)); } catch (e) {} }
  function pruefwert(s) { var a = 5381, b = 52711; for (var i = 0; i < s.length; i++) { a = (a * 33 ^ s.charCodeAt(i)) >>> 0; b = (b * 31 + s.charCodeAt(i)) >>> 0; } return a.toString(36) + b.toString(36); }
  function vorgang(o) {
    var k = pruefwert(o.fall + '|' + o.figur + '|' + o.frage), j = Date.now();
    Object.keys(vorgaenge).forEach(function (x) { if (!vorgaenge[x] || !(j - vorgaenge[x].t < 9 * 60 * 1000)) delete vorgaenge[x]; });
    var alt = vorgaenge[k];
    if (alt && j - alt.t < 9 * 60 * 1000) return { k: k, vid: alt.vid };
    var a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256 | 0; });
    var vid = Array.prototype.map.call(a, function (x) { return 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[x & 63]; }).join('');
    vorgaenge[k] = { vid: vid, t: j }; vMerken(); return { k: k, vid: vid };
  }
  async function frage(o) {
    // o: {fall, figur, name, frage, lang, stand, verlauf:[{w,t}], ton:true|false}
    var lang = o.lang === 'en' || o.lang === 'fr' || o.lang === 'it' || o.lang === 'es' ? o.lang : 'de', p = await pass(o.fall), r, d;
    if (p && p.stoerung) { p = await pass(o.fall, true); if (p && p.stoerung) return { fehler: tx(lang, 'weg'), sperre: 'stoerung', nochmal: true }; }
    var vg = vorgang(o);
    var body = { fall: o.fall, figur: o.figur, frage: o.frage, lang: lang, geraet: geraet(), stand: o.stand || {}, verlauf: (o.verlauf || []).slice(-12), ton: o.ton !== false, vid: vg.vid };
    for (var v = 0; v < 2; v++) {
      if (p && p.pass) body.pass = p.pass; else delete body.pass;
      // Zeitlimit bis zum gelesenen Inhalt; jede ungültige Antwort ist ein Fehler, damit das Spiel keine Zeit abzieht (M07).
      var ab = typeof AbortController !== 'undefined' ? new AbortController() : null, uhr = ab ? setTimeout(function () { ab.abort(); }, 20000) : null;
      try {
        r = await fetch(API + '/verhoer/frage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ab ? ab.signal : undefined });
        d = await r.json();
      } catch (e) { return { fehler: tx(lang, 'weg'), nochmal: true }; }
      finally { if (uhr) clearTimeout(uhr); }
      if (d && d.sperre === 'pass' && v === 0) { p = await pass(o.fall, true); continue; }
      break;
    }
    if (!d || typeof d !== 'object') return { fehler: tx(lang, 'weg'), nochmal: true };
    if (d.sperre) {
      var s = d.sperre;
      if (s === 'vollversion') { kaufblatt(o.fall, lang); return { fehler: tx(lang, 'voll'), sperre: s }; }
      if (s === 'geduld') return { fehler: tx(lang, 'geduld', o.name), sperre: s };
      if (s === 'deckel') return { fehler: tx(lang, 'deckel'), sperre: s };   // N01: Fallgrenze ist nicht „für heute“
      if (s === 'tag') return { fehler: tx(lang, 'genug'), sperre: s };
      if (s === 'tempo') return { fehler: tx(lang, 'tempo'), sperre: s, nochmal: true };
      if (s === 'netz_tag') return { fehler: tx(lang, 'netz'), sperre: s };   // N03: geteiltes Netz hat sein Tageskontingent verbraucht
      if (s === 'akt') return { fehler: tx(lang, 'spaeter', o.name), sperre: s };
      return { fehler: tx(lang, 'weg'), sperre: s, nochmal: s === 'ausfall' };
    }
    if (!r.ok || d.fehler || typeof d.antwort !== 'string') return { fehler: tx(lang, 'weg'), nochmal: r.status >= 500 || r.status === 429 };
    delete vorgaenge[vg.k]; vMerken();   // beantwortet: dieselbe Frage später ist ein neuer Vorgang
    var nach = [];
    // Der KI-Hinweis steht seit 22.12. vor Spielbeginn („Gut zu wissen“) und im Reiter Akte, nie mitten im Verhör (Bernd: „Das macht die Stimmung kaputt“).
    var preis = window.tfKauf && tfKauf.stimmePreis ? String(tfKauf.stimmePreis(o.fall, lang) || '') : '';   // '' = Zusatz wird gerade nicht verkauft
    karte = d.hinweis === 'stimme' ? { antwort: d.antwort, fall: o.fall, name: o.name, stimme: !!preis } : null;   // zeigt meldeKnopf unter der Antwort
    if (p && preis && !hatStimme(p, o.fall) && !(tfKauf.stimme && tfKauf.stimme(o.fall)) && einmalig('angebot_' + o.fall)) nach.push(tx(lang, 'angebot').replace('{preis}', preis));
    if (d.stimme === 'verbraucht' && einmalig('stimmeaus_' + o.fall)) nach.push(tx(lang, 'stimmeAus'));
    if (d.stimme === 'tag' && !einmal['stag_' + o.fall]) { einmal['stag_' + o.fall] = 1; nach.push(tx(lang, 'stimmeTag')); }
    if (d.stimme === 'aus' && hatStimme(p, o.fall) && !einmal['saus_' + o.fall]) { einmal['saus_' + o.fall] = 1; nach.push(tx(lang, 'stimmeWeg')); }
    var a = null; if (d.ton && o.ton !== false) a = spiele(d.ton);
    letzte = a ? { a: a, antwort: d.antwort } : null;
    return { antwort: d.antwort || '', ausweich: !!d.ausweich, freischalten: d.freischalten || [], hinweise: nach, audio: a, letzte: !!d.letzte };
  }
  // Karte unter der ersten Gratisantwort, einmal je Fall. Erst beim Zeigen gemerkt: Wer schon bei einer anderen Person ist, sieht sie später.
  var karte = null;
  function zeigeKarte(antwEl, nachEl, k, lang) {
    if (!nachEl.parentNode || !einmalig('kost_' + k.fall)) return;
    var d = document.createElement('div'); d.className = 'tfv-karte';
    d.style.cssText = 'align-self:stretch;flex:none;margin:6px 0 4px;padding:14px 16px 13px;border:1px solid rgba(233,185,73,.38);border-radius:14px;background:linear-gradient(160deg,rgba(233,185,73,.11),rgba(233,185,73,.03));text-align:left;overflow-wrap:normal;hyphens:none';
    var h = document.createElement('div'); h.textContent = tx(lang, 'karteT', k.name || '');
    h.style.cssText = 'font:700 18px/1.3 "Playfair Display",Georgia,serif;color:#e9b949;margin:0 0 6px;text-wrap:balance'; d.appendChild(h);
    ['karteFall'].concat(k.stimme ? ['karteStimme'] : []).forEach(function (s, i) {
      var p = document.createElement('p'); p.style.cssText = 'margin:' + (i ? '7px' : '0') + ' 0 0;font-size:15px;line-height:1.45;color:#f3ebe1';
      tx(lang, s).split('*').forEach(function (t, j) { var n = document.createElement(j % 2 ? 'b' : 'span'); n.textContent = t; if (j % 2) n.style.color = '#e9b949'; p.appendChild(n); });
      d.appendChild(p); });
    nachEl.parentNode.appendChild(d);   // ans Ende, unter „Neues Indiz“
    // Die Antwort bleibt von Anfang an lesbar, die Karte folgt darunter
    var m = d.parentNode, oben = antwEl.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 10;
    m.scrollTop = Math.min(oben, m.scrollHeight);
  }
  // Kleiner Knopf „Antwort melden“ unter einer KI-Antwort (Vorgabe von Google Play für KI-Inhalte)
  function meldeKnopf(el, o) {
    if (!el || !el.parentNode) return;
    var lang = o.lang === 'en' || o.lang === 'fr' || o.lang === 'it' || o.lang === 'es' ? o.lang : 'de', b = document.createElement('button');
    b.type = 'button'; b.className = 'tfv-melden'; b.textContent = tx(lang, 'melden');
    b.style.cssText = 'display:block;margin:2px 0 8px auto;background:none;border:0;color:inherit;opacity:.55;font:12px system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:2px 4px';
    b.addEventListener('click', function () {
      b.disabled = true; b.textContent = '…';
      fetch(API + '/verhoer/melden', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fall: o.fall, figur: o.figur, frage: String(o.frage || '').slice(0, 300), antwort: String(o.antwort || '').slice(0, 600), lang: lang }) })
        .then(function (r) { return r.json(); })
        .then(function (d) { if (d && d.ok === true) { b.textContent = tx(lang, 'gemeldet'); return; }
          b.textContent = tx(lang, d && d.grund === 'grenze' ? 'meldenVoll' : 'meldenNein'); b.disabled = d && d.grund === 'grenze'; })
        .catch(function () { b.textContent = tx(lang, 'meldenNein'); b.disabled = false; });
    });
    el.parentNode.insertBefore(b, el.nextSibling);
    if (letzte && letzte.antwort === o.antwort) { hoerKnopf(b, letzte.a, lang); letzte = null; }
    if (karte && karte.antwort === o.antwort) { var kk = karte; karte = null; setTimeout(function () { zeigeKarte(el, b, kk, lang); }, 0); }   // erst nach den Meldungen des Spiels
  }
  window.tfVerhoer = { frage: frage, stopp: stopp, meldeKnopf: meldeKnopf, hoerKnopf: hoerKnopf, geraet: geraet, kaufblatt: kaufblatt, server: true };
})();
