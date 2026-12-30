import { tileRoom, visibleTiles } from "./tiles.mjs";
import { paintStudio } from "./projection.mjs";
let fixed, actors, depth, baseDepth, basePixels, key;
self.onmessage = ({ data }) => {
  if (data.sky) {
    for (const part of actors)
      if (part.atlas === "sky" || part.atlas === "bay") part.tex = data.sky;
    return;
  }
  if (data.relight) {
    for (const p of [...fixed, ...actors])
      if (data.relight[p.atlas]) p.tex = data.relight[p.atlas];
    key = null;
    return;
  }
  if (data.parts) {
    const groups = tileRoom(data.parts);
    const animate = (p) => !!p.part || p.atlas === "sky" || p.atlas === "bay";
    fixed = groups.filter((p) => !animate(p));
    actors = groups.filter(animate);
    return;
  }
  const { camera, width, height, movement, cutaway } = data;
  const pixels = new Uint32Array(data.buffer ?? width * height);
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
      visibleTiles(camera, fixed),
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
    visibleTiles(camera, actors, movement),
    width,
    height,
    pixels,
    depth,
    movement,
    true,
    cutaway,
    data.windows,
  );
  self.postMessage(
    { buffer: pixels.buffer, width, height },
    { transfer: [pixels.buffer] },
  );
};
