// Naikkan nomor VERSI setiap kali app.html diperbarui agar pengguna mendapat versi baru.
const VERSI = 'gichat-v11';
const INTI = ['./', './app.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSI && k !== 'gc-pushlog').map(k => caches.delete(k))))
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
/* SEMENTARA (diagnosa notif): catat tiap push yang MASUK ke HP dan tiap notif yang berhasil TAMPIL.
   Dibaca app saat dibuka (toast "Push: masuk X, tampil Y"). */
let rantai = Promise.resolve();
const catat = (k, m) => rantai = rantai.then(async () => {
  try {
    const c = await caches.open('gc-pushlog'), r = await c.match('log'), a = r ? await r.json() : [];
    a.push({ t: Date.now(), k, m: m || '' });
    await c.put('log', new Response(JSON.stringify(a.slice(-40))));
  } catch (x) {}
});
self.addEventListener('push', e => {
  let d = {};
  /* terima bentuk payload apa pun dari worker: {data:{...}}, {notification:{...}} atau langsung {title,body} */
  try { const j = e.data.json() || {}; d = Object.assign({}, j, j.notification || {}, j.data || {}); } catch (x) {}
  const ios = /iPhone|iPad/.test(self.navigator.userAgent);
  const opsi = { body: d.body || 'Pesan baru', icon: 'icons/icon-192.png', data: { chatId: d.chatId || '' } };
  catat('rx');
  /* kabari halaman yang sedang hidup: push ini sudah ditangani server, jangan buat notif lokal ganda */
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => ws.forEach(w => w.postMessage({ type: 'gc-push', chatId: d.chatId || '' }))).catch(() => {}));
  const tampil = () => self.registration.showNotification(d.title || 'GiChat', opsi)
    .then(() => catat('shown'), err => { catat('err', String(err && err.message || err)); throw err; });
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
