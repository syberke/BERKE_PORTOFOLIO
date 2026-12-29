"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { FiGlobe } from "react-icons/fi";
import { formatDuration, media } from "@/app/portfolio-media";
import { profile } from "@/app/portfolio-data";
import { Star, Wordmark } from "./Identity";
import Reel from "./Reel";

function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);
  return <span className="clock"><FiGlobe aria-hidden="true" /> Bekasi, Indonesia <span className="divider">/</span> {time} WIB</span>;
}

// A small luminance key keeps the real hair detail over the lettering.
// Only the region where the type and portrait overlap is filtered.
function Silhouette() {
  return (
    <svg className="silhouette scenery" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="hair" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" x="604" y="242" width="410" height="330">
          {/* Fade between the hair highlights and the darkest part of the sky. */}
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -7.5 0 0 0 2.23" />
        </filter>
        <clipPath id="halo"><path d="M608 282L741 243H951L1012 306V461L948 566H704L616 457Z" /></clipPath>
        <clipPath id="face"><path d="M679 390L753 318L893 347L939 424L945 480L956 496L918 605H733Z" /></clipPath>
        <image id="portrait" href={media.hero} width="1672" height="941" preserveAspectRatio="none" />
      </defs>
      <g clipPath="url(#halo)"><use href="#portrait" filter="url(#hair)" /></g>
      <use href="#portrait" clipPath="url(#face)" />
    </svg>
  );
}

export default function Hero() {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="hero" aria-labelledby="hero-title">
      <div className="frame" aria-hidden="true">
        <div className="scenery landscape">
          <Image alt="" src={media.hero} fill unoptimized preload />
        </div>
        <div className="masthead"><div className="letters"><Wordmark /><Star /></div></div>
        {media.layerHair && <Silhouette />}
      </div>
      <div className="hero-copy">
        <h1 id="hero-title"><span className="sr-only">{profile.name} — </span>Full-stack Developer</h1>
        <Clock />
      </div>
      <a className="scroll-cue" href="#projects">
        <span className="mouse" aria-hidden="true" />Scroll to explore
      </a>
      <button className="trailer" onClick={() => setPlaying(true)} aria-label="Play showreel">
        <span className="preview">
          <Image src={media.profile} alt="" fill unoptimized preload />
          <span className="play-icon"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2v14l12-7Z" fill="currentColor"/></svg></span>
        </span>
        <span className="trailer-label">Play showreel <span>{formatDuration(media.duration)}</span></span>
      </button>
      {playing && <Reel onClose={() => setPlaying(false)} />}
    </section>
  );
}
