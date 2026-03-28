import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

const roles = [
  { value: 'student', label: 'Student', icon: '🎓' },
  { value: 'staff', label: 'Faculty', icon: '👨‍🏫' },
  { value: 'admin', label: 'Admin', icon: '🏛️' }
];

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password, role);
        toast.success('Welcome back!');
      } else {
        await signup({ ...form, role });
        toast.success('Account created successfully!');
      }
      navigate(`/${role}/dashboard`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    const demos = {
      student: { email: 'amit@college.edu', password: 'student123' },
      staff: { email: 'rajesh@college.edu', password: 'staff123' },
      admin: { email: 'admin@college.edu', password: 'admin123' },
    };
    setForm(f => ({ ...f, ...demos[role] }));
    toast.success('Demo credentials filled!');
  };

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">C</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)' }}>EduManage Pro</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>College Management System</div>
          </div>
        </div>

        <div className="auth-title">{isLogin ? 'Welcome back' : 'Create account'}</div>
        <div className="auth-sub">
          {isLogin ? 'Sign in to your college portal' : 'Register for the college portal'}
        </div>

        {/* Role selector */}
        <div className="role-selector">
          {roles.map(r => (
            <button
              key={r.value}
              className={`role-btn ${role === r.value ? 'active' : ''}`}
              onClick={() => setRole(r.value)}
              type="button"
            >
              <span className="role-btn-icon">{r.icon}</span>
              {r.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="your@college.edu"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-input"
                type="tel"
                placeholder="Enter your phone number"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
                style={{ paddingRight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', padding: 0, display: 'flex'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginBottom: 12, padding: '11px' }}
            disabled={loading}
          >
            {loading ? <Loader2 size={16} className="spin" /> : null}
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {isLogin && (
          <button
            onClick={fillDemo}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', marginBottom: 12, fontSize: 12 }}
            type="button"
          >
            🚀 Fill Demo Credentials ({role})
          </button>
        )}

        <div style={{ textAlign: 'center', fontSize: 13.5, color: 'var(--text-muted)' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <span
            onClick={() => setIsLogin(!isLogin)}
            style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </span>
        </div>
      </div>

      <style>{`
        .spin { animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
