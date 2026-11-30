import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

const check = extra => spawnSync(process.execPath, ["build/validate-production.mjs"], {
  encoding: "utf8",
  env: { ...process.env, ...extra },
});

test("production configuration accepts AMPM's configured CMS and domain", () => {
  const result = check({});
  assert.equal(result.status, 0, result.stderr);
});

test("production build rejects another brand or a localhost preview origin", () => {
  for (const extra of [{ VITE_CMS_SITE_CODE: "paxmoly" }, { VITE_CMS_ADMIN_URL: "http://localhost:5175" }]) {
    const result = check(extra);
    assert.notEqual(result.status, 0);
  }
});

test("production configuration rejects frontend secret variables without printing their values", () => {
  const secret = "fixture-server-key-must-not-be-printed";
  const result = check({ VITE_OPENAI_API_KEY: secret });
  assert.notEqual(result.status, 0);
  assert.ok(!(result.stdout + result.stderr).includes(secret));
});
