import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

async function load(t, file) {
  const server = await createServer({ appType: "custom", server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  t.after(() => server.close());
  return (await server.ssrLoadModule(file)).default;
}

test("only the selected collection is marked active in site navigation", async t => {
  const Navigation = await load(t, "/src/components/layout/SiteNavigation.tsx");
  const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ["/cua-hang?collection=ceramide"] }, createElement(Navigation, { items: [
    { label: "Ceramide", to: "/cua-hang?collection=ceramide" },
    { label: "B5", to: "/cua-hang?collection=b5-ghk-cu" },
  ] })));
  assert.equal((html.match(/aria-current="page"/g) || []).length, 1);
  assert.match(html, /aria-current="page"[^>]*>Ceramide/);
});

test("gallery deduplicates the primary image and preserves all distinct CMS images", async t => {
  const Gallery = await load(t, "/src/components/ProductGallery.tsx");
  const product = { id: "AMS001", name: "AMPM", shortName: "AMPM", image: "https://images.test/front.png", gallery: [
    { url: "https://images.test/front.png", alt: "Trước" },
    { url: "https://images.test/back.png", alt: "Sau" },
  ] };
  const html = renderToStaticMarkup(createElement(Gallery, { product }));
  assert.equal((html.match(/aria-pressed=/g) || []).length, 2);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.match(html, /https:\/\/images.test\/back.png/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(Gallery, { product: { ...product, image: "", gallery: [] } })), /<img/);
});

test("product ingredients keep only three items outside a closed disclosure", async t => {
  const Ingredients = await load(t, "/src/components/ProductIngredients.tsx");
  const items = Array.from({ length: 9 }, (_, index) => "Hoạt chất " + (index + 1));
  const html = renderToStaticMarkup(createElement(Ingredients, { ingredients: items }));
  const [initial, extra] = html.split("<details");
  assert.equal((initial.match(/<span/g) || []).length, 3);
  assert.match(extra, /Xem thêm 6 hoạt chất/);
  assert.doesNotMatch(extra, /\sopen(?:=|\s|>)/);
  assert.match(extra, /Hoạt chất 9/);
  assert.doesNotMatch(renderToStaticMarkup(createElement(Ingredients, { ingredients: items.slice(0, 3) })), /<details/);
  assert.equal(renderToStaticMarkup(createElement(Ingredients, { ingredients: ["", " "] })), "");
});
