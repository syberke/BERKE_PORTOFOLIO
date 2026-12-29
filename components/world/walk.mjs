export const cast = [
  {
    name: "Aki",
    hair: "#35263a",
    accent: "#ff5028",
    coat: "#fff4d9",
    shade: "#27395b",
    eyes: "#bc6734",
  },
  {
    name: "Mio",
    hair: "#693958",
    accent: "#00c6bf",
    coat: "#5287e1",
    shade: "#303665",
    eyes: "#3894b6",
  },
  {
    name: "Ren",
    hair: "#392939",
    accent: "#ffb62b",
    coat: "#275969",
    shade: "#232c46",
    eyes: "#349080",
  },
];
export const stops = [
  { name: "About", station: "Lookout", x: 5.8, z: -3.45, height: 2.12 },
  {
    name: "Projects",
    station: "Ticket office",
    x: -5.5,
    z: -3.4,
    height: 3.68,
  },
  { name: "Journey", station: "Station clock", x: -6.7, z: 2.18, height: 3.18 },
  { name: "Contact", station: "Post box", x: 6.76, z: 2.02, height: 1.92 },
];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
export const start = () => ({
  x: 0,
  z: 4.64,
  angle: -0.19,
  yaw: 0,
  phase: 0,
  speed: 0,
  target: -1,
});
export function nearby(p) {
  return stops.findIndex((s) => Math.hypot(s.x - p.x, s.z - p.z) < 1.49);
}
export function move(p, dt, dx, dz) {
  const target = stops[p.target];
  let vx = dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw),
    vz = dz * Math.cos(p.yaw) - dx * Math.sin(p.yaw);
  if (dx || dz) p.target = -1;
  else if (target) {
    vx = target.x - p.x;
    vz = target.z - p.z;
    // Approach the two near-side stops via the central aisle.
    for (const post of stops.slice(2)) {
      const z = post.z - 1.24;
      if ((p.z - z) * (target.z - z) < 0 && Math.abs(p.x - post.x) < 1.08) {
        vx = post.x - Math.sign(post.x) * 1.18 - p.x;
        vz = 0;
        break;
      }
    }
  }
  const distance = Math.hypot(vx, vz);
  const arrive =
    target &&
    !dx &&
    !dz &&
    distance < 0.15 &&
    Math.hypot(target.x - p.x, target.z - p.z) < 0.15;
  const travel = arrive
    ? 0
    : Math.min(distance, dt * (p.target === -1 ? 4.95 : 7.25));
  if (travel > 0) {
    const x = p.x + (vx / distance) * travel,
      z = p.z + (vz / distance) * travel;
    p.x = clamp(x, -9, 9);
    p.z = clamp(z, -4.36, 6.8);
    // Slide along the ticket counter, station clock, benches and mailbox.
    if (
      p.z < -3.92 &&
      ((p.x < -3.1 && p.x > -7.9) || (p.x > 4.08 && p.x < 7.63))
    )
      p.z = -3.92;
    for (const stop of stops.slice(2)) {
      const dX = p.x - stop.x,
        dZ = p.z - stop.z + 1.24;
      const d = Math.hypot(dX, dZ) || 0.001;
      if (d < 0.77) {
        p.x = stop.x + (dX * 0.77) / d;
        p.z = stop.z - 1.24 + (dZ * 0.77) / d;
      }
    }
    const diff = Math.atan2(vx, vz) - p.angle;
    p.angle +=
      Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-16 * dt));
    p.phase += travel * 2.65;
  }
  p.speed += ((travel > 0 ? 1 : 0) - p.speed) * (1 - Math.exp(-15 * dt));
  if (arrive) {
    const n = p.target;
    p.target = -1;
    return n;
  }
  return -1;
}
// Split slow frames into collision-safe steps. A busy renderer should not
// stretch an automatic walk to many times its intended duration.
export function advance(p, dt, dx, dz) {
  const count = Math.max(1, Math.ceil(dt * 60));
  for (let i = 0; i < count; i++) {
    const arrival = move(p, dt / count, dx, dz);
    if (arrival !== -1) return arrival;
  }
  return -1;
}
