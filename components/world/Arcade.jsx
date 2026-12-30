"use client";
import { useState, useEffect } from "react";
import {
  Star,
  Moon,
  Cat,
  Orbit,
  Rocket,
  Sun,
  Sparkles,
  RotateCcw,
  Aperture,
  Zap,
  Layers,
  Gamepad2,
} from "lucide-react";
import Bits from "./Bits";
import { flip, puzzle, shuffle, solved } from "./games.mjs";

const symbols = [Star, Moon, Cat, Orbit, Rocket, Sun];
const names = ["Star", "Moon", "Cat", "Orbit", "Rocket", "Sun"];
function Score({ title, moves, restart }) {
  return (
    <div className="arc-score">
      <strong aria-live="polite">{title}</strong>
      <span>{moves} moves</span>
      <button onClick={restart} aria-label="Restart puzzle" title="Restart">
        <RotateCcw size={16} />
      </button>
    </div>
  );
}
function Pairs({ suspended }) {
  const [deck, setDeck] = useState(shuffle),
    [open, show] = useState([]),
    [matched, keep] = useState([]),
    [moves, step] = useState(0);
  const done = matched.length === deck.length;
  function reset() {
    setDeck(shuffle());
    keep([]);
    show([]);
    step(0);
  }
  useEffect(() => {
    if (open.length !== 2 || suspended) return;
    const timeout = setTimeout(() => show([]), 820);
    return () => clearTimeout(timeout);
  }, [open, suspended]);
  function pick(i) {
    if (
      open.length === 2 ||
      open.includes(i) ||
      matched.includes(i) ||
      suspended
    )
      return;
    if (open.length === 0) {
      show([i]);
      return;
    }
    step(moves + 1);
    if (deck[open[0]] === deck[i]) {
      keep([...matched, open[0], i]);
      show([]);
    } else show([open[0], i]);
  }
  return (
    <div className="arc-puzzle">
      <Score
        restart={reset}
        title={done ? "All six pairs found!" : "Match six pairs"}
        moves={moves}
      />
      <div className="arc-grid pairs">
        {deck.map((n, i) => {
          const kept = matched.includes(i),
            visible = kept || open.includes(i),
            Icon = visible ? symbols[n] : Aperture;
          return (
            <button
              key={i}
              data-match={kept}
              aria-pressed={visible}
              aria-label={"Card " + (i + 1) + (visible ? " " + names[n] : "")}
              onClick={() => pick(i)}
            >
              <Icon />
            </button>
          );
        })}
      </div>
      <div className="arc-next">
        {done ? (
          <button onClick={reset}>Play again</button>
        ) : (
          <span>{matched.length / 2} of 6 pairs</span>
        )}
      </div>
    </div>
  );
}
function Lights({ suspended }) {
  const [round, level] = useState(0),
    [board, set] = useState(() => puzzle(0)),
    [moves, step] = useState(0);
  const done = board === solved;
  function start(r) {
    level(r);
    step(0);
    set(puzzle(r));
  }
  return (
    <div className="arc-puzzle">
      <Score
        restart={() => start(round)}
        title={done ? "Sky lit up!" : "Light all nine stars"}
        moves={moves}
      />
      <div className="arc-grid lights">
        {Array.from({ length: 9 }, (_, i) => {
          const lit = Boolean(board & (1 << i));
          return (
            <button
              key={i}
              aria-pressed={lit}
              aria-label={"Star " + (i + 1)}
              onClick={() => {
                if (!done && !suspended) {
                  set(flip(board, i));
                  step(moves + 1);
                }
              }}
            >
              <Star fill={lit ? "currentColor" : "none"} />
            </button>
          );
        })}
      </div>
      <div className="arc-next">
        {done ? (
          <button onClick={() => start((round + 1) % 5)}>
            <Sparkles size={14} />
            {round === 4 ? "Play again" : "Next sky"}
          </button>
        ) : (
          <span>{round + 1}/5 · Tap to flip a star and its neighbours.</span>
        )}
      </div>
    </div>
  );
}
const games = /** @type {const} */ ([
  ["Bits", Gamepad2, Bits],
  ["Pairs", Layers, Pairs],
  ["Lights", Zap, Lights],
]);
export default function Arcade({ suspended = false }) {
  const [index, select] = useState(0),
    Game = games[index][2];
  return (
    <div className="pocket-arcade">
      <div className="arc-picker" role="group" aria-label="Choose game">
        {games.map(([name, Icon], i) => (
          <button
            key={name}
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            <Icon size={15} />
            {name}
          </button>
        ))}
      </div>
      <Game suspended={suspended} />
    </div>
  );
}
