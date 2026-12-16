import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Shield,
  Lock,
  Mail,
  User,
  X,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import './AuthModal.css';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('analyst');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === 'login') {
      const res = await login(email, password);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Failed to authenticate');
      }
    } else {
      const res = await register(username, email, password, role);
      if (res.success) {
        onClose();
      } else {
        setError(res.error || 'Failed to register account');
      }
    }
    setLoading(false);
  };

  const fillDemoCredentials = () => {
    setEmail('analyst@qrshield.io');
    setPassword('Password123!');
  };

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card auth-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="auth-close-btn" onClick={onClose} aria-label="Close authentication modal">
          <X size={18} />
        </button>

        {/* Brand Icon Header */}
        <div className="auth-modal-header">
          <div className="auth-shield-icon">
            <Shield size={28} color="#00f5d4" />
          </div>
          <h3>{mode === 'login' ? 'Analyst Access Portal' : 'Register New Analyst'}</h3>
          <p className="auth-subtitle">
            {mode === 'login'
              ? 'Authenticate to unlock elevated forensic controls and SIEM telemetry.'
              : 'Join the QRShield AI threat intelligence and quishing defense platform.'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="auth-tab-bar">
          <button
            type="button"
            className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setError(null); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => { setMode('register'); setError(null); }}
          >
            Register Account
          </button>
        </div>

        {/* Demo Credentials Quick Inject */}
        {mode === 'login' && (
          <button type="button" className="demo-credentials-pill" onClick={fillDemoCredentials}>
            <Sparkles size={14} color="#00f5d4" />
            <span>Use Demo SecOps Admin Credentials</span>
          </button>
        )}

        {/* Error Callout */}
        {error && (
          <div className="auth-error-box">
            <AlertCircle size={15} color="#e63946" />
            <span>{error}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'register' && (
            <div className="auth-field-group">
              <label>Analyst Username</label>
              <div className="auth-input-wrapper">
                <User size={16} className="auth-input-icon" />
                <input
                  type="text"
                  placeholder="e.g. sarah_chen"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-field-group">
            <label>Work Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={16} className="auth-input-icon" />
              <input
                type="email"
                placeholder="analyst@qrshield.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field-group">
            <label>Security Password</label>
            <div className="auth-input-wrapper">
              <Lock size={16} className="auth-input-icon" />
              <input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="auth-field-group">
              <label>Assign Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="analyst">Threat Intelligence Analyst</option>
                <option value="auditor">Compliance Auditor (Read-Only)</option>
                <option value="admin">SecOps Administrator (Full Access)</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn-primary auth-submit-btn" disabled={loading}>
            <KeyRound size={16} />
            <span>{loading ? 'Authenticating...' : mode === 'login' ? 'Authenticate Session' : 'Create Account'}</span>
          </button>
        </form>

        {/* Security Trust Indicators */}
        <div className="auth-security-footer">
          <span>🔒 256-Bit TLS</span>
          <span>•</span>
          <span>🛡️ Encrypted JWT Session</span>
          <span>•</span>
          <span>⚡ RBAC Enforced</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
