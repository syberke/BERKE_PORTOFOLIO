"use client";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { connectStory } from "./Choreography";
import Lenis from "lenis";
import { Brand } from "../sections/Identity";

let scroller;
export function moveTo(y, immediate = false) {
  if (scroller) scroller.scrollTo(y, { immediate, duration: 0.72 });
  else window.scrollTo({ top: y, behavior: immediate ? "instant" : "auto" });
}

export function lockPage(lock) {
  if (lock) scroller?.stop();
  else scroller?.start();
}

// The project rail, font metrics and arcade settle after hydration. Keep
// a direct gallery link aligned until the reader takes over.
function landOnGallery() {
  const target = document.getElementById("documentation");
  if (location.hash !== "#documentation" || !target) return () => {};
  let frame = 0;
  const abort = new AbortController();
  function align() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (location.hash !== "#documentation") return;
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
  const curtain = useRef(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(
      ScrollTrigger,
      SplitText,
      CustomEase,
      ScrambleTextPlugin,
      DrawSVGPlugin,
      Flip,
    );
    const ease = CustomEase.create("silk", "0.71, 0, 0.16, 1");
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
        const intro = curtain.current;
        const split = SplitText.create(".occupation span", {
          type: "chars",
          charsClass: "letter",
        });
        if (!location.hash && window.scrollY < 12) {
          const counter = intro.querySelector("output");
          const count = { v: 0 };
          const sequence = gsap.timeline({ defaults: { ease: "power3.out" } });
          sequence
            .set(intro, { autoAlpha: 1 })
            .fromTo(
              intro.querySelectorAll("path"),
              { drawSVG: "0%" },
              { drawSVG: "100%", duration: 0.57, stagger: 0.08 },
              0,
            )
            .to(
              intro.querySelector(".brand"),
              { fill: "currentColor", duration: 0.24 },
              0.35,
            )
            .to(
              intro.querySelector("small"),
              {
                scrambleText: { text: "BERKE", chars: "0123456789ABCDEF" },
                duration: 0.58,
              },
              0,
            )
            .to(
              count,
              {
                v: 100,
                duration: 0.68,
                onUpdate: () => {
                  counter.value =
                    String(Math.round(count.v)).padStart(3, "0") + "%";
                },
              },
              0,
            )
            .to(
              intro,
              { clipPath: "inset(0 0 100% 0)", duration: 0.68, ease },
              0.67,
            )
            .from(
              ".masthead path",
              { yPercent: 108, duration: 0.92, ease, stagger: 0.047 },
              0.61,
            )
            .from(
              ".sculpture-stage",
              {
                opacity: 0,
                scale: 0.82,
                rotation: 10,
                duration: 0.92,
                clearProps: "transform,opacity",
              },
              1.03,
            )
            .from(
              split.chars,
              { yPercent: 124, stagger: 0.016, duration: 0.6 },
              1.14,
            )
            .from(
              ".enter-studio, .hero-info, .reel-trigger, .occupation .asterisk",
              {
                opacity: 0,
                y: 14,
                duration: 0.62,
                clearProps: "transform,opacity",
              },
              1.24,
            )
            .set(intro, { autoAlpha: 0 }, 1.36);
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
            y: 36,
            opacity: 0,
            duration: 0.8,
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
          split.revert();
          intro.style.visibility = "hidden";
        };
      });
    });
    const releaseAnchor = landOnGallery();
    return () => {
      releaseAnchor();
      mm.revert();
      context.revert();
    };
  }, []);
  return (
    <div className="curtain" ref={curtain} aria-hidden="true">
      <Brand />
      <div>
        <small>BERKE</small>
        <output>000%</output>
      </div>
    </div>
  );
}
