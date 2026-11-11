import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileText,
  Download,
  Printer,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  CheckCircle2,
  Lock,
  Sparkles,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { analyzeUrlClient } from '../services/securityAnalyzer.js';
import './PageStyles.css';

export default function ReportsPage() {
  const [searchParams] = useSearchParams();
  const urlParam = searchParams.get('url') || 'https://secure-pay-cityparking-auth.xyz/bill?id=99281';

  const [targetUrl, setTargetUrl] = useState(urlParam);
  const [reportType, setReportType] = useState('executive');
  const [isGenerating, setIsGenerating] = useState(false);

  const analysis = analyzeUrlClient(targetUrl);

  const handleDownloadPDF = () => {
    setIsGenerating(true);
    // Trigger real PDF download from backend API
    const downloadEndpoint = `/api/reports/download/SCN-8941?url=${encodeURIComponent(targetUrl)}`;
    const link = document.createElement('a');
    link.href = downloadEndpoint;
    link.setAttribute('download', `QRShield_Security_Report_${Date.now()}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setIsGenerating(false), 1200);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">Phase 6 PDF Engine Active</span>
          <h2 className="page-title">Executive Security Reports</h2>
          <p className="page-subtitle">
            Generate cryptographically verified compliance reports for enterprise SecOps audits,
            quishing incidents, and forensic documentation.
          </p>
        </div>
        <button className="btn-primary" onClick={handleDownloadPDF} disabled={isGenerating}>
          {isGenerating ? <RefreshCw size={16} className="scanning-spin-icon" /> : <Download size={16} />}
          <span>{isGenerating ? 'Compiling PDF...' : 'Download Official PDF Report'}</span>
        </button>
      </div>

      {/* Target URL Selector */}
      <div className="card">
        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
          Report Target URL / Payload:
        </label>
        <div className="form-input-group">
          <input
            type="text"
            className="text-input"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="Enter URL to compile in report..."
          />
        </div>
      </div>

      {/* Report Template Selector */}
      <div className="scenarios-grid">
        <div
          className={`card ${reportType === 'executive' ? 'active-border' : ''}`}
          onClick={() => setReportType('executive')}
          style={{ cursor: 'pointer', borderColor: reportType === 'executive' ? 'var(--accent-cyan)' : 'var(--border-color)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <FileText size={18} color="#00f5d4" />
            <strong>Executive Threat Summary</strong>
          </div>
          <p>High-level threat overview, quishing attack trends, and organizational risk posture.</p>
        </div>

        <div
          className={`card ${reportType === 'forensic' ? 'active-border' : ''}`}
          onClick={() => setReportType('forensic')}
          style={{ cursor: 'pointer', borderColor: reportType === 'forensic' ? 'var(--accent-cyan)' : 'var(--border-color)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <ShieldAlert size={18} color="#f4a261" />
            <strong>Technical Incident Dossier</strong>
          </div>
          <p>Full breakdown of DNS, raw IP hosts, punycode conversions, and HTTP redirection hops.</p>
        </div>

        <div
          className={`card ${reportType === 'compliance' ? 'active-border' : ''}`}
          onClick={() => setReportType('compliance')}
          style={{ cursor: 'pointer', borderColor: reportType === 'compliance' ? 'var(--accent-cyan)' : 'var(--border-color)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Lock size={18} color="#00b4d8" />
            <strong>Compliance Audit (ISO / NIST)</strong>
          </div>
          <p>Meets ISO/IEC 27001 physical security guidelines and NIST 800-63 identity assurance standards.</p>
        </div>
      </div>

      {/* Interactive Report Preview */}
      <div className="card" style={{ background: '#0e1730', border: '1px solid var(--border-color)', padding: '32px' }}>
        <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h3 style={{ fontSize: '1.4rem', color: '#ffffff' }}>QRShield AI — Forensic Investigation Report</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--accent-teal)' }}>Document ID: QRSHIELD-REP-2025-11-0941</span>
          </div>
          <span className={`badge ${
            analysis.riskLevel === 'Low' ? 'badge-low' :
            analysis.riskLevel === 'Medium' ? 'badge-medium' :
            analysis.riskLevel === 'High' ? 'badge-high' : 'badge-critical'
          }`}>
            {analysis.riskLevel} Risk Incident
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Target Origin</span>
            <p style={{ fontWeight: 600 }}>Parking_Payment_Notice.png</p>
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Extracted URL</span>
            <p style={{ fontWeight: 600, color: 'var(--accent-cyan)', wordBreak: 'break-all' }}>{targetUrl}</p>
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Heuristic Risk Score</span>
            <p style={{ fontWeight: 800, color: analysis.riskLevel === 'Critical' ? 'var(--risk-critical)' : 'var(--accent-cyan)' }}>
              {analysis.score} / 100 ({analysis.riskLevel})
            </p>
          </div>
          <div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Evaluation Timestamp</span>
            <p style={{ fontWeight: 600 }}>{new Date().toUTCString()}</p>
          </div>
        </div>

        <div>
          <h4 style={{ marginBottom: '10px' }}>Executive Summary</h4>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            {analysis.riskDescription} The destination was evaluated across transport encryption, domain longevity,
            subdomain entropy, and brand impersonation dictionaries.
          </p>
        </div>

        {/* Indicators List */}
        <div style={{ marginTop: '20px' }}>
          <h4 style={{ marginBottom: '10px' }}>Forensic Indicator Findings</h4>
          <div className="activity-table-wrapper">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Indicator</th>
                  <th>Observed Evidence</th>
                  <th>Severity</th>
                  <th>Impact</th>
                </tr>
              </thead>
              <tbody>
                {analysis.findings.map((f, i) => (
                  <tr key={i}>
                    <td><strong>{f.indicator}</strong></td>
                    <td><code>{f.evidence}</code></td>
                    <td><span className={`badge ${f.severity === 'Critical' ? 'badge-critical' : f.severity === 'Medium' ? 'badge-medium' : 'badge-low'}`}>{f.severity}</span></td>
                    <td>{f.impact > 0 ? `+${f.impact} pts` : '0 pts'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(0, 245, 212, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0, 245, 212, 0.2)' }}>
          <h5 style={{ color: 'var(--accent-cyan)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} /> Remediation & Mitigation Recommendations
          </h5>
          <ul style={{ paddingLeft: '20px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {analysis.precautions.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
