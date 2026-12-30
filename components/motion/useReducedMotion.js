"use client";

import { useSyncExternalStore } from "react";

const prefersLess = "(prefers-reduced-motion: reduce)";
function subscribe(notify) {
  const preference = window.matchMedia(prefersLess);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

const read = () => window.matchMedia(prefersLess).matches;
const server = () => false;

// Keep server and initial client markup identical, then follow OS changes.
export default function useReducedMotion() {
  return useSyncExternalStore(subscribe, read, server);
}
