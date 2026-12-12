// Naikkan nomor VERSI setiap kali app.html diperbarui agar pengguna mendapat versi baru.
const VERSI = 'gichat-v3';
const INTI = ['./', './app.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; // API luar (Firebase, iTunes, dll) lewat langsung
  if (r.mode === 'navigate') {            // halaman: utamakan versi terbaru, cadangan dari cache saat offline
    e.respondWith(fetch(r).then(res => { const salin = res.clone(); caches.open(VERSI).then(c => c.put(r, salin)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./app.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => {   // aset: cache dulu, perbarui di latar belakang
    const jaringan = fetch(r).then(res => { if (res.ok) { const salin = res.clone(); caches.open(VERSI).then(c => c.put(r, salin)); } return res; }).catch(() => m);
    return m || jaringan;
  }));
});
