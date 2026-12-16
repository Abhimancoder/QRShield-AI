import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import {
  History,
  Search,
  Filter,
  Download,
  Eye,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Skull,
  X,
  Trash2,
  RefreshCw,
  Database
} from 'lucide-react';
import { fetchScanHistory, deleteScanRecord } from '../services/api.js';
import './PageStyles.css';

export default function HistoryPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [riskFilter, setRiskFilter] = useState('All');
  const [selectedScan, setSelectedScan] = useState(null);
  const [scans, setScans] = useState([]);
  const [dataSource, setDataSource] = useState('Loading...');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const handleExportCsv = () => {
    const header = 'ScanID,Timestamp,Domain,RiskScore,RiskLevel,ThreatCategory,Content';
    const rows = scans.map(s => {
      const id = s.scanId || s.id;
      const content = (s.rawContent || s.decodedContent || '').replace(/"/g, '""');
      const time = s.createdAt ? new Date(s.createdAt).toISOString() : (s.timestamp || '');
      const cat = (s.threatCategory || s.category || '').replace(/"/g, '""');
      return `"${id}","${time}","${s.domain || ''}",${s.score ?? s.riskScore ?? 0},"${s.riskLevel}","${cat}","${content}"`;
    });
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `QRShield_Scan_History_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const loadData = async () => {
    setLoading(true);
    const result = await fetchScanHistory({ search, riskFilter });
    setScans(result.scans);
    setDataSource(result.source);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [search, riskFilter]);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (confirm(`Remove scan record ${id}?`)) {
      await deleteScanRecord(id);
      loadData();
    }
  };

  const getRiskBadge = (level) => {
    switch (level) {
      case 'Low': return <span className="badge badge-low">Low (Safe)</span>;
      case 'Medium': return <span className="badge badge-medium">Medium</span>;
      case 'High': return <span className="badge badge-high">High Risk</span>;
      case 'Critical': return <span className="badge badge-critical">Critical Quish</span>;
      default: return <span className="badge">{level}</span>;
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="badge badge-low">Phase 5 Database Engine Active</span>
            <span className="badge badge-medium" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Database size={11} /> {dataSource}
            </span>
          </div>
          <h2 className="page-title">Scan History & Forensic Logs</h2>
          <p className="page-subtitle">
            Auditable database records of all processed QR codes, risk scores, forensic indicators, and timestamped telemetry.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" onClick={loadData}>
            <RefreshCw size={14} className={loading ? 'scanning-spin-icon' : ''} />
            <span>Refresh</span>
          </button>
          <button className="btn-secondary" onClick={handleExportCsv} disabled={scans.length === 0}>
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card">
        <div className="operations-controls">
          <div className="operations-search-wrapper" style={{ maxWidth: '420px' }}>
            <Search size={15} className="op-search-icon" />
            <input
              type="text"
              placeholder="Search by Scan ID, domain, URL or attack type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="op-search-input"
            />
          </div>

          <div className="category-chips">
            {['All', 'Low', 'Medium', 'High', 'Critical'].map(level => (
              <button
                key={level}
                className={`category-chip ${riskFilter === level ? 'active' : ''}`}
                onClick={() => setRiskFilter(level)}
              >
                {level === 'All' ? 'All Risks' : level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scans Table */}
      <div className="card">
        <div className="activity-table-wrapper">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Scan ID</th>
                <th>Time</th>
                <th>Target Destination / Domain</th>
                <th>Risk Score</th>
                <th>Classification</th>
                <th>Threat Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '32px' }}>
                    <div className="loading-spinner" style={{ margin: 'auto' }} />
                    <p style={{ marginTop: '10px' }}>Querying database...</p>
                  </td>
                </tr>
              ) : scans.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '32px' }}>
                    <p>No historical scans match your current filter parameters.</p>
                  </td>
                </tr>
              ) : (
                scans.map((scan) => {
                  const id = scan.scanId || scan.id;
                  const content = scan.rawContent || scan.decodedContent;
                  const formattedTime = scan.createdAt ? new Date(scan.createdAt).toLocaleTimeString() : (scan.timestamp || 'Recent');
                  return (
                    <tr key={id}>
                      <td><strong>{id}</strong></td>
                      <td><span className="scan-time">{formattedTime}</span></td>
                      <td>
                        <div className="scan-dest-cell">
                          <span className="scan-domain">{scan.domain}</span>
                          <span className="scan-url-truncated" title={content}>{content}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`risk-score-number risk-${scan.riskLevel.toLowerCase()}`}>
                          {scan.score || scan.riskScore}/100
                        </span>
                      </td>
                      <td>{getRiskBadge(scan.riskLevel)}</td>
                      <td><span className="threat-category-text">{scan.threatCategory || scan.category}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button className="action-inspect-btn" onClick={() => setSelectedScan(scan)}>
                            <Eye size={13} />
                            <span>Audit</span>
                          </button>
                          <button
                            style={{ background: 'none', color: 'var(--text-muted)', padding: '4px' }}
                            onClick={(e) => handleDelete(id, e)}
                            title="Delete Record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Forensic Inspection Modal */}
      {selectedScan && createPortal(
        <div className="modal-backdrop" onClick={() => setSelectedScan(null)}>
          <div className="card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px', width: '90%', maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="card-header-row">
              <h3>Forensic Scan Details: {selectedScan.scanId || selectedScan.id}</h3>
              <button onClick={() => setSelectedScan(null)} aria-label="Close scan details modal" style={{ background: 'none', color: '#fff' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.85rem' }}>
              <div>
                <strong style={{ color: 'var(--text-muted)' }}>Raw Decoded Content:</strong>
                <div className="decoded-content-box" style={{ marginTop: '6px' }}>
                  <code>{selectedScan.rawContent || selectedScan.decodedContent}</code>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Risk Score:</strong>
                  <p style={{ fontSize: '1.25rem', fontWeight: 800 }}>{selectedScan.score || selectedScan.riskScore} / 100</p>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Level:</strong>
                  <div style={{ marginTop: '4px' }}>{getRiskBadge(selectedScan.riskLevel)}</div>
                </div>
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Domain Host:</strong>
                  <p style={{ fontWeight: 600, color: 'var(--text-cyan)' }}>{selectedScan.domain}</p>
                </div>
              </div>
              {selectedScan.findings && selectedScan.findings.length > 0 && (
                <div>
                  <strong style={{ color: 'var(--text-muted)' }}>Forensic Findings:</strong>
                  <div className="staged-list" style={{ marginTop: '6px' }}>
                    {selectedScan.findings.map((f, i) => (
                      <div key={i} className="staged-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                          <strong>{f.indicator}</strong>
                          <span style={{ color: 'var(--accent-cyan)' }}>+{f.impact} pts</span>
                        </div>
                        <p style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{f.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
