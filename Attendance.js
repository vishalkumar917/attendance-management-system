// ============================================
// models/Attendance.js
// Defines the Attendance schema and model
// ============================================

const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema(
  {
    // studentId: references which student this record belongs to
    // We store the string ID (e.g. "S001") so it's easy to query
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      uppercase: true,
    },

    // date: the date for this attendance record (stored as YYYY-MM-DD string)
    // Using String instead of Date keeps things simple for date-only filtering
    date: {
      type: String,
      required: [true, 'Date is required'],
      // Validate the format to be YYYY-MM-DD
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },

    // status: either "Present" or "Absent"
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: ['Present', 'Absent'],
        message: 'Status must be either "Present" or "Absent"',
      },
    },
  },
  {
    timestamps: true,
  }
);

// Compound index: prevents duplicate records for the same student on the same date
// This means you can't mark the same student twice on the same day
AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
