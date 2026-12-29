require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const projectRoutes = require('./routes/projectRoutes');
const authRoutes = require('./routes/authRoutes');

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is missing. Add it to flowbuilder-backend/.env');
  process.exit(1);
}

const app = express();

// 1. Establish Middlewares
app.use(cors()); // Enables cross-origin requests from our React app port
app.use(express.json({ limit: '10mb' })); // Support base64-uploaded images in project payloads
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 2. Link Database Connect
connectDB();

// 3. Mount API Endpoint Routes
app.use('/api/project', projectRoutes);
app.use('/api/auth', authRoutes);

// 4. Start Server Listener Engine
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`📡 Backend Server listening actively on http://localhost:${PORT}`);
});