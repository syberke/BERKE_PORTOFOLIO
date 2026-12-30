// Shared pose math for the Story timeline and the 3D room. Keep this module
// independent of Three so the poster can load before the renderer.
export const frames = {
  room: [8.4, 15.6, 23.6, -0.9, 0.69, 4.22, 30.87],
  desk: [0, 4.63, 9.52, 0, 2.82, 0, 10.29],
  disk: [-3.035, 4.52, 4.97, -4.04, 1.58, 0.933, 3.56],
  cat: [4.263, 2.789, 11.32, 3.43, 1.36, 6.281, 5.74],
  lounge: [1.262, 4.885, 9.672, -5.333, 1.717, 5.492, 10.87],
  coffee: [-0.078, 3.086, 10.323, -2.87, 0.491, 5.843, 4.898],
  floor: [-0.721, 4.841, 6.003, -6.211, 3.42, 1.797, 5.179],
  seat: [1.711, 3.51, 8.487, -1.479, 1.311, 2.87, 6.28],
  fan: [4.367, 4.481, 5.829, 6.795, 4.194, -0.417, 6.989],
  deck: [5.519, 3.12, 8.01, 6.785, 0.829, 3.25, 5.65],
  garden: [3.334, 3.67, 13.651, 6.76, 1.212, 8.469, 5.751],
  inside: [0, 2.88, 2.88, 0, 2.88, 0.463, 1.831],
  record: [1.5, 4.461, 3.88, 2.614, 4.782, -0.794, 3.9],
  entrance: [-4.03, 3.73, 6.42, -1.64, 2.7, -0.04, 8.75],
  console: [-3.83, 3.74, 3.67, -2.71, 1.72, 0.68, 3.53],
  terminal: [0, 2.935, 3.72, 0, 2.876, 0.45, 2.34],
  shelves: [2.13, 3.83, 5.92, 3.388, 3.55, -0.74, 5.89],
  window: [-1.48, 3.28, 5.56, -3.51, 3.964, -0.677, 5.92],
  phone: [3.15, 3.54, 4.99, 3.06, 1.981, 0.37, 4.98],
  portrait: [1.28, 4.2, 3.37, 0.833, 4.548, -1.3, 3.75],
  table: [-0.86, 6.832, 4.324, 0, 1.812, 0.644, 6.02],
};
// Convert authored camera width to visible height. Clamp the height ratio
// for the tour so narrow and panoramic displays retain the scene composition.
export const heightFactor = (aspect) =>
  Math.max(0.5 / 1.58, Math.min(1.32 / 1.58, 1 / aspect));

export function focusPose(name, w, h) {
  const pose = frames[name].slice();
  if (name === "inside") {
    // The last shot must fit inside the CRT on both axes. Invert the same
    // clamp used by position() to keep a small overscan at every aspect ratio.
    const aspect = w / h;
    pose[6] = Math.min(1.246, 1.79 / aspect) / heightFactor(aspect);
  }
  return pose;
}
export const blendFrame = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Reconstruct the screen plane in homogeneous CSS coordinates. Its lower-right
// corner tracks the CRT even during an oblique camera move. See room.py.
export function screenMatrix(pin) {
  const a = pin([-0.941, 3.535, 0.463]),
    b = pin([0.941, 3.535, 0.463]),
    c = pin([-0.941, 2.224, 0.463]);
  if (Math.min(a[3], b[3], c[3]) < 0.08) return null;
  const column = (end, length) => [
    (end[0] * end[3] - a[0] * a[3]) / length,
    (end[1] * end[3] - a[1] * a[3]) / length,
    0,
    (end[3] - a[3]) / length,
  ];
  return [
    ...column(b, 600),
    ...column(c, 418),
    0,
    0,
    1,
    0,
    a[0] * a[3],
    a[1] * a[3],
    0,
    a[3],
  ];
}
