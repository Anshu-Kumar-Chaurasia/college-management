import React, { useState, useEffect } from 'react';
import { UserCog, Save } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const endpoint = `/${user?.role}/profile`;

  useEffect(() => {
    api.get(endpoint).then(r => {
      setProfile(r.data);
      setForm({ name: r.data.name || '', phone: r.data.phone || '', address: r.data.address || '' });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try {
      await api.put('/auth/profile', form);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match');
    setSaving(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">My Profile</div><div className="section-sub">Manage your account information</div></div>
      </div>

      <div className="grid grid-2">
        <div style={{display:'flex',flexDirection:'column',gap:20}}>
          {/* Profile card */}
          <div className="card">
            <div style={{display:'flex',alignItems:'center',gap:16,marginBottom:20}}>
              <div style={{width:60,height:60,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,fontWeight:800,color:'white'}}>
                {profile?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{fontSize:18,fontWeight:800,color:'var(--text)'}}>{profile?.name}</div>
                <div style={{fontSize:13,color:'var(--text-muted)'}}>{profile?.email}</div>
                <span className={`badge ${user?.role==='student'?'badge-blue':user?.role==='staff'?'badge-green':'badge-purple'}`} style={{marginTop:4,display:'inline-block',textTransform:'capitalize'}}>{user?.role}</span>
              </div>
            </div>

            {user?.role === 'student' && profile && (
              <div>
                <div className="info-row"><span className="info-label">Roll Number</span><span className="info-value" style={{fontFamily:'var(--mono)'}}>{profile.roll_number}</span></div>
                <div className="info-row"><span className="info-label">Department</span><span className="info-value">{profile.dept_name || '—'}</span></div>
                <div className="info-row"><span className="info-label">Semester</span><span className="info-value">{profile.semester}</span></div>
                <div className="info-row"><span className="info-label">Batch</span><span className="info-value">{profile.batch || '—'}</span></div>
                <div className="info-row"><span className="info-label">Blood Group</span><span className="info-value">{profile.blood_group || '—'}</span></div>
              </div>
            )}
            {user?.role === 'staff' && profile && (
              <div>
                <div className="info-row"><span className="info-label">Employee ID</span><span className="info-value" style={{fontFamily:'var(--mono)'}}>{profile.employee_id}</span></div>
                <div className="info-row"><span className="info-label">Department</span><span className="info-value">{profile.dept_name || '—'}</span></div>
                <div className="info-row"><span className="info-label">Designation</span><span className="info-value">{profile.designation || '—'}</span></div>
                <div className="info-row"><span className="info-label">Qualification</span><span className="info-value">{profile.qualification || '—'}</span></div>
                <div className="info-row"><span className="info-label">Experience</span><span className="info-value">{profile.experience} years</span></div>
              </div>
            )}
          </div>

          {/* Edit Profile */}
          <div className="card">
            <div className="section-title" style={{marginBottom:16}}>Edit Profile</div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/>
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea className="form-textarea" rows={3} value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))}/>
            </div>
            <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
              <Save size={15}/>Save Changes
            </button>
          </div>
        </div>

        {/* Change Password */}
        <div className="card" style={{height:'fit-content'}}>
          <div className="section-title" style={{marginBottom:16}}>Change Password</div>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input className="form-input" type="password" value={pwForm.currentPassword} onChange={e=>setPwForm(f=>({...f,currentPassword:e.target.value}))}/>
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" value={pwForm.newPassword} onChange={e=>setPwForm(f=>({...f,newPassword:e.target.value}))}/>
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input className="form-input" type="password" value={pwForm.confirm} onChange={e=>setPwForm(f=>({...f,confirm:e.target.value}))}/>
          </div>
          <button className="btn btn-primary" onClick={changePassword} disabled={saving}>
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
}
