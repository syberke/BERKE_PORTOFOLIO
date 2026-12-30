import { Box3, Vector3, Frustum, Matrix4 } from "three";

// Partition the static room once on the worker. Reindexing by triangle centre
// keeps each face intact, including the large floor and ceiling triangles.
function batch(part, indices) {
  const xyz = [],
    st = [],
    index = [],
    map = new Map();
  for (const i of indices) {
    if (!map.has(i)) {
      map.set(i, xyz.length / 3);
      xyz.push(part.xyz[3 * i], part.xyz[3 * i + 1], part.xyz[3 * i + 2]);
      st.push(part.st[2 * i], part.st[2 * i + 1]);
    }
    index.push(map.get(i));
  }
  return {
    ...part,
    bounds: null,
    xyz: new Float32Array(xyz),
    st: new Float32Array(st),
    index: new Uint32Array(index),
    points: new Float32Array(map.size * 5),
  };
}
export function tileRoom(parts) {
  const result = [];
  for (const p of parts) {
    if (p.index.length < 4500 || p.part) {
      result.push(p);
      continue;
    }
    const buckets = new Map();
    const { index, xyz } = p;
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i] * 3,
        b = index[i + 1] * 3,
        c = index[i + 2] * 3;
      const key =
        Math.floor((xyz[a] + xyz[b] + xyz[c]) / 6) +
        32 * Math.floor((xyz[a + 1] + xyz[b + 1] + xyz[c + 1]) / 6) +
        1024 * Math.floor((xyz[a + 2] + xyz[b + 2] + xyz[c + 2]) / 6);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(index[i], index[i + 1], index[i + 2]);
    }
    for (const bucket of buckets.values()) result.push(batch(p, bucket));
  }
  for (const part of result) part.workerBox = new Box3().setFromArray(part.xyz);
  return result;
}
const frustum = new Frustum(),
  clip = new Matrix4(),
  box = new Box3();
const origin = new Vector3();
export function visibleTiles(camera, parts, movement = {}) {
  frustum.setFromProjectionMatrix(
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  origin.setFromMatrixPosition(clip.copy(camera.matrixWorldInverse).invert());
  const visible = [];
  for (const part of parts) {
    box.copy(part.workerBox);
    if (part.part && movement[part.part]) box.applyMatrix4(movement[part.part]);
    if (!frustum.intersectsBox(box)) continue;
    part.distance = box.distanceToPoint(origin);
    visible.push(part);
  }
  return visible.sort((a, b) => a.distance - b.distance);
}
