const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'database');
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(path.join(dbDir, 'college.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const initSQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT CHECK(role IN ('student','staff','admin')) NOT NULL,
  avatar TEXT,
  phone TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  hod_id INTEGER,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hod_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  department_id INTEGER NOT NULL,
  credits INTEGER DEFAULT 3,
  description TEXT,
  semester INTEGER,
  year INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  roll_number TEXT UNIQUE NOT NULL,
  department_id INTEGER,
  semester INTEGER DEFAULT 1,
  year INTEGER DEFAULT 1,
  batch TEXT,
  dob TEXT,
  blood_group TEXT,
  guardian_name TEXT,
  guardian_phone TEXT,
  admission_date TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  employee_id TEXT UNIQUE NOT NULL,
  department_id INTEGER,
  designation TEXT,
  qualification TEXT,
  experience INTEGER DEFAULT 0,
  joining_date TEXT,
  salary REAL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE IF NOT EXISTS enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  grade TEXT,
  status TEXT DEFAULT 'active',
  UNIQUE(student_id, course_id),
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  course_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  status TEXT CHECK(status IN ('present','absent','late')) DEFAULT 'present',
  marked_by INTEGER,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (marked_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS assignments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TEXT,
  max_marks INTEGER DEFAULT 100,
  created_by INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assignment_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  submission_text TEXT,
  file_path TEXT,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  marks_obtained REAL,
  feedback TEXT,
  status TEXT DEFAULT 'submitted',
  FOREIGN KEY (assignment_id) REFERENCES assignments(id),
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_by INTEGER NOT NULL,
  target_role TEXT DEFAULT 'all',
  department_id INTEGER,
  priority TEXT DEFAULT 'normal',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  event_date TEXT NOT NULL,
  location TEXT,
  type TEXT DEFAULT 'general',
  created_by INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS fees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  amount REAL NOT NULL,
  fee_type TEXT NOT NULL,
  semester INTEGER,
  due_date TEXT,
  paid_date TEXT,
  status TEXT DEFAULT 'pending',
  transaction_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS timetable (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL,
  staff_id INTEGER,
  day_of_week TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  room TEXT,
  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (staff_id) REFERENCES staff(id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  is_read INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
`;

db.exec(initSQL);

// Seed data
const seedData = () => {
  const existingAdmin = db.prepare('SELECT id FROM users WHERE role = ?').get('admin');
  if (existingAdmin) { console.log('DB already seeded.'); return; }

  const hash = (pwd) => bcrypt.hashSync(pwd, 10);

  // Insert admin
  const adminInsert = db.prepare('INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)');
  const admin = adminInsert.run('Super Admin', 'admin@college.edu', hash('admin123'), 'admin', '9999999999');

  // Departments
  const deptInsert = db.prepare('INSERT INTO departments (name, code, description) VALUES (?, ?, ?)');
  const csDept = deptInsert.run('Computer Science', 'CS', 'Department of Computer Science & Engineering');
  const mathDept = deptInsert.run('Mathematics', 'MATH', 'Department of Mathematics');
  const physDept = deptInsert.run('Physics', 'PHY', 'Department of Physics');
  const elecDept = deptInsert.run('Electronics', 'ECE', 'Department of Electronics & Communication');

  // Staff
  const userInsert = db.prepare('INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)');
  const staffInsert = db.prepare('INSERT INTO staff (user_id, employee_id, department_id, designation, qualification, experience, joining_date, salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');

  const prof1 = userInsert.run('Dr. Rajesh Kumar', 'rajesh@college.edu', hash('staff123'), 'staff', '9876543210');
  staffInsert.run(prof1.lastInsertRowid, 'EMP001', csDept.lastInsertRowid, 'Professor', 'PhD Computer Science', 15, '2010-07-01', 85000);

  const prof2 = userInsert.run('Dr. Priya Sharma', 'priya@college.edu', hash('staff123'), 'staff', '9876543211');
  staffInsert.run(prof2.lastInsertRowid, 'EMP002', mathDept.lastInsertRowid, 'Associate Professor', 'PhD Mathematics', 10, '2014-08-01', 72000);

  const prof3 = userInsert.run('Prof. Ankit Verma', 'ankit@college.edu', hash('staff123'), 'staff', '9123456789');
  staffInsert.run(prof3.lastInsertRowid, 'EMP003', csDept.lastInsertRowid, 'Assistant Professor', 'MTech CS', 5, '2019-07-15', 55000);

  // Students
  const stuInsert = db.prepare('INSERT INTO students (user_id, roll_number, department_id, semester, year, batch, dob, blood_group, admission_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');

  const stu1 = userInsert.run('Amit Patel', 'amit@college.edu', hash('student123'), 'student', '9876500001');
  stuInsert.run(stu1.lastInsertRowid, 'CS2021001', csDept.lastInsertRowid, 5, 3, '2021-25', '2002-05-15', 'B+', '2021-08-01');

  const stu2 = userInsert.run('Sneha Reddy', 'sneha@college.edu', hash('student123'), 'student', '9876500002');
  stuInsert.run(stu2.lastInsertRowid, 'CS2021002', csDept.lastInsertRowid, 5, 3, '2021-25', '2002-09-20', 'O+', '2021-08-01');

  const stu3 = userInsert.run('Rohit Gupta', 'rohit@college.edu', hash('student123'), 'student', '9876500003');
  stuInsert.run(stu3.lastInsertRowid, 'ECE2022001', elecDept.lastInsertRowid, 3, 2, '2022-26', '2003-01-10', 'A+', '2022-08-01');

  const stu4 = userInsert.run('Kavya Nair', 'kavya@college.edu', hash('student123'), 'student', '9876500004');
  stuInsert.run(stu4.lastInsertRowid, 'CS2022002', csDept.lastInsertRowid, 3, 2, '2022-26', '2003-07-25', 'AB+', '2022-08-01');

  // Courses
  const courseInsert = db.prepare('INSERT INTO courses (name, code, department_id, credits, description, semester, year) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const c1 = courseInsert.run('Data Structures & Algorithms', 'CS301', csDept.lastInsertRowid, 4, 'Core CS course on DSA', 5, 3);
  const c2 = courseInsert.run('Database Management Systems', 'CS302', csDept.lastInsertRowid, 4, 'DBMS concepts and SQL', 5, 3);
  const c3 = courseInsert.run('Operating Systems', 'CS303', csDept.lastInsertRowid, 4, 'OS concepts and design', 5, 3);
  const c4 = courseInsert.run('Discrete Mathematics', 'MATH301', mathDept.lastInsertRowid, 3, 'Math for CS students', 3, 2);
  const c5 = courseInsert.run('Digital Electronics', 'ECE201', elecDept.lastInsertRowid, 3, 'Digital circuits and logic', 3, 2);

  // Enrollments
  const enrInsert = db.prepare('INSERT INTO enrollments (student_id, course_id, grade) VALUES (?, ?, ?)');
  const grades = ['A', 'B+', 'A+', 'B', 'A'];
  const stuIds = [1, 2, 3, 4];
  const courseIds = [c1.lastInsertRowid, c2.lastInsertRowid, c3.lastInsertRowid];
  for (let s = 1; s <= 2; s++) {
    for (let i = 0; i < 3; i++) {
      enrInsert.run(s, courseIds[i], grades[i]);
    }
  }
  enrInsert.run(3, c4.lastInsertRowid, 'B+');
  enrInsert.run(3, c5.lastInsertRowid, 'A');
  enrInsert.run(4, c1.lastInsertRowid, 'A+');
  enrInsert.run(4, c4.lastInsertRowid, 'A');

  // Timetable
  const ttInsert = db.prepare('INSERT INTO timetable (course_id, staff_id, day_of_week, start_time, end_time, room) VALUES (?, ?, ?, ?, ?, ?)');
  ttInsert.run(c1.lastInsertRowid, 1, 'Monday', '09:00', '10:00', 'CS-101');
  ttInsert.run(c1.lastInsertRowid, 1, 'Wednesday', '09:00', '10:00', 'CS-101');
  ttInsert.run(c2.lastInsertRowid, 1, 'Tuesday', '11:00', '12:00', 'CS-102');
  ttInsert.run(c2.lastInsertRowid, 1, 'Thursday', '11:00', '12:00', 'CS-102');
  ttInsert.run(c3.lastInsertRowid, 3, 'Monday', '14:00', '15:00', 'CS-103');
  ttInsert.run(c4.lastInsertRowid, 2, 'Friday', '10:00', '11:00', 'MATH-201');

  // Attendance (sample)
  const attInsert = db.prepare('INSERT INTO attendance (student_id, course_id, date, status, marked_by) VALUES (?, ?, ?, ?, ?)');
  const dates = ['2024-01-15','2024-01-17','2024-01-22','2024-01-24','2024-01-29'];
  for (const d of dates) {
    attInsert.run(1, c1.lastInsertRowid, d, 'present', admin.lastInsertRowid);
    attInsert.run(2, c1.lastInsertRowid, d, d === '2024-01-22' ? 'absent' : 'present', admin.lastInsertRowid);
  }

  // Assignments
  const asgInsert = db.prepare('INSERT INTO assignments (course_id, title, description, due_date, max_marks, created_by) VALUES (?, ?, ?, ?, ?, ?)');
  const a1 = asgInsert.run(c1.lastInsertRowid, 'Linked List Implementation', 'Implement singly and doubly linked list in C++', '2024-02-15', 50, prof1.lastInsertRowid);
  const a2 = asgInsert.run(c2.lastInsertRowid, 'ER Diagram Design', 'Design ER diagram for library management system', '2024-02-20', 30, prof1.lastInsertRowid);
  const a3 = asgInsert.run(c1.lastInsertRowid, 'Binary Search Tree', 'Implement BST with all operations', '2024-03-01', 50, prof1.lastInsertRowid);

  // Announcements
  const annInsert = db.prepare('INSERT INTO announcements (title, content, created_by, target_role, priority) VALUES (?, ?, ?, ?, ?)');
  annInsert.run('Semester End Exams Schedule', 'The semester end examinations will commence from March 15, 2024. Please check the detailed schedule on the notice board.', admin.lastInsertRowid, 'all', 'high');
  annInsert.run('Holiday Notice', 'College will remain closed on March 25, 2024 on account of Holi festival.', admin.lastInsertRowid, 'all', 'normal');
  annInsert.run('Faculty Development Program', 'All faculty members are requested to attend the FDP on AI & ML scheduled on Feb 28, 2024.', admin.lastInsertRowid, 'staff', 'high');
  annInsert.run('Assignment Submission Reminder', 'Students are reminded to submit their pending assignments before the due date to avoid penalty.', prof1.lastInsertRowid, 'student', 'normal');

  // Events
  const evInsert = db.prepare('INSERT INTO events (title, description, event_date, location, type, created_by) VALUES (?, ?, ?, ?, ?, ?)');
  evInsert.run('Annual Tech Fest - TechnoVision 2024', 'The biggest tech event of the year with competitions, workshops and guest lectures.', '2024-03-10', 'Main Auditorium', 'cultural', admin.lastInsertRowid);
  evInsert.run('Sports Day 2024', 'Annual sports day with various athletic events and competitions.', '2024-02-25', 'Sports Ground', 'sports', admin.lastInsertRowid);
  evInsert.run('Career Fair 2024', 'Leading companies visiting campus for placement and internship opportunities.', '2024-03-20', 'Convention Hall', 'placement', admin.lastInsertRowid);

  // Fees
  const feeInsert = db.prepare('INSERT INTO fees (student_id, amount, fee_type, semester, due_date, paid_date, status, transaction_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  feeInsert.run(1, 45000, 'Tuition Fee', 5, '2024-01-31', '2024-01-20', 'paid', 'TXN20240120001');
  feeInsert.run(1, 5000, 'Exam Fee', 5, '2024-02-15', null, 'pending', null);
  feeInsert.run(2, 45000, 'Tuition Fee', 5, '2024-01-31', '2024-01-25', 'paid', 'TXN20240125002');
  feeInsert.run(3, 42000, 'Tuition Fee', 3, '2024-01-31', null, 'pending', null);
  feeInsert.run(4, 45000, 'Tuition Fee', 3, '2024-01-31', '2024-01-18', 'paid', 'TXN20240118003');

  // Notifications
  const notifInsert = db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)');
  notifInsert.run(stu1.lastInsertRowid, 'Assignment Due Soon', 'Your DSA assignment is due in 3 days.', 'warning');
  notifInsert.run(stu1.lastInsertRowid, 'Exam Schedule Released', 'Semester end exam schedule has been published.', 'info');
  notifInsert.run(stu2.lastInsertRowid, 'Fee Payment Reminder', 'Your tuition fee is pending. Please pay before the due date.', 'warning');
  notifInsert.run(prof1.lastInsertRowid, 'Assignment Submissions', '5 new assignment submissions received for DSA.', 'info');
  notifInsert.run(admin.lastInsertRowid, 'New Registrations', '3 new students have registered and require approval.', 'info');

  console.log('✅ Database seeded successfully!');
  console.log('\n📋 Login Credentials:');
  console.log('  Admin:   admin@college.edu / admin123');
  console.log('  Staff:   rajesh@college.edu / staff123');
  console.log('  Student: amit@college.edu / student123');
};

seedData();
db.close();
