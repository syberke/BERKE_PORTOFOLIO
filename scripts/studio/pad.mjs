import sharp from "sharp";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
const dir = process.env.STUDIO_BUILD || "../studio";
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(dir + "/pad.glb");
await doc.transform(
  weld(),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);
await io.write("public/media/pad.glb", doc);
await sharp(dir + "/pad-0.png")
  .webp({ quality: 89 })
  .toFile("public/media/pad.webp");
for (let i = 0; i < 6; i++) {
  const plates = await Promise.all(
    Array.from({ length: 6 }, async (_, j) => ({
      input: await sharp(dir + "/pad-" + (i * 6 + j) + ".png")
        .resize(320)
        .png()
        .toBuffer(),
      top: 0,
      left: 320 * j,
    })),
  );
  await sharp({
    create: { width: 1920, height: 320, channels: 4, background: "#00000000" },
  })
    .composite(plates)
    .webp({ quality: 81 })
    .toFile("public/media/pad-" + i + ".webp");
}
