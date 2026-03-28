@echo off
echo ============================================
echo   EduManage Pro - College Management System
echo ============================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo Please install from https://nodejs.org
    pause
    exit /b 1
)

echo [1/4] Installing backend dependencies...
cd backend
call npm install --silent
if %errorlevel% neq 0 (echo [ERROR] Backend install failed & pause & exit /b 1)

echo [2/4] Installing frontend dependencies...
cd ..\frontend
call npm install --silent
if %errorlevel% neq 0 (echo [ERROR] Frontend install failed & pause & exit /b 1)

echo [3/4] Initializing database...
cd ..\backend
call node initDb.js
if %errorlevel% neq 0 (echo [ERROR] DB init failed & pause & exit /b 1)

echo [4/4] Starting servers...
echo.
echo   Backend  -^> http://localhost:5000
echo   Frontend -^> http://localhost:3000
echo.
echo   Demo logins:
echo     Admin:   admin@college.edu   / admin123
echo     Staff:   rajesh@college.edu  / staff123
echo     Student: amit@college.edu    / student123
echo.

start "Backend" cmd /k "npm run dev"
cd ..\frontend
start "Frontend" cmd /k "npm start"

echo Both servers started in new windows.
echo Close those windows to stop the servers.
pause
