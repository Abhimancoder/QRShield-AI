import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  ShieldAlert,
  Brain,
  X,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  Info,
  RefreshCw
} from 'lucide-react';
import './AiExplanationModal.css';

export default function AiExplanationModal({ isOpen, onClose, scanData }) {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && scanData) {
      setLoading(true);
      fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: scanData.rawContent || scanData.url,
          score: scanData.score,
          riskLevel: scanData.riskLevel,
          findings: scanData.findings
        })
      })
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (data.success && data.explanation) {
            setExplanation(data.explanation);
          } else {
            throw new Error('Invalid AI response');
          }
        })
        .catch(() => {
          // Graceful client-side fallback so the user always sees actionable guidance
          setExplanation({
            engine: 'QRShield Client Offline Fallback',
            isExternalApi: false,
            plainSummary: `Evaluated target "${scanData.rawContent || scanData.url}" with a heuristic risk score of ${scanData.score ?? 0}/100 (${scanData.riskLevel || 'Unknown'}). Exercise caution and verify the domain before interacting.`,
            translatedFindings: (scanData.findings || []).map(f => ({
              technicalName: f.indicator,
              simpleTitle: f.indicator,
              explanation: f.description,
              impact: f.impact,
              severity: f.severity
            })),
            actionableSteps: scanData.precautions || [
              'Do not enter passwords or financial details unless you trust the destination.',
              'Verify the root domain matches the official organization.'
            ]
          });
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, scanData]);

  if (!isOpen || !scanData) return null;

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="card ai-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ai-modal-header">
          <div className="ai-modal-title-box">
            <div className="ai-icon-circle">
              <Sparkles size={22} color="#00f5d4" />
            </div>
            <div>
              <h3>AI Plain-English Threat Explainer</h3>
              <span className="badge badge-low" style={{ marginTop: '2px' }}>
                {explanation?.engine || 'QRShield NLP Knowledge Engine'}
              </span>
            </div>
          </div>
          <button className="auth-close-btn" onClick={onClose} aria-label="Close AI explanation modal">
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="operations-loading-state" style={{ padding: '40px 0' }}>
            <div className="loading-spinner" />
            <p>Translating technical heuristics into plain English...</p>
          </div>
        ) : explanation ? (
          <div className="ai-modal-content">
            {/* Plain English Executive Warning */}
            <div className="ai-summary-card">
              <h4>Plain-English Summary</h4>
              <p className="ai-summary-text">{explanation.plainSummary}</p>
            </div>

            {/* Scam Psychology Breakdown */}
            {explanation.scamPsychology && (
              <div className="scam-psychology-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Brain size={18} color="#00b4d8" />
                  <h5>The Psychology Behind This Attack: <strong>{explanation.scamPsychology.tacticName}</strong></h5>
                </div>
                <p>{explanation.scamPsychology.howItWorks}</p>
              </div>
            )}

            {/* Translated Findings Breakdown */}
            {explanation.translatedFindings && explanation.translatedFindings.length > 0 && (
              <div>
                <h5 style={{ marginBottom: '10px', color: '#ffffff' }}>Why These Flags Are Dangerous (In Simple English):</h5>
                <div className="translated-findings-list">
                  {explanation.translatedFindings.map((tf, i) => (
                    <div key={i} className="translated-finding-item">
                      <div className="tf-header">
                        <strong>{tf.simpleTitle}</strong>
                        <span className={`badge ${tf.severity === 'Critical' ? 'badge-critical' : tf.severity === 'Medium' ? 'badge-medium' : 'badge-low'}`}>
                          {tf.technicalName}
                        </span>
                      </div>
                      <p className="tf-desc">{tf.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actionable Next Steps */}
            {explanation.actionableSteps && (
              <div className="actionable-steps-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Lightbulb size={18} color="#00f5d4" />
                  <h5>What You Should Do Right Now:</h5>
                </div>
                <ul className="actionable-steps-list">
                  {explanation.actionableSteps.map((step, idx) => (
                    <li key={idx}>
                      <span className="step-num">{idx + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Transparency Note */}
            <div className="disclaimer-note-box" style={{ marginTop: '12px' }}>
              <Info size={14} color="#64748b" />
              <p style={{ fontSize: '0.72rem' }}>
                <strong>AI Transparency Guarantee:</strong>{' '}
                {explanation.isExternalApi
                  ? `Generated live via ${explanation.engine}. Automatic local fallback remains active if external API is unavailable.`
                  : 'Evaluated using QRShield\'s Deterministic Natural Language Engine. Zero third-party tokens consumed.'}
              </p>
            </div>
          </div>
        ) : (
          <p>Failed to generate AI explanation.</p>
        )}
      </div>
    </div>,
    document.body
  );
}
