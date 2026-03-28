import React, { useState, useEffect } from 'react';
import { Users, Building2, BookOpen, Plus, Edit2, Trash2, Search } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

// --- STAFF ---
export function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(null);
  const [form, setForm] = useState({});

  const load = async () => {
    const [s,d] = await Promise.all([api.get('/admin/staff'), api.get('/shared/departments')]);
    setStaff(s.data); setDepartments(d.data); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openEdit = (s) => { setEditModal(s); setForm({ name:s.name, phone:s.phone||'', address:s.address||'', department_id:s.department_id||'', designation:s.designation||'', salary:s.salary||'' }); };

  const save = async () => {
    try { await api.put(`/admin/staff/${editModal.id}`, form); toast.success('Staff updated!'); setEditModal(null); load(); }
    catch { toast.error('Failed'); }
  };

  const filtered = staff.filter(s => s.name?.toLowerCase().includes(search.toLowerCase()) || s.employee_id?.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Faculty & Staff</div><div className="section-sub">{staff.length} staff members</div></div></div>
      <div className="card" style={{marginBottom:16}}><div className="search-box"><Search size={16}/><input placeholder="Search staff..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Staff Member</th><th>Employee ID</th><th>Department</th><th>Designation</th><th>Salary</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td><div style={{display:'flex',alignItems:'center',gap:10}}><div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent),var(--primary))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'white'}}>{s.name?.[0]}</div><div><div style={{fontWeight:600,fontSize:13.5}}>{s.name}</div><div style={{fontSize:11.5,color:'var(--text-muted)'}}>{s.email}</div></div></div></td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:12}}>{s.employee_id}</span></td>
                  <td><span className="badge badge-green">{s.dept_name||'—'}</span></td>
                  <td style={{fontSize:13}}>{s.designation||'—'}</td>
                  <td style={{fontSize:13,fontWeight:600}}>₹{s.salary?.toLocaleString()||'—'}</td>
                  <td><span className={`badge ${s.is_active?'badge-green':'badge-red'}`}>{s.is_active?'Active':'Inactive'}</span></td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}><Edit2 size={13}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filtered.length && <div className="empty-state"><Users/><h3>No staff found</h3></div>}
      </div>
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Edit Staff</div><button className="btn btn-secondary btn-sm" onClick={() => setEditModal(null)}>✕</button></div>
            <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Department</label><select className="form-select" value={form.department_id} onChange={e=>setForm(f=>({...f,department_id:e.target.value}))}><option value="">Select</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Designation</label><input className="form-input" value={form.designation} onChange={e=>setForm(f=>({...f,designation:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Salary</label><input className="form-input" type="number" value={form.salary} onChange={e=>setForm(f=>({...f,salary:e.target.value}))}/></div>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn btn-secondary" onClick={() => setEditModal(null)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- DEPARTMENTS ---
export function AdminDepartments() {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', code:'', description:'' });

  const load = () => { api.get('/admin/departments').then(r => { setDepts(r.data); setLoading(false); }); };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.name || !form.code) return toast.error('Name and code required');
    try { await api.post('/admin/departments', form); toast.success('Department created!'); setShowModal(false); setForm({name:'',code:'',description:''}); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try { await api.delete(`/admin/departments/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Departments</div><div className="section-sub">{depts.length} departments</div></div><button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>Add Department</button></div>
      <div className="grid grid-3">
        {depts.map(d => (
          <div key={d.id} className="card">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12}}>
              <div style={{width:44,height:44,background:'rgba(245,158,11,0.15)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:800,color:'var(--warning)'}}>{d.code}</div>
              <button className="btn btn-danger btn-sm" onClick={() => del(d.id)}><Trash2 size={13}/></button>
            </div>
            <div style={{fontSize:15,fontWeight:700,color:'var(--text)',marginBottom:4}}>{d.name}</div>
            <div style={{fontSize:12,color:'var(--text-muted)',marginBottom:12}}>{d.description}</div>
            <div style={{display:'flex',gap:16,fontSize:13}}>
              <div><span style={{fontWeight:700,color:'var(--primary)'}}>{d.student_count}</span> <span style={{color:'var(--text-muted)'}}>students</span></div>
              <div><span style={{fontWeight:700,color:'var(--accent)'}}>{d.staff_count}</span> <span style={{color:'var(--text-muted)'}}>staff</span></div>
            </div>
          </div>
        ))}
      </div>
      {!depts.length && <div className="empty-state"><Building2/><h3>No departments</h3></div>}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Add Department</div><button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button></div>
            <div className="form-group"><label className="form-label">Department Name *</label><input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. Computer Science"/></div>
            <div className="form-group"><label className="form-label">Code *</label><input className="form-input" value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value.toUpperCase()}))} placeholder="e.g. CS"/></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" rows={2} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Create</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- COURSES ---
export function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', code:'', department_id:'', credits:3, description:'', semester:1, year:1 });

  const load = async () => {
    const [c,d] = await Promise.all([api.get('/admin/courses'), api.get('/shared/departments')]);
    setCourses(c.data); setDepartments(d.data); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.name || !form.code || !form.department_id) return toast.error('Fill required fields');
    try { await api.post('/admin/courses', form); toast.success('Course created!'); setShowModal(false); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try { await api.delete(`/admin/courses/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Courses</div><div className="section-sub">{courses.length} courses</div></div><button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>Add Course</button></div>
      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Course</th><th>Code</th><th>Department</th><th>Credits</th><th>Semester</th><th>Enrollments</th><th>Actions</th></tr></thead>
            <tbody>
              {courses.map(c => (
                <tr key={c.id}>
                  <td><div style={{fontWeight:600,fontSize:13.5}}>{c.name}</div><div style={{fontSize:11.5,color:'var(--text-muted)'}}>{c.description?.slice(0,50)}...</div></td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:12,background:'var(--bg-card2)',padding:'2px 8px',borderRadius:4}}>{c.code}</span></td>
                  <td><span className="badge badge-purple">{c.dept_name}</span></td>
                  <td>{c.credits}</td>
                  <td>Sem {c.semester}</td>
                  <td><span style={{fontWeight:700,color:'var(--accent)'}}>{c.enrollment_count}</span></td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => del(c.id)}><Trash2 size={13}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!courses.length && <div className="empty-state"><BookOpen/><h3>No courses</h3></div>}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Add Course</div><button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button></div>
            <div className="form-group"><label className="form-label">Course Name *</label><input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Code *</label><input className="form-input" value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value.toUpperCase()}))}/></div>
              <div className="form-group"><label className="form-label">Credits</label><input className="form-input" type="number" value={form.credits} onChange={e=>setForm(f=>({...f,credits:e.target.value}))}/></div>
            </div>
            <div className="form-group"><label className="form-label">Department *</label><select className="form-select" value={form.department_id} onChange={e=>setForm(f=>({...f,department_id:e.target.value}))}><option value="">Select</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Semester</label><input className="form-input" type="number" min={1} max={8} value={form.semester} onChange={e=>setForm(f=>({...f,semester:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Year</label><input className="form-input" type="number" min={1} max={4} value={form.year} onChange={e=>setForm(f=>({...f,year:e.target.value}))}/></div>
            </div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" rows={2} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Create</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
