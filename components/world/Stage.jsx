"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { CustomEase } from "gsap/CustomEase";
import { movements } from "./motion.mjs";
import { frames, focusPose, blendFrame, screenMatrix } from "./projection.mjs";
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
  "desk",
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
      const events = {};
      const flags = { fan: true, deck: false, rain: false };
      let latest = null,
        from = null,
        stopPose = null,
        endCamera = null,
        finishId = 0,
        finishTimer,
        lastAmbient = 0,
        settled = true;
      const state = { progress: 0, amount: 0, dx: 0, dy: 0, pan: 0 };
      let live = true,
        engine,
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
      function present(pin, width, height, frame) {
        if (frame.finish && frame.finish === finishId && endCamera) {
          const cb = endCamera;
          endCamera = null;
          cb();
        }
        if (frame.idle) return;
        const wide = frame.pose[2] > 14;
        parent.dataset.wide = String(wide);
        if (pins?.current) pins.current.dataset.wide = String(wide);

        for (const [name, point] of [
          ["amber", [-2.59, 2.9, -0.193]],
          ["display", [0, 2.874, 0.447]],
          ["cloud", [-3.677, 3.88, -1.28]],
          ["light", [-6.64, 3.47, 1.93]],
          ["steam", [-2.52, 0.87, 5.73]],
        ]) {
          const [x, y] = pin(point);
          parent.style.setProperty("--" + name + "-x", x + "px");
          parent.style.setProperty("--" + name + "-y", y + "px");
        }
        // The marker layer is a perspective projection, not depth-tested.
        // Hide distant desk UI when the lens is behind a foreground object.
        const [cx, cy, cz, tx, ty, tz] = frame.pose;
        const focusDepth = Math.hypot(cx - tx, cy - ty, cz - tz);
        const foreground = !wide && tz > 4.6;
        const matrix = screenMatrix(pin);
        monitor.hidden =
          !matrix ||
          foreground ||
          frame.pose[2] < 1.18 ||
          Math.abs(frame.pose[0]) > frame.pose[2] * 1.14;
        if (matrix) {
          const size = Math.abs(
            (600 * matrix[0] + matrix[12]) / (600 * matrix[3] + matrix[15]) -
              matrix[12] / matrix[15],
          );
          parent.style.setProperty(
            "--unit",
            Math.min(3, Math.max(0.25, size / 265)).toFixed(3),
          );
          monitor.style.setProperty(
            "--boot",
            String(Math.max(0, Math.min(1, (size / width - 0.66) / 0.29))),
          );
        }
        if (matrix)
          monitor.style.transform = "matrix3d(" + matrix.join(",") + ")";
        if (!pins?.current) return;
        for (const [index, o] of objects.entries()) {
          const label = pins.current.children[index];
          if (!label) continue;
          const projection = pin(o.marker ?? o.at);
          const [x, y] = projection;
          label.hidden =
            !pinVisible(projection, width, height) ||
            (!wide && projection[3] > focusDepth * 1.45);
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
      function compose(moving, idle = false, finish = 0) {
        if (!engine || !live) return;
        const base = story
          ? tourFrame(state.progress, angles)
          : tourFrame(state.progress);
        if (story && w < h && state.progress < 1 / 7) {
          const mobile = blendFrame(frames.desk, frames.entrance, 0.136);
          mobile[1] = 4.55;
          mobile[4] = 3.22;
          mobile[6] = 10.23;
          base.splice(
            0,
            7,
            ...blendFrame(mobile, frames.desk, state.progress * 7),
          );
        }
        base[0] += state.dx + state.pan * 0.71;
        base[3] += state.pan;
        base[1] += state.dy;
        const pose = from
          ? blendFrame(from, stopPose || base, state.amount)
          : base;
        if (from && stopPose?.[2] === frames.inside[2]) {
          const zoom = state.amount;
          const targetWidth = focusPose("inside", w, h)[6];
          pose[6] = Math.pow(from[6], 1 - zoom) * Math.pow(targetWidth, zoom);
          pose[1] += Math.sin(zoom * Math.PI) * 0.44;
        }
        latest = pose;
        const movement = movements(
          performance.now() / 1000,
          events,
          flags,
          reduce.matches,
        );
        engine.render({ pose, w, h, moving, movement, idle, finish });
      }
      function render() {
        if (!engine || document.hidden) return;
        const now = performance.now();
        if (!dirty) {
          if (
            reduce.matches ||
            !settled ||
            parent.closest(".room")?.dataset.open === "true"
          )
            return;
          if (
            story &&
            (state.progress > 0.25 ||
              document.querySelector(".hero[data-paused=true]"))
          )
            return;
          if (now - lastAmbient < (canvas.dataset.engine === "webgl" ? 16 : 80))
            return;
          lastAmbient = now;
          compose(false, true);
          return;
        }
        dirty = false;
        settled = false;
        compose(true);
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          settled = true;
          compose(false);
        }, 135);
      }
      gsap.ticker.add(render);
      function pointer(e) {
        if (
          reduce.matches ||
          e.pointerType === "touch" ||
          travel?.isActive() ||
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
        if (!live || !engine || travel?.isActive() || drag?.isDragging) return;
        highlight(identify(engine.pick(pointerX, pointerY)));
      }
      function hover(e) {
        if (!story && e.pointerType !== "touch") {
          if (e.target !== parent || drag?.isDragging || travel?.isActive()) {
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
          !stopPose &&
          parent.closest(".room")?.dataset.open !== "true" &&
          (!story || state.progress < 2 / 7) &&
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
          const t = reduce.matches
            ? 0
            : Math.min(2, i + portion) / (y.length - 1);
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
          if (stopPose && !endCamera) release();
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
            if (!engine || travel?.isActive()) return;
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
        function fly(target, duration, done) {
          highlight(null);
          travel?.kill();
          slip?.kill();
          clearTimeout(finishTimer);
          const id = ++finishId;
          endCamera = done;
          from = latest ?? tourFrame(state.progress);
          stopPose = target;
          state.amount = 0;
          travel = gsap.to(state, {
            amount: 1,
            duration: reduce.matches ? 0 : duration,
            ease: "power2.inOut",
            onUpdate: invalidate,
            onComplete: () => {
              if (!target) from = null;
              clearTimeout(timeout);
              dirty = false;
              settled = true;
              if (engine) compose(false, false, id);
              if (done) {
                if (!engine || reduce.matches) {
                  endCamera = null;
                  done();
                } else
                  finishTimer = setTimeout(() => {
                    if (live && id === finishId && endCamera) {
                      endCamera = null;
                      done();
                    }
                  }, 420);
              }
            },
          });
        }
        function release() {
          fly(null, 0.96, null);
        }
        onController({
          act(id) {
            events[id] = performance.now() / 1000;
            if (id in flags) flags[id] = !flags[id];
            invalidate();
          },
          progress(value) {
            if (
              stopPose &&
              !endCamera &&
              !parent.closest(".room")?.matches("[data-open=true]")
            )
              release();
            highlight(null);
            state.progress = value;
            invalidate();
          },
          focus(name, done = undefined) {
            if (!name) {
              release();
              return;
            }
            const target = focusPose(name, w, h);
            fly(target, name === "inside" ? 1.62 : 1.03, done);
          },
          center() {
            if (stopPose) release();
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
        clearTimeout(finishTimer);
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
        <div className="crt-boot" />
      </div>
      <div className="window-light" />
      <div className="lamp-light" />
      <div className="screen-light" />
      <div className="rain-glass" />
      <div className="floor-glow" />
      {!story && (
        <div className="steam">
          <i />
          <i />
          <i />
        </div>
      )}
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
