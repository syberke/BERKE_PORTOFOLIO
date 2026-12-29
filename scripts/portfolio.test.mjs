import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { Box3, Vector3 } from "three";
import { loader, normalize, disposeModel } from "../components/3d/load.mjs";
import {
  archive,
  awards,
  certificates,
  current,
  profile,
} from "../data/portfolio.js";
import {
  art,
  hero,
  getMedia,
  profilePhoto,
  projects,
  reel,
} from "../data/media.js";

test("The GLB decodes through the actual Meshopt loader and fits the camera", async () => {
  const buffer = readFileSync("public/media/continuous.glb");
  assert.equal(buffer.readUInt32LE(0), 0x46546c67);
  assert.equal(buffer.readUInt32LE(4), 2);
  assert.equal(buffer.readUInt32LE(8), buffer.length);
  assert.ok(buffer.length < 160 * 1024);
  const gltf = await loader().parseAsync(new Uint8Array(buffer).buffer, "");
  assert.ok(
    gltf.parser.json.extensionsRequired.includes("EXT_meshopt_compression"),
  );
  const model = normalize(gltf.scene);
  const bounds = new Box3().setFromObject(model, true);
  assert.ok(bounds.getCenter(new Vector3()).length() < 1e-4);
  assert.ok(Math.max(...bounds.getSize(new Vector3()).toArray()) <= 1.881);
  let vertices = 0,
    disposed = 0;
  model.traverse((node) => {
    if (!node.isMesh) return;
    vertices += node.geometry.attributes.position.count;
    assert.equal(
      node.geometry.attributes.normal.count,
      node.geometry.attributes.position.count,
    );
    node.geometry.addEventListener("dispose", () => disposed++);
  });
  assert.equal(vertices, 12288);
  disposeModel(model);
  assert.equal(disposed, 1);
});

test("Media exists locally or uses an HTTPS origin, and detail overrides are isolated", () => {
  const frames = [
    hero,
    art,
    ...Object.keys(projects).flatMap((id) => [
      getMedia(id),
      getMedia(id, true),
    ]),
  ];
  const paths = [
    profilePhoto,
    reel.cover,
    reel.video,
    ...frames.flatMap((f) => [f.image, f.video, f.model, ...(f.turns ?? [])]),
  ];
  for (const path of paths.filter(Boolean)) {
    if (path.startsWith("https://")) {
      assert.ok(new URL(path).hostname);
      continue;
    }
    assert.ok(path.startsWith("/") && existsSync("public" + path), path);
  }
  assert.equal(art.turns.length * 6, 36);
  assert.equal(getMedia("kajian", true).image, getMedia("kajian").image);
  assert.ok(getMedia("kajian", true).video);
  assert.notStrictEqual(getMedia("ptc", true), getMedia("ptc"));
});

test("Project IDs are unique across rail and archive", () => {
  const ids = [...current, ...archive].map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ["mizan", "kajian", "ptc", "umkm", ...Object.keys(projects)])
    assert.ok(ids.includes(id));
  for (const project of [...current, ...archive]) {
    assert.ok(project.name && Array.isArray(project.tools));
    if (project.link) assert.equal(new URL(project.link).protocol, "https:");
  }
});

test("The CV records retain both Samsung links and the four national medals", () => {
  assert.equal(new URL(profile.cv).hostname, "docs.google.com");
  assert.equal(
    certificates.find((row) => row[2] === "Samsung Innovation Campus")[3]
      .length,
    2,
  );
  assert.equal(certificates.flatMap((row) => row[3]).length, 7);
  assert.equal(
    awards.filter((row) => ["Silver", "Bronze"].includes(row[1])).length,
    4,
  );
});
