import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Scene, Texture, Vector3 } from "three";
import { loader, disposeModel } from "../components/3d/load.mjs";
import {
  attachMaps,
  mountLinings,
  mountGlass,
} from "../components/world/interior.mjs";
import { view } from "../components/world/look.mjs";
import { movements } from "../components/world/motion.mjs";
import { studioCamera } from "../components/world/projection.mjs";
import { curtainMotion } from "../components/world/window.mjs";

async function model(file) {
  const bytes = readFileSync("public/studio/" + file + ".glb");
  return (await loader().parseAsync(new Uint8Array(bytes).buffer, "")).scene;
}

test("Changing curtain direction preserves position and velocity mid-pull", () => {
  let closed = true;
  let pull = curtainMotion(Infinity, false);
  for (const age of [0.16, 0.35, 0.04, 0.02, 0.19, 0.5, 0.74]) {
    pull = curtainMotion(age, closed, pull);
    assert.ok(pull.position > 0 && pull.position < 1);
    closed = !closed;
    const reversed = curtainMotion(0, closed, pull);
    for (const key of ["position", "velocity"])
      assert.ok(Math.abs(reversed[key] - pull[key]) < 1e-12);
  }
  assert.deepEqual(curtainMotion(Infinity, true, pull), {
    position: 1,
    velocity: 0,
  });
  assert.deepEqual(curtainMotion(2, false, pull), { position: 0, velocity: 0 });
});

test("Curtains stay on their rail and clear the cat camera and glass throughout a pull", async () => {
  const scene = await model("vista");
  mountLinings(scene);
  scene.updateMatrixWorld(true);
  const panels = [];
  scene.traverse((node) => {
    if (node.isMesh && node.name.includes("__drape")) panels.push(node);
  });
  assert.equal(panels.length, 4);
  const nearest = view("cat", 390, 844)[2] + studioCamera().near;
  const point = new Vector3();
  for (const drapes of [true, false]) {
    for (let frame = 0; frame <= 60; frame++) {
      const m = movements(
        frame / 30,
        { drapes: 0 },
        { drapes },
        false,
        new Date(0),
        30,
      );
      for (const node of panels) {
        const part = node.name.split("__")[1];
        const x = part === "drapeL" ? -6.05 : 5.57;
        const rail = new Vector3(x, 6.605, 9.64);
        assert.ok(
          point.copy(rail).applyMatrix4(m[part]).distanceTo(rail) < 1e-12,
        );
        const vertices = node.geometry.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
          point
            .fromBufferAttribute(vertices, i)
            .applyMatrix4(node.matrixWorld)
            .applyMatrix4(m[part]);
          assert.ok(point.z > nearest && point.z < 9.95);
        }
      }
    }
  }
  disposeModel(scene);
});

test("Switching daylight reuses the mesh materials and releases each shared map once", async () => {
  const scene = new Scene();
  scene.add(await model("studio"), await model("vista"));
  mountGlass(scene);
  mountLinings(scene);
  function maps() {
    const names = ["objects", "shell", "loft", "vista", "sky", "lining"];
    const result = Object.fromEntries(
      names.map((name) => [name, new Texture()]),
    );
    result.bay = result.sky;
    return result;
  }
  const night = maps(),
    day = maps();
  attachMaps(scene, night);
  const materials = new Map();
  scene.traverse((node) => {
    if (node.isMesh) materials.set(node, node.material);
  });
  assert.equal(new Set(materials.values()).size, 6);
  attachMaps(scene, day);
  for (const [node, material] of materials) {
    assert.equal(node.material, material);
    assert.equal(node.material.map, day[node.name.split("__")[0]]);
  }
  for (const texture of new Set(Object.values(night))) texture.dispose();
  let disposed = 0;
  for (const texture of new Set(Object.values(day)))
    texture.addEventListener("dispose", () => disposed++);
  disposeModel(scene);
  assert.equal(disposed, 6);
});
