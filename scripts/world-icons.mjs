// Render the selector portraits from the playable character meshes.
import { PerspectiveCamera, Scene } from "three";
import sharp from "sharp";
import { traveler } from "../components/world/traveler.mjs";
import { cast } from "../components/world/walk.mjs";
import { raster } from "../components/world/raster.mjs";
import { disposeTree } from "../components/world/geometry.mjs";

const width = 512;
const pixels = new Uint32Array(width * width);
const draw = raster(width, width, pixels);
for (const [i, avatar] of cast.entries()) {
  const actor = traveler(i),
    scene = new Scene();
  scene.add(actor.root);
  actor.pose(0, 0, 0);
  actor.root.rotation.y = -0.2;
  const camera = new PerspectiveCamera(26, 1, 0.08, 30);
  camera.position.set(0, 1.763, 3.23);
  draw(scene, camera);
  await sharp(Buffer.from(pixels.buffer), {
    raw: { width, height: width, channels: 4 },
  })
    .resize(176)
    .webp({ quality: 94 })
    .toFile("public/media/" + avatar.name.toLowerCase() + ".webp");
  disposeTree(scene);
}
