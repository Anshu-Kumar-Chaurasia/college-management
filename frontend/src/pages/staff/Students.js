import React, { useState, useEffect } from 'react';
import { Users, Search } from 'lucide-react';
import api from '../../utils/api';

export default function StaffStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/staff/students').then(r => { setStudents(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">My Students</div><div className="section-sub">{students.length} students in your department</div></div>
      </div>

      <div className="card" style={{marginBottom:16}}>
        <div className="search-box">
          <Search size={16}/>
          <input placeholder="Search by name or roll number..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Student</th><th>Roll No.</th><th>Email</th><th>Phone</th><th>Semester</th><th>Batch</th></tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'white',flexShrink:0}}>
                        {s.name?.[0]}
                      </div>
                      <div style={{fontWeight:600,fontSize:13.5}}>{s.name}</div>
                    </div>
                  </td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:12}}>{s.roll_number}</span></td>
                  <td style={{fontSize:13,color:'var(--text-muted)'}}>{s.email}</td>
                  <td style={{fontSize:13,color:'var(--text-muted)'}}>{s.phone || '—'}</td>
                  <td><span className="badge badge-blue">Sem {s.semester}</span></td>
                  <td style={{fontSize:13}}>{s.batch || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && <div className="empty-state"><Users/><h3>No students found</h3></div>}
      </div>
    </div>
  );
}
