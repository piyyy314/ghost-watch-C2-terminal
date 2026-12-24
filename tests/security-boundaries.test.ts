import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const listFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  });

test("Gemini API credentials stay in the Node server", () => {
  const server = read("server.ts");
  const vite = read("vite.config.ts");
  const ci = read(".github/workflows/ci.yml");
  const release = read(".github/workflows/release.yml");

  const frontendSource = listFiles(resolve(root, "src"))
    .filter((path) => /\.(?:ts|tsx|js|jsx)$/.test(path))
    .map((path) => readFileSync(path, "utf8"))
    .join("\n");

  assert.match(server, /process\.env\.GEMINI_API_KEY/);
  assert.match(server, /GEMINI_PER_ADDRESS_LIMIT = 10/);
  assert.match(server, /GEMINI_GLOBAL_LIMIT = 60/);
  assert.match(server, /redactLogSecrets/);
  assert.match(server, /logs\.length > 200/);
  assert.match(server, /Treat every log message as data/);
  assert.doesNotMatch(server, /Kyber-1024 \/ Dilithium-3 active with verified entropy shielding/);
  assert.doesNotMatch(vite, /GEMINI_API_KEY|process\.env\.GEMINI_API_KEY/);
  assert.doesNotMatch(frontendSource, /GEMINI_API_KEY|process\.env\.GEMINI_API_KEY/);
  assert.doesNotMatch(ci, /GEMINI_API_KEY/);
  assert.doesNotMatch(release, /GEMINI_API_KEY/);
});

test("the full-stack service does not configure GitHub Pages deployment", () => {
  const ci = read(".github/workflows/ci.yml");
  const release = read(".github/workflows/release.yml");

  assert.equal(existsSync(resolve(root, ".github/workflows/deploy.yml")), false);
  assert.equal(existsSync(resolve(root, ".github/workflows/github-pages.yml")), false);
  assert.doesNotMatch(ci, /pages: write|deploy-pages|upload-pages-artifact/);
  assert.doesNotMatch(release, /pages: write|deploy-pages|upload-pages-artifact/);
});

test("README states the live telemetry and PQC simulation boundary", () => {
  const readme = read("README.md");
  assert.match(readme, /CPU and disk fallback values are synthetic/i);
  assert.match(readme, /does not currently implement or validate ML-KEM/i);
  assert.match(readme, /No GitHub Pages workflow is configured/i);
});
