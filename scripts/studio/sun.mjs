import sharp from "sharp";
import { existsSync } from "node:fs";
const dir = process.env.STUDIO_BUILD || "../sunroom";
for (const name of ["objects", "loft", "shell", "vista"]) {
  const input = dir + "/" + name + ".png";
  if (!existsSync(input)) continue;
  const info = await sharp(input)
    .removeAlpha()
    .blur(0.67)
    .webp({ quality: 82, effort: 5 })
    .toFile("public/studio/sun-" + name + ".webp");
  console.log(name, info.size);
}
