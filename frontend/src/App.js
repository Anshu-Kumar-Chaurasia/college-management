import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

// Pages
import AuthPage from './pages/AuthPage';
import DashboardLayout from './components/DashboardLayout';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import StudentCourses from './pages/student/Courses';
import StudentAttendance from './pages/student/Attendance';
import StudentAssignments from './pages/student/Assignments';
import StudentFees from './pages/student/Fees';
import StudentTimetable from './pages/student/Timetable';

// Staff pages
import StaffDashboard from './pages/staff/Dashboard';
import StaffAssignments from './pages/staff/Assignments';
import StaffAttendance from './pages/staff/Attendance';
import StaffStudents from './pages/staff/Students';
import { StaffCourses, StaffAnnouncements } from './pages/staff/StaffPages';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import { AdminStaff, AdminDepartments, AdminCourses } from './pages/admin/AdminManagement';
import { AdminFees, AdminAnnouncements, AdminEvents, AdminReports } from './pages/admin/AdminPages';

// Shared
import Announcements from './pages/shared/Announcements';
import Events from './pages/shared/Events';

// Dedicated profiles
import StudentProfile from './pages/student/Profile';
import StaffProfile from './pages/staff/Profile';
import AdminProfile from './pages/admin/Profile';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  if (!user) return <Navigate to="/" replace/>;
  if (role && user.role !== role) return <Navigate to={`/${user.role}/dashboard`} replace/>;
  return children;
};

const withLayout = (Component, title, subtitle, role) => (
  <ProtectedRoute role={role}>
    <DashboardLayout title={title} subtitle={subtitle}>
      <Component/>
    </DashboardLayout>
  </ProtectedRoute>
);

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role}/dashboard`} replace/> : <AuthPage/>}/>

      {/* Student */}
      <Route path="/student/dashboard"   element={withLayout(StudentDashboard,  'Dashboard',   'Overview of your academic progress', 'student')}/>
      <Route path="/student/courses"     element={withLayout(StudentCourses,     'My Courses',  'Courses you are enrolled in', 'student')}/>
      <Route path="/student/attendance"  element={withLayout(StudentAttendance,  'Attendance',  'Your attendance records', 'student')}/>
      <Route path="/student/assignments" element={withLayout(StudentAssignments, 'Assignments', 'Pending and submitted assignments', 'student')}/>
      <Route path="/student/fees"        element={withLayout(StudentFees,        'Fees',        'Your fee payment status', 'student')}/>
      <Route path="/student/timetable"   element={withLayout(StudentTimetable,   'Timetable',   'Your weekly class schedule', 'student')}/>
      <Route path="/student/announcements" element={withLayout(Announcements,    'Announcements', 'College announcements', 'student')}/>
      <Route path="/student/events"      element={withLayout(Events,             'Events',      'Upcoming college events', 'student')}/>
      <Route path="/student/profile"     element={withLayout(StudentProfile,    'My Profile',  'Manage your account', 'student')}/>

      {/* Staff */}
      <Route path="/staff/dashboard"     element={withLayout(StaffDashboard,     'Dashboard',   'Faculty overview', 'staff')}/>
      <Route path="/staff/courses"       element={withLayout(StaffCourses,       'Courses',     'Your department courses', 'staff')}/>
      <Route path="/staff/students"      element={withLayout(StaffStudents,      'Students',    'Students in your department', 'staff')}/>
      <Route path="/staff/assignments"   element={withLayout(StaffAssignments,   'Assignments', 'Manage and grade assignments', 'staff')}/>
      <Route path="/staff/attendance"    element={withLayout(StaffAttendance,    'Attendance',  'Mark student attendance', 'staff')}/>
      <Route path="/staff/announcements" element={withLayout(StaffAnnouncements, 'Announcements', 'Post announcements', 'staff')}/>
      <Route path="/staff/events"        element={withLayout(Events,             'Events',      'College events', 'staff')}/>
      <Route path="/staff/profile"       element={withLayout(StaffProfile,       'My Profile',  'Manage your account', 'staff')}/>

      {/* Admin */}
      <Route path="/admin/dashboard"     element={withLayout(AdminDashboard,     'Dashboard',   'Complete college overview', 'admin')}/>
      <Route path="/admin/students"      element={withLayout(AdminStudents,      'Students',    'Manage all students', 'admin')}/>
      <Route path="/admin/staff"         element={withLayout(AdminStaff,         'Staff',       'Manage faculty & staff', 'admin')}/>
      <Route path="/admin/departments"   element={withLayout(AdminDepartments,   'Departments', 'Manage college departments', 'admin')}/>
      <Route path="/admin/courses"       element={withLayout(AdminCourses,       'Courses',     'Manage all courses', 'admin')}/>
      <Route path="/admin/fees"          element={withLayout(AdminFees,          'Fees',        'Fee management', 'admin')}/>
      <Route path="/admin/announcements" element={withLayout(AdminAnnouncements, 'Announcements', 'Manage announcements', 'admin')}/>
      <Route path="/admin/events"        element={withLayout(AdminEvents,        'Events',      'Manage events', 'admin')}/>
      <Route path="/admin/reports"       element={withLayout(AdminReports,       'Reports',     'Analytics & reports', 'admin')}/>
      <Route path="/admin/profile"       element={withLayout(AdminProfile,       'My Profile',  'Manage your account', 'admin')}/>

      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
          style: { background:'var(--bg-card)', color:'var(--text)', border:'1px solid var(--border)', fontFamily:'var(--font)', fontSize:'13.5px' },
          success: { iconTheme: { primary:'#06d6a0', secondary:'#0a0e1a' } },
          error: { iconTheme: { primary:'#ef4444', secondary:'#0a0e1a' } }
        }}/>
        <AppRoutes/>
      </AuthProvider>
    </BrowserRouter>
  );
}
