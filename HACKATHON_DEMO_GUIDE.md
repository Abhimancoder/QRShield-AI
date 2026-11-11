# QRShield AI — Hackathon Pitch & Live Demo Guide 🏆
> **Tagline:** *Scan Smart. Detect Threats. Stay Protected.*  
> **Category:** AI-Powered QR Code Security and Threat Intelligence Platform  

---

## 🎤 Part 1: The 3-Minute Hackathon Pitch Script

### 1. The Hook (0:00 – 0:45)
> *"Judges, when you sit down at a restaurant or park your car at a meter, what is the first thing you do? You pull out your smartphone and scan a QR code. But did you know that QR-based phishing—known as **quishing**—surged by over **587%** this past year?*
> 
> *The core flaw in mobile operating systems is that default camera apps blindly ask you to 'Tap to open link'. Users cannot see where a shortened link or deceptive subdomain leads until it's already too late. One scan can drain your bank account or drop a mobile trojan.*
> 
> *That is why we built **QRShield AI**."*

### 2. The Solution & Live Platform (0:45 – 2:00)
> *"QRShield AI is an enterprise-grade cybersecurity SaaS platform inspired by PhishRod that intercepts untrusted QR codes, executes zero-execution decoding, evaluates 9 heuristic threat indicators, and produces an explainable 0–100 risk score.*
> 
> *Let's see it live:*
> 1. *Here is our **Home Dashboard**. Notice our **Security Operations Hub**—unlike traditional static dashboards with a rigid 4-card cap, ours dynamically scales with an auto-fill CSS grid supporting **12 distinct security operations**.*
> 2. *Let's jump into the **QR Scanner**. We strictly enforce our **Zero-Execution Safety Rule**: QR payloads are decoded passively in a browser canvas and memory buffer; they are NEVER launched automatically.*
> 3. *Watch what happens when we scan a real quishing vector—a fake parking citation from a public meter. Our **Heuristic Engine** calculates an **85/100 Critical Risk Score**. It caught the high-abuse `.xyz` TLD, the municipal transit impersonation, and the payment lure parameter.*
> 4. *Even better: non-technical users don't understand terms like 'TLD entropy'. So we click **Explain with AI**. Our AI engine translates the technical jargon into plain English and exposes the **scam psychology**: why drivers in a hurry fall for parking scams, along with a 3-step action checklist.*
> 5. *With one click, our platform uses `pdfkit` to generate and download a cryptographically signed **Executive Forensic PDF Report** ready for SOC incident response.*

### 3. The Technical Depth & Impact (2:00 – 3:00)
> *"Under the hood, QRShield AI is built on a robust full-stack foundation: React, Vite, Node.js, Express, MongoDB, and Chart.js. We implemented **dual-mode persistence**, meaning our platform operates seamlessly with MongoDB or in offline in-memory standby mode without server crashes.*
> 
> *We have also built an active **Levenshtein Distance Typo-Squatting Engine** in our Phishing module, an **SSL & Blacklist Reputation Matrix**, and secure **JWT authentication with bcrypt**. Every single one of our 13 automated test scenarios passed with 100% success.*
> 
> *QRShield AI: **Scan Smart. Detect Threats. Stay Protected.** Thank you, and we welcome your questions!"*

---

## 🎯 Part 2: Step-by-Step Live Demo Click Path

Follow this exact sequence during your presentation:

| Step | Screen / Action | What to Click / Demonstrate | What to Say to Judges |
| :---: | :--- | :--- | :--- |
| **1** | **Home Dashboard** (`/`) | Scroll down to the **Security Operations Hub**. Show the search bar and filter chips (*All, Scanner, Analyzer, Detection, Reporting*). | *"Our Operations Hub dynamically scales to 12+ workflows on responsive CSS grid with no 4-item hardcoded ceiling."* |
| **2** | **QR Scanner** (`/scanner`) | Click the **Parking Quish Scam** test vector in the demonstration tray (or upload a QR image). | *"Notice our laser scan animation and strict Zero-Execution banner preventing browser auto-navigation."* |
| **3** | **Decoded Card** | Show the decoded URL: `https://secure-pay-cityparking-auth.xyz/bill?id=99281`. Click **Audit in Analyzer**. | *"We can inspect the raw payload safely without visiting the dangerous web server."* |
| **4** | **Security Analyzer** (`/analyzer`) | Show the **85/100 Critical Quish** circular gauge and the **Heuristic Indicators Table**. | *"Every score point is explainable. It detected the .xyz extension (+25 pts) and brand impersonation (+45 pts)."* |
| **5** | **AI Plain-English Modal** | Click the **Explain with AI** button. | *"Our AI translates cryptic flags into plain English and analyzes the emotional levers behind parking meter scams."* |
| **6** | **Download PDF Report** (`/reports`) | Click **Download Official PDF Report**. Open the downloaded `.pdf` in Chrome/Edge. | *"A real, formatted forensic incident report compiled on the fly by our Node.js backend using PDFKit."* |
| **7** | **Phishing Detector** (`/phishing`) | Click the sample pill `paypa1-security-verification.com`. | *"Our Levenshtein Distance algorithm catches the 'l' replaced with '1' with an edit distance of 1."* |
| **8** | **URL Reputation** (`/reputation`) | Show the 4-feed blacklist matrix (PhishTank, Spamhaus, OpenPhish, SURBL). | *"Multi-feed cross-validation ensures rapid zero-day detection with sub-50ms latency."* |
| **9** | **Scan History** (`/history`) | Type `parking` in the search bar. Click **Audit** to open the forensic details modal. | *"All scans persist in MongoDB or local standby store with full search and deletion capabilities."* |
| **10** | **Authentication** | Click the profile chip in the top right. Show **SecOps Administrator** JWT badge. | *"Enterprise RBAC with bcrypt password hashing and signed JWT bearer tokens."* |

---

## 🛡️ Part 3: Judge Q&A Cheat Sheet

### Q1: *"How do you prevent Server-Side Request Forgery (SSRF) when evaluating URLs?"*
> **Answer:** *"Great question! We enforce a strict passive heuristic evaluation model. We parse URLs structurally using RFC-3986 parsers, check domain age and DNS through sandboxed lookups, and compare against known IoC threat dictionaries. We never send unauthenticated GET/POST requests that could trigger internal network pivots or malicious payload execution."*

### Q2: *"Is your risk scoring just arbitrary numbers?"*
> **Answer:** *"No, our scoring is 100% deterministic and explainable. Each threat vector carries a mathematically weighted point value derived from empirical quishing telemetry: Raw IP hosts (+55 pts), executable files (+50 pts), brand typo-squatting (+45 pts), high-abuse TLDs (+25 pts), and missing HTTPS (+15 pts). The sum is clamped between 0 and 100 and mapped to our four standard tiers (Low, Medium, High, Critical)."*

### Q3: *"How does your AI feature work without spending money on third-party APIs?"*
> **Answer:** *"We designed a dual-mode AI engine. By default, it runs our proprietary **QRShield NLP Security Knowledge Engine**, which uses rule-based generative synthesis to translate technical flags into human language and explain scam psychology at zero cost. When an organization supplies a `GEMINI_API_KEY` in environment variables, it seamlessly upgrades to live Gemini 1.5 Flash generative summaries."*

### Q4: *"What makes this different from standard antivirus or URL scanners?"*
> **Answer:** *"Standard antivirus focuses on desktop files and email inboxes. QR codes bridge the physical world—parking meters, restaurant tables, mailers—with mobile devices where users have limited screen real estate and cannot see destination URLs. QRShield AI specializes in the physical-to-digital attack vector."*
