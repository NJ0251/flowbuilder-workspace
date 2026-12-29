# FlowBuilder — Project Blueprint

## Vision
Build a full-stack visual web builder (MERN) with Figma/Canva-grade editing controls and a universal multi-page template library (E-Commerce, Music/Media, SaaS, Portfolio, Dashboard, Blog, Business) that exports cleanly to static HTML/ZIP.

---

## System Architecture
- **Frontend (`flowbuilder-client/`)**: React 19, Vite 8, Tailwind CSS 4, React Router 7 (`createBrowserRouter` + `useBlocker`).
  - `src/App.jsx` — Editor orchestrator (project load/save, 50-step Undo/Redo history with gesture coalescing, keyboard shortcuts, copy/paste clipboard, tool state, zoom `25%–200%`, ruler sync).
  - `src/components/Canvas.jsx` — Freeform canvas with drag/snap, 8-handle resize overlay (`ResizeObserver`), smart alignment guides, hand-tool panning, editor-only box helper watermarks, image file drag-and-drop, and broken-URL fallback.
  - `src/components/CanvasRulers.jsx` — Scroll- & zoom-synced horizontal and vertical rulers with `100px` major / `20px` minor ticks and selected-element span highlighting.
  - `src/components/EditorToolbar.jsx` — Project rename, Select (`V`) / Hand (`H` or hold `Space`) tool toggle, Undo/Redo, zoom `-`/`+`/preset/editable `%` input/reset, Preview, and Save.
  - `src/components/PropertyInspector.jsx` — Sectioned inspector (Layout, Typography, Appearance, Content/Media/Link) with Google Fonts, border width chips/style/auto-color, image upload from computer, and Page Settings when nothing is selected.
  - `src/components/LayersPanel.jsx` — Topmost-first layer tree with drag-and-drop reordering, double-click inline rename, lock/unlock, and hide/show.
  - `src/components/PreviewModal.jsx` — Full-screen sandboxed `iframe` (`srcDoc`, no scripts) with live inter-page route switching, safe external links, and `Escape` close.
  - `src/lib/elementStyle.js`, `src/lib/exportHtml.js`, `src/lib/preview.js`, `src/lib/sectionPresets.js`, `src/lib/imageUpload.js`.
- **Backend (`flowbuilder-backend/`)**: Node.js, Express 5, Mongoose 9, JWT auth (`middleware/auth.js`), owner-scoped project routes (`routes/projectRoutes.js`).

---

## Schema Contract (Backwards-Compatible)
- `Project`: `projectName`, `userId`, `routes` (`Map<string, CanvasElement[]>`), `pageStyles` (`Map<string, { backgroundColor, height }>` defaulting to `#ffffff` / `1500`).
- **7 Element Types**: `heading`, `paragraph`, `button`, `box`, `image`, `input`, `divider`.
- **Element Fields**:
  - Required/core: `id`, `type`, `content`, `x`, `y`, `color`, `fontSize`, `linkUrl`.
  - Optional (no Mongoose defaults so legacy projects round-trip unchanged): `width`, `height`, `backgroundColor`, `borderRadius`, `borderWidth`, `borderColor`, `borderStyle`, `imageUrl`, `altText`, `objectFit`, `placeholder`, `fontFamily`, `fontWeight`, `textAlign`, `lineHeight`, `letterSpacing`, `padding`, `opacity`, `boxShadow`, `name`, `locked`, `hidden`.
- Array order in `routes[activeRoute]` is the single source of truth for canvas `z-index` and exported DOM order.

---

## Stage 1: Editor Engine (PRs #1–#7)

| PR | Scope |
| :--- | :--- |
| **PR #1 + cleanup** | Baseline auth, dashboard, canvas, live code + ZIP export, 4-suite test harness (`unit`, `api`, `editor`, `export`) |
| **PR #2 (`feat/crud-management`)** | `DELETE /api/project/:projectId`, inline route rename (with `linkUrl` rewriting) & delete (`/` protected) |
| **PR #3 (`feat/editor-primitives`)** | `box`, `image`, `input`, `divider`, 8-handle resizing, per-route `pageStyles` |
| **PR #4 (`feat/style-inspector`)** | Full sectioned inspector (Layout, Typography, Appearance, Content/Media/Link), whitelisted CSS presets |
| **PR #5 (`feat/canvas-controls`)** | 50-step Undo/Redo, keyboard shortcuts, `LayersPanel` (lock/hide/reorder), zoom (`50%–150%`), smart alignment guides |
| **PR #6 (`feat/preview-and-polish`)** | Interactive multi-page `PreviewModal`, 4 `sectionPresets`, `useBlocker` browser Back guard |
| **PR #7 (`feat/editor-ux-polish`, `d588107`)** | `25%–200%` zoom input/presets/shortcuts, 12 Google Fonts, border chips/style/auto-color, editor-only box watermark, button hover cursor & preview z-index fix, image upload/drop/Google Drive URL normalization/broken-URL fallback, Select/Hand (`V`/`H`/`Space`) tool switcher, canvas `Ctrl+C`/`Ctrl+V`, drag-and-drop & renameable layers, horizontal/vertical rulers (174 / 174 tests) |

---

## Stage 2: Universal Website Template Library (8 Templates)
- **PR #8 (`feat/template-gallery`, `21d3f1b`)**: Atomic `POST /api/project/create` accepting optional `routes` + `pageStyles`; `src/templates/` registry with offline SVG data-URI artwork; Dashboard Template Gallery with category filters + live Preview; **Blank Canvas**, **ShopFlow Storefront** (`E-Commerce`), **Pulse Music Player** (`Music & Media`), **LaunchPad SaaS** (`SaaS & Business`) (183 / 183 tests).
- **PR #9 (`feat/templates-pack-2`, `55f5087`)**: Completed 8-template universal library with **Folio Portfolio** (`Portfolio`: `/`, `/projects`, `/contact`), **PulseOps Dashboard** (`Dashboard`: `/`, `/users`, `/settings`), **Chronicle Magazine** (`Blog & Media`: `/`, `/article`, `/subscribe`), and **Bistro & Co.** (`Business`: `/`, `/menu`, `/reserve`) (186 / 186 tests).
- **PR #10 (`fix/stage1-logic-audit`, in progress)**: Hardened `express.json({ limit: '10mb' })` + `urlencoded` for base64 image uploads, fixed `nw`/`n`/`w`/`sw`/`ne` resize clamping opposite-edge invariant & integer rounding at non-100% zoom, explicit `fromGesture` Undo/Redo coalescing + stale selection clearing on Undo/Redo, and stress tests for falsy-zero values (`opacity: 0`, `padding: 0`, `borderWidth: 0`), large base64 payloads, cross-route copy/paste + Undo, and `75%` zoom integer coords.
- **Stage 3 (Deployment)**: Production CORS + `/api/health`, Vercel frontend + Render/Railway backend + MongoDB Atlas, live demo link in `README.md`.
