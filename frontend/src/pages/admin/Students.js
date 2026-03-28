import React, { useState, useEffect } from 'react';
import { GraduationCap, Search, Edit2, Trash2, Eye } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});

  const load = async () => {
    const [s, d] = await Promise.all([api.get('/admin/students'), api.get('/shared/departments')]);
    setStudents(s.data); setDepartments(d.data); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openEdit = (s) => { setEditModal(s); setForm({ name: s.name, phone: s.phone||'', address: s.address||'', department_id: s.department_id||'', semester: s.semester||1, year: s.year||1, batch: s.batch||'' }); };

  const save = async () => {
    try {
      await api.put(`/admin/students/${editModal.id}`, form);
      toast.success('Student updated!');
      setEditModal(null);
      load();
    } catch { toast.error('Failed to update'); }
  };

  const deactivate = async (id) => {
    if (!window.confirm('Deactivate this student?')) return;
    try { await api.delete(`/admin/students/${id}`); toast.success('Deactivated'); load(); }
    catch { toast.error('Failed'); }
  };

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Students</div><div className="section-sub">{students.length} registered students</div></div>
      </div>

      <div className="card" style={{marginBottom:16}}>
        <div className="search-box">
          <Search size={16}/>
          <input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)}/>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Student</th><th>Roll No.</th><th>Department</th><th>Semester</th><th>Batch</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'white',flexShrink:0}}>{s.name?.[0]}</div>
                      <div>
                        <div style={{fontWeight:600,fontSize:13.5}}>{s.name}</div>
                        <div style={{fontSize:11.5,color:'var(--text-muted)'}}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:12}}>{s.roll_number}</span></td>
                  <td><span className="badge badge-blue">{s.dept_name||'—'}</span></td>
                  <td>Sem {s.semester}</td>
                  <td>{s.batch||'—'}</td>
                  <td><span className={`badge ${s.is_active?'badge-green':'badge-red'}`}>{s.is_active?'Active':'Inactive'}</span></td>
                  <td>
                    <div style={{display:'flex',gap:6}}>
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)} title="Edit"><Edit2 size={13}/></button>
                      <button className="btn btn-danger btn-sm" onClick={() => deactivate(s.id)} title="Deactivate"><Trash2 size={13}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && <div className="empty-state"><GraduationCap/><h3>No students found</h3></div>}
      </div>

      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Edit Student</div><button className="btn btn-secondary btn-sm" onClick={() => setEditModal(null)}>✕</button></div>
            <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Department</label>
              <select className="form-select" value={form.department_id} onChange={e=>setForm(f=>({...f,department_id:e.target.value}))}>
                <option value="">Select dept</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="grid grid-3">
              <div className="form-group"><label className="form-label">Semester</label><input className="form-input" type="number" min={1} max={8} value={form.semester} onChange={e=>setForm(f=>({...f,semester:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Year</label><input className="form-input" type="number" min={1} max={4} value={form.year} onChange={e=>setForm(f=>({...f,year:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Batch</label><input className="form-input" value={form.batch} onChange={e=>setForm(f=>({...f,batch:e.target.value}))} placeholder="e.g. 2021-25"/></div>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
              <button className="btn btn-secondary" onClick={() => setEditModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
