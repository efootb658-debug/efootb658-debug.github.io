// Naikkan nomor VERSI setiap kali app.html diperbarui agar pengguna mendapat versi baru.
const VERSI = 'gichat-v8';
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

/* ===== NOTIFIKASI ===== */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch (x) {}
  const ios = /iPhone|iPad/.test(self.navigator.userAgent);
  const opsi = { body: d.body || 'Pesan baru', icon: 'icons/icon-192.png', data: { chatId: d.chatId || '' } };
  const tampil = () => self.registration.showNotification(d.title || 'GiChat', opsi);
  // iPhone: tampilkan LANGSUNG tanpa menunggu apa pun, dan tanpa tag
  if (ios) { e.waitUntil(tampil()); return; }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    if (ws.some(w => w.visibilityState === 'visible')) return;
    Object.assign(opsi, { tag: d.chatId || 'gichat', renotify: true });
    return tampil();
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const chatId = (e.notification.data || {}).chatId || '';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(x => x.url.includes('app.html'));
    if (w) { w.postMessage({ type: 'gc-open', chatId }); return w.focus(); }
    return self.clients.openWindow('./app.html' + (chatId ? '?chat=' + encodeURIComponent(chatId) : ''));
  }));
});
