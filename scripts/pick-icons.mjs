// Copies the official Azure icons named in src/data/cards.js into public/icons/azure/<card id>.svg.
// The icon pack itself is not in this repo: download "Azure architecture icons" from Microsoft Learn,
// extract it, and point AZURE_ICONS_DIR at the folder that contains the category folders.
// Usage: AZURE_ICONS_DIR="path/to/Azure_Public_Service_Icons/Icons" node scripts/pick-icons.mjs
import fs from "node:fs";
import path from "node:path";
import { CARDS } from "../src/data/cards.js";

const src = process.env.AZURE_ICONS_DIR;
if (!src || !fs.existsSync(src)) {
  console.error("Set AZURE_ICONS_DIR to the extracted icon pack's Icons folder.");
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".svg")) files.push(p);
  }
})(src);

const out = path.resolve("public/icons/azure");
fs.mkdirSync(out, { recursive: true });

// Icons are used exactly as published: only XML comments and whitespace between tags are removed.
const tidy = (svg) => svg.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").trim();

let copied = 0;
const missing = [];
for (const card of CARDS) {
  if (!card.icon) continue;
  const hit = files.find((f) => path.basename(f).endsWith(`-icon-service-${card.icon}.svg`));
  if (!hit) {
    missing.push(`${card.id}: ${card.icon}`);
    continue;
  }
  fs.writeFileSync(path.join(out, `${card.id}.svg`), tidy(fs.readFileSync(hit, "utf8")));
  copied++;
}

console.log(`Copied ${copied} icons to public/icons/azure.`);
if (missing.length) {
  console.error(`Missing ${missing.length}:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
