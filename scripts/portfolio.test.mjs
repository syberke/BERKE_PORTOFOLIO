import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { Box3, Vector3, Raycaster, Vector2, DoubleSide } from "three";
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

import {
  identify,
  objects,
  tourFrame,
  tour,
  pinVisible,
} from "../components/world/objects.mjs";
import {
  frames,
  position,
  project,
  studioCamera,
  surfaceData,
  paintStudio,
  screenMatrix,
} from "../components/world/projection.mjs";
import { fresh, step, advance } from "../components/world/bits.mjs";
import sharp from "sharp";

test("The 21 object actions are unique and reachable on the studio tour", () => {
  assert.equal(new Set(objects.map((o) => o.id)).size, 21);
  const camera = studioCamera();
  for (const o of objects) {
    assert.equal(identify(o.at), o.id);
    if (o.view) assert.ok(frames[o.view]);
    for (const [w, h] of [
      [390, 844],
      [320, 568],
      [844, 390],
      [1500, 850],
    ]) {
      let reachable = false;
      for (let j = 0; j <= 180; j++) {
        position(camera, tourFrame(j / 180), w, h);
        if (pinVisible(project(camera, o.marker ?? o.at, w, h), w, h))
          reachable = true;
      }
      assert.ok(reachable, o.label + " at " + w);
    }
  }
  assert.equal(identify(null), null);
  assert.equal(identify([19, 23, 12]), null);
  for (const [j, key] of tour.entries()) {
    assert.deepEqual(
      tourFrame(j / (tour.length - 1)).map((v) => v.toFixed(5)),
      frames[key].map((v) => v.toFixed(5)),
    );
  }
});
test("All three UV atlases map onto the Meshopt room in a software camera", async () => {
  const file = readFileSync("public/studio/studio.glb");
  const { scene, parser } = await loader().parseAsync(
    new Uint8Array(file).buffer,
    "",
  );
  assert.ok(parser.json.extensionsRequired.includes("EXT_meshopt_compression"));
  const tex = {};
  let bytes = file.length;
  for (const name of ["objects", "shell", "loft"]) {
    const img = readFileSync("public/studio/" + name + ".webp");
    bytes += img.length;
    const { info, data } = await sharp(img)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    tex[name] = {
      width: info.width,
      height: info.height,
      pixels: new Uint32Array(data.buffer, data.byteOffset, data.length / 4),
    };
  }
  assert.ok(bytes < 1300 * 1024);
  const parts = surfaceData(scene, tex);
  assert.equal(parts.length, 34);
  scene.traverse((o) => {
    if (o.isMesh) o.material.side = DoubleSide;
  });
  const ray = new Raycaster(),
    view = studioCamera();
  for (const o of objects) {
    const focus =
      o.inspect ||
      o.view ||
      {
        chair: "seat",
        light: "floor",
        sofa: "lounge",
        deck: "deck",
        palm: "garden",
        fan: "fan",
        clock: "fan",
      }[o.id] ||
      "desk";
    position(view, frames[focus], 1500, 850);
    const [x, y] = project(view, o.at, 1500, 850);
    ray.setFromCamera(new Vector2(x / 750 - 1, 1 - y / 425), view);
    const hit = ray.intersectObjects(scene.children, true)[0];
    assert.ok(hit, o.label);
    assert.equal(
      identify(
        Object.assign(hit.point.toArray(), {
          part: hit.object.name.split("__")[1],
        }),
      ),
      o.id,
      o.label,
    );
  }
  const w = 244,
    h = 144,
    cam = studioCamera(),
    dest = new Uint32Array(w * h),
    depth = new Float32Array(w * h);
  for (const name of ["room", "terminal", "entrance"]) {
    position(cam, frames[name], w, h);
    paintStudio(cam, parts, w, h, dest, depth);
    assert.ok(new Set(dest).size > 1000, name);
    assert.ok(
      depth.filter((v) => v > 0).length >
        w * h * (name === "room" ? 0.32 : 0.89),
      name,
    );
  }
  disposeModel(scene);
});
test("Bits scores combos, misses and damage, then stops when lives run out", () => {
  const s = fresh();
  function collide(bad = false, y = 290) {
    s.objects = [{ x: s.x, y, speed: 130, bad }];
    return step(s, 0.01, 0, () => 0.2);
  }
  for (let i = 0; i < 5; i++) assert.equal(collide(), true);
  assert.equal(s.score, 60);
  collide(false, 357);
  assert.equal(s.combo, 0);
  assert.equal(collide(true), true);
  assert.equal(collide(true), true);
  assert.equal(collide(true), false);
  assert.equal(s.lives, 0);
  const end = structuredClone(s);
  assert.equal(step(s, 0.1, 1), false);
  assert.deepEqual(s, end);
});
test("Bits limits movement to the playfield and ends in 30 seconds", () => {
  const s = fresh();
  for (let j = 0; j < 301; j++) step(s, 0.1, j < 100 ? -1 : 1, () => 0.99);
  assert.equal(s.x, 610);
  assert.equal(s.time, 0);
  assert.equal(s.lives, 3);
  assert.equal(step(s, 0.1, 0), false);
});

test("The projected CRT follows the real lower-right corner through all camera poses", () => {
  const camera = studioCamera();
  for (const pose of Object.values(frames)) {
    position(camera, pose, 1440, 900);
    const pin = (p) => project(camera, p, 1440, 900);
    const matrix = screenMatrix(pin);
    const expected = pin([0.941, 2.224, 0.463]);
    const value = (j) => 600 * matrix[j] + 418 * matrix[4 + j] + matrix[12 + j];
    for (const j of [0, 1])
      assert.ok(Math.abs(value(j) / value(3) - expected[j]) < 0.001);
  }
});

test("Bits counts elapsed time on slow frames and never skips a collision", () => {
  const state = fresh();
  state.objects = [{ x: 320, y: 250, speed: 230, bad: false }];
  assert.equal(
    advance(state, 0.83, 0, () => 0.99),
    true,
  );
  assert.equal(state.score, 10);
  assert.equal(state.time.toFixed(2), "29.17");
  for (let n = 0; n < 29; n++)
    assert.equal(
      advance(state, 1, 0, () => 0.99),
      true,
    );
  assert.equal(
    advance(state, 0.17, 0, () => 0.99),
    false,
  );
  assert.equal(state.time, 0);
});
import { movements } from "../components/world/motion.mjs";
import { focusPose } from "../components/world/projection.mjs";

test("The last zoom frame places the desktop behind every visible pixel", () => {
  const cam = studioCamera();
  for (const [w, h] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [1520, 910],
    [2560, 1080],
    [3840, 1080],
    [5120, 1080],
  ]) {
    position(cam, focusPose("inside", w, h), w, h);
    const a = project(cam, [-0.941, 3.535, 0.463], w, h);
    const b = project(cam, [0.941, 2.224, 0.463], w, h);
    assert.ok(a[0] <= 0 && a[1] <= 0 && b[0] >= w && b[1] >= h);
  }
});
test("The room rig is finite, the cat grooms on cue and reduced motion freezes the pose", () => {
  const now = new Date("2026-12-30T03:20:14Z");
  const active = Object.fromEntries(objects.map((o) => [o.id, 0]));
  const animate = (t, reduce = false, events = active) =>
    movements(t, events, { fan: true, deck: true, rain: true }, reduce, now);
  const rest = animate(1.25, false, {}),
    grooming = animate(1.25);
  for (const pose of [
    rest,
    grooming,
    animate(0.42),
    animate(4.7),
    animate(8, true),
  ])
    for (const mat of Object.values(pose))
      assert.ok(mat.elements.every(Number.isFinite));
  for (const part of ["tongue", "eyes", "paw", "head", "tail"])
    assert.notDeepEqual(grooming[part], rest[part]);
  assert.deepEqual(animate(5).paw, rest.paw);
  assert.deepEqual(animate(0.75, true), animate(8, true));
});
test("The Story camera uses a compact GLB and a 36-view fallback", async () => {
  const bytes = readFileSync("public" + hero.model);
  assert.ok(bytes.length < 150 * 1024);
  const { scene, parser } = await loader().parseAsync(
    new Uint8Array(bytes).buffer,
    "",
  );
  assert.ok(parser.json.extensionsRequired.includes("EXT_meshopt_compression"));
  const size = new Box3()
    .setFromObject(normalize(scene), true)
    .getSize(new Vector3());
  assert.ok(size.x > size.y && size.x > size.z);
  assert.equal(hero.turns.length, 6);
  disposeModel(scene);
});
import { flip, puzzle, shuffle, solved } from "../components/world/games.mjs";
import {
  angles,
  turn,
  items,
  stations,
  approach,
  view,
  shortest,
  compass,
} from "../components/world/look.mjs";
import { mountGlass } from "../components/world/interior.mjs";

test("The Pairs deck and all five Lights rounds can be completed", () => {
  const deck = shuffle();
  assert.equal(deck.length, 12);
  for (let i = 0; i < 6; i++)
    assert.equal(deck.filter((n) => n === i).length, 2);
  const seen = new Set([solved]);
  for (let i = 0; i < 5; i++) {
    const board = puzzle(i);
    assert.ok(!seen.has(board));
    seen.add(board);
    assert.ok(
      Array.from({ length: 512 }, (_, mask) => mask).some((mask) => {
        let value = board;
        for (let k = 0; k < 9; k++) if (mask & (1 << k)) value = flip(value, k);
        return value === solved;
      }),
    );
  }
  assert.equal(flip(0, 2), 0b100110);
});
test("All 27 interactions can be framed, with full turns and a short path past north", () => {
  assert.equal(new Set(items.map((o) => o.id)).size, 27);
  assert.equal(stations.length, 5);
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [1440, 900],
    [844, 390],
  ]) {
    const desk = view("desk", w, h),
      [yaw, pitch] = angles(desk);
    const round = turn(desk, yaw + Math.PI * 2, pitch);
    assert.ok(round.every((v, i) => Math.abs(v - desk[i]) < 1e-6));
    const a = turn(desk, Math.PI - 0.05, 0),
      b = turn(desk, -Math.PI + 0.05, 0);
    assert.equal(compass(angles(approach(a, b, 0.5))[0]), 180);
    assert.ok(Math.abs(shortest(angles(a)[0] - angles(b)[0])) < 0.11);
    for (const { id, at } of items) {
      const dest = view(id === "computer" ? "inside" : id, w, h, true);
      assert.ok(approach(desk, dest, 0.4).every(Number.isFinite));
      assert.deepEqual(approach(desk, dest, 1), dest);
      const camera = studioCamera();
      position(camera, dest, w, h);
      const [x, y, z] = project(camera, at, w, h);
      assert.ok(
        x > 0 && x < w && y > 0 && y < h && z >= 0 && z <= 1,
        id + " " + [w, h, x, y, z],
      );
    }
  }
});
test("Stop motion holds one exposure at 12 fps for the cat and other props", () => {
  const date = new Date(0),
    flags = { fan: true, rain: true, deck: true, drapes: true };
  const events = Object.fromEntries(items.map(({ id }) => [id, 0.3]));
  const snapshot = (t) => movements(t, events, flags, false, date);
  assert.deepEqual(snapshot(1.001), snapshot(1.06));
  assert.notDeepEqual(snapshot(1.001).head, snapshot(1.1).head);
  for (const { id } of items) {
    if (id === "computer") continue;
    assert.notDeepEqual(
      movements(0.45, { [id]: 0 }, flags, false, date),
      movements(0.45, {}, flags, false, date),
      id,
    );
  }
});
test("Switching atlases in the worker matches a fresh load and the room covers a 360 degree turn", async () => {
  async function read(name) {
    const file = readFileSync("public/studio/" + name + ".glb");
    return (await loader().parseAsync(new Uint8Array(file).buffer, "")).scene;
  }
  const scene = await read("studio");
  scene.add(await read("vista"));
  mountGlass(scene);
  async function maps(day) {
    const tex = {};
    for (const name of ["shell", "objects", "loft", "vista", "sky", "bay"]) {
      const path = ["sky", "bay"].includes(name)
        ? "public/media/" + (day ? "coast" : "rooftop") + ".webp"
        : "public/studio/" + (day ? "sun-" : "") + name + ".webp";
      const { data, info } = await sharp(path)
        .resize(day ? 477 : 363)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      tex[name] = {
        width: info.width,
        height: info.height,
        pixels: new Uint32Array(data.buffer, data.byteOffset, data.length / 4),
      };
    }
    return tex;
  }
  const night = await maps(false),
    day = await maps(true);
  const parts = surfaceData(scene, night),
    fresh = surfaceData(scene, day);
  const camera = studioCamera(),
    w = 170,
    h = 112;
  function raster(parts, pose) {
    position(camera, pose, w, h);
    const result = new Uint32Array(w * h);
    paintStudio(camera, parts, w, h, result, new Float32Array(w * h));
    return result;
  }
  const pose = view("desk", w, h);
  for (let i = 0; i < 8; i++) {
    const pixels = raster(parts, turn(pose, (i * Math.PI) / 4, 0));
    const filled =
      pixels.reduce((n, c) => n + Number(c !== 0), 0) / pixels.length;
    assert.ok(filled > 0.992, "yaw " + i + " coverage " + filled);
  }
  for (const p of parts) p.tex = day[p.atlas];
  for (const key of ["sofa", "sky", "desk"]) {
    const point = view(key, w, h);
    const a = raster(parts, point),
      b = raster(fresh, point);
    assert.ok(
      a.every((c, i) => c === b[i]),
      key + " texture alignment",
    );
  }
  disposeModel(scene);
});
