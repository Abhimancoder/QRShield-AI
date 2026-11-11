import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Shield,
  Key,
  Lock,
  CheckCircle,
  MoreVertical,
  Mail
} from 'lucide-react';
import './PageStyles.css';

export default function UserManagementPage() {
  const [users] = useState([
    {
      id: 'USR-01',
      name: 'Alex Rivera',
      email: 'alex.rivera@qrshield.io',
      role: 'SecOps Administrator',
      status: 'Active',
      lastLogin: '10 mins ago',
      mfa: 'Enabled'
    },
    {
      id: 'USR-02',
      name: 'Sarah Chen',
      email: 'sarah.c@qrshield.io',
      role: 'Threat Intelligence Analyst',
      status: 'Active',
      lastLogin: '2 hours ago',
      mfa: 'Enabled'
    },
    {
      id: 'USR-03',
      name: 'Marcus Vance',
      email: 'marcus.v@qrshield.io',
      role: 'Compliance Auditor',
      status: 'Pending Verification',
      lastLogin: 'Never',
      mfa: 'Pending'
    }
  ]);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">Phase 7 Access Control</span>
          <h2 className="page-title">User & Role-Based Access Control</h2>
          <p className="page-subtitle">
            Manage cybersecurity analyst access, role-based permissions (RBAC), and multi-factor authentication policies.
          </p>
        </div>
        <button className="btn-primary" onClick={() => alert('Invite analyst modal will connect to backend API in Phase 7!')}>
          <UserPlus size={16} />
          <span>Invite Security Analyst</span>
        </button>
      </div>

      {/* Role Summary Grid */}
      <div className="scenarios-grid">
        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} color="#00f5d4" />
            <strong>SecOps Administrator</strong>
          </div>
          <p>Full control over scanner configuration, API keys, webhook integrations, and user privileges.</p>
        </div>

        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={18} color="#00b4d8" />
            <strong>Threat Intelligence Analyst</strong>
          </div>
          <p>Authorized to initiate scans, run deep URL forensics, flag phishing campaigns, and export reports.</p>
        </div>

        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Lock size={18} color="#8ecae6" />
            <strong>Auditor / Read-Only</strong>
          </div>
          <p>View-only access to scan logs, threat telemetry statistics, and generated compliance reports.</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="card">
        <div className="card-header-row">
          <h4>Authorized Security Personnel</h4>
          <span className="badge badge-low">{users.length} Active Accounts</span>
        </div>
        <div className="activity-table-wrapper">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Analyst Name</th>
                <th>Email Address</th>
                <th>Assigned Role</th>
                <th>Account Status</th>
                <th>MFA Security</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td><span style={{ color: 'var(--text-cyan)' }}>{u.email}</span></td>
                  <td><span className="flag-tag">{u.role}</span></td>
                  <td>
                    <span className={`badge ${u.status === 'Active' ? 'badge-low' : 'badge-medium'}`}>
                      {u.status}
                    </span>
                  </td>
                  <td><span style={{ color: u.mfa === 'Enabled' ? 'var(--risk-low)' : 'var(--risk-medium)' }}>{u.mfa}</span></td>
                  <td><span className="scan-time">{u.lastLogin}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
