const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/staff/dashboard
router.get('/dashboard', auth(['staff']), (req, res) => {
  try {
    const staff = db.prepare(`SELECT s.*, u.name, u.email, u.phone, u.avatar, d.name as dept_name FROM staff s JOIN users u ON s.user_id = u.id LEFT JOIN departments d ON s.department_id = d.id WHERE s.user_id = ?`).get(req.user.id);
    if (!staff) return res.status(404).json({ message: 'Staff not found' });

    const myCourses = db.prepare(`SELECT c.*, d.name as dept_name, COUNT(e.id) as student_count FROM courses c LEFT JOIN enrollments e ON c.id = e.course_id LEFT JOIN departments d ON c.department_id = d.id WHERE c.department_id = ? GROUP BY c.id`).all(staff.department_id || 0);
    const totalStudents = db.prepare('SELECT COUNT(DISTINCT e.student_id) as count FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE c.department_id = ?').get(staff.department_id || 0);
    const pendingGrading = db.prepare(`SELECT COUNT(*) as count FROM submissions sub JOIN assignments a ON sub.assignment_id = a.id JOIN courses c ON a.course_id = c.id WHERE c.department_id = ? AND sub.marks_obtained IS NULL`).get(staff.department_id || 0);
    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(req.user.id);
    const announcements = db.prepare('SELECT a.*, u.name as author FROM announcements a JOIN users u ON a.created_by = u.id WHERE a.target_role IN ("all","staff") ORDER BY a.created_at DESC LIMIT 5').all();
    const upcomingEvents = db.prepare("SELECT * FROM events WHERE event_date >= date('now') ORDER BY event_date ASC LIMIT 5").all();

    res.json({ staff, myCourses, totalStudents: totalStudents?.count || 0, pendingGrading: pendingGrading?.count || 0, notifications, announcements, upcomingEvents });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/staff/courses
router.get('/courses', auth(['staff']), (req, res) => {
  const staff = db.prepare('SELECT * FROM staff WHERE user_id = ?').get(req.user.id);
  const courses = db.prepare(`SELECT c.*, d.name as dept_name, COUNT(e.id) as student_count FROM courses c LEFT JOIN enrollments e ON c.id = e.course_id JOIN departments d ON c.department_id = d.id WHERE c.department_id = ? GROUP BY c.id`).all(staff?.department_id || 0);
  res.json(courses);
});

// GET /api/staff/students
router.get('/students', auth(['staff']), (req, res) => {
  const staff = db.prepare('SELECT * FROM staff WHERE user_id = ?').get(req.user.id);
  const students = db.prepare(`SELECT s.*, u.name, u.email, u.phone, d.name as dept_name FROM students s JOIN users u ON s.user_id = u.id LEFT JOIN departments d ON s.department_id = d.id WHERE s.department_id = ?`).all(staff?.department_id || 0);
  res.json(students);
});

// GET /api/staff/assignments
router.get('/assignments', auth(['staff']), (req, res) => {
  const assignments = db.prepare(`SELECT a.*, c.name as course_name, c.code, COUNT(sub.id) as submission_count FROM assignments a JOIN courses c ON a.course_id = c.id LEFT JOIN submissions sub ON a.id = sub.assignment_id WHERE a.created_by = ? GROUP BY a.id ORDER BY a.created_at DESC`).all(req.user.id);
  res.json(assignments);
});

// POST /api/staff/assignments
router.post('/assignments', auth(['staff']), (req, res) => {
  try {
    const { course_id, title, description, due_date, max_marks } = req.body;
    const result = db.prepare('INSERT INTO assignments (course_id, title, description, due_date, max_marks, created_by) VALUES (?, ?, ?, ?, ?, ?)').run(course_id, title, description, due_date, max_marks, req.user.id);
    
    // Notify enrolled students
    const students = db.prepare(`SELECT u.id FROM enrollments e JOIN students s ON e.student_id = s.id JOIN users u ON s.user_id = u.id WHERE e.course_id = ?`).all(course_id);
    const notifStmt = db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)');
    for (const s of students) {
      notifStmt.run(s.id, 'New Assignment Posted', `A new assignment "${title}" has been posted. Due: ${due_date}`, 'info');
    }
    res.status(201).json({ message: 'Assignment created', id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/staff/assignments/:id/submissions
router.get('/assignments/:id/submissions', auth(['staff']), (req, res) => {
  const submissions = db.prepare(`SELECT sub.*, u.name as student_name, s.roll_number FROM submissions sub JOIN students s ON sub.student_id = s.id JOIN users u ON s.user_id = u.id WHERE sub.assignment_id = ?`).all(req.params.id);
  res.json(submissions);
});

// PUT /api/staff/submissions/:id/grade
router.put('/submissions/:id/grade', auth(['staff']), (req, res) => {
  const { marks_obtained, feedback } = req.body;
  db.prepare('UPDATE submissions SET marks_obtained = ?, feedback = ?, status = "graded" WHERE id = ?').run(marks_obtained, feedback, req.params.id);
  res.json({ message: 'Grade updated' });
});

// GET /api/staff/attendance/:courseId
router.get('/attendance/:courseId', auth(['staff']), (req, res) => {
  const { date } = req.query;
  const students = db.prepare(`SELECT s.id, u.name, s.roll_number, a.status FROM students s JOIN users u ON s.user_id = u.id JOIN enrollments e ON s.id = e.student_id LEFT JOIN attendance a ON s.id = a.student_id AND a.course_id = ? AND a.date = ? WHERE e.course_id = ?`).all(req.params.courseId, date, req.params.courseId);
  res.json(students);
});

// POST /api/staff/attendance
router.post('/attendance', auth(['staff']), (req, res) => {
  try {
    const { course_id, date, attendance } = req.body;
    const stmt = db.prepare('INSERT OR REPLACE INTO attendance (student_id, course_id, date, status, marked_by) VALUES (?, ?, ?, ?, ?)');
    const insertMany = db.transaction((records) => {
      for (const r of records) stmt.run(r.student_id, course_id, date, r.status, req.user.id);
    });
    insertMany(attendance);
    res.json({ message: 'Attendance saved' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/staff/announcements
router.post('/announcements', auth(['staff']), (req, res) => {
  const { title, content, target_role } = req.body;
  const result = db.prepare('INSERT INTO announcements (title, content, created_by, target_role) VALUES (?, ?, ?, ?)').run(title, content, req.user.id, target_role || 'student');
  res.status(201).json({ message: 'Announcement posted', id: result.lastInsertRowid });
});

// GET /api/staff/profile
router.get('/profile', auth(['staff']), (req, res) => {
  const data = db.prepare(`SELECT s.*, u.name, u.email, u.phone, u.address, u.avatar, d.name as dept_name FROM staff s JOIN users u ON s.user_id = u.id LEFT JOIN departments d ON s.department_id = d.id WHERE s.user_id = ?`).get(req.user.id);
  res.json(data);
});

module.exports = router;
