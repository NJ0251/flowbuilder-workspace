const mongoose = require('mongoose');

// A single item placed on a page
const CanvasElementSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ['heading', 'paragraph', 'button'], required: true },
  content: { type: String, default: '' },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  color: { type: String, default: '#000000' },
  fontSize: { type: Number, default: 20 },
  linkUrl: { type: String, default: '' }
}, { _id: false });

const ProjectSchema = new mongoose.Schema({
  projectName: { type: String, required: true, default: 'Untitled Project' },
  userId: { type: String, required: true, index: true },

  // Route path ("/", "/about") -> elements on that page.
  // The default also applies when loading older projects that were stored without routes.
  routes: {
    type: Map,
    of: [CanvasElementSchema],
    default: () => ({ '/': [] })
  }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
