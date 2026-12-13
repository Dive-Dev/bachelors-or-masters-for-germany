import React, { useState } from 'react';
import { X, Lock, Mail, User, KeyRound, CheckCircle2, AlertCircle, Server } from 'lucide-react';
import { getApiBase, setApiBaseOverride, safeJson } from '../config';
import {
  localLogin,
  localSignup,
  localForgotPassword,
  localResetPassword,
} from '../localAuth';

export default function AuthModal({ isOpen, onClose, onAuthSuccess, currentWorkspace }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devCodeHint, setDevCodeHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showServerCfg, setShowServerCfg] = useState(false);
  const [serverUrl, setServerUrl] = useState(() => getApiBase());

  if (!isOpen) return null;

  const clearFeedback = () => {
    setError('');
    setSuccessMsg('');
  };

  const switchMode = (nextMode) => {
    clearFeedback();
    setDevCodeHint('');
    setMode(nextMode);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      let data = null;
      const base = getApiBase();
      try {
        const res = await fetch(`${base}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        data = await safeJson(res);
        if (data && !res.ok) throw new Error(data.error || 'Login failed');
      } catch (err) {
        if (err.message && err.message !== 'Failed to fetch') throw err;
      }
      if (!data) {
        data = await localLogin({ email, password });
      }
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      let data = null;
      const base = getApiBase();
      try {
        const res = await fetch(`${base}/api/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, initialWorkspace: currentWorkspace }),
        });
        data = await safeJson(res);
        if (data && !res.ok) throw new Error(data.error || 'Signup failed');
      } catch (err) {
        if (err.message && err.message !== 'Failed to fetch') throw err;
      }
      if (!data) {
        data = await localSignup({ name, email, password, initialWorkspace: currentWorkspace });
      }
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      let data = null;
      const base = getApiBase();
      try {
        const res = await fetch(`${base}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        data = await safeJson(res);
        if (data && !res.ok) throw new Error(data.error || 'Request failed');
      } catch (err) {
        if (err.message && err.message !== 'Failed to fetch') throw err;
      }
      if (!data) {
        data = localForgotPassword({ email });
      }
      setSuccessMsg(data.message);
      if (data.devResetCode) {
        setDevCodeHint(data.devResetCode);
      }
      setMode('reset');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      let data = null;
      const base = getApiBase();
      try {
        const res = await fetch(`${base}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code: resetCode, newPassword }),
        });
        data = await safeJson(res);
        if (data && !res.ok) throw new Error(data.error || 'Reset failed');
      } catch (err) {
        if (err.message && err.message !== 'Failed to fetch') throw err;
      }
      if (!data) {
        data = await localResetPassword({ email, code: resetCode, newPassword });
      }
      setSuccessMsg(data.message);
      setDevCodeHint('');
      setPassword('');
      setMode('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '440px' }} onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem' }}>
              {mode === 'login' && 'Log In to Your Account'}
              {mode === 'signup' && 'Create Free Account'}
              {mode === 'forgot' && 'Forgot Password'}
              {mode === 'reset' && 'Enter Reset Code'}
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
              Sync your Winter 2027 applications, SOPs & CV across devices.
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        {(mode === 'login' || mode === 'signup') && (
          <div className="tabs" style={{ marginBottom: '16px' }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => switchMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'signup' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => switchMode('signup')}
            >
              Sign Up
            </button>
          </div>
        )}

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.83rem',
              marginBottom: '12px',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.83rem',
              marginBottom: '12px',
              display: 'flex',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {devCodeHint && (
          <div
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              color: '#92400e',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.82rem',
              marginBottom: '12px',
            }}
          >
            <strong>Dev Mode Reset Code:</strong> <code>{devCodeHint}</code> (In production with
            SMTP, this is emailed to you.)
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="field">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="email"
                  required
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="password"
                  required
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignup}>
            <div className="field">
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="text"
                  required
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="email"
                  required
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>Password (min. 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="password"
                  required
                  minLength={6}
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot}>
            <div className="field">
              <label>Registered Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="email"
                  required
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: '10px' }}
              disabled={loading}
            >
              {loading ? 'Generating code...' : 'Send 6-Digit Reset Code'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() => switchMode('login')}
            >
              Back to Log In
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleReset}>
            <div className="field">
              <label>6-Digit Reset Code</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="text"
                  required
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="123456"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label>New Password (min. 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#64748b" style={{ position: 'absolute', left: '11px', top: '12px' }} />
                <input
                  type="password"
                  required
                  minLength={6}
                  className="input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginBottom: '10px' }}
              disabled={loading}
            >
              {loading ? 'Updating password...' : 'Reset Password'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={() => switchMode('login')}
            >
              Back to Log In
            </button>
          </form>
        )}

        {/* Optional Local / Custom Backend Connection */}
        <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
          <button
            type="button"
            onClick={() => setShowServerCfg((v) => !v)}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Server size={13} />
            {getApiBase() ? `Connected Server: ${getApiBase()}` : 'Connect Local / Custom Backend Server (Optional)'}
          </button>

          {showServerCfg && (
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                className="input"
                style={{ fontSize: '0.8rem', padding: '7px 10px' }}
                placeholder="http://localhost:4000"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setServerUrl('http://localhost:4000');
                    setApiBaseOverride('http://localhost:4000');
                    setSuccessMsg('Backend URL set to http://localhost:4000');
                  }}
                >
                  Use Local (localhost:4000)
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setApiBaseOverride(serverUrl);
                    setSuccessMsg(serverUrl ? `Backend URL saved: ${serverUrl}` : 'Switched to local browser mode');
                  }}
                >
                  Save URL
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
