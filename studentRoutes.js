// ============================================
// routes/studentRoutes.js
// Defines URL routes for Student APIs
// Routes connect HTTP methods + paths to controller functions
// ============================================

const express = require('express');

// express.Router() creates a mini-application that handles routes
const router = express.Router();

// Import controller functions
const {
  addStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

// --------------------------------------------
// Route definitions
// Base path for these routes is /api/students (set in server.js)
// --------------------------------------------

// GET  /api/students  → get all students
// POST /api/students  → add a new student
router.route('/')
  .get(getAllStudents)
  .post(addStudent);

// PUT    /api/students/:id  → update student by MongoDB _id
// DELETE /api/students/:id  → delete student by MongoDB _id
router.route('/:id')
  .put(updateStudent)
  .delete(deleteStudent);

module.exports = router;
