/* Primer Play — funciona sin conexión después de la primera visita */
const CACHE = 'primer-play-v18-3';
const BASE = ['./', 'index.html', 'app.js?v=1.18.3', 'plantillas.js?v=1.18.3', 'contratos.js?v=1.18.3', 'licencias-config.js?v=1.18.3', 'contenido.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'pdf-lib.min.js', 'RPDA-01.pdf', 'RPDA-01-A1.pdf', 'RPDA-01-A2.pdf', 'formatos.json', 'l.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin && url.host.endsWith('.supabase.co')) return;
  // El panel de licencias siempre se carga fresco de internet (nunca desde la memoria de la app)
  if (url.pathname.endsWith('admin.html') || url.pathname.endsWith('qrcode.js')) return;
  // El contenido siempre se busca primero en internet para recibir actualizaciones
  if (url.pathname.endsWith('version.json')) return;
  if (url.pathname.endsWith('contenido.json') || url.pathname.endsWith('formatos.json') || url.pathname.includes('/formatos/')) {
    e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  // Tipografías de Google: se guardan la primera vez para que los diseños funcionen sin conexión
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const copia = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return res; })));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok && url.origin === location.origin) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return res;
  })));
});
