import { origin } from "../data/site";
export const dynamic = "force-static";

export default function sitemap() {
  return ["/", "/world"].map((path) => ({ url: origin + path }));
}
