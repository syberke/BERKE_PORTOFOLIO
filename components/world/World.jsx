"use client";
import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowUpRight,
  RotateCcw,
  List,
  Box,
  X,
  Monitor,
  Gamepad2,
  Heart,
  Volume2,
  VolumeX,
  MoveHorizontal,
  Sun,
  Moon,
  Sofa,
  Telescope,
  Cat,
  Disc3,
  LampDesk,
  Compass,
  Sparkles,
  Images,
  BookOpen,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomEase } from "gsap/CustomEase";
import { animate, stagger } from "animejs";
import Stage from "./Stage";
import { items, stations } from "./look.mjs";
import { About, Skills, Projects, Journey, Awards, Contact } from "./Pages";
import { Brand } from "../sections/Identity";

import { stories } from "../../data/objectStories.mjs";
const Notebook = dynamic(() => import("./Notebook"), { ssr: false });
const History = dynamic(() => import("./History"), { ssr: false });
const SolarSystem = dynamic(() => import("./SolarSystem"), { ssr: false });
const Computer = dynamic(() => import("./Computer"), { ssr: false });
const Reel = dynamic(() => import("../sections/Reel"), { ssr: false });
const Arcade = dynamic(() => import("./Arcade"), { ssr: false });
const icons = [LampDesk, Sofa, Telescope, Cat, Disc3];
const files = {
  profile: About,
  skills: Skills,
  projects: Projects,
  journey: Journey,
  awards: Awards,
  mail: Contact,
};
const actions = {
  game: "Play games",
  reel: "Watch reel",
  profile: "Read profile",
  skills: "View skills",
  awards: "View awards",
  journey: "Open book",
  projects: "View projects",
  mail: "Contact me",
};
const effects = {
  lamp: ["Turn on", "Turn off"],
  light: ["Turn on", "Turn off"],
  fan: ["Start", "Stop"],
  deck: ["Spin", "Stop"],
  rain: ["Make it rain", "Clear sky"],
  drapes: ["Draw", "Open"],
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
          {items.map((obj) => (
            <button key={obj.id} onClick={() => choose(obj.id)}>
              {stories[obj.id].title}
              {stories[obj.id].title !== obj.label &&
              [
                "profile",
                "projects",
                "journey",
                "awards",
                "mail",
                "reel",
                "skills",
              ].includes(obj.id)
                ? " · " + obj.label
                : ""}
              <ArrowUpRight size={17} />
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}

function ObjectSheet({ id, close }) {
  const dialog = useRef(null);
  const File = files[id];
  const game = id === "game";
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={
        "object-sheet" +
        (game ? " arcade" : id === "journey" ? " timeline-book" : "")
      }
      ref={dialog}
      aria-labelledby="sheet-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <article>
        <div className="sheet-heading">
          <h2 id="sheet-title">
            {game
              ? "Berke Arcade"
              : items.find((item) => item.id === id)?.label}
          </h2>
          <button onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="file-content" data-lenis-prevent>
          {game ? <Arcade /> : <File />}
        </div>
      </article>
    </dialog>
  );
}
function Note({ id, read }) {
  const { title, description, fact } = stories[id];
  return (
    <aside
      className="artifact-note"
      tabIndex={0}
      data-lenis-prevent
      aria-label="Object information"
      aria-live="polite"
    >
      <h2>{title}</h2>
      <p>{description}</p>
      <p>
        <strong>Fun fact</strong> {fact}
      </p>
      <button onClick={() => read(id)}>
        <BookOpen size={16} /> Illustrated history
      </button>
    </aside>
  );
}
export default function World() {
  const root = useRef(null),
    controller = useRef(null),
    pins = useRef(null),
    open = useRef(null),
    sound = useRef(null),
    indicator = useRef(null),
    message = useRef(null),
    muted = useRef(true),
    loading = useRef(false);
  const [markers, show] = useState(true),
    [audible, setAudible] = useState(false),
    [reading, read] = useState(""),
    [panel, setPanel] = useState(""),
    [station, locate] = useState("desk"),
    [inspection, inspect] = useState(""),
    [day, setDay] = useState(false),
    [switching, wait] = useState(false),
    [zoom, busy] = useState(false),
    [arrived, setArrived] = useState(false),
    [toggles, change] = useState({
      fan: true,
      deck: false,
      light: true,
      lamp: true,
      rain: false,
      drapes: false,
    });
  const backButton = useRef(null);
  const objectsButton = useRef(null);
  const inspecting = useRef(false);
  useEffect(() => {
    if (!inspection && !inspecting.current) return;
    inspecting.current = !!inspection;
    // The initiating hotspot or dialog disappears during an inspection.
    const frame = requestAnimationFrame(() => {
      if (document.querySelector("dialog[open]")) return;
      if (inspection) backButton.current?.focus({ preventScroll: true });
      else if (
        !document.activeElement?.getClientRects().length ||
        document.activeElement === document.body
      )
        objectsButton.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [inspection]);
  const onController = useCallback((api) => {
    controller.current = api;
  }, []);
  const { contextSafe } = useGSAP(
    () => {
      gsap.registerPlugin(
        useGSAP,
        MorphSVGPlugin,
        MotionPathPlugin,
        CustomEase,
      );
      if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
        gsap.from(".room-head, .roam-bar", {
          opacity: 0,
          y: 12,
          stagger: 0.11,
          duration: 0.75,
          ease: CustomEase.create("roomEase", "0.16,1,0.3,1"),
          clearProps: "all",
        });
      if (location.hash === "#sky") {
        controller.current?.focus("sky");
        locate("sky");
      }
    },
    { scope: root },
  );
  const tell = (text) =>
    message.current &&
    contextSafe((text) => {
      message.current.textContent = text;
      gsap.fromTo(
        message.current,
        { opacity: 1 },
        { opacity: 0, duration: 0.35, delay: 1.5, overwrite: true },
      );
    })(text);
  const hearts = () =>
    contextSafe(() => {
      if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
      const x = innerWidth * 0.49,
        y = innerHeight * 0.42;
      root.current.querySelectorAll(".cat-heart").forEach((node, i) => {
        const d = (i % 2 ? 1 : -1) * (38 + i * 14);
        gsap.killTweensOf(node);
        gsap.fromTo(
          node,
          { x, y, scale: 0.65, opacity: 1 },
          {
            motionPath: {
              path: [
                { x, y },
                { x: x + d, y: y - 54 },
                { x: x + d * 0.67, y: y - 123 },
              ],
            },
            opacity: 0,
            scale: 1.42,
            delay: i * 0.08,
            duration: 1.5,
            ease: "sine.out",
          },
        );
      });
    })();
  const toggleMarkers = () =>
    contextSafe(() => {
      show(!markers);
      gsap.to(indicator.current, {
        morphSVG: markers ? hidden : orbit,
        duration: matchMedia("(prefers-reduced-motion:reduce)").matches
          ? 0
          : 0.33,
        overwrite: true,
      });
    })();
  async function lighting() {
    if (loading.current) return;
    loading.current = true;
    wait(true);
    try {
      if (await controller.current?.light(!day)) setDay(!day);
      else tell("Daylight unavailable. Try again.");
    } catch {
      tell("Could not load lighting. Try again.");
    } finally {
      loading.current = false;
      wait(false);
    }
  }
  function go(id) {
    locate(id);
    inspect("");
    busy(false);
    setPanel("");
    if (id === "cat") meow();
    controller.current?.focus(
      id,
      false,
      id === "cat" ? () => act("cat") : null,
    );
  }
  const leave = useCallback(() => {
    inspect("");
    busy(false);
    setPanel("");
    controller.current?.focus("back");
  }, [inspect, busy, setPanel]);
  useEffect(() => {
    function cancel(e) {
      if (e.key === "Escape" && !panel && !reading && (inspection || zoom))
        leave();
    }
    window.addEventListener("keydown", cancel);
    return () => window.removeEventListener("keydown", cancel);
  }, [inspection, panel, zoom, leave, reading]);
  function act(id) {
    controller.current?.act(id);
    if (id in effects) change((prev) => ({ ...prev, [id]: !prev[id] }));
    if (id === "cat") hearts();
  }
  function meow() {
    if (!muted.current && sound.current) {
      sound.current.currentTime = 0;
      sound.current.play().catch(() => {});
    }
  }
  function choose(id) {
    if (id === "cat") meow();
    setPanel("");
    if (!id) {
      inspect("");
      locate("");
      busy(false);
      return;
    }
    if (id === "scope") {
      void import("./SolarSystem");
      busy(true);
      inspect("");
      controller.current?.focus("lens", true, () => {
        setPanel("solar");
        busy(false);
      });
      return;
    }
    if (id === "computer") {
      void import("./Computer");
      busy(true);
      inspect("");
      controller.current?.focus("inside", true, () => {
        setPanel("computer");
        busy(false);
      });
      return;
    }
    if (id === inspection && arrived) {
      act(id);
      return;
    }
    inspect(id);
    setArrived(false);
    controller.current?.focus(id, true, () => {
      setArrived(true);
      act(id);
    });
  }
  useEffect(() => {
    open.current = choose;
  });
  const item = items.find((o) => o.id === inspection);
  const replay =
    effects[inspection]?.[Number(toggles[inspection])] ||
    (inspection === "cat" ? "Pet again" : "Replay");
  return (
    <main
      ref={root}
      className="room"
      data-open={!!panel || zoom || !!reading}
      data-day={day}
      data-switching={switching}
      data-lamp={toggles.lamp}
      data-reading={toggles.light}
      data-rain={toggles.rain}
      data-inspect={inspection}
    >
      <audio ref={sound} preload="none" src="/studio/meow.mp3" />
      <Stage onController={onController} pins={pins} open={open} />
      <div className="lens-port" aria-hidden="true" hidden />
      <div className="skyfade" aria-hidden="true" />
      <div
        className="room-pins"
        inert={!markers || !!inspection || !!panel || zoom}
        data-show={markers && !inspection}
        ref={pins}
      >
        {items.map((o, i) => (
          <button
            key={o.id}
            hidden
            data-id={o.id}
            aria-label={o.label}
            aria-pressed={toggles[o.id]}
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
      <div className="room-head" role="group" aria-label="Studio controls">
        <div className="room-intro">
          <Brand />
          <h1 className="sr">Berke’s studio</h1>
          <strong aria-hidden="true">Berke’s studio</strong>
        </div>
        <div className="room-tools">
          <button
            className="tool light-change"
            aria-label={day ? "Switch to night" : "Switch to day"}
            aria-busy={switching}
            disabled={switching}
            onClick={lighting}
          >
            {day ? <Moon size={18} /> : <Sun size={18} />}
            <span>{day ? "Night" : "Day"}</span>
          </button>
          <button
            className="tool"
            aria-label={audible ? "Mute room" : "Enable sound"}
            title="Sound"
            aria-pressed={audible}
            onClick={() => {
              if (audible) sound.current?.pause();
              muted.current = audible;
              setAudible(!audible);
            }}
          >
            {audible ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button
            className="tool"
            aria-pressed={markers}
            title="Hotspots"
            aria-label={markers ? "Hide hotspots" : "Show hotspots"}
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
            title="Room overview"
            aria-label="Room overview"
            aria-pressed={station === "room"}
            onClick={() => go(station === "room" ? "desk" : "room")}
          >
            <Box size={18} />
          </button>
          <Link href="/" className="tool" prefetch={false}>
            <ArrowLeft size={17} />
            Story
          </Link>
        </div>
      </div>
      {item && arrived && <Note id={item.id} key={item.id} read={read} />}
      <div className="roam-bar">
        <div className="look-hint" aria-hidden="true">
          <span>
            <Compass />
            <b className="bearing">000°</b>
          </span>
          <span>
            <MoveHorizontal /> Drag to look around
          </span>
        </div>
        {item ? (
          <div className="inspect-bar">
            <button ref={backButton} onClick={leave} aria-label="Back to room">
              <ArrowLeft />
              Back
            </button>
            <strong>{item.label}</strong>
            <button
              onClick={() => {
                if (inspection === "cat") meow();
                act(inspection);
              }}
              disabled={!arrived}
            >
              {inspection === "cat" ? <Heart /> : <RotateCcw />}
              {replay}
            </button>
            {["radio", "deck"].includes(inspection) && (
              <button
                className="read-note"
                onClick={() => setPanel("notes")}
                disabled={!arrived}
              >
                Request song
              </button>
            )}
            {actions[inspection] && (
              <button
                className="open-item"
                onClick={() => setPanel(inspection)}
                disabled={!arrived}
              >
                {actions[inspection]}
                <ArrowUpRight />
              </button>
            )}
            {inspection === "gallery" && (
              <Link
                className="space-link"
                href="/#documentation"
                prefetch={false}
              >
                <Images />
                Photos
              </Link>
            )}
            {["rocket", "orbits"].includes(inspection) && (
              <button
                className="open-item"
                onClick={() => choose("scope")}
                disabled={!arrived}
              >
                <Telescope />
                Explore
              </button>
            )}
          </div>
        ) : (
          <nav className="landmarks" aria-label="Room views">
            {stations.map(([id, label], i) => {
              const Icon = icons[i];
              return (
                <button
                  key={String(id)}
                  onClick={() => go(id)}
                  aria-current={station === id ? "location" : undefined}
                >
                  <Icon />
                  {label}
                </button>
              );
            })}
          </nav>
        )}
        <div className="quick-actions" role="group" aria-label="Quick actions">
          {station === "sky" && !item ? (
            <button
              className="space-link"
              aria-label="Explore solar system"
              onClick={() => choose("scope")}
            >
              <Telescope />
              Solar system
            </button>
          ) : (
            <button
              title="Computer"
              onClick={() => choose("computer")}
              aria-label="Open computer"
            >
              <Monitor />
              <span>Computer</span>
            </button>
          )}
          <button onClick={() => setPanel("game")}>
            <Gamepad2 />
            Games
          </button>
          <button ref={objectsButton} onClick={() => setPanel("index")}>
            <List />
            Objects
          </button>
        </div>
      </div>
      <div role="status" className="room-feedback" ref={message} />
      {zoom && (
        <button className="cancel-zoom" onClick={leave}>
          <X size={17} />
          Cancel
        </button>
      )}
      {switching && (
        <div className="lighting-status" role="status">
          <Sparkles size={16} />
          Changing light…
        </div>
      )}
      {panel === "notes" ? (
        <Notebook id={inspection} close={() => setPanel("")} />
      ) : panel === "index" ? (
        <Index close={() => setPanel("")} choose={choose} />
      ) : panel === "reel" ? (
        <Reel onClose={() => setPanel("")} />
      ) : panel === "computer" ? (
        <Computer
          initial="computer"
          onExit={leave}
          onHistory={() => read("computer")}
        />
      ) : panel === "solar" ? (
        <SolarSystem
          onExit={leave}
          onHistory={() => read("scope")}
          paused={!!reading}
        />
      ) : panel ? (
        <ObjectSheet id={panel} close={() => setPanel("")} />
      ) : null}
      {reading && <History id={reading} close={() => read("")} />}
    </main>
  );
}
