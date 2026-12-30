"use client";
import useReducedMotion from "./useReducedMotion";
import { motion, useSpring } from "framer-motion";

export default function Magnet({ href = undefined, children, ...props }) {
  const x = useSpring(0, { stiffness: 210, damping: 17 });
  const y = useSpring(0, { stiffness: 210, damping: 17 });
  const reduce = useReducedMotion();
  const Tag = href ? motion.a : motion.button;
  function move(e) {
    if (reduce || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left - box.width / 2) * 0.21);
    y.set((e.clientY - box.top - box.height / 2) * 0.21);
  }
  return (
    <Tag
      href={href}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}
