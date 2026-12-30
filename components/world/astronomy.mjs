// Educational model. Visual radii, eccentricities, distances and speeds are
// compressed for legibility. The orbital plane is XZ, +Y points north.
export const bodies = [
  [
    "Sun",
    "#ffb661",
    0,
    1.16,
    0,
    0,
    "The star at the heart of the solar system. Light from the Sun takes about eight minutes to reach Earth.",
  ],
  [
    "Mercury",
    "#c7b1a3",
    2.04,
    0.27,
    2.91,
    0.162,
    "The smallest planet has the shortest year. Mercury travels around the Sun in just 88 Earth days.",
  ],
  [
    "Venus",
    "#ffbd75",
    3.08,
    0.39,
    -0.72,
    0.131,
    "Venus spins so slowly that a single rotation takes longer than its trip around the Sun.",
  ],
  [
    "Earth",
    "#5cb7f8",
    4.18,
    0.44,
    0.69,
    0.107,
    "Our home is a rocky world with one moon. Oceans cover about 71 percent of its surface.",
  ],
  [
    "Mars",
    "#ed7448",
    5.14,
    0.33,
    -2.35,
    0.086,
    "Iron minerals in the dust give Mars its rusty colour. Its moons are named Phobos and Deimos.",
  ],
  [
    "Jupiter",
    "#f4bc91",
    7.04,
    0.93,
    0.19,
    0.046,
    "The largest planet is a gas giant. The Great Red Spot in its clouds is a storm larger than Earth.",
  ],
  [
    "Saturn",
    "#f6d69a",
    8.93,
    0.76,
    2.73,
    0.034,
    "Saturn’s rings contain countless pieces of ice, dust and rock. Some are as small as grains of sand.",
  ],
  [
    "Uranus",
    "#8de7df",
    10.48,
    0.57,
    -2.03,
    0.025,
    "Uranus rolls around the Sun on its side. Its spin axis is tilted by about 98 degrees.",
  ],
  [
    "Neptune",
    "#637cf4",
    11.92,
    0.53,
    -0.56,
    0.018,
    "The outermost planet takes about 165 Earth years to circle the Sun. Winds here can exceed 2,000 km/h.",
  ],
].map(([name, color, distance, radius, start, speed, info]) => ({
  name: String(name),
  color: String(color),
  distance: Number(distance),
  radius: Number(radius),
  start: Number(start),
  speed: Number(speed),
  info: String(info),
  source: "https://science.nasa.gov/" + String(name).toLowerCase() + "/facts/",
}));
export const galaxy = {
  name: "Andromeda",
  color: "#e5c7ff",
  info: "A spiral galaxy beyond our own Milky Way. We see it as it looked about 2.5 million years ago, when its light began the journey to Earth.",
  source:
    "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/",
};
export function projectOrbit(radius, angle, tilt, y = 0) {
  const x = Math.cos(angle) * radius,
    z = Math.sin(angle) * radius;
  const depth = z * Math.cos(tilt) + y * Math.sin(tilt),
    scale = 40 / (40 - depth);
  return {
    x: x * scale,
    y: (z * Math.sin(tilt) - y * Math.cos(tilt)) * scale,
    depth,
    scale,
  };
}
export function coordinates(t, heading, tilt) {
  return bodies.map(({ distance, radius, start, speed }, i) => {
    const point = projectOrbit(distance, start + heading + t * speed, tilt);
    return { ...point, r: point.scale * radius, i };
  });
}
