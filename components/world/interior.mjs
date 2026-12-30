import {
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  PlaneGeometry,
  TextureLoader,
  CanvasTexture,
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
    ? ["objects", "shell", "loft", "vista", "sky"]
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
  if (full) {
    maps.bay = maps.sky;
    const fabric = document.createElement("canvas");
    fabric.width = 256;
    fabric.height = 128;
    const c = fabric.getContext("2d");
    const shade = c.createLinearGradient(0, 0, 0, 128);
    shade.addColorStop(0, "#2d0b2588");
    shade.addColorStop(0.44, "#ffe2ac0a");
    shade.addColorStop(1, "#2f0e2d7d");
    for (let x = 0; x < 256; x++) {
      const wave = Math.cos((x * Math.PI) / 16);
      c.fillStyle =
        "hsl(" +
        (18 + wave * 3) +
        " 61% " +
        ((day ? 52 : 42) + wave * 11 + Math.sin(x * 0.73) * 1.3) +
        "%)";
      c.fillRect(x, 0, 1, 128);
    }
    c.fillStyle = shade;
    c.fillRect(0, 0, 256, 128);
    const sheet = new CanvasTexture(fabric);
    sheet.flipY = false;
    sheet.colorSpace = SRGBColorSpace;
    maps.lining = sheet;
  }
  return maps;
}

export function glazing(name, x, y, z, width, height) {
  const geometry = new PlaneGeometry(width, height, 1, 8);
  const rear = name === "sky";
  geometry.rotateY(rear ? Math.PI : 0);
  geometry.translate(x, y, z);
  geometry.computeBoundingBox();
  const pane = new Mesh(geometry, new MeshBasicMaterial());
  pane.name = name;
  pane.userData.glass = geometry.attributes.uv.array.slice();
  return pane;
}
// Baked pleats flare at the bottom. A flexible opaque lining travels with
// each hem to cover the taper at the rail, even from a steep viewing angle.
export function mountLinings(scene) {
  for (const side of [-1, 1]) {
    const geo = new PlaneGeometry(1.994, 6.16, 64, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = geo.attributes.uv.getX(i);
      pos.setZ(i, 0.032 * Math.cos(u * Math.PI * 16));
    }
    geo.translate(-0.24 + side * 4.812, 3.57, side < 0 ? 9.63 : 9.645);
    const cloth = new Mesh(geo, new MeshBasicMaterial({ side: DoubleSide }));
    cloth.name = "lining__" + (side < 0 ? "drapeL" : "drapeR");
    scene.add(cloth);
  }
}
export function mountGlass(scene) {
  scene.add(glazing("sky", -0.25, 3.62, 9.95, 9.33, 5.61));
  scene.add(glazing("bay", -3.61, 3.8, -1.367, 3.78, 4.26));
}
export function attachMaps(scene, maps) {
  const materials = new Map();
  const replaced = new Set();
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const map = maps[node.name.split("__")[0]];
    if (node.material.isMeshBasicMaterial && node.material.map) {
      // A daylight switch keeps the same shader, UVs and material slots.
      node.material.map = map;
      return;
    }
    replaced.add(node.material);
    if (!materials.has(map))
      materials.set(map, new MeshBasicMaterial({ map, side: DoubleSide }));
    node.material = materials.get(map);
  });
  for (const material of replaced) material.dispose();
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
      for (const t of new Set(Object.values(light.value))) t.dispose();
    throw Error("Unable to open the studio");
  }
  if (full) {
    mountGlass(scene);
    mountLinings(scene);
  }
  attachMaps(scene, light.value);
  return { scene, maps: light.value };
}
