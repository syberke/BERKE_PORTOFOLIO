import Director from "../components/motion/Director";
import Hero from "../components/sections/Hero";
import Projects from "../components/sections/Projects";
import Lab from "../components/sections/Lab";
import { About, Journey, Contact } from "../components/sections/Profile";

export default function Portfolio() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Director />
      <main>
        <Hero />
        <Projects />
        <About />
        <Lab />
        <Journey />
      </main>
      <Contact />
    </>
  );
}
