/**
 * Scalable Security Operations Data
 * QRShield AI — Operations Engine
 * 
 * Satisfies the critical requirement:
 * - Dynamic list of operations
 * - Tested with 10+ sample operations (currently 12 operations)
 * - Flexible categories and status badges
 */

export const securityOperations = [
  {
    id: 'op-quick-scan',
    title: 'Quick QR Scan',
    description: 'Upload and instantly decode single QR code images (PNG, JPG, JPEG) with real-time heuristic risk scoring.',
    category: 'Scanner',
    iconName: 'QrCode',
    actionPath: '/scanner',
    badge: 'Core',
    badgeColor: 'badge-low',
    popular: true
  },
  {
    id: 'op-batch-scan',
    title: 'Batch QR Decode',
    description: 'Process multiple QR code images simultaneously to rapidly triage bulk quishing campaigns.',
    category: 'Scanner',
    iconName: 'Layers',
    actionPath: '/scanner?mode=batch',
    badge: 'Multi-Scan',
    badgeColor: 'badge-medium',
    popular: true
  },
  {
    id: 'op-url-audit',
    title: 'Deep URL Heuristic Audit',
    description: 'Analyze extracted URLs for IP hosts, hexadecimal encoding, high-risk TLDs, and suspicious query parameters.',
    category: 'Analyzer',
    iconName: 'SearchCode',
    actionPath: '/analyzer',
    badge: 'Deep Inspection',
    badgeColor: 'badge-low',
    popular: false
  },
  {
    id: 'op-phishing-detector',
    title: 'Phishing & Brand Spoofing Check',
    description: 'Detect typo-squatted brand names (e.g. paypa1, micros0ft), punycode trickery, and deceptive subdomains.',
    category: 'Detection',
    iconName: 'ShieldAlert',
    actionPath: '/phishing',
    badge: 'High Precision',
    badgeColor: 'badge-high',
    popular: true
  },
  {
    id: 'op-url-reputation',
    title: 'URL Reputation & Blacklist',
    description: 'Cross-check target hosts against global threat databases, domain age registries, and blacklist feeds.',
    category: 'Reputation',
    iconName: 'Globe',
    actionPath: '/reputation',
    badge: 'Global Feeds',
    badgeColor: 'badge-low',
    popular: false
  },
  {
    id: 'op-threat-intel',
    title: 'Threat Intel Signature Match',
    description: 'Query active Indicators of Compromise (IoCs) and correlate QR payloads against known cyber threat campaigns.',
    category: 'Intelligence',
    iconName: 'Radio',
    actionPath: '/threat-intel',
    badge: 'Threat Intel',
    badgeColor: 'badge-high',
    popular: false
  },
  {
    id: 'op-ssl-validator',
    title: 'SSL / TLS Certificate Validation',
    description: 'Inspect cryptographic certificate status, validity periods, and identify self-signed or revoked certs.',
    category: 'Auditing',
    iconName: 'Lock',
    actionPath: '/reputation?tab=ssl',
    badge: 'SSL Audit',
    badgeColor: 'badge-low',
    popular: false
  },
  {
    id: 'op-redirect-tracer',
    title: 'Safe Redirection Chain Tracer',
    description: 'Follow URL shorteners and redirect cascades safely in a sandbox without executing client-side exploits.',
    category: 'Analyzer',
    iconName: 'GitBranch',
    actionPath: '/analyzer?tab=redirects',
    badge: 'Sandbox Safe',
    badgeColor: 'badge-medium',
    popular: false
  },
  {
    id: 'op-quishing-simulation',
    title: 'Quishing Simulation Generator',
    description: 'Generate controlled, educational QR phishing simulations to test organizational awareness.',
    category: 'Simulation',
    iconName: 'FileSpreadsheet',
    actionPath: '/threat-analytics?tab=simulation',
    badge: 'Security Drill',
    badgeColor: 'badge-medium',
    popular: false
  },
  {
    id: 'op-forensic-report',
    title: 'Export Forensic PDF Report',
    description: 'Compile an executive cybersecurity scan report with cryptographic hashes, risk breakdown, and recommendations.',
    category: 'Reporting',
    iconName: 'FileText',
    actionPath: '/reports',
    badge: 'Compliance',
    badgeColor: 'badge-low',
    popular: true
  },
  {
    id: 'op-ai-explainer',
    title: 'AI Plain-English Threat Explainer',
    description: 'Translate complex heuristic flags and technical indicators into actionable, non-technical safety steps.',
    category: 'AI Assistant',
    iconName: 'Sparkles',
    actionPath: '/analyzer?tab=ai-explain',
    badge: 'AI Powered',
    badgeColor: 'badge-low',
    popular: true
  },
  {
    id: 'op-siem-integration',
    title: 'SIEM Threat Telemetry Sync',
    description: 'Dispatch detected quishing telemetry and high-risk QR payloads to your SIEM/SOC endpoint via REST webhook.',
    category: 'Enterprise',
    iconName: 'Server',
    actionPath: '/settings?tab=webhooks',
    badge: 'Telemetry',
    badgeColor: 'badge-medium',
    popular: false
  }
];
