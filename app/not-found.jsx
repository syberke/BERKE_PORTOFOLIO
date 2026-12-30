import Link from "next/link";
import { ArrowLeft, MoveUpRight } from "lucide-react";
import { Brand } from "../components/sections/Identity";

export const metadata = { title: "Page missing — Berke Jaisyurrohman" };

export default function NotFound() {
  return (
    <main className="missing-page">
      <Link href="/" aria-label="Berke home">
        <Brand />
      </Link>
      <div>
        <p className="mono">404</p>
        <h1>Out of frame.</h1>
        <p>This page isn’t in my studio.</p>
        <nav aria-label="Find your way back">
          <Link href="/">
            <ArrowLeft size={18} /> Home
          </Link>
          <Link href="/#work">
            Selected work <MoveUpRight size={18} />
          </Link>
        </nav>
      </div>
    </main>
  );
}
