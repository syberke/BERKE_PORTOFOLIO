import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "../components/3d/art.css";
import "./globals.css";
import "./story.css";
import "./stage.css";
import "./world/computer.css";
import "./studio-story.css";
import "./observatory.css";
import "./transitions.css";

const manrope = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  display: "swap",
});
export const metadata = {
  title: "Berke Jaisyurrohman — Full-stack Developer",
  description:
    "Web and app projects by Qiageng Berke Jaisyurrohman, a BNSP-certified Junior Web Developer based in Bekasi, Indonesia.",
};
export const viewport = { themeColor: "#131322" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={manrope.className}>{children}</body>
    </html>
  );
}
