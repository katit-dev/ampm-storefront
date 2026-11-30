import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const asModule = source => "data:text/javascript;base64," + Buffer.from(source).toString("base64");
const packages = Object.fromEntries(["react", "react/jsx-runtime", "react-router-dom", "jotai", "@tanstack/react-query"].map(name => [name, import.meta.resolve(name)]));
let nextId = 0;
async function loadSource(file, aliases, env) {
  const source = (await readFile(new URL("../" + file, import.meta.url), "utf8"))
    .replaceAll("import.meta.env", JSON.stringify(env));
  let code = ts.transpileModule(source, {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  for (const [name, url] of Object.entries({ ...packages, ...aliases })) {
    code = code.replaceAll(JSON.stringify(name), JSON.stringify(url)).replaceAll("'" + name + "'", JSON.stringify(url));
  }
  return asModule(code);
}

const emptyContent = { announcement: null, header: null, menu: [], newsletter: null, products: [] };
const policy = {
  title: "Chính sách thử nghiệm", slug: "chinh-sach-thu-nghiem", excerpt: "Nội dung dùng để kiểm thử.",
  content: { text: "Đoạn thứ nhất.\n\nĐoạn thứ hai." },
};
const slug = policy.slug;
async function setup(t, { api = true } = {}) {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { value: {}, configurable: true });
  t.after(() => previousWindow ? Object.defineProperty(globalThis, "window", previousWindow) : delete globalThis.window);
  const base = api ? "https://cms.example.test" : "";
  const env = { VITE_CMS_API_URL: base, VITE_CMS_SITE_CODE: "ampm" };
  const fixture = asModule(`export const id = ${nextId++};
    export const ampmContent = ${JSON.stringify(emptyContent)};
    export const previewEnabled = false;
    export const usePreviewSnapshot = () => null;
    export const CONTACT = { phone: "0123 456 789", phoneHref: "tel:0123456789", email: "test@example.test", emailHref: "mailto:test@example.test", address: "Địa chỉ kiểm thử" };
    export default function BrandLogo() { return null; }`);
  const cmsUrl = await loadSource("src/hooks/data/useCmsContent.ts", { "@/data/ampm-catalog": fixture, "./cmsPreview": fixture, "@/utils/flash-sale": import.meta.resolve("../src/utils/flash-sale.ts"), "@/data/local-flash-sale": import.meta.resolve("../src/data/local-flash-sale.ts") }, env);
  const pathsUrl = await loadSource("src/config/paths.ts", {}, env);
  const linkUrl = await loadSource("src/components/CmsLink.tsx", {}, env);
  const documentUrl = await loadSource("src/components/PageDocument.tsx", { "./CmsLink": linkUrl }, env);
  const defaultsUrl = await loadSource("src/data/ampm-footer.ts", { "@/config/paths": pathsUrl }, env);
  const notFoundUrl = await loadSource("src/pages/NotFoundPage.tsx", { "@/config/paths": pathsUrl, "react-icons/fi": asModule('export const FiArrowLeft = () => null;') }, env);
  const footerUrl = await loadSource("src/components/layout/SiteFooter.tsx", {
    "@/components/BrandLogo": fixture, "@/components/CmsLink": linkUrl,
    "@/config/contact": fixture, "@/config/paths": pathsUrl,
    "@/data/ampm-footer": defaultsUrl, "@/hooks/data/useCmsContent": cmsUrl,
  }, env);
  const pageUrl = await loadSource("src/pages/ContentPage.tsx", {
    "@/components/PageDocument": documentUrl, "@/config/paths": pathsUrl,
    "@/hooks/data/useCmsContent": cmsUrl, "@/pages/NotFoundPage": notFoundUrl,
  }, env);
  const layoutUrl = asModule('import { createElement } from ' + JSON.stringify(packages.react) + '; import { Outlet } from ' + JSON.stringify(packages["react-router-dom"]) + '; export default function Layout() { return createElement(Outlet); }');
  const appAliases = { "@/components/layout/SiteLayout": layoutUrl, "@/pages/ContentPage": pageUrl, "@/pages/NotFoundPage": notFoundUrl, "@/config/paths": pathsUrl };
  for (const name of ["HomePage", "ShopPage", "NewsPage", "NewsArticlePage", "CheckoutPage", "ProductDetailPage"]) {
    appAliases["@/pages/" + name] = asModule('import { createElement } from ' + JSON.stringify(packages.react) + '; export default function Page() { return createElement("h1", {"data-page":' + JSON.stringify(name) + '}, ' + JSON.stringify(name) + '); }');
  }
  const appUrl = await loadSource("src/App.tsx", appAliases, env);
  const [cms, footer, page, document, app] = await Promise.all([cmsUrl, footerUrl, pageUrl, documentUrl, appUrl].map(url => import(url)));
  // Re-rendering on the server remounts observers; preserve settled errors for UI assertions.
  const client = new QueryClient({ defaultOptions: { queries: { retryOnMount: false, retryDelay: 0, gcTime: Infinity } } });
  t.after(() => client.clear());
  const homeKey = ["cms", base, "ampm", "home"];
  const pageKey = value => ["cms-page", base, "ampm", value];
  function render(Component, props = {}, location = "/") {
    return renderToStaticMarkup(createElement(QueryClientProvider, { client },
      createElement(MemoryRouter, { initialEntries: [location] }, createElement(Component, props))));
  }
  return {
    cms, client, homeKey, pageKey,
    footer: () => render(footer.default),
    route: location => render(app.default, {}, location),
    document: value => render(document.default, { content: value }),
    seedFooter: groups => client.setQueryData(homeKey, { content: { ...emptyContent, footerGroups: groups } }),
    options: value => client.getQueryCache().find({ queryKey: pageKey(value) }).options,
    fetch: value => client.fetchQuery({ ...client.getQueryCache().find({ queryKey: pageKey(value) }).options }),
  };
}
const response = (data, status = 200) => new Response(JSON.stringify(status === 200 ? { success: true, data } : { success: false, message: "Test error" }), { status, headers: { "Content-Type": "application/json" } });

test("published CMS footer keeps missing, empty or disabled groups hidden", async t => {
  const h = await setup(t);
  for (const groups of [undefined, [], [{ id: "empty", title: "Empty", links: [] }]]) {
    h.seedFooter(groups);
    const html = h.footer();
    assert.doesNotMatch(html, /Khám phá|Cùng AMPM|<nav /);
  }
});

test("local footer keeps AMPM navigation when no CMS is configured", async t => {
  const h = await setup(t, { api: false });
  assert.match(h.footer(), /Khám phá/);
  assert.match(h.footer(), /Cùng AMPM/);
});

test("CMS footer replaces defaults while preserving AMPM identity and contact information", async t => {
  const h = await setup(t);
  h.seedFooter([{ id: "policies", title: "Chính sách", links: [
    { id: "privacy", label: "Bảo mật", linkUrl: "/chinh-sach-bao-mat", openInNewTab: false },
    { id: "external", label: "Hỗ trợ ngoài", linkUrl: "https://example.test/support", openInNewTab: true },
  ] }]);
  const html = h.footer();
  assert.match(html, /Chính sách/);
  assert.match(html, /href="\/chinh-sach-bao-mat"/);
  assert.match(html, /target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(html, /Khám phá|Cùng AMPM/);
  assert.match(html, /AMPM Skincare/);
  assert.match(html, /tel:0123456789/);
  assert.match(html, /mailto:test@example.test/);
  assert.match(html, /Địa chỉ kiểm thử/);
});

test("all CMS footer groups render instead of being truncated", async t => {
  const h = await setup(t);
  h.seedFooter(Array.from({ length: 5 }, (_, i) => ({ id: "group-" + i, title: "Nhóm " + i, links: [{ id: "link-" + i, label: "Trang " + i, linkUrl: "/trang-" + i, openInNewTab: false }] })));
  assert.equal((h.footer().match(/<nav /g) || []).length, 5);
});

test("a content page displays loading before its first response", async t => {
  const h = await setup(t);
  assert.match(h.route("/" + slug), /role="status" aria-label="Đang tải nội dung trang"/);
});

test("published page API content renders at its slug with breadcrumb and excerpt", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => response(policy));
  const h = await setup(t);
  h.route("/" + slug);
  await h.fetch(slug);
  const html = h.route("/" + slug);
  assert.match(html, /<h1>Chính sách thử nghiệm<\/h1>/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /Nội dung dùng để kiểm thử/);
  assert.match(html, /<p>Đoạn thứ nhất\.<\/p><p>Đoạn thứ hai\.<\/p>/);
  assert.equal(fetch.mock.calls[0].arguments[0], "https://cms.example.test/api/public/v1/sites/ampm/pages/" + slug);
});

test("404 content pages show NotFound and are not retried", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => response(null, 404));
  const h = await setup(t);
  h.route("/" + slug);
  await assert.rejects(h.fetch(slug), error => error instanceof h.cms.CmsResponseError && error.status === 404);
  assert.match(h.route("/" + slug), /Trang không tồn tại/);
  assert.doesNotMatch(h.route("/" + slug), /Thử lại/);
  assert.equal(fetch.mock.callCount(), 1);
});

test("500 errors show retry rather than 404 and recover after a successful retry", async t => {
  let failing = true;
  t.mock.method(globalThis, "fetch", async () => failing ? response(null, 500) : response(policy));
  const h = await setup(t);
  h.route("/" + slug);
  await assert.rejects(h.fetch(slug), error => error.status === 500);
  const html = h.route("/" + slug);
  assert.match(html, /role="alert"/);
  assert.match(html, /Thử lại/);
  assert.doesNotMatch(html, /Trang không tồn tại/);
  failing = false;
  await h.fetch(slug);
  assert.match(h.route("/" + slug), /<h1>Chính sách thử nghiệm<\/h1>/);
});

test("network errors can be retried without being mistaken for a missing page", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new TypeError("Offline"); });
  const h = await setup(t);
  h.route("/" + slug);
  await assert.rejects(h.fetch(slug), /Offline/);
  assert.match(h.route("/" + slug), /Chưa tải được nội dung/);
  assert.doesNotMatch(h.route("/" + slug), /Trang không tồn tại/);
});

test("no API configuration shows a user-facing unavailable message and keeps footer defaults", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("must not fetch"); });
  const h = await setup(t, { api: false });
  assert.match(h.route("/" + slug), /Trang đang được cập nhật/);
  assert.equal(h.options(slug).enabled, false);
  assert.match(h.footer(), /Cùng AMPM/);
  assert.equal(fetch.mock.callCount(), 0);
});

test("invalid slugs do not send requests and static routes keep their original destinations", async t => {
  const h = await setup(t);
  assert.match(h.route("/INVALID_SLUG"), /Trang không tồn tại/);
  assert.equal(h.options("INVALID_SLUG").enabled, false);
  for (const [url, name] of [["/", "HomePage"], ["/cua-hang", "ShopPage"], ["/tin-tuc", "NewsPage"], ["/tin-tuc/bai-viet", "NewsArticlePage"], ["/san-pham/serum-one", "ProductDetailPage"], ["/thanh-toan", "CheckoutPage"]]) {
    assert.match(h.route(url), new RegExp('data-page="' + name + '"'));
  }
  assert.match(h.route("/khong-co/trang-nay"), /Trang không tồn tại/);
});

test("rich content retains supported formatting and does not turn unsafe links into anchors", async t => {
  const h = await setup(t);
  const html = h.document({ text: "", doc: { type: "doc", content: [
    { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Mục chính" }] },
    { type: "paragraph", content: [
      { type: "text", text: "Quan trọng", marks: [{ type: "bold" }] },
      { type: "text", text: "Liên hệ", marks: [{ type: "link", attrs: { href: "/lien-he" } }] },
      { type: "text", text: "Chỉ là chữ", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] },
    ] },
    { type: "orderedList", attrs: { type: "a", start: 2 }, content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Một mục" }] }] }] },
  ] } });
  assert.match(html, /<h2>Mục chính<\/h2>/);
  assert.match(html, /<strong>Quan trọng<\/strong>/);
  assert.match(html, /href="\/lien-he"/);
  assert.match(html, /<ol start="2" type="a">/);
  assert.doesNotMatch(html, /javascript:/);
});

test("plain text content is escaped and preserves paragraph boundaries", async t => {
  const h = await setup(t);
  const html = h.document({ text: '<script>alert("x")</script>\n\nĐoạn tiếp theo.' });
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /<p>Đoạn tiếp theo\.<\/p>/);
});
