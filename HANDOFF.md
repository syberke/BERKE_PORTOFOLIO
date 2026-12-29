# Studio interaktif · 30 Desember 2026

Branch `feat/interactive-studio` berawal dari `fd5213c`. Checkpoint lokal `f0f0c96` menyimpan pipeline Blender. Model akhir, dua atlas WebP dan poster ada di `public/studio/`. Dua belas objek sudah dipasang. Story mengikuti ruangan, dan di /world tersedia tur, Berke OS, tujuh aplikasi dan game Bits. Sembilan tes lulus setelah penyesuaian kamera seluler. Produksi masih PR #10.

## Resume prompt

Buka feat/interactive-studio dan baca HANDOFF.md. Uji navigasi Story, aksi objek, desktop dan game di browser serta npm run check. Push ke syberke/BERKE_PORTOFOLIO, pastikan Vercel preview lulus, merge aman dan verifikasi produksi jaisyporto.vercel.app beserta /world dan aset /studio.

---
# Story & Seaside Line

30 Desember 2026 · Branch `feat/continuous-story-world` mulai dari `b18b773` di `main`. Commit [5266b57](https://github.com/syberke/BERKE_PORTOFOLIO/commit/5266b573d1cec8986da7ec2dfc464f603182ba7e) menyimpan jalur objek dan kartu Story.

- [Story](https://jaisyporto.vercel.app/) memakai `app/story.css`, `components/sections/Atlas.jsx`, `components/motion/Choreography.js`, `path.mjs`, Hero, Director, Viewer dan Scene. Satu [model krom](https://jaisyporto.vercel.app/media/continuous.glb) berpindah dari hero lewat atlas, galeri, profil, lab, riwayat dan kontak. Pengguna yang memilih pengurangan gerakan mendapat tata letak statis.
- [Seaside Line](https://jaisyporto.vercel.app/world) memakai `app/world/` dan `components/world/`. Kamera perspektif, rig Aki/Mio/Ren, geometri stasiun, kereta, penanda dan kelopak dirender dari mesh Three.js. Ada jalur WebGL 2 dan rasterisasi dengan CPU. Latar jauh [coast.webp](https://jaisyporto.vercel.app/media/coast.webp) dan tiga ikon karakter tersedia di `public/media/`.
- Gerak melalui WASD, panah, joystick atau pilih tujuan melalui peta. Seret kamera, tekan E untuk membaca, R untuk kembali ke awal dan 1–4 untuk mengunjungi tujuan. Cap kunjungan bertahan selama sesi halaman. Konten memakai sumber data Story yang sama, termasuk kolom yang menunggu detail Mizan, PTC Engage dan UMKM.
- ESLint, pemeriksaan tipe, delapan tes Node, dan ekspor statis sudah lulus. Uji browser tanpa WebGL mencapai empat cap dan membuka seluruh panel. Tata letak diuji pada lebar 320, 390, 412 dan desktop. Performa di GPU fisik masih perlu pengukuran. Peningkatan terakhir menyimpan objek statis untuk render CPU, membagi simulasi gerakan menjadi langkah pendek, dan menyediakan akses langsung ke empat lokasi di ponsel.
- Versi game [d3955d3](https://github.com/syberke/BERKE_PORTOFOLIO/commit/d3955d33626c9aa0bb75e9db63b433b04debb233) sudah dipush. [Build preview Vercel](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/GSi4FcWMozBUmXHDFTg8WoRep7Kn) dan npm run check lulus. Uji ulang browser dengan renderer CPU mencapai Projects dalam sekitar 2,5 detik. Tombol pergantian mode, reset, keyboard, akses peta, dan panel profil pada 320 px juga diperiksa. Perubahan setelah uji ini menambahkan gerak halus dan kontrol jeda untuk fallback Story.
- [PR #10](https://github.com/syberke/BERKE_PORTOFOLIO/pull/10) mencatat status merge, hash akhir, dan verifikasi domain produksi. Periksa riwayat main di GitHub untuk versi terbaru. Jika catatan ini ada di main, kedua mode sudah tergabung.

## Resume prompt

Lanjutkan dari branch feat/continuous-story-world di syberke/BERKE_PORTOFOLIO. Cek git status, riwayat dan PR yang terbuka atau telah digabung. Periksa Story dan /world setelah optimasi CPU, jalankan npm run check, lalu cocokkan commit branch dengan Vercel. Bila sudah masuk main, periksa alias produksi dan hindari merge ulang.

---

# Berke · checkpoint rilis 3D

29 Desember 2026. Repositori [syberke/BERKE_PORTOFOLIO](https://github.com/syberke/BERKE_PORTOFOLIO). Branch kerja `feat/berke-3d-editorial` dari `main` di `8902482`. Lihat [PR #9](https://github.com/syberke/BERKE_PORTOFOLIO/pull/9) untuk status merge dan deployment.

## 1. Aset dan Vercel

- [Preview 3D](https://berke-sculpture-preview.vercel.app/) terbit sebelum pengerjaan ulang bagian lain. Deployment pertama `dpl_7bc2ycDHxswesXEqHCE9L71F7etX`. Pembaruan kamera dan 36 sudut `dpl_77FaDoGHYgsbbt19J6LZZzreGvGV`. Keduanya READY.
- [continuous.glb](https://berke-sculpture-preview.vercel.app/media/continuous.glb) berukuran 104.080 byte, 12.288 vertex. Unduhan HTTP 200 model/gltf-binary cocok dengan berkas lokal. Strip pertama dan terakhir juga cocok dengan CDN.
- Aplikasi utama menyajikan salinan aset dari origin yang sama. [Produksi](https://jaisyporto.vercel.app/) mengikuti integrasi GitHub. API langsung ke tim pemilik jaisyporto mengembalikan 403. Preview 3D berada di proyek terpisah milik akun Vercel yang cocok dengan CV.

## 2. Kode dan verifikasi

- Checkpoint Git lokal `abc0430` untuk GLB dan shader, `4610fad` untuk halaman, `ca64d63` untuk perbaikan kamera, fallback dan tes. Perubahan digabung menjadi satu commit fitur saat dikirim ke GitHub.
- Lokasi perubahan ada di [README.md](README.md). `components/3d/`, `components/motion/` dan `components/sections/` menggantikan komponen lama. Konfigurasi konten dan slot gambar, video, dan model ada di `data/`. `public/media/` memuat aset GLB, poster dan enam strip rotasi.
- Intro GSAP, Lenis, scroll horizontal dan drag, filter, modal, showreel, marquee, lima eksperimen, pengalaman, sertifikat, penghargaan dan kontak terhubung. Rive opsional menggunakan alamat .riv milik pengguna. Lottie berjalan secara default.
- Instalasi bersih Node 24, ESLint, TypeScript checkJs, empat tes Node, build produksi dan ekspor statis berhasil. Data Browserslist memunculkan peringatan umur cache saat build.
- Diuji di Chrome dengan tampilan desktop dan simulasi 320×568, 390×844, 412×917, 768×1024, 844×390 dan 1920×1080. Rotasi manual, drawer, video KajianQu, filter, Orbit, Gravity, sertifikat, penghargaan dan salin email diperiksa.
- WebGL dinonaktifkan di Chrome pengujian. GLSL dan model diuji dengan renderer OpenGL ES dan loader Meshopt. Perlu uji WebGL langsung, Bloom, Waves, Halftone dan laju frame pada perangkat GPU fisik. Belum ada pengukuran 60 fps.
- Mizan, PTC Engage dan UMKM hanya punya nama dari chat. Isi kolom `ADD_MY_PROJECT_DATA` setelah ada data terverifikasi. Periksa tautan sertifikat yang sama di BNSP dan Sanbercode sebelum mengganti. Belum ada file Rive pribadi.

## 3. Status Git

- Commit fitur [98b9406](https://github.com/syberke/BERKE_PORTOFOLIO/commit/98b940690414d09e17a281b587417149bbbb2655) sudah dipush ke branch kerja. GitHub mengembalikan tree yang sama dengan hasil pengujian lokal. [Build Vercel untuk commit fitur](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/EPGoPY8AucuJGLaFHrtdXQ1SfDb9) berhasil.
- [PR #9](https://github.com/syberke/BERKE_PORTOFOLIO/pull/9) menjadi catatan merge. Pada branch main, keberadaan catatan ini menandakan perubahan sudah masuk. Lihat [riwayat main](https://github.com/syberke/BERKE_PORTOFOLIO/commits/main/) untuk hash rilis dan status build terbaru.
- Cek [GLB produksi](https://jaisyporto.vercel.app/media/continuous.glb) jika memeriksa cache setelah rilis. Bila terputus, gunakan perintah berikut untuk mengecek apakah fitur sudah masuk ke main.

```sh
git fetch origin main
git merge-base --is-ancestor 98b9406 origin/main && echo 'Fitur sudah di main'
git log -1 --oneline origin/main
```

## Resume prompt

Baca HANDOFF.md dan README.md di syberke/BERKE_PORTOFOLIO. Cocokkan main dan feat/berke-3d-editorial dengan PR dan status Vercel terbaru. Lanjutkan dari langkah yang belum selesai. Jangan mengarang informasi proyek atau melakukan force push.
