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

`check` runs ESLint, TypeScript with JS and JSX checking enabled, the Node regression suite, and the production Next.js build. For a portable static build, use `PORTFOLIO_STATIC=1 npm run build` and serve `out/`. On Vercel, use the Next.js preset with the repository root and leave `PORTFOLIO_STATIC` unset.

## Editing guide

| Folder | Contents |
| --- | --- |
| `app/` | App Router layout, metadata, local Manrope font, section composition and responsive CSS |
| `components/3d/` | Meshopt loader, WebGL scene, GLSL, effects, render fallbacks and shader lab |
| `components/world/` | Studio camera, scene, 21 objects, Berke OS, Bits and software renderer |
| `components/motion/` | Intro, Lenis, ScrollTrigger, gesture navigation, orbit, physics, dialog and marquee |
| `components/sections/` | Hero, media slots, reel, gallery, profile, credentials, lab and contact |
| `data/portfolio.js` | Verified profile, skills, project details, training, awards and certificate IDs |
| `data/media.js` | Replaceable hero, project cards, case studies, video, Rive and model URLs |
| `public/media/` | Story gamepad and lab sculpture GLBs, their posters, 36-view strips and grain |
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
- The procedural Alloy experiment model is built by `npm run model`. This command rewrites `public/media/continuous.glb`. Changing the shape also requires replacing the poster and the optional six WebP strips of six consecutive views each. The existing stills were rendered from the mesh with the same GLSL in OpenGL ES.
- The portfolio serves the model from its own origin. The separate [Alloy CDN copy](https://berke-sculpture-preview.vercel.app/media/continuous.glb) lets you inspect the release asset. WebGL 2 loads on demand at up to 1.5 DPR. Rendering stops offscreen or when paused. Browsers without WebGL use rendered strips for scroll and manual rotation. Reduced motion and data saving use a still.
- Set `reel.video` to replace the 18-second timeline. Set `riveFile` to a .riv URL to replace the Orbit indicator. The default is an original Lottie loop. Replace the stylized profile and mountain imagery with personal photos when ready.

## Runtime and compatibility

| Area | Packages installed by npm ci |
| --- | --- |
| App | next, react, react-dom, lucide-react |
| Motion | gsap, @gsap/react, animejs, lenis, framer-motion, motion, @use-gesture/react, @react-spring/web |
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

[Story](https://jaisyporto.vercel.app/) moves a retro gamepad from the cover through the cards and the remaining chapters. The measured path in `components/motion/path.mjs` updates when the viewport or document changes. The desk camera follows the introduction and fades into a solid ground for the project index. Hover or focus a row for a file preview. On small screens each row carries a thumbnail. The Playground opens with a working arcade and includes five motion experiments. A visitor who prefers reduced motion can navigate the chapters without the automatic camera tour.

[Berke’s studio](https://jaisyporto.vercel.app/world) is an original single-room scene. The desk and wall objects open the same verified portfolio content as Story. Aki, Mio and Ren are available as desktop avatars.

| Control | Action |
| --- | --- |
| Drag horizontally, scroll or use the arrows | Pan across the room or tour the camera angles |
| Click an object, its dot or its entry under Objects | Interact with it, including while the markers are switched off |
| Open computer | Zoom into the CRT to launch Berke OS with seven apps, the WIB clock, avatar switcher and window controls |
| Pet the cat | Zoom in to watch the cat raise its paw, blink and groom. The sound button mutes the meow |
| Click the chair, fan, stereo, cushions, coffee, plants, window or lamps | Spin, switch or move the object. The record player animation is silent |
| Play Bits or select the console | Collect blue bits for 30 seconds and avoid red bugs. A streak boosts your score |
| A/D, arrows, drag or touch controls | Move the ship |
| P or Pause | Pause a game. Minimizing the game or leaving the tab also pauses it |
| Escape | Dismiss the menu or app, then return to the room |

Story uses Lenis, and the room uses ScrollSmoother with ScrollTrigger and ScrollToPlugin. The controllers have separate lifecycles. The room uses useGSAP for cleanup. CustomEase drives the camera, Observer watches gestures, Draggable and InertiaPlugin handle panning and window motion. MorphSVG changes the eye icon, MotionPath moves the cat’s hearts, SplitText reveals the title, ScrambleText displays feedback and Anime.js animates icons, menus and points.

## Studio assets

The checked-in `public/studio/studio.glb` contains 3 static meshes and 31 moving meshes. The Meshopt GLB and the three WebP lighting atlases load separately. Motion pivots live in `components/world/motion.mjs`. A worker caches depth and color for stationary geometry between frames. `components/world/renderer.js` maps the files by mesh name. Static posters remain in place while loading. A worker renders the same geometry on CPU when WebGL 2 is unavailable. The object list and computer shortcuts work even without the renderer.

To rebuild the assets from source with Blender 4.3, run these commands after npm ci. This is optional for deployment. Blender uses the default font when the local Bebas Neue and DM Mono fonts are absent. The scene references the existing coast art and stylized profile under public.

```sh
export STUDIO_BUILD=../studio
RES=1792 RAYS=29 blender -b -t 6 -P scripts/studio/room.py -- bake
blender -b -t 5 -P scripts/studio/room.py -- posters
node scripts/studio/pack.mjs
node scripts/studio/check.mjs
blender -b -t 6 -P scripts/studio/pad.py
node scripts/studio/pad.mjs
npm run check
```

Edit the object positions in `components/world/objects.mjs` alongside any geometric changes in Blender. Keep the three UV atlases, GLB and two posters together. The build scratch directory contains intermediate PNG and binary files and five sample renders. Commit the packaged files in `public/studio` and `public/media/pad*`. The original meow effect is stored in `public/studio/meow.mp3`. It only plays after a user gesture.
