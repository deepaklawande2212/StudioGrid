import React, { useState } from 'react';
import { api } from '../api';
import { Sparkles } from 'lucide-react';

export default function AuthPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'CREATOR' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = isRegister
        ? await api.register(form)
        : await api.login({ email: form.email, password: form.password });
      onLogin(user);
    } catch (err) {
      setError(err.message);
    }
  };

  const quickLogin = async (email) => {
    setError('');
    try {
      const user = await api.login({ email, password: '123456' });
      onLogin(user);
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleMode = () => {
    setError('');
    setIsRegister(!isRegister);
  };

  return (
    <div style={{ minHeight: '88vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '430px', padding: '2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <span className="badge badge-type" style={{ marginBottom: '0.75rem' }}>
            <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Increment 2 • Smart Slots & Filters
          </span>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800 }}>
            {isRegister ? 'Create StudioGrid Account' : 'Welcome Back'}
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Book Pune podcasts, cyclorama shoots & brand sets effortlessly.
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', padding: '0.75rem', borderRadius: '10px', marginBottom: '1rem', fontSize: '0.88rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.95rem' }}>
          {isRegister && (
            <>
              <input
                className="input"
                placeholder="Full Name or Studio Name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="CREATOR">Creator / Brand (Book Sets)</option>
                <option value="OWNER">Studio Owner (List Sets)</option>
              </select>
            </>
          )}

          <input
            className="input"
            type="email"
            placeholder="Email address"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <button className="btn btn-primary" type="submit" style={{ width: '100%', padding: '0.8rem' }}>
            {isRegister ? 'Register & Enter' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.1rem', fontSize: '0.88rem', color: 'var(--muted)' }}>
          {isRegister ? 'Already have an account?' : 'New to StudioGrid?'}{' '}
          <span
            onClick={toggleMode}
            style={{ color: '#c084fc', cursor: 'pointer', fontWeight: 600 }}
          >
            {isRegister ? 'Sign In' : 'Create Account'}
          </span>
        </p>

        <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--muted)', textAlign: 'center', marginBottom: '0.65rem' }}>
            1-Click Demo Login (Password: 123456)
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <button type="button" className="btn btn-ghost" style={{ fontSize: '0.78rem', padding: '0.45rem 0.75rem' }} onClick={() => quickLogin('creator@studiogrid.in')}>
              Creator
            </button>
            <button type="button" className="btn btn-ghost" style={{ fontSize: '0.78rem', padding: '0.45rem 0.75rem' }} onClick={() => quickLogin('owner@studiogrid.in')}>
              Owner
            </button>
            <button type="button" className="btn btn-ghost" style={{ fontSize: '0.78rem', padding: '0.45rem 0.75rem' }} onClick={() => quickLogin('admin@studiogrid.in')}>
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}