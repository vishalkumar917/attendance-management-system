// ============================================
// models/Student.js
// Defines the Student schema and model
// ============================================

const mongoose = require('mongoose');

// Schema defines the shape (fields) of documents in the "students" collection
const StudentSchema = new mongoose.Schema(
  {
    // studentId: unique identifier like "S001"
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,          // No two students can have the same ID
      trim: true,            // Removes leading/trailing whitespace
      uppercase: true,       // Automatically converts to uppercase
    },

    // name: full name of the student
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },

    // department: e.g. "Computer Science", "Mathematics"
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },

    // email: optional, must be unique if provided
    email: {
      type: String,
      trim: true,
      lowercase: true,
      // Basic email format validation using a regex
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
      default: '',
    },
  },
  {
    // timestamps: automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

// Export the model so it can be used in controllers
// mongoose.model('Student', StudentSchema) creates a "students" collection
module.exports = mongoose.model('Student', StudentSchema);
