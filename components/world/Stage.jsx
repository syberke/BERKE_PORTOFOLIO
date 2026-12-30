"use client";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { curtainMotion } from "./window.mjs";
import { frames, blendFrame, screenMatrix } from "./framing.mjs";
import {
  items as objects,
  view,
  lensRadius,
  crossing,
  refit,
  telescopePath,
  compass,
  angles,
  selected,
  turn,
} from "./look.mjs";
import { identify, tourFrame, pinVisible } from "./objects.mjs";

const chapters = ["#home", "#atlas", "#work"];
const storyAngles = ["entrance", "desk", "terminal"];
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
      gsap.registerPlugin(ScrollTrigger, Observer);
      const monitor = shell.current.querySelector(".crt-screen");
      const parent = shell.current,
        canvas = host.current;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)");

      const roomRoot = parent.closest(".room");
      const portal = roomRoot?.querySelector(".lens-port");
      const hero = story ? document.querySelector(".hero") : null;
      const events = {};
      const flags = {
        fan: true,
        deck: false,
        rain: false,
        drapes: false,
        pull: null,
      };
      let latest = null,
        route = "",
        returning = false,
        savedStation = "desk",
        revision = 0,
        from = null,
        stopPose = null,
        endCamera = null,
        finishId = 0,
        finishTimer,
        lastAmbient = 0,
        activeUntil = 0,
        settled = true;
      const state = { progress: 0, amount: 0, dx: 0, dy: 0 };

      let station = "desk",
        focusId = "",
        saved = null,
        baseLook = null,
        spinTween,
        lightDay = false;
      const facing = parent.closest(".room")?.querySelector(".bearing");
      let live = true,
        engine,
        timeout,
        travel,
        aimX = 0,
        aimY = 0,
        drag = { isDragging: false },
        watch;
      let w = 1,
        h = 1,
        dirty = true;
      const abort = new AbortController();
      let pending = false,
        started = false,
        requested = !story,
        idle = 0,
        frameJob = 0;
      const dormant = () =>
        document.hidden ||
        reduce.matches ||
        navigator["connection"]?.saveData ||
        parent.hasAttribute("data-asleep");
      const invalidate = () => {
        dirty = true;
      };
      const measure = () => {
        const changed = w !== parent.clientWidth || h !== parent.clientHeight;
        const old = w / h;
        if (!changed || !parent.clientWidth || !parent.clientHeight) return;
        revision++;
        w = parent.clientWidth;
        h = parent.clientHeight;
        if (!story && w && h && changed) {
          if (saved) saved = refit(saved, old, w / h);
          if (from) from = refit(from, old, w / h);
          if (latest) latest = refit(latest, old, w / h);
          // Resizing, including a mobile toolbar change, must not discard
          // the view we will return to or move a free camera to another desk.
          baseLook =
            baseLook && !focusId && station !== "room"
              ? refit(baseLook, old, w / h)
              : view(focusId || station, w, h, !!focusId);
          if (stopPose) stopPose = baseLook;
        }
        invalidate();
      };
      const observer = new ResizeObserver(measure);
      observer.observe(parent);
      measure();
      const isCurrent = (frame) =>
        live && frame.revision === revision && frame.generation === finishId;
      function present(pin, width, height, frame) {
        latest = frame.pose;
        if (!story) {
          const fade = frame.iris ?? 0;
          parent.style.setProperty("--iris", String(fade));
          if (frame.veil || parent.style.getPropertyValue("--veil"))
            parent.style.setProperty("--veil", String(frame.veil || 0));
        }
        // Sync the mask to the displayed frame, even when the software
        // renderer finishes a frame later than the animation timeline.
        if (portal && !frame.idle) {
          const r = frame.radius;
          if (r > 0) {
            portal.hidden = false;
            portal.style.clipPath = "circle(" + r + "px at 50% 50%)";
          } else if (!portal.hidden) portal.hidden = true;
        }
        if (frame.finish && frame.finish === finishId && endCamera) {
          const cb = endCamera;
          endCamera = null;
          cb();
        }
        if (frame.idle) return;
        const wide = frame.pose[2] > 14;
        const heading = compass(angles(frame.pose)[0]);
        if (facing)
          facing.textContent = wide
            ? "Map"
            : String(heading).padStart(3, "0") + "°";
        const seen = [];
        const anchored = (name, pt) => {
          const [x, y, z] = pin(pt);
          const valid =
            z >= 0 &&
            z <= 1 &&
            Math.abs(x) < width * 2.7 &&
            Math.abs(y) < height * 2.7;
          parent.style.setProperty(
            "--" + name + "-x",
            (valid ? x : -9999) + "px",
          );
          parent.style.setProperty(
            "--" + name + "-y",
            (valid ? y : -9999) + "px",
          );
          return valid;
        };
        anchored("roof", [-0.25, 3.84, 9.9]);
        anchored("orb", [-2.94, 5.96, 7.62]);
        if (parent.dataset.wide !== String(wide)) {
          parent.dataset.map = String(wide);
          parent.dataset.wide = String(wide);
          if (pins?.current) pins.current.dataset.wide = String(wide);
        }

        for (const [name, point] of [
          ["amber", [-2.59, 2.9, -0.193]],
          ["display", [0, 2.874, 0.447]],
          ["cloud", [-3.677, 3.88, -1.28]],
          ["light", [-6.64, 3.47, 1.93]],
          ["steam", [-2.52, 0.87, 5.73]],
        ]) {
          anchored(name, point);
        }
        // The marker layer is a perspective projection, not depth-tested.
        // Hide distant desk UI when the lens is behind a foreground object.
        const [cx, cy, cz, tx, ty, tz] = frame.pose;
        const focusDepth = Math.hypot(cx - tx, cy - ty, cz - tz);
        const foreground =
          !wide &&
          (tz > 4.6 ||
            pin([0, 2.88, 0.46])[3] < 0 ||
            cz < 0.48 ||
            Math.abs(cx) > cz * 1.5);
        const matrix = screenMatrix(pin);
        monitor.hidden =
          !matrix ||
          foreground ||
          frame.pose[2] < 1.18 ||
          Math.abs(frame.pose[0]) > frame.pose[2] * 1.14;
        if (matrix && !monitor.hidden) {
          const size = Math.abs(
            (600 * matrix[0] + matrix[12]) / (600 * matrix[3] + matrix[15]) -
              matrix[12] / matrix[15],
          );
          parent.style.setProperty(
            "--unit",
            Math.min(3, Math.max(0.25, size / 265)).toFixed(3),
          );
          if (size / width > 0.45 && !monitor.dataset.boot)
            monitor.dataset.boot = "true";
          monitor.style.setProperty(
            "--boot",
            String(Math.max(0, Math.min(1, (size / width - 0.66) / 0.29))),
          );
        }
        if (matrix && !monitor.hidden)
          monitor.style.transform = "matrix3d(" + matrix.join(",") + ")";
        if (
          !pins?.current ||
          (pins.current.dataset.show === "false" && !!focusId)
        )
          return;
        const gap = width < 680 ? 48 : 42;
        for (const [index, o] of objects.entries()) {
          const label = pins.current.children[index];
          if (!label) continue;
          const projection = pin(o.marker ?? o.at);
          const [x, y] = projection;
          const hidden =
            !pinVisible(projection, width, height) ||
            (wide && index >= 21) ||
            (!wide &&
              (projection[3] > Math.max(4.2, focusDepth * 1.72) ||
                (focusId && focusId !== o.id))) ||
            seen.some(
              ([a, b]) => Math.abs(x - a) < gap && Math.abs(y - b) < gap,
            );
          if (label.hidden !== hidden) label.hidden = hidden;
          if (hidden) continue;
          seen.push([x, y]);
          label.style.transform =
            "translate3d(" +
            Math.round(x) +
            "px," +
            Math.round(y) +
            "px,0) translate(-50%,-50%)";
          const edge = x < 119 ? "left" : x > width - 119 ? "right" : "middle";
          if (label.dataset.edge !== edge) label.dataset.edge = edge;
        }
      }
      function compose(moving, idle = false, finish = 0) {
        if (
          !engine ||
          !live ||
          (story && (document.hidden || parent.hasAttribute("data-asleep")))
        )
          return;
        const base = story
          ? tourFrame(state.progress, storyAngles)
          : (baseLook ?? view("desk", w, h)).slice();
        if (story && w < h && state.progress < 0.5) {
          const mobile = blendFrame(frames.desk, frames.entrance, 0.136);
          mobile[1] = 4.55;
          mobile[4] = 3.22;
          mobile[6] = 10.23;
          base.splice(
            0,
            7,
            ...blendFrame(mobile, frames.desk, state.progress * 2),
          );
        }
        base[0] += state.dx;
        base[1] += state.dy;
        const target = stopPose || base,
          t = state.amount;
        const flight = route === "lens" || returning;
        const u = returning ? 1 - t : t;
        const pose = from
          ? flight
            ? telescopePath(returning ? target : from, u, w, h)
            : crossing(from, target, t)
          : base;
        const iris = flight ? Math.min(1, Math.max(0, (u - 0.905) / 0.092)) : 0;
        // Conceal the change between cutaway and the enclosed room.
        const veil =
          from && (from[2] > 14 || target[2] > 14)
            ? Math.max(0, 1 - Math.abs(pose[2] - 10) / 2.45)
            : 0;
        const time = reduce.matches ? 0 : performance.now() / 1000;
        const radius = flight ? lensRadius(u, w, h) : 0;
        const movement = engine.movements(
          time,
          events,
          flags,
          reduce.matches,
          new Date(),
          canvas.dataset.engine === "webgl" ? 30 : 12,
        );
        engine.render({
          pose,
          w,
          h,
          moving,
          movement,
          idle,
          finish,
          revision,
          generation: finishId,
          iris,
          veil,
          time,
          covered:
            flags.drapes && (reduce.matches || time - events.drapes > 1.25),
          radius,
        });
      }
      function render(_time, delta = 16.67) {
        if (
          !engine ||
          document.hidden ||
          (story && parent.hasAttribute("data-asleep"))
        )
          return;
        if (engine.blocked()) return;
        const now = performance.now();
        // Integrate once per frame, even on high-rate mice. A short time
        // constant keeps the lens independent of monitor refresh rate.
        if (
          story &&
          canvas.dataset.engine === "webgl" &&
          (aimX !== state.dx || aimY !== state.dy) &&
          hero?.getAttribute("data-paused") !== "true"
        ) {
          const amount = 1 - Math.exp(-Math.min(60, delta) / 126);
          const settle = (a, b) =>
            Math.abs(b - a) < 0.00025 ? b : a + (b - a) * amount;
          state.dx = settle(state.dx, aimX);
          state.dy = settle(state.dy, aimY);
          invalidate();
        }
        if (!dirty) {
          if (reduce.matches || !settled || roomRoot?.dataset.open === "true")
            return;
          if (
            story &&
            (state.progress >= 1 ||
              hero?.getAttribute("data-paused") === "true")
          )
            return;
          const resting =
            engine.low && !engine.windowVisible() && now >= activeUntil;
          const cadence = canvas.dataset.engine === "webgl" ? 33 : 81;
          if (now - lastAmbient < (resting ? 122 : cadence)) return;
          lastAmbient = now;
          compose(false, true);
          return;
        }
        if (!story && canvas.dataset.engine === "cpu" && now - lastAmbient < 16)
          return;
        lastAmbient = now;
        dirty = false;
        settled = false;
        compose(true);
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          settled = true;
          compose(false);
        }, 135);
      }
      function pointer(e) {
        if (
          reduce.matches ||
          e.pointerType === "touch" ||
          travel?.isActive() ||
          drag?.isDragging
        )
          return;
        aimX = clamp(e.clientX / w - 0.5, 0.5) * 0.42;
        aimY = clamp(e.clientY / h - 0.5, 0.5) * 0.2;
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
        if (
          !live ||
          !engine ||
          travel?.isActive() ||
          drag?.isDragging ||
          roomRoot?.dataset.open === "true"
        )
          return;
        const pt = engine.pick(pointerX, pointerY);
        highlight(selected(pt) || identify(pt));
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
          story &&
          canvas.dataset.engine !== "cpu" &&
          state.progress < 1 &&
          hero?.getAttribute("data-paused") !== "true"
        )
          pointer(e);
      }
      function leave() {
        aimX = aimY = 0;
        cancelAnimationFrame(hoverJob);
        hoverJob = 0;
        highlight(null);
      }
      const passive = { passive: true, signal: abort.signal };
      window.addEventListener("pointermove", hover, passive);
      document.documentElement.addEventListener("pointerleave", leave, passive);
      window.addEventListener("blur", leave, passive);
      const preference = () => {
        aimX = aimY = state.dx = state.dy = 0;
        if (reduce.matches) {
          spinTween?.kill();
          travel?.progress(1);
        }
        watch?.refresh();
        schedule();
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
          const asleep = top >= y[2];
          if (parent.hasAttribute("data-asleep") !== asleep) {
            parent.toggleAttribute("data-asleep", asleep);
            if (!asleep) schedule();
          }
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
        // A hand gesture rotates the lens around the viewer's head. Yaw is
        // continuous across north, so a swipe can pass through any number of turns.
        const ctl = () => roomRoot?.dataset.open !== "true";
        let gesture = null;
        const spin = { yaw: 0, pitch: 0 };
        function clean() {
          highlight(null);
          route = "";
          returning = false;
          clearTimeout(timeout);
          spinTween?.kill();
          travel?.kill();
          clearTimeout(finishTimer);
          endCamera = null;
          finishId++;
          from = stopPose = null;
        }
        function apply() {
          baseLook = turn(baseLook, spin.yaw, clamp(spin.pitch, 1.19));
          invalidate();
        }
        function startSpin() {
          const cur = latest || baseLook;
          clean();
          open.current?.(null);
          if (station === "room" && !focusId) {
            station = "desk";
            baseLook = view(station, w, h);
          } else baseLook = cur.slice();
          saved = null;
          focusId = "";
          [spin.yaw, spin.pitch] = angles(baseLook);
        }
        function begin(e) {
          if (!e.isPrimary || e.button !== 0 || !ctl()) return;
          const marker = e.target.closest(".room-pins button");
          if (!marker && !parent.contains(e.target)) return;
          spinTween?.kill();
          gesture = {
            x: e.clientX,
            y: e.clientY,
            at: e.timeStamp,
            id: e.pointerId,
            marker,
            dx: 0,
            dy: 0,
          };
          if (!marker) parent.setPointerCapture(e.pointerId);
        }
        function move(e) {
          if (!gesture || e.pointerId !== gesture.id) return;
          const x = e.clientX - gesture.x,
            y = e.clientY - gesture.y;
          if (!drag.isDragging) {
            if (Math.hypot(x, y) < 5) return;
            drag.isDragging = true;
            // A tap belongs to the button. Only capture a marker gesture
            // on the canvas once it crosses the panning threshold.
            if (gesture.marker) parent.setPointerCapture(e.pointerId);
            startSpin();
            parent.classList.add("handling");
          }
          const dt = Math.max(8, e.timeStamp - gesture.at);
          const speed = 2.36 / Math.max(Math.min(1000, w), 415);
          const dx = -x * speed,
            dy = y * speed * 0.75;
          gesture.dx = gesture.dx * 0.4 + (dx / dt) * 0.6;
          gesture.dy = gesture.dy * 0.4 + (dy / dt) * 0.6;
          gesture.x = e.clientX;
          gesture.y = e.clientY;
          gesture.at = e.timeStamp;
          spin.yaw += dx;
          spin.pitch = clamp(spin.pitch + dy, 1.19);
          apply();
        }
        function end(e) {
          if (e.type === "lostpointercapture" && e.target !== parent) return;
          if (!gesture || e.pointerId !== gesture.id) return;
          const g = gesture,
            dragged = drag.isDragging;
          drag.isDragging = false;
          gesture = null;
          parent.classList.remove("handling");
          if (e.type !== "pointerup" || !ctl()) return;
          if (!dragged) {
            if (g.marker) return;
            if (!engine || travel?.isActive()) return;
            const hit = engine.pick(e.clientX, e.clientY);
            const id = selected(hit) || identify(hit);
            if (objects.some((o) => o.id === id)) open.current?.(id);
          } else if (!reduce.matches && e.timeStamp - g.at < 90) {
            spinTween = gsap.to(spin, {
              yaw: spin.yaw + clamp(g.dx * 106, 0.73),
              pitch: clamp(spin.pitch + clamp(g.dy * 85, 0.34), 1.19),
              duration: 0.41,
              ease: "power3.out",
              onUpdate: apply,
            });
          }
        }
        function rotate(dx, dy) {
          if (!ctl()) return;
          if (!spinTween?.isActive() || from || focusId) startSpin();
          const dest = spinTween?.isActive() ? spinTween.vars : spin;
          spinTween?.kill();
          spinTween = gsap.to(spin, {
            yaw: Number(dest.yaw) + dx,
            pitch: clamp(Number(dest.pitch) + dy, 1.19),
            duration: reduce.matches ? 0 : 0.31,
            ease: "power2.out",
            onUpdate: apply,
          });
        }
        function key(e) {
          if (
            !ctl() ||
            e.metaKey ||
            e.altKey ||
            e.ctrlKey ||
            e.target?.closest?.(
              "input, textarea, select, [contenteditable], .artifact-note, dialog",
            )
          )
            return;
          const pair = {
            ArrowLeft: [-0.29, 0],
            ArrowRight: [0.29, 0],
            ArrowDown: [0, -0.18],
            ArrowUp: [0, 0.18],
          }[e.key];
          if (pair) {
            e.preventDefault();
            rotate(pair[0], pair[1]);
          }
        }
        window.addEventListener("keydown", key, { signal: abort.signal });
        const room = parent.closest(".room");
        for (const [n, fn] of Object.entries({
          pointerdown: begin,
          pointermove: move,
          pointerup: end,
          pointercancel: end,
          lostpointercapture: end,
        })) {
          room.addEventListener(n, fn, { signal: abort.signal });
        }
        const look = Observer.create({
          target: room,
          type: "wheel",
          onChange: (observer, dx, dy) => {
            if (
              observer.event instanceof WheelEvent &&
              (observer.event.ctrlKey ||
                observer.event.target?.closest?.(
                  ".artifact-note, dialog, [data-lenis-prevent]",
                ))
            )
              return;
            rotate(
              clamp((Math.abs(dx) > Math.abs(dy) ? dx : dy) * 0.002, 0.38),
              0,
            );
          },
        });
        function fly(id, close = false, done = null) {
          const start = latest || baseLook;
          const reverse = id === "back" && focusId === "lens" && !from;
          clean();
          route = id;
          returning = reverse;
          if (close && !focusId) {
            saved = (latest || baseLook).slice();
            savedStation = station;
          }
          if (!close) station = id;
          focusId = close ? id : "";
          baseLook =
            id === "back" && saved
              ? saved.slice()
              : view(id === "back" ? "desk" : id, w, h, close);
          if (id === "back") station = saved ? savedStation : "desk";
          if (!close) saved = null;
          const target = baseLook;
          stopPose = target;
          from = start;
          state.amount = 0;
          endCamera = done;
          const token = finishId;
          travel = gsap.to(state, {
            amount: 1,
            duration: reduce.matches
              ? 0
              : id === "lens"
                ? 2.38
                : returning
                  ? 1.47
                  : id === "inside"
                    ? 1.65
                    : id === "room" || start[2] > 14
                      ? 1.24
                      : close
                        ? 0.94
                        : 1.05,
            ease: id === "lens" || returning ? "none" : "power2.inOut",
            onUpdate: invalidate,
            onComplete: () => {
              returning = false;
              from = stopPose = null;
              clearTimeout(timeout);
              dirty = false;
              settled = true;
              if (engine) compose(false, false, token);
              if (done && endCamera) {
                if (!engine || reduce.matches) {
                  endCamera = null;
                  done();
                } else
                  finishTimer = setTimeout(() => {
                    if (live && token === finishId && endCamera) {
                      endCamera = null;
                      done();
                    }
                  }, 480);
              }
            },
          });
        }
        const refreshLight = async (day) => {
          lightDay = day;
          if (!engine) return true;
          const applied = await engine.setLight(day);
          if (live && applied) {
            revision++;
            invalidate();
          }
          return applied;
        };
        onController({
          focus: fly,
          refresh: invalidate,
          light: refreshLight,
          act(id) {
            const stamp = performance.now();
            activeUntil = stamp + 4000;
            const now = stamp / 1000;
            if (id === "drapes") {
              flags.pull = curtainMotion(
                reduce.matches ? Infinity : now - events.drapes,
                flags.drapes,
                flags.pull,
              );
            }
            events[id] = now;
            if (id in flags) flags[id] = !flags[id];
            invalidate();
          },
        });
        abort.signal.addEventListener("abort", () => {
          look.kill();
          spinTween?.kill();
        });
      }
      function showPoster() {
        if (!live) return;
        gsap.ticker.remove(render);
        engine?.dispose();
        engine = null;
        canvas.dataset.engine = "poster";
        monitor.hidden = true;
        if (pins?.current)
          for (const pin of pins.current.children) pin.hidden = true;
        highlight(null);
      }
      async function start() {
        try {
          const { createRenderer } = await import("./renderer");
          if (!live) return;
          engine = await createRenderer(
            canvas,
            abort.signal,
            present,
            !story,
            isCurrent,
            showPoster,
          );
          if (!live) return engine?.dispose();
          if (lightDay)
            void engine
              .setLight(true)
              .then(invalidate)
              .catch(() => {});
          gsap.ticker.add(render);
          if (!story || !document.hidden) {
            dirty = false;
            compose(false);
          }
        } catch {
          showPoster();
        }
      }
      // Keep the poster and ambient CSS until someone starts exploring.
      // The explicit room starts at once, including in reduced-motion mode.
      function schedule() {
        if (!requested || started || pending || (story && dormant())) return;
        if (!story) {
          started = true;
          void start();
          return;
        }
        pending = true;
        const boot = () => {
          pending = false;
          if (!live || dormant()) return;
          started = true;
          void start();
        };
        frameJob = requestAnimationFrame(() => {
          if (window.requestIdleCallback)
            idle = window.requestIdleCallback(boot, { timeout: 1500 });
          else frameJob = requestAnimationFrame(boot);
        });
      }
      if (story) {
        const explore = () => {
          requested = true;
          schedule();
        };
        for (const event of [
          "pointerdown",
          "pointermove",
          "wheel",
          "scroll",
          "keydown",
        ])
          window.addEventListener(event, explore, { ...passive, once: true });
        document.addEventListener("visibilitychange", schedule, passive);
      }
      schedule();
      return () => {
        live = false;
        cancelAnimationFrame(frameJob);
        if (idle) window.cancelIdleCallback(idle);
        clearTimeout(finishTimer);
        abort.abort();
        clearTimeout(timeout);
        cancelAnimationFrame(hoverJob);
        gsap.killTweensOf(state);
        reduce.removeEventListener("change", preference);
        observer.disconnect();
        gsap.ticker.remove(render);
        watch?.kill();
        travel?.kill();

        engine?.dispose();
        onController?.(null);
      };
    },
    { dependencies: [story], revertOnUpdate: true },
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
      {!story && <div className="sky-orb" aria-hidden="true" />}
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
      {!story && <div className="eyepiece" aria-hidden="true" />}
    </div>
  );
}
