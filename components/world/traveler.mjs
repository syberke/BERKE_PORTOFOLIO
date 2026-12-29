import { Group } from "three";
import { painter } from "./geometry.mjs";
import { cast } from "./walk.mjs";

// Local +Z is forward. Shoulder, hip, knee, head and scarf pivots are separate
// so feet stay planted while the rig turns or settles into its idle pose.
export function traveler(index) {
  const { hair, accent, coat, shade, eyes } = cast[index];
  const skin = "#ffdbb8",
    sock = "#fff5d8",
    sole = "#f8efe2",
    ink = "#23203b",
    jean = "#343e64";
  const root = new Group(),
    body = new Group();
  root.add(body);
  const torso = painter();
  torso.shape("flare", coat, 0, 0.938, 0, 0.596, 0.51, 0.41);
  torso.shape("post", shade, 0, 0.711, 0, 0.6, 0.075, 0.421);
  torso.box(sock, 0, 0.94, 0.199, 0.096, 0.41, 0.025);
  for (const s of [-1, 1]) {
    torso.bar(shade, 0.114 * s, 0.76, 0.202, 0.236 * s, 0.838, 0.149, 0.036);
    torso.bar(shade, 0.18 * s, 1.178, 0.128, 0.205 * s, 0.875, 0.173, 0.057);
  }
  torso.box("#6a4350", 0, 0.95, -0.212, 0.49, 0.58, 0.22);
  torso.box("#d98c50", 0, 1.092, -0.266, 0.475, 0.265, 0.206);
  torso.shape("post", skin, 0, 1.225, 0, 0.219, 0.18, 0.22);
  torso.shape("flare", accent, 0, 1.167, 0, 0.71, 0.155, 0.552);
  torso.shape("post", accent, 0, 1.249, 0, 0.66, 0.085, 0.525);
  torso.bar(accent, -0.205, 1.184, 0.209, -0.15, 0.982, 0.229, 0.126);
  torso.box("#ffd272", 0.179, 0.918, 0.194, 0.11, 0.069, 0.037);
  body.add(torso.mesh());

  const head = painter();
  head.shape("ball", hair, 0, 0.469, -0.065, 1.074, 1.099, 0.99);
  head.shape("ball", skin, 0, 0.36, 0.077, 0.957, 0.858, 0.88);
  for (const s of [-1, 1]) {
    head.shape("tuft", skin, 0.46 * s, 0.304, 0.077, 0.136, 0.205, 0.148);
    head.shape("ball", ink, 0.174 * s, 0.33, 0.482, 0.125, 0.21, 0.05);
    head.shape("ball", eyes, 0.174 * s, 0.32, 0.494, 0.099, 0.183, 0.043);
    head.shape("ball", ink, 0.174 * s, 0.354, 0.507, 0.079, 0.125, 0.028);
    head.shape(
      "tuft",
      sock,
      0.174 * s - 0.021,
      0.381,
      0.519,
      0.044,
      0.049,
      0.024,
    );
    head.shape(
      "tuft",
      "#fffbd4",
      0.174 * s + 0.016,
      0.27,
      0.511,
      0.029,
      0.027,
      0.017,
    );
    head.bar(ink, 0.123 * s, 0.425, 0.48, 0.246 * s, 0.433, 0.452, 0.024);
    head.bar(hair, 0.117 * s, 0.521, 0.468, 0.227 * s, 0.54, 0.425, 0.025);
    head.shape("tuft", "#f8a38d", 0.268 * s, 0.232, 0.416, 0.116, 0.045, 0.033);
    head.bar(
      hair,
      0.404 * s,
      0.603,
      0.21,
      0.416 * s,
      index === 1 ? 0.055 : 0.215,
      0.298,
      0.191,
      "cone",
      0.243,
    );
    head.shape("tuft", hair, 0.413 * s, 0.553, 0.133, 0.228, 0.49, 0.39);
    if (index === 1) {
      head.shape("ball", hair, 0.473 * s, 0.357, -0.24, 0.319, 0.779, 0.411);
      head.shape("tuft", accent, 0.5 * s, 0.602, -0.16, 0.226, 0.214, 0.236);
    }
  }
  head.bar("#9c534b", -0.04, 0.185, 0.477, 0, 0.175, 0.474, 0.013);
  head.bar("#9c534b", 0, 0.175, 0.474, 0.04, 0.186, 0.477, 0.013);
  head.shape("ball", hair, 0, 0.702, 0.123, 1.006, 0.574, 0.833);
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.117,
      z = Math.sqrt(0.22 - x * x) + 0.046;
    head.bar(
      hair,
      x - 0.066,
      0.748,
      z - 0.14,
      x + 0.07,
      0.48 + Math.sin(2 * i) * 0.056,
      z + 0.044,
      0.235,
      "cone",
      0.239,
    );
  }
  head.bar(hair, -0.094, 0.796, 0.118, 0.098, 1.053, 0.136, 0.125, "cone");
  if (index === 2) {
    head.shape("ball", accent, 0, 0.837, -0.006, 1.047, 0.489, 0.993);
    head.shape("post", accent, 0, 0.797, -0.001, 1.055, 0.14, 1.047);
    head.shape("ball", accent, 0, 0.752, 0.396, 0.903, 0.071, 0.58);
    head.box(sock, 0, 0.875, 0.507, 0.223, 0.096, 0.036);
  } else if (index === 0) {
    head.bar(hair, -0.01, 0.905, -0.011, -0.302, 1.091, 0.017, 0.123, "cone");
    head.bar(hair, 0.104, 0.923, -0.035, 0.419, 1.017, 0.084, 0.143, "cone");
    head.bar("#665067", 0.293, 0.748, 0.449, 0.361, 0.757, 0.39, 0.021);
  } else {
    for (let i = 0; i < 5; i++)
      head.shape(
        "tuft",
        sock,
        0.414 + Math.cos(i * 1.257) * 0.068,
        0.634 + Math.sin(i * 1.257) * 0.068,
        0.377,
        0.108,
        0.102,
        0.079,
      );
    head.shape("tuft", "#ffc34b", 0.414, 0.636, 0.422, 0.084, 0.084, 0.042);
  }
  const nod = head.mesh();
  nod.position.y = 1.302;
  body.add(nod);
  const limbs = [-1, 1].map((s) => {
    const sleeve = painter(),
      leg = painter(),
      boot = painter();
    sleeve.shape("flare", coat, 0, -0.17, 0, 0.204, 0.35, 0.212);
    sleeve.shape("post", accent, 0, -0.321, 0, 0.209, 0.068, 0.213);
    sleeve.shape("tuft", skin, 0, -0.419, 0, 0.162, 0.203, 0.169);
    const arm = sleeve.mesh();
    arm.position.set(s * 0.31, 1.126, 0);
    arm.rotation.z = s * 0.16;
    leg.shape("post", jean, 0, -0.126, 0, 0.243, 0.315, 0.241);
    boot.shape(
      "flare",
      index === 1 ? sock : jean,
      0,
      -0.121,
      0,
      0.19,
      0.281,
      0.199,
    );
    boot.shape("tuft", shade, 0, -0.223, 0.042, 0.241, 0.203, 0.378);
    boot.box(sole, 0, -0.302, 0.049, 0.215, 0.061, 0.328);
    boot.box(accent, 0, -0.208, 0.193, 0.182, 0.081, 0.026);
    const hip = leg.mesh(),
      knee = boot.mesh();
    hip.position.set(0.146 * s, 0.654, 0);
    knee.position.set(0, -0.297, 0);
    hip.add(knee);
    body.add(arm, hip);
    return { arm, hip, knee, s };
  });
  const tail = painter();
  tail.bar(accent, 0, 0, 0, -0.22, -0.035, -0.35, 0.14, "box", 0.04);
  tail.bar(
    accent,
    -0.22,
    -0.035,
    -0.35,
    -0.516,
    0.099,
    -0.657,
    0.139,
    "box",
    0.04,
  );
  tail.bar(
    accent,
    -0.516,
    0.099,
    -0.657,
    -0.732,
    0.077,
    -0.778,
    0.109,
    "box",
    0.037,
  );
  const scarf = tail.mesh();
  scarf.position.set(-0.15, 1.213, -0.142);
  body.add(scarf);
  const shadeMesh = painter();
  shadeMesh.shape("post", "#897b69", -0.082, 0.009, 0.014, 0.926, 0.005, 0.658);
  root.add(shadeMesh.mesh());
  return {
    root,
    pose: (t, phase, weight) => {
      body.position.y =
        0.009 +
        0.014 * Math.sin(t * 2.7) +
        weight * Math.abs(Math.sin(phase)) * 0.058;
      body.rotation.z =
        0.013 * Math.sin(t * 1.6) + weight * 0.054 * Math.sin(phase);
      nod.rotation.y = 0.123 * Math.sin(t * 1.1) * (1 - weight);
      nod.rotation.x = -0.056 + 0.042 * Math.sin(t * 2);
      scarf.rotation.x = 0.176 * Math.sin(5 * t) + weight * 0.17;
      scarf.rotation.y = 0.16 * Math.cos(t * 3.2);
      for (const { arm, hip, knee, s } of limbs) {
        const stride = s * Math.sin(phase);
        arm.rotation.x = stride * weight * 0.72 + 0.09 * Math.cos(t * 1.8);
        hip.rotation.x = -stride * weight * 0.675;
        knee.rotation.x = weight * Math.max(0, -s * Math.cos(phase)) * 0.91;
      }
    },
  };
}
