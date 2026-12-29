import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Box3, Vector3 } from "three";

export function disposeModel(scene) {
  const resources = new Set();
  scene.traverse(({ geometry, material }) => {
    if (geometry) resources.add(geometry);
    if (!material) return;
    for (const m of [material].flat()) {
      resources.add(m);
      for (const prop of Object.values(m))
        if (prop?.isTexture) resources.add(prop);
    }
  });
  for (const resource of resources) {
    resource.dispose();
    resource.image?.close?.();
  }
}

export function loader() {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}

export function normalize(scene) {
  const bounds = new Box3().setFromObject(scene, true);
  const center = bounds.getCenter(new Vector3());
  const radius = Math.max(...bounds.getSize(new Vector3()).toArray()) / 2;
  if (!radius || !isFinite(radius)) throw new Error("No visible mesh");
  scene.position.sub(center).multiplyScalar(0.94 / radius);
  scene.scale.multiplyScalar(0.94 / radius);
  scene.updateMatrixWorld(true);
  return scene;
}
