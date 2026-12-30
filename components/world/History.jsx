"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, PencilLine, X } from "lucide-react";
import { stories } from "../../data/objectStories.mjs";
import { ink } from "./ink.mjs";

const clamp = (v) => Math.max(0, Math.min(1, v));

export default function History({ id, close }) {
  const dialog = useRef(null),
    roll = useRef(null),
    film = useRef(null);
  const [current, setCurrent] = useState(0);
  const { title, description, frames, fact, source } = stories[id];
  useEffect(() => {
    const el = dialog.current,
      node = roll.current,
      svg = film.current;
    el.showModal();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const scenes = [...svg.querySelectorAll(".study-item")].map((g) => {
      const path = g.querySelector(".lead");
      return {
        g,
        path,
        length: path.getTotalLength(),
        under: g.querySelector(".under"),
      };
    });
    const nib = svg.querySelector(".nib");
    let raf = 0;
    function draw() {
      raf = 0;
      const p =
        clamp(
          node.scrollTop / Math.max(1, node.scrollHeight - node.clientHeight),
        ) * 2;
      const active = Math.round(p);
      setCurrent(active);
      const x = reduce.matches ? active : p;
      scenes.forEach(({ g, path, length, under }, i) => {
        const d = i - x;
        const emphasis = clamp(1 - Math.abs(d));
        const amount = reduce.matches
          ? 1
          : clamp(i === 2 ? (x - i + 0.47) * 2.15 : (x - i + 0.47) * 1.57);
        const scale = 1.05 + emphasis * 0.77;
        const px = 202 + d * 169,
          py = 99 + Math.abs(d) * 15;
        g.setAttribute(
          "transform",
          `translate(${px} ${py}) rotate(${d * 6}) scale(${scale}) translate(-60 -43)`,
        );
        g.style.opacity = String(0.32 + emphasis * 0.68);
        path.style.strokeDashoffset = String(1 - amount);
        under.style.opacity = String(0.12 + amount * 0.35);
        if (i === active) {
          const tip = path.getPointAtLength(amount * length);
          const dx = (tip.x - 60) * scale,
            dy = (tip.y - 43) * scale,
            r = (d * Math.PI) / 30;
          nib.setAttribute(
            "transform",
            `translate(${px + dx * Math.cos(r) - dy * Math.sin(r)} ${py + dx * Math.sin(r) + dy * Math.cos(r)}) rotate(${32 + Math.sin(x * 8) * 5})`,
          );
          nib.style.opacity = reduce.matches || amount >= 1 ? "0" : "1";
        }
      });
    }
    function update() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    const watch = new ResizeObserver(update);
    watch.observe(node);
    node.addEventListener("scroll", update);
    reduce.addEventListener("change", update);
    draw();
    return () => {
      watch.disconnect();
      node.removeEventListener("scroll", update);
      reduce.removeEventListener("change", update);
      cancelAnimationFrame(raf);
      el.close();
    };
  }, []);
  function seek(i) {
    const el = roll.current;
    el.scrollTo({
      top: (i * (el.scrollHeight - el.clientHeight)) / 2,
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <dialog
      className="folio-full graphite"
      data-lenis-prevent
      ref={dialog}
      aria-label={title + " history"}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div
        className="flipbook"
        role="region"
        ref={roll}
        tabIndex={0}
        aria-label="Scroll through three drawings"
      >
        <div className="flip-track">
          <section className="drawing-board">
            <div className="notebook-head">
              <span>
                <PencilLine size={19} /> Studio sketches
              </span>
              <button onClick={close} aria-label="Close history">
                <X size={20} />
              </button>
            </div>
            <div className="margin-title">
              <h2>{title}</h2>
              <p>
                {description} <strong>Fun fact</strong> {fact}
              </p>
            </div>
            <svg
              className="pencil-film"
              viewBox="0 0 404 197"
              ref={film}
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="hatch"
                  width="3"
                  height="4"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M0 4L3 0M-1 1L0 0M3 4L4 3"
                    stroke="currentColor"
                    strokeWidth=".35"
                  />
                </pattern>
              </defs>
              <path
                d="M4 173Q94 169 169 175T397 172M137 178L270 175M169 180L240 179"
                stroke="currentColor"
                strokeWidth=".6"
                opacity=".3"
                fill="none"
              />
              {frames.map(([key]) => (
                <g
                  className="study-item"
                  key={key}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  stroke="currentColor"
                >
                  <path
                    fill="url(#hatch)"
                    opacity=".42"
                    stroke="none"
                    d="M15 75Q37 70 103 74Q88 81 15 75Z"
                  />
                  <path
                    d={ink[key]}
                    className="under"
                    strokeWidth=".81"
                    transform="translate(.8 -.65)"
                  />
                  <path
                    d={ink[key]}
                    opacity=".19"
                    strokeDasharray=".6 .7"
                    strokeWidth="1.2"
                    transform="translate(-.59 .42)"
                  />
                  <path
                    className="lead"
                    d={ink[key]}
                    strokeWidth="1.47"
                    pathLength="1"
                    strokeDasharray="1"
                  />
                </g>
              ))}
              <g className="nib" stroke="#29233a" strokeWidth=".8">
                <path d="M0 0L-5 -12V-67Q0 -71 5 -67V-12Z" fill="#ffdc96" />
                <path d="M-5 -12V-60H5V-12L1 -14L-2 -12Z" fill="#ed7742" />
                <path
                  d="M-2 -12V-60M1 -14V-60M-5 -55H5M-5 -58H5M-2 -5H2L0 0Z"
                  fill="#29233a"
                />
              </g>
            </svg>
            <div className="ink-script" aria-live="polite" aria-atomic="true">
              <p key={current}>{frames[current][1]}</p>
            </div>
            <div className="notebook-foot">
              <div>
                {frames.map(([key, caption], i) => (
                  <button
                    key={key}
                    aria-label={caption}
                    aria-pressed={current === i}
                    onClick={() => seek(i)}
                  >
                    <svg
                      viewBox="0 0 120 88"
                      width="32"
                      height="26"
                      aria-hidden="true"
                    >
                      <path
                        d={ink[key]}
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </svg>
                  </button>
                ))}
              </div>
              <a href={source} target="_blank" rel="noreferrer">
                Source
                <ArrowUpRight size={15} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </dialog>
  );
}
