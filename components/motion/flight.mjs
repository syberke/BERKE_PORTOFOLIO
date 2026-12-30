export const clip = (n) => Math.max(0, Math.min(1, n));
export function smooth(n) {
  const t = clip(n);
  return t * t * (3 - 2 * t);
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
  const z = -d * (ahead ? 465 : 790);
  const t = reduce ? 0 : spread;
  return {
    x: mix(side * t * (ahead ? 58 : 80), x),
    y: mix(lift * t * (ahead ? 49 : 75), y),
    z: mix(reduce ? 0 : z, 0),
    roll: mix(side * t * 14, (i % 2 ? 1 : -1) * 2),
    yaw: mix(-side * t * 38, 0),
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
export function tunnelPose(index, travel, count, width, height) {
  const portrait = height > width;
  const perspective = Math.max(width, height) * 1.12;
  // Wrap *slots*, not images, so an uneven collection also loops cleanly.
  const firstSlot = Math.ceil((travel - 4.8) / 4) * 4;
  const lap = Math.ceil((firstSlot - index) / count);
  const slot = index + lap * count;
  const lane = ((slot % 8) + 8) % 8;
  const band = Math.floor(slot / 4);
  const depth =
    band - travel / 4 + [0, 0.12, 0.02, 0.15, 0.13, 0.07, 0.12, 0.02][lane];
  const cx = portrait ? 0.267 : 0.333;
  const cy = portrait ? 0.319 : 0.251;
  const edgeX = portrait ? 0.504 : 0.405,
    edgeY = portrait ? 0.372 : 0.526;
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
  const twist = Math.sin(band * 1.4 + travel * 0.16) * 0.033;
  const z = perspective * (1 - Math.pow(1.64, depth));
  // Recycle only after the outgoing photo has vanished. Deep items are
  // culled altogether rather than compositing a stack of tiny surfaces.
  const opacity =
    smooth((depth + 0.84) / 0.44) *
    (1 - smooth((depth - 2.35) / 1.45) * 0.94) *
    smooth((3.75 - depth) / 0.5);
  return {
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
