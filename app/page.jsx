import Image from "next/image";
import Stage from "../components/world/Stage";
import Director from "../components/motion/Director";
import Atlas from "../components/sections/Atlas";
import Hero from "../components/sections/Hero";
import Projects from "../components/sections/Projects";
import Lab from "../components/sections/Lab";
import Documentation from "../components/sections/Documentation";
import { About, Journey, Contact } from "../components/sections/Profile";

import { pageMeta, person } from "../data/site";

export const metadata = pageMeta(
  "/",
  "Berke Jaisyurrohman — Full-stack Developer",
  "Explore Qiageng Berke Jaisyurrohman’s Laravel and React projects, interactive 3D studio and visual experiments. Based in Bekasi, Indonesia.",
);

export default function Portfolio() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/studio/entrance.webp"
        media="(aspect-ratio > 1/1)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/studio/interior.webp"
        media="(aspect-ratio <= 1/1)"
        fetchPriority="high"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(person).replace(/</g, "\\u003c"),
        }}
      />
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Stage story />
      <Director />
      <main>
        <Hero />
        <Atlas />
        <Projects />
        <About />
        <div className="crossing" aria-hidden="true">
          <div>
            {[
              "/portfolio/kajian.webp",
              "/portfolio/lokal.webp",
              "/studio/interior.webp",
              "/media/coast.webp",
            ].map((src) => (
              <div className="cross-print" key={src}>
                <Image fill unoptimized src={src} alt="" />
              </div>
            ))}
            <div className="cross-core">
              Play<em>.</em>
            </div>
          </div>
        </div>
        <Lab />
        <Documentation />
        <Journey />
      </main>
      <Contact />
    </>
  );
}
