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
  Stars,
} from "lucide-react";
import { bodies, galaxy } from "./astronomy.mjs";
import { openSky } from "./cosmos.mjs";
import { sky } from "../../data/sky";
import { stories } from "../../data/objectStories.mjs";
const figures = sky
  .filter((s) => s.stars)
  .map((s) => ({ ...s, info: s.fact, color: "#ffe6b0" }));
const targets = [...bodies, galaxy, ...figures];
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
    viewer.current?.select(index > bodies.length ? -1 : index);
  }, [index]);
  useEffect(() => {
    viewer.current?.pause(paused || index > bodies.length);
  }, [paused, index]);
  const target = targets[index];
  const pattern = figures[index - bodies.length - 1];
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
      {pattern && (
        <div className="constellation">
          <svg
            viewBox="0 0 100 92"
            key={pattern.name}
            role="img"
            aria-label={pattern.name}
          >
            <path
              d={pattern.path}
              stroke="#e4d2fe"
              strokeWidth=".44"
              fill="none"
              pathLength="1"
            />
            {pattern.stars.map(([x, y]) => (
              <g key={x + "-" + y}>
                <circle cx={x} cy={y} r="3" fill="#bcb2fc" opacity=".14" />
                <circle cx={x} cy={y} r=".9" fill="#fff5cf" />
              </g>
            ))}
          </svg>
        </div>
      )}
      <div className="cosmos-top">
        <span>
          <Telescope size={19} /> Telescope{" "}
        </span>
        <button
          aria-label="Constellations"
          aria-pressed={!!pattern}
          title="Constellations"
          onClick={() => select(pattern ? -1 : bodies.length + 1)}
        >
          <Stars size={18} />
        </button>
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
          {pattern
            ? "Constellation"
            : !target
              ? "Solar atlas"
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
        {pattern && (
          <div className="star-switch">
            {figures.map(({ name }, i) => (
              <button
                key={name}
                aria-pressed={pattern.name === name}
                onClick={() => select(bodies.length + i + 1)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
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
            <p>
              <strong>Fun fact</strong> {stories.scope.fact}
            </p>
          </div>
        )}
        <div role="group" aria-label="Celestial bodies" className="orbits-nav">
          {targets.slice(0, bodies.length + 1).map(({ name, color }, i) => (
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
