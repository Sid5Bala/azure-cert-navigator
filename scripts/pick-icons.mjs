// Copies the official vendor icons named in the card catalogs into public/icons/<vendor>/<card id>.svg.
// The icon packs are not in this repo. Download them from the vendors and point these variables at them:
//   AZURE_ICONS_DIR  "Azure architecture icons" from Microsoft Learn: the folder that holds the category folders.
//   GCP_ICONS_DIR    a folder holding Google Cloud's packs side by side, each extracted to "<pack>/x":
//                    gcp-core (unique product icons), gcp-legacy (older product icons), gcp-category.
// Either variable may be left out: that vendor is then skipped.
// Usage: AZURE_ICONS_DIR="..." GCP_ICONS_DIR="..." node scripts/pick-icons.mjs
import fs from "node:fs";
import path from "node:path";
import { CARDS } from "../src/data/cards.js";

function svgFiles(root) {
  const files = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".svg")) files.push(p);
    }
  })(root);
  return files;
}

// Icons are used exactly as published: only XML comments and whitespace between tags are removed.
const tidy = (svg) => svg.replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").trim();

// Google's packs reuse class names (.cls-1, .st0) in every file. They are inlined as <img>, so there is no clash.
const finders = {
  azure(dir) {
    const files = svgFiles(dir);
    return (icon) => files.find((f) => path.basename(f).endsWith(`-icon-service-${icon}.svg`));
  },
  gcp(dir) {
    const packs = { core: "gcp-core", legacy: "gcp-legacy", cat: "gcp-category" };
    const files = Object.fromEntries(Object.entries(packs).map(([key, folder]) => [key, fs.existsSync(path.join(dir, folder)) ? svgFiles(path.join(dir, folder)) : []]));
    return (icon) => {
      const [pack, name] = icon.split(":");
      return (files[pack] || []).find((f) => path.basename(f) === `${name}.svg`);
    };
  },
};

const dirs = { azure: process.env.AZURE_ICONS_DIR, gcp: process.env.GCP_ICONS_DIR };
if (!Object.values(dirs).some((d) => d && fs.existsSync(d))) {
  console.error("Set AZURE_ICONS_DIR and/or GCP_ICONS_DIR to the extracted icon packs.");
  process.exit(1);
}

const missing = [];
for (const [vendor, dir] of Object.entries(dirs)) {
  if (!dir || !fs.existsSync(dir)) {
    console.log(`Skipped ${vendor}: no icon folder given.`);
    continue;
  }
  const find = finders[vendor](dir);
  const out = path.resolve("public/icons", vendor);
  fs.mkdirSync(out, { recursive: true });
  let copied = 0;
  for (const card of CARDS) {
    if (card.vendor !== vendor || !card.icon) continue;
    const hit = find(card.icon);
    if (!hit) {
      missing.push(`${vendor} ${card.id}: ${card.icon}`);
      continue;
    }
    fs.writeFileSync(path.join(out, `${card.id}.svg`), tidy(fs.readFileSync(hit, "utf8")));
    copied++;
  }
  console.log(`Copied ${copied} icons to public/icons/${vendor}.`);
}

if (missing.length) {
  console.error(`Missing ${missing.length}:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}
