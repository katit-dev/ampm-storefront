import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const root = fileURLToPath(new URL("../", import.meta.url));
let local, cms;
async function harness(api) {
  const server = await createServer({
    root,
    appType: "custom",
    cacheDir: "node_modules/.vite-home-sections-" + (api ? "cms" : "local"),
    server: { middlewareMode: true, hmr: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    define: {
      "import.meta.env.VITE_CMS_API_URL": JSON.stringify(api),
      "import.meta.env.VITE_LOCAL_FLASH_SALE": JSON.stringify("0"),
      "import.meta.env.DEV": "false",
    },
  });
  try {
    const { default: HomePage } = await server.ssrLoadModule(
      "/src/pages/HomePage.tsx",
    );
    const { ampmContent } = await server.ssrLoadModule(
      "/src/data/ampm-catalog.ts",
    );
    return {
      server,
      content: ampmContent,
      render(content) {
        const client = new QueryClient({
          defaultOptions: { queries: { retry: false, gcTime: Infinity } },
        });
        if (api) client.setQueryData(["cms", api, "ampm", "home"], { content });
        try {
          return renderToStaticMarkup(
            createElement(
              QueryClientProvider,
              { client },
              createElement(MemoryRouter, null, createElement(HomePage)),
            ),
          );
        } finally {
          client.clear();
        }
      },
    };
  } catch (error) {
    await server.close();
    throw error;
  }
}
before(async () => {
  local = await harness("");
  cms = await harness("https://cms.example.test");
});
after(async () => {
  await Promise.all([local?.server.close(), cms?.server.close()]);
});

function sectionOrder(html) {
  return [...html.matchAll(/<section\b([^>]*)>/g)].map(([, attrs]) => {
    if (attrs.includes('data-cms-module="banners"')) return "banner";
    if (attrs.includes('class="store-assurance"')) return "assurances";
    if (attrs.includes("flash-sale-section")) return "flash";
    if (attrs.includes('id="san-pham-noi-bat"')) return "featured";
    if (attrs.includes("skin-needs-section")) return "needs";
    if (attrs.includes('data-cms-module="featuredLines"')) return "line";
    if (attrs.includes('data-cms-module="underBanner"')) return "secondary";
    if (attrs.includes('class="newsletter ')) return "newsletter";
    return "unexpected";
  });
}

test("local home matches Capitano section order, with four assurances and pure image banners", () => {
  const html = local.render();
  assert.deepEqual(sectionOrder(html), [
    "banner",
    "assurances",
    "featured",
    "needs",
    "line",
    "secondary",
    "newsletter",
  ]);
  assert.doesNotMatch(
    html,
    /ampm-steps|ampm-philosophy|Một làn da\.|Tìm bước chăm sóc/,
  );
  const assurances = html.match(
    /<ul class="container-wide store-assurance__grid"[^>]*>([\s\S]*?)<\/ul>/,
  )[1];
  assert.equal((assurances.match(/<li>/g) || []).length, 4);
  assert.doesNotMatch(assurances, /Miễn phí|Thương hiệu từ Ý/);
  const banners = [
    ...html.matchAll(
      /<section[^>]*data-cms-module="(?:banners|underBanner)"[^>]*>([\s\S]*?)<\/section>/g,
    ),
  ];
  assert.equal(banners.length, 2);
  for (const [, body] of banners) {
    assert.match(body, /<img /);
    assert.doesNotMatch(body, /<a\b|<button\b|<h[1-6]\b|<p\b/);
  }
  assert.match(html, /id="chon-theo-nhu-cau"/);
  assert.equal(
    (html.match(/class="featured-line-promo__product"/g) || []).length,
    3,
  );
  assert.match(html, /href="\/cua-hang\?collection=ceramide"/);
  for (const item of local.content.skinNeeds) {
    assert.ok(html.includes(item.linkUrl.replaceAll("&", "&amp;")));
    const concern = new URL(item.linkUrl, "http://local.test").searchParams.get(
      "concern",
    );
    assert.ok(
      local.content.products.some((product) => product.concern === concern),
    );
  }
});

test("a running CMS campaign appears between assurances and featured products", () => {
  const content = structuredClone(local.content);
  content.flashSales = [
    {
      id: "cms-sale",
      isActive: true,
      title: "Ưu đãi kiểm thử",
      startsAt: new Date(Date.now() - 1000).toISOString(),
      endsAt: new Date(Date.now() + 60000).toISOString(),
      products: content.products.slice(0, 2),
    },
  ];
  const html = cms.render(content);
  assert.deepEqual(sectionOrder(html), [
    "banner",
    "assurances",
    "flash",
    "featured",
    "needs",
    "line",
    "secondary",
    "newsletter",
  ]);
  assert.doesNotMatch(html, /Demo Flash Sale|Chạy demo Flash Sale/);
});

test("featured line uses current shared products rather than stale embedded product text", () => {
  const content = structuredClone(local.content);
  const product = content.products.find(
    (product) => product.slug === "ceramide-serum",
  );
  product.name = "Tên Ceramide mới từ CMS";
  product.imageUrl = "/cms-new-serum.png";
  const html = cms.render(content);
  const line = html.match(
    /<section[^>]*data-cms-module="featuredLines"[^>]*>([\s\S]*?)<\/section>/,
  )[1];
  assert.match(line, /Tên Ceramide mới từ CMS/);
  assert.match(line, /src="\/cms-new-serum.png"/);
  assert.doesNotMatch(line, /Tinh chất dưỡng ẩm 10% Ceramide/);
});

test("empty or disabled CMS sections are not replaced with local home sections", () => {
  const empty = {
    ...structuredClone(local.content),
    banners: [],
    products: [],
    featuredLines: [],
    skinNeedSection: null,
    skinNeeds: [],
    underBanner: null,
    newsletter: null,
  };
  assert.deepEqual(sectionOrder(cms.render(empty)), ["assurances"]);
  const disabled = structuredClone(local.content);
  disabled.banners.forEach((item) => {
    item.isActive = false;
  });
  disabled.skinNeedSection.isActive = false;
  disabled.featuredLines.forEach((item) => {
    item.isActive = false;
  });
  disabled.underBanner.isActive = false;
  assert.deepEqual(sectionOrder(cms.render(disabled)), [
    "assurances",
    "featured",
    "newsletter",
  ]);
});
