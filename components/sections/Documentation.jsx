"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Expand,
  Aperture,
} from "lucide-react";
import { documentation as frames } from "../../data/documentation";
import { moveTo } from "../motion/Director";
import Dialog from "../motion/Dialog";

const last = frames.length - 1;
const clip = (n) => Math.max(0, Math.min(1, n));
const number = (i) => String(i + 1).padStart(2, "0");

// Perspective projection of a repeatable star field. Paint on scroll only,
// without allocating another WebGL context or a looping animation on mobile.
function starField(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const points = Array.from({ length: 690 }, (_, i) => {
    const angle = i * 2.399963;
    const radius = 0.035 + Math.sqrt(((i * 137) % 997) / 997) * 1.15;
    return [
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      (i * 0.7133) % 1,
    ];
  });
  return (travel) => {
    const w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const scale = Math.max(w, h);
    for (let i = 0; i < points.length; i++) {
      const [u, v, phase] = points[i];
      const z = 0.085 + ((phase + 6 - travel * 0.53) % 1);
      const x = w * 0.54 + (u * scale * 0.4) / z,
        y = h * 0.49 + (v * scale * 0.4) / z;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const size = Math.min(0.0026 * scale, (scale * 0.00055) / z);
      ctx.fillStyle =
        i % 6 === 0 ? "#ffcc9e" : i % 3 === 0 ? "#9cd2ff" : "#fff6e5";
      ctx.globalAlpha = clip(1.6 - z * 1.35) * clip((1.085 - z) * 12);
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      if (i % 23 === 0) {
        ctx.fillRect(x - size * 4, y - 0.5, size * 8, 1);
        ctx.fillRect(x - 0.5, y - size * 4, 1, size * 8);
      }
    }
  };
}

function FrameViewer({ initial, close }) {
  const [index, set] = useState(initial);
  const shot = frames[index];
  useEffect(() => {
    function key(e) {
      if (e.key === "ArrowLeft") set((i) => (i + last) % frames.length);
      if (e.key === "ArrowRight") set((i) => (i + 1) % frames.length);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <Dialog variant="full-shot" title="Documentation" onClose={close}>
      <div className="open-shot">
        <Image key={shot.src} fill unoptimized alt={shot.alt} src={shot.src} />
      </div>
      <div className="shot-steps">
        <button
          onClick={() => set((index + last) % frames.length)}
          aria-label="Previous image"
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          {number(index)} / {shot.title}
        </span>
        <button
          onClick={() => set((index + 1) % frames.length)}
          aria-label="Next image"
        >
          <ArrowRight />
        </button>
      </div>
    </Dialog>
  );
}
export default function Documentation() {
  const scene = useRef(null);
  const [current, select] = useState(0);
  const [viewer, show] = useState(null);
  const shot = frames[current];
  useEffect(() => {
    const root = scene.current;
    const stage = root.querySelector(".flight");
    const canvas = root.querySelector("canvas");
    const cards = Array.from(root.querySelectorAll(".flight-card"));
    const paint = starField(canvas);
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    let scheduled = 0,
      previous = -1,
      active = -1,
      visible = false;
    function draw() {
      scheduled = 0;
      if (!visible) return;
      const box = root.getBoundingClientRect();
      const p =
        clip(-box.top / Math.max(1, box.height - stage.offsetHeight)) * last;
      const nearest = Math.round(p);
      if (nearest !== active) {
        active = nearest;
        select(nearest);
      }
      if (p === previous) return;
      previous = p;
      const flight = media.matches ? nearest : p;
      root.style.setProperty("--lift", String(clip(flight * 1.3)));
      root.style.setProperty("--orbit", String(flight / Math.max(1, last)));
      paint(media.matches ? 0 : flight);
      cards.forEach((card, i) => {
        const d = flight - (i + 1);
        const opacity = clip(1.42 - Math.abs(d) * 2.1);
        card.style.visibility = opacity ? "visible" : "hidden";
        if (!opacity) return;
        card.style.opacity = String(opacity);
        const side = i % 2 ? -1 : 1;
        card.style.transform =
          "translate3d(" +
          d * side * 82 +
          "%," +
          d * -58 +
          "%," +
          d * 780 +
          "px) rotateY(" +
          -d * side * 36 +
          "deg) rotateZ(" +
          side * (2.8 - d * 11) +
          "deg)";
      });
    }
    function schedule() {
      if (visible && !scheduled) scheduled = requestAnimationFrame(draw);
    }
    function resize() {
      const ratio = Math.min(
        1.4,
        devicePixelRatio,
        Math.sqrt(1500000 / (stage.clientWidth * stage.clientHeight)),
      );
      canvas.width = Math.ceil(stage.clientWidth * ratio);
      canvas.height = Math.ceil(stage.clientHeight * ratio);
      previous = -1;
      schedule();
    }
    const seen = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) resize();
      },
      { rootMargin: "80px" },
    );
    seen.observe(root);
    const size = new ResizeObserver(resize);
    size.observe(stage);
    size.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    media.addEventListener("change", resize);
    return () => {
      seen.disconnect();
      size.disconnect();
      cancelAnimationFrame(scheduled);
      window.removeEventListener("scroll", schedule);
      media.removeEventListener("change", resize);
    };
  }, []);
  function visit(i) {
    const root = scene.current;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const distance = root.offsetHeight - root.firstElementChild.offsetHeight;
    moveTo(
      top + (distance * i) / Math.max(1, last),
      matchMedia("(prefers-reduced-motion:reduce)").matches,
    );
  }
  return (
    <section
      id="documentation"
      ref={scene}
      aria-label="Documentation"
      style={{ height: 100 + last * 79 + "svh" }}
    >
      <div className="flight-pin">
        <div className="flight" data-start={current === 0}>
          <div className="deep-sky" aria-hidden="true">
            <div className="planet" />
            <div className="horizon" />
            <canvas />
          </div>
          <div className="rooftop">
            <Image fill unoptimized src={frames[0].src} alt={frames[0].alt} />
          </div>
          <div className="flight-head mono">
            <span>
              <Aperture size={18} /> 04 / Documentation
            </span>
            <Link href="/world#sky" prefetch={false}>
              3D Room <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="frames">
            {frames.slice(1).map((f, i) => (
              <button
                className="flight-card"
                key={f.src}
                onClick={() => show(i + 1)}
                tabIndex={current === i + 1 ? 0 : -1}
                aria-hidden={current !== i + 1}
                aria-label={"Enlarge " + f.title}
              >
                <span>
                  <Image fill unoptimized src={f.src} alt={f.alt} />
                </span>
                <b className="mono">
                  B / {number(i + 1)} <Expand size={18} />
                </b>
              </button>
            ))}
          </div>
          <div className="flight-copy" aria-live="polite" aria-atomic="true">
            <div key={current}>
              <p className="mono">{shot.label}</p>
              <h2>
                {shot.title}
                <em>.</em>
              </h2>
              <button onClick={() => show(current)}>
                <Expand size={17} />
                Open image
              </button>
            </div>
          </div>
          <div className="flight-foot">
            <div className="shot-steps">
              <button
                aria-label="Previous frame"
                onClick={() => visit(current - 1)}
                disabled={!current}
              >
                <ArrowLeft />
              </button>
              <span className="mono">
                {number(current)} / {number(last)}
              </span>
              <button
                aria-label="Next frame"
                onClick={() => visit(current + 1)}
                disabled={current === last}
              >
                <ArrowRight />
              </button>
            </div>
            <div className="flight-rail">
              {frames.map((f, i) => (
                <button
                  key={f.title}
                  aria-label={"Go to " + f.title}
                  onClick={() => visit(i)}
                  aria-current={i === current ? "step" : undefined}
                />
              ))}
            </div>
            <a className="mono" href="#journey">
              Journey <ArrowDown size={18} />
            </a>
          </div>
        </div>
      </div>
      {viewer !== null && (
        <FrameViewer initial={viewer} close={() => show(null)} />
      )}
    </section>
  );
}
