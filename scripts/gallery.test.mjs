import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { documentation as prints } from "../data/documentation.js";
import {
  focusTransform,
  swipeStep,
  tunnelPose,
  wrap,
} from "../components/motion/flight.mjs";

test("Gallery dimensions match the original web images, including panoramas", async () => {
  for (const { src, width, height } of prints) {
    const image = await sharp("public" + src).metadata();
    assert.equal(width, image.width, src);
    assert.equal(height, image.height, src);
  }
});

test("A contained viewer frame maps back to the same card in either orientation", () => {
  const source = { left: 32, top: 78, width: 144, height: 108 };
  for (const target of [
    { left: 14, top: 95, width: 362, height: 548 },
    { left: 56, top: 74, width: 1328, height: 690 },
  ]) {
    const { x, y, scale } = focusTransform(source, target, 4 / 3);
    assert.equal(target.left + target.width / 2 + x, 104);
    assert.equal(target.top + target.height / 2 + y, 132);
    assert.ok(
      Math.abs(Math.min(target.width, (target.height * 4) / 3) * scale - 144) <
        0.001,
    );
  }
});

test("Horizontal swipes wrap without taking over vertical or diagonal scroll", () => {
  const n = prints.length;
  assert.equal(wrap(swipeStep(80, 7), n), n - 1);
  assert.equal(wrap(n - 1 + swipeStep(-80, -4), n), 0);
  assert.equal(wrap(-n * 10 - 1, n), n - 1);
  assert.equal(swipeStep(40, -52), 0);
  assert.equal(swipeStep(-6, 139), 0);
  assert.equal(swipeStep(19, 8), 0);
});

test("Each print passes fully through the viewport with an unobstructed center", () => {
  for (const [w, h] of [
    [360, 800],
    [390, 844],
    [412, 917],
    [768, 1024],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
    [844, 390],
    [1024, 768],
  ]) {
    const seen = new Set();
    for (let step = 0; step <= prints.length * 4; step++) {
      // Conservative screen-space bounds around the projected centers.
      const cards = prints
        .map(({ width, height }, index) => {
          const p = tunnelPose(
            index,
            step / 4,
            prints.length,
            w,
            h,
            width / height,
          );
          const scale = p.perspective / (p.perspective - p.z);
          const x = w / 2 + p.x * scale,
            y = h / 2 + p.y * scale;
          const dx = p.width * scale * 0.54;
          const dy = dx * (height / width + 0.04);
          return { x, y, dx, dy, index, depth: p.depth, opacity: p.opacity };
        })
        .filter((p) => p.opacity > 0.07)
        .sort((a, b) => a.depth - b.depth);
      let clear = 0;
      for (const [i, { x, y, dx, dy, index, opacity }] of cards.entries()) {
        if (x < 0 || y < 0 || x > w || y > h) continue;
        if (
          cards
            .slice(0, i)
            .some(
              (near) =>
                Math.abs(near.x - x) < near.dx &&
                Math.abs(near.y - y) < near.dy,
            )
        )
          continue;
        clear++;
        if (
          x > dx &&
          y > dy &&
          x + dx < w &&
          y + dy < h &&
          dx >= 22 &&
          dy >= 17 &&
          opacity > 0.6
        )
          seen.add(index);
      }
      assert.ok(clear >= 12, `${w} × ${h}, step ${step}`);
    }
    assert.equal(seen.size, prints.length, `${w} × ${h}`);
  }
});
