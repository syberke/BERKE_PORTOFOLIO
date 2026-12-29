"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function MotionDirector() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ease = "power3.out";
      if (window.scrollY < 10 && !location.hash) {
        gsap.timeline({defaults: {ease}})
          .from(".letters path", { yPercent: 104, stagger: .052, duration: .88 })
          .from(".letters .asterisk", { scale: 0, rotate: -125, duration: .85 }, .27)
          .from(".hero-copy, .scroll-cue, .trailer", { y: 24, opacity: 0, duration: .65, stagger: .07 }, .24);
      }
      gsap.timeline({
        scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
      }).to(".masthead", { yPercent: -50, ease: "none" }, 0)
        .to(".masthead .asterisk", { rotate: 150, ease: "none" }, 0)
        .to(".frame", { scale: 1.08, yPercent: 16, ease: "none" }, 0);
      gsap.utils.toArray("[data-enter]").forEach(el => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: "top 96%", once: true },
          y: 42, opacity: 0, ease, duration: .75, clearProps: "opacity,transform",
        });
      });
      gsap.fromTo(".portrait img", {yPercent: -5}, {
        yPercent: 5, ease: "none",
        scrollTrigger: {trigger: ".portrait", start: "top bottom", end: "bottom top", scrub: true},
      });
      gsap.from(".contact-title .asterisk", {
        rotation: -160, scrollTrigger: {trigger: "#contact", start: "top bottom", end: "bottom bottom", scrub: true},
      });
    });
    const resize = new ResizeObserver(() => ScrollTrigger.refresh());
    resize.observe(document.querySelector("main"));
    return () => { resize.disconnect(); mm.revert(); };
  }, []);
  return null;
}
