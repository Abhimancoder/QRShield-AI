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
  Trash2,
  Camera,
  Video,
  VideoOff,
  CameraOff
} from 'lucide-react';
import jsQR from 'jsqr';
import ScanResultCard from '../components/scanner/ScanResultCard.jsx';
import { decodeQRImageClient, classifyPayload } from '../services/qrDecoder.js';
import { saveScanRecord } from '../services/api.js';
import { testScenarios } from '../data/demoQRCodes.js';
import './PageStyles.css';
import './ScannerPage.css';

export default function ScannerPage() {
  const [searchParams] = useSearchParams();
  const initialModeParam = searchParams.get('mode');
  const initialMode =
    initialModeParam === 'batch' ? 'batch' : initialModeParam === 'camera' ? 'camera' : 'single';

  const [scanMode, setScanMode] = useState(initialMode); // 'single' | 'batch' | 'camera'
  const isBatch = scanMode === 'batch';
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [scannedResults, setScannedResults] = useState([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [lastCameraHit, setLastCameraHit] = useState(null);

  const resultsRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const lastScannedRef = useRef({ text: '', time: 0 });

  const scrollToResults = () => {
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraStarting(false);
  };

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'batch') setScanMode('batch');
    else if (mode === 'camera') setScanMode('camera');
  }, [searchParams]);

  useEffect(() => {
    if (scanMode !== 'camera') {
      stopCamera();
    }
  }, [scanMode]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const scanVideoFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code && code.data) {
          const now = Date.now();
          const isDuplicateWithinCooldown =
            lastScannedRef.current.text === code.data &&
            now - lastScannedRef.current.time < 2500;

          if (!isDuplicateWithinCooldown) {
            lastScannedRef.current = { text: code.data, time: now };
            const previewUrl = canvas.toDataURL('image/png');
            const payload = classifyPayload(code.data);
            const cameraScan = {
              id: `cam-${now}-${Math.random().toString(36).slice(2, 7)}`,
              filename: `webcam-capture-${new Date(now).toLocaleTimeString().replace(/[:\s]/g, '-')}.png`,
              filesize: previewUrl.length,
              dimensions: { width: canvas.width, height: canvas.height },
              success: true,
              rawContent: code.data,
              payload,
              timestamp: new Date(now).toLocaleTimeString(),
              previewUrl
            };

            setScannedResults(prev => [cameraScan, ...prev]);
            setLastCameraHit({
              text: code.data,
              time: new Date(now).toLocaleTimeString()
            });
            saveScanRecord(code.data, cameraScan.filename);
            scrollToResults();
          }
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanVideoFrame);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is unavailable in this browser or requires a secure HTTPS connection.'
      );
      return;
    }

    stopCamera();
    setCameraError(null);
    setCameraStarting(true);

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
      } catch (primaryErr) {
        if (primaryErr.name === 'OverconstrainedError' || primaryErr.name === 'ConstraintNotSatisfiedError') {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw primaryErr;
        }
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraActive(true);
      setCameraStarting(false);
      rafRef.current = requestAnimationFrame(scanVideoFrame);
    } catch (err) {
      let friendlyMessage = err.message || 'Unable to access your camera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        friendlyMessage =
          'Camera permission was denied. Allow camera access in your browser address bar and try again.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        friendlyMessage =
          'No webcam or camera device was detected. Connect a camera or use Single QR / Batch Upload.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        friendlyMessage =
          'Your camera is currently in use by another application (such as Zoom, Teams, or Meet).';
      }
      setCameraError(friendlyMessage);
      setCameraStarting(false);
      setCameraActive(false);
    }
  };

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
              className={`toggle-btn ${scanMode === 'single' ? 'active' : ''}`}
              onClick={() => setScanMode('single')}
            >
              <QrCode size={15} /> Single QR
            </button>
            <button
              className={`toggle-btn ${scanMode === 'batch' ? 'active' : ''}`}
              onClick={() => setScanMode('batch')}
            >
              <Layers size={15} /> Batch Upload
            </button>
            <button
              className={`toggle-btn ${scanMode === 'camera' ? 'active' : ''}`}
              onClick={() => setScanMode('camera')}
            >
              <Camera size={15} /> Live Camera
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

      {scanMode === 'camera' ? (
        /* Live Webcam QR Scanner */
        <div className="card camera-scanner-card">
          <div className="card-header-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Camera size={18} color="#00f5d4" />
              <div>
                <h4>Live Webcam / Phone QR Scanner</h4>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Hold any QR code on your phone or printed page in front of your camera to decode in real time.
                </span>
              </div>
            </div>
            <span className={`badge ${cameraActive ? 'badge-low' : 'badge-medium'}`}>
              {cameraActive ? 'Camera Live' : cameraStarting ? 'Starting...' : 'Standby'}
            </span>
          </div>

          <div className="camera-viewport">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`camera-video ${cameraActive ? 'visible' : ''}`}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {cameraActive && (
              <div className="camera-overlay-active">
                <div className="camera-reticle">
                  <span className="reticle-corner tl" />
                  <span className="reticle-corner tr" />
                  <span className="reticle-corner bl" />
                  <span className="reticle-corner br" />
                  <div className="scan-laser-beam" />
                </div>
                <div className="camera-live-pill">
                  <span className="live-dot" />
                  Scanning frames in real time — hold QR steady
                </div>
              </div>
            )}

            {!cameraActive && (
              <div className="camera-placeholder">
                {cameraError ? (
                  <div className="camera-error-box">
                    <CameraOff size={32} color="#e63946" />
                    <h4>Camera Unavailable</h4>
                    <p>{cameraError}</p>
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={startCamera}
                      disabled={cameraStarting}
                    >
                      <RefreshCw size={14} /> Retry Camera
                    </button>
                  </div>
                ) : (
                  <div className="camera-standby-box">
                    <div className="upload-icon-circle">
                      <Video size={30} color="#00f5d4" />
                    </div>
                    <h4>Ready for Live QR Capture</h4>
                    <p>
                      Uses your browser&apos;s local webcam stream (`getUserMedia`) + `jsQR` decoder.
                      Video frames are processed locally and never uploaded.
                    </p>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={startCamera}
                      disabled={cameraStarting}
                    >
                      <Camera size={16} />
                      <span>{cameraStarting ? 'Requesting Camera...' : 'Start Live Camera'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="camera-controls-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              {cameraActive ? (
                <button type="button" className="btn-danger btn-sm" onClick={stopCamera}>
                  <VideoOff size={15} /> Stop Camera
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={startCamera}
                  disabled={cameraStarting}
                >
                  <Camera size={15} /> {cameraStarting ? 'Starting...' : 'Start Camera'}
                </button>
              )}

              {lastCameraHit && (
                <span className="camera-last-hit">
                  <CheckCircle2 size={14} color="#00f5d4" />
                  Last decoded at {lastCameraHit.time}
                </span>
              )}
            </div>

            <span className="upload-constraints" style={{ marginTop: 0 }}>
              <ShieldCheck size={14} color="#00f5d4" />
              Zero-Execution Safe: decoded URLs are never opened automatically
            </span>
          </div>
        </div>
      ) : (
        /* Upload Zone */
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
      )}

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
