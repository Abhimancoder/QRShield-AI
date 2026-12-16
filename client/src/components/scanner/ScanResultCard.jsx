import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  SearchCode,
  FileText,
  Wifi,
  Globe,
  Mail,
  Smartphone,
  XCircle,
  AlertOctagon,
  X,
  Sparkles
} from 'lucide-react';
import AiExplanationModal from '../ai/AiExplanationModal.jsx';
import './ScanResultCard.css';

export default function ScanResultCard({ scan, onRemove }) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  const handleCopy = () => {
    if (scan.rawContent) {
      navigator.clipboard.writeText(scan.rawContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getPayloadIcon = (type) => {
    switch (type) {
      case 'URL': return <Globe size={16} color="#00f5d4" />;
      case 'WIFI': return <Wifi size={16} color="#00b4d8" />;
      case 'EMAIL': return <Mail size={16} color="#8ecae6" />;
      case 'TELEPHONE':
      case 'SMS': return <Smartphone size={16} color="#f4a261" />;
      default: return <FileText size={16} color="#94a3b8" />;
    }
  };

  // If scan failed (unreadable or invalid file)
  if (!scan.success) {
    return (
      <div className="scan-card scan-card-error">
        <div className="scan-card-header">
          <div className="scan-file-meta">
            <XCircle size={20} color="#e63946" />
            <div>
              <h4 className="scan-filename">{scan.filename}</h4>
              <span className="scan-meta-detail">Scan Failed</span>
            </div>
          </div>
          {onRemove && (
            <button className="remove-scan-btn" onClick={() => onRemove(scan.id)} title="Remove">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="scan-error-box">
          <p className="scan-error-message">{scan.error}</p>
        </div>
      </div>
    );
  }

  const { payload } = scan;

  return (
    <>
      <div className="scan-card">
        {/* Card Header */}
        <div className="scan-card-header">
          <div className="scan-file-meta">
            {scan.previewUrl ? (
              <img src={scan.previewUrl} alt="QR Thumbnail" className="qr-thumb-preview" />
            ) : (
              <div className="qr-thumb-placeholder">
                <Globe size={18} color="#00f5d4" />
              </div>
            )}
            <div>
              <h4 className="scan-filename">{scan.filename}</h4>
              <span className="scan-meta-detail">
                {scan.dimensions ? `${scan.dimensions.width}×${scan.dimensions.height}px • ` : ''}
                {scan.timestamp || 'Just now'}
              </span>
            </div>
          </div>

          <div className="scan-header-badges">
            <span className="badge badge-low">
              {getPayloadIcon(payload?.type)}
              <span>{payload?.type || 'PAYLOAD'}</span>
            </span>
            {onRemove && (
              <button className="remove-scan-btn" onClick={() => onRemove(scan.id)} title="Dismiss">
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Card Body — Decoded Content */}
        <div className="scan-card-body">
          <span className="decoded-label">Decoded Content:</span>
          <div className="decoded-content-box">
            <code>{scan.rawContent}</code>
          </div>

          {payload?.isUrl && (
            <div className="url-meta-row">
              <span className="url-domain-tag">Domain: <strong>{payload.domain}</strong></span>
              <span className="url-protocol-tag">Protocol: <strong>{payload.protocol?.toUpperCase()}</strong></span>
              {payload.hasParams && (
                <span className="url-params-tag">Contains Query Parameters</span>
              )}
            </div>
          )}
        </div>

        {/* Card Footer Actions */}
        <div className="scan-card-footer">
          <div className="footer-left-actions">
            <button className="btn-secondary btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} color="#00f5d4" /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <button className="btn-secondary btn-sm" onClick={() => setShowAiModal(true)}>
              <Sparkles size={13} color="#00f5d4" />
              <span>AI Explain</span>
            </button>

            {payload?.isUrl && (
              <button
                className="btn-secondary btn-sm visit-warning-btn"
                onClick={() => setShowConfirmModal(true)}
              >
                <ExternalLink size={14} />
                <span>Visit (Untrusted)</span>
              </button>
            )}
          </div>

          <button
            className="btn-primary btn-sm"
            onClick={() => {
              const query = payload?.isUrl
                ? `url=${encodeURIComponent(scan.rawContent)}`
                : `text=${encodeURIComponent(scan.rawContent)}`;
              navigate(`/analyzer?${query}`);
            }}
          >
            <SearchCode size={15} />
            <span>Audit in Analyzer</span>
          </button>
        </div>
      </div>

      {/* Zero-Execution Confirmation Warning Modal */}
      {showConfirmModal && createPortal(
        <div className="modal-backdrop" onClick={() => setShowConfirmModal(false)}>
          <div className="card confirm-nav-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <AlertOctagon size={28} color="#e63946" />
              <h3>Strict Zero-Execution Warning</h3>
            </div>
            <p className="modal-body-text">
              QRShield AI treats all scanned QR destinations as <strong>untrusted inputs</strong>.
              Opening unverified links directly in your web browser exposes you to:
            </p>
            <ul className="modal-risks-list">
              <li>Credential harvesting portals (Phishing)</li>
              <li>Drive-by malicious executable downloads</li>
              <li>Device fingerprinting & tracking cascades</li>
            </ul>
            <div className="modal-destination-box">
              <span>Target URL:</span>
              <code>{scan.rawContent}</code>
            </div>
            <div className="modal-actions-row">
              <button className="btn-secondary" onClick={() => setShowConfirmModal(false)}>
                Cancel (Stay Safe)
              </button>
              <a
                href={scan.rawContent}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-danger-confirm"
                onClick={() => setShowConfirmModal(false)}
              >
                I Understand the Risks, Proceed
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* AI Threat Explainer Modal */}
      <AiExplanationModal
        isOpen={showAiModal}
        onClose={() => setShowAiModal(false)}
        scanData={scan}
      />
    </>
  );
}
