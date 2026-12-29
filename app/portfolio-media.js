// All paths are relative to public/. See README for hero layering and reel options.
export const media = {
  hero: "/portfolio/hero.webp",
  layerHair: true,
  profile: "/portfolio/profile.webp",
  mizan: "/portfolio/mizan.webp",
  community: "/portfolio/community.webp",
  ptc: "/portfolio/ptc.webp",
  kajian: "/portfolio/kajian.webp",
  lokal: "/portfolio/lokal.webp",
  reel: null, // Set to "/portfolio/showreel.mp4" to use a video instead of the motion sequence.
  duration: 18,
};

export function formatDuration(seconds) {
  const digits = value => String(Math.floor(value)).padStart(2, "0");
  return `${digits(seconds / 60)}:${digits(seconds % 60)}`;
}
