# Berke · checkpoint rilis 3D

29 Desember 2026. Repositori [syberke/BERKE_PORTOFOLIO](https://github.com/syberke/BERKE_PORTOFOLIO). Branch kerja `feat/berke-3d-editorial` dari `main` di `8902482`. Status berikut dicatat sebelum push branch.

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

Build dan verifikasi lokal selesai. Branch kerja siap dipush. Periksa PR dan status commit Vercel sebelum merge tanpa force. Jika rilis terputus, cek riwayat remote agar tidak mengulang push atau merge.

## Resume prompt

Baca HANDOFF.md dan README.md di syberke/BERKE_PORTOFOLIO. Cocokkan main dan feat/berke-3d-editorial dengan PR dan status Vercel terbaru. Lanjutkan dari langkah yang belum selesai. Jangan mengarang informasi proyek atau melakukan force push.
