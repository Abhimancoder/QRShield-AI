import React, { useState } from 'react';
import {
  Settings,
  Sliders,
  Key,
  ShieldCheck,
  Bell,
  Save,
  CheckCircle,
  AlertTriangle,
  Server
} from 'lucide-react';
import './PageStyles.css';

export default function SettingsPage() {
  const [savedToast, setSavedToast] = useState(false);
  const [strictRedirects, setStrictRedirects] = useState(true);
  const [autoFlagIPs, setAutoFlagIPs] = useState(true);
  const [lowThreshold, setLowThreshold] = useState(29);
  const [mediumThreshold, setMediumThreshold] = useState(59);
  const [highThreshold, setHighThreshold] = useState(79);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">System Configuration</span>
          <h2 className="page-title">Platform Settings & Security Parameters</h2>
          <p className="page-subtitle">
            Configure heuristic risk scoring boundaries, third-party threat feeds, and strict zero-execution scanner policies.
          </p>
        </div>
        <button className="btn-primary" onClick={handleSave}>
          <Save size={16} />
          <span>Save Preferences</span>
        </button>
      </div>

      {savedToast && (
        <div className="operation-toast">
          <CheckCircle size={16} color="#00f5d4" />
          <span>Settings successfully updated in local environment!</span>
        </div>
      )}

      {/* Risk Threshold Boundaries */}
      <div className="card">
        <div className="card-header-row">
          <h4>Heuristic Risk Scoring Boundaries (0 – 100 Scale)</h4>
          <span className="badge badge-low">Configurable</span>
        </div>
        <p className="section-note">
          Define the cutoff scores used by the Security Analyzer to categorize threat levels:
        </p>
        <div className="scenarios-grid">
          <div className="scenario-item">
            <strong style={{ color: 'var(--risk-low)' }}>Low Risk Ceiling</strong>
            <p>Scores 0 through {lowThreshold} are treated as legitimate and safe.</p>
            <input
              type="range"
              min="15"
              max="40"
              value={lowThreshold}
              onChange={(e) => setLowThreshold(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-cyan)' }}>Current: {lowThreshold} pts</span>
          </div>

          <div className="scenario-item">
            <strong style={{ color: 'var(--risk-medium)' }}>Medium Risk Ceiling</strong>
            <p>Scores {lowThreshold + 1} through {mediumThreshold} trigger caution warnings.</p>
            <input
              type="range"
              min="45"
              max="65"
              value={mediumThreshold}
              onChange={(e) => setMediumThreshold(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-cyan)' }}>Current: {mediumThreshold} pts</span>
          </div>

          <div className="scenario-item">
            <strong style={{ color: 'var(--risk-high)' }}>High Risk Ceiling</strong>
            <p>Scores {mediumThreshold + 1} through {highThreshold} require strict manual authorization.</p>
            <input
              type="range"
              min="70"
              max="85"
              value={highThreshold}
              onChange={(e) => setHighThreshold(Number(e.target.value))}
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-cyan)' }}>Current: {highThreshold} pts</span>
          </div>
        </div>
      </div>

      {/* Scanner Safety Rules */}
      <div className="card">
        <h4>Strict Scanner Safety Policies</h4>
        <div className="staged-list" style={{ marginTop: '16px' }}>
          <div className="staged-item" style={{ justifyContent: 'space-between' }}>
            <div>
              <strong>Enforce Zero-Execution Sandbox</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Never launch target URLs automatically. Scanned links remain passive text strings.
              </p>
            </div>
            <span className="badge badge-low">Always Enforced</span>
          </div>

          <div className="staged-item" style={{ justifyContent: 'space-between' }}>
            <div>
              <strong>Auto-Flag Raw IP Addresses as Critical</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Assign immediate 80+ risk score whenever an extracted URL uses a direct IP instead of a domain name.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoFlagIPs}
              onChange={(e) => setAutoFlagIPs(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: 'var(--accent-cyan)' }}
            />
          </div>

          <div className="staged-item" style={{ justifyContent: 'space-between' }}>
            <div>
              <strong>Deep Redirect Chain Inspection</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Follow HTTP 301/302 redirects server-side without executing embedded JavaScript or downloading files.
              </p>
            </div>
            <input
              type="checkbox"
              checked={strictRedirects}
              onChange={(e) => setStrictRedirects(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: 'var(--accent-cyan)' }}
            />
          </div>
        </div>
      </div>

      {/* External API Key Configuration */}
      <div className="card">
        <h4>Threat Intelligence API Credentials</h4>
        <p className="section-note">
          Connect external threat feeds. Values are preserved securely in backend environment variables (`.env`).
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Google Safe Browsing API Key (Optional)
            </label>
            <input
              type="password"
              className="text-input"
              placeholder="••••••••••••••••••••••••••••••••"
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              VirusTotal V3 Public Key (Optional)
            </label>
            <input
              type="password"
              className="text-input"
              placeholder="••••••••••••••••••••••••••••••••"
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
