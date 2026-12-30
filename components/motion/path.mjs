// Screen-space waypoints. Store each stop with its scroll position in pixels,
// then interpolate on scroll so a reverse gesture traces the very same route.
export function sample(stops, y) {
  let i = 0;
  while (i < stops.length - 2 && y > stops[i + 1].at) i++;
  const a = stops[i],
    b = stops[i + 1];
  const t = Math.min(1, Math.max(0, (y - a.at) / Math.max(1, b.at - a.at)));
  const ease = t * t * (3 - 2 * t);
  const mix = (x, y) => x + (y - x) * ease;
  return {
    x: mix(a.x, b.x),
    y: mix(a.y, b.y),
    size: mix(a.size, b.size),
    roll: mix(a.roll, b.roll),
    spin: mix(a.spin, b.spin),
  };
}

export function route(doc, viewport) {
  const { w, h, limit } = viewport;
  const small = w < 760;
  const unit = Math.min(w, h);
  const stops = [];
  const at = (scroll, x, y, size, roll, spin) => {
    const last = stops.at(-1)?.at ?? -1;
    const point = Math.max(last + 1, Math.min(limit, scroll));
    stops.push({ at: point, x, y, size, roll, spin });
  };
  const { anchor, atlas, screen, work } = doc;
  const centerSize = Math.min(unit * 0.54, w * (small ? 0.53 : 0.334));
  at(
    0,
    anchor.x + anchor.width / 2,
    anchor.y + anchor.height / 2,
    anchor.width,
    -10,
    0,
  );
  at(atlas.y * 0.49, w * 0.51, h * 0.46, centerSize * 0.86, -26, 3.9);
  at(atlas.y, w * 0.5, screen.height * 0.54, centerSize, -9, 5.95);
  at(
    atlas.bottom - screen.height,
    w * 0.5,
    screen.height * 0.54,
    centerSize,
    9,
    6.61,
  );
  // Close the camera inside the lens at the end of Studio files.
  // A long stationary tail keeps direct links and reverse scroll identical.
  at(work.y - screen.height * 0.37, w * 0.5, h * 0.34, 0, 22, 7.6);
  at(limit, w * 0.5, h * 0.34, 0, 22, 7.6);
  return stops;
}
