"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowUpRight,
  RotateCcw,
  List,
  ChevronLeft,
  ChevronRight,
  X,
  Monitor,
  Gamepad2,
  Heart,
  Mouse,
  Volume2,
  VolumeX,
  MoveHorizontal,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";
import { animate, stagger } from "animejs";
import Stage from "./Stage";
import { objects, tour, tourNames as names } from "./objects.mjs";
import { Brand } from "../sections/Identity";
const Computer = dynamic(() => import("./Computer"), { ssr: false });
const Reel = dynamic(() => import("../sections/Reel"), { ssr: false });
const newToggles = { fan: true, deck: false, light: true };
const messages = {
  light: ["Reading light off", "Reading light on"],
  fan: ["Fan off", "Fan on"],
  deck: ["Vinyl stopped", "Vinyl spinning"],
};
const orbit = "M2 12Q12 -2 22 12Q12 26 2 12Z";
const hidden = "M2 9Q12 19 22 9Q12 14 2 9Z";

function Index({ choose, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    const motion = !matchMedia("(prefers-reduced-motion:reduce)").matches;
    const reveal = motion
      ? animate(el.querySelectorAll(".desk-list button"), {
          translateY: [17, 0],
          opacity: [0, 1],
          duration: 325,
          delay: stagger(25),
          ease: "outCubic",
        })
      : null;
    return () => {
      reveal?.cancel();
      el.close();
    };
  }, []);
  return (
    <dialog
      className="desk-index"
      aria-label="Room objects"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div data-lenis-prevent>
        <div className="desk-index-title">
          <h2>Around the room</h2>
          <button onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        <div className="desk-list">
          {objects.map((obj, i) => (
            <button key={obj.id} onClick={() => choose(obj.id)}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              {obj.label}
              <ArrowUpRight size={17} />
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}

export default function World() {
  const root = useRef(null),
    controller = useRef(null),
    pins = useRef(null),
    open = useRef(null),
    nav = useRef(null),
    pause = useRef(null);
  const indicator = useRef(null),
    reduced = useRef(false),
    focus = useRef(null),
    message = useRef(null),
    sound = useRef(null),
    pets = useRef(0);
  const [markers, show] = useState(true),
    [rain, setRain] = useState(false),
    [lamp, setLamp] = useState(true),
    [panel, setPanel] = useState("");
  const onController = useCallback((api) => {
    controller.current = api;
  }, []);
  const [audible, setAudible] = useState(true),
    [toggles, change] = useState(newToggles),
    [inspection, inspect] = useState("");
  const [stop, setStop] = useState(0);
  const [loading, busy] = useState(false);
  useGSAP(
    () => {
      gsap.registerPlugin(
        useGSAP,
        ScrollTrigger,
        ScrollSmoother,
        ScrollToPlugin,
        MorphSVGPlugin,
        MotionPathPlugin,
        ScrambleTextPlugin,
        CustomEase,
        SplitText,
      );
      const el = root.current;
      const media = gsap.matchMedia();
      const ease = CustomEase.create("enterDesk", "0.16,1,0.3,1");
      media.add(
        { slow: "(prefers-reduced-motion: reduce)", all: "(min-width:0px)" },
        (ctx) => {
          const slow = !!ctx.conditions.slow;
          reduced.current = slow;
          const smoother = slow
            ? null
            : ScrollSmoother.create({
                wrapper: el.querySelector(".room-scroll"),
                content: el.querySelector(".room-film"),
                smooth: 0.94,
                smoothTouch: 0,
                effects: false,
              });
          const split = slow
            ? null
            : SplitText.create(el.querySelector(".room-intro strong"), {
                type: "chars",
                aria: "auto",
              });
          if (split) {
            gsap.from(split.chars, {
              yPercent: 80,
              opacity: 0,
              stagger: 0.027,
              ease,
              duration: 0.66,
            });
            gsap.from(el.querySelectorAll(".room-tools > *,.room-dock > *"), {
              y: 16,
              opacity: 0,
              stagger: 0.055,
              ease,
              duration: 0.8,
              clearProps: "opacity,transform",
            });
          }
          const trigger = ScrollTrigger.create({
            start: 0,
            end: "max",
            onUpdate: (self) => {
              controller.current?.progress(self.progress);
              inspect("");
              const n = Math.round(self.progress * (tour.length - 1));
              setStop(n);
              el.style.setProperty("--travel", String(self.progress));
            },
          });
          let action;
          nav.current = (delta) => {
            const last = tour.length - 1;
            let current = Math.round(trigger.progress * last);
            // The first and last poses match. Skip the duplicate on wrap.
            if (delta === 1 && current === last) {
              window.scrollTo(0, 0);
              current = 0;
            }
            if (delta === -1 && current === 0) {
              window.scrollTo(0, trigger.end);
              current = last;
            }
            const target = delta === 0 ? 0 : current + delta;
            const top = (trigger.end * target) / (tour.length - 1);
            inspect("");
            controller.current?.center();
            action?.kill();
            action = gsap.to(window, {
              duration: slow ? 0 : 0.52,
              scrollTo: { y: top, autoKill: true },
              ease: "power2.inOut",
            });
          };
          pause.current = (value) => {
            smoother?.paused(value);
            if (!smoother) el.classList.toggle("frozen", value);
          };
          if (el.dataset.open === "true") pause.current(true);
          ScrollTrigger.refresh();
          return () => {
            action?.kill();
            trigger.kill();
            smoother?.kill();
            split?.revert();
            el.classList.remove("frozen");
          };
        },
      );
      return () => {
        media.revert();
        sound.current?.pause();
        focus.current?.kill();
        gsap.killTweensOf([
          indicator.current,
          message.current,
          ...el.querySelectorAll(".cat-heart"),
        ]);
      };
    },
    // ScrollSmoother refreshes plain objects while route changes detach refs.
    // Scope DOM lookups to the mounted element above, leaving its context unscoped.
    { dependencies: [] },
  );
  function tell(text) {
    const el = message.current;
    gsap.killTweensOf(el);
    gsap
      .timeline()
      .set(el, { opacity: 1, y: 0 })
      .to(el, {
        scrambleText: { text, chars: "0123456789#*" },
        duration: reduced.current ? 0 : 0.32,
      })
      .to(el, {
        opacity: 0,
        y: -9,
        duration: reduced.current ? 0 : 0.38,
        delay: 1.65,
      });
  }
  function reset() {
    inspect("");
    busy(false);
    setPanel("");
    pause.current?.(false);
    controller.current?.focus(null);
  }
  function choose(id) {
    if (loading) return;
    setPanel("");
    const o = objects.find((t) => t.id === id);
    controller.current?.act(id);
    if (!o?.view) {
      if (o?.inspect && inspection !== id) {
        inspect(id);
        controller.current?.focus(o.inspect);
      }
      if (id in toggles) {
        change({ ...toggles, [id]: !toggles[id] });
        tell(messages[id][Number(!toggles[id])]);
      }
      if (id === "chair") tell("Taking a spin");
      if (id === "clock")
        tell(
          new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Jakarta",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          }).format(new Date()) + " WIB",
        );
      if (id === "cup") tell("Coffee break");
      if (id === "sofa") tell("Freshly fluffed");
      if (id === "plant" || id === "palm") tell("A little breeze");
      pause.current?.(false);
      if (id === "lamp") {
        setLamp(!lamp);
        tell(lamp ? "Desk lamp off" : "Desk lamp on");
      }
      if (id === "rain") {
        setRain(!rain);
        tell(rain ? "Clear skies" : "Rain on the window");
      }
      if (id === "cat") {
        if (audible && sound.current) {
          const clip = sound.current;
          clip.currentTime = 0;
          clip.play().catch(() => tell("Meow"));
        }
        const tip =
          pins.current.children[
            objects.findIndex((t) => t.id === "cat")
          ].getBoundingClientRect();
        const x = tip.width ? tip.left + tip.width / 2 : innerWidth * 0.5;
        const y = tip.width ? tip.top : innerHeight * 0.5;
        pets.current++;
        tell("Meow × " + pets.current);
        if (!reduced.current)
          root.current.querySelectorAll(".cat-heart").forEach((node, i) => {
            const d = (i % 2 ? 1 : -1) * (20 + i * 10);
            gsap.killTweensOf(node);
            gsap.fromTo(
              node,
              { x, y, scale: 0.52, opacity: 1 },
              {
                motionPath: {
                  path: [
                    { x, y },
                    { x: x + d, y: y - 52 },
                    { x: x - d * 0.19, y: y - 112 },
                  ],
                },
                opacity: 0,
                scale: 1.3,
                delay: i * 0.08,
                duration: 1.42,
                ease: "sine.out",
              },
            );
          });
      }
      return;
    }
    if (id !== "reel") void import("./Computer");
    busy(true);
    pause.current?.(true);
    const reveal = () => {
      setPanel(id);
      busy(false);
    };
    if (controller.current)
      controller.current.focus(id === "computer" ? "inside" : o.view, reveal);
    else reveal();
  }
  useEffect(() => {
    open.current = choose;
  });
  useEffect(() => {
    function cancel(e) {
      if (e.key === "Escape" && (loading || (inspection && !panel))) reset();
    }
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [loading, inspection, panel]);
  function toggleMarkers() {
    show(!markers);
    focus.current?.kill();
    focus.current = gsap.to(indicator.current, {
      morphSVG: markers ? hidden : orbit,
      duration: reduced.current ? 0 : 0.34,
      ease: "power2.out",
    });
  }
  return (
    <main
      className="room"
      ref={root}
      data-open={!!panel || loading}
      data-lamp={lamp}
      data-reading={toggles.light}
      data-loading={loading}
      data-inspect={inspection}
      data-rain={rain}
    >
      <div className="room-scroll" aria-hidden="true">
        <div className="room-film" />
      </div>
      <audio ref={sound} preload="auto" src="/studio/meow.mp3" />
      <Stage onController={onController} pins={pins} open={open} />
      <div className="room-pins" data-show={markers} ref={pins}>
        {objects.map((o, i) => (
          <button
            key={o.id}
            data-id={o.id}
            aria-label={o.label}
            aria-pressed={
              o.id === "lamp" ? lamp : o.id === "rain" ? rain : toggles[o.id]
            }
            hidden
            onClick={() => choose(o.id)}
          >
            <i style={{ animationDelay: -i * 0.37 + "s" }} />
            <span>{o.label}</span>
          </button>
        ))}
      </div>
      {Array.from({ length: 5 }, (_, i) => (
        <Heart key={i} className="cat-heart" size={21} fill="currentColor" />
      ))}
      <div className="mobile-room-title" aria-hidden="true">
        Berke’s studio<span>.</span>
      </div>
      <div className="room-head">
        <div className="room-intro">
          <Brand />
          <strong>Berke’s studio</strong>
        </div>
        <div className="room-tools">
          <button
            className="tool"
            title="Sound"
            onClick={() => {
              if (audible) sound.current?.pause();
              setAudible(!audible);
            }}
            aria-label={audible ? "Mute room" : "Enable sound"}
            aria-pressed={audible}
          >
            {audible ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button
            className="tool"
            aria-pressed={markers}
            aria-label={markers ? "Hide hotspots" : "Show hotspots"}
            title="Hotspots"
            onClick={toggleMarkers}
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <path ref={indicator} d={orbit} />
              {markers && <circle cx="12" cy="12" r="3" />}
            </svg>
          </button>
          <button
            className="tool"
            aria-label="Reset view"
            title="Reset view"
            onClick={() => nav.current?.(0)}
          >
            <RotateCcw size={18} />
          </button>
          <Link href="/" className="tool" prefetch={false}>
            <ArrowLeft size={18} />
            Story
          </Link>
        </div>
      </div>
      <div className="room-dock">
        <div className="room-tip">
          <MoveHorizontal size={18} /> Drag to look <span />
          <Mouse size={16} /> Scroll to tour
        </div>
        <div className="desk-shortcuts">
          <button onClick={() => choose("computer")}>
            <Monitor />
            Open computer
          </button>
          <button onClick={() => choose("game")}>
            <Gamepad2 />
            Play Bits
          </button>
          <button
            onClick={() => {
              pause.current?.(true);
              setPanel("index");
            }}
          >
            <List />
            Objects
          </button>
        </div>
        <div className="view-steps">
          <button aria-label="Previous view" onClick={() => nav.current?.(-1)}>
            <ChevronLeft />
          </button>
          {inspection ? (
            <button
              className="exit-detail"
              aria-label="Leave close-up"
              onClick={() => {
                inspect("");
                controller.current?.focus(null);
              }}
            >
              Back
            </button>
          ) : (
            <span>{names[stop]}</span>
          )}
          <button aria-label="Next view" onClick={() => nav.current?.(1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="room-line" aria-hidden="true" />
      <div role="status" className="room-feedback" ref={message} />
      {panel === "index" ? (
        <Index close={reset} choose={choose} />
      ) : panel === "reel" ? (
        <Reel onClose={reset} />
      ) : panel ? (
        <Computer initial={panel} onExit={reset} />
      ) : null}
    </main>
  );
}
