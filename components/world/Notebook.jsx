"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X, Mail } from "lucide-react";
import { notes } from "../../data/notes";
import { profile } from "../../data/portfolio";
import { items } from "./look.mjs";

function Request() {
  const [track, setTrack] = useState("");
  const [artist, setArtist] = useState("");
  const [prepared, setPrepared] = useState(false);
  return (
    <form
      className="song"
      onSubmit={(event) => {
        event.preventDefault();
        if (!track.trim()) return;
        const body =
          "Hi Berke, my request for the studio is " +
          track.trim() +
          (artist.trim() ? " by " + artist.trim() : "") +
          ".";
        window.location.href =
          "mailto:" +
          profile.email +
          "?subject=Studio%20song%20request&body=" +
          encodeURIComponent(body);
        setPrepared(true);
      }}
    >
      <label>
        Song title
        <input
          required
          pattern=".*\S.*"
          maxLength={120}
          value={track}
          onChange={(e) => setTrack(e.target.value)}
        />
      </label>
      <label>
        Artist
        <input
          maxLength={90}
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
        />
      </label>
      <button>
        <Mail size={17} /> Draft request
      </button>
      <small role="status">
        {prepared
          ? "Send in your email app, or write to " + profile.email
          : "Review and send in your email app."}
      </small>
    </form>
  );
}
export default function Notebook({ id, close }) {
  const ref = useRef(null);
  const [page, turn] = useState(items.findIndex((o) => o.id === id));
  const item = items[page];
  const [title, copy, outline, detail] = notes[item.id];
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Studio notebook"
      className="notebook"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <button
          aria-label="Close notebook"
          className="note-close"
          onClick={close}
        >
          <X size={20} />
        </button>
        <div key={page} className="spread" aria-live="polite">
          <div className="sketch">
            <small className="mono">{item.label}</small>
            <svg
              viewBox="0 0 120 96"
              aria-hidden="true"
              stroke="currentColor"
              fill="none"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={outline} transform="translate(.8 1.2)" opacity=".3" />
              <path pathLength="1" d={outline} />
              <path pathLength="1" d={detail} />
            </svg>
          </div>
          <div className="note-copy">
            <p className="mono">
              Fun fact / {String(page + 1).padStart(2, "0")}
            </p>
            <h2>{title}</h2>
            <p>{copy}</p>
            {["deck", "radio"].includes(item.id) && <Request />}
          </div>
        </div>
        <div className="paper-controls">
          <button
            aria-label="Previous note"
            onClick={() => turn((page + items.length - 1) % items.length)}
          >
            <ArrowLeft size={19} />
          </button>
          <span className="mono">
            Studio notes &nbsp; {page + 1} / {items.length}
          </span>
          <button
            aria-label="Next note"
            onClick={() => turn((page + 1) % items.length)}
          >
            <ArrowRight size={19} />
          </button>
        </div>
      </article>
    </dialog>
  );
}
