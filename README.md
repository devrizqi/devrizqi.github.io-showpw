# Web Prank Jumpscare (GitHub Pages Ready)

Proyek web statis ringan yang menyamar sebagai halaman error koneksi (*"Halaman Tidak Dapat Dimuat"*), memancing klik pertama untuk membuka kunci audio & fullscreen browser, menampilkan animasi loading singkat, lalu memicu jumpscare secara instan.

## Fitur Utama
- **100% Self-Contained**: Visual wajah horor berbasis SVG dan audio teriakan sintetis berbasis Web Audio API (tanpa delay buffering & bebas error 404).
- **Penyamaran Link Preview**: Dilengkapi meta tag OpenGraph netral agar preview link di WhatsApp, Telegram, atau Discord tidak membocorkan kata "prank" atau "jumpscare".
- **Efek Lengkap**: Auto-fullscreen saat klik (jika didukung browser), *screen shake*, *glitch flash*, dan getar HP (`navigator.vibrate` di Android).
- **Dukungan Aset Lokal Opsional**: Bisa diganti dengan GIF/gambar dan MP3 sendiri lewat `CONFIG` di `script.js`.

## Cara Deploy ke GitHub Pages
1. Push seluruh file (`index.html`, `style.css`, `script.js`, `README.md`) ke repository GitHub kamu.
2. Buka **Settings** -> **Pages** pada repository tersebut.
3. Pada bagian **Build and deployment**, pilih:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` dan folder `/ (root)`
4. Klik **Save**, tunggu 1–2 menit hingga link GitHub Pages aktif.

## Kustomisasi (Opsional)
Buka `script.js` dan ubah objek `CONFIG`:
- `delayMs`: Ubah durasi jeda loading sebelum jumpscare muncul (default `2500` ms).
- `customImageUrl` / `customAudioUrl`: Isi dengan path aset lokal (misalnya `assets/clown.gif` dan `assets/scream.mp3`) jika ingin mengganti visual/audio bawaan.
