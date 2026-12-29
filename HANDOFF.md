# Studio lengkap · 30 Desember 2026

Checkpoint dari `feat/living-room` di atas `65b7d93`. Satu ruangan lengkap, tur, zoom ke layar, 21 titik interaksi, 31 bagian bergerak, suara kucing, model gamepad, sumber Blender dan 14 tes sudah ada. Model dan tiga atlas ada di `public/studio`. Gamepad dan 36 sudut pandang ada di `public/media`. Logika ada di `components/world` dan `scripts/studio`. Rilis sebelumnya di bawah masih berlaku untuk produksi sampai PR baru merged.

Resume prompt — Lanjutkan dari feat/living-room, periksa status Vercel untuk commit terakhir. Poles Story, Project index dan Playground, uji desktop dan ponsel, jalankan npm run check, lalu merge aman setelah preview hijau dan periksa https://jaisyporto.vercel.app/world. Gunakan hanya fakta CV dan chat.

# Studio interaktif · 30 Desember 2026

[PR #11](https://github.com/syberke/BERKE_PORTOFOLIO/pull/11) menggabungkan perubahan dari `feat/interactive-studio` ke `main` dengan titik awal [fd5213c](https://github.com/syberke/BERKE_PORTOFOLIO/commit/fd5213c90cc50e1b6e2e5cdcf2bead3475ed82f4). Versi sebelumnya ada di [PR #10](https://github.com/syberke/BERKE_PORTOFOLIO/pull/10). Cek status merge dan hasil deploy terakhir di PR. [Commit awal studio](https://github.com/syberke/BERKE_PORTOFOLIO/commit/b2ccfb6e5654cd3ee6129904708f4bb60439421e) sudah lolos [preview Vercel](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/76gXV7TxeFBrRjkvT1oerkQ6QBQB).

## Isi rilis

- [Story](https://jaisyporto.vercel.app/) menampilkan studio yang sama dari sudut berbeda mengikuti scroll. Objek krom bergerak dari sampul ke kartu, proyek, profil, lab, riwayat hingga kontak. Cek `app/page.jsx`, `app/stage.css`, `components/motion/Director.jsx`, `components/sections/Hero.jsx` dan `Atlas.jsx`.
- [3D Room](https://jaisyporto.vercel.app/world) memuat satu studio, 12 objek dan kontrol sentuh, pointer serta keyboard. `components/world/Stage.jsx`, `objects.mjs`, `projection.mjs`, `renderer.js` dan `paint.worker.js` mengatur tur, pemilihan benda, perspektif layar CRT, WebGL dan render CPU. `World.jsx` mengatur GSAP dan Anime.js. CSS antarmuka ada di `app/world/`.
- `Computer.jsx` dan `Pages.jsx` menampilkan tujuh aplikasi Berke OS. Buka monitor, tekan ikon, geser jendela atau gunakan Escape. Pilih avatar di pojok kiri bawah. `Bits.jsx` dan `bits.mjs` menangani permainan 30 detik. Tombol A/D, panah, drag atau sentuh untuk memainkan kapal. Tekan P untuk jeda. Rekor disimpan lokal pada perangkat.
- [Model Meshopt](https://jaisyporto.vercel.app/studio/studio.glb) memakai [shell.webp](https://jaisyporto.vercel.app/studio/shell.webp) dan [objects.webp](https://jaisyporto.vercel.app/studio/objects.webp). Total tiga berkas 573.108 byte. Poster [studio](https://jaisyporto.vercel.app/studio/studio.webp) dan [entrance](https://jaisyporto.vercel.app/studio/entrance.webp) tersedia saat memuat. Blender hanya diperlukan untuk mengubah model. Pipeline ada di `scripts/studio/` dan petunjuk ada di [README](README.md).
- Data profil tetap dari CV dan nama proyek yang dikirim di chat. Detail Mizan, PTC Engage dan UMKM tersedia untuk diisi di `data/portfolio.js` pada `ADD_MY_PROJECT_DATA`. Ganti slot `REPLACE_WITH_MY_MEDIA` dengan materi asli jika sudah tersedia. Ilustrasi profil merupakan karya visual sementara.

## Pemeriksaan

Jalankan `npm ci` dengan Node 24 lalu `npm run check` untuk ESLint, pemeriksaan tipe, sebelas tes Node dan build Next.js. Tes meliputi dekode Meshopt, proyeksi layar, klik raycaster pada semua benda, jangkauan tur seluler, skor, nyawa dan waktu saat frame lambat. Ekspor statis memakai `PORTFOLIO_STATIC=1 npm run build`. Vercel menggunakan build Next.js biasa.

Browser pengujian memakai renderer CPU. Story, tur, klik monitor langsung, lampu, hujan, daftar objek, profil, proyek, kontak, kontrol jendela, permainan dan jeda diperiksa. Lebar layar mencakup 320, 390, 412, 768, 844, desktop dan 1920 piksel. Performa WebGL pada GPU fisik belum diukur.

## Resume prompt

Baca HANDOFF.md dan periksa PR #11, SHA di main, status Vercel serta git status. Jika PR sudah merged dan produksi sesuai, lanjut dari main. Jika masih terbuka, lanjut dari feat/interactive-studio. Jalankan npm run check untuk perubahan kode, pastikan preview berhasil sebelum merge, lalu cocokkan /, /world dan lima berkas /studio/ dengan produksi jaisyporto.vercel.app. Pertahankan sumber profil dan proyek dari CV serta chat.
