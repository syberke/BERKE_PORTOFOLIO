"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Expand } from "lucide-react";
import { documentation as prints } from "../../data/documentation";
import {
  clip,
  smooth,
  swipeStep,
  tunnelPose,
  wrap,
} from "../motion/flight.mjs";
import PrintViewer from "./PrintViewer";

// Match the viewer's underlay to the responsive image already in cache.
const previewSizes =
  "(orientation: portrait) 45vw, (min-width: 2200px) 750px, 31vw";

function PhotoTunnel({ choose }) {
  const root = useRef(null),
    field = useRef(null);
  useEffect(() => {
    const runway = root.current,
      stage = field.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(stage.querySelectorAll(".tunnel-card"));
    const count = cards.length;
    let raf = 0,
      visible = false,
      travel = 0,
      offset = 0,
      selection = 0,
      glide = null,
      touch = null,
      swiped = false;

    function schedule() {
      if (visible && !raf && !reduce.matches) raf = requestAnimationFrame(draw);
    }

    function draw() {
      raf = 0;
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h || !visible || reduce.matches) return;
      if (glide) {
        const t = clip((performance.now() - glide.time) / 475);
        offset = glide.start + glide.distance * smooth(t);
        if (t < 1) schedule();
        else glide = null;
      }
      // Vertical travel always has an exit. Swiping sideways cycles as many
      // bands as desired without changing the document's scroll position.
      const distance = runway.offsetHeight - h;
      const progress = clip(
        -runway.getBoundingClientRect().top / Math.max(1, distance),
      );
      travel = progress * count + offset;
      const poses = prints.map(({ width, height }, i) =>
        tunnelPose(i, travel, count, w, h, width / height),
      );
      const focusInside = stage.contains(document.activeElement);
      if (poses[selection].depth < 0 || poses[selection].depth > 2.3)
        selection = poses.findIndex((p) => p.depth >= 0.4 && p.depth <= 1.5);
      stage.style.perspective = poses[0].perspective + "px";
      cards.forEach((el, i) => {
        const p = poses[i];
        const hidden = p.opacity < 0.025;
        if (el.hidden !== hidden) el.hidden = hidden;
        const tabIndex = i === selection ? 0 : -1;
        if (el.tabIndex !== tabIndex) el.tabIndex = tabIndex;
        if (hidden) return;
        el.style.width = `${p.width}px`;
        el.style.transform = `translate3d(${p.x}px,${p.y}px,${p.z}px) translate(-50%,-50%) rotateZ(${p.roll}deg) rotateY(${p.yaw}deg) rotateX(${p.pitch}deg)`;
        el.style.opacity = String(p.opacity);
        el.style.zIndex = String(Math.round(1000 - p.depth * 100));
        el.style.pointerEvents = p.opacity > 0.07 ? "auto" : "none";
      });
      if (focusInside && document.activeElement !== cards[selection])
        cards[selection].focus({ preventScroll: true });
    }

    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const current = cards.indexOf(event.target);
      if (current < 0) return;
      const index = {
        ArrowLeft: current - 1,
        ArrowRight: current + 1,
        Home: 0,
        End: count - 1,
      }[event.key];
      if (typeof index !== "number") return;
      event.preventDefault();
      selection = wrap(index, count);
      if (reduce.matches) {
        cards[selection].focus();
        return;
      }
      // Move the selected print into view before transferring focus to it.
      glide = null;
      const pose = tunnelPose(
        selection,
        travel,
        count,
        stage.clientWidth,
        stage.clientHeight,
      );
      if (pose.depth < 0.3 || pose.depth > 2.3)
        offset += 4 * (pose.depth - 0.7);
      cancelAnimationFrame(raf);
      draw();
      cards[selection].focus({ preventScroll: true });
    }

    function down(event) {
      swiped = false;
      glide = null;
      touch =
        event.isPrimary && !reduce.matches
          ? [event.clientX, event.clientY]
          : null;
    }
    function cancel() {
      touch = null;
    }
    function up(event) {
      if (!touch) return;
      const step = swipeStep(
        event.clientX - touch[0],
        event.clientY - touch[1],
      );
      touch = null;
      if (!step) return;
      swiped = true;
      glide = { start: offset, time: performance.now(), distance: step * 4 };
      schedule();
    }
    function click(event) {
      if (swiped && event.detail) event.stopPropagation();
    }
    function motionChanged() {
      glide = null;
      if (!reduce.matches) {
        schedule();
        return;
      }
      stage.style.removeProperty("perspective");
      for (const card of cards) {
        card.hidden = false;
        card.removeAttribute("style");
        card.tabIndex = 0;
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "60% 0px" },
    );
    observer.observe(runway);
    const size = new ResizeObserver(schedule);
    size.observe(stage);
    size.observe(runway);
    const abort = new AbortController();
    const options = { signal: abort.signal };
    stage.addEventListener("keydown", keydown, options);
    stage.addEventListener("pointerdown", down, options);
    stage.addEventListener("pointerup", up, options);
    stage.addEventListener("pointercancel", cancel, options);
    stage.addEventListener("click", click, { ...options, capture: true });
    window.addEventListener("scroll", schedule, { ...options, passive: true });
    reduce.addEventListener("change", motionChanged, options);
    motionChanged();
    return () => {
      observer.disconnect();
      size.disconnect();
      abort.abort();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="tunnel-runway" ref={root}>
      <div className="tunnel-sticky">
        <div
          className="tunnel-field"
          ref={field}
          role="group"
          aria-label="Studio prints. Use left and right arrow keys to browse."
        >
          {prints.map(({ src, title, alt, width, height }, i) => (
            <button
              type="button"
              key={src}
              className="tunnel-card"
              aria-label={"Open " + title}
              aria-haspopup="dialog"
              tabIndex={i === 0 ? 0 : -1}
              onClick={(event) =>
                choose({ start: i, trigger: event.currentTarget })
              }
            >
              <span className="tunnel-paper">
                <span className="tunnel-picture">
                  <Image
                    src={src}
                    width={width}
                    height={height}
                    sizes={previewSizes}
                    alt={alt}
                  />
                  <Expand size={16} aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Documentation() {
  const [chosen, choose] = useState(null);
  return (
    <section id="documentation" aria-label="Gallery">
      <PhotoTunnel choose={choose} />
      {chosen && (
        <PrintViewer
          {...chosen}
          previewSizes={previewSizes}
          close={() => choose(null)}
        />
      )}
    </section>
  );
}
