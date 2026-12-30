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
    label: "Game console",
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
    marker: [4.17, 1.081, 6.544],
    label: "Pet the cat",
    at: [3.43, 1.68, 6.584],
    box: [1.42, 1.75, 1.48],
    inspect: "cat",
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
  {
    id: "chair",
    label: "Spin chair",
    at: [-1.61, 1.7, 3.91],
    box: [1.49, 2.53, 1.53],
  },
  {
    id: "cup",
    label: "Coffee break",
    at: [-2.52, 0.739, 5.921],
    box: [0.53, 0.54, 0.62],
    inspect: "coffee",
  },
  {
    id: "sofa",
    label: "Fluff cushions",
    at: [-6.419, 0.941, 6.603],
    box: [1.792, 1.821, 2.85],
  },
  {
    id: "light",
    label: "Reading lamp",
    at: [-6.64, 3.883, 2.03],
    box: [1, 0.941, 1.04],
  },
  {
    id: "fan",
    label: "Desk fan",
    at: [6.956, 3.46, 0.337],
    box: [1.09, 1.48, 1.146],
  },
  {
    id: "clock",
    label: "Jakarta clock",
    at: [6.91, 5.635, -1.154],
    box: [0.972, 0.93, 0.42],
  },
  {
    id: "deck",
    label: "Turntable",
    at: [6.934, 1.61, 3.161],
    box: [1.13, 2.568, 1.156],
  },
  {
    id: "plant",
    label: "Desk plant",
    at: [-4.426, 2.51, -0.711],
    box: [0.771, 1.15, 0.878],
  },
  {
    id: "palm",
    label: "Floor plant",
    at: [6.99, 1.023, 8.182],
    box: [1.423, 2.38, 1.712],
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
const parts = {
  earL: "cat",
  earR: "cat",
  paw: "cat",
  body: "cat",
  tail: "cat",
  tongue: "cat",
  eyes: "cat",
  head: "cat",
  mouth: "cat",
  hour: "clock",
  minute: "clock",
  second: "clock",
  speaker: "deck",
  turntable: "deck",
  floorLamp: "light",
  pillows: "sofa",
  cart: "game",
  floppy: "projects",
  photo: "profile",
  books: "journey",
  vinyl: "reel",
  trophy: "awards",
  blinds: "rain",
  keys: "skills",
  phone: "mail",
};
export function identify(point) {
  if (point?.part) return parts[point.part] ?? point.part;
  if (!point) return null;
  return (
    objects.find(({ at, box }) =>
      at.every((v, i) => Math.abs(point[i] - v) <= box[i]),
    )?.id ?? null
  );
}
export const tour = [
  "room",
  "desk",
  "window",
  "disk",
  "console",
  "table",
  "portrait",
  "record",
  "shelves",
  "phone",
  "fan",
  "deck",
  "garden",
  "cat",
  "coffee",
  "lounge",
  "floor",
  "seat",
  "room",
];
export const tourNames = [
  "Room",
  "Desk",
  "Window",
  "Disk",
  "Arcade",
  "Keyboard",
  "Portrait",
  "Vinyl",
  "Bookshelf",
  "Phone",
  "Clock",
  "Stereo",
  "Plant",
  "Cat",
  "Coffee",
  "Sofa",
  "Lamp",
  "Chair",
  "Room",
];
export function tourFrame(progress, keys = tour) {
  const f = Math.max(0, Math.min(1, progress)) * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(f)),
    t = f - i;
  return blendFrame(frames[keys[i]], frames[keys[i + 1]], t * t * (3 - 2 * t));
}
