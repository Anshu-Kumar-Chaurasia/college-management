import React, { useState, useEffect } from 'react';
import { BookOpen, Megaphone, Plus } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export function StaffCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/staff/courses').then(r => { setCourses(r.data); setLoading(false); }).catch(() => setLoading(false)); }, []);
  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Courses</div><div className="section-sub">{courses.length} courses in your department</div></div></div>
      <div className="grid grid-3">
        {courses.map(c => (
          <div key={c.id} className="card">
            <div style={{width:44,height:44,background:'rgba(6,214,160,0.15)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:800,color:'var(--accent)',marginBottom:12}}>{c.code?.slice(0,3)}</div>
            <div style={{fontSize:15,fontWeight:700,color:'var(--text)',marginBottom:4}}>{c.name}</div>
            <div style={{fontSize:12.5,color:'var(--text-muted)',marginBottom:10}}>{c.code} • {c.dept_name} • Sem {c.semester}</div>
            <div style={{fontSize:12,color:'var(--text-dim)',marginBottom:12,lineHeight:1.5}}>{c.description}</div>
            <div style={{display:'flex',gap:16,fontSize:12.5}}>
              <span style={{color:'var(--accent)'}}>{c.student_count} students</span>
              <span style={{color:'var(--text-muted)'}}>{c.credits} Credits</span>
            </div>
          </div>
        ))}
      </div>
      {!courses.length && <div className="empty-state"><BookOpen/><h3>No courses found</h3></div>}
    </div>
  );
}

export function StaffAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', target_role: 'student' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.get('/shared/announcements').then(r => { setAnnouncements(r.data); setLoading(false); }); }, []);

  const create = async () => {
    if (!form.title || !form.content) return toast.error('Fill all fields');
    try {
      await api.post('/staff/announcements', form);
      toast.success('Announcement posted!');
      setShowModal(false);
      const r = await api.get('/shared/announcements');
      setAnnouncements(r.data);
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Announcements</div></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>Post Announcement</button>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {announcements.map(a => (
          <div key={a.id} className="card" style={{borderLeft:`3px solid ${a.priority==='high'?'var(--danger)':'var(--primary)'}`}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
              <div style={{fontSize:15,fontWeight:700,color:'var(--text)'}}>{a.title}</div>
              <span className={`badge ${a.target_role==='all'?'badge-blue':a.target_role==='student'?'badge-green':'badge-purple'}`}>{a.target_role}</span>
            </div>
            <div style={{fontSize:13.5,color:'var(--text-muted)',lineHeight:1.6}}>{a.content}</div>
            <div style={{fontSize:12,color:'var(--text-dim)',marginTop:10}}>By {a.author} • {a.created_at?.slice(0,10)}</div>
          </div>
        ))}
      </div>
      {!announcements.length && <div className="empty-state"><Megaphone/><h3>No announcements</h3></div>}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Post Announcement</div><button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button></div>
            <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Content</label><textarea className="form-textarea" rows={4} value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Target Audience</label>
              <select className="form-select" value={form.target_role} onChange={e=>setForm(f=>({...f,target_role:e.target.value}))}>
                <option value="student">Students Only</option>
                <option value="all">Everyone</option>
              </select>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={create}>Post</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
