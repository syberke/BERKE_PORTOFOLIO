# Berke portfolio

Next.js 16, React 19, GSAP ScrollTrigger and Framer Motion. Use Node 22 or later.

Run `npm ci`, then `npm run dev`. For production run `npm run build` and `npm start`. For a static host run `PORTFOLIO_STATIC=1 npm run build` and serve the out directory.

## Mengganti konten

- Edit profil, CV, proyek, teknologi dan riwayat di app/portfolio-data.js.
- Taruh foto di public/portfolio dan ubah alamat di app/portfolio-media.js. Saat mengganti foto hero, set layerHair ke false karena mask bawaan mengikuti posisi rambut pada foto awal. Untuk membuat ulang efek ini sesuaikan Silhouette di components/site/Hero.jsx.
- Gunakan foto horizontal 16:9 untuk hero dan potret 4:5 untuk profil. Kedua potret dan ilustrasi KajianQu serta PesanLokal dibuat dengan AI. Mizan dan PTC memakai prototipe dengan data contoh.
- Untuk mengganti animasi showreel, isi reel dengan "/portfolio/showreel.mp4" dan ubah duration dalam detik. Video KajianQu adalah cuplikan tanpa audio dari rekaman web.
- Form kontak menyiapkan draf email. Pengunjung mengirimnya melalui aplikasi email mereka.
