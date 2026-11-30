import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

test("Vite dev serves every catalog image module and its PNG without blocking app startup", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    server: {
      host: "127.0.0.1",
      port: 0,
      strictPort: false,
      open: false,
      preTransformRequests: false,
    },
  });
  t.after(() => server.close());
  await server.listen();
  const address = server.httpServer.address();
  const base = "http://127.0.0.1:" + address.port;
  const catalogResponse = await fetch(base + "/src/data/ampm-catalog.ts");
  assert.equal(catalogResponse.status, 200);
  const catalog = await catalogResponse.text();
  // Follow the import URLs produced by Vite, as a browser would.
  const imports = [...catalog.matchAll(/from "([^"]*\/assets\/products\/catalog\/[^"]+\.png\?[^"]*)"/g)].map(match => match[1]);
  assert.equal(imports.length, 10);
  await Promise.all(imports.map(async path => {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, "Catalog module failed: " + path);
    const module = await response.text();
    const exportedUrl = module.match(/export default ("(?:[^"\\]|\\.)*")/);
    assert.ok(exportedUrl, "Missing image URL: " + path);
    const png = await fetch(new URL(JSON.parse(exportedUrl[1]), base));
    assert.equal(png.status, 200, "Catalog PNG failed: " + path);
    assert.match(png.headers.get("content-type"), /image\/png/);
    const bytes = Buffer.from(await png.arrayBuffer());
    assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }));
});
