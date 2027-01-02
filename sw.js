/* Truth Files · Service Worker
   Seiten: erst Netz, bei Funkloch aus dem Speicher.
   Skripte und Formatvorlagen: aus dem Speicher, im Hintergrund aufgefrischt.
   Bilder und Schriften: eigener Speicher, der neue Fassungen überlebt (spart auf dem Handy bei jedem Livegang viele Megabyte).
     Geändertes Bild = neuer Dateiname. Wird ein Bild doch unter altem Namen ersetzt, seine Adresse in ERSETZT eintragen.
   Ton (MP3): wird nicht abgefangen, damit Vorspulen (Range-Anfragen) sicher funktioniert. */
const V = 'tf-208';
const FRISCH = ['/lp/menue/menue.js', '/lp/menue/menue.css', '/lp/geschenk.js', '/lp/geschenk.css', '/lp/kauf.js', '/lp/frei.js', '/lp/kaufknopf.css', '/lp/buch/buch.js', '/lp/buch/buch.css', '/lp/einloesen.js', '/lp/verhoer.js', '/lp/post.js', '/lp/wende/wende.js', '/lp/szenen/szenen.js','/lp/lack/lack.js','/lp/blatt/blatt.js','/lp/zettel/zettel.js','/lp/klammer/klammer.js','/lp/kreide/kreide.js','/lp/lotse/lotse.js','/lp/zug/zug.js','/lp/sturz/sturz.js','/lp/licht/licht.js','/lp/walze/walze.js', '/lp/faden/faden.js', '/lp/ort/ort.js', '/lp/stein/stein.js', '/lp/bote/bote.js', '/lp/lebend/lebend.js', '/lp/lebend/figur.js', '/lp/rueckblende/rueckblende.js', '/lp/tatort/tatort.js', '/lp/tatort/raum.js', '/lp/tatort/orte/lotte.js', '/lp/tatort/orte/dunkel.js', '/lp/tatort/russ.js', '/lp/karte/karte.js', '/lp/tatort/orte/apotheke.js', '/lp/tatort/orte/salon.js', '/lp/tatort/orte/praxis.js', '/lp/tatort/orte/kessler.js', '/lp/tatort/orte/crane.js', '/lp/tatort/orte/schneiderei.js', '/lp/tatort/orte/wohnung.js', '/lp/tatort/orte/halle.js', '/lp/tatort/orte/lepic.js', '/lp/tatort/orte/berti.js', '/lp/gasse/gasse.js', '/lp/voraus/voraus.js', '/lp/archiv/archiv.js', '/lp/gutschein/seite.js', '/lp/widerruf.js', '/lp/tag.js', '/lp/flucht/flucht.js', '/lp/hoeren.js', '/lp/app.js', '/lp/sofort.js', '/lp/fern.js', '/lp/jagd/werk.js', '/lp/jagd/druck.js', '/lp/logik/logik.js', '/lp/einstein/einstein.js', '/lp/rebus/rebus.js', '/lp/lebend/fall4/spur_de.json', '/lp/lebend/fall4/spur_en.json', '/lp/lebend/fall4/spur_fr.json', '/lp/lebend/fall4/spur_it.json', '/lp/lebend/fall4/spur_es.json'];
const DAUER = 'tf-bilder-1', HOECHSTENS = 700, TAG = 864e5;
const ERSETZT = ['/apple-touch-icon.png', '/fall3/img/cover.webp', '/fall3/img/ev_telegraphon.webp', '/lp/szenen/img/o_telefon.webp', '/fall2/img/ev_foto.webp', '/fall3/img/villa.webp', '/fall3/img/villa_g.webp', '/lp/tafel/beispiel_de.webp', '/lp/tafel/beispiel_en.webp', '/lp/tafel/beispiel_fr.webp', '/lp/tafel/beispiel_it.webp', '/lp/tafel/beispiel_es.webp'];
// M30: auch der App-Einstieg (Startadresse der installierten App), die Sprachseiten, Fall 2 und 3 und der Kaufbaustein
const SHELL = ['/spiel.html', '/icons/fall-192.png', '/lp/fonts.css', '/app/', '/lp/kauf.js', '/lp/verhoer.js', '/lp/app.js'];
// Rund 1 MB: nur vorab, wenn die Verbindung gut ist und niemand Daten spart, oder wenn das Gerät sie schon hatte.
const WEITER = ['/de/app/', '/en/app/', '/fr/app/', '/it/app/', '/es/app/', '/fall2/', '/fall3/', '/fall4/', '/fall5/', '/fall6/'];
const frisch = (c, p) => c.add(new Request(p, {cache: 'no-cache'})).catch(() => {});
const sparsam = () => { const n = self.navigator && self.navigator.connection; return !!n && (n.saveData || /2g|3g/.test(n.effectiveType || '')); };
// Adressen mit Kaufnummer, Prüfer-Code oder Bestätigungs-/Abmeldelink werden nie gespeichert (M13).
const PRIVAT = /[?&](kauf|pruefer|partner|t|a|token|code|sitzung|session_id)=/i;
const sauber = u => { const x = new URL(u); [...x.searchParams.keys()].forEach(k => { if (/^(kauf|pruefer|partner|t|a|token|code|sitzung|session_id)$/i.test(k)) x.searchParams.delete(k); }); return x.toString(); };
self.addEventListener('install', e => {
  // Jede Datei einzeln: fehlt eine, landen die anderen trotzdem im Speicher (addAll bräche sonst ganz ab).
  e.waitUntil(caches.open(V).then(async c => {
    await Promise.all(SHELL.map(p => frisch(c, p)));
    const spar = sparsam();
    for (const p of WEITER) if (!spar || await caches.match(p)) await frisch(c, p);
  }).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  // Alte Speicher (mit womöglich gespeicherten Kauf- oder Bestätigungsadressen) werden beim Wechsel ganz gelöscht.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== DAUER).map(k => caches.delete(k))))
    .then(() => ERSETZT.length ? caches.open(DAUER).then(c => Promise.all(ERSETZT.map(p => c.delete(p, {ignoreSearch: true})))) : 0)
    .then(() => self.clients.claim()));
});
// Nie mehr als HOECHSTENS Bilder behalten, die ältesten gehen zuerst.
let seit = 0;
const aufraeumen = async c => { if (++seit % 40 !== 1) return; const k = await c.keys(); for (const r of k.slice(0, Math.max(0, k.length - HOECHSTENS))) await c.delete(r); };
const alt = m => { const t = Date.parse(m.headers.get('date') || ''); return !(Date.now() - t < TAG); };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.mp3$/i.test(u.pathname) || r.headers.has('range')) return;
  if (r.mode === 'navigate' || /\.html?$/.test(u.pathname) || u.pathname.endsWith('/')){
    // Ohne Netz nur genau die angefragte Seite aus dem Speicher geben, nie eine andere Akte.
    // Mit privaten Angaben in der Adresse: nur aus dem Netz, nichts speichern; ohne Netz die bereinigte Seite (falls gespeichert).
    if (PRIVAT.test(u.search)){ e.respondWith(fetch(r, {cache: 'no-store'}).catch(() => caches.match(sauber(r.url), {ignoreSearch:true}).then(m => m || offline()))); return; }
    e.respondWith(fetch(r).then(res => { if (res.ok){ const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r, {ignoreSearch:true}).then(m => m || offline())));
    return;
  }
  // Kaufbaustein, Verhör-Baustein, Spielszenen und Anmeldung zur Fall-Benachrichtigung kommen immer frisch aus dem Netz (nur ohne Netz
  // aus dem Speicher): Nach einer Korrektur an Kasse oder Verhör-Server darf kein Gerät erst einmal die alte Fassung ausführen.
  // Alle Seiten laden dieselbe Datei, gleich mit welcher Versionsangabe.
  if (FRISCH.includes(u.pathname)){
    e.respondWith(fetch(r, {cache: 'no-cache'}).then(res => { if (res.ok){ const c = res.clone(); caches.open(V).then(x => x.put(u.pathname, c)); } return res; })
      .catch(() => caches.match(u.pathname).then(m => m || Response.error())));
    return;
  }
  if (/\.(webp|png|jpe?g|svg|woff2)$/i.test(u.pathname)){
    e.respondWith(caches.open(DAUER).then(c => c.match(r).then(m => {
      if (m && !alt(m)) return m;
      const net = fetch(r).then(res => { if (res.status === 200) e.waitUntil(c.put(r, res.clone()).then(() => aufraeumen(c)).catch(() => {})); return res; });
      if (!m) return net;
      e.waitUntil(net.catch(() => {})); return m;
    })).catch(() => fetch(r)));
    return;
  }
  if (/\.(css|js|json|webmanifest)$/i.test(u.pathname)){
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net;
    })));
  }
});

// Hinweis ohne Netz: erklärt, was los ist, und lädt auf Wunsch dieselbe Adresse neu.
function offline(){
  const n = ((self.navigator && self.navigator.language) || 'de').slice(0, 2).toLowerCase(), l = n === 'de' || n === 'fr' || n === 'it' || n === 'es' ? n : 'en';
  const t = {
    de: ['Keine Verbindung', 'Diese Seite ist auf deinem Gerät noch nicht gespeichert. Sobald du wieder online bist, öffnet sie sich hier.', 'Erneut versuchen'],
    en: ['No connection', 'This page is not stored on your device yet. As soon as you are online again, it will open here.', 'Try again'],
    it: ["Nessuna connessione", "Questa pagina non è ancora salvata sul tuo dispositivo. Appena torni online, si aprirà qui.", "Riprova"],
    fr: ['Pas de connexion', 'Cette page n’est pas encore enregistrée sur ton appareil. Dès que tu seras de nouveau en ligne, elle s’ouvrira ici.', 'Réessayer'],
    es: ["Sin conexión", "Esta página todavía no está guardada en tu dispositivo. En cuanto vuelvas a tener conexión, se abrirá aquí.", "Reintentar"]}[l];
  return new Response(`<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Truth Files</title><meta name="theme-color" content="#0b0908"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0908;color:#efe6d4;font:17px/1.55 Georgia,serif;text-align:center}main{max-width:26em;padding:28px}h1{font-size:28px;margin:0 0 12px}p{color:#d9ccb6;margin:0 0 22px}a{display:inline-block;background:#b01f1f;color:#fff;text-decoration:none;font:700 16px system-ui,sans-serif;padding:14px 22px;border-radius:10px}</style></head><body><main><h1>${t[0]}</h1><p>${t[1]}</p><a href="">${t[2]}</a></main></body></html>`,
    {status: 503, headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store'}});
}
