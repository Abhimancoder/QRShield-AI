import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Users,
  UserPlus,
  Shield,
  Key,
  Lock,
  CheckCircle,
  MoreVertical,
  Mail,
  X
} from 'lucide-react';
import './PageStyles.css';

export default function UserManagementPage() {
  const [users, setUsers] = useState([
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

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Threat Intelligence Analyst');
  const [inviteSuccess, setInviteSuccess] = useState(null);

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.trim()) return;
    const newAnalyst = {
      id: `USR-0${users.length + 1}`,
      name: inviteName.trim(),
      email: inviteEmail.trim().toLowerCase(),
      role: inviteRole,
      status: 'Pending Verification',
      lastLogin: 'Invited just now',
      mfa: 'Pending'
    };
    setUsers(prev => [newAnalyst, ...prev]);
    setInviteSuccess(`Invitation dispatched to ${newAnalyst.email} (${newAnalyst.role})`);
    setInviteName('');
    setInviteEmail('');
    setShowInviteModal(false);
    setTimeout(() => setInviteSuccess(null), 4000);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">RBAC Access Control</span>
          <h2 className="page-title">User & Role-Based Access Control</h2>
          <p className="page-subtitle">
            Manage cybersecurity analyst access, role-based permissions (RBAC), and multi-factor authentication policies.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowInviteModal(true)}>
          <UserPlus size={16} />
          <span>Invite Security Analyst</span>
        </button>
      </div>

      {inviteSuccess && (
        <div className="operation-toast">
          <CheckCircle size={16} color="#00f5d4" />
          <span>{inviteSuccess}</span>
        </div>
      )}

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

      {/* Invite Security Analyst Modal */}
      {showInviteModal && createPortal(
        <div className="modal-backdrop" onClick={() => setShowInviteModal(false)}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px', width: '90%' }}>
            <div className="card-header-row" style={{ marginBottom: '16px' }}>
              <h3>Invite Security Analyst</h3>
              <button onClick={() => setShowInviteModal(false)} aria-label="Close invite modal" style={{ background: 'none', color: '#fff' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleInviteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Work Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="analyst@organization.io"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Assigned Role
                </label>
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} style={{ width: '100%' }}>
                  <option value="Threat Intelligence Analyst">Threat Intelligence Analyst</option>
                  <option value="Compliance Auditor">Compliance Auditor</option>
                  <option value="SecOps Administrator">SecOps Administrator</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowInviteModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <UserPlus size={15} />
                  <span>Send Invite</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
