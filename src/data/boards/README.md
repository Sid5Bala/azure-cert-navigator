# Boards: content brief

A board is one small, winnable task. The player reads a two-sentence scenario, then taps cards from their hand onto
empty slots. A correct card snaps in and shows one sentence of why. A wrong card bounces back with one sentence of
why not. When the last slot is filled the board is done, usually in two to four minutes.

**The player has ADD.** Content must be short, concrete and scannable. Every sentence has to earn its place.
No walls of text, no lists of ten things, no hedging. The validator enforces the length limits below.

One file per board: `src/data/boards/<exam>/<id>.js`, `export default { ... }`, plain data only (no imports).
Exams: `az104`, `az305`, `ai103`, `sc500`, `pca` (Google Cloud Professional Cloud Architect). Run `node scripts/validate-boards.mjs <exam> <id>` until it prints no errors.

## Three layouts, one mechanic

| layout | The slots are | Use it for |
| --- | --- | --- |
| `diagram` | boxes on an architecture diagram, joined by arrows | anything with a flow or a hierarchy: architectures, pipelines, governance trees, ordered steps |
| `list` | rows, each a short requirement with a slot beside it | "which one?" knowledge: roles, tiers, redundancy, deployment types, which tool |
| `code` | blanks inside a short code or config snippet | SDK calls, Bicep, KQL, CLI |

Prefer `diagram`. Pictures stick. Use `list` and `code` only where there is no meaningful picture.

## Fields

```js
export default {
  id: "private-web-app",        // kebab-case, equals the file name
  num: 7,                       // position in the exam's path, unique within the exam
  domain: "compute",            // an exam domain id (see the exam file in src/data/<exam>.js)
  layout: "diagram",            // "diagram" | "list" | "code"
  title: "Private web app",     // max 30 chars
  tagline: "Off the internet, no secrets, no downtime.",   // max 80 chars
  brief: "Two or three sentences with a named company and a concrete problem.",  // max 240 chars
  requirements: ["...", "..."], // 3 or 4, max 80 chars each. Write them like an exam's "the solution must" lines.

  // ---- diagram ----
  cols: 4, rows: 6,             // cols max 4, rows max 7. Fewer rows = bigger boxes on a phone.
  nodes: [
    { id: "staff", role: "Staff", hint: "People on the corporate network.", x: 3, y: 0, actor: "users" },
    { id: "app", role: "Web app", hint: "Hosts the portal code. No servers to manage.", x: 1.5, y: 2 },
  ],
  groups: [{ label: "Virtual network", x: 2.56, y: 0.97, w: 1.38, h: 4, style: "network" }],
  edges: [{ from: "staff", to: "app", label: "HTTPS" }],   // dashed: true, both: true optional

  // ---- list ----  nodes: [{ id, role, hint }]   role is the requirement shown on the row (max 64 chars)
  // ---- code ----  lang: "python", code: "client = OpenAI(base_url={{url}})", nodes: [{ id, role, hint }]

  cards: {                      // optional: cards that are not in the catalog (roles, settings, code tokens)
    "vnet-integration": { short: "VNet Integration", what: "Lets App Service reach into a VNet. Outbound only.", icon: "vnet" },
  },
  slots: { app: "app-service" },                 // node id -> card id (catalog id or a local card id)
  notes: { app: "One sentence: why this card fits this slot." },
  decoys: [{ card: "service-endpoint", why: "One or two sentences: why it does not belong on this board." }],
  walkthrough: [{ nodes: ["staff", "app"], text: "One or two sentences per step." }],
  trap: "The one exam trap this board teaches.",
  takeaways: ["Three one-liners", "the player should be able", "to say out loud."],
  curveballs: [{ twist: "A requirement changes.", affects: ["app"], answer: "What changes and what it costs." }],
  review: [
    { node: "app", text: "A statement about someone's version of this solution." },                       // fine
    { node: "app", text: "Another statement.", flaw: { why: "Why it fails the goal.", fix: "The fix." } }, // flaw
  ],
};
```

## Rules

**Slots and cards**
- Card ids come from `src/data/cards.js` (read it first). Anything else (a role name, a redundancy option, a
  setting, a code token) is a local card in `cards`. A local card needs `short` (max 20 chars, what is printed on the
  card) and `what` (one sentence). `icon: "<catalog id>"` borrows that card's icon. Code tokens set `code: true`.
- Every non-actor node appears in `slots` and in `notes`. The same card may fill two slots.
- 2 to 4 decoys. A decoy is a tempting wrong answer, the kind the exam offers. It must not be the right answer for any
  slot, and its `why` says exactly what it does instead.
- Every card must fit exactly one kind of slot. If two different cards could both reasonably go in a slot, fix the
  board: the player must never be punished for a defensible answer.
- Slot count: diagram 6 to 10, list 5 to 7, code 3 to 6. The hand (slots + decoys) holds 12 cards at most.

**Diagram layout**
- Coordinates are grid cells, zero-based. Fractions are allowed (1.5 sits between columns 1 and 2).
- Two nodes closer than 0.9 cells in both x and y overlap (error). An edge is a straight line between centres and
  must not pass through a third node (error). Arrange nodes so the main flow reads top to bottom.
- `actor` nodes are fixed context, not slots: `users`, `user`, `browser`, `phone`, `building`, `server`, `database`,
  `docs`, `admin`, `app`.
- Groups use cell-edge coordinates (x 0 is the left edge of column 0). A node is fully inside or fully outside a
  group. Leave about 0.03 to 0.06 of padding from the grid edge, as in the example above.
  Styles: `region`, `network`, `zone`, `boundary`, `onprem`, `edge`.
- Edge labels: one or two words, used sparingly. A label needs room: an arrow between side-by-side neighbours has
  none, so leave it unlabelled. The validator reports any label that would print over a node or another label. `dashed` marks async, control-plane or "only on failover" paths.

**Text limits** (the validator rejects anything longer)

| Field | Limit |
| --- | --- |
| title | 30 |
| tagline | 80 |
| brief | 240 |
| requirement | 80 |
| role (diagram, code) | 18 |
| role (list) | 64 |
| hint | 130 |
| note | 170 |
| decoy why | 200 |
| walkthrough step | 200 |
| trap | 200 |
| takeaway | 110 |
| curveball twist | 170 |
| curveball answer | 320 |
| review text | 150 |
| flaw why, fix | 170 each |
| local card short | 20 (40 for code tokens) |
| code line | 48, counting each blank as 10 |
| code length | 16 lines |
| local card what | 150 |

**Counts**
- walkthrough: 4 to 7 steps for a diagram. Optional for list and code.
- takeaways: exactly 3. curveballs: 2 or 3, and `affects` is never every slot.
- review: 5 or 6 statements, 2 or 3 of them flaws. The fine statements must be genuinely right, not obviously right.

**Voice**
- Plain words. Say what the thing does, then the catch. No marketing.
- Hints never name the answer. A hint says what the slot must do.
- Write curveballs and review statements the way the exam writes them: "The solution must also...",
  "Does this meet the goal?".
- Typographic apostrophes are not needed; use double-quoted strings. Avoid em dashes.

**Accuracy**
- The exam files `src/data/<exam>.js` were checked against Microsoft Learn in late 2026. Use them as your source of
  facts, product names and retirements. Do not invent limits, SKUs or dates. If you are not sure, verify on
  learn.microsoft.com or leave the number out.

## Exemplars (the quality bar)
- `az104/private-web-app.js` (diagram)
- `az104/pick-the-role.js` (list)
- `ai103/call-a-model.js` (code)
- `pca/global-web-app.js` (diagram, Google Cloud cards)

## Google Cloud boards (`pca`)

- Domain ids: `design`, `provision`, `security`, `process`, `implement`, `operate`, `cases`.
- Catalog cards come from `src/data/cards-gcp.js` only. The validator rejects an Azure card on a Google Cloud
  board, and an Azure icon borrowed by a local card. Many ids look alike (`functions` is Azure,
  `cloud-run-functions` is Google Cloud), so copy ids from the file.
- A variant of a product is a local card that borrows the product icon, as in the exemplar:
  `"regional-mig": { short: "Regional MIG", ..., icon: "mig" }`.
- Use current product names: Cloud Run functions (not Cloud Functions), Sensitive Data Protection (not Cloud DLP),
  Chrome Enterprise Premium (not BeyondCorp Enterprise), Artifact Registry (not Container Registry),
  Conversational Agents (Dialogflow CX), Gemini Enterprise, Google Cloud Observability.
- Case study boards (`cases`) summarize the official case studies in your own words. Never copy their text.
