// Validates boards against src/data/boards/README.md.
// Usage: node scripts/validate-boards.mjs            (every board)
//        node scripts/validate-boards.mjs az104      (one exam)
//        node scripts/validate-boards.mjs az104 private-web-app
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CARD_BY_ID } from "../src/data/cards.js";
import { labelClashes } from "../src/lib/geometry.js";

const EXAMS = ["az104", "az305", "ai103", "sc500", "pca"];
const [onlyExam, onlyBoard] = process.argv.slice(2);
const ACTORS = new Set(["users", "user", "browser", "phone", "building", "server", "database", "docs", "admin", "app"]);
const STYLES = new Set(["region", "network", "zone", "boundary", "onprem", "edge"]);
const LAYOUTS = new Set(["diagram", "list", "code"]);
const LIMITS = { title: 30, tagline: 80, brief: 240, requirement: 80, role: 18, listRole: 64, hint: 130, note: 170, decoy: 200, step: 200, trap: 200, takeaway: 110, twist: 170, answer: 320, review: 150, flaw: 170, cardShort: 20, codeShort: 40, cardWhat: 150 };

let failures = 0;
const isStr = (v) => typeof v === "string" && v.trim().length > 0;

// Liang-Barsky: does the segment cross the rectangle [x0, y0, x1, y1]?
function segmentHits(x1, y1, x2, y2, r) {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - r[0]], [dx, r[2] - x1], [-dy, y1 - r[1]], [dy, r[3] - y1]]) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}

async function checkBoard(exam, file, domainIds, nums, vendor) {
  const id = path.basename(file, ".js");
  const where = `${exam}/${id}`;
  const before = failures;
  const err = (msg) => {
    failures++;
    console.error(`  ✗ [${where}] ${msg}`);
  };
  const text = (value, label, max) => {
    if (!isStr(value)) return err(`${label} is missing`);
    if (value.length > max) err(`${label} is ${value.length} chars (max ${max}): "${value.slice(0, 50)}…"`);
    if (value.includes("—")) err(`${label} contains an em dash`);
  };

  let b;
  try {
    b = (await import(pathToFileURL(file).href + `?t=${Date.now()}`)).default;
  } catch (e) {
    return err(`cannot be imported: ${e.message}`);
  }
  if (!b || typeof b !== "object") return err("must default-export an object");

  if (b.id !== id) err(`id "${b.id}" must equal the file name`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) err("id must be kebab-case");
  if (!Number.isInteger(b.num) || b.num < 1) err("num must be a positive integer");
  else if (nums.has(b.num)) err(`num ${b.num} is already used by ${nums.get(b.num)}`);
  else nums.set(b.num, id);
  if (!domainIds.has(b.domain)) err(`unknown domain "${b.domain}" (expected one of ${[...domainIds].join(", ")})`);
  if (!LAYOUTS.has(b.layout)) return err(`layout must be diagram, list or code`);

  text(b.title, "title", LIMITS.title);
  text(b.tagline, "tagline", LIMITS.tagline);
  text(b.brief, "brief", LIMITS.brief);
  if (!Array.isArray(b.requirements) || b.requirements.length < 3 || b.requirements.length > 4) err("requirements: 3 or 4 items");
  (b.requirements || []).forEach((r, i) => text(r, `requirements[${i}]`, LIMITS.requirement));

  // ---- nodes ----
  if (!Array.isArray(b.nodes) || !b.nodes.length) return err("nodes is missing");
  const nodeIds = new Set();
  const slotsNodes = [];
  for (const n of b.nodes) {
    if (!isStr(n.id)) {
      err("a node has no id");
      continue;
    }
    if (nodeIds.has(n.id)) err(`duplicate node id ${n.id}`);
    nodeIds.add(n.id);
    text(n.role, `node ${n.id} role`, b.layout === "list" ? LIMITS.listRole : LIMITS.role);
    text(n.hint, `node ${n.id} hint`, LIMITS.hint);
    if (n.actor) {
      if (b.layout !== "diagram") err(`node ${n.id}: actors are only for diagrams`);
      if (!ACTORS.has(n.actor)) err(`node ${n.id}: unknown actor "${n.actor}"`);
    } else slotsNodes.push(n);
  }
  const slotIds = new Set(slotsNodes.map((n) => n.id));

  // ---- layout specifics ----
  if (b.layout === "diagram") {
    if (!Number.isInteger(b.cols) || b.cols < 2 || b.cols > 4) err("cols must be 2 to 4");
    if (!Number.isInteger(b.rows) || b.rows < 2 || b.rows > 7) err("rows must be 2 to 7");
    for (const n of b.nodes) {
      if (typeof n.x !== "number" || typeof n.y !== "number") err(`node ${n.id} needs x and y`);
      else if (n.x < 0 || n.x > b.cols - 1 || n.y < 0 || n.y > b.rows - 1) err(`node ${n.id} is outside the grid`);
    }
    for (let i = 0; i < b.nodes.length; i++) {
      for (let j = i + 1; j < b.nodes.length; j++) {
        const a = b.nodes[i];
        const c = b.nodes[j];
        if (Math.abs(a.x - c.x) < 0.9 && Math.abs(a.y - c.y) < 0.9) err(`nodes ${a.id} and ${c.id} overlap`);
      }
    }
    for (const g of b.groups || []) {
      if (!isStr(g.label)) err("a group has no label");
      if (!STYLES.has(g.style)) err(`group "${g.label}": unknown style "${g.style}"`);
      if (g.x < 0 || g.y < 0 || g.x + g.w > b.cols + 0.001 || g.y + g.h > b.rows + 0.001) err(`group "${g.label}" is outside the grid`);
      for (const n of b.nodes) {
        const l = n.x + 0.1, r = n.x + 0.9, t = n.y + 0.1, btm = n.y + 0.9;
        const overlaps = l < g.x + g.w && r > g.x && t < g.y + g.h && btm > g.y;
        const inside = l >= g.x && r <= g.x + g.w && t >= g.y && btm <= g.y + g.h;
        if (overlaps && !inside) err(`group "${g.label}" border cuts through node ${n.id}`);
      }
    }
    if (!Array.isArray(b.edges) || !b.edges.length) err("edges is missing");
    const seen = new Set();
    for (const e of b.edges || []) {
      if (!nodeIds.has(e.from) || !nodeIds.has(e.to)) {
        err(`edge ${e.from} -> ${e.to} names a node that does not exist`);
        continue;
      }
      if (e.from === e.to) err(`edge ${e.from} points at itself`);
      const key = [e.from, e.to].sort().join("|");
      if (seen.has(key)) err(`duplicate edge between ${e.from} and ${e.to}`);
      seen.add(key);
      if (e.label && e.label.length > 14) err(`edge label "${e.label}" is longer than 14 chars`);
      const a = b.nodes.find((n) => n.id === e.from);
      const c = b.nodes.find((n) => n.id === e.to);
      for (const n of b.nodes) {
        if (n === a || n === c) continue;
        // Box slightly smaller than the drawn node so near misses are allowed.
        if (segmentHits(a.x + 0.5, a.y + 0.5, c.x + 0.5, c.y + 0.5, [n.x + 0.14, n.y + 0.14, n.x + 0.86, n.y + 0.86])) {
          err(`edge ${e.from} -> ${e.to} passes through node ${n.id}`);
        }
      }
    }
    // Labels are placed by the same code the app draws with, so a clash here is a clash on screen.
    if (failures === before) for (const clash of labelClashes(b)) err(clash);
    const linked = new Set((b.edges || []).flatMap((e) => [e.from, e.to]));
    for (const n of b.nodes) if (!linked.has(n.id)) err(`node ${n.id} has no edge`);
    if (slotsNodes.length < 6 || slotsNodes.length > 10) err(`diagram needs 6 to 10 slots (has ${slotsNodes.length})`);
    if (!Array.isArray(b.walkthrough) || b.walkthrough.length < 4 || b.walkthrough.length > 7) err("walkthrough: 4 to 7 steps");
  } else if (b.layout === "list") {
    if (slotsNodes.length < 5 || slotsNodes.length > 7) err(`list needs 5 to 7 rows (has ${slotsNodes.length})`);
  } else {
    if (!isStr(b.code)) err("code is missing");
    if (!isStr(b.lang)) err("lang is missing");
    if (slotsNodes.length < 3 || slotsNodes.length > 6) err(`code needs 3 to 6 blanks (has ${slotsNodes.length})`);
    const marks = [...String(b.code || "").matchAll(/\{\{([a-z0-9-]+)\}\}/g)].map((m) => m[1]);
    for (const n of slotsNodes) {
      const count = marks.filter((m) => m === n.id).length;
      if (count !== 1) err(`code must contain {{${n.id}}} exactly once (found ${count})`);
    }
    for (const m of marks) if (!slotIds.has(m)) err(`code has {{${m}}} but no such node`);
    const lines = String(b.code || "").split("\n");
    if (lines.length > 16) err(`code is ${lines.length} lines (max 16)`);
    // A blank renders about 10 characters wide. 48 characters fit a phone without scrolling.
    const longest = Math.max(...lines.map((l) => l.replace(/\{\{[a-z0-9-]+\}\}/g, "__________").length));
    if (longest > 48) err(`a code line is ${longest} chars wide (max 48, counting each blank as 10)`);
    if (/\t/.test(b.code || "")) err("code uses tabs");
  }

  // ---- cards, slots, notes, decoys ----
  for (const [cid, card] of Object.entries(b.cards || {})) {
    text(card.short, `card ${cid} short`, card.code ? LIMITS.codeShort : LIMITS.cardShort);
    text(card.what, `card ${cid} what`, LIMITS.cardWhat);
    if (card.icon && !CARD_BY_ID[card.icon]?.icon) err(`card ${cid}: icon "${card.icon}" is not a catalog card with an icon`);
  }
  const known = (cid) => !!(b.cards?.[cid] || CARD_BY_ID[cid]);
  // A Google Cloud exam must not pick up an Azure card with a similar id, and the other way round.
  const wrongVendor = (cid) => !b.cards?.[cid] && CARD_BY_ID[cid] && CARD_BY_ID[cid].vendor !== vendor;
  for (const cid of new Set([...Object.values(b.slots || {}), ...(b.decoys || []).map((d) => d.card)])) {
    if (wrongVendor(cid)) err(`card ${cid} is a ${CARD_BY_ID[cid].vendor} catalog card: this exam uses ${vendor} cards`);
  }
  for (const [cid, card] of Object.entries(b.cards || {})) {
    if (card.icon && CARD_BY_ID[card.icon] && CARD_BY_ID[card.icon].vendor !== vendor) err(`card ${cid}: icon "${card.icon}" is a ${CARD_BY_ID[card.icon].vendor} card: borrow a ${vendor} icon`);
  }
  const answers = new Set();
  for (const n of slotsNodes) {
    const cid = b.slots?.[n.id];
    if (!cid) err(`slot ${n.id} has no card`);
    else if (!known(cid)) err(`slot ${n.id}: unknown card "${cid}"`);
    else answers.add(cid);
    text(b.notes?.[n.id], `note for ${n.id}`, LIMITS.note);
  }
  for (const k of Object.keys(b.slots || {})) if (!slotIds.has(k)) err(`slots names "${k}", which is not a slot node`);
  for (const k of Object.keys(b.notes || {})) if (!slotIds.has(k)) err(`notes names "${k}", which is not a slot node`);
  if (!Array.isArray(b.decoys) || b.decoys.length < 2 || b.decoys.length > 4) err("decoys: 2 to 4");
  const decoySeen = new Set();
  for (const d of b.decoys || []) {
    if (!known(d.card)) err(`decoy: unknown card "${d.card}"`);
    if (answers.has(d.card)) err(`decoy "${d.card}" is also a correct answer`);
    if (decoySeen.has(d.card)) err(`decoy "${d.card}" is listed twice`);
    decoySeen.add(d.card);
    text(d.why, `decoy ${d.card} why`, LIMITS.decoy);
  }
  for (const cid of Object.keys(b.cards || {})) if (!answers.has(cid) && !decoySeen.has(cid)) err(`local card "${cid}" is never used`);
  const hand = slotsNodes.length + (b.decoys || []).length;
  if (hand > 12) err(`hand has ${hand} cards (max 12)`);
  // Distinct cards must not print the same label.
  const labels = new Map();
  for (const cid of new Set([...answers, ...decoySeen])) {
    const short = (b.cards?.[cid]?.short || CARD_BY_ID[cid]?.short || "").toLowerCase();
    if (labels.has(short)) err(`cards "${cid}" and "${labels.get(short)}" print the same label "${short}"`);
    labels.set(short, cid);
  }

  // ---- story ----
  (b.walkthrough || []).forEach((s, i) => {
    text(s.text, `walkthrough[${i}]`, LIMITS.step);
    if (!Array.isArray(s.nodes) || !s.nodes.length) err(`walkthrough[${i}] has no nodes`);
    for (const n of s.nodes || []) if (!nodeIds.has(n)) err(`walkthrough[${i}] names unknown node ${n}`);
  });
  text(b.trap, "trap", LIMITS.trap);
  if (!Array.isArray(b.takeaways) || b.takeaways.length !== 3) err("takeaways: exactly 3");
  (b.takeaways || []).forEach((t, i) => text(t, `takeaways[${i}]`, LIMITS.takeaway));
  if (!Array.isArray(b.curveballs) || b.curveballs.length < 2 || b.curveballs.length > 3) err("curveballs: 2 or 3");
  (b.curveballs || []).forEach((cb, i) => {
    text(cb.twist, `curveballs[${i}].twist`, LIMITS.twist);
    text(cb.answer, `curveballs[${i}].answer`, LIMITS.answer);
    if (!Array.isArray(cb.affects) || !cb.affects.length) err(`curveballs[${i}].affects is empty`);
    else if (cb.affects.length >= slotsNodes.length) err(`curveballs[${i}] affects every slot`);
    for (const n of cb.affects || []) if (!slotIds.has(n)) err(`curveballs[${i}] affects "${n}", which is not a slot`);
    if (new Set(cb.affects).size !== (cb.affects || []).length) err(`curveballs[${i}].affects has duplicates`);
  });
  if (!Array.isArray(b.review) || b.review.length < 5 || b.review.length > 6) err("review: 5 or 6 statements");
  const flaws = (b.review || []).filter((r) => r.flaw).length;
  if (flaws < 2 || flaws > 3) err(`review needs 2 or 3 flaws (has ${flaws})`);
  (b.review || []).forEach((r, i) => {
    if (!slotIds.has(r.node)) err(`review[${i}] names "${r.node}", which is not a slot`);
    text(r.text, `review[${i}].text`, LIMITS.review);
    if (r.flaw) {
      text(r.flaw.why, `review[${i}].flaw.why`, LIMITS.flaw);
      text(r.flaw.fix, `review[${i}].flaw.fix`, LIMITS.flaw);
    }
  });

  return failures === before;
}

for (const exam of EXAMS) {
  if (onlyExam && exam !== onlyExam) continue;
  const dir = path.resolve("src/data/boards", exam);
  if (!fs.existsSync(dir)) continue;
  const examData = (await import(pathToFileURL(path.resolve("src/data", `${exam}.js`)).href)).default;
  const domainIds = new Set(examData.domains.map((d) => d.id));
  const nums = new Map();
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
  let ok = 0;
  for (const f of files) {
    if (onlyBoard && f !== `${onlyBoard}.js`) continue;
    if (await checkBoard(exam, path.join(dir, f), domainIds, nums, examData.vendor || "azure")) ok++;
  }
  const total = onlyBoard ? 1 : files.length;
  console.log(`${ok === total ? "✓" : "✗"} ${examData.code} boards: ${ok}/${total} valid`);
}

if (failures) {
  console.error(`\n${failures} problem(s) found.`);
  process.exit(1);
}
