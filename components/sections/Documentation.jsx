"use client";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { Expand, Maximize, Minimize } from "lucide-react";
import Dialog from "../motion/Dialog";
import { documentation as prints } from "../../data/documentation";
import { printPose, clip, tunnelPose } from "../motion/flight.mjs";
function PrintViewer({ start, close }) {
  const [i, pick] = useState(start);
  const rail = useRef(null),
    stage = useRef(null),
    scroller = useRef(null),
    film = useRef(null),
    active = useRef(start),
    swipe = useRef(null);
  const [screen, changeScreen] = useState(null);
  function gotoFrame(n) {
    const node = scroller.current;
    node.scrollTo({ top: node.children[n].offsetTop, behavior: "instant" });
    pick(n);
    active.current = n;
  }
  useEffect(() => {
    const area = scroller.current,
      trail = film.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let ready = false;
    function paint() {
      raf = 0;
      const height = area.clientHeight;
      if (!height || !ready) return;
      const offset =
        area.scrollTop / (area.getBoundingClientRect().height || height);
      const frame = Math.max(
        0,
        Math.min(prints.length - 1, Math.round(offset)),
      );
      if (active.current !== frame) {
        active.current = frame;
        pick(frame);
      }
      const portrait = area.clientWidth < height;
      for (let j = 0; j < trail.children.length; j++) {
        const node = trail.children[j];
        const delta = Math.abs(j - offset);
        if (delta > 1.1) {
          node.style.visibility = "hidden";
          continue;
        }
        const pose = printPose(
          j,
          offset + 1,
          prints.length,
          portrait,
          reduce.matches,
        );
        node.style.opacity = String(
          pose.opacity * Math.min(1, (1 - delta) * 3),
        );
        node.style.visibility = delta >= 1 ? "hidden" : "visible";
        node.style.transform =
          "translate3d(" +
          pose.x +
          "%," +
          pose.y +
          "%," +
          pose.z +
          "px) rotateY(" +
          pose.yaw +
          "deg) rotate(" +
          pose.roll +
          "deg) scale(" +
          pose.scale +
          ")";
      }
    }
    const request = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    // The dialog has no height until showModal. Establish its selected
    // snap point before the browser can publish the first scroll event.
    function restore() {
      if (!area.clientHeight) return;
      area.scrollTo({
        top: area.children[active.current].offsetTop,
        behavior: "instant",
      });
      ready = true;
      request();
    }
    const size = new ResizeObserver(restore);
    restore();
    const screenChange = () =>
      changeScreen(
        document.fullscreenEnabled ? !!document.fullscreenElement : null,
      );
    size.observe(area);
    area.addEventListener("scroll", request);
    reduce.addEventListener("change", request);
    document.addEventListener("fullscreenchange", screenChange);
    screenChange();
    return () => {
      size.disconnect();
      cancelAnimationFrame(raf);
      area.removeEventListener("scroll", request);
      reduce.removeEventListener("change", request);
      document.removeEventListener("fullscreenchange", screenChange);
    };
  }, []);
  const print = prints[i];
  useEffect(() => {
    const list = rail.current,
      active = list.children[i];
    const reveal = () => {
      list.scrollLeft =
        active.offsetLeft - (list.clientWidth - active.clientWidth) / 2;
    };
    reveal();
    const size = new ResizeObserver(reveal);
    size.observe(list);
    return () => size.disconnect();
  }, [i]);
  return (
    <Dialog title="Photo viewer" onClose={close} variant="print-view">
      <div
        className="print-stage"
        ref={stage}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const next =
              (i + (e.key === "ArrowRight" ? 1 : -1) + prints.length) %
              prints.length;
            gotoFrame(next);
            rail.current.children[next].focus({ preventScroll: true });
          }
        }}
      >
        <div className="print-caption" aria-live="polite">
          <h3>{print.title}</h3>
          <p>{print.label}</p>
        </div>
        {screen !== null && (
          <button
            className="print-full"
            aria-label={screen ? "Exit full screen" : "Full screen"}
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await stage.current.requestFullscreen();
              } catch {
                changeScreen(null);
              }
            }}
          >
            {screen ? <Minimize size={19} /> : <Maximize size={19} />}
          </button>
        )}
        <div className="print-flight" ref={film}>
          {prints.map(({ src, alt }, j) => (
            <div
              className="exposure"
              key={src}
              aria-hidden={i !== j}
              style={{ visibility: j === start ? "visible" : "hidden" }}
            >
              <Image
                src={src}
                alt={alt}
                fill
                unoptimized
                sizes="100vw"
                loading={j === start ? "eager" : "lazy"}
              />
            </div>
          ))}
        </div>
        <div
          ref={scroller}
          className="print-large"
          data-lenis-prevent
          tabIndex={0}
          aria-label="Scroll or swipe through photos"
          onPointerDown={(e) => {
            swipe.current = [e.clientX, e.clientY];
          }}
          onPointerUp={(e) => {
            if (!swipe.current) return;
            const [x, y] = swipe.current;
            swipe.current = null;
            if (
              Math.abs(e.clientX - x) >
              Math.max(38, Math.abs(e.clientY - y) * 1.4)
            )
              gotoFrame(
                Math.min(
                  prints.length - 1,
                  Math.max(0, i + (x > e.clientX ? 1 : -1)),
                ),
              );
          }}
        >
          {prints.map(({ src }) => (
            <div aria-hidden="true" key={src} className="print-stop" />
          ))}
        </div>
        <div
          className="print-strip"
          ref={rail}
          data-lenis-prevent
          role="group"
          aria-label="Choose photo"
        >
          {prints.map((img, j) => (
            <button
              key={img.src}
              aria-label={img.title}
              aria-pressed={i === j}
              onClick={() => gotoFrame(j)}
            >
              <Image src={img.src} fill sizes="64px" unoptimized alt="" />
            </button>
          ))}
        </div>
      </div>
    </Dialog>
  );
}
function PhotoTunnel({ choose }) {
  const root = useRef(null),
    field = useRef(null);
  useEffect(() => {
    const runway = root.current,
      stage = field.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(stage.querySelectorAll(".tunnel-card"));
    const guides = Array.from(stage.querySelectorAll(".tunnel-guide"));
    const count = cards.length;
    let raf = 0,
      visible = false;
    function draw() {
      raf = 0;
      const w = stage.clientWidth,
        h = stage.clientHeight;
      if (!w || !h || reduce.matches) return;
      const distance =
        runway.offsetHeight - runway.firstElementChild.clientHeight;
      const progress = clip(
        -runway.getBoundingClientRect().top / Math.max(1, distance),
      );
      const travel = progress * count;
      const perspective = Math.max(w, h) * 1.12;
      stage.style.perspective = perspective + "px";
      cards.forEach((el, i) => {
        const p = tunnelPose(i, travel, count, w, h);
        const hidden = p.opacity < 0.025;
        if (el.hidden !== hidden) el.hidden = hidden;
        if (hidden) return;
        el.style.transform = `translate3d(${p.x}px,${p.y}px,${p.z}px) translate(-50%,-50%) rotateZ(${p.roll}deg) rotateY(${p.yaw}deg) rotateX(${p.pitch}deg)`;
        el.style.opacity = String(p.opacity);
        el.style.zIndex = String(Math.round(1000 - p.depth * 100));
        el.style.pointerEvents = p.opacity > 0.07 ? "auto" : "none";
        // Keep partially cropped prints tappable, but skip them when tabbing.
        const tabIndex = p.depth >= 0 && p.depth < 2.5 ? 0 : -1;
        if (el.tabIndex !== tabIndex) el.tabIndex = tabIndex;
      });
      guides.forEach((el, i) => {
        const t =
          ((((i - travel * 0.33) % guides.length) + guides.length) %
            guides.length) /
          guides.length;
        el.style.transform = `translate(-50%,-50%) scale(${Math.pow(0.063, t)})`;
        el.style.opacity = String(0.24 * Math.sin(t * Math.PI));
      });
    }
    function schedule() {
      if (visible && !raf && !reduce.matches) raf = requestAnimationFrame(draw);
    }
    // Reuse the same prints when the visitor switches to a still layout.
    function motionChanged() {
      if (!reduce.matches) {
        schedule();
        return;
      }
      stage.style.removeProperty("perspective");
      for (const card of cards) {
        card.hidden = false;
        card.removeAttribute("style");
        card.removeAttribute("tabindex");
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "40% 0px" },
    );
    observer.observe(runway);
    const size = new ResizeObserver(schedule);
    size.observe(stage);
    size.observe(runway);
    window.addEventListener("scroll", schedule, { passive: true });
    reduce.addEventListener("change", motionChanged);
    return () => {
      observer.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", schedule);
      reduce.removeEventListener("change", motionChanged);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="tunnel-runway" ref={root}>
      <div className="tunnel-sticky">
        <div className="tunnel-field" ref={field}>
          <div className="tunnel-depth" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i className="tunnel-guide" key={i} />
            ))}
          </div>
          {prints.map(({ src, title, alt }, i) => (
            <button
              type="button"
              key={src}
              className="tunnel-card"
              aria-label={"Open " + title}
              onClick={() => choose(i)}
            >
              <span className="tunnel-paper">
                <span className="tunnel-picture">
                  <Image
                    src={src}
                    fill
                    sizes="(max-width:680px) 44vw, 26vw"
                    alt={alt}
                    unoptimized
                  />
                  <Expand size={16} />
                </span>
                <span className="tunnel-name">{title}</span>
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
    <section id="documentation" aria-label="Studio prints">
      <PhotoTunnel choose={choose} />
      {chosen !== null && (
        <PrintViewer start={chosen} close={() => choose(null)} />
      )}
    </section>
  );
}
