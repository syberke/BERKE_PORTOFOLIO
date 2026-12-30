"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {
  Telescope,
  BookOpen,
  X,
  Orbit,
  Images,
  Rotate3d,
  ArrowUpRight,
} from "lucide-react";
import { bodies, galaxy } from "./astronomy.mjs";
import { openSky } from "./cosmos.mjs";
const targets = [...bodies, galaxy];
export default function SolarSystem({ onExit, onHistory, paused }) {
  const el = useRef(null),
    canvas = useRef(null),
    viewer = useRef(null);
  const [index, select] = useState(-1);
  useEffect(() => {
    const dialog = el.current;
    dialog.showModal();
    viewer.current = openSky(canvas.current, select);
    return () => {
      viewer.current.dispose();
      dialog.close();
    };
  }, []);
  useEffect(() => {
    viewer.current?.select(index);
  }, [index]);
  useEffect(() => {
    viewer.current?.pause(paused);
  }, [paused]);
  const target = targets[index];
  return (
    <dialog
      className="folio-full universe"
      data-lenis-prevent
      aria-label="Telescope"
      ref={el}
      onCancel={(e) => {
        e.preventDefault();
        if (index === -1) onExit();
        else select(-1);
      }}
    >
      <canvas
        ref={canvas}
        aria-label="The solar system in 3D. Drag to orbit or choose a world below."
      />
      <div className="cosmos-top">
        <span>
          <Telescope size={19} /> Telescope{" "}
        </span>
        <button onClick={onHistory}>
          <BookOpen size={17} /> History
        </button>
        <Link href="/#documentation" prefetch={false}>
          <Images size={17} /> Photos
        </Link>
        <button aria-label="Return to studio" onClick={onExit}>
          <X size={21} />
        </button>
      </div>
      <div className="space-title" aria-live="polite">
        <small>
          {!target
            ? "Solar atlas  /  01"
            : index === 0
              ? "Our star"
              : index === bodies.length
                ? "Messier 31  /  Spiral galaxy"
                : "Planet 0" + index + "  /  08"}
        </small>
        <h2>{target?.name || "Solar system"}</h2>
        {!target && (
          <p>
            <Rotate3d size={16} /> Drag to orbit · Sizes and distances not to
            scale
          </p>
        )}
      </div>
      <div className="world-selector">
        {target ? (
          <div className="sky-caption" aria-live="polite">
            <p>
              {target.info}{" "}
              <a href={target.source} target="_blank" rel="noreferrer">
                NASA
                <ArrowUpRight size={14} />
              </a>
            </p>
            <button onClick={() => select(-1)}>
              <Orbit size={18} /> All worlds
            </button>
          </div>
        ) : (
          <div className="sky-caption">
            <p>Choose the Sun, a planet or the Andromeda galaxy.</p>
          </div>
        )}
        <div role="group" aria-label="Celestial bodies" className="orbits-nav">
          {targets.map(({ name, color }, i) => (
            <button
              onClick={() => select(i === index ? -1 : i)}
              aria-pressed={index === i}
              key={name}
            >
              <i style={{ color }} />
              {name}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
