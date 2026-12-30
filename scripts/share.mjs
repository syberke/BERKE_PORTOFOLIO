// Offline social card. Reuses the original lettering and the studio poster.
import sharp from "sharp";
import { glyphs } from "../data/wordmark.js";
import { profile } from "../data/portfolio.js";

const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="shade" x1="0" x2="1" y1="0" y2="0">
    <stop stop-color="#120f24" stop-opacity=".95" />
    <stop offset=".45" stop-color="#130f23" stop-opacity=".73" />
    <stop offset=".77" stop-color="#130f23" stop-opacity=".08" />
  </linearGradient></defs>
  <rect width="1200" height="630" fill="url(#shade)" />
  <g fill="#fff4dc" fill-rule="evenodd" transform="translate(62,195) scale(.59)">
    ${glyphs.map((d) => '<path d="' + d + '"/>').join("")}
  </g>
  <g font-family="Manrope, DejaVu Sans, sans-serif" fill="#fff4dc">
    <text x="64" y="397" font-weight="600" font-size="46" letter-spacing="-2">Full-stack Developer</text>
    <text x="66" y="551" font-size="23" font-weight="600">${profile.name}</text>
  </g>
  <path d="M65 84h42m-21-21v42M71 69l30 30m-30 0 30-30" fill="none" stroke-width="7" stroke="#ff8953"/>
</svg>`;
await sharp("public/studio/entrance.webp")
  .resize(1200, 630, { fit: "cover" })
  .composite([{ input: Buffer.from(card) }])
  .jpeg({ quality: 87, mozjpeg: true })
  .toFile("public/share.jpg");
