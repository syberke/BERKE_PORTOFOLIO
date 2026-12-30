"use client";
import useReducedMotion from "./useReducedMotion";

export default function Magnet({ href = undefined, children, ...props }) {
  const reduce = useReducedMotion();
  const Tag = href ? "a" : "button";
  function move(e) {
    if (reduce || e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.translate = `${(e.clientX - box.left - box.width / 2) * 0.21}px ${(e.clientY - box.top - box.height / 2) * 0.21}px`;
  }
  function reset(e) {
    e.currentTarget.style.removeProperty("translate");
  }
  return (
    <Tag
      href={href}
      data-magnet=""
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={reset}
      {...props}
    >
      {children}
    </Tag>
  );
}
