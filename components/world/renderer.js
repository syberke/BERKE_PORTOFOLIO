import {
  Frustum,
  Matrix4,
  Mesh,
  WebGLRenderer,
  Raycaster,
  Vector2,
} from "three";
import { disposeModel } from "../3d/load.mjs";
import { position, studioCamera, project, surfaceData } from "./projection.mjs";

import { loadRoom, lighting, attachMaps } from "./interior.mjs";
import { partitionRoom, motionQuality } from "./visibility.mjs";
import { vistaOffsets, vistaUV } from "./window.mjs";
function textureData(maps, low = false) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const data = {};
  for (const [name, tex] of Object.entries(maps)) {
    const scale = Math.min(
      1,
      (low ? 1000 : 1792) / Math.max(tex.image.width, tex.image.height),
    );
    const width = Math.round(tex.image.width * scale),
      height = Math.round(tex.image.height * scale);
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(tex.image, 0, 0, width, height);
    const pixels = new Uint32Array(
      ctx.getImageData(0, 0, width, height).data.buffer,
    );
    data[name] = { pixels, width, height };
  }
  return data;
}

export async function createRenderer(host, signal, present, full = false) {
  const compact = matchMedia("(pointer:coarse), (max-width:760px)").matches;
  let { scene, maps } = await loadRoom(signal, full);
  let switchId = 0;
  partitionRoom(scene);
  const quality = motionQuality();
  const panes = [],
    tiles = [],
    visible = [];
  const frustum = new Frustum(),
    clip = new Matrix4();
  const shell = [];
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    if (/^(vista|sky)/.test(node.name)) shell.push(node);
    if (node.userData.glass) panes.push(node);
    if (
      node.parent === scene &&
      !node.userData.glass &&
      node.geometry.boundingBox &&
      !node.name.includes("__")
    )
      tiles.push(node);
  });
  if (signal.aborted) {
    disposeModel(scene);
    return;
  }
  const camera = studioCamera();
  const actors = [];
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const part = node.name.split("__")[1];
    if (!part) return;
    node.updateMatrix();
    actors.push({ node, part, base: node.matrix.clone() });
    node.matrixAutoUpdate = false;
  });
  function move(movement) {
    for (const { node, part, base } of actors) {
      if (!movement?.[part]) continue;
      node.matrix.multiplyMatrices(movement[part], base);
      node.matrixWorldNeedsUpdate = true;
    }
    // WebGL updates world matrices in render. CPU picking needs the same update.
    if (!gl) scene.updateMatrixWorld();
  }
  let canvas = document.createElement("canvas"),
    worker,
    gl,
    ctx,
    busy = false,
    waiting,
    held,
    active;
  const webgl = canvas.getContext("webgl2", {
    antialias: !compact,
    alpha: true,
    powerPreference: "low-power",
  });
  if (webgl) {
    try {
      gl = new WebGLRenderer({
        canvas,
        context: webgl,
        antialias: !compact,
        alpha: true,
      });
      gl.setClearColor(0x111326, 0);
    } catch {
      canvas = document.createElement("canvas");
    }
  }
  function display(frame) {
    active = frame;
    const { pose, w, h } = frame;
    if (!gl) position(camera, pose, w, h);
    present((point) => project(camera, point, w, h), w, h, frame);
    const engine = gl ? "webgl" : "cpu";
    if (host.dataset.engine !== engine) host.dataset.engine = engine;
  }
  function software() {
    for (const tile of tiles) tile.visible = true;
    ctx = canvas.getContext("2d", { alpha: true });
    for (const { node, base } of actors) {
      node.matrix.copy(base);
      node.matrixWorldNeedsUpdate = true;
    }
    const parts = surfaceData(scene, textureData(maps, compact));
    worker = new Worker(new URL("./paint.worker.js", import.meta.url), {
      type: "module",
    });
    worker.postMessage({ parts }, [
      ...new Set(
        parts.flatMap((part) => [
          part.xyz.buffer,
          part.st.buffer,
          part.tex.pixels.buffer,
          part.points.buffer,
        ]),
      ),
    ]);
    worker.onmessage = ({ data: { buffer, width, height } }) => {
      if (signal.aborted) return;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.putImageData(
        new ImageData(new Uint8ClampedArray(buffer), width, height),
        0,
        0,
      );
      move(held.movement);
      display(held);
      busy = false;
      if (waiting) {
        const latest = waiting;
        waiting = null;
        render(latest);
      }
    };
    worker.onerror = () => {
      host.dataset.engine = "poster";
    };
  }
  function lost() {
    gl.dispose();
    gl = null;
    canvas.removeEventListener("webglcontextlost", lost);
    canvas = document.createElement("canvas");
    host.replaceChildren(canvas);
    software();
    if (active) render(active);
  }
  if (!gl) software();
  else canvas.addEventListener("webglcontextlost", lost);
  host.replaceChildren(canvas);
  function render(frame) {
    if (signal.aborted) return;
    if (busy) {
      if (!waiting?.finish || frame.finish) waiting = frame;
      return;
    }
    const { pose, w, h, moving } = frame;
    if (!w || !h) return;

    const cutaway = pose[2] > 9.93 || pose[1] > 7.23;
    for (const node of shell) node.visible = !cutaway;
    const windows = full
      ? {
          sky: vistaOffsets(pose, true, frame.time || 0),
          bay: vistaOffsets(pose, false, frame.time || 0),
        }
      : null;
    const budget = gl
      ? compact
        ? moving
          ? 490000
          : 840000
        : moving
          ? 1240000
          : 1950000
      : moving
        ? compact
          ? 115000
          : 221000
        : compact
          ? 485000
          : 1100000;
    const ratio =
      (gl ? quality(performance.now(), moving) : 1) *
      Math.min(
        devicePixelRatio,
        compact ? 1.28 : 1.6,
        Math.sqrt(budget / (w * h)),
      );
    const width = Math.ceil(w * ratio),
      height = Math.ceil(h * ratio);
    position(camera, pose, w, h);
    if (gl) {
      if (canvas.width !== width || canvas.height !== height)
        gl.setSize(width, height, false);
      move(frame.movement);
      frustum.setFromProjectionMatrix(
        clip.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      );
      for (const node of tiles)
        node.visible =
          !(cutaway && node.name === "vista") &&
          frustum.intersectsBox(node.geometry.boundingBox);
      for (const node of panes) {
        if (!node.visible || !frustum.intersectsObject(node)) continue;
        const attr = node.geometry.attributes.uv;
        vistaUV(node.userData.glass, attr.array, windows[node.name]);
        attr.needsUpdate = true;
      }
      gl.render(scene, camera);
      display(frame);
    } else {
      busy = true;
      held = frame;
      worker.postMessage({
        cutaway,
        windows,
        movement: frame.movement,
        width,
        height,
        camera: {
          projectionMatrix: { elements: camera.projectionMatrix.elements },
          matrixWorldInverse: { elements: camera.matrixWorldInverse.elements },
        },
      });
    }
  }
  const ray = new Raycaster();
  function pick(x, y) {
    if (!active) return null;
    position(camera, active.pose, active.w, active.h);
    ray.setFromCamera(
      new Vector2((2 * x) / active.w - 1, 1 - (2 * y) / active.h),
      camera,
    );
    visible.length = 0;
    frustum.setFromProjectionMatrix(
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    scene.traverseVisible((n) => {
      if (n instanceof Mesh && frustum.intersectsObject(n)) visible.push(n);
    });
    const hit = ray.intersectObjects(visible, false)[0];
    if (!hit) return null;
    const point = Object.assign(hit.point.toArray(), {
      part:
        hit.object.name.split("__")[1] ||
        (["sky", "bay"].includes(hit.object.name) ? hit.object.name : null),
    });
    return point;
  }
  return {
    render,
    pick,
    async setLight(day) {
      const id = ++switchId;
      const next = await lighting(day, full, signal);
      if (signal.aborted || id !== switchId) {
        for (const t of Object.values(next)) t.dispose();
        return false;
      }
      if (!gl && worker) {
        const data = textureData(next, compact);
        worker.postMessage(
          { relight: data },
          Object.values(data).map((tex) => tex.pixels.buffer),
        );
      }
      attachMaps(scene, next);
      for (const tex of Object.values(maps)) tex.dispose();
      maps = next;
      return true;
    },
    dispose() {
      worker?.terminate();
      canvas.removeEventListener("webglcontextlost", lost);
      disposeModel(scene);
      gl?.dispose();
      gl?.forceContextLoss();
      canvas.remove();
      delete host.dataset.engine;
    },
  };
}
