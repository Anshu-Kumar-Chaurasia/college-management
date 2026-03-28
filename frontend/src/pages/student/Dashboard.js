import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckSquare, DollarSign, ClipboardList, Bell, Calendar, TrendingUp, Award } from 'lucide-react';
import api from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/student/dashboard').then(res => { setData(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/><span style={{color:'var(--text-muted)'}}>Loading dashboard...</span></div>;
  if (!data) return <div className="loading-screen"><p style={{color:'var(--text-muted)'}}>Failed to load dashboard</p></div>;

  const { student, enrollments, attendanceStats, pendingFees, pendingAssignments, notifications, announcements, upcomingEvents } = data;
  const attendancePct = attendanceStats?.total ? Math.round((attendanceStats.present / attendanceStats.total) * 100) : 0;

  const gradeData = enrollments?.map(e => ({ name: e.code, grade: e.grade || 'N/A' }));
  const attPieData = attendanceStats?.total
    ? [{ name: 'Present', value: attendanceStats.present }, { name: 'Absent', value: attendanceStats.total - attendanceStats.present }]
    : [];

  return (
    <div className="fade-in">
      {/* Welcome Banner */}
      <div className="card" style={{ marginBottom: 24, background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(139,92,246,0.1))', border: '1px solid rgba(59,130,246,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>Welcome back, {student?.name?.split(' ')[0]}! 👋</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>{student?.dept_name} • {student?.roll_number} • Semester {student?.semester}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Batch {student?.batch}</div>
            <div className={`badge ${attendancePct >= 75 ? 'badge-green' : 'badge-red'}`}>{attendancePct}% Attendance</div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/student/courses')}>
          <div className="stat-icon" style={{ background: 'rgba(59,130,246,0.15)' }}><BookOpen size={20} color="#3b82f6" /></div>
          <div className="stat-value">{enrollments?.length || 0}</div>
          <div className="stat-label">Enrolled Courses</div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/student/attendance')}>
          <div className="stat-icon" style={{ background: 'rgba(6,214,160,0.15)' }}><CheckSquare size={20} color="#06d6a0" /></div>
          <div className="stat-value">{attendancePct}%</div>
          <div className="stat-label">Attendance</div>
          <div className={`stat-change ${attendancePct >= 75 ? 'up' : 'down'}`}>{attendancePct >= 75 ? '✓ Good Standing' : '⚠ Below 75%'}</div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/student/assignments')}>
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}><ClipboardList size={20} color="#f59e0b" /></div>
          <div className="stat-value">{pendingAssignments}</div>
          <div className="stat-label">Pending Assignments</div>
        </div>
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/student/fees')}>
          <div className="stat-icon" style={{ background: 'rgba(239,68,68,0.15)' }}><DollarSign size={20} color="#ef4444" /></div>
          <div className="stat-value">₹{(pendingFees || 0).toLocaleString()}</div>
          <div className="stat-label">Pending Fees</div>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        {/* Courses */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="section-header">
            <div>
              <div className="section-title">Enrolled Courses</div>
              <div className="section-sub">{enrollments?.length} courses this semester</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/student/courses')}>View All</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {enrollments?.slice(0, 4).map(e => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--bg-card2)', borderRadius: 8 }}>
                <div style={{ width: 36, height: 36, background: 'rgba(59,130,246,0.15)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>{e.code?.slice(0,3)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text)' }}>{e.course_name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{e.code} • {e.credits} Credits</div>
                </div>
                {e.grade && <div className={`badge ${e.grade?.startsWith('A') ? 'badge-green' : 'badge-blue'}`}>{e.grade}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Pie */}
        <div className="card">
          <div className="section-title" style={{ marginBottom: 16 }}>Attendance</div>
          {attPieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={attPieData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                    <Cell fill="#06d6a0" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#06d6a0' }}>{attendanceStats?.present}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Present</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#ef4444' }}>{attendanceStats?.total - attendanceStats?.present}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Absent</div>
                </div>
              </div>
            </>
          ) : <div className="empty-state"><p>No attendance data</p></div>}
        </div>
      </div>

      <div className="grid grid-3">
        {/* Notifications */}
        <div className="card">
          <div className="section-header">
            <div className="section-title"><Bell size={15} style={{display:'inline',marginRight:6}}/>Notifications</div>
          </div>
          {notifications?.length ? notifications.map(n => (
            <div key={n.id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(30,45,69,0.4)' }}>
              {!n.is_read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', float: 'right', marginTop: 4 }} />}
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{n.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{n.message}</div>
            </div>
          )) : <div className="empty-state" style={{padding:24}}><p>No notifications</p></div>}
        </div>

        {/* Announcements */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">📢 Announcements</div>
          </div>
          {announcements?.length ? announcements.map(a => (
            <div key={a.id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(30,45,69,0.4)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{a.title}</div>
                {a.priority === 'high' && <span className="badge badge-red" style={{fontSize:10}}>High</span>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{a.content.slice(0,80)}...</div>
              <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>— {a.author}</div>
            </div>
          )) : <div className="empty-state" style={{padding:24}}><p>No announcements</p></div>}
        </div>

        {/* Upcoming Events */}
        <div className="card">
          <div className="section-header">
            <div className="section-title"><Calendar size={15} style={{display:'inline',marginRight:6}}/>Upcoming Events</div>
          </div>
          {upcomingEvents?.length ? upcomingEvents.map(ev => (
            <div key={ev.id} style={{ padding: '10px 0', borderBottom: '1px solid rgba(30,45,69,0.4)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{ev.title}</div>
              <div style={{ fontSize: 11.5, color: 'var(--primary)', marginTop: 3 }}>{ev.event_date} • {ev.location}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{ev.description?.slice(0,60)}...</div>
            </div>
          )) : <div className="empty-state" style={{padding:24}}><p>No upcoming events</p></div>}
        </div>
      </div>
    </div>
  );
}
