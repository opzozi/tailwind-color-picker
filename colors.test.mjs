import test from "node:test";
import assert from "node:assert/strict";
import { findNearestTailwindColor as match, TAILWIND_DEFAULT_PALETTE as V3, normalizeHex } from "./utils/colors.js";
import { V4 } from "./utils/v4.js";

for (const [version, palette, count] of [["v3", V3, 244], ["v4", V4, 288]]) {
  test(version + " matches every palette color exactly", () => {
    let checked = 0;
    const firstClass = new Map();
    for (const [family, shades] of Object.entries(palette)) {
      const entries = typeof shades === "string" ? { "": shades } : shades;
      for (const [shade, hex] of Object.entries(entries)) {
        const result = match(hex, palette);
        assert.equal(result.distance, 0);
        // Multiple tokens can share one sRGB value, e.g. zinc-50 and neutral-50.
        if (!firstClass.has(hex)) firstClass.set(hex, ["bg", family, shade].filter(Boolean).join("-"));
        assert.equal(result.className, firstClass.get(hex));
        checked++;
      }
    }
    assert.equal(checked, count);
  });
}

test("prefixes and different versions", () => {
  assert.equal(match("FFF", V3, { prefix: "text" }).className, "text-white");
  assert.equal(match("#000", V4).className, "bg-black");
  assert.equal(match("#3B82F6", V3).distance, 0);
  assert.ok(match("#3B82F6", V4).distance > 0);
  assert.equal(match("#2b7fff", V4).token, "blue-500");
});

test("malformed input", () => {
  for (const hex of ["#ggg", "ffff", null, ""]) assert.throws(() => normalizeHex(hex));
  assert.throws(() => match("#000", {}));
});
