"use client";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { Expand, Images, Maximize, Minimize } from "lucide-react";
import Dialog from "../motion/Dialog";
import { documentation as prints } from "../../data/documentation";
import { printPose } from "../motion/flight.mjs";
const no = (i) => String(i + 1).padStart(2, "0");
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
          <span>
            {no(i)} / {prints.length}
          </span>
          <div>
            <h3>{print.title}</h3>
            <p>{print.label}</p>
          </div>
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
export default function Documentation() {
  const root = useRef(null);
  const [chosen, choose] = useState(null);
  useEffect(() => {
    const wall = root.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const items = Array.from(wall.querySelectorAll(".print-slot"));
    const papers = items.map((el) => el.querySelector(".paper-face"));
    let raf = 0,
      visible = false,
      positions = [];
    function layout() {
      positions = items.map((el) => el.offsetTop + el.offsetHeight * 0.5);
      request();
    }
    function paint() {
      raf = 0;
      const top = wall.getBoundingClientRect().top,
        h = innerHeight;
      items.forEach((el, i) => {
        const y = (top + positions[i]) / h;
        const l = Math.min(1, Math.max(0, (y - 0.67) * 2.3));
        const depth = reduce.matches ? 0 : l * l;
        const tilt = (i % 2 ? 1 : -1) * depth;
        // Keep the hit area fixed. Only the print inside the button moves.
        const paper = papers[i];
        paper.style.transform = depth
          ? `perspective(1000px) translate3d(${tilt * 4}%,${depth * 3}%,${-depth * 160}px) rotateX(${depth * 16}deg) rotateZ(${tilt * 4}deg)`
          : "";
      });
    }
    function request() {
      if (!raf && visible) raf = requestAnimationFrame(paint);
    }
    const observe = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        request();
      },
      { rootMargin: "10% 0px" },
    );
    const size = new ResizeObserver(layout);
    size.observe(wall);
    observe.observe(wall);
    layout();
    window.addEventListener("scroll", request, { passive: true });
    reduce.addEventListener("change", request);
    return () => {
      size.disconnect();
      observe.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      reduce.removeEventListener("change", request);
    };
  }, []);
  return (
    <section id="documentation" aria-labelledby="prints-title">
      <div className="print-heading">
        <div>
          <span>
            <Images size={17} /> Documentation
          </span>
          <h2 id="prints-title">
            Studio prints<span>.</span>
          </h2>
        </div>
        <p>
          {prints.length} frames <span>/</span> Select a photo
        </p>
      </div>
      <div className="print-wall" ref={root}>
        {prints.map(({ title, src, alt }, i) => (
          <div key={src} className="print-slot">
            <button
              className="contact-print"
              onClick={() => choose(i)}
              aria-label={"Enlarge " + title}
            >
              <span className="paper-face">
                <span className="print-image">
                  <Image
                    src={src}
                    alt={alt}
                    fill
                    unoptimized
                    sizes="(max-width:600px) 45vw,25vw"
                  />
                  <Expand size={18} />
                </span>
                <span className="print-id">
                  <b>{no(i)}</b>
                  {title}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>
      {chosen !== null && (
        <PrintViewer start={chosen} close={() => choose(null)} />
      )}
    </section>
  );
}
