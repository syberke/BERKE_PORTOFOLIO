"use client";
import useReducedMotion from "../motion/useReducedMotion";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Globe2,
  Gamepad2,
  LayoutGrid,
  Play,
  ArrowDownRight,
  Pause,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

import { Wordmark, Star, Brand } from "./Identity";
import Magnet from "../motion/Magnet";
import { moveTo } from "../motion/Director";
import Dialog from "../motion/Dialog";
import { Frame } from "./Media";
import { profile } from "../../data/portfolio";
import { hero } from "../../data/media";

const Reel = dynamic(() => import("./Reel"), { ssr: false });
const links = [
  ["work", "Work"],
  ["skills", "Skills"],
  ["about", "About"],
  ["lab", "Playground"],
  ["documentation", "Gallery"],
  ["journey", "Experience"],
  ["contact", "Contact"],
];

function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const tick = () => setTime(formatter.format(Date.now()));
    tick();
    const clock = setInterval(tick, 10000);
    return () => clearInterval(clock);
  }, []);
  return (
    <span className="location">
      <Globe2 size={16} /> Bekasi, ID <span className="clock">{time} WIB</span>
    </span>
  );
}

function Header({ menu, setMenu }) {
  const items = links.map(([id, name]) => (
    <a
      key={id}
      href={"#" + id}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        setMenu(false);
        requestAnimationFrame(() => {
          const dest = document.getElementById(id);
          if (!dest) return;
          history.pushState(null, "", "#" + id);
          dest.tabIndex = -1;
          dest.focus({ preventScroll: true });
          moveTo(dest.getBoundingClientRect().top + scrollY, true);
        });
      }}
    >
      {name}
      <ArrowUpRight />
    </a>
  ));
  return (
    <header className="inset">
      <div className="brand-tools">
        <a href="#home" className="logo" aria-label="Berke home">
          <Brand />
        </a>
        <div className="mode-pick" role="group" aria-label="Portfolio mode">
          <span aria-current="page">Story</span>
          <Link href="/world" prefetch={false}>
            <Gamepad2 size={18} />
            3D Room
          </Link>
        </div>
      </div>
      <button
        className="directory-toggle"
        onClick={() => setMenu(true)}
        aria-label="Open menu"
        aria-expanded={menu}
      >
        <LayoutGrid size={18} /> Menu
      </button>
      {menu && (
        <Dialog
          title="Navigation"
          onClose={() => setMenu(false)}
          variant="menu"
        >
          <nav aria-label="Primary">
            {items}
            <Link href="/world" prefetch={false}>
              3D Room <ArrowUpRight />
            </Link>
          </nav>
        </Dialog>
      )}
    </header>
  );
}

export default function Hero() {
  const [menu, setMenu] = useState(false);
  const [reel, setReel] = useState(false);
  const [pause, setPause] = useState(false);
  const reduce = useReducedMotion();
  return (
    <section
      className="hero"
      id="home"
      aria-label="Introduction"
      data-paused={pause || menu || reel}
    >
      <Header menu={menu} setMenu={setMenu} />
      <h1 className="masthead inset">
        <span className="sr">{profile.name}</span>
        <Wordmark />
      </h1>
      <div className="hero-art hero-origin" aria-hidden="true" />
      <div className="hero-art traveler">
        <div className="sculpture-stage">
          <Frame hero media={hero} paused={pause || menu || reel}>
            <ViewerFallback />
          </Frame>
        </div>
      </div>
      <div className="occupation">
        <Star />
        <p>
          <span>Full-stack Developer</span>
          <small>Laravel APIs & React interfaces</small>
        </p>
      </div>
      <div className="hero-actions">
        <Link className="enter-studio" href="/world" prefetch={false}>
          <Gamepad2 size={21} />
          Explore my room <ArrowUpRight size={18} />
        </Link>
        <a href="#work" className="work-link">
          Selected work <ArrowDownRight size={18} />
        </a>
      </div>
      <Magnet
        className="reel-trigger"
        onClick={() => setReel(true)}
        aria-label="Play showreel"
      >
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <path
              id="loop"
              d="M60,60m-46,0a46,46 0 1,1 92,0a46,46 0 1,1 -92,0"
            />
          </defs>
          <text>
            <textPath href="#loop" textLength="288">
              PLAY SHOWREEL ✱ PLAY SHOWREEL ✱{" "}
            </textPath>
          </text>
        </svg>
        <span>
          <Play fill="currentColor" strokeWidth={1} />
        </span>
      </Magnet>
      <div className="hero-info inset mono">
        <div className="hero-extras">
          <a href={profile.cv} target="_blank" rel="noreferrer">
            View CV <ArrowUpRight size={15} />
          </a>
          {!reduce && (
            <button
              className="rotate"
              onClick={() => setPause((p) => !p)}
              aria-label={pause ? "Resume motion" : "Pause motion"}
              title={pause ? "Resume motion" : "Pause motion"}
            >
              {pause ? <Play size={16} /> : <Pause size={16} />}
              <span>{pause ? "Resume motion" : "Pause motion"}</span>
            </button>
          )}
        </div>
        <Clock />
      </div>
      {reel && <Reel onClose={() => setReel(false)} />}
    </section>
  );
}

function ViewerFallback() {
  return (
    <div className="missing-art">
      <Star />
    </div>
  );
}
