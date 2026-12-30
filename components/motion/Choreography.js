import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { route, sample } from "./path.mjs";

const markers = {
  anchor: ".hero-origin",
  atlas: "#atlas",
  screen: ".atlas-screen",
  work: "#work",
};
/** @returns {HTMLElement} */
const select = (selector) => document.querySelector(selector);

export function connectStory() {
  const floater = select(".traveler");
  const origin = select(".hero-origin");
  const root = document.documentElement;
  root.classList.add("story-live");
  const rect = (el) => {
    const b = el.getBoundingClientRect();
    return {
      x: b.x,
      y: b.y + scrollY,
      width: b.width,
      height: b.height,
      bottom: b.bottom + scrollY,
    };
  };
  let stops = [],
    width = 1,
    frame = 0;
  const rebuild = () => {
    frame = 0;
    delete floater.dataset.measured;
    const measurements = Object.fromEntries(
      Object.entries(markers).map(([key, selector]) => [
        key,
        rect(select(selector)),
      ]),
    );
    width = origin.offsetWidth || 1;
    stops = route(measurements, {
      w: root.clientWidth,
      h: innerHeight,
      limit: Math.max(1, root.scrollHeight - innerHeight),
    });
    floater.style.width = width + "px";
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(rebuild);
  };
  // Refresh downstream bounds after a filter or accordion settles.
  let pending;
  const pageSize = new ResizeObserver(() => {
    clearTimeout(pending);
    pending = setTimeout(() => ScrollTrigger.refresh(), 150);
  });
  pageSize.observe(document.body);
  const observer = new ResizeObserver(schedule);
  for (const selector of Object.values(markers))
    observer.observe(select(selector));
  window.addEventListener("resize", schedule);
  ScrollTrigger.addEventListener("refresh", schedule);
  rebuild();
  let current = scrollY,
    last = -10,
    spin = -1;
  function tick(_time, dt) {
    const y = window.scrollY;
    // A long anchor jump must not fly the camera across unrelated chapters.
    if (y >= stops[4].at && current >= stops[4].at && floater.dataset.measured)
      return;
    const slower =
      Math.abs(y - current) > innerHeight * 0.68
        ? 1
        : 1 - Math.exp(-Math.min(60, dt) / 52);
    current += (y - current) * slower;
    if (Math.abs(current - y) < 0.18) current = y;
    if (last === current && floater.dataset.measured) return;
    last = current;
    floater.dataset.measured = "true";
    const pose = sample(stops, current);
    floater.style.visibility = pose.size < 1 ? "hidden" : "visible";
    floater.style.transform =
      "translate3d(" +
      (pose.x - width / 2) +
      "px," +
      (pose.y - width / 2) +
      "px,0) rotate(" +
      pose.roll +
      "deg) scale(" +
      pose.size / width +
      ")";
    // A tiny model at the screen edge was distracting over long reading sections.
    // Hide it between landings and restore it as the next chapter approaches.
    const alpha = Math.min(
      1,
      Math.max(
        0,
        (pose.size - Math.min(40, width * 0.21)) / Math.min(44, width * 0.21),
      ),
    );
    floater.style.opacity = String(alpha);
    if (!alpha) floater.style.transform = "translate3d(-150%,0,0)";
    const interactive = current < rectLimit() && alpha > 0.5;
    if (floater.inert === interactive) floater.inert = !interactive;
    if (Math.abs(spin - pose.spin) > 0.003 || current === 0) {
      spin = pose.spin;
      window.dispatchEvent(new CustomEvent("berke:turn", { detail: spin }));
    }
  }
  const rectLimit = () => stops[3].at + 30;
  tick(0, 17);
  gsap.ticker.add(tick);
  gsap.fromTo(
    ".narrative",
    { opacity: 1 },
    {
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: "#atlas",
        start: "bottom 100%",
        end: "bottom 14%",
        scrub: true,
      },
    },
  );
  const track = gsap.timeline({
    scrollTrigger: {
      trigger: "#atlas",
      start: "top 88%",
      end: "bottom 8%",
      scrub: 0.14,
    },
  });
  const fragments = document.querySelectorAll(".fragment");
  fragments.forEach((el, i) => {
    const dir = i % 2 ? 1 : -1;
    const drift = i < 2 ? -1 : 1;
    track
      .fromTo(
        el,
        {
          xPercent: -dir * 81,
          yPercent: 60 - drift * 64,
          transformPerspective: 840,
          rotationX: -26,
          rotation: dir * -25,
          rotationY: dir * -54,
          opacity: 0,
          scale: 0.78,
        },
        {
          xPercent: 0,
          yPercent: 0,
          rotation: 0,
          rotationY: 0,
          rotationX: 0,
          opacity: 1,
          scale: 1,
          duration: 1.15,
          ease: "power2.out",
        },
        i * 0.1,
      )
      .to(
        el,
        {
          yPercent: drift * 8,
          xPercent: dir * 3,
          rotation: dir * -4,
          duration: 0.86,
          ease: "sine.inOut",
        },
        1.5,
      )
      .to(
        el,
        {
          yPercent: -90 - i * 18,
          xPercent: dir * 70,
          rotationX: 34,
          scale: 0.73,
          rotation: dir * -17,
          opacity: 0,
          duration: 0.85,
          ease: "power1.in",
        },
        2.45 + i * 0.06,
      );
  });
  track
    .from(".atlas-title", { opacity: 0, yPercent: 65, duration: 1 }, 0.16)
    .to(".atlas-title", { opacity: 0, yPercent: -60, duration: 0.62 }, 2.54);
  gsap.to(".atlas-rings", {
    rotation: 72,
    scale: 1.18,
    scrollTrigger: {
      trigger: "#atlas",
      start: "top bottom",
      end: "bottom top",
      scrub: 0.5,
    },
  });
  gsap
    .timeline({
      scrollTrigger: {
        trigger: "#home",
        start: "top top",
        end: "45% top",
        scrub: true,
      },
    })
    .to(".hero .occupation", { xPercent: -32, opacity: 0 }, 0)
    .to(".hero-info .location", { autoAlpha: 0 }, 0);
  gsap.to(".reel-trigger span", {
    scale: 0.4,
    opacity: 0,
    scrollTrigger: {
      trigger: "#home",
      start: "top top",
      end: "50% top",
      scrub: true,
    },
  });
  gsap.from(".catalog", {
    y: 52,
    opacity: 0.15,
    ease: "none",
    scrollTrigger: {
      trigger: ".catalog",
      start: "top 98%",
      end: "top 70%",
      scrub: 0.35,
    },
  });
  gsap.from(".lab-stage", {
    transformPerspective: 1100,
    rotationX: -12,
    y: 53,
    scale: 0.94,
    transformOrigin: "50% 85%",
    scrollTrigger: {
      trigger: ".lab-stage",
      start: "top 98%",
      end: "top 54%",
      scrub: 0.45,
    },
  });
  // The center label stays registered while the four prints cross in pairs.
  // Tie both directions to the actual scroll position, without snapping.
  const cross = gsap.timeline({
    scrollTrigger: {
      trigger: ".crossing",
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });
  document.querySelectorAll(".cross-print").forEach((node, i) => {
    const dir = i % 2 ? 1 : -1;
    const side = i < 2 ? -1 : 1;
    cross.fromTo(
      node,
      { yPercent: dir * 170, xPercent: side * 34, rotation: side * 18 },
      {
        yPercent: -dir * 170,
        xPercent: -side * 34,
        rotation: -side * 16,
        duration: 1,
        ease: "none",
      },
      0,
    );
  });
  cross
    .fromTo(
      ".cross-core",
      { scale: 0.76, rotate: -6 },
      { scale: 1.08, rotate: 0, duration: 0.5, ease: "sine.out" },
      0,
    )
    .to(
      ".cross-core",
      { scale: 0.9, yPercent: -20, duration: 0.5, ease: "sine.in" },
      0.5,
    );
  gsap.fromTo(
    ".portrait img",
    { scale: 1.18, yPercent: -6 },
    {
      scale: 1.05,
      yPercent: 2,
      ease: "none",
      scrollTrigger: {
        trigger: ".portrait",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    },
  );
  gsap.fromTo(
    ".type-room",
    { rotateX: 12, scale: 0.91 },
    {
      rotateX: 0,
      scale: 1,
      ease: "none",
      scrollTrigger: {
        trigger: "#contact",
        start: "top bottom",
        end: "center 58%",
        scrub: true,
      },
    },
  );
  const splits = [];
  for (const heading of document.querySelectorAll(
    ".section-head h2,.index-head h3>span,.portrait-grid h2,.skills h3,#lab h2",
  )) {
    const split = SplitText.create(heading, {
      type: "words,chars",
      charsClass: "kinetic",
      ignore: "svg,em,sup",
      aria: "auto",
    });
    splits.push(split);
    gsap.from(split.chars, {
      opacity: 0.4,
      yPercent: 72,
      rotateX: -64,
      stagger: 0.042,
      duration: 0.74,
      ease: "power3.out",
      scrollTrigger: {
        trigger: heading,
        start: "top 98%",
        end: "top 67%",
        scrub: 0.36,
      },
    });
  }
  const phrase = SplitText.create(".manifesto", {
    type: "words",
    ignore: "span",
    aria: "auto",
  });
  splits.push(phrase);
  gsap.from(phrase.words, {
    opacity: 0.19,
    yPercent: 27,
    stagger: 0.12,
    ease: "sine.out",
    scrollTrigger: {
      trigger: ".manifesto",
      start: "top 82%",
      end: "bottom 44%",
      scrub: 0.23,
    },
  });
  for (const el of document.querySelectorAll(
    ".skills dl>div,.details>div,.card-name",
  )) {
    gsap.from(el, {
      x: -23,
      opacity: 0,
      duration: 0.8,
      scrollTrigger: {
        trigger: el,
        start: "top 98%",
        once: true,
      },
    });
  }
  return () => {
    window.removeEventListener("resize", schedule);
    pageSize.disconnect();
    clearTimeout(pending);
    observer.disconnect();
    cancelAnimationFrame(frame);
    ScrollTrigger.removeEventListener("refresh", schedule);
    gsap.ticker.remove(tick);
    splits.forEach((s) => s.revert());
    floater.style.removeProperty("transform");
    floater.style.removeProperty("width");
    floater.style.removeProperty("visibility");
    floater.style.removeProperty("opacity");
    floater.inert = false;
    root.classList.remove("story-live");
  };
}
