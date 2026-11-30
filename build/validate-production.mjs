import assert from "node:assert/strict";
import { loadEnv } from "vite";

const env = loadEnv("production", process.cwd(), "VITE_");
assert.equal(env.VITE_CMS_SITE_CODE, "ampm", "Production must use the AMPM CMS site.");
for (const [name, expected] of Object.entries({
  VITE_CMS_API_URL: "https://cmssv.picare.vn",
  VITE_CMS_ADMIN_URL: "https://cms.picare.vn",
  VITE_SITE_ORIGIN: "https://ampmcos.vn",
})) {
  assert.ok(env[name]?.replace(/\/$/, "") === expected, `${name} must use the AMPM production configuration.`);
}
for (const name of Object.keys(env)) {
  assert.ok(!/(?:PASSWORD|SECRET|TOKEN|API_KEY)/i.test(name), `${name} must not be exposed in the storefront bundle.`);
}
console.log("AMPM production configuration validated.");
