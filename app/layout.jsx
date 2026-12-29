import localFont from "next/font/local";
import "./globals.css";

const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
});

export const metadata = {
  title: "Berke Jaisyurrohman — Full-stack Developer",
  description: "Web and mobile projects by Qiageng Berke Jaisyurrohman, a full-stack developer in Bekasi, Indonesia. Explore Mizan, KajianQu, PTC Engage and PesanLokal.",
};

export const viewport = { themeColor: "#161616" };

const initTheme = `try{if(localStorage.getItem("berke-theme")==="light")document.documentElement.dataset.theme="light"}catch{}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: initTheme }} /></head>
      <body className={manrope.className}>{children}</body>
    </html>
  );
}
