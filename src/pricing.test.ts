import test from "node:test";
import assert from "node:assert/strict";
import { BEEF_PACKAGES, findProductById } from "./data";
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
