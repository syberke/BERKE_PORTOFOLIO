"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gamepad2,
  Map,
  MapPin,
  RotateCcw,
  Ticket,
  TrainFront,
  UsersRound,
} from "lucide-react";
import { Brand } from "../sections/Identity";
import Guide from "./Pages";
import { cast, stops } from "./walk.mjs";

function Stick({ steer }) {
  const handle = useRef(null);
  function update(e) {
    const el = e.currentTarget;
    if (!el.hasPointerCapture(e.pointerId)) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.x - r.width / 2,
      z = e.clientY - r.y - r.height / 2;
    const dist = Math.max(Math.hypot(x, z), r.width * 0.32);
    handle.current.style.transform =
      "translate(" +
      (x / dist) * r.width * 0.3 +
      "px," +
      (z / dist) * r.height * 0.3 +
      "px)";
    steer(x / dist, z / dist);
  }
  function end() {
    handle.current.style.transform = "";
    steer(0, 0);
  }
  return (
    <div
      className="world-stick"
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={update}
      onLostPointerCapture={end}
      onPointerCancel={end}
    >
      <div ref={handle} />
    </div>
  );
}
function Avatar({ n }) {
  const name = cast[n].name.toLowerCase();
  return (
    <Image
      src={"/media/" + name + ".webp"}
      unoptimized
      alt=""
      width={80}
      height={80}
      draggable={false}
    />
  );
}
export default function World() {
  const host = useRef(null),
    sky = useRef(null),
    markers = useRef(null),
    runtime = useRef(null);
  const [n, setN] = useState(0),
    [ready, setReady] = useState("loading"),
    [play, setPlay] = useState(false);
  const [near, setNear] = useState(-1),
    [page, setPage] = useState(-1);
  const [stamps, setStamps] = useState([]);
  const [hint, setHint] = useState(true);
  useEffect(() => {
    let disposed = false;
    function read(index) {
      setStamps((prev) => (prev.includes(index) ? prev : [...prev, index]));
      setPage(index);
      setHint(false);
    }
    import("./runtime")
      .then(({ runWorld }) => {
        if (disposed) return;
        runtime.current = runWorld(
          host.current,
          sky.current,
          markers.current,
          setNear,
          read,
        );
        setReady("ready");
      })
      .catch(() => {
        if (!disposed) setReady("failed");
      });
    return () => {
      disposed = true;
      runtime.current?.dispose();
      runtime.current = null;
    };
  }, []);
  useEffect(() => {
    if (!play) return;
    const timer = setTimeout(() => setHint(false), 8200);
    return () => clearTimeout(timer);
  }, [play]);
  function pick(index) {
    runtime.current?.pick(index);
    setN(index);
  }
  function toggle(value) {
    runtime.current?.play(value);
    setPlay(value);
    setPage(-1);
    setHint(true);
  }
  function map() {
    runtime.current?.pause(true);
    setPage(4);
  }
  function close() {
    runtime.current?.pause(false);
    setPage(-1);
  }
  function visit(index) {
    setPage(-1);
    setHint(false);
    runtime.current?.visit(index);
  }
  return (
    <main className="world" data-play={play}>
      <div className="world-sky" ref={sky} aria-hidden="true" />
      <div ref={host} className="world-viewport" aria-hidden="true" />
      <div className="world-light" />
      <div className="world-shade" />
      <div className="world-bar">
        <div className="world-logo">
          <Brand />
          <span />
          <Gamepad2 size={20} />
          3D World
        </div>
        <div className="world-nav">
          {play && (
            <>
              <button
                onClick={() => toggle(false)}
                aria-label="Choose character"
                title="Choose character"
              >
                <UsersRound size={20} />
              </button>
              <button
                onClick={() => runtime.current?.reset()}
                aria-label="Reset position"
                title="Reset position"
              >
                <RotateCcw size={18} />
              </button>
            </>
          )}
          <Link href="/" prefetch={false}>
            <ArrowLeft size={17} />
            Story
          </Link>
        </div>
      </div>
      <div
        ref={markers}
        className="world-markers"
        role="group"
        aria-label="Travel to a stop"
      >
        {stops.map((stop, index) => (
          <button
            key={stop.name}
            hidden
            onClick={() => visit(index)}
            data-near={near === index}
            aria-label={"Visit " + stop.name}
          >
            <span>
              {stamps.includes(index) ? (
                <Check size={16} />
              ) : (
                <MapPin size={16} />
              )}
              {stop.name}
            </span>
          </button>
        ))}
      </div>
      {!play ? (
        <div className="world-picker">
          <div className="world-location mono">
            <TrainFront size={17} /> Berke’s portfolio
          </div>
          <h1>
            Seaside <em>Line</em>
          </h1>
          <p>Choose your traveler</p>
          <div className="cast" role="group" aria-label="Choose your traveler">
            {cast.map((character, index) => (
              <button
                key={character.name}
                disabled={ready !== "ready"}
                aria-pressed={index === n}
                onClick={() => pick(index)}
              >
                <span>
                  <Avatar n={index} />
                </span>
                {character.name}
              </button>
            ))}
          </div>
          {ready === "failed" ? (
            <div className="world-retry" role="alert">
              The world couldn’t load.{" "}
              <button onClick={() => location.reload()}>Retry</button> or{" "}
              <Link href="/">open Story</Link>.
            </div>
          ) : (
            <button
              className="world-play"
              disabled={ready !== "ready"}
              onClick={() => toggle(true)}
            >
              {ready === "ready" ? "Enter world" : "Loading world"}{" "}
              <ArrowRight size={22} />
            </button>
          )}
        </div>
      ) : (
        <>
          <h1 className="sr">Seaside Line</h1>
          <div className="stamp-ticket" role="status">
            <Ticket size={22} />{" "}
            <span className="visit-label">
              {stamps.length === 4 ? "All stops visited" : "Stops visited"}
            </span>{" "}
            {stamps.length} / 4
          </div>
          <Stick steer={(x, z) => runtime.current?.steer(x, z)} />
          {near !== -1 ? (
            <button className="near-stop" onClick={() => visit(near)}>
              <kbd>E</kbd> Open {stops[near].name}
            </button>
          ) : (
            hint && (
              <div className="world-hint">
                <span>WASD or arrows to walk · Drag to look around</span>
                <span>Use the joystick or choose a stop on the map</span>
              </div>
            )
          )}
          <button className="open-map" onClick={map}>
            <Map size={21} />
            Map
          </button>
        </>
      )}
      {page !== -1 && (
        <Guide
          key={page}
          page={page}
          stamps={stamps}
          close={close}
          visit={visit}
          onMap={map}
        />
      )}
    </main>
  );
}
