const mongoose = require('mongoose');

// Blueprint for individual items on a canvas page
const CanvasElementSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['heading', 'paragraph', 'button'], required: true },
  content: { type: String, default: '' },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  color: { type: String, default: '#000000' },
  fontSize: { type: Number, default: 20 },
  linkTo: { type: String, default: null }
});

// The master project structure
const ProjectSchema = new mongoose.Schema({
  projectName: { type: String, required: true, default: "Untitled Site" },
  currentPage: { type: String, default: "index" },
  userId: { type: String, required: true },
  
  // A Map allows dynamic page keys (like "index", "about") holding arrays of elements
  pages: {
    type: Map,
    of: [CanvasElementSchema],
    default: { "index": [] }
  }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);