// Guarda os arquivos do app para abrir rápido e para a tela aparecer mesmo sem internet.
// Tenta a internet primeiro (assim as atualizações chegam) e usa o guardado se estiver offline.
const CACHE = 'meu-mapa-v7';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(chaves =>
      Promise.all(chaves.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = e.request.url;
  if (e.request.method !== 'GET') return;
  // Só os arquivos do app e do Leaflet ficam guardados.
  // Imagens do mapa, busca de endereços e rotas vão direto para a internet.
  const doApp = url.startsWith(self.location.origin) || url.includes('cdnjs.cloudflare.com');
  if (!doApp) return;

  e.respondWith(
    fetch(e.request)
      .then(resp => {
        const copia = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return resp;
      })
      .catch(() => caches.match(e.request))
  );
});
