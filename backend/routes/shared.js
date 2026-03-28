const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/shared/notifications
router.get('/notifications', auth(), (req, res) => {
  const notifs = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(req.user.id);
  res.json(notifs);
});

router.put('/notifications/:id/read', auth(), (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ message: 'Marked as read' });
});

router.put('/notifications/read-all', auth(), (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.id);
  res.json({ message: 'All marked as read' });
});

// GET /api/shared/announcements
router.get('/announcements', auth(), (req, res) => {
  const role = req.user.role;
  const announcements = db.prepare(`SELECT a.*, u.name as author FROM announcements a JOIN users u ON a.created_by = u.id WHERE a.target_role = 'all' OR a.target_role = ? ORDER BY a.created_at DESC`).all(role);
  res.json(announcements);
});

// GET /api/shared/events
router.get('/events', auth(), (req, res) => {
  const events = db.prepare("SELECT * FROM events ORDER BY event_date DESC").all();
  res.json(events);
});

// GET /api/shared/departments
router.get('/departments', auth(), (req, res) => {
  const depts = db.prepare('SELECT * FROM departments ORDER BY name').all();
  res.json(depts);
});

module.exports = router;
