"use client";
import { useRef, useState, useEffect } from "react";
import {
  BookOpen,
  ChevronRight,
  Award,
  Folder,
  Mail,
  Gamepad2,
  UserRound,
  TerminalSquare,
  Minus,
  Power,
  X,
  Maximize2,
  LayoutGrid,
  HardDrive,
} from "lucide-react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import gsap from "gsap";
import { animate, stagger } from "animejs";
import { About, Projects, Journey, Awards, Contact, Skills } from "./Pages";

const Arcade = dynamic(() => import("./Arcade"), {
  ssr: false,
  loading: () => <p>Loading arcade…</p>,
});
/** @type {Array<[string,string,import("lucide-react").LucideIcon,React.ComponentType]>} */
const apps = [
  ["profile", "About me", UserRound, About],
  ["projects", "Projects", Folder, Projects],
  ["skills", "Skills", TerminalSquare, Skills],
  ["journey", "Experience", BookOpen, Journey],
  ["awards", "Awards", Award, Awards],
  ["mail", "Contact", Mail, Contact],
  ["game", "Arcade", Gamepad2, Arcade],
];
const avatars = ["aki", "mio", "ren"];
function Clock() {
  const [time, set] = useState("");
  useEffect(() => {
    const date = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
    function update() {
      set(date.format(new Date()));
    }
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);
  return <time>{time} WIB</time>;
}
function FileWindow({ id, close, minimize, hidden, inactive }) {
  const root = useRef(null),
    [expanded, set] = useState(false);
  const entry = apps.find((a) => a[0] === id);
  const Content = entry[3];
  const Icon = entry[2];
  useGSAP(
    () => {
      gsap.registerPlugin(Draggable, InertiaPlugin);
      const box = root.current;
      if (hidden) return;
      const motion = !matchMedia("(prefers-reduced-motion:reduce)").matches;
      const handle = box.querySelector(".file-title");
      gsap.set(box, { x: 0, y: 0 });
      if (motion)
        gsap.from(box, {
          scale: 0.91,
          opacity: 0.3,
          duration: 0.32,
          ease: "power3.out",
        });
      if (expanded || box.parentElement.clientWidth < 660) return;
      const drag = Draggable.create(box, {
        trigger: handle,
        bounds: box.parentElement,
        inertia: motion,
        edgeResistance: 1,
        maximumDuration: 0.31,
        dragClickables: false,
      })[0];
      const resize = new ResizeObserver(() =>
        drag.applyBounds(box.parentElement),
      );
      resize.observe(box.parentElement);
      return () => {
        resize.disconnect();
        drag.kill();
      };
    },
    { scope: root, dependencies: [expanded, hidden], revertOnUpdate: true },
  );
  return (
    <section
      ref={root}
      hidden={hidden}
      inert={inactive}
      tabIndex={-1}
      className={
        "os-file" +
        (expanded ? " expanded" : "") +
        (id === "game" ? " arcade" : "")
      }
      aria-label={entry[1]}
    >
      <div className="file-title">
        <Icon size={17} />
        <strong>{entry[1]}</strong>
        <button aria-label="Minimize window" onClick={minimize}>
          <Minus size={16} />
        </button>
        <button
          className="os-expand"
          aria-label={expanded ? "Restore window" : "Maximize window"}
          onClick={() => set((v) => !v)}
        >
          <Maximize2 size={14} />
        </button>
        <button aria-label="Close window" onClick={close}>
          <X size={17} />
        </button>
      </div>
      <div className="file-content" data-lenis-prevent>
        {id === "game" ? (
          <Arcade suspended={hidden || inactive} />
        ) : (
          <Content />
        )}
      </div>
    </section>
  );
}
import { stories } from "../../data/objectStories.mjs";
export default function Computer({ initial, onExit, onHistory }) {
  const panel = useRef(null);
  const [id, launch] = useState(initial === "computer" ? null : initial);
  const [mini, setMini] = useState(false),
    [avatar, switchAvatar] = useState(0);
  const [menu, showMenu] = useState(false);
  useEffect(() => {
    const dialog = panel.current;
    dialog.showModal();
    if (matchMedia("(prefers-reduced-motion:reduce)").matches)
      return () => dialog.close();
    const animation = animate(
      dialog.querySelectorAll(".desktop-icons button"),
      {
        opacity: [0, 1],
        translateY: [15, 0],
        duration: 480,
        delay: stagger(52),
        ease: "outExpo",
      },
    );
    return () => {
      animation.cancel();
      dialog.close();
    };
  }, []);
  const lastApp = useRef(null);
  useEffect(() => {
    const target = menu
      ? ".os-menu button"
      : id
        ? mini
          ? ".os-taskbar [data-active]"
          : ".os-file"
        : lastApp.current
          ? '[data-app="' + lastApp.current + '"]'
          : ".desktop-icons button";
    panel.current.querySelector(target)?.focus({ preventScroll: true });
    if (id) lastApp.current = id;
  }, [menu, id, mini]);
  function open(app) {
    launch(app);
    setMini(false);
    showMenu(false);
  }
  function back() {
    if (menu) showMenu(false);
    else if (id) open(null);
    else onExit();
  }
  return (
    <dialog
      className="computer"
      data-inside={initial === "computer"}
      ref={panel}
      aria-label="Berke OS"
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onExit();
      }}
    >
      <div className="os-case">
        <div className="os-screen">
          <div className="os-top">
            <button
              onClick={() => showMenu(!menu)}
              aria-expanded={menu}
              aria-label="Applications"
            >
              <LayoutGrid size={16} />
              Berke OS
            </button>
            <button onClick={onHistory} aria-label="Computer history">
              History
            </button>
            <Clock />
            <button onClick={onExit} aria-label="Power off and return to room">
              <Power size={16} />
              <span>Exit</span>
            </button>
          </div>
          <div className="desktop">
            <div className="desktop-icons" inert={menu}>
              {apps.map(([app, label, Icon]) => (
                <button
                  key={app}
                  data-app={app}
                  tabIndex={id && !mini ? -1 : 0}
                  onClick={() => open(app)}
                >
                  <Icon size={32} />
                  {label}
                </button>
              ))}
            </div>
            {!id && !menu && (
              <button className="os-note" onClick={onHistory}>
                <strong>Fun fact</strong>
                {stories.computer.fact}
              </button>
            )}
            <div className="desktop-type" aria-hidden="true">
              <small>STUDIO EDITION</small>
              <b>
                BERKE<span>.</span>
              </b>
            </div>
            {id && (
              <FileWindow
                key={id}
                id={id}
                close={() => open(null)}
                hidden={mini}
                inactive={menu}
                minimize={() => {
                  setMini(true);
                }}
              />
            )}
            {menu && (
              <div className="os-menu">
                {apps.map(([app, label, Icon]) => (
                  <button key={app} onClick={() => open(app)}>
                    <Icon size={16} />
                    {label}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="os-taskbar">
            <button
              onClick={() => switchAvatar((avatar + 1) % 3)}
              title="Change avatar"
              aria-label="Change avatar"
            >
              <Image
                width={33}
                height={33}
                unoptimized
                src={"/media/" + avatars[avatar] + ".webp"}
                alt=""
              />{" "}
              {avatars[avatar]}
            </button>
            {id && (
              <button
                data-active={!mini}
                onClick={() => {
                  setMini(!mini);
                }}
              >
                <HardDrive size={15} />
                {apps.find((a) => a[0] === id)[1]}
              </button>
            )}
            <button onClick={onExit}>Back to room</button>
          </div>
        </div>
        <div className="os-brand">
          <i />
          BERKE <span>STUDIO COMPUTER</span>
          <i />
        </div>
      </div>
    </dialog>
  );
}
