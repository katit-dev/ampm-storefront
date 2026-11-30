import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";

const file = path => new URL("../" + path, import.meta.url);
const moduleUrl = text => "data:text/javascript;base64," + Buffer.from(text).toString("base64");
const source = async path => stripTypeScriptTypes(await readFile(file(path), "utf8"));
const folder = file("src/assets/products/catalog/");
const imageFiles = (await readdir(folder)).filter(name => name.endsWith(".png"));
const images = Object.fromEntries(imageFiles.map(name => ["../assets/products/catalog/" + name, new URL(encodeURIComponent(name), folder).href]));
const detailsUrl = moduleUrl(await source("src/data/ampm-product-content.ts"));
let catalogSource = await source("src/data/ampm-catalog.ts");
catalogSource = catalogSource
  .replace('import banner from "@/assets/collections/AmPm-banner-v1.jpg";', 'const banner = "banner.jpg";')
  .replace('import bannerLab from "@/assets/collections/AmPm-banner-v2.jpg";', 'const bannerLab = "banner-lab.jpg";')
  .replace('import logo from "@/assets/brand/AmPm-logo.jpg";', 'const logo = "logo.jpg";')
  .replace('"@/config/paths"', JSON.stringify(file("src/config/paths.ts").href))
  .replace('"./ampm-product-content"', JSON.stringify(detailsUrl))
  .replace(/import\.meta\.glob\s*\([\s\S]*?\);/, JSON.stringify(images) + ";");
const catalogUrl = moduleUrl(catalogSource);
const { ampmContent } = await import(catalogUrl);
const { catalogProducts, filterProducts } = await import(moduleUrl(
  (await source("src/apis/product.service.ts"))
    .replace('"@/data/ampm-catalog"', JSON.stringify(catalogUrl))
    .replace('"@/utils/flash-sale"', JSON.stringify(file("src/utils/flash-sale.ts").href))
));
const products = catalogProducts(ampmContent);
const expected = [
  "ceramide-serum", "ceramide-toner", "ceramide-mask",
  "b5-ghk-cu-serum", "b5-cream", "b5-ghk-cu-mask",
  "arbutin-vc-serum", "arbutin-vc-mask", "egf-serum", "egf-cream",
];

test("official catalog contains exactly the 10 visible products with one distinct catalog image each", async () => {
  assert.deepEqual(ampmContent.products.map(product => product.slug), expected);
  assert.equal(new Set(products.map(product => product.id)).size, 10);
  assert.equal(imageFiles.length, 10);
  assert.deepEqual(new Set(products.map(product => product.image)), new Set(Object.values(images)));
  for (const product of products) {
    assert.equal(product.image.includes("catalog_draft"), false);
    const bytes = await readFile(new URL(product.image));
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
  assert.equal(products.some(product => product.slug === "ceramide-moisturizer"), false);
});

test("official groups and category filters contain only the current assortment", () => {
  for (const [collection, count] of [["ceramide", 3], ["b5-ghk-cu", 3], ["arbutin-vc", 2], ["peptide-egf", 2]]) {
    assert.equal(filterProducts(ampmContent, { collection }).length, count);
  }
  for (const [category, count] of [["serum", 4], ["toner", 1], ["mask", 3], ["moisturizer", 2]]) {
    assert.equal(filterProducts(ampmContent, { category }).length, count);
  }
  assert.equal(ampmContent.productTypes.length, 4);
  assert.deepEqual(ampmContent.productLines.map(line => line.name), ["Arbutin + VC", "B5 + GHK-Cu", "Ceramide", "EGF"]);
  assert.equal(products.filter(product => product.isFeatured).length, 4);
});

test("supplied INCI, packaging, usage, skin suitability and notes survive the product mapping", () => {
  for (const product of products) {
    assert.match(product.fullIngredients, /^Water, /);
    assert.ok(product.benefits.length);
    assert.ok(product.usageInstructions);
    assert.ok(product.skinTypes.length >= 2);
    assert.equal(product.skinTypes.some(value => value.startsWith("-")), false);
    assert.ok(product.packaging);
    assert.match(product.precautions, /Tránh xa tầm tay trẻ em/);
    assert.match(product.storageInstructions, /tránh ánh nắng trực tiếp/);
    assert.match(product.manufacturer, /Đài Loan/);
    assert.match(product.distributor, /PICARE VIỆT NAM/);
  }
  assert.equal(products.find(product => product.slug === "ceramide-toner").volume, "115 ml");
  assert.equal(products.find(product => product.slug === "egf-serum").volume, "27 ml");
  assert.equal(products.find(product => product.slug === "egf-cream").packaging, "50 g/hũ");
  assert.equal(products.find(product => product.slug === "b5-cream").packaging, "50 ml/tuýp");
  assert.equal(products.find(product => product.slug === "ceramide-serum").skinTypes[0], "Mọi loại da, đặc biệt là da khô, bong tróc");
  for (const mask of products.filter(product => product.category === "mask")) {
    assert.match(mask.packaging, /20 ml\/miếng, 5 miếng\/hộp/);
    assert.match(mask.usageInstructions, /15 - 20 phút/);
  }
});

test("missing commercial SKU and prices remain unavailable without invented discounts", () => {
  for (const row of ampmContent.products) {
    assert.equal(row.variants[0].sku, "");
    assert.equal(row.variants[0].sellingPrice, null);
    assert.equal(row.variants[0].listPrice, null);
  }
  assert.ok(products.every(product => product.priceAvailable === false && product.compareAtPrice === undefined));
  assert.equal(filterProducts(ampmContent, { minPrice: 1 }).length, 0);
  assert.equal(filterProducts(ampmContent, { flashSaleOnly: true }).length, 0);
});


test("product cards and formula panels render the new images and all supplied detail fields", async () => {
  const ts = (await import("typescript")).default;
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { MemoryRouter } = await import("react-router-dom");
  const preview = moduleUrl("export const useProductPreview = () => ({imageHold:{},detailsHold:{}});export const useContentPreview = useProductPreview;");
  const cart = moduleUrl('import {atom} from "' + import.meta.resolve("jotai") + '";export const addToCartAtom=atom(null);');
  async function component(path, aliases = {}) {
    let code = ts.transpileModule(await readFile(file(path), "utf8"), {
      fileName: path,
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    for (const [key, value] of Object.entries({
      react: import.meta.resolve("react"),
      "react/jsx-runtime": import.meta.resolve("react/jsx-runtime"),
      "react-router-dom": import.meta.resolve("react-router-dom"),
      "react-icons/fi": import.meta.resolve("react-icons/fi"),
      jotai: import.meta.resolve("jotai"),
      "@/config/paths": file("src/config/paths.ts").href,
      "@/utils/pricing": file("src/utils/pricing.ts").href,
      "@/stores/cartStore": cart,
      "@/hooks/useProductPreview": preview,
      "@/hooks/useContentPreview": preview,
      ...aliases,
    })) code = code.replaceAll(JSON.stringify(key), JSON.stringify(value));
    return moduleUrl(code);
  }
  const Card = (await import(await component("src/components/ProductCard.tsx"))).default;
  const expandable = await component("src/components/ExpandableText.tsx");
  const Tabs = (await import(await component("src/components/ProductFormulaTabs.tsx", {"./ExpandableText": expandable}))).default;
  const cards = renderToStaticMarkup(createElement(MemoryRouter, null, products.map(product => createElement(Card, {key:product.id,product}))));
  assert.equal((cards.match(/<article /g) || []).length, 10);
  assert.equal((cards.match(/product-card--poster/g) || []).length, 10);
  assert.equal((cards.match(/<img /g) || []).length, 10);
  assert.equal((cards.match(/<strong>Giá đang cập nhật<\/strong>/g) || []).length, 10);
  assert.equal((cards.match(/ disabled=""/g) || []).length, 10);
  for (const product of products) {
    const html = renderToStaticMarkup(createElement(Tabs, {product}));
    assert.equal((html.match(/role="tab"/g) || []).length, 4);
    assert.ok(html.includes("Thành phần (INCI):"));
    assert.ok(html.includes(product.fullIngredients.replaceAll("&", "&amp;")));
    assert.ok(html.includes(product.usageInstructions));
    assert.ok(html.includes(product.packaging));
    assert.ok(html.includes(product.precautions));
    assert.ok(html.includes(product.storageInstructions));
  }
});
