"use client";
import useReducedMotion from "./useReducedMotion";
import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { lockPage } from "./Director";

export default function Dialog({ title, children, onClose, variant = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    const previous = root.style.overflow;
    const origin = document.activeElement;
    root.style.overflow = "hidden";
    lockPage(true);
    el.showModal();
    return () => {
      el.close();
      root.style.overflow = previous;
      lockPage(false);
      if (origin instanceof HTMLElement) origin.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      data-lenis-prevent
      ref={ref}
      aria-label={title}
      className={"dialog " + variant}
      onCancel={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="dialog-body"
        initial={
          reduce || variant === "print-view" ? false : { opacity: 0, y: 24 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <button
          type="button"
          className="close circle"
          onClick={onClose}
          aria-label="Close"
        >
          <X />
        </button>
        {children}
      </motion.div>
    </dialog>
  );
}
