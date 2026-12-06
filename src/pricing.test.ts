import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { BEEF_PACKAGES, CUT_VISUALS, findProductById } from "./data";
import { priceCart, TRACKING_FEE_USD } from "./pricing";

test("catalog exposes all 5 Christmas special beef packages with expected prices and weights", () => {
  const byId = new Map(BEEF_PACKAGES.map((p) => [p.id, p]));
  assert.equal(BEEF_PACKAGES.length, 5);

  assert.equal(byId.get("eighth-beef")?.salePrice, 380);
  assert.equal(byId.get("quarter-beef")?.salePrice, 680);
  assert.equal(byId.get("half-beef")?.salePrice, 1480);
  assert.equal(byId.get("three-quarter-beef")?.salePrice, 2210);
  assert.equal(byId.get("three-quarter-beef")?.weightLbs, 375);
  assert.equal(byId.get("whole-beef")?.salePrice, 2940);
  assert.equal(byId.get("whole-beef")?.weightLbs, 500);

  for (const pkg of BEEF_PACKAGES) {
    assert.ok(pkg.regularPrice > pkg.salePrice, `${pkg.id} should have a Christmas discount`);
    assert.ok(pkg.imageUrl.startsWith("/images/"), `${pkg.id} should use a local /images/ path`);
    assert.ok(pkg.contents.length >= 14, `${pkg.id} should list cut allocations`);
  }
});

test("every included harvest cut across all beef shares uses a unique existing studio image", () => {
  for (const pkg of BEEF_PACKAGES) {
    const seenImages = new Set<string>();
    for (const cut of pkg.contents) {
      const visual = CUT_VISUALS[cut.name];
      assert.ok(visual, `Missing CUT_VISUALS entry for "${cut.name}" in ${pkg.id}`);
      assert.ok(
        visual.image.startsWith("/images/cuts/cut_"),
        `Expected regenerated studio cut image for "${cut.name}", got "${visual.image}"`
      );
      assert.ok(
        !seenImages.has(visual.image),
        `Duplicate cut image "${visual.image}" found for "${cut.name}" in ${pkg.id}`
      );
      seenImages.add(visual.image);

      const diskPath = path.join(process.cwd(), "public", visual.image);
      assert.ok(fs.existsSync(diskPath), `Image file missing on disk: ${diskPath}`);
    }
  }
});

test("priceCart authoritatively computes totals for the new 3/4 package and discounted shares", () => {
  const threeQuarter = findProductById("three-quarter-beef");
  assert.ok(threeQuarter);

  const priced = priceCart([
    { packageId: "half-beef", quantity: 1 },
    { packageId: "three-quarter-beef", quantity: 1 },
  ]);

  assert.equal(priced.problems.length, 0);
  assert.equal(priced.subtotal, 1480 + 2210);
  assert.equal(priced.trackingFee, TRACKING_FEE_USD);
  assert.equal(priced.total, 1480 + 2210 + TRACKING_FEE_USD);
});
