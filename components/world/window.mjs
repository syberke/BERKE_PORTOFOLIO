// A critically damped draw cord. Carry both position and velocity through
// a second pull, even if the previous gesture hasn't finished yet.
export function curtainMotion(age, closed, start = null) {
  const target = Number(!!closed);
  if (!Number.isFinite(age) || age >= 1.8)
    return { position: target, velocity: 0 };
  const t = Math.max(0, age);
  const delta = (start?.position ?? 1 - target) - target;
  const speed = start?.velocity ?? 0;
  const rate = 6.25;
  const k = speed + rate * delta;
  const decay = Math.exp(-rate * t);
  return {
    position: target + (delta + k * t) * decay,
    velocity: (speed - rate * k * t) * decay,
  };
}

// Move the nearer shoreline faster than the hills. Leave a small overscan
// margin at the edges of the animated panorama.
export function vistaOffsets(pose, rear, time) {
  const [x, y, z] = pose;
  const slide = Math.tanh((x + (rear ? 0 : 3.61)) * 0.25) * (rear ? 1 : -1);
  const rise = Math.tanh((y - 3.3) * 0.48);
  const zoom = Math.tanh(((rear ? 9.95 - z : z + 1.37) - 5) * 0.2);
  return [slide, rise, zoom, Math.sin(time * 0.089) * 0.009];
}
export function vistaUV(uv, out, offset) {
  const [slide, rise, zoom, wind] = offset;
  for (let i = 0; i < uv.length; i += 2) {
    const u = uv[i],
      v = uv[i + 1];
    const sky = Math.max(0, (v - 0.3) / 0.7);
    const parallax = 1 - 0.39 * sky;
    out[i] =
      0.5 +
      (u - 0.5) * (0.83 + zoom * 0.035) +
      slide * 0.05 * parallax +
      wind * sky;
    out[i + 1] =
      0.5 + (v - 0.5) * (0.85 + zoom * 0.03) + rise * 0.045 * parallax;
  }
}
