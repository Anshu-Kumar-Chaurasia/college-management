import React, { useState, useEffect } from 'react';
import { DollarSign, Megaphone, Calendar, BarChart3, Plus, Trash2, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../utils/api';
import toast from 'react-hot-toast';

// --- FEES ---
export function AdminFees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ student_id:'', amount:'', fee_type:'Tuition Fee', semester:1, due_date:'' });

  const load = async () => {
    const [f,s] = await Promise.all([api.get('/admin/fees'), api.get('/admin/students')]);
    setFees(f.data); setStudents(s.data); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.student_id || !form.amount || !form.due_date) return toast.error('Fill required fields');
    try { await api.post('/admin/fees', form); toast.success('Fee record created!'); setShowModal(false); load(); }
    catch { toast.error('Failed'); }
  };

  const markPaid = async (id) => {
    try { await api.put(`/admin/fees/${id}/pay`); toast.success('Marked as paid!'); load(); }
    catch { toast.error('Failed'); }
  };

  const total = fees.reduce((s,f)=>s+f.amount,0);
  const paid = fees.filter(f=>f.status==='paid').reduce((s,f)=>s+f.amount,0);
  const pending = fees.filter(f=>f.status==='pending').reduce((s,f)=>s+f.amount,0);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Fee Management</div><div className="section-sub">{fees.length} fee records</div></div><button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>Add Fee Record</button></div>
      <div className="grid grid-3" style={{marginBottom:20}}>
        <div className="stat-card"><div className="stat-icon" style={{background:'rgba(59,130,246,0.15)'}}><DollarSign size={20} color="#3b82f6"/></div><div className="stat-value">₹{total.toLocaleString()}</div><div className="stat-label">Total Amount</div></div>
        <div className="stat-card"><div className="stat-icon" style={{background:'rgba(16,185,129,0.15)'}}><DollarSign size={20} color="#10b981"/></div><div className="stat-value">₹{paid.toLocaleString()}</div><div className="stat-label">Collected</div></div>
        <div className="stat-card"><div className="stat-icon" style={{background:'rgba(239,68,68,0.15)'}}><DollarSign size={20} color="#ef4444"/></div><div className="stat-value">₹{pending.toLocaleString()}</div><div className="stat-label">Pending</div></div>
      </div>
      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Student</th><th>Roll No.</th><th>Type</th><th>Amount</th><th>Sem</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {fees.map(f => (
                <tr key={f.id}>
                  <td style={{fontWeight:600}}>{f.student_name}</td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:12}}>{f.roll_number}</span></td>
                  <td>{f.fee_type}</td>
                  <td style={{fontWeight:700}}>₹{f.amount.toLocaleString()}</td>
                  <td>{f.semester}</td>
                  <td style={{fontSize:12,color:'var(--text-muted)'}}>{f.due_date}</td>
                  <td><span className={`badge ${f.status==='paid'?'badge-green':'badge-red'}`}>{f.status}</span></td>
                  <td>{f.status==='pending' && <button className="btn btn-success btn-sm" onClick={() => markPaid(f.id)}><CheckCircle size={13}/>Pay</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!fees.length && <div className="empty-state"><DollarSign/><h3>No fee records</h3></div>}
      </div>
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Add Fee Record</div><button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button></div>
            <div className="form-group"><label className="form-label">Student *</label><select className="form-select" value={form.student_id} onChange={e=>setForm(f=>({...f,student_id:e.target.value}))}><option value="">Select student</option>{students.map(s=><option key={s.id} value={s.id}>{s.name} ({s.roll_number})</option>)}</select></div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Fee Type</label><input className="form-input" value={form.fee_type} onChange={e=>setForm(f=>({...f,fee_type:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Amount (₹) *</label><input className="form-input" type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/></div>
            </div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Semester</label><input className="form-input" type="number" value={form.semester} onChange={e=>setForm(f=>({...f,semester:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Due Date *</label><input className="form-input" type="date" value={form.due_date} onChange={e=>setForm(f=>({...f,due_date:e.target.value}))}/></div>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Create</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- ANNOUNCEMENTS ---
export function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title:'', content:'', target_role:'all', priority:'normal' });
  const [loading, setLoading] = useState(true);

  const load = () => { api.get('/admin/announcements').then(r => { setItems(r.data); setLoading(false); }); };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.title || !form.content) return toast.error('Fill all fields');
    try { await api.post('/admin/announcements', form); toast.success('Posted!'); setShowModal(false); setForm({title:'',content:'',target_role:'all',priority:'normal'}); load(); }
    catch { toast.error('Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await api.delete(`/admin/announcements/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Announcements</div></div><button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>Post</button></div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {items.map(a => (
          <div key={a.id} className="card" style={{borderLeft:`3px solid ${a.priority==='high'?'var(--danger)':'var(--primary)'}`}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
              <div style={{fontSize:15,fontWeight:700,color:'var(--text)'}}>{a.title}</div>
              <div style={{display:'flex',gap:8}}>
                {a.priority==='high'&&<span className="badge badge-red">High</span>}
                <span className={`badge ${a.target_role==='all'?'badge-blue':a.target_role==='student'?'badge-green':'badge-purple'}`}>{a.target_role}</span>
                <button className="btn btn-danger btn-sm" onClick={() => del(a.id)}><Trash2 size={12}/></button>
              </div>
            </div>
            <div style={{fontSize:13.5,color:'var(--text-muted)',lineHeight:1.6}}>{a.content}</div>
            <div style={{fontSize:12,color:'var(--text-dim)',marginTop:10}}>By {a.author} • {a.created_at?.slice(0,10)}</div>
          </div>
        ))}
      </div>
      {!items.length && <div className="empty-state"><Megaphone/><h3>No announcements</h3></div>}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Post Announcement</div><button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button></div>
            <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Content</label><textarea className="form-textarea" rows={4} value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))}/></div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Target</label><select className="form-select" value={form.target_role} onChange={e=>setForm(f=>({...f,target_role:e.target.value}))}><option value="all">Everyone</option><option value="student">Students</option><option value="staff">Staff</option></select></div>
              <div className="form-group"><label className="form-label">Priority</label><select className="form-select" value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}><option value="normal">Normal</option><option value="high">High</option></select></div>
            </div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Post</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- EVENTS ---
export function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title:'', description:'', event_date:'', location:'', type:'general' });
  const [loading, setLoading] = useState(true);

  const load = () => { api.get('/admin/events').then(r => { setEvents(r.data); setLoading(false); }); };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.title || !form.event_date) return toast.error('Fill required fields');
    try { await api.post('/admin/events', form); toast.success('Event created!'); setShowModal(false); setForm({title:'',description:'',event_date:'',location:'',type:'general'}); load(); }
    catch { toast.error('Failed'); }
  };

  const del = async (id) => {
    if (!window.confirm('Delete event?')) return;
    try { await api.delete(`/admin/events/${id}`); toast.success('Deleted'); load(); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Events</div><div className="section-sub">{events.length} events</div></div><button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={15}/>Add Event</button></div>
      <div className="grid grid-2">
        {events.map(e => (
          <div key={e.id} className="card" style={{borderTop:`3px solid ${new Date(e.event_date)>=new Date()?'var(--primary)':'var(--border)'}`}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
              <div style={{fontSize:15,fontWeight:700,color:'var(--text)'}}>{e.title}</div>
              <div style={{display:'flex',gap:8}}>
                <span className={`badge ${e.type==='cultural'?'badge-purple':e.type==='sports'?'badge-green':e.type==='placement'?'badge-blue':'badge-gray'}`}>{e.type}</span>
                <button className="btn btn-danger btn-sm" onClick={() => del(e.id)}><Trash2 size={12}/></button>
              </div>
            </div>
            <div style={{fontSize:13,color:'var(--text-muted)',marginBottom:10}}>{e.description}</div>
            <div style={{fontSize:12.5,color:'var(--primary)'}}><Calendar size={12} style={{display:'inline',marginRight:4}}/>{e.event_date} • 📍{e.location}</div>
          </div>
        ))}
      </div>
      {!events.length && <div className="empty-state"><Calendar/><h3>No events</h3></div>}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">Add Event</div><button className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>✕</button></div>
            <div className="form-group"><label className="form-label">Title *</label><input className="form-input" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" rows={3} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))}/></div>
            <div className="grid grid-2">
              <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" value={form.event_date} onChange={e=>setForm(f=>({...f,event_date:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Type</label><select className="form-select" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}><option value="general">General</option><option value="cultural">Cultural</option><option value="sports">Sports</option><option value="placement">Placement</option></select></div>
            </div>
            <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))}/></div>
            <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={create}>Create</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- REPORTS ---
export function AdminReports() {
  const [attData, setAttData] = useState([]);
  const [feeData, setFeeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const COLORS = ['#3b82f6','#06d6a0','#8b5cf6','#f59e0b','#ef4444'];

  useEffect(() => {
    Promise.all([api.get('/admin/reports/attendance'), api.get('/admin/reports/fees')]).then(([a,f]) => {
      setAttData(a.data); setFeeData(f.data); setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  const feeByType = feeData.reduce((acc,f) => {
    if (!acc[f.fee_type]) acc[f.fee_type] = { name:f.fee_type, paid:0, pending:0 };
    acc[f.fee_type][f.status] = f.total;
    return acc;
  }, {});
  const feeChartData = Object.values(feeByType);

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}><div><div className="section-title">Reports & Analytics</div><div className="section-sub">College-wide statistics and insights</div></div></div>
      <div className="grid grid-2" style={{marginBottom:24}}>
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}>Attendance by Course</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={attData.map(d => ({ name: d.course.slice(0,12)+'...', pct: d.total ? Math.round((d.present_count/d.total_records)*100) : 0 }))}>
              <XAxis dataKey="name" tick={{fontSize:10,fill:'var(--text-muted)'}} tickLine={false} axisLine={false}/>
              <YAxis domain={[0,100]} tick={{fontSize:10,fill:'var(--text-muted)'}} tickLine={false} axisLine={false}/>
              <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8,fontSize:12}} formatter={(v) => [`${v}%`,'Attendance']}/>
              <Bar dataKey="pct" fill="#06d6a0" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="section-title" style={{marginBottom:16}}>Fee Collection by Type</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={feeChartData}>
              <XAxis dataKey="name" tick={{fontSize:10,fill:'var(--text-muted)'}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:10,fill:'var(--text-muted)'}} tickLine={false} axisLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
              <Tooltip contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8,fontSize:12}} formatter={v=>`₹${v?.toLocaleString()}`}/>
              <Bar dataKey="paid" name="Paid" fill="#06d6a0" radius={[4,4,0,0]}/>
              <Bar dataKey="pending" name="Pending" fill="#ef4444" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:16}}>Attendance Summary Table</div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Department</th><th>Course</th><th>Total Records</th><th>Present</th><th>Attendance %</th></tr></thead>
            <tbody>
              {attData.map((d,i) => {
                const pct = d.total_records ? Math.round((d.present_count/d.total_records)*100) : 0;
                return (
                  <tr key={i}>
                    <td><span className="badge badge-purple">{d.dept}</span></td>
                    <td style={{fontWeight:600}}>{d.course}</td>
                    <td>{d.total_records}</td>
                    <td>{d.present_count}</td>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:10}}>
                        <div className="progress-bar" style={{width:80,flexShrink:0}}>
                          <div className="progress-fill" style={{width:`${pct}%`,background:pct>=75?'var(--accent)':pct>=60?'var(--warning)':'var(--danger)'}}/>
                        </div>
                        <span style={{fontSize:12,fontWeight:600,color:pct>=75?'var(--accent)':pct>=60?'var(--warning)':'var(--danger)'}}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
