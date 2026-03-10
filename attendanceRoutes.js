// ============================================
// routes/attendanceRoutes.js
// Defines URL routes for Attendance APIs
// ============================================

const express = require('express');
const router = express.Router();

const {
  markAttendance,
  getAllAttendance,
  getAttendanceByDate,
} = require('../controllers/attendanceController');

// --------------------------------------------
// Route definitions
// Base path for these routes is /api/attendance (set in server.js)
// --------------------------------------------

// GET  /api/attendance          → get all records (supports ?studentId= and ?date= query params)
// POST /api/attendance          → mark attendance for a student
router.route('/')
  .get(getAllAttendance)
  .post(markAttendance);

// GET /api/attendance/:date     → get all attendance records for a specific date (YYYY-MM-DD)
router.route('/:date')
  .get(getAttendanceByDate);

module.exports = router;
