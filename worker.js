// Ponte per Google Foto: inoltra solo le due richieste di caricamento e aggiunge le intestazioni CORS.
// Non salva nulla e non legge il token: lo passa a Google così com'è.
const ORIGIN = 'https://elena-nobis.github.io';

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': ORIGIN,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Goog-Upload-Content-Type, X-Goog-Upload-Protocol, X-Goog-Upload-File-Name',
      'Access-Control-Max-Age': '86400'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.headers.get('Origin') !== ORIGIN) return new Response('Forbidden', { status: 403 });

    const path = new URL(request.url).pathname;
    if (request.method !== 'POST' || (path !== '/v1/uploads' && path !== '/v1/mediaItems:batchCreate')) {
      return new Response('Not found', { status: 404, headers: cors });
    }
    const upstream = await fetch('https://photoslibrary.googleapis.com' + path, {
      method: 'POST',
      headers: request.headers,
      body: request.body
    });
    const headers = new Headers(upstream.headers);
    for (const k in cors) headers.set(k, cors[k]);
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
