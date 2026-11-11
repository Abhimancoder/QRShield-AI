import React, { useState } from 'react';
import {
  ShieldAlert,
  Search,
  AlertOctagon,
  CheckCircle,
  Copy,
  Info,
  Globe,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import { PROTECTED_BRANDS, levenshteinDistance } from '../services/phishingDetector.js';
import './PageStyles.css';

export default function PhishingDetectorPage() {
  const [testDomain, setTestDomain] = useState('paypa1-security-verification.com');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Run phishing detection directly in frontend
  const handleCheck = (e) => {
    if (e) e.preventDefault();
    if (!testDomain.trim()) return;

    let target = testDomain.trim().toLowerCase();
    try {
      if (target.startsWith('http://') || target.startsWith('https://')) {
        target = new URL(target).hostname;
      } else {
        target = target.split('/')[0].split('?')[0];
      }
    } catch {
      // Keep target
    }

    const flags = [];
    let riskScore = 0;
    let matchedBrand = null;
    let typoDetails = null;

    // 1. Punycode check
    const isPunycode = target.startsWith('xn--') || target.includes('.xn--');
    if (isPunycode) {
      flags.push({
        type: 'Punycode Homograph',
        severity: 'Critical',
        description: 'Domain uses internationalized Punycode encoding (xn--). High probability of Cyrillic character lookalike trap.'
      });
      riskScore += 40;
    }

    const parts = target.split('.');
    const secondLevel = parts.length >= 2 ? parts[parts.length - 2] : target;

    // 2. Monitored Brands Match & Levenshtein
    for (const b of PROTECTED_BRANDS) {
      if (target === b.canonical || target.endsWith(`.${b.canonical}`)) {
        setResult({
          domain: target,
          isLegitimate: true,
          score: 0,
          riskLevel: 'Low',
          matchedBrand: b.name,
          flags: [],
          recommendations: ['Domain matches authorized official brand infrastructure.']
        });
        return;
      }

      if (target.includes(b.keyword)) {
        matchedBrand = b;
        flags.push({
          type: 'Brand Keyword Impersonation',
          severity: 'Critical',
          description: `Domain contains keyword for "${b.name}", but does NOT resolve to official ${b.canonical}.`
        });
        riskScore += 50;
        break;
      }

      const dist = levenshteinDistance(secondLevel, b.keyword);
      if (dist === 1 || (dist === 2 && secondLevel.length > 5)) {
        matchedBrand = b;
        typoDetails = { brand: b.name, target: secondLevel, distance: dist };
        flags.push({
          type: 'Typo-Squatting Lookalike',
          severity: 'High',
          description: `Domain "${secondLevel}" has an edit distance of ${dist} from legitimate brand "${b.name}" (${b.canonical}).`
        });
        riskScore += 45;
        break;
      }
    }

    if (parts.length > 3) {
      flags.push({
        type: 'Subdomain Stacking',
        severity: 'Medium',
        description: `Domain contains ${parts.length} labels. Mobile browsers often truncate long subdomains, hiding the real root.`
      });
      riskScore += 20;
    }

    const finalScore = Math.min(100, Math.max(0, riskScore));
    setResult({
      domain: target,
      isLegitimate: false,
      score: finalScore,
      riskLevel: finalScore >= 80 ? 'Critical' : finalScore >= 60 ? 'High' : finalScore >= 30 ? 'Medium' : 'Low',
      matchedBrand: matchedBrand ? matchedBrand.name : null,
      typoDetails,
      flags,
      recommendations: finalScore >= 30 ? [
        'Do not submit credentials or payment details on this host.',
        `If you intended to reach ${matchedBrand ? matchedBrand.name : 'the official service'}, navigate manually via official mobile apps.`,
        'Report this URL to anti-phishing telemetry feeds.'
      ] : [
        'No obvious typo-squatting or brand impersonation patterns detected.'
      ]
    });
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-high">Phase 6 Phishing Detection Engine</span>
          <h2 className="page-title">Phishing & Brand Spoofing Detector</h2>
          <p className="page-subtitle">
            Identify deceptive domain tricks, typo-squatting, punycode lookalike characters,
            and unauthorized brand impersonation embedded in QR codes.
          </p>
        </div>
      </div>

      {/* Domain Test Input */}
      <div className="card">
        <h4>Inspect Domain for Phishing Indicators</h4>
        <form onSubmit={handleCheck} className="form-input-group" style={{ marginTop: '12px' }}>
          <input
            type="text"
            className="text-input"
            value={testDomain}
            onChange={(e) => setTestDomain(e.target.value)}
            placeholder="Enter domain to test (e.g. paypa1-update.com, micros0ft.net, arnazon.co)..."
          />
          <button type="submit" className="btn-primary">
            <Search size={16} />
            <span>Check Phishing Vector</span>
          </button>
        </form>

        {/* Quick Sample Chips */}
        <div className="preset-buttons-bar">
          <span className="preset-label">Test Samples:</span>
          {['paypa1-security-verification.com', 'micros0ft-online-login.net', 'arnazon-giftclaim.xyz', 'paypal.com', 'google.com'].map((sample, i) => (
            <button
              key={i}
              type="button"
              className="preset-pill-btn"
              onClick={() => { setTestDomain(sample); setTimeout(handleCheck, 50); }}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Results Card */}
      {result && (
        <div className="card">
          <div className="card-header-row">
            <div>
              <span className={`badge ${
                result.riskLevel === 'Low' ? 'badge-low' :
                result.riskLevel === 'Medium' ? 'badge-medium' :
                result.riskLevel === 'High' ? 'badge-high' : 'badge-critical'
              }`} style={{ marginBottom: '8px' }}>
                {result.isLegitimate ? 'Official Authorized Domain' : `${result.riskLevel} Phishing Risk (${result.score}/100)`}
              </span>
              <h3>Target Host: <code>{result.domain}</code></h3>
            </div>
            {result.matchedBrand && (
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Targeted Organization:</span>
                <p style={{ fontWeight: 800, color: 'var(--accent-cyan)' }}>{result.matchedBrand}</p>
              </div>
            )}
          </div>

          {result.typoDetails && (
            <div style={{ background: 'rgba(230, 57, 70, 0.08)', border: '1px solid rgba(230, 57, 70, 0.3)', padding: '12px 16px', borderRadius: 'var(--radius-md)', margin: '14px 0' }}>
              <strong style={{ color: 'var(--risk-critical)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertOctagon size={16} /> Levenshtein Distance Match: {result.typoDetails.distance} Edit Step(s)
              </strong>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                String <code>"{result.typoDetails.target}"</code> is nearly identical to authorized brand <code>"{result.typoDetails.brand.toLowerCase()}"</code>.
              </p>
            </div>
          )}

          {result.flags.length > 0 && (
            <div className="staged-list" style={{ marginTop: '14px' }}>
              {result.flags.map((f, i) => (
                <div key={i} className="staged-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{f.type}</strong>
                    <span className={`badge ${f.severity === 'Critical' ? 'badge-critical' : 'badge-high'}`}>{f.severity}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f.description}</p>
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: '16px', padding: '14px', background: 'rgba(0, 245, 212, 0.04)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0, 245, 212, 0.2)' }}>
            <h5 style={{ color: 'var(--accent-cyan)', marginBottom: '6px' }}>Safety Recommendations</h5>
            <ul style={{ paddingLeft: '20px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {result.recommendations.map((rec, idx) => (
                <li key={idx}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Monitored Brand Watchlist */}
      <div className="card">
        <div className="card-header-row">
          <h4>Protected Brand Signatures Watchlist</h4>
          <span className="badge badge-low">{PROTECTED_BRANDS.length} Monitored Brands</span>
        </div>
        <p className="section-note">
          QRShield AI automatically cross-references extracted QR links against our spoofing dictionary:
        </p>
        <div className="activity-table-wrapper">
          <table className="activity-table">
            <thead>
              <tr>
                <th>Target Organization</th>
                <th>Authoritative Canonical Domain</th>
                <th>Common Quishing Spoof Patterns</th>
                <th>Detection Mechanism</th>
              </tr>
            </thead>
            <tbody>
              {PROTECTED_BRANDS.map((b, i) => (
                <tr key={i}>
                  <td><strong>{b.name}</strong></td>
                  <td><code style={{ color: 'var(--accent-cyan)' }}>{b.canonical}</code></td>
                  <td>
                    <div className="flags-list">
                      {b.aliases.map((p, idx) => (
                        <code key={idx} className="flag-tag">{p}</code>
                      ))}
                    </div>
                  </td>
                  <td><span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Levenshtein Distance & Regex</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
