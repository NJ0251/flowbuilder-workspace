# FlowBuilder

A visual editor for small multi-page websites. Place headings, paragraphs and buttons on a canvas, link pages together, and download the result as plain HTML files.

## Features

- Email and password accounts; each user can only see and edit their own projects
- 7 canvas primitives: headings, paragraphs, buttons, boxes/cards, images (with safe placeholder fallback), inputs, and dividers
- Scrollable canvas (1000px wide, customizable per-route height and background color) with drag-and-drop, 10px snap grid, 8-handle resizing, smart alignment guides, and zoom (`50%`–`150%`)
- Full style inspector organized into Layout (`X`, `Y`, `W`, `H`, padding), Typography (font family, weight, size, alignment, line height, letter spacing, color), Appearance (fill with transparent toggle, border, radius, shadows, opacity), and Content/Media/Link
- Layers panel with bring forward / send backward stacking order, lock/unlock, and hide/show (hidden layers stay out of live preview and exported HTML)
- 50-step Undo/Redo history with coalesced drag/resize steps and keyboard shortcuts (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`/`Ctrl+Y`, `Ctrl/Cmd+D`, Arrow nudge, `Delete`, `Escape`)
- One-click section presets (Navbar, Hero Banner, 3-Card Grid, Footer) that insert cleanly as a single undo step
- **8-template Universal Website Template Library** on the Dashboard with category filters, offline SVG artwork, and live multi-page preview: Blank Canvas, ShopFlow Storefront (E-Commerce), Pulse Music Player (Music & Media), LaunchPad SaaS (SaaS & Business), Folio Portfolio (Portfolio), PulseOps Dashboard (Dashboard), Chronicle Magazine (Blog & Media), and Bistro & Co. (Business)
- Multiple pages per project (`/`, `/about`, …) with rename and delete support (including automatic internal link updates)
- Interactive multi-page live preview overlay (iframe `srcDoc` with in-preview route navigation and safe external links)
- Manual saving to MongoDB, project deletion from the dashboard, save status, and unsaved-changes warnings for tab close, refresh, and browser Back / in-app navigation
- Live HTML preview, copy to clipboard, and ZIP export with one HTML file per page

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 19, React Router 7, Tailwind CSS 4, Vite 8, JSZip |
| Backend | Node.js, Express 5, Mongoose 9, JSON Web Tokens, bcryptjs |
| Database | MongoDB (Atlas or local) |

## Project structure

```
flowbuilder-backend/
  server.js            App setup and startup
  config/db.js         MongoDB connection
  middleware/auth.js   Login token check
  models/              User and Project schemas
  routes/              Auth and project endpoints
flowbuilder-client/
  src/main.jsx         Page routing
  src/App.jsx          Editor: state, loading and saving
  src/pages/           Landing, login/sign-up and dashboard
  src/components/      Editor panels, canvas and shared UI
  src/lib/             API client, page-name rules, element styles, HTML export
```

`src/lib/elementStyle.js` controls how elements look on both the canvas and in exported files.

## Run it locally

You need Node.js 22.18+ (or 24+), and a MongoDB database (a free Atlas cluster or a local server).

### 1. Backend

```sh
cd flowbuilder-backend
npm install
cp .env.example .env
```

Fill in `flowbuilder-backend/.env`:

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string, including a database name |
| `JWT_SECRET` | Yes | Long random string that signs login tokens |
| `PORT` | No | API port, `5000` by default |

Generate a `JWT_SECRET`:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the API:

```sh
npm start
```

It's ready when it prints `MongoDB connected successfully`. On Atlas, your IP address must be on the cluster's access list.

### 2. Frontend

In a second terminal:

```sh
cd flowbuilder-client
npm install
npm run dev
```

Open <http://localhost:5173>, sign up, and create a project.

If the API isn't at `http://localhost:5000`, copy `.env.example` to `.env` in `flowbuilder-client`, set `VITE_API_URL`, and restart the dev server.

### Other frontend commands

| Command | Purpose |
|---|---|
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## API

Project endpoints need an `Authorization: Bearer <token>` header.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and get a token (valid for 7 days) |
| GET | `/api/project` | List your projects |
| GET | `/api/project/:projectId` | Get one of your projects |
| DELETE | `/api/project/:projectId` | Delete one of your projects |
| POST | `/api/project/create` | Create a blank project, or seed one from a template (`routes` + optional `pageStyles`) |
| POST | `/api/project/save` | Create a project, or update it when `projectId` is sent |

## Current limits

- Exported pages use a fixed 1000px layout and don't adapt to small screens.
- There's no password reset.

## Author

**Naitikkumar Jasani**

M.Sc. Internet of Things and Smart Systems  
Westsächsische Hochschule Zwickau, Germany

- GitHub: [NJ0251](https://github.com/NJ0251)
- LinkedIn: [Naitikkumar Jasani](https://www.linkedin.com/in/naitik-jasani/)
