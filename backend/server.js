const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/student', require('./routes/student'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/shared', require('./routes/shared'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'College Management API is running', timestamp: new Date().toISOString() });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 College Management API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`\n🔑 Environment check:`);
  console.log(`   JWT_SECRET:    ${process.env.JWT_SECRET ? '✅ Set' : '⚠️  Not set (using fallback)'}`);
  console.log(`   DB_PATH:       ${process.env.DB_PATH || './database/college.db'}`);
  console.log(`   PORT:          ${PORT}`);

  // Verify DB is accessible
  try {
    const db = require('./config/db');
    const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get();
    console.log(`   Database:      ✅ Connected (${userCount.c} users)`);
  } catch (e) {
    console.log(`   Database:      ❌ ERROR - ${e.message}`);
    console.log(`   👉 Run: node initDb.js`);
  }
  console.log('');
});

module.exports = app;
