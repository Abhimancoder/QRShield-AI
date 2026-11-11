import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldCheck, AlertTriangle, ShieldX, Eye } from 'lucide-react';
import { recentScansData } from '../../data/sampleData.js';
import './RecentActivity.css';

export default function RecentActivity({ scans = recentScansData }) {
  const getRiskBadge = (level) => {
    switch (level) {
      case 'Low':
        return <span className="badge badge-low">Low (Safe)</span>;
      case 'Medium':
        return <span className="badge badge-medium">Medium</span>;
      case 'High':
        return <span className="badge badge-high">High Risk</span>;
      case 'Critical':
        return <span className="badge badge-critical">Critical Quish</span>;
      default:
        return <span className="badge badge-low">{level}</span>;
    }
  };

  const getRiskIcon = (level) => {
    if (level === 'Low') return <ShieldCheck size={18} color="#00f5d4" />;
    if (level === 'Medium') return <AlertTriangle size={18} color="#f4a261" />;
    return <ShieldX size={18} color="#e63946" />;
  };

  return (
    <div className="recent-activity-card">
      <div className="activity-card-header">
        <div className="activity-title-box">
          <h4>Recent Scan Activity</h4>
          <span className="activity-subtitle">Real-time incoming QR scans across protected endpoints</span>
        </div>
        <Link to="/history" className="view-all-link">
          <span>View All Logs</span>
          <ExternalLink size={14} />
        </Link>
      </div>

      <div className="activity-table-wrapper">
        <table className="activity-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Source / Scan ID</th>
              <th>Target Destination / Domain</th>
              <th>Risk Score</th>
              <th>Threat Category</th>
              <th>Detected Indicators</th>
              <th>Time</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {scans.map((scan) => (
              <tr key={scan.id}>
                <td>
                  <div className="status-icon-cell">
                    {getRiskIcon(scan.riskLevel)}
                  </div>
                </td>
                <td>
                  <div className="scan-source-cell">
                    <span className="scan-id">{scan.id}</span>
                    <span className="scan-file">{scan.source}</span>
                  </div>
                </td>
                <td>
                  <div className="scan-dest-cell">
                    <span className="scan-domain">{scan.domain}</span>
                    <span className="scan-url-truncated" title={scan.decodedContent}>
                      {scan.decodedContent}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="risk-score-cell">
                    <span className={`risk-score-number risk-${scan.riskLevel.toLowerCase()}`}>
                      {scan.riskScore}/100
                    </span>
                    {getRiskBadge(scan.riskLevel)}
                  </div>
                </td>
                <td>
                  <span className="threat-category-text">{scan.category}</span>
                </td>
                <td>
                  <div className="flags-list">
                    {scan.flags.slice(0, 2).map((flag, idx) => (
                      <span key={idx} className="flag-tag">{flag}</span>
                    ))}
                    {scan.flags.length > 2 && (
                      <span className="flag-tag more-tag">+{scan.flags.length - 2}</span>
                    )}
                  </div>
                </td>
                <td>
                  <span className="scan-time">{scan.timestamp}</span>
                </td>
                <td>
                  <Link
                    to={`/analyzer?url=${encodeURIComponent(scan.decodedContent)}`}
                    className="action-inspect-btn"
                    title="Deep Inspect"
                  >
                    <Eye size={15} />
                    <span>Audit</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
