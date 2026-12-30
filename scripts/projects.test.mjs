import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { current, archive, featured, projectIndex } from "../data/portfolio.js";
import { getMedia } from "../data/media.js";

const projects = [...current, ...archive];

test("Every featured case has a unique project, context and a documented contribution or inspectable screen", () => {
  const ids = new Set(featured.map((p) => p.id));
  assert.equal(ids.size, featured.length);
  assert.deepEqual(projectIndex.slice(0, featured.length), featured);
  assert.deepEqual(
    projectIndex.map((p) => p.id).sort(),
    projects.map((p) => p.id).sort(),
  );
  assert.ok(featured.length >= 2, "the horizontal rail needs a second card");
  for (const { id, shortName, ...project } of featured) {
    assert.ok(shortName && project.intro && project.story, id);
    assert.deepEqual(
      { id, ...project },
      projects.find((p) => p.id === id),
    );
    assert.ok(project.role || getMedia(id, true).screen, id);
  }
});

test("Project detail windows stay inside the original uncropped screenshots", async () => {
  for (const { id } of projects) {
    const { image, screen, alt } = getMedia(id, true);
    if (!screen) continue;
    const { width, height } = await sharp("public" + image).metadata();
    assert.equal(screen.width, width, id);
    assert.equal(screen.height, height, id);
    assert.ok(alt && screen.frameHeight > 0 && screen.views.length > 1, id);
    const labels = new Set();
    for (const [label, x, y, span] of screen.views) {
      assert.ok(label && !labels.has(label), id);
      labels.add(label);
      assert.ok(x >= 0 && y >= 0 && span > 0, label);
      assert.ok(x + span <= width, label);
      assert.ok(y + (span * screen.frameHeight) / width <= height, label);
    }
  }
});
