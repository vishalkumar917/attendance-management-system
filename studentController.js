// ============================================
// controllers/studentController.js
// Contains the logic for each Student API endpoint
// Controllers receive the request, process it, and send back a response
// ============================================

const Student = require('../models/Student');

// --------------------------------------------
// @desc    Add a new student
// @route   POST /api/students
// @access  Public
// --------------------------------------------
const addStudent = async (req, res) => {
  try {
    // Destructure the fields from the request body
    const { studentId, name, department, email } = req.body;

    // Basic validation: check required fields are present
    if (!studentId || !name || !department) {
      return res.status(400).json({
        success: false,
        message: 'studentId, name, and department are required fields',
      });
    }

    // Create a new Student document in the database
    const student = await Student.create({ studentId, name, department, email });

    // Return 201 (Created) with the new student data
    res.status(201).json({
      success: true,
      message: 'Student added successfully',
      data: student,
    });
  } catch (error) {
    // Handle duplicate studentId error (MongoDB error code 11000)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: `Student with ID "${req.body.studentId}" already exists`,
      });
    }

    // Handle validation errors from the Mongoose schema
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }

    // Generic server error
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

// --------------------------------------------
// @desc    Get all students
// @route   GET /api/students
// @access  Public
// --------------------------------------------
const getAllStudents = async (req, res) => {
  try {
    // Find all documents in the students collection, sorted by name A-Z
    const students = await Student.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: students.length,   // Helpful to know total without counting manually
      data: students,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

// --------------------------------------------
// @desc    Update a student by MongoDB _id
// @route   PUT /api/students/:id
// @access  Public
// --------------------------------------------
const updateStudent = async (req, res) => {
  try {
    // req.params.id is the :id part of the URL (MongoDB _id)
    const { id } = req.params;

    // findByIdAndUpdate:
    //   1st arg = which document to update
    //   2nd arg = the new data (from request body)
    //   { new: true } = return the updated document (not the old one)
    //   { runValidators: true } = run schema validations on updated data
    const student = await Student.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    // If no student found with that ID, return 404
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid student ID format' });
    }
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

// --------------------------------------------
// @desc    Delete a student by MongoDB _id
// @route   DELETE /api/students/:id
// @access  Public
// --------------------------------------------
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    res.status(200).json({
      success: true,
      message: `Student "${student.name}" deleted successfully`,
      data: student,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid student ID format' });
    }
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

// Export all controller functions to be used in routes
module.exports = { addStudent, getAllStudents, updateStudent, deleteStudent };
