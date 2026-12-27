const express = require('express');
const mongoose = require('mongoose');
const Project = require('../models/Project');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Routes are flat because each one exports as a single HTML file.
// "/index" is reserved: it would overwrite the home page's index.html.
const ROUTE_PATTERN = /^\/[a-z0-9_-]*$/;

function findRoutesError(routes) {
  if (!routes || typeof routes !== 'object' || Array.isArray(routes)) return 'Routes are missing or invalid.';
  if (!Object.hasOwn(routes, '/')) return 'The home route "/" is required.';
  for (const [path, elements] of Object.entries(routes)) {
    if (!ROUTE_PATTERN.test(path) || path === '/index') return `Invalid route path: ${path}`;
    if (!Array.isArray(elements)) return `Route ${path} must contain a list of elements.`;
  }
  return null;
}

function sendError(res, err) {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
}

// Resolves to null for malformed ids and for projects owned by someone else
async function findOwnedProject(projectId, userId) {
  if (!mongoose.isValidObjectId(projectId)) return null;
  return Project.findOne({ _id: projectId, userId });
}

function findPageStylesError(pageStyles) {
  if (pageStyles === undefined || pageStyles === null) return null;
  if (typeof pageStyles !== 'object' || Array.isArray(pageStyles)) return 'Page styles must be an object.';
  for (const [path, style] of Object.entries(pageStyles)) {
    if (!ROUTE_PATTERN.test(path) || path === '/index') return `Invalid page style route: ${path}`;
    if (!style || typeof style !== 'object' || Array.isArray(style)) return `Invalid page style for ${path}.`;
    if (style.backgroundColor !== undefined && typeof style.backgroundColor !== 'string') {
      return `Invalid background color for ${path}.`;
    }
    if (style.height !== undefined && (typeof style.height !== 'number' || !Number.isFinite(style.height) || style.height < 100)) {
      return `Page height for ${path} must be at least 100px.`;
    }
  }
  return null;
}

// Create a new project (blank by default, or seeded with validated template routes/pageStyles)
router.post('/create', async (req, res) => {
  try {
    const { projectName, routes, pageStyles } = req.body || {};

    const initialRoutes = routes === undefined ? { '/': [] } : routes;
    const routesError = findRoutesError(initialRoutes);
    if (routesError) return res.status(400).json({ success: false, message: routesError });

    const pageStylesError = findPageStylesError(pageStyles);
    if (pageStylesError) return res.status(400).json({ success: false, message: pageStylesError });

    const project = new Project({
      projectName: typeof projectName === 'string' && projectName.trim() ? projectName.trim() : 'Untitled Project',
      routes: initialRoutes,
      ...(pageStyles !== undefined && { pageStyles }),
      userId: req.userId,
    });

    await project.save();
    res.json({ success: true, project });
  } catch (err) {
    sendError(res, err);
  }
});

// Create a project, or update one the user owns
router.post('/save', async (req, res) => {
  try {
    const { projectId, projectName, routes, pageStyles } = req.body || {};

    const routesError = findRoutesError(routes);
    if (routesError) return res.status(400).json({ success: false, message: routesError });

    const pageStylesError = findPageStylesError(pageStyles);
    if (pageStylesError) return res.status(400).json({ success: false, message: pageStylesError });

    let project;
    if (projectId) {
      project = await findOwnedProject(projectId, req.userId);
      if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
      const updates = { projectName, routes };
      if (pageStyles !== undefined) updates.pageStyles = pageStyles;
      project.set(updates);
    } else {
      project = new Project({
        projectName,
        routes,
        ...(pageStyles !== undefined && { pageStyles }),
        userId: req.userId,
      });
    }

    await project.save();
    res.json({ success: true, project });
  } catch (err) {
    sendError(res, err);
  }
});

// List the user's projects, most recently updated first
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.userId }).sort({ updatedAt: -1 });
    res.json({ success: true, projects });
  } catch (err) {
    sendError(res, err);
  }
});

// Fetch one project the user owns
router.get('/:projectId', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.projectId, req.userId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    res.json({ success: true, project });
  } catch (err) {
    sendError(res, err);
  }
});

// Delete one project the user owns
router.delete('/:projectId', async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.projectId, req.userId);
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    await project.deleteOne();
    res.json({ success: true, deletedProjectId: String(project._id) });
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
