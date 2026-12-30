import sharp from "sharp";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
const dir = process.env.STUDIO_BUILD || "../studio";
const asset = process.env.CAMERA ? "camera" : "pad";
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(dir + "/" + asset + ".glb");
await doc.transform(
  weld(),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);
await io.write("public/media/" + asset + ".glb", doc);
await sharp(dir + "/" + asset + "-0.png")
  .webp({ quality: 89 })
  .toFile("public/media/" + asset + ".webp");
for (let i = 0; i < 6; i++) {
  const plates = await Promise.all(
    Array.from({ length: 6 }, async (_, j) => ({
      input: await sharp(dir + "/" + asset + "-" + (i * 6 + j) + ".png")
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
    .toFile("public/media/" + asset + "-" + i + ".webp");
}
