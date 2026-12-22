import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

test("Gemini API credentials stay in the Node server", () => {
  const server = read("server.ts");
  const vite = read("vite.config.ts");
  const ci = read(".github/workflows/ci.yml");
  const release = read(".github/workflows/release.yml");

  assert.match(server, /process\.env\.GEMINI_API_KEY/);
  assert.doesNotMatch(vite, /GEMINI_API_KEY|process\.env\.GEMINI_API_KEY/);
  assert.doesNotMatch(deploy, /GEMINI_API_KEY/);
  assert.doesNotMatch(deploy, /secrets\.APP_URL/);
});

test("GitHub Pages publishes only the static client output", () => {
  const deploy = read(".github/workflows/deploy.yml");
  assert.match(deploy, /dist\/client/);
  assert.doesNotMatch(deploy, /dist\/server\.cjs/);
  assert.doesNotMatch(deploy, /staging|canary-dr/);
});

test("README states the live telemetry and PQC simulation boundary", () => {
  const readme = read("README.md");
  assert.match(readme, /CPU and disk fallback values are synthetic/i);
  assert.match(readme, /does not currently implement or validate ML-KEM/i);
  assert.match(readme, /No GitHub Pages workflow is configured/i);
});
