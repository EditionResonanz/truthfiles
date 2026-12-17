/* Truth Files · Service Worker
   Seiten: erst Netz, bei Funkloch aus dem Speicher.
   Bilder, Schriften, Skripte: aus dem Speicher, im Hintergrund aufgefrischt.
   Ton (MP3): wird nicht abgefangen, damit Vorspulen (Range-Anfragen) sicher funktioniert. */
const V = 'tf-13';
const SHELL = ['/spiel.html', '/icons/icon-192.png', '/lp/fonts.css'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.mp3$/i.test(u.pathname) || r.headers.has('range')) return;
  if (r.mode === 'navigate' || /\.html?$/.test(u.pathname) || u.pathname.endsWith('/')){
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r, {ignoreSearch:true}).then(m => m || caches.match('/spiel.html'))));
    return;
  }
  if (/\.(webp|png|jpe?g|svg|woff2|css|js|json|webmanifest)$/i.test(u.pathname)){
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => {
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => m);
      return m || net;
    })));
  }
});
