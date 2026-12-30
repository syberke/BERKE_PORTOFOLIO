// Render the actual first-person camera on CPU for load posters and visual checks.
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { loader } from "../../components/3d/load.mjs";
import {
  position,
  studioCamera,
  paintStudio,
  surfaceData,
} from "../../components/world/projection.mjs";
import { mountGlass } from "../../components/world/interior.mjs";
import { view } from "../../components/world/look.mjs";
import { movements } from "../../components/world/motion.mjs";
const dir = "public/studio/";
async function glb(name) {
  const bytes = await readFile(dir + name + ".glb");
  return (await loader().parseAsync(new Uint8Array(bytes).buffer, "")).scene;
}
const scene = await glb("studio");
scene.add(await glb("vista"));
mountGlass(scene);
const camera = studioCamera();
for (const day of [false, true]) {
  const maps = {};
  for (const name of ["objects", "loft", "shell", "vista", "sky", "bay"]) {
    const path = ["sky", "bay"].includes(name)
      ? "public/media/" + (day ? "coast" : "rooftop") + ".webp"
      : dir + (day ? "sun-" : "") + name + ".webp";
    const { data, info } = await sharp(path)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    maps[name] = {
      pixels: new Uint32Array(data.buffer, data.byteOffset, data.length / 4),
      width: info.width,
      height: info.height,
    };
  }
  const parts = surfaceData(scene, maps);
  for (const key of [
    "desk",
    "sky",
    "sofa",
    "cat",
    "records",
    "scope",
    "radio",
    "gallery",
    "palm",
    "chair",
  ]) {
    const poster = key === "desk" && !day;
    const w = poster ? 1920 : 760,
      h = poster ? 1200 : 480;
    const d = new Uint32Array(w * h);
    position(
      camera,
      view(
        key,
        w,
        h,
        ["scope", "radio", "gallery", "palm", "chair"].includes(key),
      ),
      w,
      h,
    );
    paintStudio(
      camera,
      parts,
      w,
      h,
      d,
      new Float32Array(w * h),
      movements(1, {}, { fan: true }),
    );
    const frame = sharp(Buffer.from(d.buffer), {
      raw: { width: w, height: h, channels: 4 },
    });
    if (poster)
      await frame
        .clone()
        .resize(1280)
        .webp({ quality: 81 })
        .toFile(dir + "interior.webp");
    await frame
      .resize(680)
      .jpeg({ quality: 85 })
      .toFile(
        (process.env.STUDIO_BUILD || "../vista") +
          "/" +
          key +
          (day ? "-day" : "") +
          ".jpg",
      );
  }
}
