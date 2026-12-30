import { movements } from "../../components/world/motion.mjs";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { loader } from "../../components/3d/load.mjs";
import {
  position,
  studioCamera,
  frames,
  surfaceData,
  paintStudio,
} from "../../components/world/projection.mjs";
const file = await readFile("public/studio/studio.glb");
const { scene } = await loader().parseAsync(new Uint8Array(file).buffer, "");
let tex = {};
for (const name of ["objects", "shell", "loft"]) {
  const { info, data } = await sharp("public/studio/" + name + ".webp")
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  tex[name] = {
    width: info.width,
    height: info.height,
    pixels: new Uint32Array(data.buffer, data.byteOffset, data.length / 4),
  };
}
const parts = surfaceData(scene, tex),
  camera = studioCamera();
for (const n of ["room", "cat", "desk", "lounge", "entrance"]) {
  const w = 1024,
    h = 650;
  position(camera, frames[n], w, h);
  const dest = new Uint32Array(w * h);
  console.time(n);
  paintStudio(
    camera,
    parts,
    w,
    h,
    dest,
    new Float32Array(w * h),
    movements(1.236, { cat: 0 }, { fan: true }),
  );
  console.timeEnd(n);
  await sharp(Buffer.from(dest.buffer), {
    raw: { width: w, height: h, channels: 4 },
  })
    .flatten({ background: "#1b1a33" })
    .jpeg({ quality: 94 })
    .toFile((process.env.STUDIO_BUILD || "../studio") + "/test-" + n + ".jpg");
}
