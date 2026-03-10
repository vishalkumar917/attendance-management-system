// ============================================
// config/db.js
// Handles MongoDB connection using Mongoose
// ============================================

const mongoose = require('mongoose');

// connectDB is an async function that connects to MongoDB
const connectDB = async () => {
  try {
    // mongoose.connect() returns a promise
    // process.env.MONGO_URI is read from the .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // If connection is successful, log the host name
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and stop the server
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit the Node process with failure code
  }
};

module.exports = connectDB;
