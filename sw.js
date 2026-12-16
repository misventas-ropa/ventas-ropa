// Mis ventas de ropa: permite instalar la app y abrirla aunque no haya internet.
const CACHE = 'ventas-ropa-v1';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest?v=3', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('ventas-ropa-')||k.startsWith('mis-ventas-')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Primero intenta internet (para tener siempre la última versión); si no hay, usa lo guardado.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
