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
