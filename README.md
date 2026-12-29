# Berke Jaisyurrohman

A responsive portfolio built on Next.js 16.2.0, React 19.2.4, Three.js and GSAP. [Portfolio](https://jaisyporto.vercel.app/) · [Standalone sculpture](https://berke-sculpture-preview.vercel.app/) · [Source CV](https://docs.google.com/document/d/1r1OZf0jvE2mOmRUlQdSFpP7q1uJLvODphvzuntLqtnw/edit?usp=sharing)

## Run locally

Use Node.js 24 with npm. The lockfile pins the release dependencies. No account keys are needed.

```sh
npm ci
npm run dev
```

Open [localhost](http://localhost:3000). For a release, run the following from the repository root.

```sh
npm run check
npm start
```

`check` runs ESLint, TypeScript with JS and JSX checking enabled, eight Node tests, and the production Next.js build. For a portable static build, use `PORTFOLIO_STATIC=1 npm run build` and serve `out/`. On Vercel, use the Next.js preset with the repository root and leave `PORTFOLIO_STATIC` unset.

## Editing guide

| Folder | Contents |
| --- | --- |
| `app/` | App Router layout, metadata, local Manrope font, section composition and responsive CSS |
| `components/3d/` | Meshopt loader, WebGL scene, GLSL, effects, render fallbacks and shader lab |
| `components/world/` | World UI, controls, animated casts, perspective scene, environment and software renderer |
| `components/motion/` | Intro, Lenis, ScrollTrigger, gesture navigation, orbit, physics, dialog and marquee |
| `components/sections/` | Hero, media slots, reel, gallery, profile, credentials, lab and contact |
| `data/portfolio.js` | Verified profile, skills, project details, training, awards and certificate IDs |
| `data/media.js` | Replaceable hero, project cards, case studies, video, Rive and model URLs |
| `public/media/` | Continuous sculpture GLB, matching poster, turn strips and grain |
| `public/portfolio/` | Existing image sources and muted KajianQu preview |
| `scripts/` | Geometry generator and regression tests |
| `types/` | Browser declarations used by `tsconfig.check.json` |

Search for `ADD_MY_PROJECT_DATA` to complete Mizan, PTC Engage and UMKM. Supply a role, year, field, introduction, contribution, tools and project URL when available. Blank fields are omitted. The current projects and role filters share IDs with the case drawer. To add a project, choose a unique ID and add its media entry. The profile and experience text follows the CV. The GitHub account is the owner of the repository supplied in the brief.

The CV points the BNSP and Sanbercode entries to the same file, lists two files for Samsung and provides no Bee CTF URL. All seven link placements are preserved. The email links open the visitor's own mail application.

## Replace the artwork

Search for `REPLACE_WITH_MY_MEDIA`. Use a root-relative URL under `public/`, or an HTTPS origin configured for cross-origin reads. Do not put binary assets into JavaScript. The hero uses a 1:1 frame, the showcase and case study use a 16:10 source with responsive cropping, the portrait uses 4:5, and the reel uses 16:9. Keep the subject near the center.

```js
// Example entry in projects, in data/media.js
mizan: {
  gallery: { ...slot, image: "/media/cover.webp", alt: "Describe this image" },
  detail: { video: "/media/walkthrough.mp4", alt: "Describe this recording" },
}
```

- Provide `image` as a poster. Add `video` for an inline muted loop, or `model` for a GLB or glTF. Priority is video, model, image, then a typographic cover. A detail entry inherits gallery values. Set a value to an empty string to clear an inherited source.
- To replace the hero object, set `hero.model`, `hero.image` and `hero.alt`. Set `alloy: false` to use the model’s own materials and clear `turns` to avoid showing old angles. Use a static mesh with normals, either uncompressed or Meshopt-compressed. If supplying glTF, keep its buffers and textures reachable relative to the manifest. Use GLB for a single URL.
- The original procedural model is built by `npm run model`. This command rewrites `public/media/continuous.glb`. Changing the shape also requires replacing the poster and the optional six WebP strips of six consecutive views each. The existing stills were rendered from the mesh with the same GLSL in OpenGL ES.
- The portfolio serves the model from its own origin. The separate [CDN copy](https://berke-sculpture-preview.vercel.app/media/continuous.glb) lets you inspect the release asset. WebGL 2 loads on demand at up to 1.5 DPR. Rendering stops offscreen or when paused. Browsers without WebGL load the strips only on manual rotation. Reduced motion and data saving use a still.
- Set `reel.video` to replace the 18-second timeline. Set `riveFile` to a .riv URL to replace the Orbit indicator. The default is an original Lottie loop. Replace the stylized profile and mountain imagery with personal photos when ready.

## Runtime and compatibility

| Area | Packages installed by npm ci |
| --- | --- |
| App | next, react, react-dom, lucide-react |
| Motion | gsap, lenis, framer-motion, motion, @use-gesture/react, @react-spring/web |
| 3D | three, @react-three/fiber, @react-three/drei, @react-three/postprocessing, postprocessing, ogl, regl |
| Vector and physics | lottie-react, @rive-app/react-canvas, matter-js, rough-notation |
| Asset pipeline | meshoptimizer, @gltf-transform/core, @gltf-transform/extensions, @gltf-transform/functions |

The release uses the web-specific React Spring package and the maintained React Canvas runtime for Rive. R3F 9 runs with React 19. WebGL experiments load on demand. The lab uses native View Transitions where supported. CSS scroll timelines enhance the portrait. Touch devices and reduced-motion layouts use native scrolling instead of the pinned rail. Lenis and ScrollTrigger share the GSAP ticker.

[GSAP installation](https://gsap.com/docs/v3/Installation/) and [GSAP Standard License](https://gsap.com/community/standard-license/) cover the npm distribution and commercial portfolio use. Version 3.15 includes the former premium plugins. Keep the license terms in view when repackaging for other products.

The intro uses DrawSVG, ScrambleText, CustomEase and SplitText. ScrollTrigger, Observer, Flip, Draggable and InertiaPlugin handle navigation and filtering. The Orbit experiment uses MorphSVG, MotionPath, CustomWiggle, CustomBounce and SlowMo from EasePack. React effects revert GSAP contexts and dispose scene resources.

## Asset workflow references

These are possible authoring and export tools for contributors. They are separate from the skills listed on the website.

- Layout and prototyping — Figma, Penpot, Sketch, Framer, Principle, ProtoPie.
- Motion and vectors — After Effects, Rive, Cavalry, Jitter.
- Geometry and shader exploration — Blender, Spline, Cinema 4D, Houdini, TouchDesigner.
- Footage and stills — DaVinci Resolve, Premiere Pro, Photoshop, Lightroom.

See [HANDOFF.md](HANDOFF.md) for release checkpoints and remaining validation.

## Two portfolio modes

[Story](https://jaisyporto.vercel.app/) keeps one sculpture mounted across the entire page. The waypoints in `components/motion/path.mjs` use measured section bounds so filtering, accordions, resizing and reverse scroll share one path. The atlas links directly to the projects, biography, lab and game. Reduced motion skips pinning, scrubbing and moving the model.

[Seaside Line](https://jaisyporto.vercel.app/world) loads its renderer on the world route only. Select Aki, Mio or Ren, then visit the lookout, ticket office, clock and post box to fill the ticket. The station is fictional. Its four information panels reuse `data/portfolio.js` without adding any biography or project claims.

| Control | Action |
| --- | --- |
| WASD, arrows or joystick | Walk relative to the camera and interrupt automatic travel |
| Drag the view or press Q / F | Turn the camera |
| Map, destination markers or keys 1–4 | Visit a stop and open its panel |
| E / Escape | Read the nearest stop / dismiss a panel |
| R or the reset arrow | Return to the starting point |
| Character button | Choose another traveler and keep the current ticket |

The world uses procedural Three.js geometry and a distant original panorama in `public/media/coast.webp`. Run `node scripts/world-icons.mjs` after editing the rigs or palettes to regenerate the three transparent portraits. The optional CPU path renders the same triangles with depth testing and caches stationary geometry. It caps pixel count and updates at most about 30 times per second. Reduced motion disables ambient animation and travels directly between stops. No new runtime dependencies or API keys are required.
