"use client";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { moveTo } from "./Director";

export default function useRail() {
  const root = useRef(null);
  const driver = useRef(null);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);
    const host = root.current;
    const rail = host.querySelector(".rail");
    const line = host.querySelector(".line i");
    const query = gsap.matchMedia();
    const ctx = gsap.context(() => {
      query.add(
        "(min-width: 950px) and (min-height: 640px) and (prefers-reduced-motion: no-preference) and (pointer:fine)",
        () => {
          const proxy = document.createElement("div");
          const extent = () => Math.max(1, rail.scrollWidth - rail.clientWidth);
          host.classList.add("pinned");
          const cards = Array.from(rail.querySelectorAll(".card"));
          let centers = [];
          let width = 0;
          const shift = () => {
            const center = rail.scrollLeft + width / 2;
            cards.forEach((card, i) => {
              const distance = Math.min(
                1,
                Math.max(-1, (centers[i] - center) / width),
              );
              card.style.setProperty(
                "--parallax",
                (-distance * 3.6).toFixed(2) + "%",
              );
            });
          };
          const fixWidth = () => {
            host.style.setProperty("--distance", extent() + "px");
            width = Math.max(1, rail.clientWidth);
            centers = cards.map(
              (card) => card.offsetLeft + card.offsetWidth / 2,
            );
            shift();
          };
          fixWidth();
          const track = ScrollTrigger.create({
            trigger: host,
            start: "top top",
            end: () => "+=" + extent(),
            invalidateOnRefresh: true,
            onRefreshInit: fixWidth,
            onUpdate: (self) => {
              rail.scrollLeft = self.progress * extent();
              shift();
              line.style.transform =
                "scaleX(" + (0.1 + 0.9 * self.progress) + ")";
            },
          });
          driver.current = track;
          const drag = Draggable.create(proxy, {
            type: "x",
            trigger: rail,
            dragClickables: true,
            inertia: true,
            allowNativeTouchScrolling: true,
            minimumMovement: 7,
            edgeResistance: 1,
            maximumDuration: 0.7,
            onPressInit() {
              gsap.killTweensOf(proxy);
              gsap.set(proxy, { x: -rail.scrollLeft });
              this.applyBounds({ minX: -extent(), maxX: 0 });
              this.update();
            },
            onDrag() {
              moveTo(track.start - this.x, true);
            },
            onThrowUpdate() {
              moveTo(
                track.start - Math.max(-extent(), Math.min(0, this.x)),
                true,
              );
            },
          })[0];
          const wheel = () => gsap.killTweensOf(proxy);
          rail.addEventListener("wheel", wheel, { passive: true });
          return () => {
            rail.removeEventListener("wheel", wheel);
            gsap.killTweensOf(proxy);
            drag.kill();
            track.kill();
            driver.current = null;
            host.classList.remove("pinned");
            host.style.removeProperty("--distance");
            line.style.removeProperty("transform");
            cards.forEach((card) => card.style.removeProperty("--parallax"));
          };
        },
      );
    }, host);
    ScrollTrigger.refresh();
    return () => {
      query.revert();
      ctx.revert();
    };
  }, []);
  function navigate(offset, index) {
    const rail = root.current.querySelector(".rail");
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    const limit = rail.scrollWidth - rail.clientWidth;
    let x = index == null ? rail.scrollLeft + step * offset : index * step;
    if (rail.scrollLeft >= limit - 2 && offset === 1) x = 0;
    if (rail.scrollLeft <= 2 && offset === -1) x = limit;
    x = Math.min(limit, Math.max(0, x));
    if (driver.current) moveTo(driver.current.start + x, index != null);
    else
      rail.scrollTo({
        left: x,
        behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  return { root, navigate };
}
