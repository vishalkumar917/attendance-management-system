// ============================================
//   ATTENDANCE MANAGEMENT SYSTEM - SCRIPT.JS
//   All data stored in localStorage
// ============================================

// ============================================
// DATA HELPERS
// ============================================

// Get students array from localStorage (or empty array if none)
function getStudents() {
  return JSON.parse(localStorage.getItem('ams_students') || '[]');
}

// Save students array to localStorage
function saveStudents(students) {
  localStorage.setItem('ams_students', JSON.stringify(students));
}

// Get attendance records object from localStorage
// Structure: { "YYYY-MM-DD": { "studentId": "Present"/"Absent" } }
function getAttendance() {
  return JSON.parse(localStorage.getItem('ams_attendance') || '{}');
}

// Save attendance records to localStorage
function saveAttendance(attendance) {
  localStorage.setItem('ams_attendance', JSON.stringify(attendance));
}

// Get logged-in user info
function getUser() {
  return JSON.parse(localStorage.getItem('ams_user') || 'null');
}

// Get today's date in YYYY-MM-DD format
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Format a date string nicely (e.g., "Mon, 10 Mar 2025")
function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

// Generate a simple unique ID
function genId() {
  return 'S' + Date.now().toString().slice(-6);
}

// ============================================
// TOAST NOTIFICATION
// ============================================
function showToast(message, type = 'info') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> ${message}`;
  toast.className = `toast ${type} show`;

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ============================================
// AUTH CHECK (redirect if not logged in)
// ============================================
function requireAuth() {
  const user = getUser();
  if (!user) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

// ============================================
// SIDEBAR ACTIVE STATE
// ============================================
function setActiveNav() {
  const page = window.location.pathname.split('/').pop();
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
    if (item.dataset.page === page) {
      item.classList.add('active');
    }
  });
}

// ============================================
// DATE BADGE IN HEADER
// ============================================
function setDateBadge() {
  const el = document.getElementById('dateBadge');
  if (el) {
    el.textContent = formatDate(todayStr());
  }
}

// ============================================
// USER INFO IN SIDEBAR
// ============================================
function loadUserInfo() {
  const user = getUser();
  if (!user) return;

  const nameEl = document.getElementById('sidebarUserName');
  const roleEl = document.getElementById('sidebarUserRole');
  const avatarEl = document.getElementById('sidebarUserAvatar');

  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.role;
  if (avatarEl) avatarEl.textContent = user.name.charAt(0).toUpperCase();
}

// ============================================
// LOGOUT
// ============================================
function logout() {
  localStorage.removeItem('ams_user');
  window.location.href = 'index.html';
}

// ============================================
// HAMBURGER MENU (mobile)
// ============================================
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.classList.toggle('open');
}

// ============================================
// LOGIN PAGE
// ============================================
function initLoginPage() {
  // Pre-fill hint credentials
  const form = document.getElementById('loginForm');
  if (!form) return;

  // If already logged in, go to dashboard
  if (getUser()) {
    window.location.href = 'dashboard.html';
    return;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    // Simple credential check (hardcoded for demo)
    const validUsers = [
      { username: 'admin', password: 'admin123', name: 'Admin User', role: 'Administrator' },
      { username: 'teacher', password: 'teacher123', name: 'Ms. Johnson', role: 'Teacher' }
    ];

    const user = validUsers.find(u => u.username === username && u.password === password);

    if (user) {
      localStorage.setItem('ams_user', JSON.stringify(user));
      showToast('Login successful! Redirecting...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
    } else {
      showToast('Invalid username or password.', 'error');
      document.getElementById('password').value = '';
    }
  });
}

// ============================================
// DASHBOARD PAGE
// ============================================
function initDashboard() {
  if (!requireAuth()) return;
  setActiveNav();
  setDateBadge();
  loadUserInfo();

  const students = getStudents();
  const attendance = getAttendance();
  const today = todayStr();
  const todayRecord = attendance[today] || {};

  // Count stats
  const totalStudents = students.length;
  let presentToday = 0;
  let absentToday = 0;

  students.forEach(s => {
    const status = todayRecord[s.id];
    if (status === 'Present') presentToday++;
    else if (status === 'Absent') absentToday++;
  });

  const notMarked = totalStudents - presentToday - absentToday;

  // Update stat cards
  document.getElementById('statTotal').textContent = totalStudents;
  document.getElementById('statPresent').textContent = presentToday;
  document.getElementById('statAbsent').textContent = absentToday;
  document.getElementById('statNotMarked').textContent = notMarked;

  // Render recent attendance table
  renderRecentActivity();
}

function renderRecentActivity() {
  const students = getStudents();
  const attendance = getAttendance();
  const today = todayStr();
  const tbody = document.getElementById('recentActivityBody');
  if (!tbody) return;

  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">🎓</div><p>No students added yet.</p></div></td></tr>`;
    return;
  }

  const todayRecord = attendance[today] || {};
  const rows = students.slice(0, 8).map(s => {
    const status = todayRecord[s.id] || 'Not Marked';
    const badgeClass = status === 'Present' ? 'badge-present' : status === 'Absent' ? 'badge-absent' : '';
    return `
      <tr>
        <td><span style="font-family:'Space Mono',monospace;font-size:12px;color:var(--text-muted)">${s.id}</span></td>
        <td><strong>${s.name}</strong></td>
        <td><span class="badge badge-dept">${s.department}</span></td>
        <td><span class="badge ${badgeClass}">${status}</span></td>
      </tr>`;
  }).join('');

  tbody.innerHTML = rows;
}

// ============================================
// STUDENTS PAGE
// ============================================
function initStudentsPage() {
  if (!requireAuth()) return;
  setActiveNav();
  setDateBadge();
  loadUserInfo();
  renderStudentsTable();

  // Add student form submit
  document.getElementById('addStudentForm')?.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('studentName').value.trim();
    const id = document.getElementById('studentId').value.trim();
    const dept = document.getElementById('studentDept').value.trim();

    if (!name || !id || !dept) {
      showToast('Please fill in all fields.', 'error');
      return;
    }

    const students = getStudents();

    // Check for duplicate ID
    if (students.find(s => s.id === id)) {
      showToast('Student ID already exists!', 'error');
      return;
    }

    students.push({ id, name, department: dept });
    saveStudents(students);
    renderStudentsTable();
    closeModal('addStudentModal');
    showToast(`Student "${name}" added successfully!`, 'success');
    this.reset();
  });

  // Edit student form submit
  document.getElementById('editStudentForm')?.addEventListener('submit', function (e) {
    e.preventDefault();
    const originalId = document.getElementById('editOriginalId').value;
    const name = document.getElementById('editStudentName').value.trim();
    const dept = document.getElementById('editStudentDept').value.trim();

    const students = getStudents();
    const idx = students.findIndex(s => s.id === originalId);
    if (idx !== -1) {
      students[idx].name = name;
      students[idx].department = dept;
      saveStudents(students);
      renderStudentsTable();
      closeModal('editStudentModal');
      showToast('Student updated successfully!', 'success');
    }
  });
}

function renderStudentsTable() {
  const students = getStudents();
  const tbody = document.getElementById('studentsTableBody');
  if (!tbody) return;

  document.getElementById('studentCount').textContent = students.length + ' students';

  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">👤</div><p>No students found. Add your first student!</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = students.map((s, i) => `
    <tr>
      <td><span style="font-family:'Space Mono',monospace;font-size:12px;color:var(--text-muted)">${s.id}</span></td>
      <td><strong>${s.name}</strong></td>
      <td><span class="badge badge-dept">${s.department}</span></td>
      <td><span style="font-size:13px;color:var(--text-muted)">${i + 1}</span></td>
      <td>
        <div class="flex gap-2">
          <button class="btn btn-edit" onclick="openEditModal('${s.id}')">✏️ Edit</button>
          <button class="btn btn-danger" onclick="deleteStudent('${s.id}')">🗑 Delete</button>
        </div>
      </td>
    </tr>`).join('');
}

function openEditModal(id) {
  const students = getStudents();
  const s = students.find(st => st.id === id);
  if (!s) return;

  document.getElementById('editOriginalId').value = s.id;
  document.getElementById('editStudentName').value = s.name;
  document.getElementById('editStudentDept').value = s.department;
  document.getElementById('editStudentIdDisplay').textContent = s.id;
  openModal('editStudentModal');
}

function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student? Their attendance records will remain.')) return;

  let students = getStudents();
  const s = students.find(st => st.id === id);
  students = students.filter(st => st.id !== id);
  saveStudents(students);
  renderStudentsTable();
  showToast(`Student "${s?.name}" deleted.`, 'info');
}

// ============================================
// MODAL HELPERS
// ============================================
function openModal(id) {
  document.getElementById(id)?.classList.add('active');
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('active');
}

// Close modal when clicking overlay background
document.addEventListener('click', function (e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// ============================================
// ATTENDANCE PAGE
// ============================================
function initAttendancePage() {
  if (!requireAuth()) return;
  setActiveNav();
  setDateBadge();
  loadUserInfo();

  // Set default date to today
  const dateInput = document.getElementById('attendanceDate');
  if (dateInput) {
    dateInput.value = todayStr();
    dateInput.addEventListener('change', renderAttendanceTable);
  }

  renderAttendanceTable();
}

function renderAttendanceTable() {
  const students = getStudents();
  const attendance = getAttendance();
  const date = document.getElementById('attendanceDate')?.value || todayStr();
  const tbody = document.getElementById('attendanceTableBody');
  if (!tbody) return;

  document.getElementById('attendanceDateDisplay').textContent = formatDate(date);

  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">📋</div><p>No students added yet. <a href="students.html" style="color:var(--accent)">Add students first.</a></p></div></td></tr>`;
    return;
  }

  const record = attendance[date] || {};

  tbody.innerHTML = students.map(s => {
    const status = record[s.id] || '';
    return `
      <tr>
        <td><span style="font-family:'Space Mono',monospace;font-size:12px;color:var(--text-muted)">${s.id}</span></td>
        <td><strong>${s.name}</strong></td>
        <td><span class="badge badge-dept">${s.department}</span></td>
        <td>
          <select class="status-select ${status.toLowerCase()}" data-id="${s.id}" onchange="updateAttendanceStatus(this, '${date}')">
            <option value="" ${status === '' ? 'selected' : ''}>-- Select --</option>
            <option value="Present" ${status === 'Present' ? 'selected' : ''}>✅ Present</option>
            <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>❌ Absent</option>
          </select>
        </td>
      </tr>`;
  }).join('');
}

function updateAttendanceStatus(selectEl, date) {
  const id = selectEl.dataset.id;
  const status = selectEl.value;

  // Update style
  selectEl.className = `status-select ${status.toLowerCase()}`;

  const attendance = getAttendance();
  if (!attendance[date]) attendance[date] = {};

  if (status) {
    attendance[date][id] = status;
  } else {
    delete attendance[date][id];
  }

  saveAttendance(attendance);
}

function markAllPresent() {
  const date = document.getElementById('attendanceDate')?.value || todayStr();
  const students = getStudents();
  const attendance = getAttendance();
  if (!attendance[date]) attendance[date] = {};
  students.forEach(s => { attendance[date][s.id] = 'Present'; });
  saveAttendance(attendance);
  renderAttendanceTable();
  showToast('All students marked Present!', 'success');
}

function markAllAbsent() {
  const date = document.getElementById('attendanceDate')?.value || todayStr();
  const students = getStudents();
  const attendance = getAttendance();
  if (!attendance[date]) attendance[date] = {};
  students.forEach(s => { attendance[date][s.id] = 'Absent'; });
  saveAttendance(attendance);
  renderAttendanceTable();
  showToast('All students marked Absent.', 'info');
}

function saveAttendanceForDay() {
  showToast('Attendance saved successfully!', 'success');
}

// ============================================
// REPORT PAGE
// ============================================
function initReportPage() {
  if (!requireAuth()) return;
  setActiveNav();
  setDateBadge();
  loadUserInfo();

  // Set default date filter to today
  const filterDate = document.getElementById('filterDate');
  if (filterDate) {
    filterDate.value = todayStr();
  }

  // Populate student filter dropdown
  const filterStudent = document.getElementById('filterStudent');
  if (filterStudent) {
    const students = getStudents();
    filterStudent.innerHTML = `<option value="">All Students</option>` +
      students.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
  }

  renderReport();
}

function renderReport() {
  const students = getStudents();
  const attendance = getAttendance();
  const filterDate = document.getElementById('filterDate')?.value || '';
  const filterStudent = document.getElementById('filterStudent')?.value || '';
  const tbody = document.getElementById('reportTableBody');
  if (!tbody) return;

  // Build rows
  let rows = [];

  // Get all dates sorted descending
  let dates = Object.keys(attendance).sort((a, b) => b.localeCompare(a));
  if (filterDate) dates = dates.filter(d => d === filterDate);

  dates.forEach(date => {
    const record = attendance[date];
    students.forEach(s => {
      if (filterStudent && s.id !== filterStudent) return;
      const status = record[s.id];
      if (!status) return; // skip not-marked
      rows.push({ date, student: s, status });
    });
  });

  // Update summary
  const totalPresent = rows.filter(r => r.status === 'Present').length;
  const totalAbsent = rows.filter(r => r.status === 'Absent').length;
  document.getElementById('reportTotalRecords').textContent = rows.length;
  document.getElementById('reportPresent').textContent = totalPresent;
  document.getElementById('reportAbsent').textContent = totalAbsent;

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">📊</div><p>No attendance records found for the selected filters.</p></div></td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td><span style="font-family:'Space Mono',monospace;font-size:12px">${formatDate(r.date)}</span></td>
      <td><span style="font-family:'Space Mono',monospace;font-size:12px;color:var(--text-muted)">${r.student.id}</span></td>
      <td><strong>${r.student.name}</strong></td>
      <td><span class="badge badge-dept">${r.student.department}</span></td>
      <td><span class="badge ${r.status === 'Present' ? 'badge-present' : 'badge-absent'}">${r.status}</span></td>
    </tr>`).join('');
}

// ============================================
// SEED DEMO DATA (first time setup)
// ============================================
function seedDemoData() {
  if (getStudents().length > 0) return; // Already has data

  const demoStudents = [
    { id: 'S001', name: 'Alice Johnson', department: 'Computer Science' },
    { id: 'S002', name: 'Bob Martinez', department: 'Mathematics' },
    { id: 'S003', name: 'Carol Lee', department: 'Physics' },
    { id: 'S004', name: 'David Kim', department: 'Computer Science' },
    { id: 'S005', name: 'Emma Wilson', department: 'Chemistry' },
  ];
  saveStudents(demoStudents);

  // Seed some attendance
  const today = todayStr();
  const att = {
    [today]: {
      'S001': 'Present', 'S002': 'Present', 'S003': 'Absent',
      'S004': 'Present', 'S005': 'Present'
    }
  };
  saveAttendance(att);
}

// Run seed on every page load
seedDemoData();
