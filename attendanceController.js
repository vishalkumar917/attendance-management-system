// ============================================
// controllers/attendanceController.js
// Contains the logic for each Attendance API endpoint
// ============================================

const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// --------------------------------------------
// @desc    Mark attendance for a student (or update if already exists)
// @route   POST /api/attendance
// @access  Public
// --------------------------------------------
const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status } = req.body;

    // Validate required fields
    if (!studentId || !date || !status) {
      return res.status(400).json({
        success: false,
        message: 'studentId, date, and status are required',
      });
    }

    // Check if the student actually exists before marking attendance
    const studentExists = await Student.findOne({ studentId: studentId.toUpperCase() });
    if (!studentExists) {
      return res.status(404).json({
        success: false,
        message: `No student found with ID "${studentId}"`,
      });
    }

    // findOneAndUpdate with upsert:true either UPDATES existing record or INSERTS a new one
    // This way, you can re-mark attendance for the same student on the same date
    const attendance = await Attendance.findOneAndUpdate(
      { studentId: studentId.toUpperCase(), date }, // Search criteria
      { studentId: studentId.toUpperCase(), date, status }, // Data to set
      { new: true, upsert: true, runValidators: true } // Options
    );

    res.status(200).json({
      success: true,
      message: `Attendance marked as "${status}" for student ${studentId} on ${date}`,
      data: attendance,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

// --------------------------------------------
// @desc    Get all attendance records (with optional filters)
// @route   GET /api/attendance
// @route   GET /api/attendance?studentId=S001
// @route   GET /api/attendance?date=2025-03-10
// @access  Public
// --------------------------------------------
const getAllAttendance = async (req, res) => {
  try {
    // Build a filter object from query parameters (if provided)
    // Example: GET /api/attendance?studentId=S001&date=2025-03-10
    const filter = {};
    if (req.query.studentId) filter.studentId = req.query.studentId.toUpperCase();
    if (req.query.date) filter.date = req.query.date;

    // Find records matching the filter, sorted by date descending (newest first)
    const records = await Attendance.find(filter).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

// --------------------------------------------
// @desc    Get attendance records for a specific date
//          Also includes student details (name, department) for each record
// @route   GET /api/attendance/:date
// @access  Public
// --------------------------------------------
const getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;

    // Validate date format (must be YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Date must be in YYYY-MM-DD format (e.g. 2025-03-10)',
      });
    }

    // Find all attendance records for that date
    const records = await Attendance.find({ date }).sort({ studentId: 1 });

    // For each attendance record, fetch the student's name and department
    // This gives the frontend more useful data without a second request
    const enrichedRecords = await Promise.all(
      records.map(async (record) => {
        const student = await Student.findOne({ studentId: record.studentId });
        return {
          _id: record._id,
          studentId: record.studentId,
          date: record.date,
          status: record.status,
          // Include student info if found, otherwise show placeholder
          studentName: student ? student.name : 'Unknown Student',
          department: student ? student.department : 'N/A',
        };
      })
    );

    // Calculate summary statistics
    const presentCount = enrichedRecords.filter((r) => r.status === 'Present').length;
    const absentCount = enrichedRecords.filter((r) => r.status === 'Absent').length;

    res.status(200).json({
      success: true,
      date,
      summary: {
        total: enrichedRecords.length,
        present: presentCount,
        absent: absentCount,
      },
      data: enrichedRecords,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

module.exports = { markAttendance, getAllAttendance, getAttendanceByDate };
