"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { animate } from "animejs";
import { draw, fresh, advance } from "./bits.mjs";

export default function Bits({ suspended = false }) {
  const canvas = useRef(null),
    machine = useRef(fresh()),
    direction = useRef(0),
    scoreboard = useRef(null);
  const [phase, setPhase] = useState("ready"),
    [score, setScore] = useState(0),
    [seconds, setSeconds] = useState(30),
    [shield, setShield] = useState(3);
  const [best, setBest] = useState(0);
  function start() {
    direction.current = 0;
    if (phase !== "paused") {
      machine.current = fresh();
      setScore(0);
      setShield(3);
      setSeconds(30);
    }
    setPhase("running");
  }
  useEffect(() => {
    const el = canvas.current,
      c = el.getContext("2d");
    const state = machine.current;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    draw(c, state);
    let frame = 0,
      last = performance.now(),
      flash;
    const pressed = new Set();
    function pause() {
      if (phase === "running") setPhase("paused");
      direction.current = 0;
    }
    function key(e) {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      const k = e.key.toLowerCase();
      if (k === "p" && e.type === "keydown" && !e.repeat) {
        if (phase === "paused") setPhase("running");
        else pause();
        return;
      }
      if (
        phase !== "running" ||
        !["a", "d", "arrowleft", "arrowright"].includes(k)
      )
        return;
      e.preventDefault();
      if (e.type === "keyup") pressed.delete(k);
      else pressed.add(k);
      direction.current =
        Number(pressed.has("arrowright") || pressed.has("d")) -
        Number(pressed.has("arrowleft") || pressed.has("a"));
    }
    function loop(now) {
      const dt = (now - last) / 1000;
      last = Math.max(last, now);
      const before = state.score,
        oldLives = state.lives,
        oldSeconds = Math.ceil(state.time);
      const playing = advance(state, dt, direction.current);
      draw(c, state);
      if (before !== state.score && !reduced) {
        flash?.cancel();
        flash = animate(scoreboard.current, {
          scale: [1.26, 1],
          duration: 320,
          ease: "outQuad",
        });
      }
      if (before !== state.score) setScore(state.score);
      if (oldSeconds !== Math.ceil(state.time))
        setSeconds(Math.ceil(state.time));
      if (oldLives !== state.lives) setShield(state.lives);
      if (playing) frame = requestAnimationFrame(loop);
      else {
        let high = state.score;
        try {
          high = Math.max(
            Number(localStorage.getItem("bits-record")) || 0,
            high,
          );
          localStorage.setItem("bits-record", String(high));
        } catch {}
        setBest(high);
        setPhase("over");
      }
    }
    if (suspended) {
      frame = requestAnimationFrame(pause);
      return () => cancelAnimationFrame(frame);
    }
    if (phase === "running") frame = requestAnimationFrame(loop);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      cancelAnimationFrame(frame);
      flash?.cancel();
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [phase, suspended]);
  function steer(e) {
    if (phase !== "running") return;
    const rect = canvas.current.getBoundingClientRect();
    direction.current = 0;
    machine.current.target = ((e.clientX - rect.left) * 640) / rect.width;
  }
  return (
    <div className="bits">
      <div className="bits-hud">
        <span ref={scoreboard}>PTS {String(score).padStart(4, "0")}</span>
        <span>{seconds}s</span>
        <span>HP {shield}/3</span>
        <button
          disabled={phase !== "running"}
          onClick={() => setPhase("paused")}
          aria-label="Pause game"
        >
          <Pause size={16} />
        </button>
      </div>
      <div className="bits-field">
        <canvas
          width={640}
          height={352}
          ref={canvas}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            steer(e);
          }}
          onPointerMove={steer}
          aria-label="Catch turquoise bits in your ship and dodge red bugs."
        />
        {phase !== "running" && (
          <div className="bits-prompt">
            <strong>
              {phase === "ready"
                ? "BITS"
                : phase === "paused"
                  ? "Paused"
                  : shield > 0
                    ? "Time’s up"
                    : "Game over"}
            </strong>
            <p>
              {phase === "over"
                ? "Score " + score + " · Best " + best
                : "Catch blue bits. Dodge red bugs."}
            </p>
            <button onClick={start}>
              {phase === "over" ? <RotateCcw size={16} /> : <Play size={16} />}
              {phase === "ready"
                ? "Start game"
                : phase === "paused"
                  ? "Resume"
                  : "Play again"}
            </button>
          </div>
        )}
      </div>
      <div className="bits-help">
        {[-1, 1].map((d) => (
          <button
            key={d}
            aria-label={d === 1 ? "Move right" : "Move left"}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              direction.current = d;
            }}
            onLostPointerCapture={() => (direction.current = 0)}
            onClick={(e) => {
              if (!e.detail) machine.current.target += 75 * d;
            }}
          >
            {d < 0 ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
          </button>
        ))}
        <span>Drag to move · ← → · P to pause</span>
      </div>
    </div>
  );
}
