import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const mode = process.argv.includes("production") ? "production" : "staging";
const workerName = mode === "production" ? "opengnd-docs" : "opengnd-docs-test";
const domain = mode === "production" ? "docs.opengnd.com" : "docs-test.opengnd.com";
const cfBin = "/Users/afwdtkgo/.local/bin/cf";

function resolveAccountId() {
  if (process.env.CLOUDFLARE_ACCOUNT_ID?.trim()) return process.env.CLOUDFLARE_ACCOUNT_ID.trim();
  const out = execFileSync(cfBin, ["auth", "whoami"], { cwd: root, encoding: "utf-8" });
  const parsed = JSON.parse(out.slice(out.indexOf("{"), out.lastIndexOf("}") + 1));
  return parsed.accounts[0].id;
}

const accountId = resolveAccountId();
process.env.DOCS_BASE_URL = `https://${domain}`;

execFileSync("node", ["scripts/gen-llms.mjs"], { cwd: root, stdio: "inherit" });
execFileSync("npx", ["next", "build"], { cwd: root, stdio: "inherit" });

const v0Dir = path.join(root, ".cloudflare", "output", "v0");
const workerDir = path.join(v0Dir, "workers", "default");
const assetsDir = path.join(workerDir, "assets");
const bundleDir = path.join(workerDir, "bundle");

fs.rmSync(v0Dir, { recursive: true, force: true });
fs.mkdirSync(assetsDir, { recursive: true });
fs.mkdirSync(bundleDir, { recursive: true });

fs.cpSync(path.join(root, "out"), assetsDir, { recursive: true });
fs.writeFileSync(
  path.join(bundleDir, "index.mjs"),
  `export default { async fetch(req, env) { return env.ASSETS.fetch(req); } };\n`,
  "utf-8"
);

fs.writeFileSync(
  path.join(v0Dir, "config.json"),
  JSON.stringify({ accountId, buildContext: { isPreview: false, mode } }, null, 2),
  "utf-8"
);

fs.writeFileSync(
  path.join(workerDir, "worker.config.json"),
  JSON.stringify(
    {
      name: workerName,
      compatibilityDate: "2026-11-15",
      workersDev: true,
      domains: [domain],
      assets: {
        htmlHandling: "auto-trailing-slash",
        notFoundHandling: "404-page",
      },
      env: {
        ASSETS: { type: "assets" },
      },
    },
    null,
    2
  ),
  "utf-8"
);

console.log(`[docs-build-cf] Ready: ${workerName} -> https://${domain}`);
