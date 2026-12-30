/* Gutschein gestalten: Bedienung der Seite geschenk/gutschein/. Gezeichnet wird in gutschein.js.
   Aufruf aus Kasse und Mail: #code=TF-XXXX-XXXX-XXXX&n=3&l=de (n = 3 oder 5). Der Code steht nur hinter # und verlässt das Gerät nicht.
   Mit Code oder in der Store-App zeigt die Seite keinen Kauflink. Preise stehen hier nie. */
(() => {
'use strict';
const G = window.TFGutschein, $ = i => document.getElementById(i), SPR = ['de', 'en', 'fr', 'it', 'es'], MERK = 'tf_gutschein';
const GESCHENKSEITE = { de: '/de/krimi-geschenk/', en: '/en/gifts-for-true-crime-fans/', fr: '/fr/bon-cadeau-enquete/', it: '/it/regalo-per-amanti-del-giallo/', es: '/es/regalo-para-fans-del-misterio/' };
const T = {
de: { titel: 'Gutschein gestalten', sprache: 'Sprache', h1: 'Mach ein Geschenk daraus', mit: 'Dein Code {code} steht schon drauf. Such dir eine Vorlage aus, schreib einen Namen dazu und druck den Gutschein aus.', ohne: 'Such dir eine Vorlage aus und schreib einen Namen dazu. Ohne Code entsteht ein Muster zum Ausprobieren.', kauf: 'Gutschein kaufen',
  vorlage: 'Vorlage', vz: 'Extrablatt', vn: 'Gemälde', vt: 'Telegramm', vu: 'Ernennung', motiv: 'Bild', mm: ['London', 'Bahnhof', 'Altstadt', 'Chicago'],
  name: 'Für wen?', von: 'Von wem?', anlass: 'Anlass', selbst: 'Eigener Anlass …', eigen: 'Dein Anlass', text: 'Gruß', zurueck: 'Vorschlag wieder einsetzen', datum: 'Datum', code: 'Code', codeh: 'Er steht in deiner Kaufbestätigung und beginnt mit TF.', codeok: 'Der Code ist vollständig.', codeweg: 'Diesen Code kennen wir nicht. Bitte prüf ihn in deiner Kaufbestätigung.', codenein: 'Der Code ist noch nicht vollständig oder enthält einen Tippfehler. 0, O, 1, I und L kommen nie vor.',
  format: 'Was möchtest du drucken?', blatt: 'Ein Blatt', blatt2: 'Zum Einrahmen, Aufrollen oder für den Umschlag', karte: 'Eine Klappkarte', karte2: 'Einseitig drucken, zweimal falten, fertig',
  f1: 'Klapp die obere Hälfte nach hinten.', f2: 'Klapp die linke Hälfte nach hinten.', f3: 'Fertig ist die Karte. Der Code steht innen.', papier: 'Papier', aussen: 'Außen', innen: 'Innen', ganz: 'So kommt er aus dem Drucker',
  drucken: 'Drucken', muster: 'Muster drucken', pdf: 'PDF', bild: 'Bild teilen', bildw: 'Bild', tipp: 'Am schönsten wird es auf festem Papier und mit der Druckereinstellung „100 %“ oder „Tatsächliche Größe“. Kein Drucker da? Speichere das PDF und lass es im Copyshop ausdrucken, oder verschick das Bild.', privat: 'Namen und Gruß bleiben auf deinem Gerät. Nur der Code geht zur Prüfung an unsere Kasse. Gespeichert wird allein dein Entwurf in diesem Browser.',
  warte: 'Einen Moment, der Gutschein wird fertig gemacht.', fehl: 'Das hat nicht geklappt. Versuch es bitte noch einmal oder öffne die Seite in Chrome oder Safari.', druckhilfe: 'Öffnet sich kein Druckfenster? Dann speichere das PDF und druck es von dort.', imp: 'Impressum', dat: 'Datenschutz', schau: 'Vorschau', datei: 'Gutschein' },
en: { titel: 'Design your voucher', sprache: 'Language', h1: 'Turn it into a present', mit: 'Your code {code} is already on it. Pick a design, add a name and print the voucher.', ohne: 'Pick a design and add a name. Without a code you get a sample to play with.', kauf: 'Buy a voucher',
  vorlage: 'Design', vz: 'Newspaper', vn: 'Painting', vt: 'Telegram', vu: 'Appointment', motiv: 'Picture', mm: ['London', 'Station', 'Old town', 'Chicago'],
  name: 'Who is it for?', von: 'Who is it from?', anlass: 'Occasion', selbst: 'Your own occasion …', eigen: 'Your occasion', text: 'Message', zurueck: 'Bring back the suggestion', datum: 'Date', code: 'Code', codeh: 'You’ll find it in your purchase confirmation. It starts with TF.', codeok: 'The code is complete.', codeweg: 'We don’t recognise this code. Please check it against your purchase confirmation.', codenein: 'The code is incomplete or contains a typo. It never uses 0, O, 1, I or L.',
  format: 'What would you like to print?', blatt: 'A single sheet', blatt2: 'To frame, roll up or slip into an envelope', karte: 'A folded card', karte2: 'Print one side, fold twice, done',
  f1: 'Fold the top half back.', f2: 'Fold the left half back.', f3: 'That’s your card. The code is inside.', papier: 'Paper', aussen: 'Outside', innen: 'Inside', ganz: 'This is how it will print',
  drucken: 'Print', muster: 'Print sample', pdf: 'PDF', bild: 'Share image', bildw: 'Image', tipp: 'It looks best on heavy paper, printed at “100%” or “Actual size”. No printer? Save the PDF and take it to a copy shop, or send the image.', privat: 'Names and message stay on your device. Only the code goes to our checkout to be checked. The only thing stored is your draft in this browser.',
  warte: 'One moment, your voucher is being prepared.', fehl: 'That didn’t work. Please try again, or open this page in Chrome or Safari.', druckhilfe: 'No print window? Save the PDF and print it from there.', imp: 'Legal notice', dat: 'Privacy', schau: 'Preview', datei: 'Gift-voucher' },
fr: { titel: 'Créer le bon cadeau', sprache: 'Langue', h1: 'Faites-en un vrai cadeau', mit: 'Votre code {code} y figure déjà. Choisissez un modèle, ajoutez un prénom et imprimez le bon cadeau.', ohne: 'Choisissez un modèle et ajoutez un prénom. Sans code, vous obtenez un spécimen pour essayer.', kauf: 'Acheter un bon cadeau',
  vorlage: 'Modèle', vz: 'Journal', vn: 'Tableau', vt: 'Télégramme', vu: 'Nomination', motiv: 'Image', mm: ['Londres', 'Gare', 'Vieille ville', 'Chicago'],
  name: 'Pour qui ?', von: 'De la part de qui ?', anlass: 'Occasion', selbst: 'Autre occasion…', eigen: 'Votre occasion', text: 'Message', zurueck: 'Remettre la suggestion', datum: 'Date', code: 'Code', codeh: 'Il figure dans votre confirmation d’achat et commence par TF.', codeok: 'Le code est complet.', codeweg: 'Nous ne reconnaissons pas ce code. Vérifiez-le dans votre confirmation d’achat.', codenein: 'Le code est incomplet ou contient une faute de frappe. Il n’utilise jamais 0, O, 1, I ni L.',
  format: 'Que voulez-vous imprimer ?', blatt: 'Une feuille', blatt2: 'À encadrer, à rouler ou à glisser dans une enveloppe', karte: 'Une carte pliée', karte2: 'Imprimez un seul côté, pliez deux fois, c’est prêt',
  f1: 'Rabattez la moitié du haut vers l’arrière.', f2: 'Rabattez la moitié gauche vers l’arrière.', f3: 'La carte est prête. Le code est à l’intérieur.', papier: 'Papier', aussen: 'Extérieur', innen: 'Intérieur', ganz: 'Voici ce qui sera imprimé',
  drucken: 'Imprimer', muster: 'Imprimer le spécimen', pdf: 'PDF', bild: 'Partager l’image', bildw: 'Image', tipp: 'Le plus beau résultat : un papier épais et l’impression à « 100 % » ou « Taille réelle ». Pas d’imprimante ? Enregistrez le PDF et faites-le imprimer en boutique, ou envoyez l’image.', privat: 'Les noms et le message restent sur votre appareil. Seul le code est envoyé à notre caisse pour vérification, et seul votre brouillon est conservé dans ce navigateur.',
  warte: 'Un instant, le bon cadeau se prépare.', fehl: 'Cela n’a pas fonctionné. Réessayez ou ouvrez cette page dans Chrome ou Safari.', druckhilfe: 'Pas de fenêtre d’impression ? Enregistrez le PDF et imprimez-le.', imp: 'Mentions légales', dat: 'Confidentialité', schau: 'Aperçu', datei: 'Bon-cadeau' },
it: { titel: 'Crea il buono regalo', sprache: 'Lingua', h1: 'Trasformalo in un regalo', mit: 'Il tuo codice {code} è già sul buono. Scegli un modello, aggiungi un nome e stampalo.', ohne: 'Scegli un modello e aggiungi un nome. Senza codice ottieni un esempio per provare.', kauf: 'Acquista un buono',
  vorlage: 'Modello', vz: 'Giornale', vn: 'Dipinto', vt: 'Telegramma', vu: 'Nomina', motiv: 'Immagine', mm: ['Londra', 'Stazione', 'Centro storico', 'Chicago'],
  name: 'Per chi è?', von: 'Da parte di chi?', anlass: 'Occasione', selbst: 'Un’altra occasione…', eigen: 'La tua occasione', text: 'Dedica', zurueck: 'Ripristina il suggerimento', datum: 'Data', code: 'Codice', codeh: 'Lo trovi nella conferma d’acquisto e comincia con TF.', codeok: 'Il codice è completo.', codeweg: 'Non riconosciamo questo codice. Controllalo nella conferma d’acquisto.', codenein: 'Il codice è incompleto o contiene un errore. Non usa mai 0, O, 1, I e L.',
  format: 'Che cosa vuoi stampare?', blatt: 'Un foglio', blatt2: 'Da incorniciare, arrotolare o mettere in una busta', karte: 'Un biglietto pieghevole', karte2: 'Stampa un solo lato, piega due volte, fatto',
  f1: 'Piega all’indietro la metà superiore.', f2: 'Piega all’indietro la metà sinistra.', f3: 'Il biglietto è pronto. Il codice è all’interno.', papier: 'Carta', aussen: 'Esterno', innen: 'Interno', ganz: 'Ecco come uscirà dalla stampante',
  drucken: 'Stampa', muster: 'Stampa l’esempio', pdf: 'PDF', bild: 'Condividi immagine', bildw: 'Immagine', tipp: 'Il risultato migliore si ottiene su carta spessa, stampando al “100%” o in “Dimensioni reali”. Niente stampante? Salva il PDF e portalo in copisteria, oppure invia l’immagine.', privat: 'Nomi e dedica restano sul tuo dispositivo. Solo il codice va alla nostra cassa per la verifica; in questo browser resta salvata solo la tua bozza.',
  warte: 'Un momento, il buono è in preparazione.', fehl: 'Non ha funzionato. Riprova o apri questa pagina in Chrome o Safari.', druckhilfe: 'Non si apre la finestra di stampa? Salva il PDF e stampalo da lì.', imp: 'Note legali', dat: 'Privacy', schau: 'Anteprima', datei: 'Buono-regalo' },
es: { titel: 'Diseña el vale regalo', sprache: 'Idioma', h1: 'Conviértelo en un regalo', mit: 'Tu código {code} ya está puesto. Elige un diseño, añade un nombre e imprime el vale.', ohne: 'Elige un diseño y añade un nombre. Sin código obtienes una muestra para probar.', kauf: 'Comprar un vale',
  vorlage: 'Diseño', vz: 'Periódico', vn: 'Cuadro', vt: 'Telegrama', vu: 'Nombramiento', motiv: 'Imagen', mm: ['Londres', 'Estación', 'Casco antiguo', 'Chicago'],
  name: '¿Para quién es?', von: '¿De parte de quién?', anlass: 'Ocasión', selbst: 'Otra ocasión…', eigen: 'Tu ocasión', text: 'Mensaje', zurueck: 'Recuperar la sugerencia', datum: 'Fecha', code: 'Código', codeh: 'Está en tu confirmación de compra y empieza por TF.', codeok: 'El código está completo.', codeweg: 'No reconocemos este código. Compruébalo en tu confirmación de compra.', codenein: 'El código está incompleto o tiene un error. Nunca contiene 0, O, 1, I ni L.',
  format: '¿Qué quieres imprimir?', blatt: 'Una hoja', blatt2: 'Para enmarcar, enrollar o meter en un sobre', karte: 'Una tarjeta plegada', karte2: 'Imprime una cara, dobla dos veces y listo',
  f1: 'Dobla hacia atrás la mitad superior.', f2: 'Dobla hacia atrás la mitad izquierda.', f3: 'La tarjeta está lista. El código va dentro.', papier: 'Papel', aussen: 'Exterior', innen: 'Interior', ganz: 'Así saldrá de la impresora',
  drucken: 'Imprimir', muster: 'Imprimir muestra', pdf: 'PDF', bild: 'Compartir imagen', bildw: 'Imagen', tipp: 'Queda mejor en papel grueso, impreso al «100 %» o en «Tamaño real». ¿Sin impresora? Guarda el PDF y llévalo a una copistería, o envía la imagen.', privat: 'Los nombres y el mensaje se quedan en tu dispositivo. Solo el código va a nuestra caja para comprobarlo y solo se guarda tu borrador en este navegador.',
  warte: 'Un momento, el vale se está preparando.', fehl: 'No ha funcionado. Inténtalo de nuevo o abre esta página en Chrome o Safari.', druckhilfe: '¿No se abre la ventana de impresión? Guarda el PDF e imprímelo desde ahí.', imp: 'Aviso legal', dat: 'Privacidad', schau: 'Vista previa', datei: 'Vale-regalo' }
};
/** Läuft die Seite in der Store-App? Dieselben Merkmale wie storeApp() in lp/kauf.js; das ganze Kaufmodul wird hier nicht geladen. */
function inApp(){
  // Nur der Start aus der App zählt, gemerkt für dieses Fenster. Ein dauerhaftes Merkmal würde auch die von der Website installierte App treffen.
  try { if (/[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '')){ sessionStorage.setItem('tf_twa', '1'); return true; } return sessionStorage.getItem('tf_twa') === '1'; } catch (e) { return /[?&]quelle=twa(&|$)/.test(location.search); }
}
const APP = inApp();

/* ---------- Angaben ---------- */
const adr = () => new URLSearchParams(location.hash.slice(1));
const heute = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const land = (navigator.languages || [navigator.language || '']).join(' ');
const A = { v: 'zeitung', motiv: 'london', name: '', von: '', anlass: 'geburtstag', anlasstext: '', text: null, format: 'blatt', papier: /-(US|CA|MX)\b/.test((navigator.language || '')) ? 'letter' : 'a4', datum: heute(), code: '', n: 3, l: 'de' };
const tag = heute().slice(5); if (tag >= '11-01' && tag <= '12-26') A.anlass = 'weihnachten';
try { const g = JSON.parse(localStorage.getItem(MERK) || '{}'); for (const k of ['v', 'motiv', 'name', 'von', 'anlass', 'anlasstext', 'text', 'format', 'papier']) if (typeof g[k] === 'string') A[k] = g[k]; } catch (e) {}
let vonAussen = false, roh = '';   // Code kam über die Adresse; roh = dort stand ein unvollständiger Code
function ausAdresse(){
  const h = adr(), z = (h.get('code') || '').trim(), c = G.codeAus(z), war = vonAussen; vonAussen = !!c && c !== G.MUSTER; roh = vonAussen || c === G.MUSTER ? '' : z.slice(0, 40);
  // Ein neuer Link gilt ganz: Bei fehlendem oder falschem Code darf der vorige nie auf dem Gutschein stehen bleiben. Selbst Getipptes bleibt, wenn der Link gar keinen Code nennt.
  if (vonAussen) A.code = c; else if (war || z) A.code = '';
  A.n = h.get('n') === '5' ? 5 : 3;
  const w = (h.get('l') || '').slice(0, 2), b = (land.match(/\b(de|en|fr|it|es)\b/) || [])[0]; A.l = SPR.includes(w) ? w : SPR.includes(b) ? b : 'en';
  if (G.VORLAGEN.includes(h.get('v'))) A.v = h.get('v');
  if (h.has('a') && (G.ANLAESSE.includes(h.get('a')) || h.get('a') === 'eigen')){ A.anlass = h.get('a'); A.text = null; }   // Verweise der Geschenkseite
  if (h.get('name')) A.name = h.get('name').slice(0, 60);
}
const merken = () => { const { code, datum, n, l, ...g } = A; if (g.text === null) delete g.text; try { localStorage.setItem(MERK, JSON.stringify(g)); } catch (e) {} };   // der Code wird nie gespeichert
// Prüfung 27.12. (M15): Erst die Kasse bestätigt den Code und nennt die Zahl der Fälle (POST /paket, liest nur, löst nichts ein).
// Ein unbekannter oder erstatteter Code bleibt ein Muster. Antwortet die Kasse nicht, gilt wie bisher die Form des Codes.
const KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev', geprueft = {}, laeuft = {};
const echt = () => !!A.code && A.code !== G.MUSTER && geprueft[A.code] !== false;
const bild = () => ({ ...A, code: echt() ? A.code : '' });
async function codePruefen(){
  const c = A.code; if (!c || c === G.MUSTER || c in geprueft || laeuft[c]) return; laeuft[c] = 1;
  // Nie die Gerätenummer: eine Kennung nur für diese eine Abfrage (die Kasse verlangt eine, gebunden wird nichts).
  const id = 'gs' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 14);
  const ab = typeof AbortController === 'function' ? new AbortController() : null, uhr = ab && setTimeout(() => ab.abort(), 10000);
  try {
    const r = await fetch(KASSE + '/paket', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: c, spieler: id }), ...(ab ? { signal: ab.signal } : {}) });
    const d = await r.json().catch(() => null);
    if (r.ok && d && d.ok && (d.n === 3 || d.n === 5)) geprueft[c] = { n: d.n };
    else if (r.status === 404 || r.status === 410) geprueft[c] = false;
    else return;
  } catch (e) { return; } finally { if (uhr) clearTimeout(uhr); delete laeuft[c]; }
  if (A.code !== c) return;
  if (geprueft[c]) A.n = geprueft[c].n;
  if (geprueft[c] === false) $('codef').hidden = false;   // über den Link gekommen und unbekannt: Feld zeigen, damit man den Hinweis sieht und berichtigen kann
  codehilfe(); stand(T[A.l]); neu();
}

/* ---------- Oberfläche ---------- */
const VN = { zeitung: 'vz', noir: 'vn', telegramm: 'vt', urkunde: 'vu' };
$('v').innerHTML = G.VORLAGEN.map(v => `<label><input type="radio" name="v" value="${v}"><canvas data-v="${v}"></canvas><span></span></label>`).join('');
$('m').innerHTML = G.MOTIVE.map(m => `<label><input type="radio" name="motiv" value="${m}"><img src="../../lp/gutschein/${m}_k.webp" alt="" loading="lazy" width="480" height="500"><span></span></label>`).join('');
function stand(t){
  const p = $('stand'); p.textContent = '';
  if (echt()){ const [a, b] = t.mit.split('{code}'), c = document.createElement('b'); c.textContent = A.code; p.append(a, c, b); }
  else { p.append(t.ohne); if (!APP){ const a = document.createElement('a'); a.href = (GESCHENKSEITE[A.l] || GESCHENKSEITE.en) + '#kaufen'; a.textContent = t.kauf; p.append(' ', a); } }
  $('drucken').textContent = echt() ? t.drucken : t.muster;
}
function sprache(){
  const t = T[A.l]; document.documentElement.lang = A.l; document.title = t.titel + ' | Truth Files'; $('l').value = A.l;
  document.querySelectorAll('[data-t]').forEach(x => { x.textContent = t[x.dataset.t]; });
  document.querySelectorAll('#v label').forEach(x => { x.lastChild.textContent = t[VN[x.firstChild.value]]; });
  document.querySelectorAll('#m label').forEach((x, i) => { x.lastChild.textContent = t.mm[i]; });
  $('anlass').innerHTML = G.ANLAESSE.map(a => `<option value="${a}">${TFGTexte[A.l].a[a][0]}</option>`).join('') + `<option value="eigen">${t.selbst}</option>`; $('anlass').value = A.anlass;
  $('schau').setAttribute('aria-label', t.schau); $('mini').setAttribute('aria-label', t.schau); $('pdf').textContent = t.pdf; $('bild').textContent = teilbar ? t.bild : t.bildw;
  const w = GESCHENKSEITE[A.l] ? A.l : 'en'; $('heim').href = `/${w}/`; $('imp').href = `/${w}/${{ de: 'impressum', en: 'legal-notice', fr: 'mentions-legales', it: 'note-legali', es: 'aviso-legal' }[w]}/`; $('dat').href = `/${w}/${{ de: 'datenschutz', en: 'privacy', fr: 'confidentialite', it: 'privacy', es: 'privacidad' }[w]}/`;
  codehilfe(); stand(t);
}
function codehilfe(){ const t = T[A.l], w = $('code').value.trim(), s = $('codeh'); s.className = ''; s.textContent = !w ? t.codeh : geprueft[A.code] === false ? t.codeweg : echt() ? t.codeok : t.codenein; if (w && !echt()) s.className = 'falsch'; codePruefen(); $('code').setAttribute('aria-invalid', w && !echt() ? 'true' : 'false'); }
function felder(){
  for (const k of ['name', 'von', 'anlass', 'anlasstext', 'datum', 'papier']) $(k).value = A[k];
  document.querySelectorAll('input[type=radio]').forEach(r => { r.checked = A[r.name] === r.value; }); $('code').value = A.code || roh; abhaengig(); codehilfe();
}
function abhaengig(){
  $('eigenf').hidden = A.anlass !== 'eigen'; $('motf').hidden = A.v !== 'zeitung' && A.v !== 'noir'; $('falten').hidden = A.format !== 'karte'; $('fig2').hidden = A.format !== 'karte'; $('schau').classList.toggle('karte', A.format === 'karte'); $('codef').hidden = vonAussen && geprueft[A.code] !== false;
  const vor = (TFGTexte[A.l].a[A.anlass] || TFGTexte[A.l].a.einfach)[2]; if (A.text === null || document.activeElement !== $('text')) $('text').value = A.text === null ? vor : A.text; $('vorschlag').hidden = A.text === null || A.text === vor;
  const t = T[A.l]; $('u1').textContent = A.format === 'karte' ? t.aussen : t.ganz; $('u2').textContent = t.innen;
}

/* ---------- Vorschau ---------- */
let uhr = 0, uhr2 = 0; const dpr = Math.min(2, window.devicePixelRatio || 1);
async function malen(){
  const k = A.format === 'karte', c = $('c1'), w = Math.min(1120, Math.max(560, Math.round((c.clientWidth || 340) * dpr)));
  try {
    await Promise.all([G.zeichne(c, bild(), w, k ? 'front' : null), k ? G.zeichne($('c2'), bild(), Math.min(1400, Math.max(900, Math.round(($('c2').clientWidth || 340) * dpr))), 'innen') : 0]);
    const m = $('c3'); m.width = 114; m.height = Math.round(114 * c.height / c.width); m.getContext('2d').drawImage(c, 0, 0, m.width, m.height);
    c.style.aspectRatio = c.width + '/' + c.height; const d = G.daten(bild()); c.setAttribute('aria-label', [d.fuer, d.anlass, d.faelle, echt() ? d.code : d.t.muster].join(', ')); $('c2').setAttribute('aria-label', d.gruss);
  } catch (e) { melde(T[A.l].fehl); }
}
const kleine = () => document.querySelectorAll('#v canvas').forEach(c => G.zeichne(c, { ...bild(), v: c.dataset.v, format: 'blatt', papier: 'a4' }, 300).catch(() => {}));
function neu(){ merken(); abhaengig(); clearTimeout(uhr); uhr = setTimeout(malen, 90); clearTimeout(uhr2); uhr2 = setTimeout(kleine, 700); }

/* ---------- Ausgabe ---------- */
let mu = 0; function melde(s, bleib){ const m = $('meldung'); clearTimeout(mu); m.textContent = s || ''; m.hidden = !s; if (s && !bleib) mu = setTimeout(() => { m.hidden = true; }, 7000); }
const datei = e => `${T[A.l].datei}${A.name ? '-' + A.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40) : ''}.${e}`;
const lege = (b, n) => { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
const teilbar = (() => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }) && matchMedia('(pointer:coarse)').matches; } catch (e) { return false; } })();
async function tu(knopf, was){
  const alle = ['drucken', 'pdf', 'bild'].map($); alle.forEach(b => { b.disabled = true; }); melde(T[A.l].warte, true);
  try { await new Promise(r => setTimeout(r, 30)); await was(); } catch (e) { melde(e && e.name === 'AbortError' ? '' : T[A.l].fehl); } finally { alle.forEach(b => { b.disabled = false; }); }
}
const seitenmass = document.head.appendChild(document.createElement('style'));
let bildUrl = '';
$('drucken').onclick = () => tu('drucken', async () => {
  const b = await G.jpg(bild()), i = new Image(); URL.revokeObjectURL(bildUrl); bildUrl = i.src = URL.createObjectURL(b); i.alt = ''; await i.decode();
  $('bogen').replaceChildren(i); seitenmass.textContent = `@media print{@page{size:${A.papier === 'letter' ? 'letter' : 'A4'} portrait;margin:0}}`;
  melde(T[A.l].druckhilfe); window.print();
});
$('pdf').onclick = () => tu('pdf', async () => { const n = datei('pdf'); lege(await G.pdf(bild()), n); melde(''); });
let fertig = null;   // zum Teilen braucht der Browser einen frischen Fingertipp; dauert das Zeichnen zu lange, liegt das Bild beim zweiten Tippen schon bereit
$('bild').onclick = () => tu('bild', async () => {
  const s = JSON.stringify(A); if (!fertig || fertig.s !== s) fertig = { s, b: await G.jpg(bild()) };
  if (teilbar){ try { await navigator.share({ files: [new File([fertig.b], datei('jpg'), { type: 'image/jpeg' })] }); melde(''); return; } catch (e) { if (e.name === 'AbortError'){ melde(''); return; } } }
  lege(fertig.b, datei('jpg')); melde('');
});

/* ---------- Eingaben ---------- */
$('f').addEventListener('submit', e => e.preventDefault());
$('f').addEventListener('input', e => {
  const x = e.target;
  if (x.type === 'radio') A[x.name] = x.value;
  else if (x.id === 'code'){ roh = ''; A.code = G.codeAus(x.value); codehilfe(); stand(T[A.l]); }
  else if (x.id === 'text') A.text = x.value;
  else if (x.id === 'anlass'){ A.anlass = x.value; A.text = null; }   // neuer Anlass, neuer Vorschlag
  else if (x.id in A) A[x.id] = x.value;
  neu(); if (x.id === 'anlass' && x.value === 'eigen') $('anlasstext').focus();
});
$('code').addEventListener('blur', () => { if (A.code) $('code').value = A.code; });
$('vorschlag').onclick = () => { A.text = null; neu(); $('text').focus(); };
$('l').onchange = () => { A.l = $('l').value; const h = adr(); h.set('l', A.l); history.replaceState(null, '', '#' + h); sprache(); neu(); };
$('mini').onclick = () => $('schau').scrollIntoView({ block: 'start' });
addEventListener('hashchange', () => { ausAdresse(); sprache(); felder(); neu(); });
if (!G.VORLAGEN.includes(A.v)) A.v = 'zeitung';
ausAdresse(); sprache(); felder(); malen().then(kleine);
})();
