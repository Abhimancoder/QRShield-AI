import React, { useState, useEffect } from 'react';
import {
  Globe,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Server,
  Calendar,
  CheckCircle,
  XCircle,
  Search,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import './PageStyles.css';

export default function UrlReputationPage() {
  const [lookupHost, setLookupHost] = useState('artisanroasters.com');
  const [reputationData, setReputationData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReputation = async (hostToQuery) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/reputation/check?host=${encodeURIComponent(hostToQuery)}`);
      if (res.ok) {
        const data = await res.json();
        setReputationData(data.result);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReputation(lookupHost);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchReputation(lookupHost);
  };

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">Phase 6 URL Reputation Engine</span>
          <h2 className="page-title">URL & Domain Reputation Checker</h2>
          <p className="page-subtitle">
            Validate domain registration longevity, SSL/TLS cryptographic health, ASN information, and public blacklist records.
          </p>
        </div>
      </div>

      {/* Query Bar */}
      <div className="card">
        <h4>Domain Reputation Lookup</h4>
        <form onSubmit={handleSubmit} className="form-input-group" style={{ marginTop: '12px' }}>
          <input
            type="text"
            className="text-input"
            value={lookupHost}
            onChange={(e) => setLookupHost(e.target.value)}
            placeholder="Enter host to query (e.g. domain.com or 185.193.125.4)..."
          />
          <button type="submit" className="btn-primary">
            <Search size={16} />
            <span>Query Reputation</span>
          </button>
        </form>

        <div className="preset-buttons-bar">
          <span className="preset-label">Sample Lookups:</span>
          {['artisanroasters.com', 'secure-pay-cityparking-auth.xyz', '185.193.125.4', 'chase.com'].map((item, i) => (
            <button
              key={i}
              type="button"
              className="preset-pill-btn"
              onClick={() => { setLookupHost(item); fetchReputation(item); }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="operations-loading-state">
          <div className="loading-spinner" />
          <p>Querying DNS, ASN, and global blocklists...</p>
        </div>
      )}

      {/* Telemetry Cards for the Domain */}
      {reputationData && !loading && (
        <>
          <div className="scenarios-grid">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Calendar size={18} color={reputationData.isBlacklisted ? "#e63946" : "#00f5d4"} />
                <strong>Domain Longevity</strong>
              </div>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff' }}>
                {reputationData.domainAge}
              </span>
              <p style={{ marginTop: '6px' }}>
                {reputationData.isBlacklisted
                  ? 'Domain registered very recently. High risk of ephemeral quishing lure.'
                  : 'Established domains pose significantly lower quishing risk than newly registered domains.'}
              </p>
              <span className={`badge ${reputationData.isBlacklisted ? 'badge-critical' : 'badge-low'}`} style={{ marginTop: '10px' }}>
                {reputationData.isBlacklisted ? 'High Risk Age' : 'Established Domain'}
              </span>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Lock size={18} color={reputationData.sslStatus.valid ? "#00f5d4" : "#e63946"} />
                <strong>SSL / TLS Certificate</strong>
              </div>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff' }}>
                {reputationData.sslStatus.protocol} {reputationData.sslStatus.valid ? 'Valid' : 'Untrusted'}
              </span>
              <p style={{ marginTop: '6px' }}>
                Issued by {reputationData.sslStatus.issuer}. {reputationData.sslStatus.expiresIn ? `Valid for ${reputationData.sslStatus.expiresIn}.` : ''}
              </p>
              <span className={`badge ${reputationData.sslStatus.valid ? 'badge-low' : 'badge-critical'}`} style={{ marginTop: '10px' }}>
                {reputationData.sslStatus.valid ? 'Valid TLS Enforced' : 'Untrusted Certificate'}
              </span>
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <Server size={18} color="#00b4d8" />
                <strong>IP & Autonomous System</strong>
              </div>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff' }}>
                {reputationData.resolvedIp}
              </span>
              <p style={{ marginTop: '6px' }}>{reputationData.asn}</p>
              <span className="badge badge-low" style={{ marginTop: '10px' }}>Resolved Host</span>
            </div>
          </div>

          {/* Blacklist Cross-Check Table */}
          <div className="card">
            <div className="card-header-row">
              <h4>Global Blacklist Verification Matrix</h4>
              <span className={`badge ${reputationData.isBlacklisted ? 'badge-critical' : 'badge-low'}`}>
                {reputationData.isBlacklisted ? 'Listed on Threat Feeds' : 'All Feeds Clean'}
              </span>
            </div>
            <div className="activity-table-wrapper">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Threat Intelligence Feed</th>
                    <th>Target Threat Vector</th>
                    <th>Database Status</th>
                    <th>Latency</th>
                  </tr>
                </thead>
                <tbody>
                  {reputationData.blacklists.map((bl, i) => (
                    <tr key={i}>
                      <td><strong>{bl.name}</strong></td>
                      <td>{bl.category}</td>
                      <td>
                        {bl.listed ? (
                          <span className="badge badge-critical"><XCircle size={12} /> Malicious / Listed</span>
                        ) : (
                          <span className="badge badge-low"><CheckCircle size={12} /> Clean / Unlisted</span>
                        )}
                      </td>
                      <td><span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{bl.latencyMs} ms</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
