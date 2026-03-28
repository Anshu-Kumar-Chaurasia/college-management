import React, { useState, useEffect } from 'react';
import { Save, Shield } from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/auth/me'),
      api.get('/admin/dashboard')
    ]).then(([u, d]) => {
      setForm({ name: u.data.name || '', phone: u.data.phone || '', address: u.data.address || '' });
      setStats(d.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    setSaving(true);
    try { await api.put('/auth/profile', form); toast.success('Profile updated!'); }
    catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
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
      <div className="section-header" style={{ marginBottom: 24 }}>
        <div><div className="section-title">Administrator Profile</div><div className="section-sub">Manage your admin account</div></div>
      </div>

      <div className="grid grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Identity card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(59,130,246,0.08))', border: '1px solid rgba(139,92,246,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--purple), var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800, color: 'white' }}>
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>{user?.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user?.email}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                  <Shield size={13} color="var(--purple)" />
                  <span className="badge badge-purple">Super Administrator</span>
                </div>
              </div>
            </div>

            {stats && (
              <div className="grid grid-2" style={{ gap: 10 }}>
                {[
                  { label: 'Students', value: stats.totalStudents, color: 'var(--primary)' },
                  { label: 'Staff', value: stats.totalStaff, color: 'var(--accent)' },
                  { label: 'Courses', value: stats.totalCourses, color: 'var(--purple)' },
                  { label: 'Departments', value: stats.totalDepts, color: 'var(--warning)' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'var(--bg-card2)', borderRadius: 8, padding: '12px 14px', textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Edit profile */}
          <div className="card">
            <div className="section-title" style={{ marginBottom: 16 }}>Edit Profile</div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <textarea className="form-textarea" rows={3} value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            </div>
            <button className="btn btn-primary" onClick={saveProfile} disabled={saving}>
              <Save size={15} /> Save Changes
            </button>
          </div>
        </div>

        {/* Change password */}
        <div className="card" style={{ height: 'fit-content' }}>
          <div className="section-title" style={{ marginBottom: 16 }}>Change Password</div>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input className="form-input" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input className="form-input" type="password" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input className="form-input" type="password" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} />
          </div>
          <button className="btn btn-primary" onClick={changePassword} disabled={saving}>
            Update Password
          </button>

          <div style={{ marginTop: 24, padding: 14, background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)', borderRadius: 8 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--purple)', marginBottom: 6 }}>⚠ Admin Security Tips</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              • Use a strong password with mixed characters<br />
              • Never share your admin credentials<br />
              • Log out when leaving your workstation<br />
              • Change your password regularly
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
