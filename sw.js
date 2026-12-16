/* Aprenem amb jocs 1r · mode sense connexió per a tot el portal (un sol service worker a l'arrel) */
importScripts('comu/js/versio.js');
const CACHE = 'aprenen-1r-' + self.VERSIO.numero;
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './comu/css/estils.css', './comu/fonts/andika-400.woff2', './comu/fonts/andika-700.woff2', './comu/fonts/playwrite-es.woff2',
  './comu/js/versio.js', './comu/js/nucli.js', './comu/js/euros.js', './comu/js/cataleg.js', './comu/js/temps.js', './comu/js/nuvol-config.js', './comu/js/nuvol.js', './privacitat.html', './comu/js/portal.js', './comu/js/pares.js', './comu/js/materia.js',
  './matematiques/index.html',
  './matematiques/desenes/index.html', './matematiques/desenes/materials.js', './matematiques/desenes/explica.js', './matematiques/desenes/desenes.js', './matematiques/desenes/pares.js',
  './matematiques/unitats-temps/index.html', './matematiques/unitats-temps/rellotge.js', './matematiques/unitats-temps/calendari.js', './matematiques/unitats-temps/explica.js', './matematiques/unitats-temps/unitats.js', './matematiques/unitats-temps/pares.js',
  './img/icona.svg', './img/icona-180.png', './img/icona-192.png', './img/icona-512.png'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('aprenen-1r-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // primer la xarxa (per rebre les novetats) i, si no n'hi ha, la còpia desada; només desem respostes bones
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(m => m || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined))));
});
