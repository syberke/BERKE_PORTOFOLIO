"use client";

import { useEffect, useRef } from "react";

import { X } from "lucide-react";
import { lockPage } from "./Director";

export default function Dialog({ title, children, onClose, variant = "" }) {
  const ref = useRef(null);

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
      <div className="dialog-body">
        <button
          type="button"
          className="close circle"
          onClick={onClose}
          aria-label="Close"
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
