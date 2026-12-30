"use client";
import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import { connectStory } from "./Choreography";
import Lenis from "lenis";

let scroller;
export function moveTo(y, immediate = false) {
  if (scroller)
    scroller.scrollTo(y, { immediate, duration: 0.72, force: true });
  else window.scrollTo({ top: y, behavior: immediate ? "instant" : "auto" });
}

export function lockPage(lock) {
  if (lock) scroller?.stop();
  else scroller?.start();
}

// The project rail, font metrics and arcade settle after hydration. Keep
// a direct chapter link aligned until the reader takes over.
function alignChapter() {
  const hash = location.hash;
  const target = document.getElementById(hash.slice(1));
  if (!target || hash === "#home") return () => {};
  let frame = 0;
  const abort = new AbortController();
  function align() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (location.hash !== hash) return;
      const top = target.getBoundingClientRect().top;
      if (Math.abs(top) > 1) {
        scroller?.resize();
        moveTo(window.scrollY + top, true);
      }
    });
  }
  const observer = new ResizeObserver(align);
  observer.observe(document.body);
  const timeout = setTimeout(clean, 4200);
  function clean() {
    abort.abort();
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    observer.disconnect();
  }
  for (const type of [
    "keydown",
    "wheel",
    "touchstart",
    "pointerdown",
    "hashchange",
  ])
    window.addEventListener(type, clean, {
      passive: true,
      signal: abort.signal,
    });
  align();
  return clean;
}
export default function Director() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const mm = gsap.matchMedia();
    const context = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lenis = new Lenis({
          lerp: 0.115,
          smoothWheel: true,
          anchors: true,
          autoRaf: false,
        });
        scroller = lenis;
        const disconnect = connectStory();
        const tick = (t) => lenis.raf(t * 1000);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        // The name, role and navigation are present in the very first frame.
        if (!location.hash && window.scrollY < 12) {
          gsap.from(".masthead path", {
            yPercent: 9,
            stagger: 0.035,
            duration: 0.56,
            ease: "power3.out",
            clearProps: "transform",
          });
        }
        gsap.fromTo(
          ".narrative .desk-lens",
          { opacity: 0.1 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#home",
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          },
        );
        gsap.to(".masthead", {
          yPercent: 35,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom 15%",
            scrub: true,
          },
        });
        for (const el of document.querySelectorAll("[data-reveal]")) {
          gsap.from(el, {
            opacity: 0.7,
            duration: 0.48,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
          });
        }
        const refresh = () => ScrollTrigger.refresh();
        document.fonts.ready.then(() => {
          if (scroller === lenis) refresh();
        });
        return () => {
          gsap.ticker.remove(tick);
          disconnect();
          lenis.destroy();
          scroller = undefined;
        };
      });
    });
    const releaseAnchor = alignChapter();
    return () => {
      releaseAnchor();
      mm.revert();
      context.revert();
    };
  }, []);
  return null;
}
