import { PerspectiveCamera, Scene, Vector3 } from "three";
import { seaside } from "./seaside.mjs";
import { traveler } from "./traveler.mjs";
import { disposeTree } from "./geometry.mjs";
import { clamp, stops } from "./walk.mjs";

const blend = (a, b, t) => a + (b - a) * t;
const pos = new Vector3();
export function diorama() {
  const scene = new Scene();
  const camera = new PerspectiveCamera(47, 1, 0.08, 110);
  const coast = seaside();
  scene.add(coast.root);
  let actor,
    selected = -1,
    last = 0;
  function compose(player, castIndex, progress, w, h, time) {
    if (selected !== castIndex) {
      if (actor) {
        scene.remove(actor.root);
        disposeTree(actor.root);
      }
      actor = traveler(castIndex);
      scene.add(actor.root);
      selected = castIndex;
    }
    const portrait = w / h < 0.88;
    actor.root.position.set(player.x, 0, player.z);
    actor.root.rotation.y = player.angle;
    actor.pose(time, player.phase, player.speed);
    if (last !== time || time === 0) coast.update(time);
    last = time;
    const yaw = blend(-0.132, player.yaw, progress);
    const distance = blend(
      portrait ? 6.46 : 4.76,
      portrait ? 11.75 : 9.63,
      progress,
    );
    const height = blend(
      portrait ? 1.12 : 1.287,
      portrait ? 3.88 : 3.68,
      progress,
    );
    const tilt = blend(
      portrait ? 0.099 : 0.018,
      portrait ? 0.142 : 0.137,
      progress,
    );
    const shift = (1 - progress) * (portrait ? 0 : 0.418);
    camera.position.set(
      player.x + Math.sin(yaw) * distance,
      height,
      player.z + distance * Math.cos(yaw),
    );
    coast.clearSight(player, yaw, distance);
    camera.rotation.set(-tilt, yaw, 0, "YXZ");
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -shift;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    const horizon =
      0.5 - Math.tan(tilt) * camera.projectionMatrix.elements[5] * 0.5;
    const skyWidth = Math.max(w * 1.148, h * 2.53);
    return {
      skyWidth,
      skyTop: horizon * h - (skyWidth * 601) / 2021,
      skyLeft: (w - skyWidth) * (0.46 - 0.35 * Math.sin(yaw)),
    };
  }
  function pin(n, width, height) {
    const stop = stops[n];
    pos
      .set(stop.x, stop.height, stop.z - (n < 2 ? 1.47 : 1.24))
      .project(camera);
    if (
      pos.z > 1 ||
      pos.z < 0 ||
      Math.abs(pos.x) > 1 - (0.92 * 96) / width ||
      pos.y > 1 - 184 / height ||
      pos.y < -0.64
    )
      return null;
    return [
      clamp(((1 + pos.x) * width) / 2, 57, width - 57),
      ((1 - pos.y) * height) / 2,
    ];
  }
  return { scene, camera, compose, pin, dispose: () => disposeTree(scene) };
}
