"use client";

import { Suspense, useEffect, useRef, useState, lazy } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei/core/AdaptiveDpr.js";
import { Mesh, ShaderMaterial, Vector3, MathUtils } from "three";
import { vertexShader, fragmentShader } from "./alloy.mjs";
import { loader, normalize, disposeModel } from "./load.mjs";

const Finish = lazy(() => import("./Finish"));

function Sculpture({ src, controls, alloy, ready, fail, warp, tint }) {
  const [model, setModel] = useState(null);
  const material = useRef(null);
  const object = useRef(null);
  const time = useRef(0);
  const shown = useRef(false);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const canvas = gl.domElement;
    const controller = new AbortController();
    let root, shader;
    const lost = (event) => {
      event.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", lost);
    async function load() {
      const response = await fetch(src, { signal: controller.signal });
      if (!response.ok) throw new Error("Model not available");
      const file = await loader().parseAsync(
        await response.arrayBuffer(),
        new URL(".", response.url).href,
      );
      root = file.scene;
      if (controller.signal.aborted) return disposeModel(root);
      normalize(root);
      if (alloy) {
        shader = new ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms: {
            uTime: { value: 0 },
            uWarp: { value: 1 },
            uTint: { value: new Vector3(1, 0.19, 0.035) },
          },
        });
        // Keep the authored materials for disposal when the scene is retired.
        root.traverse((part) => {
          if (!(part instanceof Mesh)) return;
          part.userData.original = part.material;
          part.material = shader;
        });
      }
      material.current = shader;
      setModel(root);
    }
    load().catch(() => {
      if (!controller.signal.aborted) fail();
    });
    return () => {
      controller.abort();
      canvas.removeEventListener("webglcontextlost", lost);
      if (root) {
        if (shader)
          root.traverse((part) => {
            if (part.isMesh) part.material = part.userData.original;
          });
        disposeModel(root);
      }
      shader?.dispose();
    };
  }, [gl, src, alloy, fail]);

  useFrame(({ performance }, delta) => {
    if (!model || !object.current) return;
    const dt = Math.min(delta, 0.05);
    const t = (time.current += dt);
    const rotation = object.current.rotation;
    const { x, y } = controls;
    rotation.x = MathUtils.damp(
      rotation.x,
      y.get() + Math.sin(t * 0.52) * 0.16,
      8,
      dt,
    );
    rotation.y = MathUtils.damp(
      rotation.y,
      x.get() + controls.spin.get() + Math.sin(t * 0.39) * 0.34,
      8,
      dt,
    );
    rotation.z = Math.sin(t * 0.29) * 0.12;
    if (material.current) {
      const u = material.current.uniforms;
      u.uTime.value = t * 0.68;
      u.uTint.value.fromArray(tint);
      u.uWarp.value = MathUtils.damp(u.uWarp.value, warp, 6, dt);
    }
    if (!shown.current) {
      shown.current = true;
      ready();
    }
    if (delta > 0.04 && t > 1.5) performance.regress();
  });
  return (
    model && (
      <group ref={object}>
        <primitive object={model} dispose={null} />
      </group>
    )
  );
}

export default function Scene({
  running,
  finish,
  src,
  controls,
  alloy,
  ready,
  fail,
  warp,
  tint,
}) {
  const props = { src, controls, alloy, ready, fail, warp, tint };
  return (
    <Canvas
      orthographic
      resize={{ offsetSize: true, scroll: false }}
      camera={{
        position: [0, 0, 5],
        near: 0.1,
        far: 10,
        left: -1,
        right: 1,
        top: 1,
        bottom: -1,
      }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      frameloop={running ? "always" : "never"}
      performance={{ min: 0.7 }}
      flat
    >
      <AdaptiveDpr />
      {!props.alloy && (
        <>
          <ambientLight intensity={1.6} />
          <directionalLight position={[2, 4, 3]} intensity={2.4} />
        </>
      )}
      <Suspense fallback={null}>
        <Sculpture {...props} />
      </Suspense>
      {finish && (
        <Suspense fallback={null}>
          <Finish />
        </Suspense>
      )}
    </Canvas>
  );
}
