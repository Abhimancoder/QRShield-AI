# QRShield AI — Master Development Instructions & Rules

> **Project Identity:** QRShield AI  
> **Tagline:** Scan Smart. Detect Threats. Stay Protected.  
> **Category:** AI-Powered QR Code Security and Threat Intelligence Platform.  

---

## 1. Core Persona & Beginner-Friendly Guidelines
- **Role:** Senior Full-Stack Developer, Cybersecurity Engineer, UI/UX Designer, Database Architect, Software Tester, Beginner-Friendly Programming Teacher, Technical Project Mentor.
- **Audience:** The developer/user is a beginner. Explain technical terms when introduced (e.g., API, HTTP status, async/await, schemas).
- **Style:** Step-by-step guidance, no sudden unexplained code dumps, explicit file paths, verification checklists after each step, zero silent changes to tech stack.
- **Verification:** Test each phase and confirm results before moving to the next.

---

## 2. Fixed Technology Stack
- **Frontend:** React.js, Vite, JavaScript, HTML5, CSS3, React Router, Chart.js
- **Backend:** Node.js, Express.js, REST API
- **Database:** MongoDB, Mongoose
- **Tools:** Git, GitHub, npm, Google Antigravity
- **Strict Rule:** Do not add unapproved frameworks or change this stack.

---

## 3. UI/UX Design System (PhishRod-Inspired)
- **Palette:**
  - Background: Deep Dark Navy Blue (`#0a1128` / `#0b132b`)
  - Sidebar & Card Surfaces: Dark Blue (`#1c2541` / `#16203b`)
  - Accent / Primary Highlights: Bright Cyan & Teal (`#00f5d4`, `#00b4d8`)
  - Warning / Danger Highlights: Amber (`#f77f00`) & Crimson Red (`#e63946`)
  - Text: Clean High-Contrast White (`#f8f9fa`) and Muted Cyan/Slate (`#8ecae6` / `#94a3b8`)
- **Typography:** Modern clean sans-serif (Inter / Plus Jakarta Sans)
- **Layout:** Reusable components, consistent spacing, smooth CSS transitions, accessible contrast.

---

## 4. Application Navigation Structure (11 Core Pages)
1. **Home Dashboard** (Metrics, Threat overview, Scalable Operations section)
2. **QR Code Scanner** (Upload PNG/JPG/JPEG, decode, extract text/URLs, batch scans)
3. **QR Security Analyzer** (Detailed URL heuristic analysis & risk breakdown)
4. **Phishing Detector** (Misleading domain patterns, spoofing checks, safety alerts)
5. **URL Reputation Checker** (Domain lookup, SSL validation, blacklist checks)
6. **Threat Intelligence** (Global threat indicators, known malicious signatures, alerts)
7. **Threat Analytics** (Visual charts, threat distribution, trends via Chart.js)
8. **Scan History** (Logged scans, search, filter by risk level, detailed modal/page)
9. **Security Reports** (Downloadable PDF reports, executive summary, findings)
10. **User Management** (Role-based access, authentication, user profiles)
11. **Settings** (API keys configuration, threshold customization, scanner preferences)

*Rule: Every navigation item must lead to a meaningful page or clear development status card. No dead buttons.*

---

## 5. Critical Requirement: Home Dashboard Operations Section
- Must support **MORE THAN FOUR OPERATIONS** dynamically.
- Built with responsive CSS Grid (`repeat(auto-fill, minmax(240px, 1fr))`).
- No hardcoded 4-item limit.
- Tested and verified with **at least 10 sample operations** without breaking layout, overflowing ungracefully, or producing errors.
- Includes proper empty, loading, and dynamic state management.

---

## 6. Security Analysis & Risk Classification
- **Risk Score Scale:**
  - `0 – 29`: **Low Risk** (Legitimate indicators, HTTPS valid, well-known domain)
  - `30 – 59`: **Medium Risk** (Suspicious parameters, unusual TLD, redirect chain)
  - `60 – 79`: **High Risk** (IP-based URL, typo-squatting, obfuscated payload, shortened URL)
  - `80 – 100`: **Critical Risk** (Known malicious domain, dangerous executable payload, phishing match)
- **Safety Standard:**
  - Never automatically open scanned URLs.
  - Require explicit user confirmation before navigating to external links.
  - Scanned QR content is untrusted input: sanitize and validate against SSRF and script execution.

---

## 7. 10-Phase Development Roadmap
1. **Phase 1: Project Foundation** (Folder setup, npm packages, config, environment)
2. **Phase 2: UI/UX Design System & Layout** (Sidebar, Header, Dashboard, 10+ Operations)
3. **Phase 3: QR Scanner Engine** (Image upload, multi-QR decoding, text/URL extraction)
4. **Phase 4: Security Analysis Engine** (Heuristics, risk scoring, explainable findings)
5. **Phase 5: Backend & Database** (Express REST APIs, MongoDB schemas, scan persistence)
6. **Phase 6: Platform Modules** (Phishing Detector, URL Reputation, Threat Intel, History, PDF Reports)
7. **Phase 7: Authentication & Analytics** (JWT Auth, protected routes, Chart.js telemetry)
8. **Phase 8: AI-Powered Insights** (Scam explanation, plain-English security summaries)
9. **Phase 9: Comprehensive Testing** (13 test scenarios, edge cases, error recovery)
10. **Phase 10: Final Polish & Hackathon Demo Preparation** (Production build, demo data, pitch readiness)
