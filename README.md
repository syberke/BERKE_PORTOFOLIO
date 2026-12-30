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
| `components/world/` | Studio camera, scene, 27 objects, Berke OS, Arcade and software renderer |
| `components/motion/` | Chapter links, Lenis, ScrollTrigger, gesture navigation, orbit, physics, dialog and marquee |
| `components/sections/` | Hero, media slots, reel, gallery, profile, credentials, lab and contact |
| `data/portfolio.js` | Verified profile, skills, project details, training, awards and certificate IDs |
| `data/documentation.js` | Replaceable studio prints, captions and alt text |
| `data/media.js` | Replaceable hero, project cards, case studies, video, Rive and model URLs |
| `public/media/` | Story camera and lab sculpture GLBs, their posters, 36-view strips and grain |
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

The hero is visible on the initial render. ScrollTrigger, Observer, Draggable and InertiaPlugin handle chapter navigation and dragging. Story activates the room renderer on intent. The standalone room starts it as soon as it opens. The Orbit experiment uses MorphSVG, MotionPath, CustomWiggle, CustomBounce and SlowMo from EasePack. React effects revert GSAP contexts and dispose scene resources.

## Asset workflow references

These are possible authoring and export tools for contributors. They are separate from the skills listed on the website.

- Layout and prototyping — Figma, Penpot, Sketch, Framer, Principle, ProtoPie.
- Motion and vectors — After Effects, Rive, Cavalry, Jitter.
- Geometry and shader exploration — Blender, Spline, Cinema 4D, Houdini, TouchDesigner.
- Footage and stills — DaVinci Resolve, Premiere Pro, Photoshop, Lightroom.

See [HANDOFF.md](HANDOFF.md) for release checkpoints and remaining validation.

## Two portfolio modes

[Story](https://jaisyporto.vercel.app/) moves a vintage film camera from the cover through Studio files. The 3D tour ends before Selected work. Open a folder to reveal a chapter, browse the index or reopen a project from the typographic room in the footer. The measured path in `components/motion/path.mjs` updates when the viewport or document changes. The desk camera follows the introduction and fades into a solid ground for the project index. Hover or focus a row for a file preview. On small screens each row carries a thumbnail. The Playground opens with a working arcade and includes five motion experiments. A visitor who prefers reduced motion can navigate the chapters without the automatic camera tour.

[Berke’s studio](https://jaisyporto.vercel.app/world) is an original single-room scene. The desk and wall objects open the same verified portfolio content as Story. Aki, Mio and Ren are available as desktop avatars.

| Control | Action |
| --- | --- |
| Drag the scene, use the wheel, or press the arrow keys | Turn 360° and look up or down from an eye-level viewpoint |
| Desk, Sofa, Window, Cat, Stereo | Travel to a landmark without hunting for a precise hit area. The cube toggles a cutaway view |
| Day / Night | Swap the baked lighting on the room, props and window views. Day textures load on demand |
| Telescope | Travel through the eyepiece, drag to orbit and inspect the Sun, eight planets or Andromeda. The stars icon opens the two constellation drawings |
| Curtains | Draw the lined curtains across the animated bay or open them |
| Illustrated history | Read the object description and fun fact, then scroll through three pencil drawings with a source link. In Berke OS and the telescope choose History |
| Radio or record player | Draft a song request with a title and optional artist in your own email app. The site does not send email or play the song |
| Click an object, its dot or its entry under Objects | Interact with it, including while the markers are switched off |
| Open computer | Zoom into the CRT to launch Berke OS with seven apps, the WIB clock, avatar switcher and window controls |
| Pet the cat | Zoom in to watch the cat raise its paw, blink and groom. The sound button mutes the meow |
| Click the chair, fan, stereo, cushions, coffee, plants, window or lamps | Spin, switch or move the object. The record player animation is silent |
| Games or game console | Launch the arcade. It is also available inside Berke OS and Story’s Playground |
| Pairs | Match six pairs of illustrated tiles |
| Lights | Light the nine stars in five puzzles. Each click switches the star and its horizontal and vertical neighbours |
| Bits | Collect blue bits for 30 seconds and avoid red bugs. A streak boosts your score |
| A/D, arrows, drag or touch controls | Move the ship |
| P or Pause | Pause a game. Minimizing the game or leaving the tab also pauses it |
| Escape | Dismiss the menu or app, then return to the room |

Story uses Lenis, ScrollTrigger and a measured camera path. The room has no page scroll. A GSAP Observer handles wheel input, pointer capture handles touch and mouse gestures, and GSAP animates the lens between poses. MotionPath animates the hearts, MorphSVG changes the marker switch and Anime.js animates the object index. The camera interpolates independently of animated props. The worker uses 12 exposures per second and WebGL uses up to 30 for the props. Static geometry is grouped into spatial cells so the camera can skip geometry outside its frustum. The windows respond to the viewpoint. WebGL scales the drawing buffer down during sustained slow movement and restores detail at rest. Both modes respect reduced motion.

[Documentation](https://jaisyporto.vercel.app/#documentation) opens on a scroll-driven 3D tunnel of 20 studio renders and illustrations. Select a flying print to open the viewer, then swipe, scroll, or choose a thumbnail. With reduced motion the same prints appear in a static grid. To move between layers indefinitely, swipe horizontally. Left, Right, Home and End change the focused print. Escape returns to its source without changing the vertical position. Change the sources, pixel dimensions, titles and alt text in `data/documentation.js`. The photo wall and the telescope’s Photos control link to the same gallery.

The orbital viewer uses perspective, compressed distances and illustrative speeds. Its texture files only load inside the telescope. Edit the bodies in `components/world/astronomy.mjs` and constellations in `data/sky.js`. Pencil stories and sources live in `data/objectStories.mjs`, with original paths in `components/world/ink.mjs`. Use `node scripts/studio/prints.mjs` to regenerate the 16 room close-ups and `node scripts/studio/planets.mjs` for the nine spherical texture files. These generated WebPs are checked in.

## Publishing and verification

The featured order is in `data/portfolio.js`. Add screen regions to `data/media.js` only when an original project screen is present. Supply verified roles separately from screen descriptions. Regenerate the social card with `node scripts/share.mjs` after changing the room or wordmark. Check the canonical domain in `data/site.js` before changing hosts. The preview build requests no indexing.

Test direct links to `/#work` and `/#documentation` on a fresh load. Check OS focus after opening, minimizing and closing a window. Try reversing a curtain while it moves, toggling reduced motion with a gallery print open and reloading without WebGL. The regression suite checks image dimensions, role and project data, gallery layout, scene geometry and sharing metadata.

## Studio assets

The checked-in `public/studio/studio.glb` contains 3 static meshes and 31 moving meshes. The base model has three WebP lighting atlases. Room mode adds `vista.glb`, `vista.webp`, two sky planes and four optional `sun-*.webp` textures. The reverse wall and ceiling are hidden in the cutaway view. Motion pivots live in `components/world/motion.mjs`. A worker caches depth and color for stationary geometry between frames. `components/world/renderer.js` maps the files by mesh name. Static posters remain in place while loading. A worker renders the same geometry on CPU when WebGL 2 is unavailable. The object list and computer shortcuts work even without the renderer.

To rebuild the assets from source with Blender 4.3, run these commands after npm ci. This is optional for deployment. Blender uses the default font when the local Bebas Neue and DM Mono fonts are absent. The scene references the existing coast art and stylized profile under public.

```sh
export STUDIO_BUILD=../studio
RES=1792 RAYS=29 blender -b -t 6 -P scripts/studio/room.py -- bake
blender -b -t 5 -P scripts/studio/room.py -- posters
node scripts/studio/pack.mjs
node scripts/studio/check.mjs
RES=1536 RAYS=16 blender -b -t 6 -P scripts/studio/room.py -- bake vista
VISTA=1 node scripts/studio/pack.mjs
mkdir -p ../sunroom ../camera ../vista
STUDIO_BUILD=../sunroom RES=1536 RAYS=16 blender -b -t 6 -P scripts/studio/room.py -- bake day
STUDIO_BUILD=../sunroom RES=1536 RAYS=16 blender -b -t 6 -P scripts/studio/room.py -- bake vista day
STUDIO_BUILD=../sunroom node scripts/studio/sun.mjs
STUDIO_BUILD=../camera blender -b -t 6 -P scripts/studio/camera.py
STUDIO_BUILD=../camera CAMERA=1 node scripts/studio/pad.mjs
STUDIO_BUILD=../vista node scripts/studio/tour.mjs
npm run check
```

Update positions and viewpoints in `components/world/objects.mjs` and `components/world/look.mjs` when the meshes move. Commit the packaged files in `public/studio/`, `public/media/camera*`, `public/media/coast.webp` and `public/media/rooftop.webp`. The meow effect in `public/studio/meow.mp3` only plays after user interaction.
