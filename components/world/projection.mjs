import { Matrix4, Vector3, PerspectiveCamera } from "three";

import { boundsFor, inView } from "./visibility.mjs";
import { vistaUV } from "./window.mjs";
import { heightFactor } from "./framing.mjs";
export { blendFrame, focusPose, frames, screenMatrix } from "./framing.mjs";

// The camera's field of view follows the desk width across different displays.
export function studioCamera() {
  return new PerspectiveCamera(45, 1, 0.04, 60);
}
export function position(camera, pose, w, h) {
  const [x, y, z, X, Y, Z, width] = pose;
  camera.aspect = w / h;
  camera.position.set(x, y, z);
  camera.lookAt(X, Y, Z);
  let size = heightFactor(camera.aspect) * width;
  // Reserve room for the controls on the floor plan, including portrait screens.
  const wide = Math.min(1, Math.max(0, (z - 13.66) / 9.94));
  size +=
    (Math.max(26.75 / camera.aspect, h < 510 ? 24.45 : 21.58) - size) * wide;
  camera.fov =
    (2 *
      Math.atan(
        (0.5 * size) / camera.position.distanceTo(new Vector3(X, Y, Z)),
      ) *
      180) /
    Math.PI;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
export function project(camera, point, width, height) {
  const p = new Vector3(...point).applyMatrix4(camera.matrixWorldInverse);
  const depth = -p.z;
  p.applyMatrix4(camera.projectionMatrix);
  return [((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2, p.z, depth];
}

// CPU path shares geometry, lighting and camera with the WebGL renderer.
// Quantized geometry is decoded once. Per-pixel reciprocal depth is used for
// visibility and perspective-correct UV interpolation.
export function surfaceData(root, textures) {
  root.updateMatrixWorld(true);
  const parts = [];
  root.traverse((node) => {
    if (!node.isMesh) return;
    const { position: p, uv } = node.geometry.attributes;
    const n = p.count,
      xyz = new Float32Array(n * 3),
      st = new Float32Array(n * 2);
    const v = new Vector3(),
      tex = textures[node.name.split("__")[0]];
    if (!tex) throw Error("Missing atlas for " + node.name);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(p, i)
        .applyMatrix4(node.matrixWorld)
        .toArray(xyz, i * 3);
      // Keep normalized coordinates. Daylight and evening maps have
      // different pixel dimensions, and the worker reuses this geometry.
      st[i * 2] = uv.getX(i);
      st[i * 2 + 1] = node.userData.glass ? 1 - uv.getY(i) : uv.getY(i);
    }
    const glass = node.userData.glass;
    parts.push({
      bounds: boundsFor(xyz),
      glass,
      atlas: node.name.split("__")[0],
      part: node.name.split("__")[1],
      xyz,
      st,
      tex,
      index: node.geometry.index.array,
      points: new Float32Array(n * 5),
    });
  });
  return parts;
}
export function paintStudio(
  camera,
  parts,
  w,
  h,
  pixels,
  depth,
  movement = {},
  overlay = false,
  cutaway = false,
  windows = null,
) {
  const clip = new Matrix4().multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse,
  );
  if (!overlay) {
    depth.fill(0);
    pixels.fill(0);
  }
  const scratch = new Float32Array(20);
  for (const {
    bounds,
    glass,
    atlas,
    xyz,
    st,
    tex,
    index,
    points: p,
    part,
  } of parts) {
    if (cutaway && (atlas === "vista" || atlas === "sky" || atlas === "lining"))
      continue;
    const m =
      part && movement[part]
        ? new Matrix4().multiplyMatrices(clip, movement[part]).elements
        : clip.elements;
    if (bounds && !inView(m, bounds)) continue;
    if (glass && windows?.[atlas]) {
      vistaUV(glass, st, windows[atlas]);
      for (let i = 1; i < st.length; i += 2) st[i] = 1 - st[i];
    }
    const map = tex.pixels,
      tw = tex.width;
    for (let k = 0, i = 0, t = 0; k < xyz.length; k += 3, i += 5, t += 2) {
      const x = xyz[k],
        y = xyz[k + 1],
        z = xyz[k + 2];
      const wClip = m[3] * x + m[7] * y + m[11] * z + m[15];
      const d = wClip >= 0.04 ? 1 / wClip : 1;
      p[i] = (1 + (m[0] * x + m[4] * y + m[8] * z + m[12]) * d) * w * 0.5;
      p[i + 1] = (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * d) * h * 0.5;
      p[i + 2] = wClip >= 0.04 ? d : -1000 + wClip;
      p[i + 3] = st[t] * (tw - 1) * d;
      p[i + 4] = st[t + 1] * (tex.height - 1) * d;
    }
    for (let k = 0; k < index.length; k += 3) {
      const a = index[k] * 5,
        b = index[k + 1] * 5,
        c = index[k + 2] * 5;

      if (p[a + 2] > 0 && p[b + 2] > 0 && p[c + 2] > 0) {
        if (
          (p[a] < 0 && p[b] < 0 && p[c] < 0) ||
          (p[a] > w && p[b] > w && p[c] > w) ||
          (p[a + 1] < 0 && p[b + 1] < 0 && p[c + 1] < 0) ||
          (p[a + 1] > h && p[b + 1] > h && p[c + 1] > h)
        )
          continue;
        raster(p, a, b, c);
        continue;
      }
      if (p[a + 2] < 0 && p[b + 2] < 0 && p[c + 2] < 0) continue;
      // Clip triangles crossing the lens in homogeneous space. Dropping the
      // entire face creates holes when looking along a wall or across the floor.
      let n = 0;
      for (const [u, v] of [
        [a, b],
        [b, c],
        [c, a],
      ]) {
        const iu = p[u + 2] > 0,
          iv = p[v + 2] > 0;
        if (iu) {
          for (let i = 0; i < 5; i++) scratch[n++] = p[u + i];
        }
        if (iu === iv) continue;
        const front = iu ? u : v,
          back = iu ? v : u,
          df = 1 / p[front + 2],
          db = 1000 + p[back + 2];
        const q = (0.04 - db) / (df - db);
        for (let i = 0; i < 5; i++) {
          if (i === 2) {
            scratch[n++] = 25;
            continue;
          }
          const mid = i === 0 ? w / 2 : i === 1 ? h / 2 : 0;
          scratch[n++] =
            mid +
            25 *
              ((p[front + i] - mid) * df * q + (p[back + i] - mid) * (1 - q));
        }
      }
      raster(scratch, 0, 5, 10);
      if (n === 20) raster(scratch, 0, 10, 15);
    }
    function raster(p, a, b, c) {
      const x = p[a],
        y = p[a + 1],
        X = p[b],
        Y = p[b + 1],
        u = p[c],
        v = p[c + 1];
      const top = Math.max(0, Math.ceil(Math.min(y, Y, v) - 0.5)),
        bottom = Math.min(h, Math.ceil(Math.max(y, Y, v) - 0.5));
      const left = Math.max(0, Math.ceil(Math.min(x, X, u) - 0.5)),
        right = Math.min(w, Math.ceil(Math.max(x, X, u) - 0.5));
      if (top >= bottom || left >= right) return;
      const det = (Y - v) * (x - u) + (u - X) * (y - v);
      if (Math.abs(det) < 1e-6) return;
      const da = (Y - v) / det,
        db = (v - y) / det;
      for (let j = top; j < bottom; j++) {
        let A = (left + 0.5 - u) * da + ((u - X) * (j + 0.5 - v)) / det;
        let B = (left + 0.5 - u) * db + ((x - u) * (j + 0.5 - v)) / det;
        // Large faces passing the near clip plane can cover a tiny wedge
        // of a very wide bounding box. Limit scanlines to that wedge.
        let lo = 0,
          hi = right - left;
        if (hi > 32) {
          const dc = -da - db,
            C = 1 - A - B;
          if (da > 0) lo = Math.max(lo, Math.floor(-A / da));
          else if (da < 0) hi = Math.min(hi, Math.ceil(-A / da) + 1);
          if (db > 0) lo = Math.max(lo, Math.floor(-B / db));
          else if (db < 0) hi = Math.min(hi, Math.ceil(-B / db) + 1);
          if (dc > 0) lo = Math.max(lo, Math.floor(-C / dc));
          else if (dc < 0) hi = Math.min(hi, Math.ceil(-C / dc) + 1);
          A += da * lo;
          B += db * lo;
        }
        let l = j * w + left + lo;
        for (let i = lo; i < hi; i++, l++, A += da, B += db) {
          const C = 1 - A - B;
          if (A < 0 || B < 0 || C < 0) continue;
          const d = A * p[a + 2] + B * p[b + 2] + C * p[c + 2];
          if (depth[l] >= d) continue;
          depth[l] = d;
          const U =
            (0.5 + (A * p[a + 3] + B * p[b + 3] + C * p[c + 3]) / d) | 0;
          const V =
            (0.5 + (A * p[a + 4] + B * p[b + 4] + C * p[c + 4]) / d) | 0;
          pixels[l] = map[V * tw + U];
        }
      }
    }
  }
}
