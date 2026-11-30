import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { test } from "node:test";

test("direct JSX siblings never reuse the same explicit React key", async () => {
  const duplicates = [];
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) { await inspect(filename); continue; }
      if (!filename.endsWith(".tsx")) continue;
      const source = ts.createSourceFile(filename, await readFile(filename, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      function visit(node) {
        if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
          const keys = new Set();
          for (const child of node.children) {
            const opening = ts.isJsxElement(child) ? child.openingElement : ts.isJsxSelfClosingElement(child) ? child : null;
            const key = opening?.attributes.properties.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText(source) === "key")?.initializer?.getText(source);
            if (!key) continue;
            if (keys.has(key)) duplicates.push(`${filename}:${source.getLineAndCharacterOfPosition(child.getStart(source)).line + 1}: ${key}`);
            keys.add(key);
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
  await inspect(fileURLToPath(new URL("../src", import.meta.url)));
  assert.deepEqual(duplicates, [], "Duplicate keys can leave stale DOM after CMS refreshes");
});
