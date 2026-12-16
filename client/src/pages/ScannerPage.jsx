import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  QrCode,
  Upload,
  Layers,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  FileImage,
  Sparkles,
  Info,
  CheckCircle2,
  Trash2
} from 'lucide-react';
import ScanResultCard from '../components/scanner/ScanResultCard.jsx';
import { decodeQRImageClient, classifyPayload } from '../services/qrDecoder.js';
import { saveScanRecord } from '../services/api.js';
import { testScenarios } from '../data/demoQRCodes.js';
import './PageStyles.css';
import './ScannerPage.css';

export default function ScannerPage() {
  const [searchParams] = useSearchParams();
  const initialBatch = searchParams.get('mode') === 'batch';

  const [isBatch, setIsBatch] = useState(initialBatch);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [scannedResults, setScannedResults] = useState([]);
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'test-vectors'
  const resultsRef = useRef(null);

  const scrollToResults = () => {
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  useEffect(() => {
    if (searchParams.get('mode') === 'batch') {
      setIsBatch(true);
    }
  }, [searchParams]);

  // Handle files selected via input or drop
  const processFiles = async (files) => {
    if (!files || files.length === 0) return;

    setIsScanning(true);
    setScanProgress(15);

    const fileList = Array.from(files).slice(0, isBatch ? 10 : 1);
    const newResults = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setScanProgress(Math.round(((i + 1) / fileList.length) * 80));

      // Client-side instant decode
      const result = await decodeQRImageClient(file);
      newResults.push(result);

      // Persist successful scans to Scan History automatically
      if (result.success && result.rawContent) {
        saveScanRecord(result.rawContent, result.filename);
      }
    }

    setScanProgress(100);
    setTimeout(() => {
      setScannedResults(prev => [...newResults, ...prev]);
      setIsScanning(false);
      setScanProgress(0);
      scrollToResults();
    }, 400);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  // Pre-load a test vector for immediate demonstration
  const handleLoadTestVector = (scenario) => {
    const payload = classifyPayload(scenario.content);
    const mockScan = {
      id: `test-${scenario.id}-${Date.now()}`,
      filename: `${scenario.title.replace(/\s+/g, '_')}.png`,
      filesize: 14200,
      dimensions: { width: 320, height: 320 },
      success: true,
      rawContent: scenario.content,
      payload,
      timestamp: 'Demo Vector',
      previewUrl: null
    };

    setScannedResults(prev => [mockScan, ...prev]);
    saveScanRecord(scenario.content, mockScan.filename);
    scrollToResults();
  };

  const handleRemoveScan = (id) => {
    setScannedResults(prev => prev.filter(s => s.id !== id));
  };

  const handleClearAll = () => {
    setScannedResults([]);
  };

  const successfulScans = scannedResults.filter(s => s.success).length;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <span className="badge badge-low">Phase 3 QR Engine Active</span>
          <h2 className="page-title">QR Code Security Scanner</h2>
          <p className="page-subtitle">
            Upload single or batch QR code images (PNG, JPG, JPEG) to extract embedded URLs, credentials,
            or text with zero client-side execution risk.
          </p>
        </div>

        {/* Mode & Tab Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div className="mode-toggle">
            <button
              className={`toggle-btn ${!isBatch ? 'active' : ''}`}
              onClick={() => setIsBatch(false)}
            >
              <QrCode size={15} /> Single QR
            </button>
            <button
              className={`toggle-btn ${isBatch ? 'active' : ''}`}
              onClick={() => setIsBatch(true)}
            >
              <Layers size={15} /> Batch Upload
            </button>
          </div>

          {scannedResults.length > 0 && (
            <button className="btn-secondary btn-sm" onClick={handleClearAll}>
              <Trash2 size={14} />
              <span>Clear History ({scannedResults.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Safety Notice Callout */}
      <div className="safety-warning-box">
        <ShieldAlert size={20} color="#f4a261" />
        <div className="safety-warning-text">
          <strong>Zero-Execution Safety Rule:</strong> Extracted QR codes are treated as untrusted data.
          QRShield AI displays the raw decoded payload safely. It will <strong>never</strong> automatically navigate your browser to an unverified URL.
        </div>
      </div>

      {/* Upload Zone */}
      <div
        className={`upload-zone ${dragActive ? 'drag-active' : ''} ${isScanning ? 'scanning-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {isScanning && <div className="scanner-laser-beam" />}

        <div className="upload-icon-circle">
          {isScanning ? (
            <RefreshCw size={32} color="#00f5d4" className="scanning-spin-icon" />
          ) : (
            <Upload size={32} color="#00f5d4" />
          )}
        </div>

        <h3>
          {isScanning
            ? 'Scanning and Decoding Matrix...'
            : isBatch
            ? 'Drop Multiple QR Images Here'
            : 'Drop Your QR Code Image Here'}
        </h3>
        <p>
          {isScanning
            ? `Extracting bits & error correction codes (${scanProgress}%)`
            : 'Supports PNG, JPG, and JPEG up to 10MB'}
        </p>

        {isScanning && (
          <div className="scan-progress-bar">
            <div className="progress-fill" style={{ width: `${scanProgress}%` }} />
          </div>
        )}

        {!isScanning && (
          <>
            <input
              type="file"
              id="qr-file-picker"
              accept="image/png, image/jpeg, image/jpg"
              multiple={isBatch}
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            <label htmlFor="qr-file-picker" className="btn-primary" style={{ marginTop: '14px' }}>
              <FileImage size={16} />
              <span>{isBatch ? 'Select Multiple QR Files' : 'Browse QR Image'}</span>
            </label>
          </>
        )}
      </div>

      {/* Quick Test Vectors Tray (For instant hackathon demo & evaluation) */}
      <div className="card test-vectors-tray">
        <div className="card-header-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="#00f5d4" />
            <h4>Pre-Loaded Demonstration Scenarios</h4>
          </div>
          <span className="badge badge-low">Instant Evaluation</span>
        </div>
        <p className="section-note">
          Click any scenario below to immediately inject and decode realistic test vectors:
        </p>

        <div className="scenarios-grid">
          {testScenarios.map(ts => (
            <div
              key={ts.id}
              className="scenario-item test-vector-card"
              onClick={() => handleLoadTestVector(ts)}
              role="button"
              tabIndex={0}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <strong style={{ fontSize: '0.85rem' }}>{ts.title}</strong>
                <span className={`badge ${
                  ts.riskLevel === 'Low' ? 'badge-low' :
                  ts.riskLevel === 'Medium' ? 'badge-medium' : 'badge-critical'
                }`}>
                  {ts.riskLevel}
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{ts.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
                <code style={{ fontSize: '0.7rem', color: 'var(--text-cyan)' }}>{ts.type}</code>
                <span className="test-inject-btn">Click to Test</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scanned Results List */}
      {scannedResults.length > 0 && (
        <div className="scanned-results-section" ref={resultsRef}>
          <div className="results-header-row">
            <div>
              <h3 style={{ fontSize: '1.25rem', color: '#ffffff' }}>
                Decoded Scan Results ({scannedResults.length})
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {successfulScans} decoded successfully • {scannedResults.length - successfulScans} failed
              </span>
            </div>
          </div>

          <div className="results-cards-list">
            {scannedResults.map(scan => (
              <ScanResultCard
                key={scan.id}
                scan={scan}
                onRemove={handleRemoveScan}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
