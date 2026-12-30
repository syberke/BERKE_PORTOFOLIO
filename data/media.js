// REPLACE_WITH_MY_MEDIA — square poster paired with a static GLB or glTF.
// Change alloy to false to use your model's own surface materials.
export const art = {
  image: "/media/continuous.webp",
  model: "/media/continuous.glb",
  video: "",
  alt: "A continuous loop in polished chrome with orange reflections",
  alloy: true,
  turns: Array.from({ length: 6 }, (_, i) => "/media/turn-" + i + ".webp"),
};

// REPLACE_WITH_MY_MEDIA — hero can use a looping video instead of the interactive model.
// The lab keeps its own 3D source. Use URLs served by public/ or a CORS-enabled CDN.
export const hero = {
  image: "/media/camera.webp",
  model: "/media/camera.glb",
  video: "",
  alt: "A vintage film camera with a teal grip and a brass lens",
  alloy: false,
  turns: Array.from({ length: 6 }, (_, i) => "/media/camera-" + i + ".webp"),
};
export const profilePhoto = "/portfolio/profile.webp";
export const reel = { video: "", duration: 18, cover: "/portfolio/hero.webp" };
export const riveFile = ""; // Optional .riv URL, otherwise play the original vector loop.

// REPLACE_WITH_MY_MEDIA — gallery and case share a 16:10 frame.
// Set "model" for an interactive asset, or "video" for a silent loop.
// Each project's case values override only the specified gallery values.
const slot = { image: "", video: "", model: "", alt: "", alloy: false };
export const projects = {
  kajian: {
    gallery: {
      ...slot,
      image: "/portfolio/kajian.webp",
      alt: "A mosque seen through a green arch",
    },
    detail: {
      video: "/portfolio/kajianqu.mp4",
      alt: "KajianQu interface recording",
    },
  },
  // Views are [label, left, top, width] in source pixels. Each uses the
  // screen's frame ratio so inspecting a detail never stretches the image.
  mizan: {
    gallery: {
      ...slot,
      image: "/portfolio/mizan.webp",
      alt: "Mizan wallet with transfer shortcuts and a monthly summary",
    },
    detail: {
      screen: {
        width: 760,
        height: 1692,
        frameHeight: 475,
        views: [
          ["Transfers", 0, 552, 760],
          ["Offers", 0, 856, 760],
          ["Summary", 0, 1217, 760],
        ],
      },
    },
  },
  ptc: {
    gallery: {
      ...slot,
      image: "/portfolio/ptc.webp",
      alt: "PTC Engage event dashboard showing attendance, registrations and participant groups using demo data",
    },
    detail: {
      screen: {
        width: 1470,
        height: 970,
        frameHeight: 970,
        views: [
          ["Overview", 0, 0, 1470],
          ["Attendance", 255, 106, 766],
          ["Registrations", 250, 454, 780],
        ],
      },
    },
  },
  portfolio: {
    gallery: {
      ...slot,
      image: "/studio/interior.webp",
      alt: "The 3D room in this portfolio",
    },
    detail: {},
  },
  umkm: {
    gallery: {
      ...slot,
      image: "/portfolio/lokal.webp",
      alt: "Illustration of a food stall at dusk",
    },
    detail: {},
  },
  // ADD_MY_PROJECT_DATA — other keys correspond to the ids in data/portfolio.js
};

export const getMedia = (id, detail = false) => ({
  ...slot,
  ...projects[id]?.gallery,
  ...(detail && projects[id]?.detail),
});
