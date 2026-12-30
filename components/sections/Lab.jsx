"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import Viewer from "../3d/Viewer";
import { art } from "../../data/media";

const Arcade = dynamic(() => import("../world/Arcade"), { ssr: false });
const Badges = dynamic(() => import("../motion/Badges"), { ssr: false });
const Orbits = dynamic(() => import("../motion/Orbits"), { ssr: false });
const Field = dynamic(() => import("../3d/Field"), { ssr: false });
const scenes = ["Alloy", "Orbit", "Gravity", "Waves", "Halftone", "Arcade"];
const order = [5, 0, 1, 2, 3, 4];
const hints = [
  "Drag to turn the sculpture. Change the light and surface below.",
  "Tap the shape to change its orbit.",
  "Drag a label or press it to give it a push.",
  "Move across the lines to bend them.",
  "Move across the dots to shift the pattern.",
  "Catch blue bits, match the pairs or light up the night sky.",
];
const colors = [
  [1, 0.19, 0.035],
  [0.1, 0.48, 1],
  [0.44, 0.98, 0.34],
];
const names = ["Vermilion", "Cobalt", "Lime"];
export default function Lab() {
  const [index, setIndex] = useState(5);
  const [warp, setWarp] = useState(1);
  const [tint, setTint] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [supported, setSupported] = useState(true);
  const [status, setStatus] = useState("poster");
  const reduce = useReducedMotion();
  const stage = useRef(null);
  useEffect(() => {
    let showing = false;
    const refresh = () => setInView(showing && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      showing = e.isIntersecting;
      refresh();
    });
    io.observe(stage.current);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  function change(i) {
    const commit = () => {
      setIndex(i);
      setPaused(false);
      setSupported(true);
    };
    if (index === i) return;
    if (reduce || !document.startViewTransition) return commit();
    document.startViewTransition(() => flushSync(commit));
  }
  const play = inView && !paused;
  const unavailable =
    index === 0 &&
    (reduce || status === "unavailable" || status === "turntable");
  return (
    <section id="lab" className="section">
      <div className="inset">
        <span className="mono overline">
          <i />
          03 / Interactive experiments
        </span>
        <h2>
          Playground<em>.</em>
        </h2>
        <div className="experiments">
          <div className="lab-controls">
            <div role="group" aria-label="Choose experiment">
              {order.map((i, slot) => (
                <button
                  key={i}
                  aria-pressed={index === i}
                  onClick={() => change(i)}
                >
                  <span className="mono">0{slot + 1}</span>
                  {scenes[i]}
                  <ArrowRight />
                </button>
              ))}
            </div>
            <div className="parameters">
              <p>
                {index === 0 && !reduce && status === "turntable"
                  ? "Drag to rotate through 36 rendered views."
                  : unavailable || !supported
                    ? "Static preview"
                    : hints[index]}
              </p>
              {index === 0 && !unavailable && (
                <>
                  <div className="swatches">
                    {colors.map((color, i) => (
                      <button
                        key={names[i]}
                        aria-label={names[i]}
                        aria-pressed={tint === i}
                        onClick={() => setTint(i)}
                        style={{
                          backgroundColor:
                            "rgb(" + color.map((v) => v * 255).join(" ") + ")",
                        }}
                      />
                    ))}
                  </div>
                  <label>
                    Distortion
                    <input
                      type="range"
                      min="0"
                      max="3"
                      step=".1"
                      value={warp}
                      onChange={(e) => setWarp(Number(e.target.value))}
                    />
                  </label>
                </>
              )}
            </div>
          </div>
          <div className="lab-stage" data-scene={scenes[index]} ref={stage}>
            {index === 5 && (
              <div className="arcade">
                <div className="arcade-screen">
                  <Arcade suspended={!inView} />
                </div>
                <div className="arcade-trim mono" aria-hidden="true">
                  <i />
                  Berke Arcade
                  <span />
                </div>
              </div>
            )}
            {index === 0 && (
              <Viewer
                media={art}
                onStatus={setStatus}
                paused={!play}
                warp={warp}
                tint={colors[tint]}
                finish
              />
            )}
            {inView && index === 1 && <Orbits paused={paused || reduce} />}
            {inView && index === 2 && (
              <Badges paused={paused} reduce={reduce} />
            )}
            {inView && (index === 3 || index === 4) && (
              <Field
                key={index}
                dots={index === 4}
                paused={paused || reduce}
                onSupport={setSupported}
              />
            )}
            {index !== 5 && !unavailable && !reduce && supported && (
              <button
                onClick={() => setPaused(!paused)}
                className="circle lab-pause"
                aria-label={paused ? "Play experiment" : "Pause experiment"}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
