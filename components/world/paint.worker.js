import { paintStudio } from "./projection.mjs";
let fixed, actors, depth, baseDepth, basePixels, key;
self.onmessage = ({ data }) => {
  if (data.relight) {
    for (const p of [...fixed, ...actors])
      if (data.relight[p.atlas]) p.tex = data.relight[p.atlas];
    key = null;
    return;
  }
  if (data.parts) {
    fixed = data.parts.filter((p) => !p.part);
    actors = data.parts.filter((p) => p.part);
    return;
  }
  const { camera, width, height, movement, cutaway } = data;
  const pixels = new Uint32Array(width * height);
  const pose = [
    width,
    height,
    cutaway,
    ...camera.projectionMatrix.elements,
    ...camera.matrixWorldInverse.elements,
  ].join(",");
  // The camera can stop while clock hands, fan blades and paws keep moving.
  // Keep both color and depth of the static furniture to preserve occlusion.
  if (pose !== key) {
    if (depth?.length !== pixels.length) {
      depth = new Float32Array(pixels.length);
      baseDepth = new Float32Array(pixels.length);
      basePixels = new Uint32Array(pixels.length);
    }
    paintStudio(
      camera,
      fixed,
      width,
      height,
      basePixels,
      baseDepth,
      {},
      false,
      cutaway,
      data.windows,
    );
    key = pose;
  }
  depth.set(baseDepth);
  pixels.set(basePixels);
  paintStudio(
    camera,
    actors,
    width,
    height,
    pixels,
    depth,
    movement,
    true,
    cutaway,
  );
  self.postMessage(
    { buffer: pixels.buffer, width, height },
    { transfer: [pixels.buffer] },
  );
};
