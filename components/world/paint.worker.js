import { paintStudio } from "./projection.mjs";
let surfaces, depth;
self.onmessage = ({ data }) => {
  if (data.parts) {
    surfaces = data.parts;
    return;
  }
  const { camera, width, height } = data;
  const pixels = new Uint32Array(width * height);
  if (!depth || depth.length !== pixels.length)
    depth = new Float32Array(pixels.length);
  paintStudio(camera, surfaces, width, height, pixels, depth);
  self.postMessage(
    { buffer: pixels.buffer, width, height },
    { transfer: [pixels.buffer] },
  );
};
