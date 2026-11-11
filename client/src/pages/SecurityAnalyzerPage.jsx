import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  SearchCode,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Skull,
  CheckCircle,
  XCircle,
  HelpCircle,
  ExternalLink,
  Sparkles,
  Info,
  Copy,
  Check,
  FileText,
  Lock,
  Globe,
  Radio,
  FileWarning
} from 'lucide-react';
import { analyzeUrlClient } from '../services/securityAnalyzer.js';
import AiExplanationModal from '../components/ai/AiExplanationModal.jsx';
import './PageStyles.css';
import './SecurityAnalyzerPage.css';

const presetVectors = [
  {
    name: 'Legitimate Portal',
    url: 'https://menus.artisanroasters.com/summer-2025',
    category: 'Safe'
  },
  {
    name: 'Obfuscated Shortener',
    url: 'https://tinyurl.com/free-summer-giftcard-claim',
    category: 'Medium'
  },
  {
    name: 'Parking Quish Scam',
    url: 'https://secure-pay-cityparking-auth.xyz/bill?id=99281',
    category: 'Critical'
  },
  {
    name: 'Raw IP Credential Trap',
    url: 'http://185.193.125.4/fedx/track.php?pkg=US7721',
    category: 'Critical'
  },
  {
    name: 'Malicious APK Dropper',
    url: 'http://update-system-patch.xyz/download/security_fix.apk',
    category: 'Critical'
  },
  {
    name: 'Wi-Fi Provisioning',
    url: 'WIFI:S:TechSummit_Guest;T:WPA;P:Summit2025!;;',
    category: 'Safe'
  }
];

export default function SecurityAnalyzerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlParam = searchParams.get('url') || searchParams.get('text');
  const [inputUrl, setInputUrl] = useState(
    urlParam || 'https://secure-pay-cityparking-auth.xyz/bill?id=99281'
  );

  const [analysisResult, setAnalysisResult] = useState(() =>
    analyzeUrlClient(urlParam || 'https://secure-pay-cityparking-auth.xyz/bill?id=99281')
  );

  const [copied, setCopied] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  useEffect(() => {
    if (urlParam) {
      setInputUrl(urlParam);
      setAnalysisResult(analyzeUrlClient(urlParam));
    }
  }, [urlParam]);

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    setAnalysisResult(analyzeUrlClient(inputUrl));
  };

  const handleSelectPreset = (presetUrl) => {
    setInputUrl(presetUrl);
    setAnalysisResult(analyzeUrlClient(presetUrl));
  };

  const handleCopyReport = () => {
    if (!analysisResult) return;
    const summaryText = `[QRShield AI Threat Evaluation]\nTarget: ${analysisResult.rawContent}\nRisk Score: ${analysisResult.score}/100 (${analysisResult.riskLevel})\nIndicators:\n${analysisResult.findings.map(f => `- ${f.indicator} (${f.impact >= 0 ? '+' : ''}${f.impact} pts): ${f.description}`).join('\n')}\nPrecautions:\n${analysisResult.precautions.map(p => `* ${p}`).join('\n')}`;
    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (score) => {
    if (score < 30) return 'var(--risk-low)';
    if (score < 60) return 'var(--risk-medium)';
    if (score < 80) return 'var(--risk-high)';
    return 'var(--risk-critical)';
  };

  const getRiskBadge = (level) => {
    switch (level) {
      case 'Low': return <span className="badge badge-low"><ShieldCheck size={13} /> Low Risk (0–29)</span>;
      case 'Medium': return <span className="badge badge-medium"><AlertTriangle size={13} /> Medium Risk (30–59)</span>;
      case 'High': return <span className="badge badge-high"><ShieldAlert size={13} /> High Risk (60–79)</span>;
      case 'Critical': return <span className="badge badge-critical"><Skull size={13} /> Critical Quish (80–100)</span>;
      default: return <span className="badge">{level}</span>;
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">Phase 4 Heuristic Engine Active</span>
          <h2 className="page-title">QR Security & URL Heuristic Analyzer</h2>
          <p className="page-subtitle">
            Deep-dive heuristic inspection evaluating deceptive subdomains, suspicious TLDs, raw IP hosts,
            obfuscated parameters, and redirect cascades.
          </p>
        </div>

        {analysisResult && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn-secondary btn-sm" onClick={() => setShowAiModal(true)}>
              <Sparkles size={14} color="#00f5d4" />
              <span>Explain with AI</span>
            </button>
            <button className="btn-secondary btn-sm" onClick={handleCopyReport}>
              {copied ? <Check size={14} color="#00f5d4" /> : <Copy size={14} />}
              <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
            </button>
            <button
              className="btn-primary btn-sm"
              onClick={() => navigate(`/reports?url=${encodeURIComponent(analysisResult.rawContent)}`)}
            >
              <FileText size={14} />
              <span>Generate PDF Report</span>
            </button>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="card">
        <form onSubmit={handleAnalyze} className="form-input-group">
          <input
            type="text"
            className="text-input"
            placeholder="Enter extracted URL or text to analyze (e.g. https://...)..."
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            <SearchCode size={16} />
            <span>Audit Destination</span>
          </button>
        </form>

        {/* Quick Preset Buttons */}
        <div className="preset-buttons-bar">
          <span className="preset-label">Quick Test Vectors:</span>
          {presetVectors.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              className="preset-pill-btn"
              onClick={() => handleSelectPreset(preset.url)}
            >
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 4-Tier Risk Scale Guide */}
      <div className="scenarios-grid">
        <div className="scenario-item" style={{ borderLeft: '4px solid var(--risk-low)' }}>
          <strong style={{ color: 'var(--risk-low)' }}>0 – 29: Low Risk</strong>
          <p>Legitimate indicators, HTTPS valid, well-known established domain, no scam patterns.</p>
        </div>
        <div className="scenario-item" style={{ borderLeft: '4px solid var(--risk-medium)' }}>
          <strong style={{ color: 'var(--risk-medium)' }}>30 – 59: Medium Risk</strong>
          <p>Suspicious parameters, high-abuse TLD, unencrypted HTTP, or single redirect.</p>
        </div>
        <div className="scenario-item" style={{ borderLeft: '4px solid var(--risk-high)' }}>
          <strong style={{ color: 'var(--risk-high)' }}>60 – 79: High Risk</strong>
          <p>URL shortener masking destination, punycode lookalike, or multiple hyphens.</p>
        </div>
        <div className="scenario-item" style={{ borderLeft: '4px solid var(--risk-critical)' }}>
          <strong style={{ color: 'var(--risk-critical)' }}>80 – 100: Critical Risk</strong>
          <p>Raw IP address URL, brand impersonation in subdomain, or executable payload dropper.</p>
        </div>
      </div>

      {/* Evaluation Results */}
      {analysisResult && (
        <div className="analysis-results-card card">
          {/* Top Score Banner */}
          <div className="score-banner-row">
            <div className="score-details-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                {getRiskBadge(analysisResult.riskLevel)}
                <span className="badge badge-low">Deterministic Rule Engine</span>
              </div>
              <h3 className="score-target-url" title={analysisResult.rawContent}>
                {analysisResult.rawContent}
              </h3>
              <p className="score-description-text">
                {analysisResult.riskDescription}
              </p>
            </div>

            {/* Circular Gauge Score Box */}
            <div className="score-dial-box">
              <div
                className="score-circle-indicator"
                style={{ borderColor: getScoreColor(analysisResult.score) }}
              >
                <span className="score-big-number" style={{ color: getScoreColor(analysisResult.score) }}>
                  {analysisResult.score}
                </span>
                <span className="score-sub-label">/ 100</span>
              </div>
              <span className="score-verdict-title">{analysisResult.riskLevel} Risk</span>
            </div>
          </div>

          {/* Core URL Telemetry Strip */}
          {analysisResult.isUrl && (
            <div className="telemetry-strip-grid">
              <div className="telemetry-box">
                <Globe size={16} color="#00f5d4" />
                <div>
                  <span className="telemetry-label">Authoritative Host</span>
                  <strong>{analysisResult.domain}</strong>
                </div>
              </div>

              <div className="telemetry-box">
                <Lock size={16} color={analysisResult.protocol === 'HTTPS' ? "#00f5d4" : "#f4a261"} />
                <div>
                  <span className="telemetry-label">Transport Protocol</span>
                  <strong>{analysisResult.protocol} ({analysisResult.protocol === 'HTTPS' ? 'Encrypted' : 'Plain Text'})</strong>
                </div>
              </div>

              <div className="telemetry-box">
                <Radio size={16} color="#00b4d8" />
                <div>
                  <span className="telemetry-label">Indicators Triggered</span>
                  <strong>{analysisResult.findings.filter(f => f.impact > 0).length} Flags</strong>
                </div>
              </div>
            </div>
          )}

          {/* Explainable Heuristic Indicators Table */}
          <div className="heuristic-findings-section">
            <div className="card-header-row">
              <h4>Heuristic Indicators Breakdown</h4>
              <span className="badge badge-low">Explainable Scoring</span>
            </div>
            <p className="section-note">
              Every score point is backed by observable evidence. No ambiguous black-box decisions:
            </p>

            <div className="activity-table-wrapper">
              <table className="activity-table">
                <thead>
                  <tr>
                    <th>Indicator Rule</th>
                    <th>Observed Evidence</th>
                    <th>Severity</th>
                    <th>Score Impact</th>
                    <th>Forensic Explanation</th>
                  </tr>
                </thead>
                <tbody>
                  {analysisResult.findings.map((f, i) => (
                    <tr key={i}>
                      <td><strong>{f.indicator}</strong></td>
                      <td><code>{f.evidence}</code></td>
                      <td>
                        <span className={`badge ${
                          f.severity === 'Safe' ? 'badge-low' :
                          f.severity === 'Medium' ? 'badge-medium' :
                          f.severity === 'High' ? 'badge-high' : 'badge-critical'
                        }`}>
                          {f.severity}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontWeight: 700,
                          color: f.impact > 0 ? getScoreColor(f.impact * 2) : 'var(--risk-low)'
                        }}>
                          {f.impact > 0 ? `+${f.impact} pts` : '0 pts'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                          {f.description}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Precautions Callout */}
          <div className="precautions-callout-card">
            <div className="precautions-header">
              <ShieldAlert size={18} color="#00f5d4" />
              <h4>Recommended Security Precautions</h4>
            </div>
            <ul className="precautions-list">
              {analysisResult.precautions.map((p, idx) => (
                <li key={idx}>{p}</li>
              ))}
            </ul>
          </div>

          {/* Testing Scope Disclaimer */}
          <div className="disclaimer-note-box">
            <Info size={15} color="#64748b" />
            <p>
              <strong>Cybersecurity Standard Notice:</strong> This heuristic analysis evaluates the structural,
              domain, and transport characteristics of extracted QR code destinations to detect quishing.
              It does not perform active intrusion or vulnerability testing on third-party servers.
            </p>
          </div>
        </div>
      )}

      {/* AI Plain-English Threat Explainer Modal */}
      <AiExplanationModal
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
        scanData={analysisResult}
      />
    </div>
  );
}
