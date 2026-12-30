"use client";
import useReducedMotion from "./useReducedMotion";
import { useEffect, useRef } from "react";
import {
  motion,
  useScroll,
  wrap,
  useVelocity,
  useTransform,
  useSpring,
  useMotionValue,
  useAnimationFrame,
} from "framer-motion";
import gsap from "gsap";
import { Observer } from "gsap/Observer";
import { Star } from "../sections/Identity";

export default function Marquee() {
  const reduce = useReducedMotion();
  const dir = useRef(-1);
  const viewport = useRef(null);
  const visible = useRef(false);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { stiffness: 150, damping: 32 });
  const speed = useTransform(smooth, [-2200, 0, 2200], [4, 0, 4]);
  const phase = useMotionValue(0);
  const x = useTransform(phase, (v) => wrap(-50, 0, v) + "%");
  useEffect(() => {
    if (reduce) return;
    gsap.registerPlugin(Observer);
    const observer = Observer.create({
      target: window,
      type: "scroll",
      onDown: () => {
        dir.current = -1;
      },
      onUp: () => {
        dir.current = 1;
      },
    });
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
    });
    io.observe(viewport.current);
    return () => {
      observer.kill();
      io.disconnect();
    };
  }, [reduce]);
  useAnimationFrame((_, delta) => {
    if (visible.current && !reduce)
      phase.set(
        phase.get() +
          dir.current * (1 + speed.get()) * Math.min(delta, 50) * 0.00135,
      );
  });
  return (
    <div className="marquee" ref={viewport} aria-hidden="true">
      <motion.div style={{ x }}>
        {[0, 1].map((i) => (
          <span key={i}>
            Web development <Star /> REST APIs <Star /> Database design <Star />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
