// Offline-Speicher der installierten App. bau.cjs setzt Fassung und Dateiliste ein und schreibt sw.js
const SPEICHER = 'tier-galopp-03c3ae4ccccb', DATEIEN = ["./","Maehnen-Galopp.html","index.html","app.webmanifest","symbol/symbol-192.png","symbol/symbol-512.png","symbol/symbol-maske-512.png"];
addEventListener('install', (e) => e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k.startsWith('tier-galopp-') && k !== SPEICHER).map(k => caches.delete(k)))).then(() => clients.claim()))); // nur eigene alte Fassungen, unter derselben Adresse liegen auch andere Spiele
addEventListener('fetch', (e) => { if (e.request.method === 'GET' && e.request.url.startsWith(registration.scope)) e.respondWith(caches.open(SPEICHER).then(c => c.match(e.request, { ignoreSearch: true })).then(a => a || fetch(e.request))); });
