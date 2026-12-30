import { Matrix4, Quaternion, Euler, Vector3 } from "three";
import { curtainMotion } from "./window.mjs";

const tau = Math.PI * 2;
const clamp = (t) => Math.max(0, Math.min(1, t));
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const pulse = (t, length = 1) => Math.sin(Math.PI * clamp(t / length)) ** 2;
const wobble = (t, length = 1) =>
  pulse(t, length) * Math.sin((t / length) * tau * 2);
const tilt = (
  p,
  rotation = [0, 0, 0],
  offset = [0, 0, 0],
  scale = [1, 1, 1],
) => {
  const pivot = new Vector3(...p);
  const matrix = new Matrix4().compose(
    new Vector3(...offset).add(pivot),
    new Quaternion().setFromEuler(new Euler(...rotation)),
    new Vector3(...scale),
  );
  return matrix.multiply(new Matrix4().makeTranslation(-p[0], -p[1], -p[2]));
};

// Rigid pivots match the Blender bones. Share the resulting model-space matrices
// with the WebGL meshes and the depth-buffered worker.
export function movements(
  t,
  events,
  flags,
  reduce = false,
  now = new Date(),
  fps = 12,
) {
  // Keep the worker's cheaper exposure rate independent of the camera.
  // WebGL can animate the same pivots more often.
  if (!reduce) t = Math.floor(t * fps) / fps;
  const age = (id) => (reduce ? Infinity : t - (events[id] ?? -Infinity));
  const hit = (id, duration = 1) => pulse(age(id), duration);
  const sway = (id, duration = 1) =>
    Number.isFinite(age(id)) ? wobble(age(id), duration) : 0;
  const time = reduce ? 0 : t;
  const sec = now.getUTCSeconds(),
    min = now.getUTCMinutes() + sec / 60,
    hour = ((now.getUTCHours() + 7) % 12) + min / 60;
  const clock = [6.903, 5.643, -1.19];
  const purr = age("cat");
  const raised =
    smooth((purr - 0.46) / 0.47) * (1 - smooth((purr - 3.25) / 0.47));
  const lick =
    raised *
    (0.5 - 0.5 * Math.cos((time - (events.cat ?? 0) - 0.91) * tau * 1.49));
  const nod = hit("cat", 0.72),
    breathe = 0.018 * Math.sin(time * 2.52);
  const head = tilt(
    [3.34, 1.58, 6.35],
    [
      0.092 * hit("cat", 3.9) + 0.24 * raised + 0.158 * lick - 0.196 * nod,
      0.143 - 0.552 * raised + 0.099 * Math.sin(time * 0.766),
      0.124 * raised - 0.073 * nod,
    ],
    [0, breathe - 0.072 * lick, 0],
  );
  const blink = reduce ? 0 : Math.max(pulse(time % 4.77, 0.26), 0.91 * lick);
  const reach = tilt(
    [3.06, 1.02, 6.591],
    [1.09 * raised, 0, 0.044 * raised],
    [0.013 * raised, 0.262 * raised, 0.198 * raised],
  );
  const whisker = sway("cat", 1.3) + 0.12 * Math.sin(time * 2.8);
  const child = (pivot, rot, offset, scale) =>
    head.clone().multiply(tilt(pivot, rot, offset, scale));
  const spin = flags.deck ? time - (events.deck ?? 0) : 0;
  const tick = sway("clock", 1.18) * 0.36;
  const fan = flags.fan ? time - (events.fan ?? 0) : 0;
  const keys = hit("skills", 0.9);
  const ring = hit("mail", 1.2);
  const roll = hit("game", 1);
  const read = hit("journey", 1.1);
  const action = hit("projects", 1.12);

  const flutter = reduce ? 0 : Math.sin(time * 1.63);
  const { position, velocity } = curtainMotion(
    age("drapes"),
    flags.drapes,
    flags.pull,
  );
  // Shear relative to the rail instead of rotating the entire panel. The
  // rings stay on the rod, the bottom trails the pull and folds flatten
  // slightly as the fabric stretches. The lining follows the same matrix.
  function curtain(side) {
    const anchor = side < 0 ? -6.05 : 5.57;
    const rail = 6.605;
    const spread = 1 + 1.97 * position;
    const wave = reduce ? 0 : Math.sin(time * 1.27 + side * 0.7);
    const lean = -side * 0.016 * velocity + 0.005 * wave;
    const billow = 0.006 * velocity ** 2 + 0.005 * flutter * side;
    const depth = 1 - position * (side < 0 ? 0.21 : 0.14);
    const matrix = new Matrix4().makeScale(spread, 1, depth);
    matrix.elements[4] = lean;
    matrix.elements[6] = billow;
    return matrix.setPosition(
      anchor * (1 - spread) - rail * lean,
      0,
      9.64 * (1 - depth) - rail * billow,
    );
  }
  const launch = hit("rocket", 2.5);
  const matrices = {
    scope: tilt(
      [0.714, 3.04, 8.164],
      [
        0.08 * sway("scope", 1.98),
        0.46 * hit("scope", 2.02),
        -0.24 * hit("scope", 1.84),
      ],
    ),
    drapeL: curtain(-1),
    drapeR: curtain(1),
    rocket: tilt(
      [7.52, 1.6, 6.87],
      [0.15 * sway("rocket", 2.5), launch * 5, 0],
      [0, 1.89 * launch, 0],
    ),
    orbits: tilt(
      [-2.94, 6.036, 7.623],
      [
        0.022 * flutter,
        time * 0.108 + tau * smooth(age("orbits") / 2.6),
        0.024 * flutter,
      ],
    ),
    dial: tilt(
      [7.012, 1.81, 4.61],
      [0.59 * sway("radio", 1.33), 0, 0],
      [0, 0, 0.103 * hit("radio", 1.42)],
    ),
    gallery: tilt(
      [6.33, 5.61, 9.84],
      [0.19 * hit("gallery", 1.75), 0.07 * sway("gallery", 1.75), 0],
      [0, 0.077 * hit("gallery", 1.66), -0.27 * hit("gallery", 1.66)],
    ),
    body: tilt([3.45, 0.41, 6.16], undefined, undefined, [1, 1 + breathe, 1]),
    head,
    paw: reach,
    eyes: child([3.335, 1.974, 7], undefined, undefined, [
      1,
      1 - 0.971 * blink,
      1,
    ]),
    earL: child([2.8, 2.39, 6.32], [0, 0, 0.241 * whisker]),
    earR: child([3.88, 2.39, 6.32], [0, 0, -0.16 * whisker]),
    mouth: child(
      [3.335, 1.74, 7],
      undefined,
      [0, -0.033 * nod, 0.022 * nod],
      [1, 0.34 + 1.42 * nod, 1],
    ),
    tongue: child(
      [3.335, 1.715, 7.06],
      [-0.15 * lick, 0, 0],
      [0, -0.088 * lick, 0.075 * lick - 0.046 * (1 - lick)],
      [0.9, 0.025 + 1.32 * lick, 0.35 + 0.721 * lick],
    ),
    tail: tilt(
      [4, 0.59, 5.87],
      [
        0.157 * Math.sin(time * 2.07),
        0.243 * Math.sin(time * 1.628),
        0.09 + 0.23 * raised + 0.214 * sway("cat", 2.6),
      ],
    ),
    chair: tilt(
      [-1.467, 0.48, 2.871],
      [0, hit("chair", 2.46) * 1.22 + sway("chair", 2.46) * 0.12, 0],
    ),
    cup: tilt(
      [-2.51, 0.48, 5.72],
      [0, 0, 0.17 * sway("cup", 1.44)],
      [0, 0.52 * hit("cup", 1.54), 0],
    ),
    pillows: tilt(
      [-6.867, 1.03, 6.654],
      [0.067 * sway("sofa", 1.62), 0, 0],
      [0, 0.515 * hit("sofa", 1.37) + 0.105 * hit("sofa", 2.23), 0],
    ),
    hour: tilt(clock, [0, 0, (-tau * hour) / 12 + tick]),
    minute: tilt(clock, [0, 0, (-tau * min) / 60 + tick]),
    second: tilt(clock, [0, 0, (-tau * sec) / 60 + tick]),
    fan: tilt(
      [6.956, 3.452, 0.108],
      [0, 0, reduce ? 0 : -fan * 4.79 + 0.63 * sway("fan", 1.28)],
    ),
    floorLamp: tilt([-6.64, 4.38, 1.918], [0, 0, sway("light", 1.33) * 0.17]),
    turntable: tilt(
      [6.873, 1.631, 3.124],
      [0, reduce ? 0 : spin * 3.41 + 0.38 * sway("deck", 1.47), 0],
    ),
    speaker: tilt(
      [6.947, 0.352, 4],
      [0, 0, 0],
      [0, 0.017 * Math.sin(spin * 12), 0.044 * Math.sin(spin * 12)],
    ),
    palm: tilt(
      [6.98, -0.94, 8.21],
      [0, 0, 0.14 * sway("palm", 2.02) + 0.012 * Math.sin(time * 1.56)],
    ),
    plant: tilt(
      [-4.44, 1.309, -0.79],
      [0, 0, 0.203 * sway("plant", 1.73) + 0.01 * Math.sin(time)],
    ),
    blinds: tilt([-3.59, 5.99, -1.08], undefined, undefined, [
      1,
      1 +
        (reduce
          ? Number(flags.rain)
          : flags.rain
            ? smooth(age("rain") / 0.875)
            : 1 - smooth(age("rain") / 0.875)) *
          0.382,
      1,
    ]),
    lamp: tilt(
      [-2.59, 3.512, -0.19],
      [0.19 * hit("lamp"), 0, 0.24 * sway("lamp")],
    ),
    phone: tilt(
      [2.78, 1.968, 0.312],
      [0, 0, 0.169 * sway("mail", 1.2)],
      [0, 0.397 * ring, 0.124 * ring],
    ),
    cart: tilt(
      [-2.895, 1.92, 0.626],
      [0, 0, 0.17 * roll],
      [0, 0.402 * roll, 0],
    ),
    keys: tilt(
      [-0.27, 1.49, 1],
      [0, 0.049 * sway("skills"), -0.028 * sway("skills")],
      [0, 0.04 * keys, 0],
    ),
    floppy: tilt(
      [-4.22, 1.46, 0.987],
      [0.37 * action, 0.25 * action, 0],
      [0, 0.363 * action, 0.144 * action],
    ),
    books: tilt(
      [2.453, 3.01, -0.71],
      [0.165 * read, 0, 0],
      [0, 0.214 * read, 0.21 * read],
    ),
    trophy: tilt(
      [3.49, 3.35, -0.99],
      [0, 4.5 * hit("awards", 1.36), 0],
      [0, 0.298 * hit("awards", 1.36), 0],
    ),
    photo: tilt(
      [0.956, 5.244, -1.466],
      [0.226 * hit("profile"), 0, 0.149 * sway("profile")],
      [0, 0, 0.157 * hit("profile")],
    ),
    vinyl: tilt(
      [2.542, 4.908, -0.779],
      [0, 0, -tau * smooth(age("reel") / 1.16)],
      [0, 0, 0.204 * hit("reel")],
    ),
  };
  return matrices;
}
