// A small stage behind the glass. The old artwork supplies only the distant
// sky. Water, mountains, rooflines, train and birds have separate depths.
const TAU = Math.PI * 2;
const mod = (n, d) => ((n % d) + d) % d;
const limit = (n) => Math.max(-1, Math.min(1, n));
function seed(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function layer(w, h) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el;
}
function shape(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}
function fade(c, from, to, colors) {
  const g = c.createLinearGradient(0, from, 0, to);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function hills(day, near) {
  const layerCanvas = layer(1320, 310),
    c = layerCanvas.getContext("2d"),
    random = seed(near ? 127 : 1002);
  const edge = [0, 310];
  for (let i = 0; i <= 1320; i += 3) {
    const y = near ? 122 : 113;
    edge.push(
      i,
      y +
        (near ? 29 : 44) * Math.sin(i * 0.008 + Number(near) * 4) +
        Math.sin(i * 0.028) * 9 +
        Math.cos(i * 0.012) * 16 +
        random() * 6,
    );
  }
  edge.push(1320, 310);
  const fills = day
    ? near
      ? ["#6684a9", "#b5c5c4"]
      : ["#8ca4c5", "#f9c7c6"]
    : near
      ? ["#3b3566", "#97638a"]
      : ["#726396", "#fc976c"];
  shape(c, fade(c, 58, 198, fills), edge);
  for (let i = 0; i < 550; i++) {
    const x = random() * 1320;
    const y = edge[1 + 2 * Math.floor(x / 3)] + random() * 42 + 6;
    c.fillStyle = day ? "#fff5db66" : "#ffd08aa8";
    c.fillRect(x, y, 1 + random() * 1.8, 1.5);
  }
  return layerCanvas;
}
function town(day) {
  const el = layer(1460, 230),
    c = el.getContext("2d"),
    r = seed(89);
  const shade = day ? "#37546b" : "#161839",
    roof = day ? "#60404d" : "#231d45";
  for (let row = 0; row < 3; row++) {
    for (let x = -5; x < 1460;) {
      const w = 200 / (9 - row * 2) + r() * 18,
        y =
          73 +
          row * 38 -
          r() * (row === 0 ? 67 : 48) +
          Math.cos(x * 0.013) * 20;
      c.fillStyle = day
        ? ["#7b8a9c", "#576481", "#455473"][row]
        : ["#50416a", "#302853", shade][row];
      c.fillRect(x, y, w, 230);
      c.fillStyle = day ? "#ffcc96" : "#ae6272";
      c.fillRect(x, y, w, 3);
      if (r() < 0.55) {
        c.fillStyle = shade;
        c.fillRect(x + w * 0.3, y - 16, 3, 17);
        shape(c, roof, [
          x - 5,
          y,
          x + w * 0.29,
          y - 10,
          x + w * 0.87,
          y - 10,
          x + w + 4,
          y,
        ]);
        c.fillStyle = day ? "#e7825e" : "#fd956d";
        c.fillRect(x + w * 0.29, y - 10, w * 0.58, 1);
      }
      for (let u = x + 4; u < x + w - 3; u += 8)
        for (let v = y + 6; v < y + 43; v += 10) {
          c.fillStyle =
            r() < (day ? 0.23 : 0.63)
              ? r() > 0.51
                ? "#ffe4a5"
                : "#ffaf66"
              : shade;
          c.fillRect(u, v, 3 + r() * 2, 4);
        }
      x += w + 2;
    }
  }
  for (let x = 35; x < 1460; x += 252) {
    const y = 30 + r() * 40;
    c.fillStyle = shade;
    c.fillRect(x, y, 4, 230);
    c.fillRect(x - 19, y + 11, 42, 4);
    c.strokeStyle = shade;
    c.lineWidth = 1.4;
    for (let d = 0; d < 2; d++) {
      c.beginPath();
      c.moveTo(x, y + d * 9);
      c.quadraticCurveTo(x + 112, y + 68 + d * 9, x + 252, y + d * 9);
      c.stroke();
    }
  }
  return el;
}
export function panorama(source, day, low, software = false) {
  const w = low ? 512 : 1024,
    h = Math.round(w * 0.6),
    out = layer(w, h);
  const c = out.getContext("2d", {
    alpha: false,
    willReadFrequently: software,
  });
  const back = hills(day, false),
    front = hills(day, true),
    houses = town(day);
  const r = seed(263),
    lights = Array.from({ length: 155 }, () => [
      r() * 1100,
      r() * 300,
      r() * 6.28,
    ]);
  let last = -1,
    lastX = NaN,
    lastY = NaN;
  function draw(pose, time, side) {
    const sign = side ? -1 : 1;
    const x = limit((pose[0] + (side ? 3.61 : 0.25)) / 5) * sign,
      y = limit((pose[1] - 3.3) / 4);
    const tick = Math.floor(time * (software ? 8 : 15));
    if (
      last === tick &&
      Math.abs(x - lastX) < 0.017 &&
      Math.abs(y - lastY) < 0.017
    )
      return false;
    last = tick;
    lastX = x;
    lastY = y;
    c.setTransform(w / 1000, 0, 0, h / 600, 0, 0);
    const drift = Math.sin(time * 0.08) * 23;
    const horizon = 343 + y * 26;
    c.drawImage(
      source,
      source.width * (day ? 0.08 : 0.18),
      0,
      source.width * (day ? 0.85 : 0.78),
      source.height * (day ? 0.52 : 0.55),
      -52 + x * 6 + drift,
      -24 + y * 8,
      1120,
      455,
    );
    const sun = day ? 717 : 634;
    const glow = c.createRadialGradient(sun, 278, 1, sun, 278, 215);
    glow.addColorStop(0, day ? "#fff5c6b0" : "#ffbb8c60");
    glow.addColorStop(1, "#fca37600");
    c.fillStyle = glow;
    c.fillRect(0, 0, 1000, 424);
    if (!day) {
      for (const [a, b, p] of lights) {
        c.fillStyle =
          "rgba(255,242,222," + (0.55 + 0.44 * Math.cos(time * 1.51 + p)) + ")";
        c.fillRect(a + drift, b, 1.6, 1.6);
      }
      const t = mod(time, 9);
      if (t < 1.13) {
        c.strokeStyle =
          "rgba(255,245,234," + Math.sin((t / 1.13) * Math.PI) + ")";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(800 - t * 261, 34 + t * 127);
        c.lineTo(744 - t * 261, 61 + t * 127);
        c.stroke();
      }
    }
    c.drawImage(back, -136 + x * 23, horizon - 186);
    c.drawImage(front, -160 + x * 52, horizon - 143);
    c.fillStyle = fade(
      c,
      horizon,
      525,
      day
        ? ["#c7e4eb", "#4488b2", "#244361"]
        : ["#bc839d", "#585084", "#1c2856"],
    );
    c.fillRect(0, horizon, 1000, 600);
    for (const [a, b, p] of lights) {
      const fy = horizon + b * 0.54;
      c.fillStyle =
        Math.abs(a - sun) < 100 ? "#ffe2a4cf" : day ? "#ffffffa1" : "#bfcafb91";
      c.fillRect(
        a + Math.cos(time + p) * 9,
        fy,
        3 + 16 * (0.5 + 0.5 * Math.sin(p + time)),
        1.7,
      );
    }
    const bridge = horizon + 85 - y * 14,
      offset = x * 98;
    c.fillStyle = day ? "#42566e" : "#282345";
    for (let v = -100; v < 1110; v += 78) c.fillRect(offset + v, bridge, 5, 90);
    c.fillRect(0, bridge, 1000, 6);
    const train = mod(time * 44 + offset, 1490) - 364;
    for (let i = 0; i < 5; i++) {
      const tx = train + i * 68;
      c.fillStyle = day ? "#faf2d1" : "#a26879";
      c.fillRect(tx, bridge - 16, 66, 16);
      c.fillStyle = "#ec7048";
      c.fillRect(tx, bridge - 5, 66, 3);
      c.fillStyle = day ? "#497898" : "#ffeb9a";
      for (let u = 4; u < 64; u += 10) c.fillRect(tx + u, bridge - 13, 7, 6);
      // The train and its interrupted reflection share the near parallax
      // layer. Keep the ripples behind the rooftops and under the bridge.
      c.fillStyle = day ? "#fff7d84d" : "#ffd5928c";
      for (let j = 0; j < 7; j++) {
        const phase = j * 1.61 + time * 2.4 + i;
        c.fillRect(
          tx + j * 9 + Math.sin(phase) * 3,
          bridge + 11 + (j % 3) * 3,
          6 + 4 * Math.cos(phase),
          1.4,
        );
      }
    }
    c.drawImage(houses, -240 + x * 165, bridge + 12 - y * 24);
    for (let i = 0; i < 5; i++) {
      const bx = mod(time * 26 + i * 24, 1240) - 105,
        by = 216 + Math.sin(0.74 * time + i) * 6 - Math.abs(2 - i) * 11;
      const flap = 4 * Math.sin(time * 5 + i);
      c.beginPath();
      c.moveTo(bx - 6, by + flap);
      c.lineTo(bx, by + 2);
      c.lineTo(bx + 6, by + flap);
      c.strokeStyle = day ? "#333657" : "#161634";
      c.lineWidth = 1.8;
      c.stroke();
    }
    return true;
  }
  return { out, draw };
}
