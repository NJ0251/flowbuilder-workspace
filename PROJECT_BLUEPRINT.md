# FlowBuilder — Architecture, Progress & Roadmap

## Vision
Build a full-stack visual web builder (MERN) with Figma/Canva-grade editing controls and a universal library of multi-page starter templates (E-Commerce, Music/Media, SaaS, Portfolio, Dashboard, Blog, Business) that export cleanly to static HTML/ZIP.

---

## System Architecture
* **Frontend (`flowbuilder-client/`):** React + Vite + React Router (`createBrowserRouter`), freeform visual canvas (`Canvas.jsx`), categorized inspector (`PropertyInspector.jsx`), layer manager (`LayersPanel.jsx`), live sandboxed preview (`PreviewModal.jsx`), and client-side HTML/ZIP generator (`elementStyle.js`, `exportHtml.js`, `preview.js`).
* **Backend (`flowbuilder-backend/`):** Node.js + Express + MongoDB/Mongoose with JWT auth (`requireAuth`) and project ownership checks (`findOwnedProject`).
* **Data Contract (Backwards-Compatible Schema):**
  * `routes`: Map of route paths (`"/"`, `"/about"`, etc.) to ordered arrays of elements. Array order is the single source of truth for both canvas `z-index` and exported DOM order.
  * `pageStyles`: Optional per-route `{ backgroundColor, height }` map (defaults: `#ffffff`, `1500`).
  * **Element Types (7):** `heading`, `paragraph`, `button`, `box`, `image`, `input`, `divider`.
  * **Element Fields:** `id`, `type`, `x`, `y`, `width`, `height`, `text`, `placeholder`, `imageUrl`, `altText`, `objectFit`, `linkUrl`, `fontSize`, `fontFamily`, `fontWeight`, `textAlign`, `lineHeight`, `letterSpacing`, `color`, `backgroundColor`, `borderWidth`, `borderColor`, `borderRadius`, `padding`, `opacity`, `boxShadow`, `locked`, `hidden`.
  * All optional fields omit Mongoose defaults so legacy projects round-trip unchanged.
* **Security & Export Guarantees:** Whitelisted CSS presets (`fontFamily`, `boxShadow`), strict `resolveImageSrc` and `resolveHref` scheme filtering, HTML escaping on text/attributes, hidden layers omitted from export, and script-free sandboxed preview iframe (`srcDoc`).

---

## Stage 1: Editor Engine — COMPLETE (`main` @ `ab22261`)

| Milestone / PR | Commit | Scope Delivered | Tests |
| :--- | :--- | :--- | :--- |
| **Baseline & Test Harness** (PR #1 + cleanup) | `91b2f3d` | Auth, dashboard, basic canvas, live code + ZIP export, 4-suite test runner | 95 / 95 |
| **Project & Page CRUD** (PR #2) | `5a7bc50` | `DELETE /api/project/:projectId`, inline route rename (with `linkUrl` rewriting) & delete (`/` protected) | 116 / 116 |
| **M1 — Primitives & Resizing** (PR #3) | `8013a1b` | `box`, `image`, `input`, `divider`, 8-handle resize overlay (`ResizeObserver`), per-route `pageStyles` | 130 / 130 |
| **M2 — Style Inspector** (PR #4) | `3d30dbc` | Layout (`X`/`Y`/`W`/`H`/padding), Typography, Appearance (fill/transparent, border, radius, shadows, opacity), `objectFit` | 135 / 135 |
| **M3 — Canvas Controls** (PR #5) | `7709a0f` | 50-step coalesced Undo/Redo, keyboard shortcuts (`Ctrl+D`, arrows, `Delete`, `Esc`), `LayersPanel` (reorder/lock/hide), Zoom (`50%–150%`), smart alignment guides | 153 / 153 |
| **M4 — Preview & Polish** (PR #6) | `ab22261` | Interactive multi-page `PreviewModal`, 4 one-click `sectionPresets` (Navbar, Hero, 3-Card Grid, Footer), `useBlocker` browser Back unsaved-changes guard | 164 / 164 |

**Current Test Breakdown (164 passing, 0 failing):** `unit` (28) · `api` (39) · `editor` (76) · `export` (21) · `vite build` clean · `eslint` 0 errors/0 warnings.

---

## Stage 2: Universal Website Template Library — UP NEXT

| Milestone / Branch | Scope Planned |
| :--- | :--- |
| **PR #7 (`feat/template-gallery`)** | Atomic `POST /api/project/create` accepting optional `routes` + `pageStyles`; `src/templates/` registry with offline SVG data-URI artwork; Dashboard Template Gallery with category filters + live Preview; **Blank Canvas**, **ShopFlow** (E-Commerce: `/`, `/product`, `/cart`), **Pulse** (Dark Music App: `/`, `/search`, `/playlist`), **LaunchPad** (SaaS: `/`, `/pricing`, `/signup`). |
| **PR #8 (`feat/templates-pack-2`)** | Universal category pack: **Portfolio & Resume**, **Admin / Analytics Dashboard**, **Blog & Magazine**, and **Local Business / Restaurant**. |
| **Stage 3 (Deployment)** | Production CORS + `/api/health`, `vercel.json` SPA rewrites, live frontend (Vercel) + backend (Railway/Render) + MongoDB Atlas, live demo link in `README.md`. |
