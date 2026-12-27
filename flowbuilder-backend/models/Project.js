const mongoose = require('mongoose');

// A single item placed on a page
const CanvasElementSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: {
    type: String,
    enum: ['heading', 'paragraph', 'button', 'box', 'image', 'input', 'divider'],
    required: true,
  },
  content: { type: String, default: '' },
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  color: { type: String, default: '#000000' },
  fontSize: { type: Number, default: 20 },
  linkUrl: { type: String, default: '' },
  // Optional fields for sizing and new primitives (no defaults so legacy elements round-trip unchanged)
  width: { type: Number },
  height: { type: Number },
  backgroundColor: { type: String },
  borderRadius: { type: Number },
  borderWidth: { type: Number },
  borderColor: { type: String },
  imageUrl: { type: String },
  altText: { type: String },
  objectFit: { type: String },
  placeholder: { type: String },
  fontFamily: { type: String },
  fontWeight: { type: String },
  textAlign: { type: String },
  lineHeight: { type: Number },
  letterSpacing: { type: Number },
  padding: { type: Number },
  opacity: { type: Number },
  boxShadow: { type: String },
  borderStyle: { type: String },
  name: { type: String },
  locked: { type: Boolean },
  hidden: { type: Boolean },
}, { _id: false });

const PageStyleSchema = new mongoose.Schema({
  backgroundColor: { type: String, default: '#ffffff' },
  height: { type: Number, default: 1500 },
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
  },

  // Optional per-route canvas styles (backgroundColor, height)
  pageStyles: {
    type: Map,
    of: PageStyleSchema,
    default: () => ({})
  }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
