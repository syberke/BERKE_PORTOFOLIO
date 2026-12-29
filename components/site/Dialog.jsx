"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiX } from "react-icons/fi";

export default function Dialog({ title, children, onClose, variant = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      root.style.overflow = previous;
    };
  }, []);

  return (
    <dialog ref={ref} aria-label={title} className={`dialog ${variant}`}
      onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.div className="dialog-body"
        initial={reduce ? false : { opacity: 0, y: 28, scale: .98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: .35, ease: [.2, .7, .2, 1] }}>
        <button type="button" className="close" onClick={onClose} aria-label="Close"><FiX /></button>
        {children}
      </motion.div>
    </dialog>
  );
}
