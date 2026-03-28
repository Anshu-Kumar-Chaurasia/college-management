const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/student/dashboard
router.get('/dashboard', auth(['student']), (req, res) => {
  try {
    const student = db.prepare(`SELECT s.*, u.name, u.email, u.phone, u.avatar, d.name as dept_name FROM students s JOIN users u ON s.user_id = u.id LEFT JOIN departments d ON s.department_id = d.id WHERE s.user_id = ?`).get(req.user.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const enrollments = db.prepare(`SELECT e.*, c.name as course_name, c.code, c.credits FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE e.student_id = ?`).all(student.id);
    const totalAttendance = db.prepare('SELECT COUNT(*) as total, SUM(CASE WHEN status = "present" THEN 1 ELSE 0 END) as present FROM attendance WHERE student_id = ?').get(student.id);
    const pendingFees = db.prepare('SELECT SUM(amount) as total FROM fees WHERE student_id = ? AND status = "pending"').get(student.id);
    const pendingAssignments = db.prepare(`SELECT COUNT(*) as count FROM assignments a JOIN enrollments e ON a.course_id = e.course_id WHERE e.student_id = ? AND a.id NOT IN (SELECT assignment_id FROM submissions WHERE student_id = ?)`).get(student.id, student.id);
    const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 5').all(req.user.id);
    const announcements = db.prepare('SELECT a.*, u.name as author FROM announcements a JOIN users u ON a.created_by = u.id WHERE a.target_role IN ("all","student") ORDER BY a.created_at DESC LIMIT 5').all();
    const upcomingEvents = db.prepare("SELECT * FROM events WHERE event_date >= date('now') ORDER BY event_date ASC LIMIT 5").all();

    res.json({ student, enrollments, attendanceStats: totalAttendance, pendingFees: pendingFees?.total || 0, pendingAssignments: pendingAssignments?.count || 0, notifications, announcements, upcomingEvents });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/student/courses
router.get('/courses', auth(['student']), (req, res) => {
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  const courses = db.prepare(`SELECT c.*, d.name as dept_name, e.grade, e.status as enrollment_status FROM courses c JOIN enrollments e ON c.id = e.course_id JOIN departments d ON c.department_id = d.id WHERE e.student_id = ?`).all(student.id);
  res.json(courses);
});

// GET /api/student/attendance
router.get('/attendance', auth(['student']), (req, res) => {
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  const attendance = db.prepare(`SELECT a.*, c.name as course_name, c.code FROM attendance a JOIN courses c ON a.course_id = c.id WHERE a.student_id = ? ORDER BY a.date DESC`).all(student.id);
  const summary = db.prepare(`SELECT c.name, c.code, COUNT(*) as total, SUM(CASE WHEN a.status='present' THEN 1 ELSE 0 END) as present FROM attendance a JOIN courses c ON a.course_id = c.id WHERE a.student_id = ? GROUP BY a.course_id`).all(student.id);
  res.json({ records: attendance, summary });
});

// GET /api/student/assignments
router.get('/assignments', auth(['student']), (req, res) => {
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  const assignments = db.prepare(`SELECT a.*, c.name as course_name, c.code, sub.id as submission_id, sub.submitted_at, sub.marks_obtained, sub.status as submission_status, sub.feedback FROM assignments a JOIN courses c ON a.course_id = c.id JOIN enrollments e ON c.id = e.course_id LEFT JOIN submissions sub ON a.id = sub.assignment_id AND sub.student_id = ? WHERE e.student_id = ? ORDER BY a.due_date ASC`).all(student.id, student.id);
  res.json(assignments);
});

// POST /api/student/assignments/:id/submit
router.post('/assignments/:id/submit', auth(['student']), (req, res) => {
  try {
    const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
    const { submission_text } = req.body;
    const existing = db.prepare('SELECT id FROM submissions WHERE assignment_id = ? AND student_id = ?').get(req.params.id, student.id);
    if (existing) return res.status(409).json({ message: 'Already submitted' });
    db.prepare('INSERT INTO submissions (assignment_id, student_id, submission_text) VALUES (?, ?, ?)').run(req.params.id, student.id, submission_text);
    res.json({ message: 'Assignment submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/student/fees
router.get('/fees', auth(['student']), (req, res) => {
  const student = db.prepare('SELECT id FROM students WHERE user_id = ?').get(req.user.id);
  const fees = db.prepare('SELECT * FROM fees WHERE student_id = ? ORDER BY created_at DESC').all(student.id);
  res.json(fees);
});

// GET /api/student/timetable
router.get('/timetable', auth(['student']), (req, res) => {
  const student = db.prepare('SELECT * FROM students WHERE user_id = ?').get(req.user.id);
  const timetable = db.prepare(`SELECT t.*, c.name as course_name, c.code, u.name as teacher_name FROM timetable t JOIN courses c ON t.course_id = c.id LEFT JOIN staff st ON t.staff_id = st.id LEFT JOIN users u ON st.user_id = u.id WHERE c.department_id = ? AND c.semester = ? ORDER BY CASE t.day_of_week WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3 WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 ELSE 6 END, t.start_time`).all(student.department_id, student.semester);
  res.json(timetable);
});

// GET /api/student/profile
router.get('/profile', auth(['student']), (req, res) => {
  const data = db.prepare(`SELECT s.*, u.name, u.email, u.phone, u.address, u.avatar, d.name as dept_name FROM students s JOIN users u ON s.user_id = u.id LEFT JOIN departments d ON s.department_id = d.id WHERE s.user_id = ?`).get(req.user.id);
  res.json(data);
});

module.exports = router;
