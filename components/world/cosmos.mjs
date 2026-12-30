import { bodies, coordinates, projectOrbit } from "./astronomy.mjs";
const PI = Math.PI,
  TAU = 2 * PI;
const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const lerp = (a, b, u) => a + (b - a) * u;
function random(seed) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function bitmap(w, h = w) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas;
}
function circle(c, x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = col;
  c.fill();
}
function glow(c, x, y, r, color, power) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(0.28, color + "82");
  g.addColorStop(1, color + "00");
  c.save();
  c.globalAlpha *= power;
  circle(c, x, y, r, g);
  c.restore();
}
function placeholder(color) {
  const image = bitmap(64),
    c = image.getContext("2d");
  const g = c.createRadialGradient(23, 19, 0, 32, 32, 33);
  g.addColorStop(0, "#ffefd1");
  g.addColorStop(0.42, color);
  g.addColorStop(1, "#241e42");
  circle(c, 32, 32, 32, g);
  return image;
}
function stars(low) {
  const w = low ? 940 : 1660,
    h = Math.round(w * 0.75),
    sky = bitmap(w, h);
  const c = sky.getContext("2d"),
    r = random(9015);
  c.fillStyle = "#080a1c";
  c.fillRect(0, 0, w, h);
  glow(c, 0.25 * w, 0.32 * h, 0.47 * w, "#534695", 0.55);
  glow(c, 0.76 * w, 0.47 * h, 0.36 * w, "#78366e", 0.37);
  glow(c, 0.47 * w, 0.75 * h, 0.41 * w, "#283477", 0.42);
  for (let i = 0; i < (low ? 1750 : 4800); i++) {
    const x = r() * w,
      y = r() * h,
      size = (r() ** 6 * w) / 1200 + 0.25;
    c.globalAlpha = 0.26 + r() * 0.69;
    if (i % 45 === 0)
      glow(c, x, y, size * 6 + 3, i % 2 ? "#ffcda2" : "#afbaff", 0.75);
    c.fillStyle = i % 4 ? "#f6f3ff" : "#ffd5a6";
    c.fillRect(x, y, size, size);
    if (i % 131 === 0) {
      c.fillRect(x - 4, y, 9, 0.85);
      c.fillRect(x, y - 4, 0.85, 9);
    }
  }
  return sky;
}
function spiral(low) {
  const n = low ? 610 : 1152,
    out = bitmap(n);
  const c = out.getContext("2d"),
    r = random(334);
  c.translate(n * 0.5, n * 0.5);
  glow(c, 0, 0, n * 0.48, "#8469e2", 0.35);
  const colors = ["#9bcfff", "#d1b3f2", "#fff0d8", "#ff9383"];
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < (low ? 7000 : 19000); i++) {
    const t = r() ** 1.32,
      radius = 0.405 * t * n;
    const angle = t * 5.2 + ((i % 3) * TAU) / 3 + (r() + r() - 1) * (0.84 + t);
    const x = radius * Math.cos(angle),
      y = radius * Math.sin(angle),
      color = colors[i % 4];
    c.globalAlpha = (1 - t * 0.73) * (0.16 + r() * 0.62);
    if (i % 11 === 0) glow(c, x, y, r() * 0.043 * n, color, 0.24);
    const size = ((0.38 + r() ** 4 * 2.6) * n) / 930;
    c.fillStyle = color;
    c.fillRect(x, y, size, size);
  }
  c.globalAlpha = 1;
  glow(c, 0, 0, n * 0.145, "#ff9676", 0.83);
  glow(c, 0, 0, n * 0.065, "#ffebbc", 0.94);
  glow(c, 0, 0, n * 0.026, "#ffffff", 1);
  return out;
}
function drawRings(c, r, front) {
  c.save();
  c.rotate(-0.35);
  for (const [s, width, color] of [
    [1.39, 0.21, "#eab975b4"],
    [1.64, 0.19, "#ffdfb4dd"],
    [1.84, 0.08, "#fff5d888"],
    [2, 0.026, "#fde4b977"],
  ]) {
    c.beginPath();
    c.ellipse(
      0,
      0,
      Number(s) * r,
      Number(s) * r * 0.29,
      0,
      front ? 0 : PI,
      front ? PI : TAU,
    );
    c.strokeStyle = color;
    c.lineWidth = Number(width) * r;
    c.stroke();
  }
  c.restore();
}
// A single CPU/GPU-composited canvas shares the room's memory budget. Screen
// stamps are cached so we never need a second WebGL context or texture set.
export function openSky(canvas, onPick) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const low =
    matchMedia("(pointer:coarse), (max-width:760px)").matches ||
    (navigator.hardwareConcurrency || 8) < 5;
  const maps = bodies.map(({ color }) => placeholder(color)),
    sky = stars(low),
    arms = spiral(low);
  const points = random(842),
    belt = Array.from({ length: low ? 120 : 370 }, () => [
      5.74 + points() * 0.44,
      points() * TAU,
      points() * 0.22 - 0.11,
      points() + 0.25,
    ]);
  const trails = Array.from({ length: low ? 85 : 190 }, () => [
    points() * TAU,
    points(),
    points() + 0.5,
  ]);
  let w = 0,
    h = 0,
    scale = 1,
    follow = -1,
    theta = 0,
    tilt = canvas.clientWidth < canvas.clientHeight ? 0.89 : 0.48,
    heading = 0,
    pitch = tilt;
  let target = -1,
    f = 0,
    last = 0,
    t = 0,
    enter = 0,
    paused = false,
    budget = low ? 520000 : 1640000;
  let hits = [],
    drag = null,
    focus = 0,
    disposed = false;
  const launch = () => {
    if (!f && !paused && !document.hidden) f = requestAnimationFrame(loop);
  };
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    scale = Math.min(
      window.devicePixelRatio || 1,
      low ? 1.22 : 1.65,
      Math.sqrt(budget / Math.max(1, w * h)),
    );
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    launch();
  }
  function loop(now) {
    f = 0;
    if (paused || document.hidden || !w || !h) return;
    if (
      !reduced.matches &&
      now - last <
        (!drag && (focus === 0 || focus === 1) && enter === 1
          ? low
            ? 40
            : 28
          : 13)
    ) {
      launch();
      return;
    }
    const dt = Math.min(0.055, (now - last) / 1000);
    last = now;
    if (reduced.matches) {
      enter = 1;
      theta = heading;
      tilt = pitch;
      t = 0;
    } else {
      enter = clamp(enter + dt * 0.9);
      t += dt;
      theta = lerp(theta, heading, 1 - Math.exp(-16 * dt));
      tilt = lerp(tilt, pitch, 1 - Math.exp(-16 * dt));
    }
    if (follow !== target) {
      focus = reduced.matches ? 0 : clamp(focus - dt * 3.4);
      if (!focus) {
        follow = target;
      }
    }
    if (follow === target && follow !== -1) {
      focus = reduced.matches ? 1 : clamp(focus + dt * 1.75);
    }
    draw();
    if (
      !reduced.matches &&
      (focus !== 1 ||
        follow === bodies.length ||
        drag ||
        Math.abs(heading - theta) > 0.001 ||
        Math.abs(pitch - tilt) > 0.001 ||
        enter < 1)
    )
      launch();
  }
  function draw() {
    const c = ctx,
      compact = w < 665 && h > w,
      small = h < 510;
    const cx = w * 0.5,
      cy = h * (compact ? 0.44 : 0.48);
    const progress = focus * focus * (3 - 2 * focus),
      distant = follow === bodies.length;
    const warp = (1 - enter) ** 3;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.globalAlpha = 1;
    const bg = Math.max(w * 1.13, h * 1.5) * (1 + warp * 1.6);
    c.drawImage(
      sky,
      cx - bg * 0.5 + Math.sin(theta) * w * 0.048,
      h / 2 - bg * 0.375 + (tilt - 0.5) * h * 0.09,
      bg,
      bg * 0.75,
    );
    const side = compact ? 0.76 : 0.83;
    const gx = lerp(
      w * side + Math.sin(theta * 0.5) * w * 0.07,
      cx,
      distant ? progress : 0,
    );
    const gy = lerp(h * (compact ? 0.24 : 0.229), cy, distant ? progress : 0);
    const diameter = lerp(
      Math.min(w * 0.36, h * 0.54),
      Math.min(w * 1.18, h * 1.04),
      distant ? progress : 0,
    );
    c.save();
    c.translate(gx, gy);
    c.rotate(-0.42);
    c.scale(
      1,
      clamp(
        0.36 + (tilt - 0.5) * 0.53 + (distant ? progress * 0.14 : 0),
        0.12,
        1,
      ),
    );
    c.rotate(theta * 0.8 + t * 0.019);
    c.globalAlpha = enter * (distant ? 1 : 0.81);
    c.drawImage(arms, -diameter / 2, -diameter / 2, diameter, diameter);
    c.restore();
    const scene = coordinates(t, theta, tilt);
    const main = follow >= 0 && !distant ? scene[follow] : null;
    const base = Math.min(
        w / 27.1,
        h / (small ? 26 : compact ? 20 : 21),
        (h * 0.33) / (Math.sin(tilt) * 13 + 1),
      ),
      max = Math.min(w, h);
    const unit = base * (1 - warp * 0.93);
    const dest = (follow === 6 ? 0.153 : 0.222) * max;
    const zoom = main ? lerp(1, dest / (unit * main.r), progress) : 1;
    const layer = (1 - progress) ** 2 * enter;
    const centerX = cx - (main ? main.x * unit * zoom * progress : 0),
      centerY = cy - (main ? main.y * unit * zoom * progress : 0);
    const factor = unit * zoom;
    hits = [];
    if (layer > 0.004) {
      c.save();
      c.translate(centerX, centerY);
      c.lineWidth = 0.87;
      for (const b of bodies.slice(1)) {
        c.globalAlpha = layer * (compact ? 0.46 : 0.32);
        c.strokeStyle = "#d6d5fe";
        c.beginPath();
        for (let a = 0; a <= 84; a++) {
          const p = projectOrbit(b.distance, (a * TAU) / 84, tilt);
          c.lineTo(p.x * factor, p.y * factor);
        }
        c.closePath();
        c.stroke();
      }
      c.globalAlpha = 0.56 * layer;
      c.fillStyle = "#f5cfaf";
      for (const [r, a, y, s] of belt) {
        const p = projectOrbit(r, a + t * 0.053 + theta, tilt, y);
        c.fillRect(p.x * factor, p.y * factor, s, s);
      }
      c.restore();
    }
    const labelRects = [];
    scene.sort((a, b) => a.depth - b.depth);
    if (main) scene.push(...scene.splice(scene.indexOf(main), 1));
    for (const p of scene) {
      const chosen = p === main,
        i = p.i,
        b = bodies[i];
      const r = Math.max(p.r * factor, i === 0 ? 11 : i === 1 ? 3.5 : 5);
      const x = chosen
        ? lerp(cx + p.x * unit, cx, progress)
        : centerX + p.x * factor;
      const y = chosen
        ? lerp(cy + p.y * unit, cy, progress)
        : centerY + p.y * factor;
      if (
        !chosen &&
        (layer < 0.01 ||
          x < -2 * r ||
          x > w + 2 * r ||
          y < -2 * r ||
          y > h + 2 * r)
      )
        continue;
      c.save();
      c.translate(x, y);
      if (chosen)
        c.rotate(progress * (0.2 * Math.sin(theta) + 0.42 * (tilt - 0.54)));
      c.globalAlpha = chosen ? 1 : layer;
      glow(c, 0, 0, r * (i === 0 ? 3 : 1.45), b.color, i === 0 ? 0.8 : 0.37);
      if (i === 6) drawRings(c, r, false);
      c.drawImage(maps[i], -r, -r, r * 2, r * 2);
      if (i === 6) drawRings(c, r, true);
      if (!chosen && (!compact || i === 0 || i > 4) && !small && layer > 0.36) {
        c.font = (compact ? "10" : "12") + "px system-ui";
        c.textAlign = "center";
        const ty = y + r + 16;
        const left = x - c.measureText(b.name).width * 0.5 - 3;
        if (
          !labelRects.some(
            ([l, right, top]) =>
              Math.abs(top - ty) < 16 && left < right && x * 2 - left > l,
          ) &&
          left > 0 &&
          x * 2 - left < w
        ) {
          labelRects.push([left, x * 2 - left, ty]);
          c.fillStyle = "#f9eddc";
          c.fillText(b.name, 0, r + 16);
        }
      }
      c.restore();
      if (focus < 0.3) hits.push({ x, y, r: Math.max(14, r + 7), i });
    }
    if (focus < 0.3)
      hits.push({ x: gx, y: gy, r: diameter * 0.17, i: bodies.length });
    if (warp > 0.002) {
      c.lineCap = "round";
      c.lineWidth = 1.3;
      c.strokeStyle = "#ffebda";
      for (const [a, z, s] of trails) {
        const radius = (0.025 + z * (1.3 - warp)) * Math.max(w, h);
        const x = Math.cos(a) * radius,
          y = Math.sin(a) * radius;
        c.globalAlpha = Math.min(1, warp * 4) * s;
        c.beginPath();
        c.moveTo(cx + x, cy + y);
        c.lineTo(cx + x * (1 + warp), cy + y * (1 + warp));
        c.stroke();
      }
      c.globalAlpha = warp;
      glow(c, cx, cy, max * 0.92, "#ffdeb6", 0.9);
    }
    c.globalAlpha = 1;
  }
  function down(e) {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {
      x: e.clientX,
      y: e.clientY,
      a: heading,
      b: pitch,
      id: e.pointerId,
      moved: false,
    };
    launch();
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    heading = drag.a + (dx * 5) / w;
    pitch = clamp(drag.b + (dy * 2.7) / h, 0.1, 1.37);
    launch();
  }
  function up(e) {
    if (drag?.id !== e.pointerId) return;
    if (!drag.moved && e.type === "pointerup") {
      const match = hits
        .map((p) => ({ ...p, d: Math.hypot(p.x - e.clientX, p.y - e.clientY) }))
        .filter((p) => p.d < p.r)
        .sort((a, b) => a.d - b.d)[0];
      if (match) onPick(match.i);
      else if (target >= 0) onPick(-1);
    }
    drag = null;
  }
  function wheel(e) {
    e.preventDefault();
    heading += clamp(e.deltaX + e.deltaY, -90, 90) * 0.002;
    launch();
  }
  function resume() {
    last = 0;
    launch();
  }
  // URL assets are fetched only while the telescope is open. Keep a painted
  // sphere if a file is missing or an older browser cannot decode it.
  const textures = bodies.map(({ name }, i) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (disposed) return;
      const n = low ? 280 : 540;
      maps[i].width = maps[i].height = n;
      maps[i].getContext("2d").drawImage(image, 0, 0, n, n);
      launch();
    };
    image.src = "/planets/" + name.toLowerCase() + ".webp";
    return image;
  });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  reduced.addEventListener("change", resume);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("wheel", wheel, { passive: false });
  resize();
  return {
    select(i) {
      target = i;
      launch();
    },
    pause(value) {
      paused = value;
      if (!paused) resume();
    },
    dispose() {
      paused = true;
      cancelAnimationFrame(f);
      ro.disconnect();
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
      disposed = true;
      for (const img of textures) img.onload = null;
      for (const m of [...maps, sky, arms, canvas])
        if (m) m.width = m.height = 1;
    },
  };
}
