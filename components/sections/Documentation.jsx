"use client";
import Image from "next/image";
import Link from "next/link";
import { sky } from "../../data/sky";
import { printPose, clip, smooth } from "../motion/flight.mjs";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Expand,
  Telescope,
  Maximize,
  Minimize,
  X,
  Grid2X2,
} from "lucide-react";
import { documentation as frames } from "../../data/documentation";
import { moveTo } from "../motion/Director";
import Dialog from "../motion/Dialog";

const last = frames.length - 1;

const number = (i) => String(i + 1).padStart(2, "0");

// Perspective projection of a repeatable star field. Paint on entry and scroll,
// without allocating another WebGL context or a looping animation on mobile.
function starField(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const points = Array.from(
    { length: matchMedia("(pointer:coarse)").matches ? 440 : 690 },
    (_, i) => {
      const angle = i * 2.399963;
      const radius = 0.035 + Math.sqrt(((i * 137) % 997) / 997) * 1.15;
      return [
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        (i * 0.7133) % 1,
      ];
    },
  );
  return (travel) => {
    const w = canvas.width,
      h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const scale = Math.max(w, h);
    for (let i = 0; i < points.length; i++) {
      const [u, v, phase] = points[i];
      const z = 0.085 + ((phase + 100 - travel * 0.53) % 1);
      const x = w * 0.5 + (u * scale * 0.4) / z,
        y = h * 0.5 + (v * scale * 0.4) / z;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const size = Math.min(0.0026 * scale, (scale * 0.00055) / z);
      ctx.fillStyle =
        i % 6 === 0 ? "#ffcc9e" : i % 3 === 0 ? "#9cd2ff" : "#fff6e5";
      ctx.globalAlpha = clip(1.6 - z * 1.35) * clip((1.085 - z) * 12);
      if (travel !== 0 && Math.abs(travel) < 1) {
        const stretch = 0.15 * Math.sin(Math.abs(travel) * Math.PI);
        ctx.strokeStyle = ctx.fillStyle;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (x - w / 2) * stretch, y + (y - h / 2) * stretch);
        ctx.stroke();
      }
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

// Keep vertical motion native for page scrolling. A deliberate horizontal
// gesture moves one exposure, including inside the full-size lightbox.
function useSwipe(onStep) {
  const start = useRef(null);
  return {
    onTouchStart(e) {
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e) {
      const from = start.current;
      start.current = null;
      if (!from || e.touches.length || !e.changedTouches.length) return;
      const { clientX, clientY } = e.changedTouches[0];
      const dx = clientX - from.clientX,
        dy = clientY - from.clientY;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6)
        onStep(dx < 0 ? 1 : -1);
    },
  };
}
function FrameViewer({ initial, close }) {
  const [index, set] = useState(initial);
  const shot = frames[index];
  const swipe = useSwipe((direction) =>
    set((i) => (i + direction + frames.length) % frames.length),
  );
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
      <div className="open-shot" {...swipe}>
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
function Celestial({ body }) {
  if (body.stars)
    return (
      <svg className="sky-figure" viewBox="0 0 100 100" aria-hidden="true">
        <path
          d={body.path}
          stroke="currentColor"
          fill="none"
          strokeWidth=".85"
        />
        {body.stars.map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="5" fill="currentColor" opacity=".2" />
            <path
              d="M0 -8 Q.5 -.5 7 0 Q.5 .5 0 8 Q-.5 .5 -7 0 Q-.5 -.5 0 -8"
              fill="#fff7d9"
            />
          </g>
        ))}
      </svg>
    );
  return (
    <span aria-hidden="true" className={"globe " + body.name}>
      <i />
    </span>
  );
}
function SkyChart({ open, hidden }) {
  return (
    <div className="sky-chart" inert={hidden}>
      <div className="reticle" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="sky-center">
        <p className="mono">B / 01 &nbsp; · &nbsp; Telescope</p>
        <h2>
          Night sky<em>.</em>
        </h2>
        <p>Pick a planet or constellation</p>
      </div>
      {sky.map((body) => (
        <button
          key={body.name}
          className="sky-target"
          data-object={body.name}
          onClick={() => open(body)}
        >
          <Celestial body={body} />
          <span className="mono">{body.name}</span>
        </button>
      ))}
    </div>
  );
}
function SkyDetails({ body, close }) {
  return (
    <Dialog variant="sky-details" title={body.name} onClose={close}>
      <div className="sky-specimen">
        <Celestial body={body} />
      </div>
      <div className="sky-text">
        <p className="mono">{body.kind}</p>
        <h2>{body.name}</h2>
        <p>{body.fact}</p>
        <a target="_blank" rel="noreferrer" href={body.source}>
          Read at NASA <ArrowUpRight size={16} />
        </a>
      </div>
    </Dialog>
  );
}

const end = frames.length + 1;
export function Flight({ exit = null, notebook = null }) {
  const scene = useRef(null);
  const [step, setStep] = useState(0);
  const [viewer, show] = useState(null);
  const [body, open] = useState(null);
  const [full, toggle] = useState(false);
  const map = step === 0,
    sheet = step === end;
  const shot = frames[step - 1];
  const [expandable, allow] = useState(false);
  const swipe = useSwipe((direction) => visit(step + direction));
  useEffect(() => {
    const root = scene.current;
    const viewport = exit ? root.parentElement : window;
    const stage = root.querySelector(".flight");
    const canvas = stage.querySelector("canvas");
    const cards = Array.from(stage.querySelectorAll(".flight-card"));
    const satellites = Array.from(stage.querySelectorAll(".satellite"));
    const paint = starField(canvas);
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    let entering = !!exit && !media.matches;
    const start = performance.now();
    let scheduled = 0,
      previous = -1,
      visible = false,
      current = -1,
      portrait = false,
      distance = 1,
      sheetScale = 0.5;
    function draw(now) {
      scheduled = 0;
      const travel = clip(-root.getBoundingClientRect().top / distance) * end;
      // Fly through the lens once. A swipe immediately takes control.
      // Reuse the canvas while the chart locks on, then stop requesting frames.
      let approach = 0;
      if (entering) {
        approach =
          travel > 0 || media.matches ? 0 : smooth((start + 940 - now) / 940);
        entering = approach > 0;
        if (entering) schedule();
        paint(-approach);
      }
      if (Math.abs(previous - travel) < 0.0001) return;
      previous = travel;
      const reduce = media.matches;
      const s = Math.round(travel);
      if (current !== s) {
        current = s;
        setStep(s);
      }
      const t = reduce ? s : travel;
      const launch = smooth(t / 0.84);
      stage.style.setProperty("--lift", String(launch));
      stage.style.setProperty("--orbit", String(t / end));
      if (!entering) paint(reduce ? 0 : t);
      cards.forEach((el, i) => {
        const p = printPose(i, t, frames.length, portrait, reduce, sheetScale);
        el.style.opacity = String(p.opacity);
        el.style.visibility = p.opacity < 0.01 ? "hidden" : "visible";
        el.style.transform = `translate3d(${p.x}vw,${p.y}svh,${p.z}px) rotateY(${p.yaw}deg) rotateZ(${p.roll}deg) scale(${p.scale})`;
        el.style.zIndex = String(s === i + 1 ? 20 : frames.length - i);
      });
      satellites.forEach((el, i) => {
        const d = (i * 0.61 + 30 - t) % 5;
        const a = i * 2.4;
        const opacity = reduce
          ? 0
          : clip(d * 2) *
            clip(5 - d) *
            launch *
            (1 - smooth(t - frames.length)) *
            0.66;
        el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        el.style.opacity = String(opacity);
        el.style.transform = `translate3d(${Math.cos(a) * 57}vw,${Math.sin(a) * 55}svh,${530 - d * 380}px) rotateY(${-36 * Math.cos(a)}deg) rotateZ(${Math.sin(a) * 22}deg)`;
      });
    }
    function schedule() {
      if (visible && !scheduled) scheduled = requestAnimationFrame(draw);
    }
    function resize() {
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h || !visible) return;
      portrait = w <= h;
      const rows = Math.ceil(cards.length / (portrait ? 2 : 3));
      // Measure the actual print and its caption only on resize. Leave a
      // gutter even in square tablet windows and very short landscape views.
      const slot = Math.min(portrait ? 0.19 : 0.28, 0.58 / rows);
      const maxHeight = Math.max(...cards.map((card) => card.offsetHeight));
      sheetScale = Math.min(
        portrait ? 0.49 : 0.51,
        (h * slot * 0.9) / maxHeight,
      );
      distance = Math.max(1, root.offsetHeight - h);
      const ratio = Math.min(
        1.35,
        devicePixelRatio,
        Math.sqrt(1050000 / (w * h)),
      );
      canvas.width = Math.ceil(w * ratio);
      canvas.height = Math.ceil(h * ratio);
      previous = -1;
      schedule();
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        stage.toggleAttribute("data-rest", !visible);
        if (visible) resize();
      },
      { rootMargin: "100px" },
    );
    io.observe(root);
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    ro.observe(root);
    cards.forEach((card) => ro.observe(card));
    viewport.addEventListener("scroll", schedule, { passive: true });
    media.addEventListener("change", resize);
    const sync = () => toggle(!!document.fullscreenElement);
    const detect = requestAnimationFrame(() =>
      allow(document.fullscreenEnabled),
    );
    document.addEventListener("fullscreenchange", sync);
    return () => {
      cancelAnimationFrame(detect);
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(scheduled);
      viewport.removeEventListener("scroll", schedule);
      media.removeEventListener("change", resize);
      document.removeEventListener("fullscreenchange", sync);
    };
  }, [exit]);
  function visit(i) {
    const root = scene.current;
    const distance = root.offsetHeight - root.firstElementChild.offsetHeight;
    const offset = (distance * Math.max(0, Math.min(end, i))) / end;
    const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (exit)
      root.parentElement.scrollTo({
        top: offset,
        behavior: reduce ? "instant" : "smooth",
      });
    else
      moveTo(
        root.getBoundingClientRect().top + window.scrollY + offset,
        reduce,
      );
  }
  function enlarge() {
    // A dialog cannot itself request fullscreen. Its scroll host can.
    const host = scene.current.parentElement;
    if (document.fullscreenElement)
      void document.exitFullscreen().catch(() => {});
    else void host.requestFullscreen().catch(() => allow(false));
  }
  return (
    <section
      id="documentation"
      ref={scene}
      aria-label="Documentation"
      style={{ height: 100 + end * 75 + "svh" }}
      data-room={!!exit}
    >
      <div className="flight-pin">
        <div
          className="flight"
          data-map={map}
          data-sheet={sheet}
          {...swipe}
          onKeyDown={(e) => {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              visit(step + (e.key === "ArrowRight" ? 1 : -1));
            }
          }}
        >
          <div className="deep-sky" aria-hidden="true">
            <canvas />
          </div>
          <div className="flight-head">
            {exit ? (
              <button onClick={exit}>
                <ArrowLeft /> Room
              </button>
            ) : (
              <Link href="/world#sky" prefetch={false}>
                <Telescope /> 3D Room
              </Link>
            )}
            <div className="scope-tools">
              {notebook && <button onClick={notebook}>Fun fact</button>}
              {!map && (
                <button onClick={() => visit(0)}>
                  <Telescope className="sky-icon" /> Sky
                </button>
              )}
              {!sheet && (
                <button aria-label="All photos" onClick={() => visit(end)}>
                  <Grid2X2 /> <span>All photos</span>
                </button>
              )}
              {exit && expandable && (
                <button
                  onClick={enlarge}
                  aria-label={full ? "Exit fullscreen" : "Fullscreen"}
                >
                  {full ? <Minimize /> : <Maximize />}
                </button>
              )}
            </div>
          </div>
          <SkyChart open={open} hidden={!map} />
          <div className="frames">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="satellite" aria-hidden="true">
                <Image
                  fill
                  unoptimized
                  src={frames[i % frames.length].src}
                  alt=""
                />
              </div>
            ))}
            {frames.map((f, i) => (
              <button
                key={f.src}
                className="flight-card"
                onClick={() => show(i)}
                inert={!sheet && step !== i + 1}
                aria-label={"Enlarge " + f.title}
              >
                <span>
                  <Image fill unoptimized src={f.src} alt={f.alt} />
                </span>
                <b className="mono">
                  {number(i)} / {f.title}
                  <Expand size={16} />
                </b>
              </button>
            ))}
          </div>
          <div className="flight-foot">
            {map ? (
              <button className="launch" onClick={() => visit(1)}>
                <ArrowDown />
                Scroll into the gallery
              </button>
            ) : (
              <>
                <button
                  aria-label="Previous frame"
                  onClick={() => visit(step - 1)}
                >
                  <ArrowLeft />
                </button>
                <div aria-live="polite" className="shot-label">
                  <small className="mono">
                    {sheet
                      ? "Contact sheet"
                      : number(step - 1) + " / " + number(last)}
                  </small>
                  {sheet ? (
                    <strong>Documentation</strong>
                  ) : (
                    <button onClick={() => show(step - 1)}>
                      {shot.title} <Expand size={16} />
                    </button>
                  )}
                </div>
                {sheet ? (
                  exit ? (
                    <button onClick={exit} aria-label="Back to room">
                      <X />
                    </button>
                  ) : (
                    <a href="#journey" aria-label="Continue to journey">
                      <ArrowDown />
                    </a>
                  )
                ) : (
                  <button
                    aria-label="Next frame"
                    onClick={() => visit(step + 1)}
                  >
                    <ArrowRight />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {viewer !== null && (
        <FrameViewer initial={viewer} close={() => show(null)} />
      )}
      {body && <SkyDetails body={body} close={() => open(null)} />}
    </section>
  );
}
export default function Documentation() {
  return <Flight />;
}

export function Observatory({ exit, notebook }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="observatory"
      ref={ref}
      aria-label="Telescope"
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        exit();
      }}
    >
      <div className="scope-scroll" tabIndex={0} data-lenis-prevent>
        <Flight exit={exit} notebook={notebook} />
      </div>
    </dialog>
  );
}
