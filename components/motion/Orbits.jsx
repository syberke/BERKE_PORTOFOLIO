"use client";
import { useRef, useLayoutEffect, useState } from "react";
import gsap from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { CustomBounce } from "gsap/CustomBounce";
import { CustomEase } from "gsap/CustomEase";
import { CustomWiggle } from "gsap/CustomWiggle";
import { SlowMo } from "gsap/EasePack";
import { Lottie } from "lottie-react";
import dynamic from "next/dynamic";
import { riveFile } from "../../data/media";

const Rive = dynamic(
  () => import("@rive-app/react-canvas").then((m) => m.default),
  { ssr: false },
);
const shapes = [
  "M0 -81L19 -26L76 -42L38 0L76 42L19 26L0 81L-19 26L-76 42L-38 0L-76 -42L-19 -26Z",
  "M0 -71Q45 -93 61 -46Q93 0 61 46Q45 93 0 71Q-45 93 -61 46Q-93 0 -61 -46Q-45 -93 0 -71Z",
];
const source = {
  v: "5.10.0",
  fr: 30,
  ip: 0,
  op: 90,
  w: 100,
  h: 100,
  assets: [],
  layers: [
    {
      ty: 4,
      ind: 1,
      ip: 0,
      op: 90,
      st: 0,
      sr: 1,
      ks: {
        p: { a: 0, k: [50, 50] },
        a: { a: 0, k: [0, 0] },
        s: { a: 0, k: [100, 100] },
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            {
              t: 0,
              s: [0],
              e: [360],
              o: { x: [0.33], y: [0.33] },
              i: { x: [0.66], y: [0.66] },
            },
            { t: 90, s: [360] },
          ],
        },
      },
      shapes: [
        ...Array.from({ length: 8 }, (_, i) => ({
          ty: "el",
          p: {
            a: 0,
            k: [35 * Math.cos(i * 0.7854), 35 * Math.sin(i * 0.7854)],
          },
          s: { a: 0, k: [3 + i, 3 + i] },
          d: 1,
        })),
        { ty: "fl", c: { a: 0, k: [1, 1, 1, 1] }, o: { a: 0, k: 100 }, r: 1 },
      ],
    },
  ],
};
export default function Orbits({ paused }) {
  const root = useRef(null);
  const [flip, setFlip] = useState(false);
  useLayoutEffect(() => {
    gsap.registerPlugin(
      CustomEase,
      CustomBounce,
      CustomWiggle,
      SlowMo,
      MorphSVGPlugin,
      MotionPathPlugin,
    );
    const ctx = gsap.context(() => {
      if (paused) return;
      CustomBounce.create("land", { strength: 0.54 });
      CustomWiggle.create("wiggle", { wiggles: 4 });
      gsap.from(".core", {
        scale: 0.58,
        duration: 1,
        ease: "land",
        transformOrigin: "50% 50%",
      });
      gsap.fromTo(
        ".core",
        { rotation: -12 },
        {
          rotation: 14,
          duration: 1.35,
          ease: "wiggle",
          transformOrigin: "50% 50%",
        },
      );
      gsap.to(".core", {
        duration: 2,
        morphSVG: shapes[flip ? 0 : 1],
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      const path = root.current.querySelector(".orbit");
      gsap.to(".planet", {
        duration: 4,
        motionPath: {
          path,
          align: path,
          alignOrigin: [0.5, 0.5],
          start: flip ? 1 : 0,
          end: flip ? 0 : 1,
        },
        ease: SlowMo.config(0.5, 0.3, false),
        repeat: -1,
      });
    }, root);
    return () => ctx.revert();
  }, [flip, paused]);
  return (
    <button
      className="orbit-btn"
      ref={root}
      onClick={() => setFlip((f) => !f)}
      aria-label="Change orbit"
    >
      <svg viewBox="0 0 520 400" aria-hidden="true">
        <g transform="translate(260 200)">
          <path className="core" d={shapes[flip ? 1 : 0]} fill="#ff5122" />
        </g>
        <path
          className="orbit"
          d={
            flip
              ? "M60 120C155 -10 537 249 450 301C330 430 -26 220 60 120Z"
              : "M60 280C155 410 537 151 450 99C330 -30 -26 180 60 280Z"
          }
          stroke="#ddd"
          strokeWidth="1.25"
          fill="none"
        />
        <circle
          className="planet"
          r="14"
          cx="60"
          cy={flip ? "120" : "280"}
          fill="#fff"
        />
      </svg>
      <span className="lottie" aria-hidden="true">
        {riveFile && !paused ? (
          <Rive src={riveFile} />
        ) : (
          <Lottie key={String(paused)} src={source} autoplay={!paused} loop />
        )}
      </span>
    </button>
  );
}
