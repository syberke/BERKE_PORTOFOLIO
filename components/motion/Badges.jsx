"use client";
import { useEffect, useRef } from "react";
import { Bodies, Body, Engine, Composite, Constraint, Vector } from "matter-js";

const tools = [
  "Next.js",
  "React",
  "Laravel",
  "Vue.js",
  "PHP",
  "Python",
  "Flutter",
  "Git",
  "TypeScript",
  "C",
  "MySQL",
  "Vercel",
];

export default function Badges({ paused, reduce }) {
  const root = useRef(null);
  const hold = useRef(false);
  const kick = useRef(null);
  useEffect(() => {
    hold.current = paused;
  }, [paused]);
  useEffect(() => {
    if (reduce) return;
    const box = root.current;
    let cleanup;
    function start() {
      cleanup?.();
      const w = box.clientWidth,
        h = box.clientHeight;
      const engine = Engine.create({ enableSleeping: true });
      const walls = [
        [w / 2, h + 30, w + 120, 60],
        [w / 2, -30, w + 120, 60],
        [-30, h / 2, 60, h],
        [w + 30, h / 2, 60, h],
      ];
      Composite.add(
        engine.world,
        walls.map(([x, y, a, b]) =>
          Bodies.rectangle(x, y, a, b, { isStatic: true }),
        ),
      );
      const labels = Array.from(box.children);
      const cols = w < 420 ? 2 : 3;
      const items = labels.map((el, i) => {
        const body = Bodies.rectangle(
          (((i % cols) + 0.5) * w) / cols,
          32 + (Math.floor(i / cols) * h) / 7,
          el.offsetWidth,
          el.offsetHeight,
          {
            chamfer: { radius: el.offsetHeight / 2 - 1 },
            restitution: 0.55,
            angle: ((i % 3) - 1) * 0.19,
            friction: 0.35,
          },
        );
        return body;
      });
      Composite.add(engine.world, items);
      let frame,
        prev = 0,
        carry = 0,
        link = null;
      const place = () => {
        items.forEach((body, i) => {
          const { x, y } = body.position;
          labels[i].style.transform =
            "translate3d(" +
            x +
            "px," +
            y +
            "px,0) translate(-50%,-50%) rotate(" +
            body.angle +
            "rad)";
        });
      };
      function simulate(t) {
        if (!hold.current) {
          carry += Math.min(50, t - prev);
          while (carry >= 1000 / 60) {
            Engine.update(engine, 1000 / 60);
            carry -= 1000 / 60;
          }
          place();
        }
        prev = t;
        frame = requestAnimationFrame(simulate);
      }
      function pos(e) {
        const rect = box.getBoundingClientRect();
        return {
          x: Math.max(0, Math.min(w, e.clientX - rect.left)),
          y: Math.max(0, Math.min(h, e.clientY - rect.top)),
        };
      }
      function down(e) {
        const body = items[labels.indexOf(e.target)];
        if (!body || hold.current || link) return;
        const p = pos(e);
        e.target.setPointerCapture(e.pointerId);
        link = Constraint.create({
          pointA: p,
          bodyB: body,
          pointB: Vector.sub(p, body.position),
          length: 0,
          stiffness: 0.14,
          damping: 0.22,
        });
        Composite.add(engine.world, link);
      }
      function move(e) {
        if (link) link.pointA = pos(e);
      }
      function up() {
        if (link) Composite.remove(engine.world, link);
        link = null;
      }
      kick.current = (i) => {
        if (hold.current) return;
        const item = items[i];
        Body.applyForce(item, item.position, {
          x: (i % 2 ? 1 : -1) * item.mass * 0.01,
          y: -item.mass * 0.043,
        });
      };
      box.addEventListener("pointerdown", down);
      box.addEventListener("pointermove", move);
      box.addEventListener("lostpointercapture", up);
      place();
      frame = requestAnimationFrame(simulate);
      cleanup = () => {
        box.removeEventListener("pointerdown", down);
        box.removeEventListener("pointermove", move);
        box.removeEventListener("lostpointercapture", up);
        cancelAnimationFrame(frame);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
        labels.forEach((el) => el.style.removeProperty("transform"));
        kick.current = null;
      };
    }
    const resize = new ResizeObserver(start);
    resize.observe(box);
    return () => {
      resize.disconnect();
      cleanup?.();
    };
  }, [reduce]);
  return (
    <div
      className={"badges" + (reduce ? " still" : "")}
      ref={root}
      data-lenis-prevent-touch
    >
      {tools.map((tool, i) => (
        <button key={tool} disabled={reduce} onClick={() => kick.current?.(i)}>
          {tool}
        </button>
      ))}
    </div>
  );
}
