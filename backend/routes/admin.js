const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/admin/dashboard
router.get('/dashboard', auth(['admin']), (req, res) => {
  try {
    const totalStudents = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "student"').get();
    const totalStaff = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "staff"').get();
    const totalCourses = db.prepare('SELECT COUNT(*) as count FROM courses').get();
    const totalDepts = db.prepare('SELECT COUNT(*) as count FROM departments').get();
    const pendingFees = db.prepare('SELECT SUM(amount) as total, COUNT(*) as count FROM fees WHERE status = "pending"').get();
    const recentStudents = db.prepare(`SELECT u.name, u.email, u.created_at, s.roll_number, d.name as dept FROM users u JOIN students s ON u.id = s.user_id LEFT JOIN departments d ON s.department_id = d.id ORDER BY u.created_at DESC LIMIT 5`).all();
    const deptStats = db.prepare(`SELECT d.name, COUNT(s.id) as student_count FROM departments d LEFT JOIN students s ON d.id = s.department_id GROUP BY d.id`).all();
    const announcements = db.prepare('SELECT a.*, u.name as author FROM announcements a JOIN users u ON a.created_by = u.id ORDER BY a.created_at DESC LIMIT 5').all();
    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(req.user.id);
    const feeStats = db.prepare('SELECT status, SUM(amount) as total, COUNT(*) as count FROM fees GROUP BY status').all();
    const upcomingEvents = db.prepare("SELECT * FROM events WHERE event_date >= date('now') ORDER BY event_date ASC LIMIT 5").all();
    const monthlyRegistrations = db.prepare(`SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count FROM users WHERE role='student' GROUP BY month ORDER BY month DESC LIMIT 6`).all();

    res.json({ totalStudents: totalStudents.count, totalStaff: totalStaff.count, totalCourses: totalCourses.count, totalDepts: totalDepts.count, pendingFees, recentStudents, deptStats, announcements, notifications, feeStats, upcomingEvents, monthlyRegistrations });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// --- STUDENTS ---
router.get('/students', auth(['admin']), (req, res) => {
  const students = db.prepare(`SELECT u.id, u.name, u.email, u.phone, u.created_at, u.is_active, s.roll_number, s.semester, s.year, s.batch, d.name as dept_name FROM users u JOIN students s ON u.id = s.user_id LEFT JOIN departments d ON s.department_id = d.id ORDER BY u.created_at DESC`).all();
  res.json(students);
});

router.get('/students/:id', auth(['admin']), (req, res) => {
  const student = db.prepare(`SELECT u.*, s.*, d.name as dept_name FROM users u JOIN students s ON u.id = s.user_id LEFT JOIN departments d ON s.department_id = d.id WHERE u.id = ?`).get(req.params.id);
  if (!student) return res.status(404).json({ message: 'Not found' });
  const fees = db.prepare('SELECT * FROM fees WHERE student_id = ?').all(student.id);
  const enrollments = db.prepare(`SELECT e.*, c.name as course_name FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.student_id = ?`).all(student.id);
  res.json({ ...student, fees, enrollments });
});

router.put('/students/:id', auth(['admin']), (req, res) => {
  const { name, phone, address, department_id, semester, year, batch } = req.body;
  db.prepare('UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?').run(name, phone, address, req.params.id);
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.params.id);
  if (student) db.prepare('UPDATE students SET department_id = ?, semester = ?, year = ?, batch = ? WHERE user_id = ?').run(department_id, semester, year, batch, req.params.id);
  res.json({ message: 'Student updated' });
});

router.delete('/students/:id', auth(['admin']), (req, res) => {
  db.prepare('UPDATE users SET is_active = 0 WHERE id = ?').run(req.params.id);
  res.json({ message: 'Student deactivated' });
});

// --- STAFF ---
router.get('/staff', auth(['admin']), (req, res) => {
  const staff = db.prepare(`SELECT u.id, u.name, u.email, u.phone, u.created_at, u.is_active, s.employee_id, s.designation, s.salary, d.name as dept_name FROM users u JOIN staff s ON u.id = s.user_id LEFT JOIN departments d ON s.department_id = d.id ORDER BY u.created_at DESC`).all();
  res.json(staff);
});

router.put('/staff/:id', auth(['admin']), (req, res) => {
  const { name, phone, address, department_id, designation, salary } = req.body;
  db.prepare('UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?').run(name, phone, address, req.params.id);
  db.prepare('UPDATE staff SET department_id = ?, designation = ?, salary = ? WHERE user_id = ?').run(department_id, designation, salary, req.params.id);
  res.json({ message: 'Staff updated' });
});

// --- DEPARTMENTS ---
router.get('/departments', auth(['admin']), (req, res) => {
  const depts = db.prepare(`SELECT d.*, COUNT(s.id) as student_count, COUNT(st.id) as staff_count FROM departments d LEFT JOIN students s ON d.id = s.department_id LEFT JOIN staff st ON d.id = st.department_id GROUP BY d.id`).all();
  res.json(depts);
});

router.post('/departments', auth(['admin']), (req, res) => {
  const { name, code, description } = req.body;
  try {
    const result = db.prepare('INSERT INTO departments (name, code, description) VALUES (?, ?, ?)').run(name, code, description);
    res.status(201).json({ message: 'Department created', id: result.lastInsertRowid });
  } catch (err) {
    res.status(409).json({ message: 'Department code already exists' });
  }
});

router.put('/departments/:id', auth(['admin']), (req, res) => {
  const { name, description } = req.body;
  db.prepare('UPDATE departments SET name = ?, description = ? WHERE id = ?').run(name, description, req.params.id);
  res.json({ message: 'Department updated' });
});

router.delete('/departments/:id', auth(['admin']), (req, res) => {
  db.prepare('DELETE FROM departments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Department deleted' });
});

// --- COURSES ---
router.get('/courses', auth(['admin']), (req, res) => {
  const courses = db.prepare(`SELECT c.*, d.name as dept_name, COUNT(e.id) as enrollment_count FROM courses c JOIN departments d ON c.department_id = d.id LEFT JOIN enrollments e ON c.id = e.course_id GROUP BY c.id`).all();
  res.json(courses);
});

router.post('/courses', auth(['admin']), (req, res) => {
  const { name, code, department_id, credits, description, semester, year } = req.body;
  try {
    const result = db.prepare('INSERT INTO courses (name, code, department_id, credits, description, semester, year) VALUES (?, ?, ?, ?, ?, ?, ?)').run(name, code, department_id, credits, description, semester, year);
    res.status(201).json({ message: 'Course created', id: result.lastInsertRowid });
  } catch (err) {
    res.status(409).json({ message: 'Course code already exists' });
  }
});

router.delete('/courses/:id', auth(['admin']), (req, res) => {
  db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
  res.json({ message: 'Course deleted' });
});

// --- FEES ---
router.get('/fees', auth(['admin']), (req, res) => {
  const fees = db.prepare(`SELECT f.*, u.name as student_name, s.roll_number FROM fees f JOIN students s ON f.student_id = s.id JOIN users u ON s.user_id = u.id ORDER BY f.created_at DESC`).all();
  res.json(fees);
});

router.post('/fees', auth(['admin']), (req, res) => {
  const { student_id, amount, fee_type, semester, due_date } = req.body;
  const result = db.prepare('INSERT INTO fees (student_id, amount, fee_type, semester, due_date) VALUES (?, ?, ?, ?, ?)').run(student_id, amount, fee_type, semester, due_date);
  res.status(201).json({ message: 'Fee record created', id: result.lastInsertRowid });
});

router.put('/fees/:id/pay', auth(['admin']), (req, res) => {
  const txnId = 'TXN' + Date.now();
  db.prepare('UPDATE fees SET status = "paid", paid_date = date("now"), transaction_id = ? WHERE id = ?').run(txnId, req.params.id);
  res.json({ message: 'Fee marked as paid', transaction_id: txnId });
});

// --- ANNOUNCEMENTS ---
router.get('/announcements', auth(['admin']), (req, res) => {
  const announcements = db.prepare('SELECT a.*, u.name as author FROM announcements a JOIN users u ON a.created_by = u.id ORDER BY a.created_at DESC').all();
  res.json(announcements);
});

router.post('/announcements', auth(['admin']), (req, res) => {
  const { title, content, target_role, priority } = req.body;
  const result = db.prepare('INSERT INTO announcements (title, content, created_by, target_role, priority) VALUES (?, ?, ?, ?, ?)').run(title, content, req.user.id, target_role, priority || 'normal');
  res.status(201).json({ message: 'Announcement created', id: result.lastInsertRowid });
});

router.delete('/announcements/:id', auth(['admin']), (req, res) => {
  db.prepare('DELETE FROM announcements WHERE id = ?').run(req.params.id);
  res.json({ message: 'Announcement deleted' });
});

// --- EVENTS ---
router.get('/events', auth(['admin']), (req, res) => {
  const events = db.prepare('SELECT e.*, u.name as created_by_name FROM events e LEFT JOIN users u ON e.created_by = u.id ORDER BY e.event_date DESC').all();
  res.json(events);
});

router.post('/events', auth(['admin']), (req, res) => {
  const { title, description, event_date, location, type } = req.body;
  const result = db.prepare('INSERT INTO events (title, description, event_date, location, type, created_by) VALUES (?, ?, ?, ?, ?, ?)').run(title, description, event_date, location, type, req.user.id);
  res.status(201).json({ message: 'Event created', id: result.lastInsertRowid });
});

router.delete('/events/:id', auth(['admin']), (req, res) => {
  db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
  res.json({ message: 'Event deleted' });
});

// --- REPORTS ---
router.get('/reports/attendance', auth(['admin']), (req, res) => {
  const data = db.prepare(`SELECT d.name as dept, c.name as course, COUNT(*) as total_records, SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) as present_count FROM attendance a JOIN courses c ON a.course_id = c.id JOIN departments d ON c.department_id = d.id GROUP BY c.id`).all();
  res.json(data);
});

router.get('/reports/fees', auth(['admin']), (req, res) => {
  const data = db.prepare(`SELECT fee_type, status, SUM(amount) as total, COUNT(*) as count FROM fees GROUP BY fee_type, status`).all();
  res.json(data);
});

// GET /api/admin/notifications
router.get('/notifications', auth(['admin']), (req, res) => {
  const notifs = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(notifs);
});

router.put('/notifications/:id/read', auth(['admin', 'staff', 'student']), (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
  res.json({ message: 'Marked as read' });
});

// GET all users (for admin)
router.get('/users', auth(['admin']), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, phone, is_active, created_at FROM users ORDER BY created_at DESC').all();
  res.json(users);
});

module.exports = router;
