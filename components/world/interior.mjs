import {
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  PlaneGeometry,
  TextureLoader,
  SRGBColorSpace,
  Scene,
} from "three";
import { loader, disposeModel } from "../3d/load.mjs";

const root = "/studio/";
async function glb(file, signal) {
  const r = await fetch(root + file, { signal });
  if (!r.ok) throw Error("Missing room model");
  return (await loader().parseAsync(await r.arrayBuffer(), root)).scene;
}
export async function lighting(day, full, signal) {
  const texture = new TextureLoader(),
    maps = {};
  const names = full
    ? ["objects", "shell", "loft", "vista", "sky", "bay"]
    : ["objects", "shell", "loft"];
  const jobs = await Promise.allSettled(
    names.map(async (name) => {
      const windowView = name === "sky" || name === "bay";
      const path = windowView
        ? day
          ? "/media/coast.webp"
          : "/media/rooftop.webp"
        : root + (day ? "sun-" : "") + name + ".webp";
      const m = await texture.loadAsync(path);
      m.flipY = windowView;
      m.colorSpace = SRGBColorSpace;
      m.anisotropy = 2;
      maps[name] = m;
    }),
  );
  if (jobs.some((x) => x.status === "rejected") || signal.aborted) {
    for (const t of Object.values(maps)) t.dispose();
    throw Error("Room lighting unavailable");
  }
  return maps;
}

export function glazing(name, x, y, z, width, height) {
  const geometry = new PlaneGeometry(width, height, 1, 8);
  const rear = name === "sky";
  geometry.rotateY(rear ? Math.PI : 0);
  geometry.translate(x, y, z);
  const pane = new Mesh(geometry, new MeshBasicMaterial());
  pane.name = name;
  pane.userData.glass = geometry.attributes.uv.array.slice();
  return pane;
}
export function mountGlass(scene) {
  scene.add(glazing("sky", -0.25, 3.62, 9.95, 9.33, 5.61));
  scene.add(glazing("bay", -3.61, 3.8, -1.367, 3.78, 4.26));
}
export function attachMaps(scene, maps) {
  scene.traverse((node) => {
    if (!node.isMesh) return;
    node.material.dispose();
    node.material = new MeshBasicMaterial({
      map: maps[node.name.split("__")[0]],
      side: DoubleSide,
    });
  });
}
export async function loadRoom(signal, full) {
  const scene = new Scene();
  const [interior, extra, light] = await Promise.allSettled([
    glb("studio.glb", signal),
    full ? glb("vista.glb", signal) : null,
    lighting(false, full, signal),
  ]);
  for (const g of [interior, extra])
    if (g.status === "fulfilled" && g.value) scene.add(g.value);
  if (
    interior.status === "rejected" ||
    extra.status === "rejected" ||
    light.status === "rejected" ||
    signal.aborted
  ) {
    disposeModel(scene);
    if (light.status === "fulfilled")
      for (const t of Object.values(light.value)) t.dispose();
    throw Error("Unable to open the studio");
  }
  if (full) mountGlass(scene);
  attachMaps(scene, light.value);
  return { scene, maps: light.value };
}
