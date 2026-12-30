// Window coordinates sampled from the coastline. The near roofline moves
// faster than the sky; the lower left of the original print contains a
// second telescope and stays outside the viewing aperture.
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
      0.622 +
      (u - 0.5) * (0.59 + zoom * 0.042) +
      slide * 0.05 * parallax +
      wind * sky;
    out[i + 1] =
      0.54 + (v - 0.5) * (0.68 + zoom * 0.065) + rise * 0.072 * parallax;
  }
}
