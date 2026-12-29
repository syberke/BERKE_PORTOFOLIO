// All distances are in the 640 by 352 virtual playfield, independent of DPR.
export const fresh = () => ({
  x: 320,
  target: 320,
  score: 0,
  lives: 3,
  time: 30,
  next: 0.08,
  objects: [],
  flash: 0,
  combo: 0,
});
export function step(s, dt, direction, random = Math.random) {
  if (s.time <= 0 || !s.lives) return false;
  s.time = Math.max(0, s.time - dt);
  s.flash = Math.max(0, s.flash - dt);
  if (direction) s.target = s.x + direction * dt * 464;
  s.target = Math.max(30, Math.min(610, s.target));
  s.x += direction
    ? s.target - s.x
    : (s.target - s.x) * (1 - Math.exp(-23 * dt));
  s.next -= dt;
  if (s.next <= 0) {
    const elapsed = 30 - s.time;
    s.objects.push({
      x: 30 + 580 * random(),
      y: -12,
      speed: 125 + elapsed * 4 + random() * 48,
      bad: elapsed > 2 && random() < 0.25,
    });
    s.next = 0.558 - elapsed * 0.0084;
  }
  s.objects = s.objects.filter((o) => {
    o.y += o.speed * dt;
    if (o.y > 287 && o.y < 322 && Math.abs(o.x - s.x) < 37) {
      if (o.bad) {
        s.lives = Math.max(0, s.lives - 1);
        s.flash = 0.19;
        s.combo = 0;
      } else {
        s.combo++;
        s.score += 10 * Math.min(4, 1 + Math.floor(s.combo / 5));
      }
      return false;
    }
    if (o.y > 355 && !o.bad) s.combo = 0;
    return o.y < 355;
  });
  return s.time > 0 && s.lives > 0;
}
// Keep wall time and collisions consistent even when a slow frame covers
// more than one ship height. A hidden tab pauses the clock in Bits.jsx.
export function advance(state, elapsed, direction, random = Math.random) {
  let remaining = Math.min(state.time, Math.max(0, elapsed));
  while (remaining > 0) {
    const dt = Math.min(1 / 60, remaining);
    if (!step(state, dt, direction, random)) return false;
    remaining -= dt;
  }
  if (state.time < 1e-8) state.time = 0;
  return state.time > 0 && state.lives > 0;
}
export function draw(ctx, s) {
  ctx.fillStyle = s.flash > 0 ? "#4d1727" : "#151835";
  ctx.fillRect(0, 0, 640, 352);
  for (let i = 0; i < 122; i++) {
    ctx.fillStyle = ["#3e4368", "#7d7f99", "#454b68", "#9392bb"][i % 4];
    ctx.fillRect(
      (i * 3197) % 640,
      (i * 73 + (30 - s.time) * (6 + (i % 4) * 9)) % 352,
      2,
      2,
    );
  }
  ctx.fillStyle = "#353055";
  ctx.fillRect(0, 331, 640, 21);
  for (let i = 0; i < 30; i++) {
    ctx.fillRect(i * 24, 330 - ((i * 317) % 51), 21, 64);
    ctx.fillStyle = "#694764";
    ctx.fillRect(i * 24 + 4, 323 - ((i * 317) % 51), 4, 5);
    ctx.fillStyle = "#353055";
  }
  function sprite(x, y, rows, colors, unit) {
    rows.forEach((r, i) => {
      for (let j = 0; j < r.length; j++)
        if (r[j] !== ".") {
          ctx.fillStyle = colors[Number(r[j])];
          ctx.fillRect(
            Math.round(x + (j - r.length / 2) * unit),
            Math.round(y + (i - rows.length / 2) * unit),
            unit,
            unit,
          );
        }
    });
  }
  for (const o of s.objects) {
    if (o.bad)
      sprite(
        o.x,
        o.y,
        [
          ".1...1.",
          "..111..",
          ".11111.",
          "1101011",
          "1111111",
          ".1...1.",
          "1.....1",
        ],
        ["#24132a", "#ff5c66"],
        4,
      );
    else
      sprite(
        o.x,
        o.y,
        ["..0..", ".010.", "01110", ".010.", "..0.."],
        ["#51ebd4", "#ebfff1"],
        5,
      );
  }
  sprite(
    s.x,
    308,
    [
      "......1......",
      ".....121.....",
      ".....121.....",
      "..1.11211.1..",
      ".11111211111.",
      "1100111110011",
      "....20302....",
      ".....3.3.....",
    ],
    ["#212950", "#fff2c6", "#62f9e0", "#ff733b"],
    5,
  );
}
