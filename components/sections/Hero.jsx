"use client";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Globe2,
  Gamepad2,
  LayoutGrid,
  Play,
  Rotate3D,
  Pause,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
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
  ["index", "Project index"],
  ["about", "About"],
  ["lab", "Playground"],
  ["documentation", "Gallery"],
  ["journey", "Journey"],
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

function Header() {
  const [menu, setMenu] = useState(false);
  const items = links.map(([id, name], i) => (
    <a
      key={id}
      href={"#" + id}
      onClick={(e) => {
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
      <small className="mono">0{i + 1}</small>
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
              <small className="mono">08</small>3D Room <ArrowUpRight />
            </Link>
          </nav>
        </Dialog>
      )}
    </header>
  );
}

export default function Hero() {
  const [reel, setReel] = useState(false);
  const [status, setStatus] = useState("poster");
  const [pause, setPause] = useState(false);
  const reduce = useReducedMotion();
  return (
    <section
      className="hero"
      id="home"
      aria-label="Introduction"
      data-paused={pause}
    >
      <Header />
      <h1 className="masthead inset">
        <span className="sr">{profile.name}</span>
        <Wordmark />
      </h1>
      <div className="hero-art hero-origin" aria-hidden="true" />
      <div className="hero-art traveler">
        <div className="sculpture-stage">
          <Frame hero media={hero} paused={pause || reel} onStatus={setStatus}>
            <ViewerFallback />
          </Frame>
        </div>
      </div>
      <div className="occupation">
        <Star />
        <p>
          <span>Full-stack</span>
          <span>Developer</span>
        </p>
      </div>
      <Link className="enter-studio" href="/world" prefetch={false}>
        <Gamepad2 size={21} />
        Explore my room <ArrowUpRight size={18} />
      </Link>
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
        <a href="#atlas" className="explore">
          <ArrowDown /> <span>Scroll to explore</span>
        </a>
        {(status === "turntable" || status === "ready" || hero.video) &&
        !reduce ? (
          <button
            className="rotate"
            onClick={() => setPause((p) => !p)}
            title={pause ? "Resume motion" : "Pause motion"}
            aria-label={pause ? "Resume motion" : "Pause motion"}
          >
            {pause ? <Play size={15} /> : <Pause size={15} />}{" "}
            {pause
              ? "Resume motion"
              : hero.video
                ? "Pause video"
                : "Drag to rotate"}
            {!hero.video && !pause && <Rotate3D size={17} />}
          </button>
        ) : (
          <a
            className="rotate"
            href={profile.cv}
            target="_blank"
            rel="noreferrer"
          >
            View CV <ArrowUpRight size={15} />
          </a>
        )}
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
