import {
  Mesh,
  MeshBasicMaterial,
  DoubleSide,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  Scene,
  Raycaster,
  Vector2,
} from "three";
import { loader, disposeModel } from "../3d/load.mjs";
import { position, studioCamera, project, surfaceData } from "./projection.mjs";

// REPLACE_WITH_MY_MEDIA. Keep both externally baked atlases paired with the GLB.
const folder = "/studio/";
async function loadRoom(signal) {
  const texture = new TextureLoader();
  const maps = {};
  let model;
  try {
    const r = await fetch(folder + "studio.glb", { signal });
    if (!r.ok) throw Error("Studio model unavailable");
    model = (await loader().parseAsync(await r.arrayBuffer(), folder)).scene;
    const jobs = await Promise.allSettled(
      ["shell", "objects"].map(async (name) => {
        const map = await texture.loadAsync(folder + name + ".webp");
        map.flipY = false;
        map.colorSpace = SRGBColorSpace;
        map.anisotropy = 3;
        maps[name] = map;
      }),
    );
    if (jobs.some((x) => x.status === "rejected") || signal.aborted)
      throw Error("Texture load interrupted");
    model.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      node.material.dispose();
      node.material = new MeshBasicMaterial({
        map: maps[node.name],
        side: DoubleSide,
      });
    });
    const scene = new Scene();
    scene.add(model);
    return { scene, maps };
  } catch (e) {
    for (const tex of Object.values(maps)) tex.dispose();
    if (model) disposeModel(model);
    throw e;
  }
}
function textureData(maps) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const data = {};
  for (const [name, tex] of Object.entries(maps)) {
    const { width, height } = tex.image;
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(tex.image, 0, 0);
    const pixels = new Uint32Array(
      ctx.getImageData(0, 0, width, height).data.buffer,
    );
    data[name] = { pixels, width, height };
  }
  return data;
}

export async function createRenderer(host, signal, present) {
  const { scene, maps } = await loadRoom(signal);
  if (signal.aborted) {
    disposeModel(scene);
    return;
  }
  const camera = studioCamera();
  let canvas = document.createElement("canvas"),
    worker,
    gl,
    ctx,
    busy = false,
    waiting,
    held,
    active;
  const webgl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  if (webgl) {
    try {
      gl = new WebGLRenderer({ canvas, context: webgl, antialias: true });
      gl.setClearColor(0x151021);
    } catch {
      canvas = document.createElement("canvas");
    }
  }
  function display(frame) {
    active = frame;
    const { pose, w, h } = frame;
    position(camera, pose, w, h);
    present((point) => project(camera, point, w, h), w, h);
    host.dataset.engine = gl ? "webgl" : "cpu";
  }
  function software() {
    ctx = canvas.getContext("2d", { alpha: false });
    const parts = surfaceData(scene, textureData(maps));
    worker = new Worker(new URL("./paint.worker.js", import.meta.url), {
      type: "module",
    });
    worker.postMessage(
      { parts },
      parts.flatMap((part) => [
        part.xyz.buffer,
        part.st.buffer,
        part.tex.pixels.buffer,
        part.points.buffer,
      ]),
    );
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
      waiting = frame;
      return;
    }
    const { pose, w, h, moving } = frame;
    if (!w || !h) return;
    const budget = gl ? 2550000 : moving ? 167000 : 1370000;
    const ratio = Math.min(devicePixelRatio, 1.65, Math.sqrt(budget / (w * h)));
    const width = Math.ceil(w * ratio),
      height = Math.ceil(h * ratio);
    position(camera, pose, w, h);
    if (gl) {
      if (canvas.width !== width || canvas.height !== height)
        gl.setSize(width, height, false);
      gl.render(scene, camera);
      display(frame);
    } else {
      busy = true;
      held = frame;
      worker.postMessage({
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
    const [hit] = ray.intersectObjects(scene.children, true);
    return hit?.point.toArray() ?? null;
  }
  return {
    render,
    pick,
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
