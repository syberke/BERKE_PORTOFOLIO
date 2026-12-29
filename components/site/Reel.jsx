"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useReducedMotion } from "framer-motion";
import { FiPause, FiPlay, FiRotateCcw } from "react-icons/fi";
import { featured } from "@/app/portfolio-data";
import { formatDuration, media } from "@/app/portfolio-media";
import Dialog from "./Dialog";
import Cover from "./Cover";
import { Wordmark } from "./Identity";

function Sequence() {
  const stage = useRef(null);
  const timeline = useRef(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = stage.current;
    const context = gsap.context(() => {
      const shots = Array.from(el.children);
      const length = media.duration / shots.length;
      const tl = gsap.timeline({
        onUpdate() { setElapsed(Math.floor(this.time() * 20) / 20); },
        onComplete() { this.pause(); setPlaying(false); },
      });
      timeline.current = tl;
      shots.forEach((shot, i) => {
        const t = i * length;
        if (i) {
          const transition = reduce ? .25 : .65;
          tl.fromTo(shot, reduce ? { opacity: 0, clipPath: "none" } : { clipPath: "inset(100% 0 0)" },
            reduce ? { opacity: 1, duration: transition } :
              { clipPath: "inset(0% 0 0)", ease: "power3.inOut", duration: transition }, t);
          tl.set(shots[i - 1], { visibility: "hidden" }, t + transition);
        }
        tl.fromTo(shot.firstElementChild, { scale: reduce ? 1 : 1.24 },
          { scale: 1, duration: length, ease: "power2.out" }, t);
        if (!reduce) {
          tl.from(shot.lastElementChild, { yPercent: 100, opacity: 0, duration: .8, ease: "power3.out" }, t + .35);
        }
      });
    }, el);
    return () => context.revert();
  }, [reduce]);

  const ended = elapsed >= media.duration;
  function toggle() {
    const tl = timeline.current;
    if (ended) tl.restart();
    else if (playing) tl.pause();
    else tl.play();
    setPlaying(!tl.paused());
  }
  return (
    <>
      <div ref={stage} className="reel-stage" aria-label="Berke portfolio showreel">
        <div className="shot"><Image src={media.profile} alt="" unoptimized fill /><Wordmark /></div>
        {featured.map(project => (
          <div className="shot" key={project.id}>
            <Cover project={project} />
            <span className="slate">{project.name} &nbsp; / &nbsp; {project.field}</span>
          </div>
        ))}
        <div className="shot">
          <Image src={media.hero} unoptimized fill alt="" />
          <strong>Berke Jaisyurrohman</strong>
        </div>
      </div>
      <div className="controls">
        <button onClick={toggle} aria-label={ended ? "Replay" : playing ? "Pause" : "Play"}>
          {ended ? <FiRotateCcw /> : playing ? <FiPause /> : <FiPlay />}
        </button>
        <span>{formatDuration(elapsed)}</span>
        <input aria-label="Showreel position" type="range" min="0" step=".05" max={media.duration} value={elapsed}
          onChange={e => {
            const value = Number(e.target.value);
            timeline.current.seek(value, false);
            setElapsed(value);
          }} />
        <span>{formatDuration(media.duration)}</span>
      </div>
    </>
  );
}

export default function Reel({ onClose }) {
  return (
    <Dialog title="Showreel" variant="reel" onClose={onClose}>
      {media.reel ? <video src={media.reel} playsInline autoPlay controls /> : <Sequence />}
    </Dialog>
  );
}
