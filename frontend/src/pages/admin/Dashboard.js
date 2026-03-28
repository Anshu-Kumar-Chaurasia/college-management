import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, Building2, GraduationCap, DollarSign, TrendingUp, Bell, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import api from '../../utils/api';

const COLORS = ['#3b82f6','#06d6a0','#8b5cf6','#f59e0b','#ef4444'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/admin/dashboard').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  if (!data) return <div className="loading-screen"><p style={{color:'var(--text-muted)'}}>Failed to load</p></div>;

  const { totalStudents, totalStaff, totalCourses, totalDepts, pendingFees, recentStudents, deptStats, announcements, notifications, feeStats, upcomingEvents, monthlyRegistrations } = data;

  return (
    <div className="fade-in">
      <div className="card" style={{marginBottom:24,background:'linear-gradient(135deg,rgba(139,92,246,0.12),rgba(59,130,246,0.08))',border:'1px solid rgba(139,92,246,0.2)'}}>
        <div style={{fontSize:22,fontWeight:800,color:'var(--text)',marginBottom:4}}>Administrator Dashboard 🏛️</div>
        <div style={{color:'var(--text-muted)',fontSize:13.5}}>Complete overview of the college management system</div>
      </div>

      <div className="grid grid-4" style={{marginBottom:24}}>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/admin/students')}>
          <div className="stat-icon" style={{background:'rgba(59,130,246,0.15)'}}><GraduationCap size={20} color="#3b82f6"/></div>
          <div className="stat-value">{totalStudents}</div>
          <div className="stat-label">Total Students</div>
        </div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/admin/staff')}>
          <div className="stat-icon" style={{background:'rgba(6,214,160,0.15)'}}><Users size={20} color="#06d6a0"/></div>
          <div className="stat-value">{totalStaff}</div>
          <div className="stat-label">Faculty & Staff</div>
        </div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/admin/courses')}>
          <div className="stat-icon" style={{background:'rgba(139,92,246,0.15)'}}><BookOpen size={20} color="#8b5cf6"/></div>
          <div className="stat-value">{totalCourses}</div>
          <div className="stat-label">Courses</div>
        </div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={() => navigate('/admin/departments')}>
          <div className="stat-icon" style={{background:'rgba(245,158,11,0.15)'}}><Building2 size={20} color="#f59e0b"/></div>
          <div className="stat-value">{totalDepts}</div>
          <div className="stat-label">Departments</div>
        </div>
      </div>

      <div className="grid grid-3" style={{marginBottom:24}}>
        {/* Department Chart */}
        <div className="card" style={{gridColumn:'span 2'}}>
          <div className="section-title" style={{marginBottom:16}}>Students by Department</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={deptStats}>
              <XAxis dataKey="name" tick={{fontSize:11,fill:'var(--text-muted)'}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:11,fill:'var(--text-muted)'}} tickLine={false} axisLine={false}/>
              <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8,fontSize:12}}/>
              <Bar dataKey="student_count" fill="#3b82f6" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Fee Stats */}
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}>Fee Collection</div>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:11,color:'var(--text-muted)',marginBottom:4}}>Pending Amount</div>
            <div style={{fontSize:22,fontWeight:800,color:'var(--danger)'}}>₹{(pendingFees?.total||0).toLocaleString()}</div>
            <div style={{fontSize:12,color:'var(--text-muted)'}}>{pendingFees?.count} unpaid records</div>
          </div>
          {feeStats?.map(f => (
            <div key={f.status} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid rgba(30,45,69,0.4)',fontSize:13}}>
              <span style={{color:'var(--text-muted)',textTransform:'capitalize'}}>{f.status}</span>
              <span style={{fontWeight:600,color:f.status==='paid'?'var(--accent)':'var(--danger)'}}>₹{f.total?.toLocaleString()}</span>
            </div>
          ))}
          <button className="btn btn-secondary btn-sm" style={{marginTop:12,width:'100%',justifyContent:'center'}} onClick={() => navigate('/admin/fees')}>Manage Fees</button>
        </div>
      </div>

      <div className="grid grid-3" style={{marginBottom:24}}>
        {/* Recent Students */}
        <div className="card" style={{gridColumn:'span 2'}}>
          <div className="section-header">
            <div className="section-title">Recent Registrations</div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/students')}>View All</button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Name</th><th>Roll No.</th><th>Department</th><th>Joined</th></tr></thead>
              <tbody>
                {recentStudents?.map((s,i) => (
                  <tr key={i}>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <div style={{width:28,height:28,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:'white'}}>{s.name?.[0]}</div>
                        <span style={{fontWeight:600}}>{s.name}</span>
                      </div>
                    </td>
                    <td><span style={{fontFamily:'var(--mono)',fontSize:12}}>{s.roll_number}</span></td>
                    <td><span className="badge badge-blue">{s.dept}</span></td>
                    <td style={{fontSize:12,color:'var(--text-muted)'}}>{s.created_at?.slice(0,10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}><Bell size={15} style={{display:'inline',marginRight:6}}/>Notifications</div>
          {notifications?.map(n => (
            <div key={n.id} style={{padding:'10px 0',borderBottom:'1px solid rgba(30,45,69,0.4)'}}>
              {!n.is_read && <div style={{width:6,height:6,borderRadius:'50%',background:'var(--primary)',float:'right',marginTop:4}}/>}
              <div style={{fontSize:13,fontWeight:600,color:'var(--text)'}}>{n.title}</div>
              <div style={{fontSize:12,color:'var(--text-muted)',marginTop:2}}>{n.message}</div>
            </div>
          ))}
          {!notifications?.length && <div className="empty-state" style={{padding:24}}><p>No notifications</p></div>}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}>📢 Recent Announcements</div>
          {announcements?.slice(0,4).map(a => (
            <div key={a.id} style={{padding:'10px 0',borderBottom:'1px solid rgba(30,45,69,0.4)'}}>
              <div style={{display:'flex',justifyContent:'space-between',gap:8,marginBottom:4}}>
                <div style={{fontSize:13,fontWeight:600,color:'var(--text)'}}>{a.title}</div>
                {a.priority==='high' && <span className="badge badge-red" style={{fontSize:10}}>High</span>}
              </div>
              <div style={{fontSize:12,color:'var(--text-muted)'}}>{a.content.slice(0,80)}...</div>
            </div>
          ))}
          <button className="btn btn-secondary btn-sm" style={{marginTop:12}} onClick={() => navigate('/admin/announcements')}>Manage Announcements</button>
        </div>
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}><Calendar size={15} style={{display:'inline',marginRight:6}}/>Upcoming Events</div>
          {upcomingEvents?.map(ev => (
            <div key={ev.id} style={{padding:'10px 0',borderBottom:'1px solid rgba(30,45,69,0.4)'}}>
              <div style={{fontSize:13,fontWeight:600,color:'var(--text)'}}>{ev.title}</div>
              <div style={{fontSize:12,color:'var(--primary)',marginTop:3}}>{ev.event_date} • {ev.location}</div>
            </div>
          ))}
          {!upcomingEvents?.length && <div className="empty-state" style={{padding:24}}><p>No upcoming events</p></div>}
          <button className="btn btn-secondary btn-sm" style={{marginTop:12}} onClick={() => navigate('/admin/events')}>Manage Events</button>
        </div>
      </div>
    </div>
  );
}
