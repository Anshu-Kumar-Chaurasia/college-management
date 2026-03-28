#!/bin/bash

echo "============================================"
echo "  EduManage Pro — College Management System"
echo "============================================"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is not installed. Please install Node.js v16+ from https://nodejs.org"
  exit 1
fi

echo "✅ Node.js $(node -v) detected"
echo ""

# Install backend deps
echo "📦 Installing backend dependencies..."
cd backend && npm install --silent
if [ $? -ne 0 ]; then echo "❌ Backend install failed"; exit 1; fi

# Install frontend deps
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install --silent
if [ $? -ne 0 ]; then echo "❌ Frontend install failed"; exit 1; fi

# Init DB
echo "🗄️  Initializing database..."
cd ../backend && node initDb.js
if [ $? -ne 0 ]; then echo "❌ Database init failed"; exit 1; fi

echo ""
echo "🚀 Starting servers..."
echo ""
echo "  Backend  → http://localhost:5000"
echo "  Frontend → http://localhost:3000"
echo ""
echo "  Demo logins:"
echo "    Admin:   admin@college.edu   / admin123"
echo "    Staff:   rajesh@college.edu  / staff123"
echo "    Student: amit@college.edu    / student123"
echo ""
echo "Press Ctrl+C to stop all servers."
echo ""

# Start backend in background
npm run dev &
BACKEND_PID=$!

# Start frontend
cd ../frontend && npm start &
FRONTEND_PID=$!

# Wait and cleanup
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo ''; echo 'Servers stopped.'" EXIT
wait
