# Progres portofolio Berke

Pembaruan 29 Desember 2026 untuk `syberke/BERKE_PORTOFOLIO`, berdasarkan `a1cdd1d`.

## Perubahan

- Halaman memuat desain baru, potret, empat proyek pilihan, delapan proyek lain, profil, riwayat, dan formulir kontak.
- Mask rambut menjaga siluet di depan huruf. Setiap adegan showreel 18 detik memiliki lapisan sendiri.
- Galeri mendukung pembesaran layar Mizan dan PTC Engage. Menu HP menyesuaikan orientasi layar.

## Verifikasi

- Build produksi dengan `npm run build` dan ekspor statis dengan `PORTFOLIO_STATIC=1 npm run build` lulus. Pemeriksaan HTML memastikan aset dan tujuan tautan internal ada. Semua 12 proyek memiliki ID unik.
- Di Chrome, tata letak diuji pada ukuran 320×568, 390×844, 412×917, 768×1024, 844×390, serta layar desktop hingga 1920×1080. Ukuran HP disimulasikan melalui bingkai browser. Pengujian perangkat fisik belum dilakukan.
- Menu, tema, galeri, tampilan indeks, filter, perpindahan antarproyek, pemilih layar, zoom, Escape, panel pengalaman, putar ulang dan geser waktu showreel diuji.
- Filter web memuat 9 proyek dan mobile memuat 4. KajianQu tersedia di kedua kategori. Cuplikan web KajianQu berdurasi 13 detik, 1200×640 piksel, tanpa audio.
- Izin tautan CV di Google Drive sudah mendukung pembaca dengan tautan. Form kontak berhasil membuat tautan mailto dengan isi draf. Tidak ada email yang dikirim saat pengujian.

## Melanjutkan pekerjaan

Gunakan `README.md` untuk menjalankan ulang dan mengganti foto. Konten ada di `app/portfolio-data.js`, pengaturan media di `app/portfolio-media.js`, aset di `public/portfolio/`, dan komponen aktif di `components/site/`. Berkas desain dan tangkapan layar lainnya di `docs/` berasal dari versi lama.
