"use client";
import useReducedMotion from "./useReducedMotion";
import { useEffect, useRef } from "react";
import { Star } from "../sections/Identity";

export default function Marquee() {
  const reduce = useReducedMotion();
  const viewport = useRef(null);
  useEffect(() => {
    if (reduce) return;
    const element = viewport.current;
    const line = element.firstElementChild;
    let raf = 0,
      last = 0,
      offset = 0,
      speed = 0,
      dir = -1,
      previousY = 0;
    function tick(now) {
      const dt = Math.min(50, now - last);
      last = now;
      const dy = window.scrollY - previousY;
      previousY += dy;
      if (Math.abs(dy) > 0.5) dir = -Math.sign(dy);
      speed +=
        (Math.min(4, (Math.abs(dy) / Math.max(1, dt)) * 1.8) - speed) *
        (1 - Math.exp(-dt / 90));
      offset = (offset + dir * (1 + speed) * dt * 0.00135 + 50) % 50;
      line.style.transform = `translate3d(${offset - 50}%, 0, 0)`;
      raf = requestAnimationFrame(tick);
    }
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      previousY = window.scrollY;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });
    io.observe(element);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      line.style.removeProperty("transform");
    };
  }, [reduce]);
  return (
    <div className="marquee" ref={viewport} aria-hidden="true">
      <div>
        {[0, 1].map((i) => (
          <span key={i}>
            Web development <Star /> REST APIs <Star /> Database design <Star />
          </span>
        ))}
      </div>
    </div>
  );
}
