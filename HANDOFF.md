# Berke’s studio · 30 Desember 2026

[PR #12](https://github.com/syberke/BERKE_PORTOFOLIO/pull/12) menghubungkan `feat/living-room` ke `main` dari [65b7d93](https://github.com/syberke/BERKE_PORTOFOLIO/commit/65b7d93ae9764c23bb39007b50fd5f88141cb908). Status merge, SHA produksi dan tautan deployment terakhir dicatat di PR agar bisa diperbarui setelah merge tanpa memicu rilis baru.

| Tahap | Commit aplikasi | Hasil |
| --- | --- | --- |
| Ruangan, kamera, rig dan model gamepad | [572cfd8](https://github.com/syberke/BERKE_PORTOFOLIO/commit/572cfd8b397cf56ee851695a4cea9c38e8607c2a) | [Preview Vercel berhasil](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/6qzybpQUB5ULej88Pe7i4Rznquhc) |
| Story, proyek, arcade dan perbaikan tampilan ponsel | [db28fcb](https://github.com/syberke/BERKE_PORTOFOLIO/commit/db28fcb8f13bd8bc5f6baf19eed12c7f9e3fc80f) | [Preview Vercel berhasil](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/CcpDuvrejr3SSWfodVsKgpwABCdW) |

## Yang bisa dicoba

- [3D Room](https://jaisyporto.vercel.app/world) dibuka dengan tampilan penuh. Geser untuk mengubah arah kamera, gulir untuk tur, atau pilih **Objects** untuk menemukan 21 interaksi. Klik kucing untuk mendengar meong dan melihat gerakan menjilat kaki. Tombol suara bisa mematikan efek ini. Kipas, jam WIB, tirai, piringan hitam, kursi, tanaman, bantal dan cangkir punya gerakan terpisah. Piringan hitam berputar tanpa musik.
- Klik layar komputer untuk masuk ke **Berke OS**. Ada tujuh aplikasi, pilihan avatar dan kontrol jendela. Tekan Escape untuk kembali. **Play Bits** membuka permainan 30 detik dengan kontrol panah, A/D, geser atau sentuh. Tekan P untuk jeda. Rekor disimpan di perangkat.
- [Story](https://jaisyporto.vercel.app/) menggerakkan gamepad dari sampul ke tengah empat folder, lalu ke judul bab berikutnya. Ruangan memudar setelah folder. [Project index](https://jaisyporto.vercel.app/#index) menampilkan pratinjau di samping daftar pada desktop dan gambar kecil di ponsel. [Playground](https://jaisyporto.vercel.app/#lab) berisi Bits, Alloy, Orbit, Gravity, Waves dan Halftone.

## Sumber dan aset

- `components/world/` memuat kamera dan proyeksi di `Stage.jsx` dan `projection.mjs`, 31 bagian bergerak di `motion.mjs`, serta pemilihan benda di `objects.mjs`. `renderer.js` dan `paint.worker.js` berbagi geometri untuk WebGL dan CPU. `World.jsx`, `Computer.jsx` dan `app/world/` mengatur interaksi dan tampilan. `app/stage.css` mengatur lapisan kamera.
- [studio.glb](https://jaisyporto.vercel.app/studio/studio.glb) memakai Meshopt dan tiga atlas [shell](https://jaisyporto.vercel.app/studio/shell.webp), [objects](https://jaisyporto.vercel.app/studio/objects.webp) dan [loft](https://jaisyporto.vercel.app/studio/loft.webp). Total model dan atlas 1.137.828 byte. Poster dan [efek meong](https://jaisyporto.vercel.app/studio/meow.mp3) ada di `public/studio/`. [pad.glb](https://jaisyporto.vercel.app/media/pad.glb) berukuran 77.184 byte. Poster dan enam lembar berisi 36 sudutnya ada di `public/media/`. Sumber Blender dan pengemasan ada di `scripts/studio/`. Lihat [README](README.md) untuk perintah pembuatan ulang.
- `components/motion/Choreography.js`, `path.mjs`, `useRail.js`, `components/sections/`, `app/layout.jsx`, `app/work.css` dan `app/studio-story.css` mengatur Story. Ganti media lewat `REPLACE_WITH_MY_MEDIA` di `data/media.js`. Isi `ADD_MY_PROJECT_DATA` di `data/portfolio.js` untuk melengkapi peran, tahun, kontribusi atau URL Mizan, PTC Engage dan UMKM. Sampul proyek dan ilustrasi profil bersifat visual sementara. Fakta hanya berasal dari CV dan chat.

## Verifikasi

`npm run check` pada Node 24 berhasil untuk lint, tipe, 14 tes dan build Next.js. Ekspor statis `PORTFOLIO_STATIC=1 npm run build` juga berhasil. Tes mencakup dekode Meshopt, pemilihan 21 benda, proyeksi CRT, akhir zoom pada tujuh rasio hingga 5120 × 1080, gerak kucing, preferensi gerakan, jalur scroll bolak-balik, skor dan durasi permainan.

Browser cloud memakai renderer CPU. Pengujian mencakup desktop dan pratinjau ponsel 320, 390 dan 412 piksel, klik monitor dan kucing, Berke OS, menu, filter, studi kasus, Bits, jeda dan Orbit. Performa WebGL pada GPU fisik dan keluaran suara dari speaker perangkat belum diukur.

Perbaikan terakhir memakai faktor kamera yang sama untuk menentukan batas zoom dan memproyeksikannya. Buka PR #12 untuk SHA terakhir setelah revisi ultrawide.

## Resume prompt

Baca HANDOFF.md, periksa git status dan PR #12. Jika sudah merged, lanjut dari main dan cocokkan deployment produksi dengan SHA merge. Jika masih terbuka, ambil feat/living-room dan cek hasil Vercel. Jalankan npm run check setelah perubahan, merge aman hanya setelah preview berhasil, lalu periksa /, /world, /studio/studio.glb dan /media/pad.glb di jaisyporto.vercel.app. Pertahankan sumber fakta dari CV dan chat.
