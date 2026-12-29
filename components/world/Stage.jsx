"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { CustomEase } from "gsap/CustomEase";
import { frames, blendFrame, screenMatrix } from "./projection.mjs";
import { identify, objects, tourFrame, pinVisible } from "./objects.mjs";

const chapters = [
  "#home",
  "#atlas",
  "#work",
  ".index",
  "#about",
  "#lab",
  "#journey",
  "#contact",
];
const angles = [
  "entrance",
  "room",
  "terminal",
  "table",
  "portrait",
  "console",
  "shelves",
  "phone",
];
const clamp = (n, m) => Math.min(m, Math.max(-m, n));
export default function Stage({
  story = false,
  onController = undefined,
  pins = undefined,
  open = undefined,
}) {
  const host = useRef(null),
    shell = useRef(null);
  useGSAP(
    () => {
      gsap.registerPlugin(
        ScrollTrigger,
        Observer,
        Draggable,
        InertiaPlugin,
        CustomEase,
      );
      const monitor = shell.current.querySelector(".crt-screen");
      const parent = shell.current,
        canvas = host.current;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)");
      const ease = CustomEase.create("focusRoom", "0.62,0,0.16,1");
      const state = { progress: 0, amount: 0, dx: 0, dy: 0, pan: 0 };
      let live = true,
        engine,
        focusPose = frames.room,
        timeout,
        travel,
        slip,
        drag,
        watch;
      let w = 1,
        h = 1,
        dirty = true;
      const abort = new AbortController();
      const invalidate = () => {
        dirty = true;
      };
      const measure = () => {
        w = parent.clientWidth;
        h = parent.clientHeight;
        invalidate();
      };
      const observer = new ResizeObserver(measure);
      observer.observe(parent);
      measure();
      function present(pin, width, height) {
        for (const [name, point] of [
          ["amber", [-2.59, 2.9, -0.193]],
          ["display", [0, 2.874, 0.447]],
          ["cloud", [-3.677, 3.88, -1.28]],
        ]) {
          const [x, y] = pin(point);
          parent.style.setProperty("--" + name + "-x", x + "px");
          parent.style.setProperty("--" + name + "-y", y + "px");
        }
        const matrix = screenMatrix(pin);
        monitor.hidden = !matrix;
        if (matrix)
          monitor.style.transform = "matrix3d(" + matrix.join(",") + ")";
        if (!pins?.current) return;
        for (const [index, o] of objects.entries()) {
          const label = pins.current.children[index];
          if (!label) continue;
          const projection = pin(o.marker ?? o.at);
          const [x, y] = projection;
          label.hidden = !pinVisible(projection, width, height);
          label.style.transform =
            "translate3d(" +
            Math.round(x) +
            "px," +
            Math.round(y) +
            "px,0) translate(-50%,-50%)";
          label.dataset.edge =
            x < 119 ? "left" : x > width - 119 ? "right" : "middle";
        }
      }
      function compose(moving) {
        if (!engine || !live) return;
        const base = story
          ? tourFrame(state.progress, angles)
          : tourFrame(state.progress);
        if (story && w < h && state.progress < 1 / 7) {
          const mobile = blendFrame(frames.room, frames.entrance, 0.136);
          mobile[1] = 4.55;
          mobile[4] = 3.22;
          mobile[6] = 10.23;
          base.splice(
            0,
            7,
            ...blendFrame(mobile, frames.room, state.progress * 7),
          );
        }
        base[0] += state.dx + state.pan * 0.71;
        base[3] += state.pan;
        base[1] += state.dy;
        const pose = blendFrame(base, focusPose, state.amount);
        engine.render({ pose, w, h, moving });
      }
      function render() {
        if (!dirty || !engine || document.hidden) return;
        dirty = false;
        compose(true);
        clearTimeout(timeout);
        timeout = setTimeout(() => compose(false), 170);
      }
      gsap.ticker.add(render);
      function pointer(e) {
        if (
          reduce.matches ||
          e.pointerType === "touch" ||
          state.amount > 0.01 ||
          drag?.isDragging
        )
          return;
        slip?.kill();
        slip = gsap.to(state, {
          dx: clamp(e.clientX / w - 0.5, 0.5) * 0.56,
          dy: clamp(e.clientY / h - 0.5, 0.5) * 0.27,
          duration: 0.83,
          ease: "power3.out",
          onUpdate: invalidate,
        });
      }
      // Fallback devices can still use drag and the tour. Avoid scheduling a new
      // full CPU render for every tiny pointer movement.
      let hoverJob = 0,
        hovered = null,
        pointerX = 0,
        pointerY = 0;
      function highlight(id) {
        if (hovered === id) return;
        if (hovered)
          pins.current
            ?.querySelector("[data-id=" + hovered + "]")
            ?.removeAttribute("data-hover");
        hovered = id;
        if (id) {
          parent.dataset.target = id;
          pins.current
            ?.querySelector("[data-id=" + id + "]")
            ?.setAttribute("data-hover", "");
        } else delete parent.dataset.target;
      }
      function detect() {
        hoverJob = 0;
        if (!live || !engine || state.amount > 0.01 || drag?.isDragging) return;
        highlight(identify(engine.pick(pointerX, pointerY)));
      }
      function hover(e) {
        if (!story && e.pointerType !== "touch") {
          if (e.target !== parent || drag?.isDragging || state.amount > 0.01) {
            cancelAnimationFrame(hoverJob);
            hoverJob = 0;
            highlight(null);
          } else {
            pointerX = e.clientX;
            pointerY = e.clientY;
            if (!hoverJob) hoverJob = requestAnimationFrame(detect);
          }
        }
        if (
          canvas.dataset.engine === "webgl" &&
          !document.querySelector(".hero[data-paused=true]")
        )
          pointer(e);
      }
      window.addEventListener("pointermove", hover, { passive: true });
      const preference = () => {
        state.dx = state.dy = 0;
        watch?.refresh();
        invalidate();
      };
      reduce.addEventListener("change", preference);
      if (story) {
        const bounds = chapters.map((s) => document.querySelector(s));
        let y = [];
        const sync = () => {
          const top = window.scrollY;
          let i = 0;
          while (i < y.length - 2 && top >= y[i + 1]) i++;
          const portion = Math.max(
            0,
            Math.min(1, (top - y[i]) / Math.max(1, y[i + 1] - y[i])),
          );
          const t = reduce.matches ? 0 : (i + portion) / (y.length - 1);
          if (t !== state.progress) {
            state.progress = t;
            invalidate();
          }
        };
        const refresh = () => {
          y = bounds.map((el) =>
            Math.max(
              0,
              Math.min(
                document.documentElement.scrollHeight - innerHeight,
                el.getBoundingClientRect().top + scrollY,
              ),
            ),
          );
          sync();
        };
        refresh();
        const layout = new ResizeObserver(refresh);
        bounds.forEach((b) => layout.observe(b));
        watch = ScrollTrigger.create({
          start: 0,
          end: "max",
          onRefresh: refresh,
          onUpdate: sync,
        });
        abort.signal.addEventListener("abort", () => layout.disconnect());
      } else {
        const proxy = document.createElement("div");
        const updateDrag = function () {
          state.pan = clamp(-this.x / Math.max(w * 0.225, 134), 3.22);
          invalidate();
        };
        drag = Draggable.create(proxy, {
          type: "x",
          trigger: parent,
          inertia: !reduce.matches,
          allowNativeTouchScrolling: true,
          edgeResistance: 0.81,
          dragResistance: 0.05,
          minimumMovement: 5,
          bounds: { minX: -w * 0.75, maxX: w * 0.75 },
          maximumDuration: 0.76,
          onDrag: updateDrag,
          onThrowUpdate: updateDrag,
          onClick: function () {
            if (!engine || state.amount > 0.01) return;
            const hit = identify(
              engine.pick(
                this.pointerX - window.scrollX,
                this.pointerY - window.scrollY,
              ),
            );
            if (hit) open.current(hit);
          },
        })[0];
        const look = Observer.create({
          target: parent,
          type: "pointer,touch,wheel",
          onChange: () => parent.classList.add("handling"),
          onStop: () => parent.classList.remove("handling"),
          onStopDelay: 0.24,
        });
        onController({
          progress(value) {
            highlight(null);
            state.progress = value;
            invalidate();
          },
          focus(name) {
            highlight(null);
            travel?.kill();
            if (name) focusPose = frames[name];
            travel = gsap.to(state, {
              amount: name ? 1 : 0,
              duration: reduce.matches ? 0 : 0.82,
              ease,
              onUpdate: invalidate,
            });
          },
          center() {
            gsap.killTweensOf(proxy);
            gsap.set(proxy, { x: 0 });
            drag.update();
            gsap.to(state, {
              pan: 0,
              dx: 0,
              dy: 0,
              duration: reduce.matches ? 0 : 0.63,
              onUpdate: invalidate,
              ease,
            });
          },
        });
        abort.signal.addEventListener("abort", () => {
          look.kill();
          gsap.killTweensOf(proxy);
        });
      }
      import("./renderer")
        .then(({ createRenderer }) =>
          live ? createRenderer(canvas, abort.signal, present) : null,
        )
        .then((api) => {
          if (!live) {
            api?.dispose();
            return;
          }
          engine = api;
          dirty = false;
          compose(false);
        })
        .catch(() => {
          if (live) canvas.dataset.engine = "poster";
        });
      return () => {
        live = false;
        abort.abort();
        clearTimeout(timeout);
        cancelAnimationFrame(hoverJob);
        gsap.killTweensOf(state);
        window.removeEventListener("pointermove", hover);
        reduce.removeEventListener("change", preference);
        observer.disconnect();
        gsap.ticker.remove(render);
        watch?.kill();
        slip?.kill();
        travel?.kill();
        drag?.kill();
        engine?.dispose();
        onController?.(null);
      };
    },
    { scope: shell },
  );
  return (
    <div
      className={story ? "studio-stage narrative" : "studio-stage playable"}
      ref={shell}
      aria-hidden="true"
    >
      <div ref={host} className="desk-canvas" />
      <div className="crt-screen" hidden>
        <div className="crt-logo">BERKE</div>
        <div className="crt-command">
          <i />
          {story ? "STUDIO ONLINE" : "PRESS START"}
        </div>
        <div className="crt-sweep" />
      </div>
      <div className="window-light" />
      <div className="lamp-light" />
      <div className="screen-light" />
      <div className="rain-glass" />
      <div className="dust">
        {Array.from({ length: 27 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 73) % 101) + "%",
              top: ((i * 47) % 97) + "%",
              animationDelay: -i * 0.64 + "s",
              animationDuration: 10 + (i % 9) + "s",
            }}
          />
        ))}
      </div>
      <div className="desk-lens" />
    </div>
  );
}
