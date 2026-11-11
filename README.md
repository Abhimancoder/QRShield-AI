# QRShield AI 🛡️
> **Scan Smart. Detect Threats. Stay Protected.**  
> *AI-Powered QR Code Security and Threat Intelligence Platform*

---

## 📌 Executive Overview
**QRShield AI** is a commercial-grade cybersecurity platform engineered to protect organizations and mobile consumers against QR-based phishing (**quishing**), malicious redirects, typo-squatted domains, and online scam vectors. 

Inspired by enterprise cybersecurity suites like **PhishRod**, QRShield AI intercepts untrusted QR codes, passively extracts embedded payloads without automatic browser navigation, evaluates **9 heuristic security vectors**, calculates an **explainable 0–100 risk score**, and delivers actionable, plain-English threat intelligence.

---

## 🏛️ Platform Architecture

```
[ Smartphone / Browser Client ]
             │
             ▼
┌────────────────────────────────────────────────────────┐
│               FRONTEND PLATFORM (React + Vite)         │
│  • PhishRod-Inspired Deep Dark Navy UI (#0a1128)      │
│  • 11-Module Navigation Sidebar                        │
│  • Scalable Operations Hub (12 Dynamic Operations)     │
│  • Real-Time Threat Analytics Visuals (Chart.js)       │
└────────────────────────────┬───────────────────────────┘
                             │
                             │ REST API Calls (JSON / Multipart)
                             ▼
┌────────────────────────────────────────────────────────┐
│             BACKEND REST ENGINE (Node.js + Express)    │
│  • In-Memory Passive QR Decoder (jsQR + Jimp)         │
│  • Deterministic Heuristic Risk Scoring Engine (0-100) │
│  • Levenshtein Typo-Squatting & Punycode Detector      │
│  • Dual-Mode AI Explainer & Scam Psychology Synthesizer│
│  • Dynamic PDF Dossier Generation (pdfkit)             │
│  • JWT Authentication & RBAC Middleware (bcrypt)       │
└────────────────────────────┬───────────────────────────┘
                             │
                             │ Mongoose ODM Queries
                             ▼
┌────────────────────────────────────────────────────────┐
│           PERSISTENCE LAYER (MongoDB / Standby)        │
│  • ScanRecord, User, Operation, ThreatFeed, Report     │
│  • Dual-Mode Resilience: Instant In-Memory Standby     │
└────────────────────────────────────────────────────────┘
```

---

## 🚀 Key Features

### 1. 📷 Zero-Execution QR Code Scanner
- Drag & Drop single or batch QR images (PNG, JPG, JPEG up to 10MB).
- Dual-layer pure JavaScript decoding in browser `<canvas>` and server memory.
- **Zero-Execution Rule:** Extracted links are treated as untrusted strings and are **never** automatically executed or launched.

### 2. 🔍 Explainable 0–100 Risk Scoring Engine
| Score Range | Risk Level | Characteristics & Triggers |
| :---: | :---: | :--- |
| **0 – 29** | **Low Risk** | Verified HTTPS TLS 1.3, established domain age (> 2 years), clean blacklists. |
| **30 – 59** | **Medium Risk** | High-abuse TLD (`.xyz`, `.top`), unencrypted HTTP, or tracking parameters. |
| **60 – 79** | **High Risk** | URL shortener masking (`bit.ly`, `tinyurl`), typo-squats, excessive hyphens. |
| **80 – 100** | **Critical Risk** | Raw IP hosts (`185.193.125.4`), fake banking portals, or executable `.apk`/`.exe` droppers. |

### 3. ⭐ Scalable Security Operations Hub
- Built on an automatic CSS grid: `repeat(auto-fill, minmax(260px, 1fr))`.
- **Supports MORE THAN FOUR operations dynamically** (pre-loaded with **12 enterprise operations**).
- Real-time search, category filtering chips, and dynamic counter badges.

### 4. 🎣 Phishing & Brand Spoofing Detector
- **Levenshtein Distance string metric** catches single-character typos (`paypa1` vs `paypal`, `micros0ft` vs `microsoft`).
- **Punycode / IDN Homograph Auditing** flags internationalized character tricks (`xn--`).
- Protected brand dictionary covering 12 top global consumer services.

### 5. 🤖 AI Threat Explainer & Scam Psychology Engine
- **Strict AI Transparency:** Operates using our deterministic *QRShield NLP Security Knowledge Engine* by default with zero API costs.
- Automatically upgrades to live *Google Gemini 1.5 Flash* when `GEMINI_API_KEY` is present in `.env`.
- Explains the **psychology** behind physical quishing lures (e.g. fear of parking fines, parcel delivery panic).

### 6. 📑 Downloadable Executive PDF Reports
- One-click PDF generation using Node.js `pdfkit`.
- Complete with threat headers, forensic indicators breakdown, remediation steps, and ISO 27001 / NIST compliance verification.

---

## 💻 How to Run the Application

### Prerequisites
- Node.js (v18 or higher recommended; verified on v24)
- npm (v9 or higher)

### Step 1: Start Backend Server
```powershell
cd server
npm run dev
```
*(Server listens on `http://localhost:5000` with `/api/health` online)*

### Step 2: Start Frontend Application
```powershell
cd client
npm run dev
```
*(Frontend opens at `http://localhost:5173` in your browser)*

---

## 🧪 Comprehensive Automated Test Results (Phase 9)
All 13 test scenarios specified in our master development prompt passed with 100% success:

```text
✅ [SCENARIO 1]  Valid QR Image Handling (Buffer read & matrix parsed)
✅ [SCENARIO 2]  Invalid / Corrupted Image Handling (Graceful error message)
✅ [SCENARIO 3]  QR Containing Plain Text (Score: 5/100, Type: TEXT, Low Risk)
✅ [SCENARIO 4]  QR Containing Normal URL (Score: 0/100, Risk: Low, HTTPS valid)
✅ [SCENARIO 5]  QR Containing Suspicious Quishing URL (Score: 85/100, Risk: Critical)
✅ [SCENARIO 6]  Multiple QR Image Uploads (Batch Mode: 3/3 processed)
✅ [SCENARIO 7]  Five or More Dashboard Operations Supported (12 active operations)
✅ [SCENARIO 8]  Ten or More Dashboard Operations Supported (12 active operations)
✅ [SCENARIO 9]  Empty Scan History State (Handled query cleanly)
✅ [SCENARIO 10] Backend API Failure / Offline Resilience (Zero network dependencies)
✅ [SCENARIO 11] Database Connection Failure Resilience (Standby dual-mode store)
✅ [SCENARIO 12] Responsive Interface & Dynamic Grid Layout (Auto-fill grid verified)
✅ [SCENARIO 13] Authentication & Protected Session Tokens (Bcrypt + JWT verified)
```

Run tests yourself anytime:
```powershell
cd server
node tests/comprehensive-test.js
```

---

## 🔑 Demo Account Credentials
- **Email:** `analyst@qrshield.io`
- **Password:** `Password123!`
- **Role:** `SecOps Administrator (Full RBAC)`
*(Or click "Use Demo SecOps Admin Credentials" directly inside the Login modal)*

---

## 🔒 Security Standards & Safe Practices
- **Untrusted Input Standard:** Scanned QR payloads are strictly validated against SSRF.
- **Zero-Execution Sandbox:** Never automatically triggers HTTP GET/POST to scanned URLs.
- **Credential Protection:** Passwords hashed with 10 salt rounds of `bcryptjs`; JWT secrets stored in `.env`.
- **Privacy:** In-memory upload processing leaves zero image residue on server disks.

---

## 👥 Authors & License
Developed for the **Google Antigravity Advanced Agentic Coding Hackathon**.  
*License: ISC*
