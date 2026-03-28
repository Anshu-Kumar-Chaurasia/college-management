import React, { useState, useEffect } from 'react';
import { BookOpen, Users, Award } from 'lucide-react';
import api from '../../utils/api';

export default function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/courses').then(r => { setCourses(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">My Courses</div><div className="section-sub">{courses.length} enrolled courses</div></div>
      </div>
      <div className="grid grid-3">
        {courses.map(c => (
          <div key={c.id} className="card" style={{transition:'all 0.2s'}}>
            <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:12}}>
              <div style={{width:44,height:44,background:'rgba(59,130,246,0.15)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:800,color:'var(--primary)'}}>
                {c.code?.slice(0,3)}
              </div>
              {c.grade && <span className={`badge ${c.grade?.startsWith('A') ? 'badge-green' : 'badge-blue'}`}>{c.grade}</span>}
            </div>
            <div style={{fontSize:15,fontWeight:700,color:'var(--text)',marginBottom:4}}>{c.name}</div>
            <div style={{fontSize:12.5,color:'var(--text-muted)',marginBottom:12}}>{c.code} • {c.dept_name}</div>
            <div style={{fontSize:12,color:'var(--text-dim)',marginBottom:14,lineHeight:1.5}}>{c.description}</div>
            <div style={{display:'flex',gap:16}}>
              <div style={{fontSize:12,color:'var(--text-muted)'}}><Award size={12} style={{display:'inline',marginRight:4}}/>{c.credits} Credits</div>
              <div style={{fontSize:12,color:'var(--text-muted)'}}>Sem {c.semester}</div>
            </div>
            <div style={{marginTop:12}}>
              <span className={`badge ${c.enrollment_status === 'active' ? 'badge-green' : 'badge-gray'}`}>{c.enrollment_status}</span>
            </div>
          </div>
        ))}
      </div>
      {!courses.length && <div className="empty-state"><BookOpen /><h3>No courses found</h3><p>You are not enrolled in any courses yet.</p></div>}
    </div>
  );
}
