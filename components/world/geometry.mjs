import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";

// Compile each rigid part into one vertex-coloured mesh. The software renderer
// uses the same triangles and colours, including all character joints.
const shapes = {
  box: new BoxGeometry(1, 1, 1).toNonIndexed(),
  stone: new IcosahedronGeometry(0.5, 0),
  tuft: new IcosahedronGeometry(0.5, 1),
  ball: new SphereGeometry(0.5, 12, 9).toNonIndexed(),
  post: new CylinderGeometry(0.5, 0.5, 1, 10).toNonIndexed(),
  cone: new CylinderGeometry(0.01, 0.5, 1, 8).toNonIndexed(),
  flare: new CylinderGeometry(0.42, 0.5, 1, 10).toNonIndexed(),
};
const up = new Vector3(0, 1, 0);
const shine = new Vector3(0.65, 0.74, -0.3).normalize();
const identity = new Quaternion();
export function painter() {
  const verts = [],
    colors = [],
    rgb = [];
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    normal = new Vector3();
  const transform = new Matrix4();
  const base = new Color(),
    ink = new Color(),
    srgb = new Color();
  function color(tone, level) {
    ink.copy(base.set(tone)).multiplyScalar(level);
    ink.b += Math.max(0, 1 - level) * 0.067;
    srgb.copy(ink).convertLinearToSRGB();
    rgb.push(
      ((255 << 24) |
        (Math.min(255, Math.round(srgb.b * 255)) << 16) |
        (Math.min(255, Math.round(srgb.g * 255)) << 8) |
        Math.min(255, Math.round(srgb.r * 255))) >>>
        0,
    );
    for (let i = 0; i < 3; i++) colors.push(ink.r, ink.g, ink.b);
  }
  function face(tone, p, q, r, level = 1) {
    verts.push(...p, ...q, ...r);
    color(tone, level);
  }
  function quad(tone, p, q, r, s, level = 1) {
    face(tone, p, q, r, level);
    face(tone, p, r, s, level);
  }
  function shape(kind, tone, x, y, z, w, h, d, rotation = identity) {
    const src = shapes[kind].attributes.position;
    transform.compose(new Vector3(x, y, z), rotation, new Vector3(w, h, d));
    for (let i = 0; i < src.count; i += 3) {
      a.fromBufferAttribute(src, i).applyMatrix4(transform);
      b.fromBufferAttribute(src, i + 1).applyMatrix4(transform);
      c.fromBufferAttribute(src, i + 2).applyMatrix4(transform);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      normal.crossVectors(b.sub(a), c.sub(a)).normalize();
      const light = normal.dot(shine);
      color(
        tone,
        0.77 + 0.14 * normal.y + 0.4 * Math.max(0, light) + 0.055 * light,
      );
    }
  }
  function bar(tone, x, y, z, X, Y, Z, width, kind = "box", depth = width) {
    const diff = new Vector3(X - x, Y - y, Z - z);
    const length = diff.length();
    const q = new Quaternion().setFromUnitVectors(up, diff.normalize());
    shape(
      kind,
      tone,
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      width,
      length,
      depth,
      q,
    );
  }
  function box(tone, x, y, z, w, h, d) {
    shape("box", tone, x, y, z, w, h, d);
  }
  function mesh() {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(verts, 3));
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geometry.userData.rgb = new Uint32Array(rgb);
    geometry.computeBoundingSphere();
    return new Mesh(
      geometry,
      new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }),
    );
  }
  return { box, shape, bar, face, quad, mesh };
}
export function rng(seed) {
  let state = seed;
  return () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function disposeTree(root) {
  const geometries = new Set(),
    materials = new Set();
  root.traverse((node) => {
    if (node.isMesh) {
      geometries.add(node.geometry);
      materials.add(node.material);
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
  root.clear();
}
