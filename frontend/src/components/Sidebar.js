import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, BookOpen, Calendar, Bell, Settings,
  GraduationCap, ClipboardList, DollarSign, BarChart3, LogOut,
  UserCog, Building2, Megaphone, Clock, FileText, CheckSquare
} from 'lucide-react';

const studentNav = [
  { label: 'Overview', items: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/student/dashboard' },
    { icon: BookOpen, label: 'My Courses', path: '/student/courses' },
    { icon: Clock, label: 'Timetable', path: '/student/timetable' },
  ]},
  { label: 'Academic', items: [
    { icon: CheckSquare, label: 'Attendance', path: '/student/attendance' },
    { icon: ClipboardList, label: 'Assignments', path: '/student/assignments' },
    { icon: DollarSign, label: 'Fees', path: '/student/fees' },
  ]},
  { label: 'General', items: [
    { icon: Megaphone, label: 'Announcements', path: '/student/announcements' },
    { icon: Calendar, label: 'Events', path: '/student/events' },
    { icon: UserCog, label: 'Profile', path: '/student/profile' },
  ]}
];

const staffNav = [
  { label: 'Overview', items: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/staff/dashboard' },
    { icon: BookOpen, label: 'Courses', path: '/staff/courses' },
    { icon: Users, label: 'My Students', path: '/staff/students' },
  ]},
  { label: 'Academics', items: [
    { icon: ClipboardList, label: 'Assignments', path: '/staff/assignments' },
    { icon: CheckSquare, label: 'Attendance', path: '/staff/attendance' },
  ]},
  { label: 'Communication', items: [
    { icon: Megaphone, label: 'Announcements', path: '/staff/announcements' },
    { icon: Calendar, label: 'Events', path: '/staff/events' },
    { icon: UserCog, label: 'Profile', path: '/staff/profile' },
  ]}
];

const adminNav = [
  { label: 'Overview', items: [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: BarChart3, label: 'Reports', path: '/admin/reports' },
  ]},
  { label: 'Management', items: [
    { icon: GraduationCap, label: 'Students', path: '/admin/students' },
    { icon: Users, label: 'Staff', path: '/admin/staff' },
    { icon: Building2, label: 'Departments', path: '/admin/departments' },
    { icon: BookOpen, label: 'Courses', path: '/admin/courses' },
  ]},
  { label: 'Administration', items: [
    { icon: DollarSign, label: 'Fees', path: '/admin/fees' },
    { icon: Megaphone, label: 'Announcements', path: '/admin/announcements' },
    { icon: Calendar, label: 'Events', path: '/admin/events' },
    { icon: UserCog, label: 'Profile', path: '/admin/profile' },
  ]}
];

const navMap = { student: studentNav, staff: staffNav, admin: adminNav };
const roleColors = { student: '#3b82f6', staff: '#06d6a0', admin: '#8b5cf6' };
const roleLabels = { student: 'Student', staff: 'Faculty', admin: 'Administrator' };

export default function Sidebar({ notifications = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const nav = navMap[user?.role] || [];
  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">C</div>
        <div>
          <div className="logo-text">EduManage Pro</div>
          <div className="logo-sub">College Management System</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {nav.map(section => (
          <div key={section.label}>
            <div className="nav-section-title">{section.label}</div>
            {section.items.map(item => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <div
                  key={item.path}
                  className={`nav-item ${active ? 'active' : ''}`}
                  onClick={() => navigate(item.path)}
                >
                  <Icon />
                  {item.label}
                  {item.label === 'Announcements' && unread > 0 && (
                    <span className="nav-badge">{unread}</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role" style={{ color: roleColors[user?.role] }}>{roleLabels[user?.role]}</div>
          </div>
          <button className="btn btn-icon btn-secondary" onClick={logout} title="Logout" style={{ padding: '6px' }}>
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
