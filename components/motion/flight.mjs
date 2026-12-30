export const clip = (n) => Math.max(0, Math.min(1, n));
export function smooth(n) {
  const t = clip(n);
  return t * t * (3 - 2 * t);
}

export const wrap = (index, count) => ((index % count) + count) % count;

// Keep vertical swipes and diagonal scrolls native, including pinch zoom.
export function swipeStep(dx, dy) {
  return Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.4) ? -Math.sign(dx) : 0;
}

// Measure the image inside its contain box, not the letterboxed viewport.
export function focusTransform(source, target, ratio) {
  const width = Math.min(target.width, target.height * ratio);
  const scale = Math.min(source.width, source.height * ratio) / width;
  return {
    x: source.left - target.left + (source.width - target.width) / 2,
    y: source.top - target.top + (source.height - target.height) / 2,
    scale,
  };
}

// One scroll unit per exposure. Fly between the prints, stop briefly
// head-on at each one, then pull the entire cloud into a contact sheet.
export function printPose(
  i,
  travel,
  count,
  portrait,
  reduce,
  sheetScale = portrait ? 0.49 : 0.51,
) {
  const end = smooth(travel - count);
  const d = i + 1 - Math.min(travel, count);
  const a = i * 2.4 + 0.46;
  const side = Math.cos(a);
  const lift = Math.sin(a);
  const spread = smooth(Math.abs(d) * 1.45);
  const ahead = d > 0;
  const cols = portrait ? 2 : 3;
  const rows = Math.ceil(count / cols);
  const row = Math.floor(i / cols);
  const across = Math.min(count - row * cols, cols);
  const x = ((i % cols) - (across - 1) / 2) * (portrait ? 44 : 27);
  const y = (row - (rows - 1) / 2) * Math.min(portrait ? 19 : 28, 58 / rows);
  const mix = (a, b) => a + (b - a) * end;
  const z = -d * (ahead ? 240 : 290);
  const t = reduce ? 0 : spread;
  return {
    x: mix(side * t * 25, x),
    y: mix(lift * t * 28, y),
    z: mix(reduce ? 0 : z, 0),
    roll: mix(side * t * 4, (i % 2 ? 1 : -1) * 2),
    yaw: mix(-side * t * 14, 0),
    scale: mix(1 - 0.18 * t, sheetScale),
    opacity: mix(
      reduce
        ? Number(Math.abs(d) < 0.5 || d === 0.5)
        : clip((3.65 - d) * 0.6) *
            clip((d + 0.87) * 2.65) *
            (1 - 0.42 * spread) *
            smooth(travel * 2.5),
      1,
    ),
  };
}
// Coordinates are in fractions of the stage. Each band is one step farther
// down the optical axis. Logarithmic spacing gives even apparent motion
// through the perspective divide, regardless of the screen's dimensions.
export function tunnelPose(index, travel, count, width, height, ratio = 4 / 3) {
  const portrait = height > width;
  const perspective = Math.max(width, height) * 1.12;
  // Wrap *slots*, not images, so an uneven collection also loops cleanly.
  const firstSlot = Math.ceil((travel - 4.8) / 4) * 4;
  const lap = Math.ceil((firstSlot - index) / count);
  const slot = index + lap * count;
  const lane = wrap(slot, 8);
  const band = Math.floor(slot / 4);
  const depth =
    band - travel / 4 + [0, 0.12, 0.02, 0.15, 0.13, 0.07, 0.12, 0.02][lane];
  const cx = portrait ? 0.254 : 0.326;
  const cy = height > width * 1.75 ? 0.334 : portrait ? 0.307 : 0.25;
  const edgeX = portrait ? 0.45 : 0.388,
    edgeY = portrait ? 0.37 : 0.447;
  const [x, y] = [
    [-cx, -cy],
    [cx, cy],
    [cx, -cy],
    [-cx, cy],
    [-edgeX, 0],
    [edgeX, 0],
    [0, -edgeY],
    [0, edgeY],
  ][lane];
  const twist = Math.sin(band * 1.4 + travel * 0.16) * 0.041;
  // Keep the outside edges in frame when each band reaches the foreground.
  // A long panorama can take more space, a portrait is limited by height.
  const size = [1, 0.96, 0.86, 0.91, 0.88, 0.94, 0.82, 0.92][lane];
  const span = Math.min(
    width * (portrait ? 0.414 : 0.27) * Math.min(1.13, Math.sqrt(ratio * 0.75)),
    height * (portrait ? 0.243 : 0.347) * ratio,
  );
  const z = perspective * (1 - Math.pow(1.64, depth));
  // Recycle only after the outgoing photo has vanished. Deep items are
  // culled altogether rather than compositing a stack of tiny surfaces.
  const opacity =
    smooth((depth + 0.84) / 0.44) *
    (1 - smooth((depth - 2.35) / 1.45) * 0.94) *
    smooth((3.75 - depth) / 0.5);
  return {
    width: span * size,
    x: (x - y * twist) * width,
    y: (y + x * twist) * height,
    z,
    perspective,
    yaw: -x * (portrait ? 29 : 44),
    pitch: y * 26,
    roll: [-6, -5, 5, 5, 3, -3, -2, 2][lane] + twist * 65,
    depth,
    opacity,
  };
}
