"use client";
import { useEffect, useRef } from "react";

const vert = `attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position*.5+.5;
  gl_Position = vec4(position,0.,1.);
}`;
const frag = `precision highp float;
varying vec2 uv;
uniform float seconds;
uniform vec2 target;
void main() {
  vec2 d = uv-target;
  vec2 q = uv-.5+.13*d/(.22+length(d));
  float a = sin(q.x*6.+seconds)+cos(q.y*5.-seconds*.58);
  float k = .5+.5*cos(10.*length(q)+a+seconds);
  #ifdef DOTS
    vec2 cell = fract(q*39.)-.5;
    float ink = 1.-smoothstep(.04+.34*k,.07+.34*k,length(cell));
  #else
    float bands = (q.y+.13*a+.12*sin(q.x*6.+q.y*2.))*37.;
    float ink = 1.-smoothstep(.023,.1+fwidth(bands),abs(fract(bands)-.5));
  #endif
  vec3 paper = mix(vec3(.98,.19,.04),vec3(1.,.98,.87),k);
  gl_FragColor=vec4(mix(vec3(.055),paper,ink),1.);
}`;

async function create(canvas, dots) {
  const gl = canvas.getContext(dots ? "webgl" : "webgl2", {
    alpha: false,
    antialias: false,
  });
  if (!gl) throw new Error("WebGL unavailable");
  if (dots) {
    const { default: init } = await import("regl");
    const regl = init({ gl });
    let clock = 0,
      cursor = [0.5, 0.5];
    const draw = regl({
      vert,
      frag: "#define DOTS\n" + frag,
      attributes: {
        position: [
          [-1, -1],
          [3, -1],
          [-1, 3],
        ],
      },
      uniforms: { seconds: () => clock, target: () => cursor },
      count: 3,
    });
    return {
      draw(time, pointer) {
        regl.poll();
        clock = time;
        cursor = pointer;
        draw();
      },
      destroy() {
        regl.destroy();
      },
    };
  }
  const { Renderer, Triangle, Program, Mesh } = await import("ogl");
  const renderer = new Renderer({ canvas, webgl: 2, alpha: false });
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  const geometry = new Triangle(renderer.gl);
  const program = new Program(renderer.gl, {
    vertex:
      "#version 300 es\n" +
      vert.replace("attribute", "in").replace("varying", "out"),
    fragment:
      "#version 300 es\n" +
      frag
        .replace("varying vec2 uv;", "in vec2 uv; out vec4 color;")
        .replace("gl_FragColor", "color"),
    uniforms: { seconds: { value: 0 }, target: { value: [0, 0] } },
  });
  const mesh = new Mesh(renderer.gl, { geometry, program });
  return {
    draw(time, pointer) {
      renderer.width = canvas.width;
      renderer.height = canvas.height;
      program.uniforms.seconds.value = time;
      program.uniforms.target.value = pointer;
      renderer.render({ scene: mesh });
    },
    destroy() {
      geometry.remove();
      program.remove();
    },
  };
}
export default function Field({ dots, paused, onSupport }) {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    let runner,
      frame,
      dead = false;
    const pointer = [0.5, 0.5];
    function draw(t) {
      if (!runner || dead) return;
      runner.draw(t / 1000, pointer);
      if (!paused) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const scale = Math.min(1.5, devicePixelRatio);
      el.width = el.clientWidth * scale;
      el.height = el.clientHeight * scale;
      if (paused) draw(0);
    }
    function move(e) {
      const box = el.getBoundingClientRect();
      pointer[0] = (e.clientX - box.left) / box.width;
      pointer[1] = 1 - (e.clientY - box.top) / box.height;
      if (paused) draw(0);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    el.addEventListener("pointermove", move);
    create(el, dots)
      .then((render) => {
        if (dead) return render.destroy();
        runner = render;
        resize();
        draw(0);
      })
      .catch(() => {
        if (!dead) {
          el.hidden = true;
          onSupport(false);
        }
      });
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      runner?.destroy();
      observer.disconnect();
      el.removeEventListener("pointermove", move);
    };
  }, [dots, paused, onSupport]);
  return (
    <div className={dots ? "field dots" : "field"}>
      <canvas aria-label={dots ? "Halftone field" : "Waves"} ref={canvas} />
    </div>
  );
}
