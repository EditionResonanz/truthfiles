/* Truth Files · Töne und Filme bei Cloudflare
   Feste Dateien liefert Cloudflare immer nur ganz (Status 200). Das Spiel springt aber in seinen
   Sammeldateien an eine Stelle, dafür brauchen Browser Teilabrufe (Status 206).
   Dieses Programm läuft nur für .mp3 und .mp4 (wrangler.jsonc, run_worker_first). */
export default {
  async fetch(anfrage, env) {
    const kopf = anfrage.headers;
    const bereich = anfrage.method === 'GET' ? kopf.get('Range') : null;
    const innen = new Headers(kopf);
    innen.delete('Range');
    innen.delete('If-Range');
    if (bereich) { innen.delete('If-None-Match'); innen.delete('If-Modified-Since'); }
    const datei = await env.ASSETS.fetch(new Request(anfrage.url, { method: anfrage.method, headers: innen }));
    if (datei.status !== 200) return datei;

    const h = new Headers(datei.headers);
    h.set('Accept-Ranges', 'bytes');
    const ganz = () => new Response(datei.body, { status: 200, headers: h });
    if (!bereich) return ganz();
    const wenn = kopf.get('If-Range');
    if (wenn && wenn !== datei.headers.get('ETag')) return ganz();
    // Nur ein einzelner Bereich; mehrere auf einmal darf der Server ganz beantworten.
    const m = /^bytes=(\d*)-(\d*)$/.exec(bereich.trim());
    if (!m || (!m[1] && !m[2])) return ganz();

    let puffer = null, laenge = Number(datei.headers.get('Content-Length'));
    if (!laenge) { puffer = await datei.arrayBuffer(); laenge = puffer.byteLength; }
    let von, bis;
    if (m[1]) { von = Number(m[1]); bis = m[2] ? Math.min(Number(m[2]), laenge - 1) : laenge - 1; }
    else { von = Math.max(laenge - Number(m[2]), 0); bis = laenge - 1; }
    if (von >= laenge || von > bis) {
      if (!puffer) await datei.body.cancel();
      h.delete('Content-Length');
      h.set('Content-Range', `bytes */${laenge}`);
      return new Response(null, { status: 416, headers: h });
    }
    h.set('Content-Range', `bytes ${von}-${bis}/${laenge}`);
    h.set('Content-Length', String(bis - von + 1));
    // Von vorn bis Ende: ohne Umweg durchreichen, das kostet keine Rechenzeit.
    if (!puffer && von === 0 && bis === laenge - 1) {
      return new Response(datei.body.pipeThrough(new FixedLengthStream(laenge)), { status: 206, headers: h });
    }
    if (!puffer) puffer = await datei.arrayBuffer();
    return new Response(puffer.slice(von, bis + 1), { status: 206, headers: h });
  }
};
