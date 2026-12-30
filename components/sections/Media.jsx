"use client";
import useReducedMotion from "../motion/useReducedMotion";
import { useEffect, useRef, useState } from "react";

import Image from "next/image";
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
  sizes = "",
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
  if (sizes && media.image?.startsWith("/") && !broken.image)
    return (
      <Image
        fill
        sizes={sizes}
        alt={media.alt}
        src={media.image}
        draggable={false}
        onError={() => setBroken({ ...broken, image: true })}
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
  if (project.id === "store") {
    return (
      <div aria-hidden="true" className="stack-print">
        <div className="stack-slip">
          <span>
            Storefront<b>Vue.js</b>
          </span>
          <span>
            Backend<b>Laravel</b>
          </span>
          <span>
            Checkout<b>Midtrans</b>
          </span>
        </div>
      </div>
    );
  }
  // A single line drawing for projects without imagery. Keep this small
  // because the project index also renders it in the mobile thumbnails.
  return (
    <div aria-hidden="true" className={"artwork " + project.id}>
      <svg
        viewBox="0 0 900 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-80 520 C100 -370 825 96 675 445 S-5 98 420 67 S145 737 1100 254"
          stroke="currentColor"
          strokeWidth="4"
        />
      </svg>
      <strong>{project.name}</strong>
    </div>
  );
}
export default function Cover({
  project,
  detail = false,
  still = false,
  thumb = false,
}) {
  const media = getMedia(project.id, detail);
  if (still) {
    media.video = "";
    media.model = "";
  }
  return (
    <div className={"cover cover-" + project.id}>
      <Frame
        media={media}
        controls={detail}
        sizes={
          detail
            ? ""
            : thumb
              ? "74px"
              : still
                ? "36vw"
                : "(max-width: 760px) 85vw, 57vw"
        }
      >
        <Artwork project={project} />
      </Frame>
      {["kajian", "umkm"].includes(project.id) && media.image && !detail && (
        <strong className="kajian-name">{project.name}</strong>
      )}
    </div>
  );
}
