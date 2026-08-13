import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Database, ShieldCheck, ArrowRight, UserCheck, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const [email, setEmail] = useState('admin@enterprise.com');
  const [password, setPassword] = useState('password123');
  const [seedUsers, setSeedUsers] = useState([]);
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/auth/seed-users')
      .then(res => res.json())
      .then(data => setSeedUsers(data))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    }
  };

  const handlePresetSelect = (presetEmail) => {
    setEmail(presetEmail);
    setPassword('password123');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 50% 30%, rgba(99, 102, 241, 0.15) 0%, transparent 60%), #0b0f19',
      padding: '2rem'
    }}>
      <div style={{ width: '900px', maxWidth: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', alignItems: 'stretch' }}>
        
        {/* Left Side: Brand & Quick Preset Logins */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderColor: 'var(--primary)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div className="sidebar-logo-icon">
                <Database size={22} />
              </div>
              <h2 style={{ fontSize: '1.25rem', color: 'white', fontWeight: 800 }}>Enterprise MERN</h2>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Production MERN platform showcasing MongoDB Aggregations, Mongoose populate, JWT Authentication, and RBAC Permission guards.
            </p>

            <h3 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-cyan)', marginBottom: '0.85rem', fontWeight: 700 }}>
              ⚡ Quick Preset Logins (Instant RBAC Testing)
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {seedUsers.map((u) => (
                <div 
                  key={u._id}
                  onClick={() => handlePresetSelect(u.email)}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    background: email === u.email ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.03)',
                    border: email === u.email ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <UserCheck size={16} style={{ color: email === u.email ? 'var(--primary)' : 'var(--text-muted)' }} />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>{u.name}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--text-secondary)' }}>{u.email}</div>
                    </div>
                  </div>
                  <span className={`badge ${u.roleId?.name === 'ADMIN' ? 'badge-rose' : u.roleId?.name === 'MANAGER' ? 'badge-amber' : 'badge-indigo'}`}>
                    {u.roleId?.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Default Password: <code style={{ color: 'var(--accent-amber)', fontFamily: 'var(--font-mono)' }}>password123</code>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>Sign In to Portal</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Enter user credentials to generate JWT bearer token.
          </p>

          {error && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: 'var(--radius-md)', color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '1rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', fontWeight: 500 }}>Email Address</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem', fontWeight: 500 }}>Password</label>
              <input
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Authenticating...' : (
                <>
                  <KeyRound size={16} />
                  Login to Enterprise App
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
