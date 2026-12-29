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
import { route, sample } from "../components/motion/path.mjs";
import {
  cast,
  stops,
  advance,
  nearby,
  start,
} from "../components/world/walk.mjs";
import { diorama } from "../components/world/scene.mjs";
import { raster } from "../components/world/raster.mjs";

test("A full scroll and its reverse return the sculpture to the same positions", () => {
  for (const { w, h } of [
    { w: 390, h: 844 },
    { w: 1370, h: 920 },
  ]) {
    const block = (y, height) => ({
      x: 0,
      y,
      width: w,
      height,
      bottom: y + height,
    });
    const doc = {
      anchor: { ...block(h * 0.29, 336), x: w / 2 - 168, width: 336 },
      atlas: block(h, h * 1.95),
      screen: block(h, h),
      work: block(h * 2.95, h * 3),
      pin: block(h * 2.95, h),
      heading: block(h * 3, 140),
      index: block(h * 5.95, h),
      about: block(h * 6.95, h * 3),
      portrait: block(h * 7.99, h),
      skills: block(h * 9, h * 0.7),
      lab: block(h * 10, h * 2),
      stage: block(h * 10.6, h),
      journey: block(h * 12, h * 1.5),
      footer: block(h * 13.5, h * 0.42),
      details: block(h * 13.62, h * 0.18),
    };
    const limit = doc.footer.bottom - h;
    const points = route(doc, { w, h, limit });
    const positions = points.map((stop, index) => {
      if (index > 0) assert.ok(stop.at > points[index - 1].at);
      return sample(points, stop.at);
    });
    assert.equal(positions[0].x, w / 2);
    assert.equal(positions[2].x, positions[3].x);
    assert.ok(positions[3].spin > positions[2].spin);
    assert.equal(points.at(-1).at, limit);
    assert.ok(positions.at(-1).y < h);
    assert.deepEqual(
      positions,
      points
        .slice()
        .reverse()
        .map((point) => sample(points, point.at))
        .reverse(),
    );
  }
});
test("All four station stops are reachable, including on slow frames", () => {
  for (let x = -9; x <= 9; x += 1.5)
    for (let z = -4.25; z <= 6.8; z += 1.2)
      for (let n = 0; n < stops.length; n++) {
        const p = { ...start(), x, z, target: n };
        let visit = -1;
        for (let frame = 0; frame < 13 && visit === -1; frame++)
          visit = advance(p, 0.32, 0, 0);
        assert.equal(visit, n);
        assert.equal(nearby(p), n);
        assert.equal(p.target, -1);
      }
});
test("Keyboard and joystick interrupt automatic travel, rotate with the camera, and stay in bounds", () => {
  const p = start();
  p.yaw = Math.PI / 2;
  p.target = 0;
  advance(p, 0.2, 0, -1);
  assert.equal(p.target, -1);
  assert.ok(p.x < -0.9);
  assert.ok(Math.abs(p.z - start().z) < 0.001);
  advance(p, 6, 0, 1);
  assert.equal(p.x, 9);
});
test("Three characters share a navigable scene and render with software depth testing", () => {
  const game = diorama(),
    w = 340,
    h = 232;
  const pixels = new Uint32Array(w * h);
  const draw = raster(w, h, pixels);
  const player = start();
  const frames = [];
  assert.ok(existsSync("public/media/coast.webp"));
  for (let n = 0; n < cast.length; n++) {
    assert.ok(
      existsSync("public/media/" + cast[n].name.toLowerCase() + ".webp"),
    );
    game.compose(player, n, 0, w, h, 2);
    draw(game.scene, game.camera);
    assert.ok(pixels.filter((px) => px !== 0).length > w * h * 0.35);
    assert.ok(!frames.some((prev) => prev.every((px, i) => px === pixels[i])));
    frames.push(pixels.slice());
  }
  game.compose(player, 2, 1, 1366, 935, 7);
  assert.ok(stops.every((_, n) => game.pin(n, 1366, 935)));
  const baseline = new Uint32Array(w * h);
  raster(w, h, baseline)(game.scene, game.camera);
  draw(game.scene, game.camera);
  assert.deepEqual(pixels, baseline);
  game.dispose();
  assert.equal(game.scene.children.length, 0);
});
