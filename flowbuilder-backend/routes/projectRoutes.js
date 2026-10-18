const express = require('express');
const router = express.Router();
const Project = require('../models/Project'); // Make sure this path points to your actual Project model

// 1. SAVE/UPDATE PROJECT (Updated for the new Multi-Route architecture)
router.post('/save', async (req, res) => {
  try {
    const { projectId, projectName, routes, userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID missing." });
    }

    if (projectId) {
      // Update existing project
      const updated = await Project.findByIdAndUpdate(
        projectId,
        { projectName, routes }, // Saving the dictionary of routes
        { new: true }
      );
      return res.json({ success: true, project: updated });
    } else {
      // Create new project
      const newProject = new Project({ projectName, routes, userId });
      await newProject.save();
      return res.json({ success: true, project: newProject });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. FETCH ALL PROJECTS FOR A SPECIFIC STUDENT (Needed for the Dashboard)
router.get('/user/:userId', async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.params.userId }).sort({ updatedAt: -1 });
    res.json({ success: true, projects });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;