import React, { useState, useEffect } from 'react';
import { CheckSquare, Save } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function StaffAttendance() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/staff/courses').then(r => setCourses(r.data));
  }, []);

  const loadStudents = async () => {
    if (!selectedCourse || !date) return toast.error('Select course and date');
    setLoading(true);
    try {
      const r = await api.get(`/staff/attendance/${selectedCourse}?date=${date}`);
      setStudents(r.data.map(s => ({ ...s, currentStatus: s.status || 'present' })));
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  };

  const toggleStatus = (id) => {
    setStudents(prev => prev.map(s => s.id === id
      ? { ...s, currentStatus: s.currentStatus === 'present' ? 'absent' : s.currentStatus === 'absent' ? 'late' : 'present' }
      : s
    ));
  };

  const saveAttendance = async () => {
    setSaving(true);
    try {
      await api.post('/staff/attendance', {
        course_id: selectedCourse,
        date,
        attendance: students.map(s => ({ student_id: s.id, status: s.currentStatus }))
      });
      toast.success('Attendance saved!');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const markAll = (status) => setStudents(prev => prev.map(s => ({ ...s, currentStatus: status })));

  const statusColor = { present: 'badge-green', absent: 'badge-red', late: 'badge-yellow' };

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Mark Attendance</div><div className="section-sub">Record student attendance for your classes</div></div>
      </div>

      <div className="card" style={{marginBottom:20}}>
        <div className="grid grid-3" style={{gap:12,marginBottom:16}}>
          <div className="form-group" style={{marginBottom:0}}>
            <label className="form-label">Course</label>
            <select className="form-select" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
              <option value="">Select course</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
            </select>
          </div>
          <div className="form-group" style={{marginBottom:0}}>
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)}/>
          </div>
          <div style={{display:'flex',alignItems:'flex-end'}}>
            <button className="btn btn-primary" onClick={loadStudents} style={{width:'100%',justifyContent:'center'}} disabled={loading}>
              {loading ? 'Loading...' : 'Load Students'}
            </button>
          </div>
        </div>
      </div>

      {students.length > 0 && (
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:16,flexWrap:'wrap',gap:8}}>
            <div>
              <div className="section-title">Students ({students.length})</div>
              <div style={{fontSize:12,color:'var(--text-muted)',marginTop:2}}>
                Present: {students.filter(s=>s.currentStatus==='present').length} | 
                Absent: {students.filter(s=>s.currentStatus==='absent').length} | 
                Late: {students.filter(s=>s.currentStatus==='late').length}
              </div>
            </div>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
              <button className="btn btn-success btn-sm" onClick={() => markAll('present')}>All Present</button>
              <button className="btn btn-danger btn-sm" onClick={() => markAll('absent')}>All Absent</button>
              <button className="btn btn-primary" onClick={saveAttendance} disabled={saving}><Save size={14}/>Save</button>
            </div>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:10}}>
            {students.map(s => (
              <div key={s.id} onClick={() => toggleStatus(s.id)} style={{
                padding:'12px 14px',
                borderRadius:8,
                background:'var(--bg-card2)',
                cursor:'pointer',
                border:`2px solid ${s.currentStatus==='present'?'rgba(16,185,129,0.3)':s.currentStatus==='absent'?'rgba(239,68,68,0.3)':'rgba(245,158,11,0.3)'}`,
                transition:'all 0.15s',
                userSelect:'none',
                display:'flex',alignItems:'center',gap:10
              }}>
                <div style={{width:34,height:34,borderRadius:'50%',background:'var(--bg-card)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,color:'var(--text)',fontSize:13,flexShrink:0}}>
                  {s.name?.[0]}
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600,color:'var(--text)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{s.name}</div>
                  <div style={{fontSize:11,color:'var(--text-muted)'}}>{s.roll_number}</div>
                </div>
                <span className={`badge ${statusColor[s.currentStatus]}`} style={{fontSize:10}}>{s.currentStatus}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
