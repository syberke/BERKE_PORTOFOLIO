# Berke Studio · kandidat untuk ditinjau · 30 Desember 2026

Basis perubahan ini adalah `0f976a8`. Periksa status cabang `feat/berke-studio-refinement` di GitHub sebelum merilis. Catatan setelah bagian ini adalah riwayat versi sebelumnya.

- Jalankan `npm run check`. Uji tautan langsung ke `/#work`, `/#documentation`, `/world` dan `/world#sky`. Periksa juga akses keyboard, pengurangan gerak, pergantian arah tirai serta posisi setelah menutup gambar.
- Urutan proyek unggulan dibagikan oleh Story, reel dan Berke OS. Periksa kontribusi yang belum didokumentasikan sebelum mengisi peran atau tautan demo.
- Aset galeri yang tersedia berjumlah 20 ilustrasi dan render. Ganti dimensi bersama berkas gambar bila ada foto asli. Jangan memulihkan antarmuka galeri yang sudah dihapus.
- Verifikasi tautan kredensial BNSP dan Sanbercode. Keduanya menggunakan ID dokumen yang sama di data awal.

---

# Terowongan foto · 30 Desember 2026

Cabang `feat/studio-photo-tunnel` berangkat dari [main c304274](https://github.com/syberke/BERKE_PORTOFOLIO/commit/c30427438f6e3e876802719a1f063ca02cc77fdf). Periksa [PR cabang ini](https://github.com/syberke/BERKE_PORTOFOLIO/pulls?q=is%3Apr+head%3Afeat%2Fstudio-photo-tunnel) untuk commit GitHub, status merge dan deployment Vercel terakhir.

- Buka [Documentation](https://jaisyporto.vercel.app/#documentation). Gulir maju dan mundur, klik salah satu kartu atau pilih dari 20 thumbnail. All photos langsung membuka kisi. Mode reduced motion melewati terowongan. Setelah satu putaran, pembaca bisa lanjut ke bagian berikutnya.
- `components/sections/Documentation.jsx` mengatur gulir, pilihan dan penampil. `components/motion/flight.mjs` menghitung posisi dan kedalaman. `app/observatory.css` mengatur perspektif dan tampilan responsif. `scripts/portfolio.test.mjs` menguji jalur dan pergantian lapisan. Jalankan `npm run check`.
- Aset tetap memakai 20 ilustrasi dan render yang terdaftar di `data/documentation.js`. Tidak ada tambahan model, dependensi atau perubahan ruang 3D. Untuk mengganti foto, lihat README.md.

**Resume prompt**
Lanjutkan dari PR feat/studio-photo-tunnel. Cocokkan SHA main dan status Vercel dengan PR. Bila sudah live, pertahankan pemilihan gambar melalui kartu, thumbnail dan kisi. Uji gulir dua arah serta pemilihan foto pada HP fisik.

# Jendela, tata surya dan 20 gambar · 30 Desember 2026

Cabang `feat/through-the-lens` dibuat di atas [main 2508f16](https://github.com/syberke/BERKE_PORTOFOLIO/commit/2508f165485abcbf406cc174bf10f9a9434c9130) setelah PR #16. Prototipe awal di `checkpoint/prints` sudah dipadukan dengan perubahan pada Studio Files, Berke OS, buku dan radio. Lihat [PR #17 dan deployment](https://github.com/syberke/BERKE_PORTOFOLIO/pull/17) untuk SHA dan hasil rilis terkini.

Push awal [9d3ee84](https://github.com/syberke/BERKE_PORTOFOLIO/commit/9d3ee846043a72b076f0de28b7d8eef8003a2760) mendapat status sukses dari [Vercel preview](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/GdSPszTUJXUkNVPmwvB8yk796vy8). Revisi lanjutan mencakup pemilihan foto saat dialog terbuka, rasi bintang dan kontrol layar penuh. Status merge, SHA produksi serta hasil verifikasi terakhir dicatat di PR agar tidak perlu commit tambahan setelah rilis.

## Cara mencoba

- [Galeri Story](https://jaisyporto.vercel.app/#documentation) langsung menampilkan 20 gambar. Pilih gambar, lalu gulir, usap atau tekan thumbnail di penampil. Tombol layar penuh muncul jika didukung. Semua gambar saat ini berupa ilustrasi dan render studio. Ganti sumber, judul, alt dan label di `data/documentation.js`.
- [Jendela studio](https://jaisyporto.vercel.app/world#sky) membuka tampilan teluk. Klik tirai atau pilih Objects → Curtains. Coba juga Day, Night dan gerakkan sudut pandang. Lipatan kain memakai lapisan penutup di belakangnya.
- Pilih objek untuk membaca fungsi dan fakta uniknya. Illustrated history membuka tiga adegan pensil yang bisa digulir dua arah. Angka 01, 02 dan 03 dapat dipilih langsung. Di komputer dan teleskop, tekan History. Sumber disertakan pada setiap cerita.
- Pilih Telescope untuk terbang melewati lensa. Geser untuk mengitari tata surya, ketuk planet untuk melihat detail dan gunakan ikon bintang untuk Orion atau Cassiopeia. Photos membuka galeri. Tombol tutup kembali ke sudut awal. Skala, periode dan posisi bersifat ilustratif.

## Implementasi dan verifikasi

- `components/world/Stage.jsx`, `look.mjs` dan `renderer.js` menyimpan posisi sebelum zoom, menyaring frame lama dan menyesuaikan resolusi. `paint.worker.js`, `tiles.mjs` dan `projection.mjs` mengurangi pekerjaan rasterisasi saat WebGL tidak tersedia. `horizon.mjs`, `window.mjs`, `motion.mjs` dan `interior.mjs` menangani teluk dan kain.
- Model Meshopt terpisah di [studio.glb](https://jaisyporto.vercel.app/studio/studio.glb) dan [vista.glb](https://jaisyporto.vercel.app/studio/vista.glb). `SolarSystem.jsx`, `astronomy.mjs` dan `cosmos.mjs` memproyeksikan posisi 3D ke satu canvas. Tekstur bola di `public/planets` dimuat saat teleskop dibuka. Jalankan `node scripts/studio/planets.mjs` atau `node scripts/studio/prints.mjs` untuk membuat ulang aset terkait. Tanpa perubahan dependensi.
- `World.jsx`, `Computer.jsx`, `History.jsx`, `ink.mjs`, `data/objectStories.mjs` serta `app/world/fieldguide.css` mengatur 27 cerita. `components/sections/Documentation.jsx`, `app/observatory.css` dan `public/prints` mengatur galeri. Konten profil dan CV tetap.
- Jalankan `npm run check` untuk lint, typecheck, 30 tes dan build. Pengujian mencakup proyeksi lensa, rotasi kamera, penutupan tirai, sumber sketsa, berkas gambar dan orbit. Pengujian browser pada viewport ponsel belum mengukur FPS perangkat fisik.

## Resume prompt

> Lanjut dari HANDOFF.md cabang feat/through-the-lens di syberke/BERKE_PORTOFOLIO. Cek status PR, SHA main dan Vercel terlebih dahulu. Jika sudah live, jangan deploy ulang. Uji /world#sky dan /#documentation pada ponsel fisik. Pertahankan galeri langsung, sejarah 27 objek, tata surya serta isi CV tanpa menambah fakta pribadi.

---
# Teleskop, galeri foto dan Studio Files · 30 Desember 2026

Cabang `feat/studio-observatory` berawal dari [main 1ee7af9](https://github.com/syberke/BERKE_PORTOFOLIO/commit/1ee7af9f327e45b79b052bf404c185816be68bcc). Untuk mencoba revisi ini, buka preview cabang tersebut. Tautan produksi pada catatan lama mengikuti versi yang sudah dirilis.

## Coba kedua jalur

- Di `/world#sky`, pilih Telescope. Buka planet atau rasi bintang, tutup detailnya, lalu scroll atau geser ke samping untuk menjelajah galeri. All photos langsung menuju mosaik. Pilih satu foto untuk memperbesarnya. Tombol layar penuh mengikuti dukungan browser.
- Di Objects, pilih Experience lalu Open book. Fun fact membuka catatan bergambar. Radio dan pemutar piringan hitam bisa menyiapkan permintaan lagu di aplikasi email pengunjung. Pengunjung sendiri yang mengirim emailnya.
- Di `/`, kamera berhenti setelah Studio Files. Buka folder About me lalu lanjutkan ke Playground dan galeri. Buka Certifications, scroll ke bawah, buka salah satu folder proyek di footer lalu kembali ke sertifikasi. Panel yang dipilih tetap terbuka.

## Konten dan pengujian

Ganti lima ilustrasi dan render contoh di `data/documentation.js` dengan foto dokumentasi bila tersedia. Peta langit ilustratif dan sumber bacaannya ada di `data/sky.js`. Sketsa untuk 27 benda ada di `data/notes.js`. Detail kerja Mizan, PTC Engage dan UMKM masih kosong di `data/portfolio.js`.

Jalankan `npm run check`. Tes memeriksa antara lain sudut lensa terhadap geometri asli, visibilitas saat berputar, kualitas adaptif dan animasi galeri dua arah. Validasi tampilan di viewport ponsel tidak mengukur FPS pada HP fisik.

---

# Studio 360° dan galeri orbit · 30 Desember 2026

Cabang `feat/stargazer-studio` dibuat dari [main 2804aae](https://github.com/syberke/BERKE_PORTOFOLIO/commit/2804aaeea9b5242bfadc70c2c2709237a2d85c55). Versi interaktif pertama sudah masuk GitHub di [bad889c](https://github.com/syberke/BERKE_PORTOFOLIO/commit/bad889c1773086ae46c6bcd7738e7b5ca5bb441e) dan [berhasil dibangun Vercel](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/9BDwjU9A3enmapvCSwMk9TVGKdmN). Revisi berikutnya memperbaiki UV saat siang, panel game, sudut kucing dan tujuan tautan, lalu menambah galeri dan tes. Status merge, SHA terakhir, dan verifikasi produksi ada di [PR cabang ini](https://github.com/syberke/BERKE_PORTOFOLIO/pulls?q=is%3Apr+head%3Afeat%2Fstargazer-studio). Gunakan SHA di PR sebagai acuan sebelum melanjutkan.

## Cara mencoba

- [3D Room](https://jaisyporto.vercel.app/world) dimulai dari dalam ruangan. Geser, gunakan roda mouse, atau tekan panah untuk menoleh. Lima lokasi bisa dipilih langsung. Ikon kubus menampilkan miniatur. Klik Day atau Night untuk berganti pencahayaan. Mode malam membuka sesi baru.
- Pilih salah satu dari 27 benda melalui layar atau Objects. Kamera mendekati benda, lalu gerakan diputar. Tombol Back mengembalikan pandangan. Hanya komputer yang membuka Berke OS. Profil, proyek, sertifikat, kontak dan riwayat punya tampilan baca sendiri. Pilihan Cat memutar efek meong bila suara aktif.
- Games, konsol meja, Arcade di Berke OS dan [Playground](https://jaisyporto.vercel.app/#lab) berbagi Bits, Pairs, serta lima level Lights.
- [Rooftop](https://jaisyporto.vercel.app/world#sky) menampilkan teleskop dan akses Gallery. [Documentation](https://jaisyporto.vercel.app/#documentation) menghubungkan atap dengan lima ilustrasi dan render studio. Klik Open image untuk memperbesar. Ganti contoh di `data/documentation.js` saat foto pribadi sudah tersedia.

## Berkas dan pemeriksaan

- `components/world/Stage.jsx`, `look.mjs`, `World.jsx` dan `app/world/immersive.css` mengelola sudut pandang, interaksi dan kendali. `motion.mjs` mengatur gerak objek 12 pose per detik, terpisah dari gerak kamera.
- `interior.mjs`, `renderer.js`, `projection.mjs` dan `paint.worker.js` memuat `/studio/studio.glb` dan `/studio/vista.glb`, menukar atlas cahaya serta menyediakan tampilan CPU. Tekstur siang `/studio/sun-*.webp` dimuat sesuai kebutuhan. `scripts/studio/` dan README memuat sumber serta perintah Blender. Gunakan poster `/studio/interior.webp` selama pemuatan.
- `components/world/Arcade.jsx`, `games.mjs` dan `Bits.jsx` dipakai bersama oleh kedua mode. Kamera film di `/media/camera.glb` memakai poster dan 36 sudut cadangan. `components/sections/Documentation.jsx`, `components/motion/` dan `app/observatory.css` mengatur galeri, bidang bintang, serta navigasi.
- Jalankan `npm ci` jika dependensi belum ada, kemudian `npm run check`. Tes mencakup peralihan atlas dengan resolusi berbeda, cakupan ruangan, arah kamera, pose benda, game, aset dan sumber data. Tampilan ponsel diperiksa di viewport browser 320×568 dan 390×844. FPS, suara dan respons sentuhan pada perangkat fisik masih perlu diukur. Data profil tidak diubah.

## Resume prompt

> Lanjutkan dari HANDOFF.md dan HEAD PR feat/stargazer-studio di syberke/BERKE_PORTOFOLIO. Cek status main dan Vercel dahulu. Jika sudah rilis, jangan deploy ulang tanpa perubahan. Pertahankan 27 interaksi lokal, kamera 360°, 3 game dan galeri atap. Gunakan hanya foto serta fakta yang saya berikan. Jalankan npm run check sebelum merge.

---

## Riwayat sebelum revisi 360°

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

## Produksi dan navigasi

[PR #12](https://github.com/syberke/BERKE_PORTOFOLIO/pull/12) masuk ke `main` pada [0a87cbb](https://github.com/syberke/BERKE_PORTOFOLIO/commit/0a87cbb0e55b07c1cb02bf96e0373c17b07d2c4a). [Deployment produksi](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/A3RPNr15TF7h2EuH12ZDknqC2CAF) berhasil. Kedua halaman merespons dengan HTTP 200 dan 15 aset produksi sama persis dengan berkas hasil build.

Pada branch `fix/studio-navigation`, `components/world/World.jsx` memilih tombol dari elemen ruangan yang aktif. Dengan begitu, ScrollSmoother bisa menyelesaikan pembaruan saat berpindah halaman tanpa mengakses ref lama. Dua putaran dari 3D Room ke Story dan kembali lewat Explore my room berhasil di browser lokal tanpa peringatan GSAP. Lint, pengecekan tipe, 14 tes, build Next.js dan ekspor statis juga lulus. Status merge dan URL deployment perbaikan ada di [PR #13](https://github.com/syberke/BERKE_PORTOFOLIO/pull/13).

[PR #13](https://github.com/syberke/BERKE_PORTOFOLIO/pull/13) sudah digabung ke [c9e4a72](https://github.com/syberke/BERKE_PORTOFOLIO/commit/c9e4a7253dd8ee1f54757d71100bfc40f02df91f). Di [Vercel](https://vercel.com/qiageng-berkejaiysurrohmans-projects/jaisyporto/BA8nwpSFaDD7wyjC5gWNPXayrDxo) kedua mode bisa dibuka dan perpindahan bolak-balik tidak lagi memicu peringatan GSAP. Berkas JavaScript navigasi dan 15 aset produksi cocok dengan build lokal.

## Transisi poster ke ruangan

Di `app/stage.css`, latar dan gambar 3D kini muncul sebagai satu lapisan di atas poster. Ketika bingkai pertama tersedia, poster tetap menutupi layar selama transisi. Sebelumnya titik interaksi dan layar komputer sempat terlihat melayang di latar kosong. Bayangan lantai ikut memudar bersama ruangan. Posisi dan ukuran poster mengikuti lensa kamera. Uji visual berdampingan pada opasitas 8% dan 100% memperlihatkan monitor dan objek tetap di tempatnya. Perubahan berlaku di Story dan 3D Room. Status merge dan URL rilis terakhir ada di [PR transisi](https://github.com/syberke/BERKE_PORTOFOLIO/pulls?q=is%3Apr+head%3Afix%2Fstudio-crossfade).
