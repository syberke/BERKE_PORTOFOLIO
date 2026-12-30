import Stage from "../components/world/Stage";
import Director from "../components/motion/Director";
import Atlas from "../components/sections/Atlas";
import Hero from "../components/sections/Hero";
import Projects from "../components/sections/Projects";
import Lab from "../components/sections/Lab";
import Documentation from "../components/sections/Documentation";
import { About, Journey, Contact } from "../components/sections/Profile";

export default function Portfolio() {
  return (
    <>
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
        <Lab />
        <Documentation />
        <Journey />
      </main>
      <Contact />
    </>
  );
}
