import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { fixture } from "./fixture.mjs";
test("Synthetic Delivery API serves the storefronts and rejects writes", async t => {
  const server = fixture().listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port + "/umbraco/delivery/api/v2/content";
  const page = await (await fetch(base + "/item/home/")).json();
  assert.deepEqual(page.properties.pageBlocks.items.map(i => i.content.contentType), ["heroBlock", "productListingBlock"]);
  const items = await (await fetch(base + "?filter=contentType:product&take=1&skip=1")).json();
  assert.equal(items.total, 3);
  assert.equal(items.items.length, 1);
  assert.equal(items.items[0].properties.sku, "TEST-002");
  assert.equal((await fetch(base, {method: "POST"})).status, 405);
  assert.equal((await fetch(base + "/unknown")).status, 404);
});

test("Only installed demo photos are linked to products", async t => {
  const server = fixture(file => file !== "floor.jpg").listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port + "/umbraco/delivery/api/v2/content";
  const { items } = await (await fetch(url)).json();
  assert.deepEqual(items.map(i => i.properties.productImage), [
    [{ url: "/media/forma-demo/wood.jpg" }], [], [{ url: "/media/forma-demo/sample.webp" }],
  ]);
});
