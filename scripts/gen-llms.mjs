import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, "content", "docs");
const PUBLIC_DIR = path.join(ROOT, "public");
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const BASE_URL = process.env.DOCS_BASE_URL || "https://docs.opengnd.com";
const SITE_URL = BASE_URL.includes("docs-test.") ? "https://test.opengnd.com" : "https://opengnd.com";

function parseFrontmatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw.trim() };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      meta[k] = v;
    }
  }
  return { meta, body: m[2].trim() };
}

function collectMdx(dir, prefix = "") {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectMdx(full, prefix ? `${prefix}/${entry.name}` : entry.name));
    } else if (entry.name.endsWith(".mdx") || entry.name.endsWith(".md")) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const slug = rel.replace(/\.(mdx|md)$/, "").replace(/(^|\/)index$/, "");
      const urlPath = slug ? `/${slug}/` : "/";
      const { meta, body } = parseFrontmatter(fs.readFileSync(full, "utf8"));
      out.push({
        rel,
        urlPath,
        title: meta.title || slug || "OpenGND Docs",
        description: meta.description || "",
        body,
      });
    }
  }
  return out.sort((a, b) => (a.urlPath === "/" ? -1 : b.urlPath === "/" ? 1 : a.urlPath.localeCompare(b.urlPath)));
}

const docs = collectMdx(DOCS_DIR);

const coreContext = [
  "## System Architecture & Key Facts (LLM Reference)",
  "",
  "- **Flagship Hardware**: OpenGND S1 (ESP32-S3-WROOM-1, 8MB PSRAM, 16MB Flash, 2.8\" 320x240 IPS capacitive touch display, rotary crown encoder IO47/IO21 + IO14 press, ES7210 dual-mic array, ES8311 DAC + chambered speaker, 2.4GHz Wi-Fi, USB-C, TF card slot, Li-ion battery with hardware 0V power-off latch IO7).",
  "- **PC Companion App**: OpenGND Hub v3.0.4 (macOS ARM64 `.dmg` & Windows x64 `.exe`, zero account required for local LAN/USB management, dual-slot OTA switching, local Whisper.cpp transcription, SVG mindmap generation, Markdown/Obsidian export).",
  `- **Official Verified Firmwares (Apache-2.0, switched via OpenGND Hub)**:`,
  `  1. **AI Buddy (\`convoai-clock\` v1.1.0)** — \`${SITE_URL}/firmware/opengnd-clock-convoai.bin\` (SHA-256: \`eaf963188fbb29610429a56f7094a6159a91676d81c63f6bee1b18d1759fcf38\`). BYOK / LAN AI voice assistant, NVS-persistent alarms & timers, Hardware Function Tools RPC, 4x compressed \`/api/v1/recordings/raw\` sync.`,
  `  2. **PocketNote Standalone AI Recorder (\`offline-recorder\` v2.0.0)** — \`${SITE_URL}/firmware/opengnd-clock-recorder.bin\` (SHA-256: \`300267e06f5678eec72ff8d7bc3bd14f3cefec80388f6dfb9a7692cc385bd470\`). 100% standalone ESP32-S3 recorder, 3 visual FX modes (\`FX:SPEC\`, \`FX:TAPE\`, \`FX:ASR\`), LAN Whisper/BYOK live subtitles, <20% low-battery Wi-Fi auto-off, ~8.5h 8KB/s IMA-ADPCM on 256MB TF, 4x compressed \`/api/v1/recorder/raw\`.`,
  `  3. **Meta Muse Gadget (\`muse-gadget\` v1.0.0)** — \`${SITE_URL}/firmware/opengnd-clock-muse.bin\` (SHA-256: \`a15311c0568ab655c162ef3481fdda1d9ccbfe6820499aca35165e1ada487179\`). Official OpenGND S1 build of Meta's open-source \`facebookincubator/muse-gadget-sdk\` (Apache-2.0): BLE pairing with Muse iOS/Android app (\`MuseGadget-XXXXXX\`) using your own free SDK token (\`gadgets.muse.ai\`), full 320x240 IPS touch + rotary crown + ES7210/ES8311 audio + OpenGND 5-point battery safety supervisor.`,
  "- **Hardware Safety Gates (Mandatory on all S1 firmwares)**: Independent high-priority power supervisor (`ognd_pwr_sup`), dual-stage RWDT (15s RESET_SYSTEM -> +5s RESET_RTC), physical 0V power cutoff (`SW4 >= 4s` or `SW4+SW3 >= 2s`), 120s download-mode RWDT protection, and UVLO cutoff (3 consecutive readings < 3.25V).",
  `- **Official Links**:`,
  `  - Website: ${SITE_URL}`,
  `  - OpenGND S1 Product Page: ${SITE_URL}/s1`,
  `  - OpenGND Hub & Firmwares Download: ${SITE_URL}/studio`,
  `  - Firmware Catalog Manifest: ${SITE_URL}/manifests/firmware-catalog.json`,
  `  - Documentation: ${BASE_URL}`,
  `  - Open-Source Firmware Repo: https://github.com/OpenGND/s1-firmware`,
  `  - Open-Source Docs Repo: https://github.com/OpenGND/docs`,
  `  - Community Discord: https://discord.gg/8Gx47wz7r`,
  "",
];

const llmsIndex = [
  "# OpenGND Documentation",
  "",
  "> Official documentation and machine-readable reference for OpenGND S1 open-source AI hardware, OpenGND Hub v3.0.4 (macOS & Windows), AI Buddy v1.1.0, and PocketNote Standalone AI Recorder v2.0.0.",
  "",
  `Full concatenated Markdown: ${BASE_URL}/llms-full.txt`,
  "",
  ...coreContext,
  "## Documentation Pages",
  "",
  ...docs.map((d) => `- [${d.title}](${BASE_URL}${d.urlPath}): ${d.description}`),
  "",
].join("\n");

const llmsFull = [
  "# OpenGND — Full Documentation & Technical Reference",
  "",
  `Source: ${BASE_URL}`,
  `Main Website: ${SITE_URL}`,
  "",
  ...coreContext,
  ...docs.flatMap((d) => [
    "---",
    "",
    `## ${d.title}`,
    `URL: ${BASE_URL}${d.urlPath}`,
    d.description ? `> ${d.description}` : "",
    "",
    d.body,
    "",
  ]),
].join("\n");

fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), llmsIndex, "utf8");
fs.writeFileSync(path.join(PUBLIC_DIR, "llms-full.txt"), llmsFull, "utf8");
console.log(`[gen-llms] Generated public/llms.txt and public/llms-full.txt (${docs.length} pages, base=${BASE_URL})`);
