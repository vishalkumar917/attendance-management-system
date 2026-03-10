// ============================================
// server.js
// Main entry point of the application
// Sets up Express server, middleware, routes, and starts listening
// ============================================

// Load environment variables from .env file FIRST (before anything else)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// ---- Connect to MongoDB ----
// This runs the async function from config/db.js
connectDB();

// ---- Create Express App ----
const app = express();

// ============================================
// MIDDLEWARE
// Middleware runs on every incoming request before it reaches a route
// ============================================

// CORS (Cross-Origin Resource Sharing)
// Allows your frontend (e.g. on localhost:3000) to call this API
app.use(cors());

// express.json() parses incoming requests with JSON bodies
// This lets us access req.body in our controllers
app.use(express.json());

// express.urlencoded() parses form data (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));

// ============================================
// ROUTES
// Mount route files at specific base paths
// ============================================

// All student routes start with /api/students
app.use('/api/students', require('./routes/studentRoutes'));

// All attendance routes start with /api/attendance
app.use('/api/attendance', require('./routes/attendanceRoutes'));

// ============================================
// ROOT ROUTE
// Simple health-check endpoint
// ============================================
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🎓 Attendance Management System API is running',
    version: '1.0.0',
    endpoints: {
      students: '/api/students',
      attendance: '/api/attendance',
    },
  });
});

// ============================================
// 404 HANDLER
// If no route matched, return a 404 error
// ============================================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ============================================
// GLOBAL ERROR HANDLER
// Catches any errors that were passed via next(error)
// ============================================
app.use((err, req, res, next) => {
  console.error('🔥 Unhandled Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ============================================
// START SERVER
// Listen on the port defined in .env (or default to 5000)
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
