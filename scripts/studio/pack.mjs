import { readFile, stat } from "node:fs/promises";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";
const dir = process.env.STUDIO_BUILD || "../studio";
const destination = "public/studio";
await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = new Document(),
  buffer = doc.createBuffer(),
  scene = doc.createScene("Late shift");
const attr = (a, t) =>
  doc.createAccessor().setType(t).setArray(a).setBuffer(buffer);
for (const name of process.env.VISTA
  ? ["vista"]
  : ["shell", "objects", "loft"]) {
  const file = await readFile(dir + "/" + name + ".bin");
  const f = new Float32Array(file.buffer, file.byteOffset, file.byteLength / 4);
  const pieces = new Map();
  let i = 0;
  for (const [label, count] of JSON.parse(
    await readFile(dir + "/" + name + ".json", "utf8"),
  )) {
    if (!pieces.has(label)) pieces.set(label, { p: [], uv: [] });
    const { p, uv } = pieces.get(label);
    for (let j = 0; j < count; j++, i += 5) {
      p.push(f[i], f[i + 1], f[i + 2]);
      uv.push(f[i + 3], f[i + 4]);
    }
  }
  for (const [id, { p, uv }] of pieces) {
    const prim = doc
      .createPrimitive()
      .setAttribute("POSITION", attr(new Float32Array(p), "VEC3"))
      .setAttribute("TEXCOORD_0", attr(new Float32Array(uv), "VEC2"));
    scene.addChild(
      doc.createNode(id).setMesh(doc.createMesh(id).addPrimitive(prim)),
    );
  }
  console.log([...pieces.keys()].join(" "));
  const src = dir + "/" + name + ".png";
  const target = destination + "/" + name + ".webp";
  const tex = await sharp(src)
    .removeAlpha()
    .blur(0.64)
    .webp({ quality: 82, effort: 5, smartSubsample: true })
    .toFile(target);
  console.log(name, f.length / 15, "triangles", tex.size, "texture bytes");
}
await doc.transform(
  weld(),
  meshopt({
    encoder: MeshoptEncoder,
    level: "medium",
    quantizePosition: 16,
    quantizeTexcoord: 15,
  }),
);
const meshPath =
  destination + (process.env.VISTA ? "/vista.glb" : "/studio.glb");
await io.write(meshPath, doc);
console.log("mesh", (await stat(meshPath)).size);
for (const name of ["studio", "entrance"]) {
  const file = dir + "/" + name + ".png";
  if (!(await stat(file).catch(() => null))) continue;
  const info = await sharp(file)
    .resize(1480)
    .webp({ quality: 82, effort: 5 })
    .toFile(destination + "/" + name + ".webp");
  console.log(name, info.size);
}
