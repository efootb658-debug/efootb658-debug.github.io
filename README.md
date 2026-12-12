# GiChat — paket web (PWA)

Isi paket
- `index.html`   halaman unduh/pasang (tombol "Pasang aplikasi" + panduan iPhone/Android/komputer)
- `app.html`     aplikasi GiChat
- `manifest.webmanifest`, `sw.js`, `icons/`   syarat agar bisa dipasang & jalan offline
- `_headers`     pengaturan cache untuk Netlify / Cloudflare Pages

## Cara online-kan (gratis, pilih salah satu)
Wajib **HTTPS** (semua layanan di bawah otomatis HTTPS). Di `http://` biasa, tombol pasang tidak muncul.
1. **Netlify**: buka app.netlify.com/drop, seret folder ini ke halaman itu. Selesai, dapat alamat `xxx.netlify.app`.
2. **Cloudflare Pages**: Create project, Direct Upload, unggah folder ini.
3. **Firebase Hosting** (cocok bila nanti pakai Firebase untuk login/chat): `firebase init hosting`, public folder = folder ini, lalu `firebase deploy`.

Bagikan alamat `https://domain-anda/` ke pengguna. Mereka membuka alamat itu lalu mengikuti panduan di halaman.

## Setiap kali memperbarui aplikasi
1. Ganti isi `app.html`.
2. Di `sw.js`, naikkan `VERSI` (mis. `gichat-v1` menjadi `gichat-v2`), lalu unggah ulang.
Pengguna mendapat versi baru saat membuka aplikasi dua kali.

## Catatan
- Alamat `https://gichat.app/...` di dalam aplikasi (tautan undangan/QR) harus diganti dengan domain Anda.
- Bungkus APK Android tanpa Play Store (opsional): pwabuilder.com, masukkan alamat situs, pilih Android, unduh APK untuk dibagikan langsung.
- iPhone tidak bisa memasang file seperti APK di luar App Store; jalur resminya hanya PWA ini.
