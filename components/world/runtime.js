import { WebGLRenderer } from "three";
import { start, nearby, advance, stops, clamp } from "./walk.mjs";
import { diorama } from "./scene.mjs";
import { raster } from "./raster.mjs";

function surface(host, scene, camera) {
  let canvas,
    gl,
    draw,
    previous = "",
    software = false;
  function configure() {
    previous = "";
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    /** @type {WebGLContextAttributes} */
    const options = {
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    };
    const context = software ? null : canvas.getContext("webgl2", options);
    if (context) {
      try {
        gl = new WebGLRenderer({ ...options, canvas, context });
        gl.setClearColor(0x000000, 0);
        canvas.addEventListener("webglcontextlost", fallback);
        draw = () => gl.render(scene, camera);
      } catch {
        software = true;
        configure();
        return;
      }
    }
    host.replaceChildren(canvas);
    host.dataset.renderer = gl ? "WebGL" : "Software";
  }
  function fallback() {
    gl?.dispose();
    gl = null;
    software = true;
    configure();
  }
  configure();
  return {
    render(w, h, moving) {
      const ratio = gl
        ? Math.min(1.65, devicePixelRatio, Math.sqrt(3100000 / (w * h)))
        : Math.min(
            1.6,
            devicePixelRatio,
            Math.sqrt((moving ? 465000 : 970000) / (w * h)),
          );
      const width = Math.max(1, Math.round(w * ratio)),
        height = Math.max(1, Math.round(h * ratio));
      if (previous !== width + "x" + height) {
        previous = width + "x" + height;
        if (gl) gl.setSize(width, height, false);
        else {
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d", { alpha: true });
          const buffer = ctx.createImageData(width, height);
          const paint = raster(
            width,
            height,
            new Uint32Array(buffer.data.buffer),
          );
          draw = () => {
            paint(scene, camera);
            ctx.putImageData(buffer, 0, 0);
          };
        }
      }
      draw();
    },
    get fast() {
      return !!gl;
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", fallback);
      gl?.dispose();
      gl?.forceContextLoss();
      canvas.remove();
    },
  };
}

export function runWorld(host, sky, markers, onNear, onRead) {
  const game = diorama(),
    output = surface(host, game.scene, game.camera);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let reduce = motion.matches;
  let player = start(),
    hero = 0,
    playing = false,
    paused = false,
    lastNear = -1;
  let elapsed = 0,
    progress = 0,
    previousTime = 0,
    raf = 0,
    dirty = true;
  let stickX = 0,
    stickZ = 0,
    drag = null;
  let width = 1,
    height = 1;
  const buttons = new Set();
  function clear() {
    stickX = 0;
    stickZ = 0;
    drag = null;
    buttons.clear();
  }
  function read(n) {
    if (n === -1 || paused || !playing) return;
    player.target = -1;
    clear();
    paused = true;
    onRead(n);
  }
  function travel(n) {
    if (!playing || n < 0 || n >= stops.length) return;
    clear();
    paused = false;
    dirty = true;
    previousTime = performance.now();
    if (reduce || n === nearby(player)) {
      player.x = stops[n].x;
      player.z = stops[n].z;
      player.yaw = 0;
      dirty = true;
      read(n);
    } else {
      player.target = n;
    }
  }
  function input(e) {
    if (!playing || paused || e.altKey || e.metaKey || e.ctrlKey) return;
    const key = e.key.toLowerCase();
    if (e.type === "keyup") {
      buttons.delete(key);
      return;
    }
    if (key === "e" && !e.repeat) {
      read(nearby(player));
      return;
    }
    if (key === "r" && !e.repeat) {
      reset();
      return;
    }
    if (key >= "1" && key <= "4" && key.length === 1 && !e.repeat) {
      travel(Number(key) - 1);
      return;
    }
    if (
      ![
        "w",
        "a",
        "s",
        "d",
        "q",
        "f",
        "arrowleft",
        "arrowright",
        "arrowup",
        "arrowdown",
      ].includes(key)
    )
      return;
    e.preventDefault();
    buttons.add(key);
  }
  function reset() {
    clear();
    player = start();
    player.angle = Math.PI;
    dirty = true;
  }
  function pickup(e) {
    if (!playing || paused) return;
    host.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, id: e.pointerId };
  }
  function turn(e) {
    if (!drag || e.pointerId !== drag.id) return;
    player.yaw -= (e.clientX - drag.x) * 0.006;
    drag.x = e.clientX;
    dirty = true;
  }
  const release = () => {
    drag = null;
  };
  const zoom = () => {
    width = host.clientWidth || 1;
    height = host.clientHeight || 1;
    dirty = true;
  };
  const visible = () => {
    previousTime = 0;
    clear();
    dirty = true;
  };
  const preference = () => {
    reduce = motion.matches;
    dirty = true;
  };
  const observer = new ResizeObserver(zoom);
  observer.observe(host);
  zoom();
  window.addEventListener("keydown", input);
  window.addEventListener("keyup", input);
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", visible);
  motion.addEventListener("change", preference);
  host.addEventListener("pointerdown", pickup);
  host.addEventListener("pointermove", turn);
  host.addEventListener("lostpointercapture", release);
  function mark(n) {
    const label = markers.children[n];
    if (!label) return;
    const compact = width / height < 0.88 || width < 660;
    const point = playing
      ? compact
        ? [0, 0]
        : game.pin(n, width, height)
      : null;
    label.hidden = !point;
    if (compact) label.style.transform = "";
    else if (point)
      label.style.transform =
        "translate(" +
        point[0] +
        "px," +
        point[1] +
        "px) translate(-50%,-100%)";
  }
  const held = (a, b = "") => Number(buttons.has(a) || buttons.has(b));
  function draw(now) {
    raf = requestAnimationFrame(draw);
    if (document.hidden || (paused && !dirty)) return;
    const delta = previousTime ? now - previousTime : 16;
    if (!dirty && delta < (output.fast ? 15.1 : 31.4)) return;
    const dt = clamp(delta / 1000, 0, player.target === -1 ? 0.135 : 0.68);
    previousTime = now;
    const dx = stickX + held("d", "arrowright") - held("a", "arrowleft");
    const dz = stickZ + held("s", "arrowdown") - held("w", "arrowup");
    const orbit = held("q") - held("f");
    if (
      !dirty &&
      reduce &&
      !dx &&
      !dz &&
      !orbit &&
      player.speed < 0.001 &&
      player.target === -1
    )
      return;
    if (!reduce && !paused) elapsed += dt;
    if (playing && !paused) {
      if (player.target !== -1) {
        const diff = Math.atan2(-Math.sin(player.yaw), Math.cos(player.yaw));
        player.yaw += diff * (1 - Math.exp(-4 * dt));
      } else player.yaw += orbit * 1.865 * dt;
      const arrived = advance(player, dt, dx, dz);
      if (arrived !== -1) read(arrived);
    }
    const next = nearby(player);
    if (next !== lastNear) {
      lastNear = next;
      onNear(next);
    }
    const destination = playing ? 1 : 0;
    progress = reduce
      ? destination
      : progress + (destination - progress) * (1 - Math.exp(-6 * dt));
    if (Math.abs(progress - destination) < 0.001) progress = destination;
    const { skyWidth, skyLeft, skyTop } = game.compose(
      player,
      hero,
      progress,
      width,
      height,
      elapsed,
    );
    sky.style.width = skyWidth + "px";
    sky.style.transform = "translate3d(" + skyLeft + "px," + skyTop + "px,0)";
    output.render(
      width,
      height,
      player.target !== -1 || player.speed > 0.1 || !!orbit || !!drag,
    );
    for (let i = 0; i < stops.length; i++) mark(i);
    dirty = false;
  }
  draw(performance.now());
  return {
    pick(n) {
      hero = n;
      dirty = true;
    },
    play(value) {
      clear();
      playing = value;
      paused = false;
      player = start();
      dirty = true;
      if (value) player.angle = Math.PI;
    },
    steer(x, z) {
      stickX = x;
      stickZ = z;
    },
    visit: travel,
    reset,
    pause(value) {
      paused = value;
      clear();
      dirty = true;
      previousTime = performance.now();
    },
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("keydown", input);
      window.removeEventListener("keyup", input);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", visible);
      motion.removeEventListener("change", preference);
      host.removeEventListener("pointerdown", pickup);
      host.removeEventListener("pointermove", turn);
      host.removeEventListener("lostpointercapture", release);
      game.dispose();
      output.dispose();
    },
  };
}
