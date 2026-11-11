import React, { useState, useEffect } from 'react';
import {
  Radio,
  ShieldAlert,
  Database,
  RefreshCw,
  Flame,
  Search,
  CheckCircle2,
  Clock,
  ExternalLink
} from 'lucide-react';
import { recentAlerts } from '../data/sampleData.js';
import './PageStyles.css';

export default function ThreatIntelPage() {
  const [iocs, setIocs] = useState([]);
  const [search, setSearch] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState(null);

  const fetchIoCs = async (term = '') => {
    try {
      const url = term ? `/api/threat-intel/iocs?search=${encodeURIComponent(term)}` : '/api/threat-intel/iocs';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setIocs(data.iocs || []);
      }
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    fetchIoCs(search);
  }, [search]);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/threat-intel/sync', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setSyncToast(`Threat feeds synchronized: ${data.totalSignatures.toLocaleString()} active signatures`);
        setTimeout(() => setSyncToast(null), 3500);
        fetchIoCs(search);
      }
    } catch {
      // Fallback
    } finally {
      setIsSyncing(false);
    }
  };

  const activeCampaigns = [
    {
      name: 'Operation ParkPhish 2025',
      type: 'Physical Quishing Sticker Overlay',
      target: 'Municipal Parking Meters',
      severity: 'Critical',
      iocCount: '48 domains',
      firstSeen: 'Nov 02, 2025'
    },
    {
      name: 'FedEx Parcel Reschedule Lure',
      type: 'Delivery Notification Scams',
      target: 'Mobile Consumer Scans',
      severity: 'Critical',
      iocCount: '112 domains',
      firstSeen: 'Oct 28, 2025'
    },
    {
      name: 'Guest-WiFi Credential Trap',
      type: 'Rogue AP Captive Portal',
      target: 'Hotels & Airport Lounges',
      severity: 'High',
      iocCount: '19 BSSIDs',
      firstSeen: 'Nov 06, 2025'
    }
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-high">Phase 6 Threat Feeds Active</span>
          <h2 className="page-title">Global Threat Intelligence Hub</h2>
          <p className="page-subtitle">
            Synchronize with live Indicators of Compromise (IoCs), trending QR code attack signatures,
            and emerging zero-day quishing campaigns.
          </p>
        </div>
        <button className="btn-secondary" onClick={handleSync} disabled={isSyncing}>
          <RefreshCw size={15} className={isSyncing ? 'scanning-spin-icon' : ''} />
          <span>{isSyncing ? 'Synchronizing...' : 'Sync External Threat Feeds'}</span>
        </button>
      </div>

      {syncToast && (
        <div className="operation-toast">
          <CheckCircle2 size={16} color="#00f5d4" />
          <span>{syncToast}</span>
        </div>
      )}

      {/* Sync Status Strip */}
      <div className="scenarios-grid">
        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="#00f5d4" />
            <strong>Signature Database</strong>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>42,891 IoCs</span>
          <p>Local threat dictionary refreshed hourly with graceful fallback.</p>
        </div>

        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={18} color="#e63946" />
            <strong>Active Quishing Campaigns</strong>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>{activeCampaigns.length} Monitored</span>
          <p>Targeting transit systems, package delivery, and hospitality.</p>
        </div>

        <div className="scenario-item">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} color="#00b4d8" />
            <strong>Feed Telemetry Latency</strong>
          </div>
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#ffffff' }}>128 ms</span>
          <p>Asynchronous threat intelligence verification without slowing scan UX.</p>
        </div>
      </div>

      {/* Searchable Active IoC Database Table */}
      <div className="card">
        <div className="card-header-row">
          <div>
            <h4>Active Indicators of Compromise (IoCs)</h4>
            <span className="section-note">Known malicious hosts, numerical IPs, and quishing redirect links</span>
          </div>
          <div className="operations-search-wrapper" style={{ maxWidth: '320px' }}>
            <Search size={14} className="op-search-icon" />
            <input
              type="text"
              placeholder="Search IoC, domain, or IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="op-search-input"
            />
          </div>
        </div>

        <div className="activity-table-wrapper" style={{ marginTop: '12px' }}>
          <table className="activity-table">
            <thead>
              <tr>
                <th>Indicator (IoC)</th>
                <th>Type</th>
                <th>Associated Attack Campaign</th>
                <th>Target Surface</th>
                <th>Severity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {iocs.map((item, idx) => (
                <tr key={idx}>
                  <td><code style={{ color: 'var(--accent-cyan)' }}>{item.ioc}</code></td>
                  <td><span className="flag-tag">{item.type}</span></td>
                  <td><strong>{item.campaign}</strong></td>
                  <td><span style={{ color: 'var(--text-secondary)' }}>{item.target}</span></td>
                  <td>
                    <span className={`badge ${item.severity === 'Critical' ? 'badge-critical' : 'badge-high'}`}>
                      {item.severity}
                    </span>
                  </td>
                  <td><span className="badge badge-low">{item.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tracked Campaigns Table */}
      <div className="card">
        <div className="card-header-row">
          <h4>Tracked Global Quishing Campaigns</h4>
          <span className="badge badge-critical">Active Exploitation</span>
        </div>
        <div className="activity-table-wrapper">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Campaign Identifier</th>
                <th>Vector Mechanism</th>
                <th>Target Surface</th>
                <th>Severity</th>
                <th>Known IoCs</th>
                <th>First Detected</th>
              </tr>
            </thead>
            <tbody>
              {activeCampaigns.map((camp, idx) => (
                <tr key={idx}>
                  <td><strong>{camp.name}</strong></td>
                  <td><span style={{ color: 'var(--text-secondary)' }}>{camp.type}</span></td>
                  <td><span style={{ color: 'var(--accent-teal)' }}>{camp.target}</span></td>
                  <td>
                    <span className={`badge ${camp.severity === 'Critical' ? 'badge-critical' : 'badge-high'}`}>
                      {camp.severity}
                    </span>
                  </td>
                  <td><code>{camp.iocCount}</code></td>
                  <td><span style={{ color: 'var(--text-muted)' }}>{camp.firstSeen}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
