# 🎓 Attendance Management System — Backend API

A RESTful backend built with **Node.js**, **Express.js**, and **MongoDB** (via Mongoose).

---

## 📁 Project Structure

```
attendance-backend/
├── server.js                  ← Main entry point
├── package.json               ← Dependencies & scripts
├── .env.example               ← Environment variable template
│
├── config/
│   └── db.js                  ← MongoDB connection
│
├── models/
│   ├── Student.js             ← Student schema
│   └── Attendance.js          ← Attendance schema
│
├── controllers/
│   ├── studentController.js   ← Student business logic
│   └── attendanceController.js← Attendance business logic
│
└── routes/
    ├── studentRoutes.js        ← Student route definitions
    └── attendanceRoutes.js     ← Attendance route definitions
```

---

## ⚙️ Prerequisites

Make sure you have these installed:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | Comes with Node.js |
| MongoDB | v6+ | https://www.mongodb.com/try/download/community |
| Postman | Any | https://www.postman.com/downloads/ |

---

## 🚀 Installation & Setup

### Step 1 — Clone / Download the project

```bash
# If using git
git clone <your-repo-url>
cd attendance-backend

# Or just navigate to the folder
cd attendance-backend
```

### Step 2 — Install Dependencies

```bash
npm install
```

This installs:
- `express` — Web framework
- `mongoose` — MongoDB ODM (Object Document Mapper)
- `cors` — Allows frontend to call this API
- `dotenv` — Loads .env variables
- `nodemon` — Auto-restarts server on file changes (dev only)

### Step 3 — Set Up Environment Variables

```bash
# Copy the example file
cp .env.example .env
```

Open `.env` and set your values:

```env
MONGO_URI=mongodb://localhost:27017/attendance_db
PORT=5000
```

> **For MongoDB Atlas (cloud):** Replace MONGO_URI with your Atlas connection string.

### Step 4 — Start MongoDB

**On Windows:**
```bash
# If installed as a service, it may already be running
# Otherwise, open a new terminal and run:
mongod
```

**On macOS (with Homebrew):**
```bash
brew services start mongodb-community
```

**On Linux (Ubuntu/Debian):**
```bash
sudo systemctl start mongod
sudo systemctl status mongod   # verify it's running
```

**Using MongoDB Atlas (cloud — no local install needed):**
1. Create a free cluster at https://cloud.mongodb.com
2. Get your connection string
3. Paste it into `.env` as `MONGO_URI`

### Step 5 — Start the Server

```bash
# Production start
npm start

# Development start (auto-restarts on file changes)
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
✅ MongoDB Connected: localhost
```

---

## 📡 API Endpoints

### Base URL: `http://localhost:5000`

---

### 👤 Student APIs

#### ➕ POST `/api/students` — Add a Student

**Request Body (JSON):**
```json
{
  "studentId": "S001",
  "name": "Alice Johnson",
  "department": "Computer Science",
  "email": "alice@example.com"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Student added successfully",
  "data": {
    "_id": "663abc123def456789",
    "studentId": "S001",
    "name": "Alice Johnson",
    "department": "Computer Science",
    "email": "alice@example.com",
    "createdAt": "2025-03-10T10:00:00.000Z",
    "updatedAt": "2025-03-10T10:00:00.000Z"
  }
}
```

**Error Response (400) — Duplicate ID:**
```json
{
  "success": false,
  "message": "Student with ID \"S001\" already exists"
}
```

---

#### 📋 GET `/api/students` — Get All Students

No request body needed.

**Success Response (200):**
```json
{
  "success": true,
  "count": 3,
  "data": [
    { "_id": "...", "studentId": "S001", "name": "Alice Johnson", "department": "Computer Science" },
    { "_id": "...", "studentId": "S002", "name": "Bob Martinez", "department": "Mathematics" },
    { "_id": "...", "studentId": "S003", "name": "Carol Lee", "department": "Physics" }
  ]
}
```

---

#### ✏️ PUT `/api/students/:id` — Update a Student

Replace `:id` with the MongoDB `_id` (e.g. `663abc123def456789`).

**Request Body (JSON) — only send fields you want to update:**
```json
{
  "name": "Alice M. Johnson",
  "department": "Data Science"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Student updated successfully",
  "data": {
    "_id": "663abc123def456789",
    "studentId": "S001",
    "name": "Alice M. Johnson",
    "department": "Data Science",
    "email": "alice@example.com"
  }
}
```

---

#### 🗑 DELETE `/api/students/:id` — Delete a Student

Replace `:id` with the MongoDB `_id`.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Student \"Alice Johnson\" deleted successfully",
  "data": { ... }
}
```

---

### ✅ Attendance APIs

#### 📝 POST `/api/attendance` — Mark Attendance

**Request Body (JSON):**
```json
{
  "studentId": "S001",
  "date": "2025-03-10",
  "status": "Present"
}
```

> `status` must be exactly `"Present"` or `"Absent"`.
> `date` must be in `YYYY-MM-DD` format.
> Calling this again for the same student + date **updates** the existing record.

**Success Response (200):**
```json
{
  "success": true,
  "message": "Attendance marked as \"Present\" for student S001 on 2025-03-10",
  "data": {
    "_id": "663xyz789",
    "studentId": "S001",
    "date": "2025-03-10",
    "status": "Present",
    "createdAt": "2025-03-10T08:30:00.000Z"
  }
}
```

---

#### 📊 GET `/api/attendance` — Get All Attendance Records

Supports optional query parameters:

| Query Param | Example | Description |
|------------|---------|-------------|
| `studentId` | `?studentId=S001` | Filter by student |
| `date` | `?date=2025-03-10` | Filter by date |

**Examples:**
```
GET /api/attendance
GET /api/attendance?studentId=S001
GET /api/attendance?date=2025-03-10
GET /api/attendance?studentId=S001&date=2025-03-10
```

**Success Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    { "_id": "...", "studentId": "S001", "date": "2025-03-10", "status": "Present" },
    { "_id": "...", "studentId": "S002", "date": "2025-03-10", "status": "Absent" }
  ]
}
```

---

#### 📅 GET `/api/attendance/:date` — Get Attendance by Date

Replace `:date` with a date in `YYYY-MM-DD` format.

**Example:** `GET /api/attendance/2025-03-10`

**Success Response (200):**
```json
{
  "success": true,
  "date": "2025-03-10",
  "summary": {
    "total": 3,
    "present": 2,
    "absent": 1
  },
  "data": [
    {
      "_id": "...",
      "studentId": "S001",
      "date": "2025-03-10",
      "status": "Present",
      "studentName": "Alice Johnson",
      "department": "Computer Science"
    },
    {
      "_id": "...",
      "studentId": "S002",
      "date": "2025-03-10",
      "status": "Absent",
      "studentName": "Bob Martinez",
      "department": "Mathematics"
    }
  ]
}
```

---

## 🧪 Testing with Postman

### Step 1 — Open Postman

Download from https://www.postman.com/downloads/ and install.

### Step 2 — Create a New Collection

1. Click **Collections** → **+** → Name it `Attendance API`

### Step 3 — Test Each Endpoint

**Add a Student:**
- Method: `POST`
- URL: `http://localhost:5000/api/students`
- Go to **Body** tab → select **raw** → select **JSON**
- Paste:
  ```json
  { "studentId": "S001", "name": "Alice Johnson", "department": "Computer Science", "email": "alice@test.com" }
  ```
- Click **Send**

**Get All Students:**
- Method: `GET`
- URL: `http://localhost:5000/api/students`
- Click **Send**

**Mark Attendance:**
- Method: `POST`
- URL: `http://localhost:5000/api/attendance`
- Body (raw JSON):
  ```json
  { "studentId": "S001", "date": "2025-03-10", "status": "Present" }
  ```

**Get Attendance for a Date:**
- Method: `GET`
- URL: `http://localhost:5000/api/attendance/2025-03-10`

---

## 🔗 Connecting to the Frontend

If you built the HTML/CSS/JS frontend, update `script.js` to use the API instead of localStorage.

Example fetch call from frontend:
```javascript
// Get all students from the backend
const response = await fetch('http://localhost:5000/api/students');
const data = await response.json();
console.log(data.data); // Array of students

// Mark attendance
await fetch('http://localhost:5000/api/attendance', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ studentId: 'S001', date: '2025-03-10', status: 'Present' })
});
```

---

## 🛠 Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `ECONNREFUSED` on port 27017 | MongoDB isn't running | Start MongoDB (`mongod`) |
| `Student with ID already exists` | Duplicate studentId | Use a different ID |
| `Route not found` | Wrong URL | Check the endpoint path |
| `Cannot read properties of undefined` | Missing `.env` file | Copy `.env.example` to `.env` |

---

## 📦 All Dependencies

```bash
npm install express mongoose cors dotenv
npm install --save-dev nodemon
```
