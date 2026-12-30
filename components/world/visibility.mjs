import {
  Box3,
  BufferGeometry,
  Float32BufferAttribute,
  Mesh,
  Vector3,
} from "three";

// Blender packs the walls and the furniture by texture, so a single mesh used
// to stretch across the room. Bucket whole triangles once, in world space.
// A face that straddles a cell is kept intact with its full bounding box.
export function partitionRoom(scene) {
  scene.updateMatrixWorld(true);
  const batches = [];
  scene.traverse((node) => {
    if (
      node.isMesh &&
      !node.name.includes("__") &&
      node.geometry.index.count > 9000
    )
      batches.push(node);
  });
  for (const node of batches) {
    const {
      index,
      attributes: { position, uv },
    } = node.geometry;
    const cells = new Map();
    const v = new Vector3();
    const coords = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++)
      v.fromBufferAttribute(position, i)
        .applyMatrix4(node.matrixWorld)
        .toArray(coords, i * 3);
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i),
        b = index.getX(i + 1),
        c = index.getX(i + 2);
      const axis = (k) =>
        Math.floor(
          (coords[a * 3 + k] + coords[b * 3 + k] + coords[c * 3 + k]) / 12,
        );
      const key = axis(0) + ":" + axis(2);
      if (!cells.has(key))
        cells.set(key, { ids: new Map(), positions: [], uvs: [], indices: [] });
      const cell = cells.get(key);
      for (const id of [a, b, c]) {
        if (!cell.ids.has(id)) {
          cell.ids.set(id, cell.ids.size);
          cell.positions.push(
            coords[id * 3],
            coords[id * 3 + 1],
            coords[id * 3 + 2],
          );
          cell.uvs.push(uv.getX(id), uv.getY(id));
        }
        cell.indices.push(cell.ids.get(id));
      }
    }
    for (const cell of cells.values()) {
      const g = new BufferGeometry();
      g.setAttribute("position", new Float32BufferAttribute(cell.positions, 3));
      g.setAttribute("uv", new Float32BufferAttribute(cell.uvs, 2));
      g.setIndex(cell.indices);
      g.computeBoundingBox();
      const tile = new Mesh(g, node.material);
      tile.name = node.name;
      tile.matrixAutoUpdate = false;
      scene.add(tile);
    }
    node.removeFromParent();
    node.geometry.dispose();
  }
}

// Conservative plane test for the worker. Use the farthest corner along
// each plane normal, including during a turn or an animated object pivot.
export function boundsFor(xyz) {
  const { min, max } = new Box3().setFromArray(xyz);
  return [...min.toArray(), ...max.toArray()];
}
export function inView(m, b) {
  for (let i = 0; i < 3; i++) {
    for (let sign = -1; sign <= 1; sign += 2) {
      const x = m[3] + sign * m[i],
        y = m[7] + sign * m[i + 4],
        z = m[11] + sign * m[i + 8];
      if (
        x * b[x > 0 ? 3 : 0] +
          y * b[y > 0 ? 4 : 1] +
          z * b[z > 0 ? 5 : 2] +
          m[15] +
          sign * m[12 + i] <
        -1e-5
      )
        return false;
    }
  }
  return true;
}

// Sample consecutive frames during a camera move only. Short stalls shouldn't
// resize the GPU buffer, and fast frames must be sustained before stepping up.
export function motionQuality() {
  let last = null,
    slow = 0,
    fast = 0,
    level = 0;
  const scales = [1, 0.82, 0.68];
  return (time, moving) => {
    if (!moving) {
      last = null;
      slow = fast = 0;
      return 1;
    }
    const dt = last === null ? 0 : time - last;
    last = time;
    slow = dt > 31 && dt < 500 ? slow + 1 : 0;
    fast = dt > 0 && dt < 19 ? fast + 1 : 0;
    if (slow >= 5 && level < scales.length - 1) {
      level++;
      slow = 0;
    }
    if (fast >= 90 && level > 0) {
      level--;
      fast = 0;
    }
    return scales[level];
  };
}
