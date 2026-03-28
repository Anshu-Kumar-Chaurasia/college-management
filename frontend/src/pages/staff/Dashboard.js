import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Users, ClipboardList, CheckSquare, Bell, Calendar, Megaphone } from 'lucide-react';
import api from '../../utils/api';

export default function StaffDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/staff/dashboard').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  if (!data) return <div className="loading-screen"><p style={{color:'var(--text-muted)'}}>Failed to load</p></div>;

  const { staff, myCourses, totalStudents, pendingGrading, notifications, announcements, upcomingEvents } = data;

  return (
    <div className="fade-in">
      <div className="card" style={{marginBottom:24,background:'linear-gradient(135deg,rgba(6,214,160,0.12),rgba(59,130,246,0.08))',border:'1px solid rgba(6,214,160,0.2)'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:12}}>
          <div>
            <div style={{fontSize:22,fontWeight:800,color:'var(--text)',marginBottom:4}}>Welcome, {staff?.name?.split(' ')[0]}! 👨‍🏫</div>
            <div style={{color:'var(--text-muted)',fontSize:13.5}}>{staff?.designation || 'Faculty'} • {staff?.dept_name} • {staff?.employee_id}</div>
          </div>
          <div className="badge badge-green" style={{fontSize:12}}>{staff?.qualification}</div>
        </div>
      </div>

      <div className="grid grid-4" style={{marginBottom:24}}>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/staff/courses')}>
          <div className="stat-icon" style={{background:'rgba(59,130,246,0.15)'}}><BookOpen size={20} color="#3b82f6"/></div>
          <div className="stat-value">{myCourses?.length||0}</div>
          <div className="stat-label">Courses</div>
        </div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/staff/students')}>
          <div className="stat-icon" style={{background:'rgba(6,214,160,0.15)'}}><Users size={20} color="#06d6a0"/></div>
          <div className="stat-value">{totalStudents}</div>
          <div className="stat-label">Students</div>
        </div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/staff/assignments')}>
          <div className="stat-icon" style={{background:'rgba(245,158,11,0.15)'}}><ClipboardList size={20} color="#f59e0b"/></div>
          <div className="stat-value">{pendingGrading}</div>
          <div className="stat-label">Pending Grading</div>
        </div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/staff/attendance')}>
          <div className="stat-icon" style={{background:'rgba(139,92,246,0.15)'}}><CheckSquare size={20} color="#8b5cf6"/></div>
          <div className="stat-value">{myCourses?.length||0}</div>
          <div className="stat-label">Active Classes</div>
        </div>
      </div>

      <div className="grid grid-2" style={{marginBottom:24}}>
        <div className="card">
          <div className="section-header">
            <div className="section-title">My Courses</div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/staff/courses')}>View All</button>
          </div>
          {myCourses?.slice(0,4).map(c => (
            <div key={c.id} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',background:'var(--bg-card2)',borderRadius:8,marginBottom:8}}>
              <div style={{width:36,height:36,background:'rgba(6,214,160,0.15)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:800,color:'var(--accent)'}}>{c.code?.slice(0,3)}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13.5,fontWeight:600,color:'var(--text)'}}>{c.name}</div>
                <div style={{fontSize:11.5,color:'var(--text-muted)'}}>{c.code} • {c.credits} Credits</div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{fontSize:13,fontWeight:700,color:'var(--accent)'}}>{c.student_count}</div>
                <div style={{fontSize:11,color:'var(--text-muted)'}}>students</div>
              </div>
            </div>
          ))}
          {!myCourses?.length && <div className="empty-state" style={{padding:24}}><p>No courses assigned</p></div>}
        </div>

        <div className="card">
          <div className="section-header">
            <div className="section-title"><Bell size={15} style={{display:'inline',marginRight:6}}/>Notifications</div>
          </div>
          {notifications?.length ? notifications.map(n => (
            <div key={n.id} style={{padding:'10px 0',borderBottom:'1px solid rgba(30,45,69,0.4)'}}>
              {!n.is_read && <div style={{width:6,height:6,borderRadius:'50%',background:'var(--primary)',float:'right',marginTop:4}}/>}
              <div style={{fontSize:13,fontWeight:600,color:'var(--text)'}}>{n.title}</div>
              <div style={{fontSize:12,color:'var(--text-muted)',marginTop:2}}>{n.message}</div>
            </div>
          )) : <div className="empty-state" style={{padding:24}}><p>No notifications</p></div>}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}>📢 Announcements</div>
          {announcements?.map(a => (
            <div key={a.id} style={{padding:'10px 0',borderBottom:'1px solid rgba(30,45,69,0.4)'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8}}>
                <div style={{fontSize:13,fontWeight:600,color:'var(--text)'}}>{a.title}</div>
                {a.priority==='high'&&<span className="badge badge-red" style={{fontSize:10}}>High</span>}
              </div>
              <div style={{fontSize:12,color:'var(--text-muted)',marginTop:4}}>{a.content.slice(0,80)}...</div>
            </div>
          ))}
          {!announcements?.length && <div className="empty-state" style={{padding:24}}><p>No announcements</p></div>}
        </div>
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}><Calendar size={15} style={{display:'inline',marginRight:6}}/>Upcoming Events</div>
          {upcomingEvents?.map(ev => (
            <div key={ev.id} style={{padding:'10px 0',borderBottom:'1px solid rgba(30,45,69,0.4)'}}>
              <div style={{fontSize:13,fontWeight:600,color:'var(--text)'}}>{ev.title}</div>
              <div style={{fontSize:11.5,color:'var(--primary)',marginTop:3}}>{ev.event_date} • {ev.location}</div>
            </div>
          ))}
          {!upcomingEvents?.length && <div className="empty-state" style={{padding:24}}><p>No events</p></div>}
        </div>
      </div>
    </div>
  );
}
