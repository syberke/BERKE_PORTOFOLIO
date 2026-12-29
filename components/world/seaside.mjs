import { Group } from "three";
import { painter, rng } from "./geometry.mjs";

const navy = "#25465d",
  cream = "#fff2c8",
  wood = "#b66240",
  red = "#ff493c",
  teal = "#218b8a";
function ticket(k) {
  const { box, bar, quad, face } = k;
  const x = -5.5,
    z = -5.46;
  box(cream, x, 1.38, z, 3.85, 2.76, 2.05);
  box("#357783", x, 0.49, z, 3.875, 0.97, 2.08);
  for (let i = -3; i <= 3; i++)
    box("#2d636d", x + i * 0.54, 0.49, z + 1.054, 0.026, 0.96, 0.045);
  box(navy, x, 1.69, z + 1.04, 3.39, 1.28, 0.104);
  for (let i = -1; i <= 1; i++) {
    const u = x + i * 1.086;
    box("#6aacc4", u, 1.693, z + 1.102, 1.001, 1.114, 0.033);
    box("#95d7de", u, 1.98, z + 1.124, 1.003, 0.484, 0.025);
    box(cream, u, 1.98, z + 1.139, 1.004, 0.041, 0.031);
  }
  box(wood, x, 1.052, z + 1.134, 3.59, 0.14, 0.434);
  box("#ffcb68", x, 2.486, z + 1.194, 4.266, 0.163, 0.39);
  for (const side of [-1, 1]) {
    const a = x + side * 2.315;
    box(navy, x + side * 1.847, 1.275, z + 1.052, 0.126, 2.56, 0.137);
    quad(
      "#247585",
      [a, 2.676, z - 1.526],
      [a, 2.676, z + 1.526],
      [x, 3.59, z + 1.526],
      [x, 3.59, z - 1.526],
      side < 0 ? 0.78 : 1.23,
    );
    bar(navy, a, 2.676, z + 1.526, x, 3.59, z + 1.526, 0.135);
    bar(navy, a, 2.676, z - 1.526, a, 2.676, z + 1.526, 0.128);
    for (let i = -5; i <= 5; i++)
      bar("#356978", a, 2.696, z + i * 0.276, x, 3.61, z + i * 0.276, 0.033);
  }
  face(
    cream,
    [x - 2.29, 2.649, z + 1.35],
    [x + 2.29, 2.649, z + 1.35],
    [x, 3.59, z + 1.35],
  );
  box(teal, x, 2.831, z + 1.491, 1.749, 0.405, 0.083);
  for (let i = -2; i < 3; i++)
    box(cream, x + i * 0.265, 2.821, z + 1.55, 0.16, 0.194, 0.05);
  box(wood, x, 2.598, z + 1.38, 4.471, 0.108, 0.159);
  // A striped fabric awning.
  for (let i = -5; i <= 5; i++) {
    const hue = i % 2 ? red : cream;
    bar(
      hue,
      x + i * 0.34,
      2.406,
      z + 1.097,
      x + i * 0.34,
      2.166,
      z + 1.87,
      0.34,
      "box",
      0.065,
    );
    box(hue, x + i * 0.34, 2.12, z + 1.89, 0.341, 0.186, 0.05);
  }
  box("#b59878", x - 0.093, 0.017, z + 1.124, 4.246, 0.026, 2.03);
}
function station(k) {
  const { box, bar, shape } = k;
  // Lookout bench, sign and slatted backrest.
  for (const sign of [-1, 1]) {
    box(navy, 5.8 + sign * 0.976, 0.3, -4.995, 0.14, 0.601, 0.7);
    bar(
      navy,
      5.8 + sign * 0.976,
      0.34,
      -5.185,
      5.8 + sign * 0.976,
      1.15,
      -5.359,
      0.112,
    );
  }
  for (let i = 0; i < 3; i++) {
    box(wood, 5.8, 0.57, -4.79 - i * 0.218, 2.67, 0.111, 0.2);
    box(
      i === 1 ? "#df9054" : wood,
      5.8,
      0.726 + i * 0.18,
      -5.26 - i * 0.041,
      2.67,
      0.148,
      0.1,
    );
  }
  for (const x of [4.64, 6.96])
    box("#598395", x, 1.126, -5.77, 0.067, 2.251, 0.067);
  box(cream, 5.8, 1.945, -5.77, 2.625, 0.594, 0.085);
  box(teal, 5.8, 1.738, -5.72, 2.625, 0.146, 0.015);
  box(navy, 5.8, 2.021, -5.706, 1.1, 0.107, 0.036);
  box(teal, 4.8, 2.023, -5.706, 0.224, 0.173, 0.025);
  // Brass rimmed platform clock and a pair of direction signs.
  const x = -6.7,
    z = 0.94;
  shape("post", navy, x, 1.35, z, 0.163, 2.7, 0.163);
  shape("flare", navy, x, 0.32, z, 0.386, 0.634, 0.386);
  bar(navy, x, 2.694, z - 0.14, x, 2.694, z + 0.141, 1.048, "post");
  bar(cream, x, 2.694, z + 0.141, x, 2.694, z + 0.188, 0.939, "post");
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(
      navy,
      x + Math.cos(a) * 0.388,
      2.694 + Math.sin(a) * 0.388,
      z + 0.195,
      0.041,
      0.05,
      0.024,
    );
  }
  bar(navy, x, 2.694, z + 0.209, x + 0.16, 2.886, z + 0.209, 0.047);
  bar(navy, x, 2.694, z + 0.209, x - 0.24, 2.827, z + 0.209, 0.043);
  box(wood, x + 0.36, 1.65, z + 0.12, 1.29, 0.263, 0.132);
  box(cream, x + 0.316, 1.66, z + 0.192, 0.59, 0.069, 0.035);
  box(teal, x - 0.31, 1.354, z + 0.127, 1.12, 0.262, 0.122);
  // Enamel post box.
  const u = 6.76,
    v = 0.78;
  shape("post", navy, u, 0.475, v, 0.209, 0.947, 0.209);
  shape("post", "#a32d34", u, 0.83, v, 0.768, 0.17, 0.751);
  shape("post", red, u, 1.261, v, 0.737, 0.864, 0.74);
  shape("post", "#a32d34", u, 1.658, v, 0.8, 0.093, 0.801);
  shape("tuft", red, u, 1.697, v, 0.852, 0.291, 0.85);
  box("#ab2937", u, 1.367, v + 0.381, 0.526, 0.51, 0.135);
  box(navy, u, 1.487, v + 0.453, 0.458, 0.106, 0.113);
  box(cream, u, 1.282, v + 0.453, 0.296, 0.157, 0.068);
  box(cream, u, 1.282, v + 0.505, 0.035, 0.125, 0.028);
  for (const [xx, zz] of [
    [x, z],
    [u, v],
  ])
    shape("post", "#779554", xx - 0.218, 0.02, zz + 0.06, 1.36, 0.01, 0.942);
}
function utilities(k) {
  const { box, bar } = k;
  for (let i = -3; i <= 3; i++) {
    const x = i * 12 - 2.2,
      z = -10.415;
    box("#50657b", x, 3.33, z, 0.129, 6.66, 0.131);
    for (const y of [5.292, 6.321]) {
      box(navy, x, y, z, 0.173, 0.098, 1.811);
      for (const j of [-1, 1]) {
        const w = z + j * 0.786;
        box("#bed2d1", x, y + 0.133, w, 0.106, 0.25, 0.106);
        if (i < 3)
          for (let m = 0; m < 8; m++) {
            const line = (t) => y + 0.262 - Math.sin((t * Math.PI) / 8) * 0.389;
            bar(
              "#465974",
              x + 1.5 * m,
              line(m),
              w,
              x + 1.5 * (m + 1),
              line(m + 1),
              w,
              0.024,
            );
          }
      }
    }
  }
  for (let i = -23; i < 24; i++) {
    const x = i * 1.36;
    box("#6998a3", x, 0.545, -7.24, 0.072, 1.09, 0.077);
    box(cream, x, 1.054, -7.24, 0.153, 0.076, 0.133);
    for (const y of [0.466, 0.97])
      box("#9ac4be", x, y, -7.24, 1.36, 0.047, 0.059);
  }
  for (const z of [-9.72, -8.31]) box("#40465a", 0, 0.064, z, 67, 0.124, 0.138);
  for (let i = -32; i <= 32; i++)
    box("#876758", i, 0.031, -9.03, 0.31, 0.052, 2.57);
  // Striped crossing signal.
  const x = 1.93;
  bar(navy, x, 0, -6.337, x, 3.746, -6.337, 0.116);
  for (let j = 0; j < 7; j++)
    box("#ffb931", x, 0.25 + 0.384 * j, -6.337, 0.122, 0.187, 0.122);
  for (let s = -1; s <= 1; s += 2) {
    bar(
      "#ffbd37",
      x - s * 0.494,
      2.997,
      -6.311,
      x + s * 0.494,
      3.929,
      -6.311,
      0.128,
    );
    bar(
      navy,
      x + s * 0.293,
      2.615,
      -6.373,
      x + s * 0.293,
      2.615,
      -6.068,
      0.492,
      "post",
    );
    bar(
      red,
      x + s * 0.293,
      2.615,
      -6.063,
      x + s * 0.293,
      2.615,
      -6.035,
      0.316,
      "post",
    );
  }
  box(navy, x, 2.617, -6.311, 0.978, 0.102, 0.13);
}
function train() {
  const m = painter(),
    { box } = m;
  for (let n = -1; n <= 1; n++) {
    const u = n * 7.5;
    box(navy, u, 0.376, 0, 7.43, 0.424, 1.677);
    box("#fff3d5", u, 1.366, 0, 7.288, 2.047, 1.824);
    box("#4fb0a9", u, 0.728, 0, 7.316, 0.654, 1.847);
    box("#ee7542", u, 1.126, 0, 7.325, 0.092, 1.864);
    box("#4f7582", u, 2.387, 0, 7.327, 0.168, 1.905);
    box("#789396", u - 0.7, 2.536, 0, 2.425, 0.181, 1.112);
    for (let i = -3; i <= 3; i++) {
      const x = u + i;
      if (Math.abs(i) === 2) {
        box("#487182", x, 1.295, 0.944, 0.91, 1.864, 0.086);
        box("#c9d7ca", x, 1.294, 1, 0.84, 1.761, 0.053);
        box("#395573", x, 1.634, 1.037, 0.695, 0.766, 0.057);
      } else {
        box("#30495f", x, 1.688, 0.942, 0.897, 0.842, 0.078);
        box("#728da4", x, 1.707, 0.988, 0.797, 0.687, 0.03);
        box("#9ebdcc", x, 1.867, 1.008, 0.789, 0.302, 0.021);
      }
    }
    for (let s = -1; s <= 1; s += 2) {
      box(navy, u + 3.661 * s, 1.643, 0, 0.068, 0.973, 1.618);
      box("#fffddd", u + 3.684 * s, 0.924, 0, 0.115, 0.129, 1.187);
    }
  }
  return m.mesh();
}
function garden(k, random, feature) {
  const { box, shape, quad, face } = k;
  const lawn = "#91b952",
    warm = "#ead093";
  // Extra ground behind the camera for oblique views.
  quad(lawn, [-38, 0, -11.4], [38, 0, -11.4], [38, 0, 32], [-38, 0, 32]);
  box("#b7ae90", 0, 0.001, -9.2, 72, 0.01, 3.25);
  const road = (x1, z1, x2, z2, y, tone) =>
    quad(tone, [x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]);
  road(-10.2, -4.51, 10.2, -1.143, 0.004, warm);
  road(-1.74, -1.18, 1.74, 18, 0.005, warm);
  road(-7.97, 1.572, 7.97, 3.616, 0.006, warm);
  for (let i = 0; i < 30; i++) {
    const x = (i % 2 === 0 ? -1 : 1) * 1.752,
      z = i * 0.633 - 1.13;
    road(x - 0.083, z, x + 0.087, z + 1.157, 0.007, "#c9b480");
  }
  for (let i = 0; i < 450; i++) {
    const x = random() * 20 - 10,
      z = random() * 14 - 5.7;
    const along =
      Math.abs(x) < 1.65 ||
      (z < -1.14 && z > -4.51) ||
      (Math.abs(x) < 7.96 && z > 1.57 && z < 3.61);
    const tint = along
      ? ["#f6db9b", "#dcbc83", "#dfc188"]
      : ["#afd262", "#81ac52", "#bdd665"];
    const w = 0.032 + random() * 0.293;
    face(
      tint[i % 3],
      [x, 0.008, z],
      [x + w, 0.008, z + 0.012],
      [x + w * 0.5, 0.008, z + w * 0.42],
    );
  }
  for (let i = 0; i < 1650; i++) {
    const x = random() * 28 - 14,
      z = random() * 16 - 7;
    if (
      (Math.abs(x) < 1.865 && z > -4.74) ||
      (Math.abs(x) < 10.31 && z < -1.038 && z > -4.57) ||
      (Math.abs(x) < 8.094 && z > 1.52 && z < 3.62)
    )
      continue;
    const h = 0.089 + random() * 0.22;
    const c = ["#7bb847", "#bbd358", "#62994d", "#c4e45e"][i % 4];
    face(
      c,
      [x - 0.038, 0.003, z],
      [x + 0.043, 0.003, z + 0.018],
      [x + 0.07, h, z - 0.089],
    );
    face(
      c,
      [x, 0.003, z - 0.05],
      [x + 0.012, 0.003, z + 0.054],
      [x - 0.077, h * 0.82, z],
    );
    if (i % 4 === 0)
      shape(
        "stone",
        ["#fff9ca", "#ffbc46", "#ffa4ae"][i % 3],
        x + 0.07,
        h,
        z - 0.067,
        0.124,
        0.108,
        0.121,
      );
  }
  // Mottled clusters of leaves around the outdoor platforms.
  for (const [x, z, r, pink] of [
    [-10.1, -4.1, 1, 1],
    [9.6, -4.8, 0.93, 0],
    [-10.7, 3.3, 1.17, 0],
    [10.82, 3.14, 1.14, 1],
    [-8, 13, 0.92, 1],
    [8, 13, 1, 0],
    [-16, -8, 1.4, 0],
    [16, -7, 1.2, 1],
    [-18, 5, 1.5, 1],
    [17, 7, 1.6, 0],
  ]) {
    const tree = painter(),
      { shape, bar } = tree;
    const bark = "#75504d";
    bar(bark, x, 0, z, x + 0.146, r * 3.12, z, 0.413, "flare");
    shape("post", "#769649", x - 0.43, 0.013, z, 4.25, 0.012, 2.965);
    for (let j = 0; j < 5; j++) {
      const angle = j * 2.4;
      const a = x + Math.cos(angle) * r * 1.49,
        b = z + Math.sin(angle) * r * 1.32;
      const y = (3.65 + Math.sin(j * 4) * 0.421) * r;
      bar(bark, x, r * 1.82, z, a, y, b, 0.191, "flare");
      shape(
        "tuft",
        pink ? "#d780a4" : "#438561",
        a,
        y,
        b,
        r * 3.22,
        r * 2.48,
        r * 2.77,
      );
      for (let i = 0; i < 9; i++) {
        const tint = pink
          ? ["#ffd0cb", "#ffa7b4", "#f999ac"]
          : ["#7ebd57", "#a6d458", "#509865"];
        shape(
          "stone",
          tint[i % 3],
          a + random() * 2.55 - 1.279,
          y + random() * 1.24,
          b + random() * 2.125 - 1.027,
          1.94 * r,
          1.362 * r,
          1.998 * r,
        );
      }
    }
    feature(tree.mesh(), x, z, 3.25 * r);
  }
  // Distant headlands behind the railway.
  for (let i = 0; i < 56; i++) {
    const x = (i % 2 ? 1 : -1) * (17 + random() * 42),
      z = -19 - random() * 18;
    shape(
      "stone",
      ["#628fa0", "#629596", "#6ba590"][i % 3],
      x,
      -2.62,
      z,
      8 + random() * 8,
      7 + random() * 15,
      9 + random() * 8,
    );
  }
}
export function seaside() {
  const decor = painter();
  const random = rng(2912);
  const pieces = [];
  const feature = (mesh, x, z, radius) => pieces.push({ mesh, x, z, radius });
  garden(decor, random, feature);
  const office = painter();
  ticket(office);
  feature(office.mesh(), -5.5, -5.46, 2.62);
  station(decor);
  utilities(decor);
  const express = train();
  const root = new Group();
  const architecture = new Group();
  architecture.add(decor.mesh(), ...pieces.map((p) => p.mesh));
  architecture.children.forEach((mesh) => (mesh.userData.stationary = true));
  root.add(architecture, express);
  const petals = new Group(),
    petal = painter();
  petal.shape("stone", "#ffd9c5", 0, 0, 0, 0.086, 0.021, 0.107);
  const source = petal.mesh();
  for (let i = 0; i < 74; i++) {
    const part = source.clone();
    part.userData.origin = [
      random() * 26 - 13,
      random() * 7,
      random() * 16 - 7,
    ];
    petals.add(part);
  }
  root.add(petals);
  return {
    root,
    clearSight(player, yaw, distance) {
      for (const { mesh, x, z, radius } of pieces) {
        const dx = x - player.x,
          dz = z - player.z;
        const side = dx * Math.cos(yaw) - dz * Math.sin(yaw),
          depth = dx * Math.sin(yaw) + dz * Math.cos(yaw);
        mesh.visible =
          depth < 0.1 ||
          depth > distance + radius ||
          Math.abs(side) > radius + 0.58;
      }
    },
    update(t) {
      express.position.set(((t * 4.23 + 43) % 91) - 45.5, 0.024, -9.02);
      petals.children.forEach((el, i) => {
        const [x, y, z] = el.userData.origin;
        el.position.set(
          ((x + Math.sin(0.326 * t + i) * 0.724 + t * 0.515 + 28) % 28) - 14,
          7 - ((y + t * 0.47) % 7),
          z + 0.67 * Math.sin(0.679 * t + i),
        );
        el.rotation.set(i + t * 2.04, i + t * 0.583, i + t);
      });
    },
  };
}
