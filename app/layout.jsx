import { origin } from "../data/site";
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
  metadataBase: new URL(origin),
  authors: [{ name: "Qiageng Berke Jaisyurrohman" }],
  ...(process.env.VERCEL_ENV === "preview"
    ? { robots: { index: false, follow: false } }
    : {}),
};
export const viewport = { themeColor: "#141425", viewportFit: "cover" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={manrope.className}>{children}</body>
    </html>
  );
}
