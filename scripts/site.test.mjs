import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { origin, pageMeta, person } from "../data/site.js";
import { profile } from "../data/portfolio.js";

test("Story and Room share the published domain and a dimensionally correct social image", async () => {
  const { width, height } = await sharp("public/share.jpg").metadata();
  assert.deepEqual([width, height], [1200, 630]);
  for (const path of ["/", "/world"]) {
    const meta = pageMeta(path, "Title", "Description");
    const url = new URL(path, origin).href;
    assert.equal(meta.alternates.canonical, url);
    assert.equal(meta.openGraph.url, url);
    assert.deepEqual(meta.openGraph.images, meta.twitter.images);
    const [image] = meta.openGraph.images;
    assert.deepEqual(
      [image.width, image.height, image.url],
      [width, height, origin + "/share.jpg"],
    );
    assert.ok(image.alt);
    assert.equal(meta.twitter.card, "summary_large_image");
  }
});
test("Structured identity follows the profile and known public URLs", () => {
  assert.equal(person["@type"], "Person");
  assert.equal(person.name, profile.name);
  assert.equal(person.homeLocation.name, profile.location);
  assert.equal(person.url, origin + "/");
  assert.deepEqual(
    person.sameAs,
    profile.socials.map(([, url]) => url),
  );
  assert.ok(person.sameAs.every((url) => new URL(url).protocol === "https:"));
});
