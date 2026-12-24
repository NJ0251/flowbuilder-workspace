<<<<<<< HEAD
# FlowBuilder

A visual editor for small multi-page websites. Place headings, paragraphs and buttons on a canvas, link pages together, and download the result as plain HTML files.

## Features

- Email and password accounts; each user can only see and edit their own projects
- 1000 × 1500 canvas with drag and drop, a 10px snap grid and double-click text editing
- Text, font size, text color and link settings for every element
- Multiple pages per project (`/`, `/about`, …)
- Manual saving to MongoDB, with save status and a warning before unsaved work is discarded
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
| POST | `/api/project/save` | Create a project, or update it when `projectId` is sent |

## Current limits

- Projects can't be deleted, and pages can't be renamed or deleted.
- Exported pages use a fixed 1000px layout and don't adapt to small screens.
- There's no password reset.
- The browser's Back button leaves the editor without warning about unsaved changes.
=======
# FlowBuilder Pro

> An interactive visual website builder designed to simplify the process of creating and customizing modern web experiences.

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![Project](https://img.shields.io/badge/Project-Personal-blue)
![Contributions](https://img.shields.io/badge/Contributions-Not%20Yet%20Open-lightgrey)

## Overview

FlowBuilder Pro is an ongoing software development project exploring visual website creation, interactive interfaces, and component-based web development.

The goal is to make website building more intuitive by allowing users to design and customize web experiences through visual interactions rather than relying entirely on manually written code.

This project also serves as a practical environment for exploring frontend architecture, application state management, reusable components, and interactive user experiences.

**Current Status:** 🚧 Under Active Development

The application is not yet considered production-ready. Features, architecture, and implementation details may change as development continues.

## Project Goals

FlowBuilder Pro aims to explore:

- Interactive website design and customization
- Visual editing workflows
- Reusable interface components
- Dynamic layout management
- Application state management
- Responsive web design
- Extensible frontend architecture
- Maintainable software development practices

These represent project goals and development areas, not a claim that every feature has already been implemented.

## Planned Features

| Feature | Status |
|---|---|
| Interactive visual editor | In development |
| Reusable UI components | Planned / evolving |
| Layout customization | Planned / evolving |
| Responsive design support | Planned |
| Component property editing | Planned |
| Project saving and loading | Planned |
| Website preview | Planned |
| Export functionality | Future consideration |

Feature priorities may change during development.

## Technology

FlowBuilder Pro explores modern JavaScript-based web development.

The exact frameworks, libraries, and dependencies used by the current implementation can be found in the repository's configuration and package files.

The project emphasizes:

- JavaScript-based application development
- Component-driven UI architecture
- Interactive frontend functionality
- Maintainable code organization
- Modern web development practices

## Getting Started

This project is currently under development, and setup requirements may change.

### 1. Clone the Repository

```bash
git clone https://github.com/NJ0251/flowbuilder-workspace.git
```

### 2. Open the Project

```bash
cd flowbuilder-workspace
```

### 3. Install Dependencies

Locate the application directory containing `package.json`.

If the project uses npm:

```bash
npm install
```

### 4. Start the Development Environment

Check the scripts in `package.json`.

For example, if a development script is available:

```bash
npm run dev
```

> Note: The exact startup command depends on the current project configuration.

## Development Roadmap

### Phase 1: Foundation

- [ ] Establish the application architecture
- [ ] Organize reusable components
- [ ] Define editor state management
- [ ] Establish development conventions

### Phase 2: Visual Editing

- [ ] Improve interactive editing functionality
- [ ] Implement layout customization
- [ ] Add component configuration controls
- [ ] Improve editor usability

### Phase 3: Project Management

- [ ] Introduce project persistence
- [ ] Support saving and loading designs
- [ ] Improve preview functionality

### Phase 4: Quality and Reliability

- [ ] Add automated tests
- [ ] Improve error handling
- [ ] Review application performance
- [ ] Improve documentation

### Phase 5: Release Preparation

- [ ] Finalize core functionality
- [ ] Complete end-to-end testing
- [ ] Prepare deployment configuration
- [ ] Publish a stable release

This roadmap is provisional and will evolve with the project.

## Current Limitations

FlowBuilder Pro is a work in progress.

- Some features may be incomplete.
- Application behavior may change.
- Documentation may not cover every implementation detail.
- Production deployment is not yet guaranteed.
- Breaking changes may occur during development.

## Learning Objectives

This project helps me strengthen my understanding of:

- Frontend software engineering
- Component-based application architecture
- Interactive user interfaces
- State management
- Software design decisions
- Debugging and maintainability
- Building applications iteratively

## Future Improvements

Potential future development areas include:

- Advanced visual editing tools
- Improved responsive layout controls
- More reusable design components
- Project templates
- Better preview and export capabilities
- Performance optimization
- Automated testing and deployment

## Author

**Naitikkumar Jasani**

M.Sc. Internet of Things and Smart Systems  
Westsächsische Hochschule Zwickau, Germany

- GitHub: [NJ0251](https://github.com/NJ0251)
- LinkedIn: [Naitikkumar Jasani](https://www.linkedin.com/in/naitik-jasani/)

## Project Status

🚧 **Under Active Development**

This repository documents an ongoing personal software engineering project. It is shared to demonstrate development progress, technical exploration, and iterative problem-solving.

A stable release has not yet been announced.
>>>>>>> 78577cbb7dbf9d4abbc6b8a2a5a701c4526d0cac
