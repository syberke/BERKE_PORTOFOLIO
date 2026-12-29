import { Frustum, Matrix4 } from "three";

// A small scanline z-buffer for browsers without a WebGL 2 context.
// Interpolate clip-space depth after perspective division so overlapping
// railings, hair and flower petals occlude correctly even as the camera moves.
export function raster(width, height, pixels) {
  const depth = new Float32Array(width * height);
  const view = new Matrix4(),
    model = new Matrix4(),
    frustum = new Frustum();
  const projected = new Float64Array(9);
  const backdrop = new Uint32Array(pixels.length);
  const baseDepth = new Float32Array(depth.length);
  const previous = new Matrix4();
  let valid = false;
  const still = (node) => {
    if (node.userData.stationary) draw(node);
  };
  const animated = (node) => {
    if (!node.userData.stationary) draw(node);
  };
  function band(x, y, z, X, Y, Z, u, v, w, U, V, W, rgb) {
    if (Y <= y || V <= v) return;
    const start = Math.max(0, Math.ceil(Math.max(y, v) - 0.5)),
      end = Math.min(height, Math.ceil(Math.min(Y, V) - 0.5));
    const dx = (X - x) / (Y - y),
      dz = (Z - z) / (Y - y),
      du = (U - u) / (V - v),
      dw = (W - w) / (V - v);
    for (let row = start; row < end; row++) {
      let left = x + (row + 0.5 - y) * dx,
        right = u + (row + 0.5 - v) * du,
        a = z + (row + 0.5 - y) * dz,
        b = w + (row + 0.5 - v) * dw;
      if (left > right) {
        const t = left;
        left = right;
        right = t;
        const tmp = a;
        a = b;
        b = tmp;
      }
      const first = Math.max(0, Math.ceil(left - 0.5)),
        last = Math.min(width, Math.ceil(right - 0.5));
      if (first >= last) continue;
      const step = (b - a) / (right - left);
      let at = a + (first + 0.5 - left) * step;
      const stop = row * width + last;
      for (let i = row * width + first; i < stop; i++, at += step) {
        if (at < depth[i]) {
          depth[i] = at;
          pixels[i] = rgb;
        }
      }
    }
  }
  function triangle(x, y, z, X, Y, Z, u, v, w, rgb) {
    if (y > Y) {
      const m = x,
        n = y,
        k = z;
      x = X;
      y = Y;
      z = Z;
      X = m;
      Y = n;
      Z = k;
    }
    if (Y > v) {
      const m = X,
        n = Y,
        k = Z;
      X = u;
      Y = v;
      Z = w;
      u = m;
      v = n;
      w = k;
    }
    if (y > Y) {
      const m = x,
        n = y,
        k = z;
      x = X;
      y = Y;
      z = Z;
      X = m;
      Y = n;
      Z = k;
    }
    if (
      v < 0 ||
      y >= height ||
      (x < 0 && X < 0 && u < 0) ||
      (x >= width && X >= width && u >= width)
    )
      return;
    band(x, y, z, u, v, w, x, y, z, X, Y, Z, rgb);
    band(x, y, z, u, v, w, X, Y, Z, u, v, w, rgb);
  }
  function draw(node) {
    if (!node.isMesh || !frustum.intersectsObject(node)) return;
    const data = node.geometry.attributes.position.array;
    const colors = node.geometry.userData.rgb;
    const m = model.multiplyMatrices(view, node.matrixWorld).elements;
    const p = projected;
    for (let i = 0, k = 0; i < data.length; i += 9, k++) {
      let behind = 0;
      for (let j = 0; j < 9; j += 3) {
        const x = data[i + j],
          y = data[i + j + 1],
          z = data[i + j + 2];
        const w = x * m[3] + y * m[7] + z * m[11] + m[15];
        if (w < 0.08) {
          behind++;
          continue;
        }
        const d = 1 / w;
        p[j] = (1 + (x * m[0] + y * m[4] + z * m[8] + m[12]) * d) * 0.5 * width;
        p[j + 1] =
          (1 - (x * m[1] + y * m[5] + z * m[9] + m[13]) * d) * 0.5 * height;
        p[j + 2] = (x * m[2] + y * m[6] + z * m[10] + m[14]) * d;
      }
      if (!behind)
        triangle(
          p[0],
          p[1],
          p[2],
          p[3],
          p[4],
          p[5],
          p[6],
          p[7],
          p[8],
          colors[k],
        );
      else if (behind !== 3) clip(data, i, m, colors[k]);
    }
  }
  // Clip the near plane. This matters for large triangles under the camera.
  function clip(data, i, m, ink) {
    const points = [];
    for (let j = i; j < i + 9; j += 3) {
      const x = data[j],
        y = data[j + 1],
        z = data[j + 2];
      points.push(
        [0, 1, 2, 3].map(
          (t) => x * m[t] + y * m[t + 4] + z * m[t + 8] + m[t + 12],
        ),
      );
    }
    const result = [];
    for (let j = 0; j < 3; j++) {
      const a = points[j],
        b = points[(j + 1) % 3];
      if (a[3] >= 0.08) result.push(a);
      if (a[3] >= 0.08 !== b[3] >= 0.08) {
        const f = (0.08 - a[3]) / (b[3] - a[3]);
        result.push(a.map((v, h) => v + (b[h] - v) * f));
      }
    }
    const poly = result.map(([x, y, z, w]) => [
      (1 + x / w) * width * 0.5,
      (1 - y / w) * height * 0.5,
      z / w,
    ]);
    for (let j = 1; j < poly.length - 1; j++) {
      const a = poly[0],
        b = poly[j],
        c = poly[j + 1];
      triangle(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], ink);
    }
  }
  return (scene, camera) => {
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(view);
    // Keep the depth plane as well as colour so moving petals and the train
    // can still pass behind the scenery without redrawing every tree.
    if (!valid || !previous.equals(view)) {
      pixels.fill(0);
      depth.fill(Infinity);
      scene.traverseVisible(still);
      previous.copy(view);
      backdrop.set(pixels);
      baseDepth.set(depth);
      valid = true;
    } else {
      pixels.set(backdrop);
      depth.set(baseDepth);
    }
    scene.traverseVisible(animated);
  };
}
