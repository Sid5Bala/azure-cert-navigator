# Cert Blueprint

Tap-to-build study boards for five cloud exams: four from Microsoft and one from Google Cloud. Each board is one small exam scenario: read two sentences, tap cards onto the empty slots, and get one line of "why" on every move. A board takes two to four minutes. Installable PWA that works offline.

| Exam | Title | Skills outline |
| --- | --- | --- |
| **AZ-104** | Microsoft Azure Administrator | as of April 17, 2026 |
| **AZ-305** | Designing Microsoft Azure Infrastructure Solutions | as of April 17, 2026 |
| **AI-103** | Developing AI Apps and Agents on Azure | as of April 16, 2026 |
| **SC-500** | Implementing End-to-End Security Controls for Cloud and AI Workloads | study guide as of November 2026 |
| **PCA** | Google Cloud Professional Cloud Architect | exam guide as of December 22, 2026, with its four case studies |

It is the sibling of TriCloud Blueprint and plays the same way. It replaces the earlier reference-style "Azure Cert Navigator"; all of that material is still here, in the Library tab.

## How it plays

- **Boards**: the home screen shows one "Next up" button and the path of boards for the exam. A board is a diagram (architecture or pipeline), a match list ("which role?", "which tier?") or a short piece of code with blanks.
  Pick a card, tap its slot. A right card snaps in with the reason. A wrong card bounces back with the reason it does not fit.
- **After a board**: the exam trap in one line, then "Next board". Optional extras: watch the flow, curveballs (a requirement changes, tap what must change) and "Does this meet the goal?" statements.
- **Drill**: short rounds that end by themselves. Quick 5 (exam questions, your misses first), Exam says (trigger phrases) and flashcards.
- **Library**: the reference shelf. Domain notes, services, look-alike names, decision trees, the AI-103 Python SDK reference, the official skills outline and search.

Progress is stored only in the browser's localStorage. Library > Settings can back it up, restore it on another device, or reset it.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # validates all content, then builds to dist/
npm run preview
```

## Add or edit content

- **Boards**: one file per board in `src/data/boards/<exam>/`. The brief, every field and the length limits are in [`src/data/boards/README.md`](src/data/boards/README.md). Files are picked up automatically; `num` sets the order.
  Check a board with `node scripts/validate-boards.mjs <exam> <id>`. Open `#/gallery/<exam>` in the running app to see every board of an exam, finished, on one page.
- **Cards**: the catalogs are `src/data/cards.js` (Azure) and `src/data/cards-gcp.js` (Google Cloud). Roles, settings and code tokens are local cards on the board that uses them. A board may only use cards from its own exam's vendor.
- **Reference content** (Library, quiz, flashcards): `src/data/<exam>.js`, described in [`src/data/README.md`](src/data/README.md).

## Icons

Service cards use the vendors' official architecture icons, unmodified, with the product name beside them: Microsoft's Azure architecture icons and Google Cloud's product and category icons. Both vendors publish them for architecture diagrams and training material. Only the icons in use are in `public/icons/azure/` and `public/icons/gcp/`. To add one, give the card an `icon` name in its catalog file and run:

```bash
AZURE_ICONS_DIR="path/to/Azure_Public_Service_Icons/Icons" GCP_ICONS_DIR="path/to/google-cloud-icon-packs" npm run icons
```

The header of `scripts/pick-icons.mjs` describes the folder layout each variable expects. Either one can be left out.

## Deploy

Pushing to `main` builds and deploys to GitHub Pages through `.github/workflows/deploy.yml`. The build uses a relative base path, so `dist/` also works on any static host.

## Install on a phone

- **iPhone or iPad (Safari):** Share, then Add to Home Screen.
- **Android (Chrome):** menu, then Install app.

Not affiliated with Microsoft or Google. Check details against the official study guides before exam day.
