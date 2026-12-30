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
  const vertex = new Vector3();
  scene.traverse((node) => {
    if (!node.isMesh) return;
    const { position } = node.geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      vertex.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
      assert.ok(
        vertex.length() <= 0.941,
        "Rotation must never clip a corner of the camera",
      );
    }
  });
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

import { Matrix4 } from "three";
import { ocular, lensRadius } from "../components/world/look.mjs";
import {
  partitionRoom,
  inView,
  motionQuality,
} from "../components/world/visibility.mjs";
import { vistaOffsets, vistaUV } from "../components/world/window.mjs";
import { printPose, tunnelPose } from "../components/motion/flight.mjs";
import { documentation } from "../data/documentation.js";
import { sky } from "../data/sky.js";
import { notes } from "../data/notes.js";

test("Every room object has an illustrated note and the chart has selectable targets", () => {
  assert.deepEqual(Object.keys(notes).sort(), items.map((o) => o.id).sort());
  for (const [title, description, outline, ink] of Object.values(notes)) {
    assert.ok(
      title && description && outline.startsWith("M") && ink.startsWith("M"),
    );
  }
  assert.ok(sky.filter((item) => item.stars).length >= 2);
  for (const body of sky)
    assert.ok(body.fact && body.source.startsWith("https://"));
});

test("The telescope axis intersects the eyepiece in the GLB on portrait and wide screens", async () => {
  const data = readFileSync("public/studio/vista.glb");
  const { scene } = await loader().parseAsync(new Uint8Array(data).buffer, "");
  // Use the same double-sided baked surfaces as the studio renderer.
  scene.traverse((node) => {
    if (node.isMesh) node.material.side = DoubleSide;
  });
  scene.updateMatrixWorld(true);
  const camera = studioCamera(),
    ray = new Raycaster();
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1920, 1080],
  ]) {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const pose = approach(ocular(1.48, w, h), ocular(0.155, w, h), t);
      position(camera, pose, w, h);
      ray.setFromCamera(new Vector2(0, 0), camera);
      const hit = ray.intersectObject(scene, true)[0];
      assert.equal(hit.object.name, "vista__scope");
      assert.ok(hit.distance > camera.near);
      // The interpolation uses a virtual look-at distance. The actual glass
      // stays at the fixed end of the axis for the entire camera move.
      const glass = new Vector3().fromArray(ocular(0.155, w, h), 3);
      assert.ok(hit.point.distanceTo(glass) < 0.002);
      assert.ok(Math.abs(hit.distance - (1.48 * (1 - t) + 0.155 * t)) < 0.002);
    }
  }
  disposeModel(scene);
});

test("Culling skips geometry without changing visible pixels around the room", async () => {
  const data = async (name) =>
    (
      await loader().parseAsync(
        new Uint8Array(readFileSync("public/studio/" + name + ".glb")).buffer,
        "",
      )
    ).scene;
  const scene = await data("studio");
  scene.add(await data("vista"));
  mountGlass(scene);
  const tex = Object.fromEntries(
    ["objects", "shell", "loft", "vista", "sky", "bay"].map((name, i) => [
      name,
      {
        width: 2,
        height: 2,
        pixels: Uint32Array.from([1, 2, 3, 4], (x) => x + 4 * i),
      },
    ]),
  );
  const original = surfaceData(scene, tex);
  partitionRoom(scene);
  const parts = surfaceData(scene, tex);
  const triangles = (parts) =>
    parts.reduce((sum, p) => sum + p.index.length / 3, 0);
  assert.equal(triangles(parts), triangles(original));
  const w = 140,
    h = 94,
    camera = studioCamera();
  function paint(nodes) {
    const pixels = new Uint32Array(w * h);
    paintStudio(camera, nodes, w, h, pixels, new Float32Array(w * h));
    return pixels;
  }
  for (let i = 0; i < 12; i++) {
    position(camera, turn(view("sky", w, h), (i * Math.PI) / 6, 0.07), w, h);
    const clip = new Matrix4().multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    const visible = parts.filter((p) => inView(clip.elements, p.bounds));
    assert.ok(triangles(visible) < triangles(parts));
    const a = paint(parts);
    const b = paint(parts.map((p) => ({ ...p, bounds: null })));
    assert.deepEqual(a, b);
    const ref = paint(original);
    assert.ok(
      a.reduce((diff, v, j) => diff + Number(v !== ref[j]), 0) < w * h * 0.005,
    );
  }
  disposeModel(scene);
});

test("Both panes stay inside their texture throughout the tour", () => {
  for (const name of items
    .map((o) => o.id)
    .concat(["ocular", "inside", "room"])) {
    for (const rear of [true, false]) {
      const offset = vistaOffsets(view(name, 390, 844, true), rear, 33);
      const uv = [];
      vistaUV([0, 0, 1, 0, 1, 1, 0, 1], uv, offset);
      assert.ok(uv.every((x) => x > 0 && x < 1));
    }
  }
});

test("Photo tunnel supports reverse travel, reduced motion and a complete contact sheet", () => {
  const count = documentation.length;
  for (const portrait of [true, false])
    for (const reduced of [true, false]) {
      const places = new Set();
      for (let i = 0; i < count; i++) {
        const pose = (t) => printPose(i, t, count, portrait, reduced);
        const center = pose(i + 1);
        assert.equal(center.opacity, 1);
        assert.ok(
          Math.abs(center.x) + Math.abs(center.y) + Math.abs(center.z) < 0.01,
        );
        const sheet = pose(count + 1);
        assert.equal(sheet.opacity, 1);
        places.add([sheet.x, sheet.y].join());
        for (let s = 0; s <= (count + 1) * 10; s++) {
          const frame = pose(s / 10);
          assert.ok(Object.values(frame).every(Number.isFinite));
          if (reduced) assert.ok(frame.z === 0 && frame.yaw === 0);
        }
        assert.deepEqual(center, pose(i + 1));
      }
      assert.equal(places.size, count);
    }
});

test("Slow WebGL motion scales down gradually and always resolves at full quality", () => {
  const quality = motionQuality();
  let t = 0;
  const step = (ms) => quality((t += ms), true);
  assert.equal(step(16), 1);
  assert.equal(step(155), 1);
  assert.equal(step(16), 1);
  for (let i = 0; i < 4; i++) assert.equal(step(35), 1);
  const lower = step(35);
  assert.ok(lower < 1);
  for (let i = 0; i < 5; i++) step(36);
  const lowest = step(36);
  assert.ok(lowest > 0 && lowest < lower);
  assert.equal(quality(t, false), 1);
  assert.equal(step(6000), lowest);
  for (let i = 0; i < 180; i++) step(16);
  assert.equal(step(16), 1);
});

test("The star field only opens on lens alignment and fills even ultrawide screens", () => {
  for (const [w, h] of [
    [320, 568],
    [844, 390],
    [2560, 1080],
  ]) {
    assert.equal(lensRadius(0.54, w, h), 0);
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const radius = lensRadius(i / 100, w, h);
      assert.ok(Number.isFinite(radius) && radius >= last);
      last = radius;
    }
    assert.ok(last > Math.hypot(w, h) / 2);
  }
});
import { stories } from "../data/objectStories.mjs";
import { ink } from "../components/world/ink.mjs";
import { bodies, coordinates, galaxy } from "../components/world/astronomy.mjs";
import { telescopePath, refit } from "../components/world/look.mjs";
import { mountLinings } from "../components/world/interior.mjs";
import { tileRoom, visibleTiles } from "../components/world/tiles.mjs";
import { Scene } from "three";

test("A sourced three-frame pencil history for every selectable studio object", () => {
  assert.deepEqual(Object.keys(stories).sort(), items.map((o) => o.id).sort());
  for (const { title, description, fact, source, frames } of Object.values(
    stories,
  )) {
    assert.ok(
      title && description && fact && new URL(source).protocol === "https:",
    );
    assert.equal(frames.length, 3);
    assert.equal(new Set(frames.map(([key]) => key)).size, 3);
    for (const [key, caption] of frames) {
      assert.ok(ink[key]?.startsWith("M") && caption.length > 24, key);
      assert.doesNotMatch(ink[key], /NaN|undefined/);
    }
  }
});
test("The contact sheet goes directly to twenty different local images", async () => {
  assert.ok(documentation.length >= 20);
  assert.equal(
    new Set(documentation.map(({ src }) => src)).size,
    documentation.length,
  );
  for (const { src, alt, label } of documentation) {
    assert.ok(alt && label && src.startsWith("/") && !src.includes("rooftop"));
    const photo = await sharp("public" + src).metadata();
    assert.ok(photo.width >= 680);
  }
});
test("All planet textures are local, and three-dimensional orbits stay finite on a full turn", async () => {
  assert.deepEqual(
    bodies.map((b) => b.name),
    [
      "Sun",
      "Mercury",
      "Venus",
      "Earth",
      "Mars",
      "Jupiter",
      "Saturn",
      "Uranus",
      "Neptune",
    ],
  );
  for (const b of [...bodies, galaxy]) {
    assert.ok(b.info && new URL(b.source).hostname === "science.nasa.gov");
    if (b !== galaxy) {
      const { width, height, hasAlpha } = await sharp(
        "public/planets/" + b.name.toLowerCase() + ".webp",
      ).metadata();
      assert.equal(width, height);
      assert.ok(hasAlpha);
    }
  }
  for (let j = 0; j <= 100; j++) {
    const positions = coordinates(j * 0.3, j * 0.0628, 0.1 + j * 0.0127);
    assert.equal(positions.length, 9);
    for (const p of positions)
      assert.ok(p.r > 0 && Object.values(p).every(Number.isFinite));
  }
});
test("Entering the telescope, changing aspect and returning keep the original framing", () => {
  for (const [w, h] of [
    [320, 568],
    [844, 390],
    [1920, 1080],
  ])
    for (const [id] of stations) {
      const start = turn(view(id, w, h), -Math.PI + 0.04, 0.04);
      const back = refit(refit(start, w / h, h / w), h / w, w / h);
      assert.ok(start.every((v, k) => Math.abs(v - back[k]) < 1e-6));
      assert.deepEqual(telescopePath(start, 0, w, h), start);
      let prev = start;
      for (let j = 0; j <= 240; j++) {
        const p = telescopePath(start, j / 240, w, h);
        assert.ok(p.every(Number.isFinite));
        assert.ok(
          Math.hypot(...p.slice(0, 3).map((v, i) => v - prev[i])) < 0.24,
        );
        prev = p;
      }
      assert.ok(
        ocular(0.155, w, h).every((v, j) => Math.abs(prev[j] - v) < 1e-6),
      );
    }
});
test("Closed curtains hide the whole opening in both renderers, including the top seam", () => {
  const scene = new Scene();
  mountLinings(scene);
  scene.updateMatrixWorld(true);
  const tex = { width: 1, height: 1, pixels: new Uint32Array([0xffffffff]) };
  const parts = tileRoom(surfaceData(scene, { lining: tex }));
  const camera = studioCamera();
  const ray = new Raycaster();
  for (const reduce of [false, true])
    for (const t of [1.4, 3, 5.3, 7.8]) {
      const m = movements(t, { drapes: 0 }, { drapes: true }, reduce);
      for (const node of scene.children) {
        node.matrixAutoUpdate = false;
        node.matrix.copy(m[node.name.split("__")[1]]);
      }
      scene.updateMatrixWorld(true);
      for (let j = 0; j <= 12; j++)
        for (let i = 0; i <= 32; i++) {
          ray.set(
            new Vector3(-4.91 + (9.32 * i) / 32, 0.82 + (5.6 * j) / 12, 7),
            new Vector3(0, 0, 1),
          );
          assert.ok(
            ray.intersectObjects(scene.children).length > 0,
            [t, i, j].join(","),
          );
        }
      position(camera, view("sky", 390, 844), 390, 844);
      const visible = visibleTiles(camera, parts, m);
      assert.equal(visible.length, 2);
      const pixels = new Uint32Array(390 * 844);
      paintStudio(
        camera,
        visible,
        390,
        844,
        pixels,
        new Float32Array(pixels.length),
        m,
      );
      assert.equal(pixels[422 * 390 + 195], 0xffffffff);
    }
  for (const node of scene.children) node.matrix.identity();
  scene.updateMatrixWorld(true);
  ray.set(new Vector3(0, 4, 7), new Vector3(0, 0, 1));
  assert.equal(ray.intersectObjects(scene.children).length, 0);
  disposeModel(scene);
});

test("each photo passes the foreground in either direction without a visible wrap", () => {
  const count = documentation.length;
  for (const [w, h] of [
    [390, 633],
    [1366, 510],
    [580, 240],
  ]) {
    const front = new Set();
    for (let i = 0; i < count; i++) {
      const pose = (travel) => tunnelPose(i, travel, count, w, h);
      const forward = [];
      let last = pose(0);
      for (let n = 0; n <= count * 20; n++) {
        const p = pose(n / 20);
        forward.push(p);
        assert.ok(p.opacity >= 0 && p.opacity <= 1);
        assert.ok(p.z < p.perspective);
        if (Math.abs(p.depth) < 0.16 && p.opacity === 1) front.add(i);
        if (p.depth - last.depth > 1) {
          assert.equal(last.opacity, 0);
          assert.equal(p.opacity, 0);
        }
        last = p;
      }
      for (let n = count * 20; n >= 0; n--)
        assert.deepEqual(pose(n / 20), forward[n]);
    }
    assert.equal(front.size, count);
  }
});
