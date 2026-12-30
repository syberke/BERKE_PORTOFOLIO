"use client";
import useReducedMotion from "../motion/useReducedMotion";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import { useDrag } from "@use-gesture/react";
import { useSpring } from "@react-spring/web";

import { art } from "../../data/media";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
let hasGPU;
function canRender() {
  if (hasGPU === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    hasGPU = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return hasGPU;
}

// Keep the poster visible while the first requested strip decodes.
function Turntable({ frame, strips }) {
  const [loaded, setLoaded] = useState([]);
  const row = Math.floor(frame / 6);
  useEffect(() => {
    if (!strips) return;
    let cancelled = false;
    const images = strips.map((src) => {
      const image = new Image();
      image.src = src;
      return image;
    });
    for (const [i, image] of images.entries()) {
      image
        .decode()
        .then(() => {
          if (!cancelled) setLoaded((rows) => [...rows, i]);
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [strips]);
  if (frame === null || !loaded.includes(row)) return null;
  return (
    <div
      className="turntable"
      style={{
        backgroundImage: "url(" + strips[row] + ")",
        backgroundPosition: (frame % 6) * 20 + "% 50%",
      }}
    />
  );
}

class SceneBoundary extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

export default function Viewer({
  media = art,
  warp = 1,
  tint = [1, 0.19, 0.035],
  finish = false,
  paused = false,
  priority = false,
  onStatus,
}) {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  // The poster is already the first camera view. Warm its second WebGL
  // context only when a visitor starts exploring the camera or its path.
  const [requested, request] = useState(!priority);
  const [active, setActive] = useState(false);
  const [frame, setFrame] = useState(null);
  const [status, setStatus] = useState("poster");
  const [controls, api] = useSpring(() => ({
    spin: 0,
    x: 0,
    y: 0,
    config: { tension: 130, friction: 22 },
  }));
  const reduce = useReducedMotion();
  const ready = useCallback(() => setStatus("ready"), []);
  const fail = useCallback(
    () => setStatus(media.turns?.length === 6 ? "turntable" : "unavailable"),
    [media.turns],
  );
  const flat = status === "turntable" && !reduce;
  const interactive =
    !reduce &&
    status !== "unavailable" &&
    (priority || status === "ready" || flat);
  const warm = () => {
    if (!requested && interactive && !paused) request(true);
  };
  useEffect(() => {
    if (!priority || reduce || paused) return;
    let prev = 0;
    function rotate(event) {
      if (!requested && Math.abs(event.detail) > 0.02) request(true);
      if (!flat) api.set({ spin: event.detail });
      else {
        const angle =
          ((Math.round((event.detail * 18) / Math.PI) % 36) + 36) % 36;
        if (angle !== prev) setFrame(angle);
        prev = angle;
      }
    }
    window.addEventListener("berke:turn", rotate);
    return () => window.removeEventListener("berke:turn", rotate);
  }, [priority, requested, reduce, paused, flat, api]);
  const bind = useDrag(
    ({ offset: [x, y], last, velocity: [vx], direction: [dx] }) => {
      if (flat) {
        setFrame(((Math.round(x / 10) % 36) + 36) % 36);
        return;
      }
      api.start({ x: x * 0.009 + (last ? dx * vx * 0.24 : 0), y: y * 0.005 });
    },
    { enabled: interactive && !paused, axis: "x", filterTaps: true },
  );
  useEffect(() => {
    onStatus?.(status);
  }, [onStatus, status]);
  useEffect(() => {
    let inside = false;
    const sync = () => {
      const show = inside && !document.hidden;
      setVisible(show);
      if (show && navigator.connection?.saveData) {
        setStatus("unavailable");
        return;
      }
      if (show && requested && !reduce && media.model) {
        if (!canRender()) return fail();
        setActive(true);
      }
    };
    const observer = new IntersectionObserver(([e]) => {
      inside = e.isIntersecting;
      sync();
    });
    observer.observe(root.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [reduce, requested, media.model, fail]);

  const enabled = active && !reduce && status !== "unavailable" && !flat;
  const live = enabled && status === "ready";
  return (
    <div
      ref={root}
      className="art"
      data-state={live ? "ready" : flat ? "turntable" : "poster"}
      role={interactive ? "group" : "img"}
      aria-label={
        interactive
          ? media.alt + ". Drag or press left and right to rotate."
          : media.alt
      }
      tabIndex={interactive && !paused ? 0 : undefined}
      onPointerEnter={warm}
      onFocus={warm}
      onKeyDown={(e) => {
        if (
          !interactive ||
          paused ||
          !["ArrowLeft", "ArrowRight"].includes(e.key)
        )
          return;
        e.preventDefault();
        e.stopPropagation();
        if (flat) {
          setFrame((n) => ((n || 0) + (e.key === "ArrowRight" ? 1 : 35)) % 36);
          return;
        }
        api.start({
          x: controls.x.get() + (e.key === "ArrowRight" ? 0.42 : -0.42),
        });
      }}
      {...bind()}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="art-poster"
        alt=""
        src={media.image || undefined}
        hidden={!media.image}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
        onError={(e) => {
          e.currentTarget.hidden = true;
        }}
      />
      {flat && frame !== null && (
        <Turntable frame={frame} strips={media.turns} />
      )}
      {enabled && (
        <SceneBoundary fail={fail}>
          <Suspense fallback={null}>
            <div className="art-render" aria-hidden="true">
              <Scene
                key={media.model}
                running={visible && !paused}
                src={media.model}
                alloy={!!media.alloy}
                controls={controls}
                warp={warp}
                tint={tint}
                finish={finish}
                ready={ready}
                fail={fail}
              />
            </div>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
