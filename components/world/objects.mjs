import { blendFrame, frames } from "./projection.mjs";

// World positions are in the same coordinates as studio.glb. The bounds also
// let clicks on the actual mesh open a stop, even if its marker is hidden.
export const objects = [
  {
    id: "computer",
    marker: [0.78, 2.347, 0.48],
    label: "Computer",
    at: [0, 2.82, 0.48],
    box: [1.27, 1.08, 1.48],
    view: "terminal",
  },
  {
    id: "game",
    marker: [-2.935, 1.79, 1.025],
    label: "Play Bits",
    at: [-2.89, 1.961, 0.761],
    box: [0.895, 0.64, 0.83],
    view: "console",
  },
  {
    id: "profile",
    label: "About me",
    at: [0.97, 4.71, -1.46],
    box: [0.52, 0.64, 0.14],
    view: "portrait",
  },
  {
    id: "projects",
    label: "Projects",
    at: [-4.21, 1.462, 1.01],
    box: [0.58, 0.26, 0.601],
    view: "disk",
  },
  {
    id: "journey",
    label: "Experience",
    at: [2.42, 3.43, -0.77],
    box: [0.79, 0.52, 0.64],
    view: "shelves",
  },
  {
    id: "awards",
    label: "Certificates & awards",
    at: [3.48, 3.49, -0.75],
    box: [0.46, 0.61, 0.42],
    view: "shelves",
  },
  {
    id: "mail",
    label: "Contact",
    at: [2.81, 1.925, 0.684],
    box: [0.79, 0.61, 0.86],
    view: "phone",
  },
  {
    id: "lamp",
    label: "Desk lamp",
    at: [-2.61, 3.22, -0.11],
    box: [0.74, 0.68, 0.821],
  },
  {
    id: "rain",
    label: "Window rain",
    at: [-3.95, 4.13, -1.26],
    box: [1.62, 1.68, 0.49],
  },
  {
    id: "cat",
    marker: [4.428, 2.078, 0.603],
    label: "Pet the cat",
    at: [4.138, 2.236, 0.64],
    box: [0.704, 0.61, 0.637],
  },
  {
    id: "reel",
    label: "Showreel",
    at: [2.542, 4.901, -0.71],
    box: [0.59, 0.54, 0.62],
    view: "record",
  },
  {
    id: "skills",
    label: "Skills",
    at: [-0.414, 1.58, 1.084],
    box: [1.13, 0.189, 0.42],
    view: "table",
  },
];
export function pinVisible([x, y, z], width, height) {
  return (
    z <= 1 &&
    z >= 0 &&
    x >= 22 &&
    x <= width - 22 &&
    y >= (height < 505 ? 60 : 86) &&
    y <= height - (height < 505 ? 65 : width < 701 ? 134 : 90)
  );
}
export function identify(point) {
  if (!point) return null;
  return (
    objects.find(({ at, box }) =>
      at.every((v, i) => Math.abs(point[i] - v) <= box[i]),
    )?.id ?? null
  );
}
export const tour = [
  "room",
  "window",
  "disk",
  "console",
  "table",
  "portrait",
  "record",
  "shelves",
  "phone",
  "cat",
  "room",
];
export function tourFrame(progress, keys = tour) {
  const f = Math.max(0, Math.min(1, progress)) * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(f)),
    t = f - i;
  return blendFrame(frames[keys[i]], frames[keys[i + 1]], t * t * (3 - 2 * t));
}
