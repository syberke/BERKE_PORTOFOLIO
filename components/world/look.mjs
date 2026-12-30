import { frames, focusPose } from "./projection.mjs";
import { objects } from "./objects.mjs";
const tau = Math.PI * 2;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export const shortest = (x) => Math.atan2(Math.sin(x), Math.cos(x));
export const compass = (yaw) => Math.round((((yaw / tau) % 1) + 1) * 360) % 360;
/** @type {[string,string,number[]][]} */
export const stations = [
  ["desk", "Desk", [0.58, 3.58, 7.21, 0, 2.82, 0.24, 65]],
  ["sofa", "Sofa", [-0.96, 3.04, 5.146, -6.75, 1.48, 5.96, 73]],
  ["sky", "Window", [-0.52, 3.28, 3.25, -0.3, 3.4, 9.77, 66]],
  ["cat", "Cat", [1.39, 2.31, 9.43, 3.43, 1.61, 6.19, 55]],
  ["records", "Stereo", [1.067, 3.813, 4.99, 6.93, 2.67, 2.37, 70]],
];
export const vistaObjects = [
  {
    id: "scope",
    label: "Telescope",
    at: [0.714, 3.04, 8.164],
    box: [0.956, 1.46, 0.819],
  },
  {
    id: "orbits",
    label: "Planets",
    at: [-2.94, 5.96, 7.623],
    box: [1.68, 1.37, 1.58],
  },
  {
    id: "drapes",
    label: "Curtains",
    at: [-5.06, 3.42, 9.43],
    box: [0.98, 3.32, 0.31],
  },
  {
    id: "radio",
    label: "Radio",
    at: [7.13, 1.876, 5.06],
    box: [1.02, 0.71, 0.94],
  },
  {
    id: "rocket",
    label: "Rocket",
    at: [7.52, 2.36, 6.87],
    box: [0.594, 1.16, 0.611],
  },
  {
    id: "gallery",
    label: "Photo wall",
    at: [6.34, 4.36, 9.83],
    box: [1.26, 1.66, 0.36],
  },
];
const details = {
  sofa: [-2.062, 2.31, 6.242, -6.573, 1.04, 6.002, 56],
  chair: [1.036, 2.903, 5.472, -1.58, 1.459, 3.269, 65],
  light: [-4.084, 3.522, 4.313, -6.64, 3.642, 1.91, 57],
  lamp: [-1.411, 3.466, 2.574, -2.59, 3.098, -0.132, 49],
  rain: [-2.785, 4.33, 3.13, -3.76, 4.048, -1.24, 58],
  plant: [-3.09, 2.878, 1.88, -4.394, 2.35, -0.776, 47],
  clock: [4.9, 5.1, 1.604, 6.903, 5.6, -1.127, 49],
  fan: [4.914, 3.437, 3.106, 6.942, 3.386, 0.27, 52],
  deck: [4.978, 3.037, 4.896, 6.89, 1.45, 3.13, 52],
  palm: [4.03, 2.451, 6.55, 6.94, 0.998, 8.168, 67],
  cup: [-1.15, 1.79, 7.123, -2.52, 0.89, 5.776, 43],
  cat: [2.83, 1.89, 8.935, 3.43, 1.59, 6.38, 68],
  mail: [1.25, 2.936, 3.4, 2.815, 2.06, 0.503, 47],
  journey: [1.34, 3.95, 2.009, 2.41, 3.525, -0.918, 42],
  awards: [2.711, 3.779, 2.371, 3.504, 3.56, -0.76, 41],
  profile: [0.438, 4.573, 1.58, 0.928, 4.72, -1.422, 44],
  reel: [2.106, 4.834, 1.614, 2.54, 4.91, -0.818, 44],
  skills: [-0.25, 2.761, 2.431, -0.262, 1.546, 0.958, 49],
  projects: [-3.244, 2.783, 2.299, -4.14, 1.669, 0.881, 43],
  game: [-2.585, 2.724, 3.198, -2.887, 1.962, 0.608, 46],
  scope: [-0.952, 3.447, 5.111, 0.649, 2.952, 8.27, 57],
  gallery: [4.292, 3.94, 6.791, 6.31, 4.32, 9.886, 59],
  orbits: [-1.824, 4.604, 4.489, -2.96, 5.469, 7.57, 62],
  drapes: [-0.41, 3.2, 2.49, -0.28, 3.39, 9.72, 65],
  rocket: [5.22, 2.873, 5.779, 7.53, 2.622, 6.82, 52],
  radio: [4.899, 2.384, 5.446, 7.075, 2.058, 5.079, 44],
};
export const items = [...objects, ...vistaObjects];
export function selected(point) {
  if (!point) return null;
  const part = point.part;
  if (part === "scope") return "scope";
  if (part === "dial") return "radio";
  if (part === "drapeL" || part === "drapeR") return "drapes";
  if (part === "sky") return "drapes";
  if (part === "bay") return "rain";
  return vistaObjects.find((o) =>
    o.at.every((v, i) => Math.abs(point[i] - v) <= o.box[i]),
  )?.id;
}
const factor = (a) => clamp(1 / a, 0.5 / 1.58, 1.32 / 1.58);
const distance = (p) => Math.hypot(p[3] - p[0], p[4] - p[1], p[5] - p[2]);
export function angles(p) {
  return [
    Math.atan2(p[3] - p[0], p[2] - p[5]),
    Math.asin(clamp((p[4] - p[1]) / distance(p), -1, 1)),
  ];
}
export function turn(p, yaw, pitch) {
  const d = distance(p),
    flat = d * Math.cos(pitch);
  return [
    p[0],
    p[1],
    p[2],
    p[0] + flat * Math.sin(yaw),
    p[1] + Math.sin(pitch) * d,
    p[2] - flat * Math.cos(yaw),
    p[6],
  ];
}
// Axis from scripts/studio/vista.py, converted from Blender Z-up.
// Stay in front of the glass and zoom optically for the last few centimetres.
export function ocular(distance, w, h) {
  const length = Math.hypot(0.664, 0.558, 0.499);
  const [x, y, z] = [0.664, 0.558, 0.499].map((n) => n / length);
  const end = [0.714 - 1.73 * x, 3.04 - 1.73 * y, 8.164 - 1.73 * z];
  return [
    end[0] - distance * x,
    end[1] - distance * y,
    end[2] - distance * z,
    ...end,
    Math.min(distance * 0.88, 1.45) / factor(w / h),
  ];
}
export function view(id, w, h, close = false) {
  if (id === "lens" || id === "ocular") return ocular(0.155, w, h);
  if (id === "inside" || id === "room") return focusPose(id, w, h);
  const base = close ? details[id] : stations.find((s) => s[0] === id)?.[2];
  if (!base) return frames.desk.slice();
  const pose = base.slice(),
    aspect = w / h;
  if (id === "drapes" && aspect < 1) {
    pose[0] = -2.55;
    pose[3] = -2.7;
  }
  // Vertical angle for an eye-level lens. Keep phones wide enough to see the chosen object.
  const vertical = clamp(
    pose[6] +
      Math.max(0, 1 - aspect) * (close ? 38 : 42) -
      Math.max(0, aspect - 1.73) * 12,
    32,
    94,
  );
  pose[6] =
    (2 * distance(pose) * Math.tan((vertical * Math.PI) / 360)) /
    factor(aspect);
  return pose;
}
export function approach(a, b, t) {
  if (t <= 0) return a.slice();
  if (t >= 1) return b.slice();
  const [yaw, pitch] = angles(a),
    [nextY, nextP] = angles(b);
  const direction = turn(
    a,
    yaw + shortest(nextY - yaw) * t,
    pitch + (nextP - pitch) * t,
  );
  for (let i = 0; i < 3; i++) {
    direction[i + 3] =
      ((direction[i + 3] - a[i]) / distance(a)) *
      Math.pow(distance(a), 1 - t) *
      Math.pow(distance(b), t);
    direction[i] = a[i] + (b[i] - a[i]) * t;
    direction[i + 3] += direction[i];
  }
  direction[6] = a[6] * Math.pow(b[6] / a[6], t);
  return direction;
}
const smooth = (t) => t * t * (3 - 2 * t);
export function crossing(start, end, t) {
  const pose = approach(start, end, t);
  // Lift the lens through the unoccupied air above the chair and the cat.
  const span = Math.hypot(end[0] - start[0], end[2] - start[2]);
  if (span > 2 && span < 16) {
    const rise = Math.min(1.6, (span - 2) * 0.38) * Math.sin(t * Math.PI) ** 2;
    const lift = Math.max(0, Math.min(4.9 - pose[1], rise));
    pose[1] += lift;
    pose[4] += lift * 0.38;
  }
  return pose;
}
export function telescopePath(start, t, w, h) {
  const station = view("scope", w, h, true);
  if (t < 0.43) return crossing(start, station, smooth(t / 0.43));
  const line = ocular(1.48, w, h);
  if (t < 0.63) return approach(station, line, smooth((t - 0.43) / 0.2));
  const u = smooth((t - 0.63) / 0.37);
  return ocular(1.48 + (0.155 - 1.48) * u, w, h);
}
export function refit(pose, oldAspect, aspect) {
  const fitted = pose.slice();
  fitted[6] *= factor(oldAspect) / factor(aspect);
  return fitted;
}

// The eyepiece has a clear radius of about 0.11 studio units. Reveal the
// approaching sky through that opening, then expand to cover the corners.
export function lensRadius(t, w, h) {
  if (t <= 0.63) return 0;
  const x = Math.min(1, (t - 0.63) / 0.37);
  const u = x * x * (3 - 2 * x);
  const distance = 1.48 + (0.155 - 1.48) * u;
  const glass = (0.11 * h) / (0.88 * distance);
  const start = Math.min(1, x * 5);
  const exit = Math.max(0, (x - 0.46) / 0.54);
  return (
    glass * start * start * (3 - 2 * start) +
    Math.hypot(w, h) * 0.51 * exit ** 3
  );
}
