import React, { useState, useEffect } from 'react';
import { ClipboardList, Plus, Eye } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function StaffAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewSubs, setViewSubs] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [gradingId, setGradingId] = useState(null);
  const [gradeForm, setGradeForm] = useState({ marks: '', feedback: '' });
  const [form, setForm] = useState({ course_id: '', title: '', description: '', due_date: '', max_marks: 100 });

  useEffect(() => {
    Promise.all([
      api.get('/staff/assignments'),
      api.get('/staff/courses')
    ]).then(([a, c]) => {
      setAssignments(a.data); setCourses(c.data); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const create = async () => {
    if (!form.course_id || !form.title || !form.due_date) return toast.error('Fill required fields');
    try {
      await api.post('/staff/assignments', form);
      toast.success('Assignment created!');
      setShowModal(false);
      const r = await api.get('/staff/assignments');
      setAssignments(r.data);
    } catch { toast.error('Failed to create'); }
  };

  const loadSubmissions = async (id) => {
    const r = await api.get(`/staff/assignments/${id}/submissions`);
    setSubmissions(r.data); setViewSubs(id);
  };

  const grade = async (subId) => {
    try {
      await api.put(`/staff/submissions/${subId}/grade`, { marks_obtained: gradeForm.marks, feedback: gradeForm.feedback });
      toast.success('Graded!');
      await loadSubmissions(viewSubs);
      setGradingId(null);
    } catch { toast.error('Failed to grade'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Assignments</div><div className="section-sub">{assignments.length} assignments created</div></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>New Assignment</button>
      </div>

      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {assignments.map(a => (
          <div key={a.id} className="card" style={{display:'flex',gap:16,alignItems:'center'}}>
            <div style={{width:44,height:44,background:'rgba(59,130,246,0.15)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
              <ClipboardList size={20} color="#3b82f6"/>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:700,color:'var(--text)'}}>{a.title}</div>
              <div style={{fontSize:12.5,color:'var(--text-muted)'}}>{a.course_name} ({a.code}) • Max: {a.max_marks} marks • Due: {a.due_date}</div>
              <div style={{fontSize:12,color:'var(--accent)',marginTop:3}}>{a.submission_count} submission(s)</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => loadSubmissions(a.id)}><Eye size={14}/>View Submissions</button>
          </div>
        ))}
      </div>
      {!assignments.length && <div className="empty-state"><ClipboardList/><h3>No assignments yet</h3><p>Create your first assignment.</p></div>}

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Create Assignment</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="form-group">
              <label className="form-label">Course *</label>
              <select className="form-select" value={form.course_id} onChange={e => setForm(f=>({...f,course_id:e.target.value}))}>
                <option value="">Select course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="Assignment title"/>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Instructions..."/>
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Due Date *</label>
                <input className="form-input" type="date" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))}/>
              </div>
              <div className="form-group">
                <label className="form-label">Max Marks</label>
                <input className="form-input" type="number" value={form.max_marks} onChange={e=>setForm(f=>({...f,max_marks:e.target.value}))}/>
              </div>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={create}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* Submissions Modal */}
      {viewSubs && (
        <div className="modal-overlay" onClick={() => setViewSubs(null)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Submissions</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setViewSubs(null)}>✕</button>
            </div>
            {submissions.length ? (
              <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {submissions.map(s => (
                  <div key={s.id} style={{background:'var(--bg-card2)',borderRadius:8,padding:14}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                      <div>
                        <span style={{fontWeight:700,fontSize:14,color:'var(--text)'}}>{s.student_name}</span>
                        <span style={{fontSize:12,color:'var(--text-muted)',marginLeft:8}}>{s.roll_number}</span>
                      </div>
                      <span className={`badge ${s.status==='graded'?'badge-green':'badge-yellow'}`}>{s.status}</span>
                    </div>
                    <div style={{fontSize:12.5,color:'var(--text-muted)',marginBottom:8}}>{s.submission_text?.slice(0,120)}...</div>
                    {s.marks_obtained != null
                      ? <div style={{fontSize:13,color:'var(--accent)',fontWeight:600}}>Marks: {s.marks_obtained} | Feedback: {s.feedback}</div>
                      : gradingId === s.id
                        ? <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
                            <input className="form-input" style={{width:80}} type="number" placeholder="Marks" value={gradeForm.marks} onChange={e=>setGradeForm(f=>({...f,marks:e.target.value}))}/>
                            <input className="form-input" style={{flex:1}} placeholder="Feedback" value={gradeForm.feedback} onChange={e=>setGradeForm(f=>({...f,feedback:e.target.value}))}/>
                            <button className="btn btn-primary btn-sm" onClick={() => grade(s.id)}>Save</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => setGradingId(null)}>Cancel</button>
                          </div>
                        : <button className="btn btn-secondary btn-sm" onClick={() => { setGradingId(s.id); setGradeForm({marks:'',feedback:''}); }}>Grade</button>
                    }
                  </div>
                ))}
              </div>
            ) : <div className="empty-state"><p>No submissions yet.</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}
