import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const flashModule = import.meta.resolve("../src/utils/flash-sale.ts");
const demoModule = import.meta.resolve("../src/data/local-flash-sale.ts");
const reactModule = import.meta.resolve("react");
const jotaiModule = import.meta.resolve("jotai");
const queryModule = import.meta.resolve("@tanstack/react-query");
const source = async path => stripTypeScriptTypes(await readFile(new URL(path, import.meta.url), "utf8"));
const asModule = text => "data:text/javascript;base64," + Buffer.from(text).toString("base64");
let instance = 0;

function content(name, sellingPrice = 120000) {
  return {
    announcement: null, header: null, menu: [], newsletter: null,
    productTypes: [{ id: "serum", code: "serum", name: "Serum" }],
    productLines: [{ id: "ceramide", code: "ceramide", slug: "ceramide", name: "Ceramide" }],
    products: [{
      id: "serum-one", code: "serum-one", slug: "serum-one", name,
      categoryId: "serum", productLineId: "ceramide", imageUrl: name + ".png",
      variants: [{ id: "variant-one", sku: "", name: "30 ml", listPrice: null, sellingPrice }],
    }],
  };
}

async function setup(t, { api = true, preview = false } = {}) {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { value: {}, configurable: true });
  t.after(() => {
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else delete globalThis.window;
  });
  const base = api ? "https://cms.example.test" : "";
  const local = content("Local AMPM", null);
  // Replace only Vite's asset catalog and the iframe transport, while exercising real hooks/cache.
  const fixture = asModule(`export const id = ${instance++};
    export const ampmContent = ${JSON.stringify(local)};
    export const getAmpmTone = () => "#f0edfb";
    export const previewEnabled = ${preview};
    let snapshot = null;
    export const setSnapshot = content => { snapshot = { content }; };
    export const usePreviewSnapshot = () => snapshot;`);
  const cmsSource = (await source("../src/hooks/data/useCmsContent.ts"))
    .replaceAll("import.meta.env", JSON.stringify({ VITE_CMS_API_URL: base, VITE_CMS_SITE_CODE: "ampm" }))
    .replace('"@/data/ampm-catalog"', JSON.stringify(fixture))
    .replace('"./cmsPreview"', JSON.stringify(fixture))
    .replace('"@tanstack/react-query"', JSON.stringify(queryModule))
    .replace('"react"', JSON.stringify(reactModule))
    .replace('"jotai"', JSON.stringify(jotaiModule))
    .replace('"@/utils/flash-sale"', JSON.stringify(flashModule))
    .replace('"@/data/local-flash-sale"', JSON.stringify(demoModule));
  const cmsUrl = asModule(cmsSource);
  const serviceUrl = asModule((await source("../src/apis/product.service.ts"))
    .replace('"@/data/ampm-catalog"', JSON.stringify(fixture))
    .replace('"@/utils/flash-sale"', JSON.stringify(flashModule)));
  const hooks = await import(asModule((await source("../src/hooks/data/useProductHooks.ts"))
    .replace('"@/apis/product.service"', JSON.stringify(serviceUrl))
    .replace('"@/hooks/data/useCmsContent"', JSON.stringify(cmsUrl))));
  const cms = await import(cmsUrl);
  const state = await import(fixture);
  // Each server render remounts the probe; keep settled errors visible until the explicit fetch below.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false, gcTime: Infinity } } });
  t.after(() => client.clear());
  const key = ["cms", base, "ampm", "shop"];
  function render(useResult) {
    let result;
    function Probe() { result = useResult(); return null; }
    renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(Probe)));
    return result;
  }
  return {
    cms, hooks, state, client, key, local, render,
    options: () => client.getQueryCache().find({ queryKey: key }).options,
    fetch: () => client.fetchQuery({ ...client.getQueryCache().find({ queryKey: key }).options, retry: false, staleTime: 0 }),
  };
}

const response = value => new Response(JSON.stringify({ success: true, data: { content: value } }), {
  headers: { "Content-Type": "application/json" },
});

test("published CMS product details use the server field names instead of local catalog aliases", async t => {
  const published = content("Published AMPM");
  Object.assign(published.products[0], {
    packagingDescription: "30 ml/chai, hộp 1 chai",
    manufacturerName: "CMS Manufacturer",
    countryOfOrigin: "Đài Loan",
    importerDistributorName: "CMS Distributor",
    importerDistributorAddress: "Địa chỉ trong CMS",
    manufacturer: "Old local manufacturer",
    distributor: "Old local distributor",
  });
  t.mock.method(globalThis, "fetch", async () => response(published));
  const h = await setup(t);
  h.render(() => h.hooks.useProduct("serum-one"));
  await h.fetch();
  const product = h.render(() => h.hooks.useProduct("serum-one")).data;
  assert.equal(product.packaging, "30 ml/chai, hộp 1 chai");
  assert.equal(product.manufacturer, "CMS Manufacturer, Đài Loan");
  assert.equal(product.distributor, "CMS Distributor, Địa chỉ trong CMS");
});

test("local catalog is shared by listing/detail and keeps unknown prices unavailable", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("must not fetch"); });
  const h = await setup(t, { api: false });
  const list = h.render(() => h.hooks.useProducts());
  const detail = h.render(() => h.hooks.useProduct("serum-one"));
  assert.equal(list.isLocal, true);
  assert.equal(list.data[0].name, "Local AMPM");
  assert.equal(detail.data.priceAvailable, false);
  assert.deepEqual(detail.data, list.data[0]);
  assert.equal(h.options().enabled, false);
  assert.equal(h.client.getQueryCache().getAll().length, 1);
  assert.equal(fetch.mock.callCount(), 0);
});

test("preview waits for a snapshot even if published CMS data is cached", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("must not fetch"); });
  const h = await setup(t, { preview: true });
  h.client.setQueryData(h.key, { content: content("Published") });
  const list = h.render(() => h.hooks.useProducts());
  const detail = h.render(() => h.hooks.useProduct("serum-one"));
  assert.equal(list.data, undefined);
  assert.equal(list.isLoading, true);
  assert.equal(detail.isLoading, true);
  assert.equal(h.options().enabled, false);
  assert.equal(fetch.mock.callCount(), 0);
});

test("preview name, image and price reach listing/detail without changing published cache", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("must not fetch"); });
  const h = await setup(t, { preview: true });
  h.client.setQueryData(h.key, { content: content("Published") });
  h.state.setSnapshot(content("Draft", 99000));
  const list = h.render(() => h.hooks.useProducts({ collection: "ceramide", category: "serum", search: "Draft" }));
  const detail = h.render(() => h.hooks.useProduct("serum-one"));
  assert.equal(list.data.length, 1);
  assert.equal(detail.data.name, "Draft");
  assert.equal(detail.data.image, "Draft.png");
  assert.equal(detail.data.price, 99000);
  assert.deepEqual(detail.data, list.data[0]);
  assert.equal(h.client.getQueryData(h.key).content.products[0].name, "Published");
  assert.equal(fetch.mock.callCount(), 0);
});

test("an iframe snapshot also takes precedence when the public API URL is empty", async t => {
  const h = await setup(t, { api: false, preview: true });
  h.state.setSnapshot(content("Draft without API"));
  assert.equal(h.render(() => h.hooks.useProduct("serum-one")).data.name, "Draft without API");
  assert.equal(h.options().enabled, false);
});

test("published API content is fetched once and reused across product hooks and filters", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => response(content("Published")));
  const h = await setup(t);
  assert.equal(h.render(() => h.hooks.useProducts()).isLoading, true);
  await h.fetch();
  const list = h.render(() => h.hooks.useProducts({ category: "serum", search: "published" }));
  assert.equal(list.data[0].name, "Published");
  assert.deepEqual(h.render(() => h.hooks.useProduct("serum-one")).data, list.data[0]);
  assert.deepEqual(h.render(() => h.hooks.useProducts({ category: "mask" })).data, []);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(fetch.mock.calls[0].arguments[0], "https://cms.example.test/api/public/v1/sites/ampm/shop");
  assert.equal(h.client.getQueryCache().getAll().length, 1);
});

test("first API failure shows an error without substituting local products and can recover on retry", async t => {
  let offline = true;
  t.mock.method(globalThis, "fetch", async () => {
    if (offline) throw new TypeError("Offline");
    return response(content("Recovered CMS"));
  });
  const h = await setup(t);
  h.render(() => h.hooks.useProducts());
  await assert.rejects(h.fetch(), /Offline/);
  const failed = h.render(() => h.hooks.useProducts());
  assert.equal(failed.isLocal, false);
  assert.equal(failed.isError, true);
  assert.equal(failed.data, undefined);
  offline = false;
  await h.fetch();
  assert.equal(h.render(() => h.hooks.useProducts()).data[0].name, "Recovered CMS");
});

test("published product galleries and poster presentation survive CMS mapping", async t => {
  const published = content("Published AMPM");
  published.products[0].gallery = [{ url: "https://images.test/one.png", alt: "Mặt trước" }, { url: "https://images.test/two.png", alt: "Mặt sau" }];
  t.mock.method(globalThis, "fetch", async () => response(published));
  const h = await setup(t);
  h.render(() => h.hooks.useProducts());
  await h.fetch();
  const product = h.render(() => h.hooks.useProduct("serum-one")).data;
  assert.deepEqual(product.gallery, published.products[0].gallery);
  assert.equal(product.cardImageTreatment, "poster");
  assert.equal(h.render(() => h.hooks.useProducts({ search: "serum-one" })).data.length, 1);
});

test("a failed background refresh preserves previously loaded CMS products", async t => {
  let offline = false;
  t.mock.method(globalThis, "fetch", async () => {
    if (offline) throw new TypeError("Offline");
    return response(content("Cached CMS", 250000));
  });
  const h = await setup(t);
  h.render(() => h.hooks.useProducts());
  await h.fetch();
  offline = true;
  await assert.rejects(h.fetch(), /Offline/);
  const detail = h.render(() => h.hooks.useProduct("serum-one"));
  assert.equal(detail.isLocal, false);
  assert.equal(detail.isError, false);
  assert.equal(detail.data.name, "Cached CMS");
  assert.equal(detail.data.price, 250000);
});

test("a successful empty CMS response remains empty instead of showing local products", async t => {
  t.mock.method(globalThis, "fetch", async () => response({ ...content("Unused"), products: [] }));
  const h = await setup(t);
  h.render(() => h.hooks.useProducts());
  await h.fetch();
  const list = h.render(() => h.hooks.useProducts());
  assert.equal(list.isLocal, false);
  assert.deepEqual(list.data, []);
  assert.equal(h.render(() => h.hooks.useProduct("serum-one")).data, null);
});
