// Synthetic, read-only subset of the Delivery API. No upstream proxy.
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const root = "/umbraco/delivery/api/v2/content";
const id = n => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const catalogue = [
  ["Wood protection", "wood.jpg"],
  ["Floor paint", "floor.jpg"],
  ["Colour sample", "sample.webp"],
];

function demoProducts(hasImage) {
  return catalogue.map(([label, file], i) => ({
    id: id(i + 1), contentType: "product", name: "Demo " + label,
    route: {path: "/products/demo-" + i + "/"},
    properties: {sku: "TEST-00" + (i + 1), productImage: hasImage(file) ? [{url: "/media/forma-demo/" + file}] : [],
      description: "Synthetic catalogue item. Ordering disabled.",
      price: {currency: {code: "DKK"}, withTax: 100 + i * 25}}
  }));
}

function hasLocalImage(file) {
  return process.env.NEXT_PUBLIC_UMBRACO_MEDIA_URL === "https://127.0.0.1:8080" &&
    existsSync(new URL("./apps/cms/wwwroot/media/forma-demo/" + file, import.meta.url));
}

const block = (n, contentType, properties) => ({
  content: {id: id(n), contentType, properties}, settings: null
});
const home = {id: id(10), name: "Sandbox", contentType: "homePage", route: {path: "/"},
  properties: {pageBlocks: {items: [
    block(11, "heroBlock", {heading: "Forma Goods sandbox", description: "Local demo content",
      heroImage: [], ctaText: "Browse products", ctaLink: [{linkType:"Content", route:{path:"/products"}}]}),
    block(12, "productListingBlock", {heading: "Demo products"})
  ]}}};

export function fixture(hasImage = hasLocalImage) {
  const products = demoProducts(hasImage);
  return createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (req.method !== "GET") return res.writeHead(405, {Allow:"GET"}).end("{}");
    const [path, query] = req.url.split("?");
    const params = new URLSearchParams(query);
    const skip = Math.max(0, Number(params.get("skip") || 0));
    const take = Math.max(0, Number(params.get("take") ?? 10));
    let data;
    switch (path.replace(/\/$/, "")) {
      case root: data = {total: products.length, items: products.slice(skip, skip + take)}; break;
      case root + "/item/home": data = home; break;
      case root + "/item/products":
        data = {id:id(20), name:"Products", contentType:"products", route:{path:"/products/"}, properties:{}}; break;
      default: return res.writeHead(404).end("{}");
    }
    res.end(JSON.stringify(data));
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  fixture().listen(22579, "127.0.0.1", () => console.log("Demo API on 127.0.0.1:22579"));
