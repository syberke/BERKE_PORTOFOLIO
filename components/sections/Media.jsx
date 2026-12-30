"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Play, Pause } from "lucide-react";
import Viewer from "../3d/Viewer";
import { getMedia } from "../../data/media";

function Loop({ media, controls, paused, onError }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [hold, setHold] = useState(false);
  const [requested, setRequested] = useState(false);
  const userPaused = hold || paused || (reduce && !requested);
  useEffect(() => {
    const el = ref.current;
    let visible = false;
    const update = () => {
      if (!visible || userPaused || document.hidden) el.pause();
      else el.play().catch(() => {});
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      el.pause();
      document.removeEventListener("visibilitychange", update);
    };
  }, [userPaused]);
  return (
    <>
      <video
        ref={ref}
        aria-label={media.alt}
        src={media.video}
        poster={media.image || undefined}
        autoPlay={!userPaused}
        muted
        loop
        playsInline
        preload="none"
        onError={onError}
      />
      {controls && (
        <button
          className="media-pause circle"
          aria-label={userPaused ? "Play video" : "Pause video"}
          onClick={() => {
            setRequested(true);
            setHold(!userPaused);
          }}
        >
          {userPaused ? <Play /> : <Pause />}
        </button>
      )}
    </>
  );
}

export function Frame({
  media,
  hero = false,
  controls = false,
  paused = false,
  onStatus = undefined,
  children = null,
}) {
  const [broken, setBroken] = useState({ video: false, image: false });
  if (media.video && !broken.video)
    return (
      <Loop
        media={media}
        controls={controls}
        paused={paused}
        onError={() => setBroken({ ...broken, video: true })}
      />
    );
  if (media.model)
    return (
      <Viewer
        media={media}
        priority={hero}
        paused={paused}
        onStatus={onStatus}
      />
    );
  if (media.image && !broken.image)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- allow user-provided poster URLs and native failure handling
      <img
        alt={media.alt}
        loading={hero ? "eager" : "lazy"}
        src={media.image}
        onError={() => setBroken({ ...broken, image: true })}
        draggable="false"
      />
    );
  return children;
}

function Artwork({ project }) {
  const { id, name } = project;
  return (
    <div aria-hidden="true" className={"artwork " + id}>
      <svg
        viewBox="0 0 900 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {id === "ptc"
          ? Array.from({ length: 48 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + i * 7.5 + " 450 280)"}
                d="M478 407L740 1090"
                stroke="currentColor"
                strokeWidth="14"
              />
            ))
          : id === "umkm"
            ? Array.from({ length: 10 }, (_, i) => (
                <path
                  key={i}
                  transform={"translate(" + (i * 108 - 120) + ",0)"}
                  stroke="currentColor"
                  strokeWidth="56"
                  d="M0 -40v139a54 54 0 0 0 108 0V-40 M0 610V461a54 54 0 0 0 108 0v149"
                />
              ))
            : Array.from({ length: 42 }, (_, i) => (
                <ellipse
                  key={i}
                  rx="310"
                  ry="138"
                  cx="450"
                  cy="280"
                  transform={"rotate(" + (i * 3 - 69) + " 450 280)"}
                  stroke="currentColor"
                  strokeWidth="1.15"
                />
              ))}
      </svg>
      <strong>{name}</strong>
    </div>
  );
}
export default function Cover({ project, detail = false, still = false }) {
  const media = getMedia(project.id, detail);
  if (still) {
    media.video = "";
    media.model = "";
  }
  return (
    <div className={"cover cover-" + project.id}>
      <Frame media={media} controls={detail}>
        <Artwork project={project} />
      </Frame>
      {["kajian", "umkm"].includes(project.id) && media.image && !detail && (
        <strong className="kajian-name">{project.name}</strong>
      )}
    </div>
  );
}
