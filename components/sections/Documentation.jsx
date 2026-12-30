"use client";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { Expand, Images } from "lucide-react";
import Dialog from "../motion/Dialog";
import { documentation as prints } from "../../data/documentation";
const no = (i) => String(i + 1).padStart(2, "0");
function PrintViewer({ start, close }) {
  const [i, pick] = useState(start);
  const rail = useRef(null);
  const print = prints[i];
  useEffect(() => {
    const list = rail.current,
      active = list.children[i];
    list.scrollLeft =
      active.offsetLeft - (list.clientWidth - active.clientWidth) / 2;
  }, [i]);
  return (
    <Dialog title="Photo viewer" onClose={close} variant="print-view">
      <div
        className="print-stage"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            const next =
              (i + (e.key === "ArrowRight" ? 1 : -1) + prints.length) %
              prints.length;
            pick(next);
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
        <div className="print-large">
          <Image
            key={print.src}
            src={print.src}
            alt={print.alt}
            fill
            sizes="100vw"
            unoptimized
            loading="eager"
          />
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
              onClick={() => pick(j)}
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
        el.style.transform = depth
          ? `translate3d(${tilt * 14}%,${depth * 9}% ,${-depth * 265}px) rotateX(${depth * 19}deg) rotateZ(${tilt * 7}deg)`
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
