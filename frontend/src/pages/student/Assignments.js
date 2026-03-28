import React, { useState, useEffect } from 'react';
import { ClipboardList } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null);
  const [modal, setModal] = useState(null);
  const [text, setText] = useState('');

  useEffect(() => {
    api.get('/student/assignments').then(r => { setAssignments(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const submit = async () => {
    if (!text.trim()) return toast.error('Please write your submission');
    setSubmitting(modal.id);
    try {
      await api.post(`/student/assignments/${modal.id}/submit`, { submission_text: text });
      toast.success('Assignment submitted!');
      setModal(null); setText('');
      const r = await api.get('/student/assignments');
      setAssignments(r.data);
    } catch (e) { toast.error(e.response?.data?.message || 'Error submitting'); }
    finally { setSubmitting(null); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  const pending = assignments.filter(a => !a.submission_id);
  const submitted = assignments.filter(a => a.submission_id);

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Assignments</div><div className="section-sub">{pending.length} pending, {submitted.length} submitted</div></div>
      </div>

      {pending.length > 0 && (
        <div style={{marginBottom:24}}>
          <div style={{fontSize:13,fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:12}}>Pending</div>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {pending.map(a => {
              const overdue = new Date(a.due_date) < new Date();
              return (
                <div key={a.id} className="card card-sm" style={{display:'flex',alignItems:'center',gap:16}}>
                  <div style={{width:40,height:40,background:'rgba(245,158,11,0.15)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                    <ClipboardList size={18} color="#f59e0b"/>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:600,color:'var(--text)'}}>{a.title}</div>
                    <div style={{fontSize:12,color:'var(--text-muted)'}}>{a.course_name} ({a.code}) • Max: {a.max_marks} marks</div>
                    <div style={{fontSize:11.5,color:overdue?'var(--danger)':'var(--text-muted)',marginTop:2}}>Due: {a.due_date} {overdue?'(Overdue)':''}</div>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => { setModal(a); setText(''); }}>Submit</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {submitted.length > 0 && (
        <div>
          <div style={{fontSize:13,fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:12}}>Submitted</div>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {submitted.map(a => (
              <div key={a.id} className="card card-sm" style={{display:'flex',alignItems:'center',gap:16}}>
                <div style={{width:40,height:40,background:'rgba(16,185,129,0.15)',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
                  <ClipboardList size={18} color="#10b981"/>
                </div>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:600,color:'var(--text)'}}>{a.title}</div>
                  <div style={{fontSize:12,color:'var(--text-muted)'}}>{a.course_name} • Submitted: {a.submitted_at?.slice(0,10)}</div>
                  {a.feedback && <div style={{fontSize:12,color:'var(--accent)',marginTop:2}}>Feedback: {a.feedback}</div>}
                </div>
                <div style={{textAlign:'right'}}>
                  {a.marks_obtained != null
                    ? <div><span style={{fontSize:18,fontWeight:800,color:'var(--accent)'}}>{a.marks_obtained}</span><span style={{fontSize:12,color:'var(--text-muted)'}}>/{a.max_marks}</span></div>
                    : <span className="badge badge-yellow">Pending Review</span>}
                  <span className={`badge ${a.submission_status==='graded'?'badge-green':'badge-yellow'}`} style={{marginTop:4,display:'block'}}>{a.submission_status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!assignments.length && <div className="empty-state"><ClipboardList/><h3>No assignments</h3><p>No assignments found for your courses.</p></div>}

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Submit Assignment</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:15,fontWeight:700,color:'var(--text)',marginBottom:4}}>{modal.title}</div>
              <div style={{fontSize:13,color:'var(--text-muted)'}}>{modal.description}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Your Submission</label>
              <textarea className="form-textarea" rows={6} value={text} onChange={e=>setText(e.target.value)} placeholder="Write your answer here..."/>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={submit} disabled={submitting===modal.id}>Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
