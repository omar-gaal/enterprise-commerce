import assert from "node:assert/strict";
import test from "node:test";
import { formatProductPrice as formatB2BPrice } from "../apps/b2b/lib/umbraco/price.ts";
import { formatProductPrice as formatB2CPrice } from "../apps/b2c/lib/umbraco/price.ts";

const dkkPrice = { currency: { code: "DKK" }, withTax: 248.75 };
const cases = [
  ["preserves the API label ahead of the numeric amount", {
    ...dkkPrice,
    withTax: 999,
    formatted: { withTax: "248,75 kr." },
  }, "248,75 kr."],
  ["formats a numeric DKK price with Danish currency conventions", dkkPrice, "248,75\u00a0kr."],
  ["formats zero when the API label is blank", {
    ...dkkPrice,
    withTax: 0,
    formatted: { withTax: " " },
  }, "0,00\u00a0kr."],
  ["handles an omitted price", undefined, undefined],
  ["handles a null price", null, undefined],
  ["rejects a numeric string without a display label", { ...dkkPrice, withTax: "248.75" }, undefined],
  ["rejects a non-finite amount", { ...dkkPrice, withTax: Infinity }, undefined],
  ["handles missing currency", { withTax: 248.75 }, undefined],
  ["rejects an unknown currency", { ...dkkPrice, currency: { code: "ZZZ" } }, undefined],
];

for (const [app, formatPrice] of [["B2B", formatB2BPrice], ["B2C", formatB2CPrice]]) {
  for (const [scenario, input, expected] of cases) {
    test(`${app} ${scenario}`, () => {
      assert.equal(formatPrice(input), expected);
    });
  }
}
