import React, { useState, useEffect } from 'react';
import { CheckSquare } from 'lucide-react';
import api from '../../utils/api';

export default function StudentAttendance() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/attendance').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Attendance Record</div><div className="section-sub">Track your attendance across all courses</div></div>
      </div>

      {/* Summary */}
      <div className="grid grid-3" style={{marginBottom:24}}>
        {data?.summary?.map(s => {
          const pct = s.total ? Math.round((s.present/s.total)*100) : 0;
          return (
            <div key={s.code} className="card">
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:'var(--text)'}}>{s.name}</div>
                  <div style={{fontSize:12,color:'var(--text-muted)'}}>{s.code}</div>
                </div>
                <span className={`badge ${pct>=75?'badge-green':pct>=60?'badge-yellow':'badge-red'}`}>{pct}%</span>
              </div>
              <div className="progress-bar" style={{marginBottom:8}}>
                <div className="progress-fill" style={{width:`${pct}%`,background:pct>=75?'var(--accent)':pct>=60?'var(--warning)':'var(--danger)'}}/>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:12,color:'var(--text-muted)'}}>
                <span>Present: {s.present}/{s.total}</span>
                <span style={{color:pct<75?'var(--danger)':'inherit'}}>{pct<75?`Need ${Math.ceil(0.75*s.total-s.present)} more`:'Good'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed records */}
      <div className="card">
        <div className="section-title" style={{marginBottom:16}}>Detailed Records</div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Date</th><th>Course</th><th>Code</th><th>Status</th></tr></thead>
            <tbody>
              {data?.records?.map(r => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.course_name}</td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:12}}>{r.code}</span></td>
                  <td><span className={`badge ${r.status==='present'?'badge-green':r.status==='late'?'badge-yellow':'badge-red'}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!data?.records?.length && <div className="empty-state"><CheckSquare/><h3>No records</h3><p>No attendance records found.</p></div>}
      </div>
    </div>
  );
}
