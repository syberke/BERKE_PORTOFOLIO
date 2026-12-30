import sharp from "sharp";
import { bodies } from "../../components/world/astronomy.mjs";
const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
function random(seed) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
// Cache a lit spherical surface once per world. All bands, craters and
// shorelines are projected from longitude/latitude on the visible hemisphere.
function globe(i, n) {
  const color = bodies[i].color;
  const rgb = [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16));
  const d = new Uint8ClampedArray(n * n * 4);
  const rng = random(888 + i);
  const rock = i === 1 || i === 4;
  const craters = Array.from({ length: 22 }, () => [
    rng() * 2 - 1,
    rng() * 2 - 1,
    0.02 + rng() ** 4 * 0.12,
  ]);
  for (let b = 0; b < n; b++)
    for (let a = 0; a < n; a++) {
      const x = ((a + 0.5) * 2) / n - 1,
        y = ((b + 0.5) * 2) / n - 1;
      if (x * x + y * y > 1) continue;
      const z = Math.sqrt(1 - x * x - y * y);
      const u = Math.atan2(x, z),
        v = Math.asin(y);
      const noise = rng() - 0.5;
      const wav =
        Math.sin(11 * u + 7 * v) +
        Math.sin(17 * v - 4 * u) +
        Math.cos(21 * u + 9 * v) +
        Math.sin(43 * u - 38 * v) * 0.4;
      const lat = v + 0.014 * wav;
      let [r, g, blue] = rgb;
      let m = 1 + noise * 0.065;
      if (i === 0) {
        m +=
          0.095 * wav +
          0.088 * Math.sin(u * 80 + wav * 5) * Math.sin(v * 46 + u);
        g = 123 + 103 * z;
        blue = 45 + 75 * z;
      } else if (rock) {
        m += wav * 0.072 + noise * 0.14;
        for (const [cx, cy, cr] of craters) {
          const dd = ((cx - x) ** 2 + (cy - y) ** 2) / (cr * cr);
          if (dd < 0.84) m *= 0.74 + (0.32 * (cy - y)) / cr;
          else if (dd < 1.15) m *= 1.18;
        }
        if (i === 4 && Math.abs(lat) > 1.17) {
          r = g = blue = 241;
        }
      } else if (i === 3) {
        const land =
          Math.sin(4 * u - 2 * v) +
          Math.cos(6 * v + 2 * u) +
          Math.sin(6 * u + 3 * v) +
          wav * 0.39 +
          noise * 0.3;
        if (land > 0.44) {
          r = 86 + land * 22;
          g = 157 + land * 16;
          blue = 116;
        } else {
          r = 38;
          g = 111 + land * 11;
          blue = 204;
        }
        if (
          Math.sin(v * 21 + u * 5 + wav * 1.5) +
            noise +
            Math.sin(v * 39 + u * 14) >
            1.1 ||
          Math.abs(lat) > 1.07
        ) {
          r = 222;
          g = 243;
          blue = 255;
        }
        m += wav * 0.045;
      } else {
        const streak =
          Math.sin(lat * 26 + u * 0.8) * 0.11 +
          Math.cos(lat * 61) * 0.052 +
          Math.sin(lat * 130) * 0.028;
        m +=
          streak * (i === 7 ? 0.23 : i === 8 ? 0.55 : 1) +
          Math.sin(v * 11) * 0.056;
        if (i === 5) {
          const storm = ((x + 0.3) / 0.22) ** 2 + ((y - 0.31) / 0.102) ** 2;
          if (storm < 1.48) {
            r = 239;
            g = 134 + storm * 48;
            blue = 105 + storm * 30;
          } else if (Math.cos(lat * 17) > 0.1) {
            r = 255;
            g = 229;
            blue = 198;
          }
        }
      }
      const edge = (1 - z) ** 3;
      const light =
        i === 0
          ? 1
          : 0.105 + 0.99 * clamp(0.61 * z - 0.65 * x - 0.46 * y) ** 0.67;
      const idx = (b * n + a) * 4;
      d[idx] = r * m * light + edge * 50;
      d[idx + 1] = g * m * light + edge * 66;
      d[idx + 2] = blue * m * light + (i ? 24 : 0) + edge * 114;
      d[idx + 3] = 255 * clamp((1 - Math.hypot(x, y)) * n * 0.5);
    }
  return Buffer.from(d.buffer);
}

// Bake only the sphere texture. Orbits, depth sorting and ring geometry run at display time.
for (const [i, body] of bodies.entries()) {
  const n = 540;
  const raw = globe(i, n);
  await sharp(raw, { raw: { width: n, height: n, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 92 })
    .toFile("public/planets/" + body.name.toLowerCase() + ".webp");
}
