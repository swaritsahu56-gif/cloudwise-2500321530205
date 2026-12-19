import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { api } from '../api/client';

export default function AuthModal({ onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submitForm(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ name, email, password });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loginAsEvaluator() {
    setError('');
    setLoading(true);
    try {
      const res = await api.login({
        email: 'evaluator@abescloud.edu',
        password: 'Eval@Cloud2026!',
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.05rem' }}>
            <KeyRound size={18} color="#2563eb" />
            {mode === 'login' ? 'Sign in to CloudWise' : 'Create Student Account'}
          </h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close">
            <X size={15} />
          </button>
        </div>

        <div
          style={{
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 8,
            padding: '10px 12px',
            marginBottom: 14,
            fontSize: '0.8rem',
          }}
        >
          <div style={{ fontWeight: 700, color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={15} /> Evaluator Test Account
          </div>
          <div style={{ marginTop: 4, color: '#1e3a8a' }}>
            Email: <code className="mono">evaluator@abescloud.edu</code>
            <br />
            Password: <code className="mono">Eval@Cloud2026!</code>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ marginTop: 8, width: '100%' }}
            onClick={loginAsEvaluator}
            disabled={loading}
          >
            1-Click Sign In as Evaluator
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: 1 }}
            onClick={() => { setMode('register'); setError(''); }}
          >
            Register
          </button>
        </div>

        <form onSubmit={submitForm}>
          {mode === 'register' && (
            <div className="field-group">
              <label className="field-label">Full Name</label>
              <input
                className="input"
                type="text"
                required
                placeholder="Swarit Sahu"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}
          <div className="field-group">
            <label className="field-label">Email</label>
            <input
              className="input"
              type="email"
              required
              placeholder="name@abes.ac.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field-group">
            <label className="field-label">Password</label>
            <input
              className="input"
              type="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && (
            <div style={{ color: '#e11d48', fontSize: '0.8rem', marginBottom: 10, fontWeight: 600 }}>
              {error}
            </div>
          )}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
