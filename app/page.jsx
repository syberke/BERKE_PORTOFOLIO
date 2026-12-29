import Image from "next/image";
import Header from "@/components/site/Header";
import Hero from "@/components/site/Hero";
import MotionDirector from "@/components/site/MotionDirector";
import ProjectExplorer from "@/components/site/ProjectExplorer";
import Journey from "@/components/site/Journey";
import Contact from "@/components/site/Contact";
import { profile, toolkit } from "./portfolio-data";
import { media } from "./portfolio-media";

export default function Portfolio() {
  return (
    <>
      <a className="skip" href="#projects">Skip to work</a>
      <Header />
      <MotionDirector />
      <main>
        <Hero />
        <ProjectExplorer />
        <section className="wrap section about" id="about">
          <div className="portrait">
            <Image src={media.profile} alt="Stylized side portrait of Berke" fill unoptimized />
          </div>
          <div className="bio" data-enter>
            <h2>About me</h2>
            <p className="intro">I’m {profile.name}. Most people call me Berke.</p>
            <p>I’m a BNSP-certified Junior Web Developer studying IT at SMK TI Bazma. One of my first backend projects helped a school program manage uniform distribution for over 200 students.</p>
            <p>These days I move between interface design, mobile apps and APIs. I like working on the details that show up in real life, like finding a shop without GPS or making a form usable on an older phone.</p>
            <div className="bio-links">
              <a className="pill" href={profile.cv} target="_blank" rel="noopener noreferrer">View CV</a>
              <a className="underlined" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            </div>
          </div>
          <dl className="toolkit" data-enter>
            {toolkit.map(([group, tools]) => <div key={group}><dt>{group}</dt><dd>{tools}</dd></div>)}
          </dl>
        </section>
        <Journey />
      </main>
      <Contact />
    </>
  );
}
