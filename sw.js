// Guarda os arquivos do app para abrir rápido (e a tela aparecer mesmo sem internet)
const CACHE = 'meu-mapa-v1';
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
    )
  );
});

self.addEventListener('fetch', e => {
  // Só mexe nos arquivos do app; as imagens do mapa vão direto para a internet
  if (e.request.url.includes('basemaps.cartocdn.com')) return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
