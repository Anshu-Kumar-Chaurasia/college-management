# 🎓 EduManage Pro — College Management System

A full-stack College Management System built with **React**, **Node.js/Express**, and **SQLite**. Features three separate portals for Students, Faculty/Staff, and Administrators.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v16 or higher
- **npm** v8 or higher

### 1. Install Dependencies

```bash
# From the root college-management/ directory:
npm run install:all
```

Or install separately:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Initialize the Database

```bash
npm run init-db
```

This creates the SQLite database at `backend/database/college.db` and seeds it with demo data.

### 3. Start the Backend

```bash
npm run dev:backend
# Server runs on http://localhost:5000
```

### 4. Start the Frontend (in a new terminal)

```bash
npm run dev:frontend
# App runs on http://localhost:3000
```

### 5. Open in Browser

Navigate to **http://localhost:3000**

---

## 🔑 Demo Login Credentials

| Role          | Email                  | Password     |
|---------------|------------------------|--------------|
| 👨‍💼 Admin      | admin@college.edu      | admin123     |
| 👨‍🏫 Faculty    | rajesh@college.edu     | staff123     |
| 🎓 Student     | amit@college.edu       | student123   |

> **Tip:** On the login page, click "Fill Demo Credentials" button to auto-fill for the selected role.

---

## 📁 Project Structure

```
college-management/
├── backend/
│   ├── config/
│   │   └── db.js              # SQLite database connection
│   ├── database/
│   │   └── college.db         # SQLite database (auto-created)
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js            # Login, signup, profile
│   │   ├── student.js         # Student-specific APIs
│   │   ├── staff.js           # Staff/Faculty APIs
│   │   ├── admin.js           # Admin management APIs
│   │   └── shared.js          # Shared APIs (notifications, events)
│   ├── .env                   # Environment variables
│   ├── .env.example           # Environment template
│   ├── initDb.js              # Database schema + seed data
│   ├── server.js              # Express app entry point
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.js         # Role-aware navigation sidebar
│   │   │   └── DashboardLayout.js # Topbar + layout wrapper
│   │   ├── context/
│   │   │   └── AuthContext.js     # Auth state management
│   │   ├── pages/
│   │   │   ├── AuthPage.js        # Login / Signup
│   │   │   ├── student/           # Student portal pages
│   │   │   ├── staff/             # Staff portal pages
│   │   │   ├── admin/             # Admin portal pages
│   │   │   └── shared/            # Shared pages (profile, events)
│   │   ├── styles/
│   │   │   └── global.css         # Global dark theme design system
│   │   ├── utils/
│   │   │   └── api.js             # Axios instance with JWT interceptor
│   │   ├── App.js                 # Routes + role-based guards
│   │   └── index.js
│   ├── .env
│   └── package.json
│
├── package.json                   # Root scripts
└── README.md
```

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Recharts |
| Backend    | Node.js, Express.js                 |
| Database   | SQLite (via better-sqlite3)         |
| Auth       | JWT (jsonwebtoken + bcryptjs)       |
| Styling    | Custom CSS design system (dark UI)  |
| Charts     | Recharts                            |
| Fonts      | Sora + JetBrains Mono (Google)      |

---

## 👩‍🎓 Student Portal Features

- **Dashboard** — Enrollment overview, attendance %, pending fees & assignments, notifications, announcements, upcoming events
- **My Courses** — All enrolled courses with grades and credits
- **Attendance** — Per-course attendance % with progress bars and detailed records
- **Assignments** — View pending/submitted assignments; submit answers inline
- **Fees** — Complete fee history with payment status and transaction IDs
- **Timetable** — Weekly class schedule with room and teacher info
- **Announcements** — College-wide and targeted announcements
- **Events** — Upcoming and past college events
- **Profile** — Edit personal info and change password

---

## 👨‍🏫 Faculty / Staff Portal Features

- **Dashboard** — Course overview, student count, pending grading, notifications
- **Courses** — Courses in their department with enrollment counts
- **My Students** — Searchable list of students in their department
- **Assignments** — Create assignments, view submissions, grade with marks + feedback
- **Attendance** — Mark attendance per course per date (click to toggle present/absent/late)
- **Announcements** — View all + post new announcements targeted to students
- **Events** — View college events
- **Profile** — Edit info and change password

---

## 🏛️ Administrator Portal Features

- **Dashboard** — Full college stats, department chart, fee collection summary, recent registrations
- **Students** — View all students, edit details (department, semester, batch), deactivate accounts
- **Staff** — View all staff, edit department/designation/salary
- **Departments** — Create/view/delete departments with student & staff counts
- **Courses** — Create/view/delete courses assigned to departments
- **Fees** — Create fee records, mark payments as paid, track collection
- **Announcements** — Post announcements with priority and target audience
- **Events** — Create/delete events (cultural, sports, placement, general)
- **Reports** — Attendance analytics by course + fee collection charts and tables

---

## 🗄️ Database Schema

The SQLite database includes these tables:

| Table          | Description                         |
|----------------|-------------------------------------|
| `users`        | All users (student/staff/admin)     |
| `students`     | Extended student profile            |
| `staff`        | Extended staff profile              |
| `departments`  | College departments                 |
| `courses`      | Courses offered                     |
| `enrollments`  | Student-course enrollments + grades |
| `attendance`   | Daily attendance records            |
| `assignments`  | Assignment definitions              |
| `submissions`  | Student assignment submissions      |
| `fees`         | Fee records and payment status      |
| `timetable`    | Weekly class schedule               |
| `announcements`| Notices and bulletins               |
| `events`       | College events                      |
| `notifications`| Per-user notification inbox         |

---

## 🔒 API Endpoints

### Auth
| Method | Endpoint                    | Description           |
|--------|-----------------------------|-----------------------|
| POST   | /api/auth/signup            | Register new user     |
| POST   | /api/auth/login             | Login                 |
| GET    | /api/auth/me                | Get current user      |
| PUT    | /api/auth/profile           | Update profile        |
| PUT    | /api/auth/change-password   | Change password       |

### Student (requires student JWT)
| Method | Endpoint                              | Description          |
|--------|---------------------------------------|----------------------|
| GET    | /api/student/dashboard                | Dashboard data       |
| GET    | /api/student/courses                  | Enrolled courses     |
| GET    | /api/student/attendance               | Attendance records   |
| GET    | /api/student/assignments              | Assignments          |
| POST   | /api/student/assignments/:id/submit   | Submit assignment    |
| GET    | /api/student/fees                     | Fee records          |
| GET    | /api/student/timetable                | Timetable            |

### Staff (requires staff JWT)
| Method | Endpoint                                | Description          |
|--------|-----------------------------------------|----------------------|
| GET    | /api/staff/dashboard                    | Dashboard data       |
| GET    | /api/staff/courses                      | Department courses   |
| GET    | /api/staff/students                     | Department students  |
| GET    | /api/staff/assignments                  | My assignments       |
| POST   | /api/staff/assignments                  | Create assignment    |
| GET    | /api/staff/assignments/:id/submissions  | View submissions     |
| PUT    | /api/staff/submissions/:id/grade        | Grade submission     |
| GET    | /api/staff/attendance/:courseId         | Get attendance       |
| POST   | /api/staff/attendance                   | Save attendance      |
| POST   | /api/staff/announcements                | Post announcement    |

### Admin (requires admin JWT)
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/admin/dashboard        | Full stats               |
| GET/PUT/DELETE | /api/admin/students/:id | Student management  |
| GET/PUT | /api/admin/staff/:id       | Staff management         |
| GET/POST/PUT/DELETE | /api/admin/departments/:id | Departments    |
| GET/POST/DELETE | /api/admin/courses/:id  | Courses              |
| GET/POST | /api/admin/fees            | Fee management           |
| PUT    | /api/admin/fees/:id/pay     | Mark fee as paid         |
| GET/POST/DELETE | /api/admin/announcements/:id | Announcements  |
| GET/POST/DELETE | /api/admin/events/:id    | Events               |
| GET    | /api/admin/reports/attendance | Attendance report      |
| GET    | /api/admin/reports/fees     | Fee report               |

---

## ⚙️ Configuration

### Backend `.env`
```env
PORT=5000
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
DB_PATH=./database/college.db
```

### Frontend `.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🔧 Troubleshooting

**Port already in use?**
```bash
# Change PORT in backend/.env
PORT=5001
# Update frontend/.env
REACT_APP_API_URL=http://localhost:5001/api
```

**Database reset?**
```bash
rm backend/database/college.db
npm run init-db
```

**CORS errors?**
Make sure the frontend URL (default `http://localhost:3000`) is listed in the CORS origins in `backend/server.js`.

---

## 📄 License

MIT License — free to use and modify for educational purposes.
