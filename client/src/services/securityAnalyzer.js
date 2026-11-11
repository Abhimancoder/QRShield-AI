/**
 * QRShield AI — Client-Side Security Analyzer & Risk Engine
 * Implements identical heuristic rules to the backend engine for instant offline evaluation
 * 
 * 0–100 Scale:
 *   0–29: Low Risk
 *  30–59: Medium Risk
 *  60–79: High Risk
 *  80–100: Critical Risk
 */

const KNOWN_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'goo.gl', 'ow.ly',
  'is.gd', 'buff.ly', 'rebrand.ly', 't.me', 'rb.gy', 's.id'
];

const HIGH_RISK_TLDS = [
  '.xyz', '.top', '.buzz', '.fit', '.work', '.click', '.gq', '.cf',
  '.ml', '.tk', '.ga', '.link', '.rest', '.country', '.info', '.live',
  '.stream', '.download', '.racing', '.surf', '.date'
];

const TARGETED_BRANDS = [
  { name: 'PayPal', keyword: 'paypal', legitimate: 'paypal.com' },
  { name: 'Chase Bank', keyword: 'chase', legitimate: 'chase.com' },
  { name: 'Bank of America', keyword: 'bofa', legitimate: 'bankofamerica.com' },
  { name: 'Wells Fargo', keyword: 'wellsfargo', legitimate: 'wellsfargo.com' },
  { name: 'Microsoft', keyword: 'microsoft', legitimate: 'microsoft.com' },
  { name: 'Microsoft 365', keyword: 'office365', legitimate: 'office.com' },
  { name: 'Google', keyword: 'google', legitimate: 'google.com' },
  { name: 'Apple / iCloud', keyword: 'apple', legitimate: 'apple.com' },
  { name: 'Amazon', keyword: 'amazon', legitimate: 'amazon.com' },
  { name: 'FedEx', keyword: 'fedex', legitimate: 'fedex.com' },
  { name: 'DHL Express', keyword: 'dhl', legitimate: 'dhl.com' },
  { name: 'Netflix', keyword: 'netflix', legitimate: 'netflix.com' },
  { name: 'City Parking / Transit Authority', keyword: 'cityparking', legitimate: 'gov' },
  { name: 'Municipal Toll / Citation', keyword: 'toll-pay', legitimate: 'gov' }
];

const SUSPICIOUS_QUERY_PARAMS = [
  'token', 'session', 'auth', 'login', 'redirect', 'url', 'dest',
  'return', 'goto', 'rdir', 'target', 'account', 'verify', 'update'
];

const DANGEROUS_EXTENSIONS = [
  '.exe', '.scr', '.bat', '.apk', '.vbs', '.zip', '.iso', '.msi',
  '.cmd', '.ps1', '.jar', '.dmg', '.pif'
];

export const analyzeUrlClient = (rawContent) => {
  if (!rawContent || typeof rawContent !== 'string') {
    return {
      isValid: false,
      error: 'Please enter a valid URL or string to evaluate'
    };
  }

  const trimmed = rawContent.trim();
  const findings = [];
  let score = 0;

  // Non-URL Payloads (WiFi, Plain Text, etc.)
  if (!/^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
    if (trimmed.startsWith('WIFI:')) {
      return {
        isValid: true,
        rawContent: trimmed,
        isUrl: false,
        payloadType: 'WIFI',
        score: 10,
        riskLevel: 'Low',
        riskDescription: 'Local Wi-Fi provisioning configuration. Does not directly navigate to a remote web server.',
        findings: [
          {
            indicator: 'Local Wi-Fi Provisioning',
            severity: 'Safe',
            impact: 0,
            description: 'Payload provisions Wi-Fi settings without initiating external web browser requests.',
            evidence: trimmed
          }
        ],
        precautions: [
          'Verify that the Wi-Fi network name matches the physical venue before connecting.',
          'Avoid submitting sensitive credentials over unverified public networks.'
        ],
        analyzedAt: new Date().toISOString()
      };
    }

    return {
      isValid: true,
      rawContent: trimmed,
      isUrl: false,
      payloadType: 'TEXT',
      score: 5,
      riskLevel: 'Low',
      riskDescription: 'Passive non-executable plain text data.',
      findings: [
        {
          indicator: 'Plain Text Payload',
          severity: 'Safe',
          impact: 0,
          description: 'Contains plain text characters without active web endpoints or executable scripts.',
          evidence: 'Text payload'
        }
      ],
      precautions: [
        'No malicious web destination detected in this plain text payload.'
      ],
      analyzedAt: new Date().toISOString()
    };
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return {
      isValid: false,
      rawContent: trimmed,
      error: 'Malformed URL: Could not be parsed.'
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const pathname = parsedUrl.pathname.toLowerCase();
  const protocol = parsedUrl.protocol.replace(':', '').toLowerCase();

  // 1. Protocol: HTTP vs HTTPS
  if (protocol === 'http') {
    score += 15;
    findings.push({
      indicator: 'Unencrypted HTTP Transport',
      severity: 'Medium',
      impact: +15,
      description: 'Destination uses unencrypted plain HTTP. Transmitted data is vulnerable to packet interception.',
      evidence: `Protocol: ${protocol.toUpperCase()}://`
    });
  } else {
    findings.push({
      indicator: 'TLS Encryption Enforced',
      severity: 'Safe',
      impact: 0,
      description: 'URL uses HTTPS encryption for transport security.',
      evidence: 'HTTPS Valid'
    });
  }

  // 2. Direct IP Address Host
  const isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  if (isIpv4 || (hostname.startsWith('[') && hostname.endsWith(']'))) {
    score += 55;
    findings.push({
      indicator: 'Direct IP Address Host',
      severity: 'Critical',
      impact: +55,
      description: 'The URL directs to a raw numerical IP address instead of a registered domain name. Strong indicator of quishing or C2 servers.',
      evidence: `Host: ${hostname}`
    });
  }

  // 3. URL Shortener Obfuscation
  if (KNOWN_SHORTENERS.some(s => hostname === s || hostname.endsWith(`.${s}`))) {
    score += 30;
    findings.push({
      indicator: 'URL Shortener Obfuscation',
      severity: 'High',
      impact: +30,
      description: 'The destination is disguised behind a URL shortener, masking the true host and preventing immediate visual verification.',
      evidence: `Shortener Host: ${hostname}`
    });
  }

  // 4. High-Abuse TLD
  const matchedTld = HIGH_RISK_TLDS.find(tld => hostname.endsWith(tld));
  if (matchedTld) {
    score += 25;
    findings.push({
      indicator: 'High-Abuse Top-Level Domain',
      severity: 'Medium',
      impact: +25,
      description: `Domain uses "${matchedTld}", which exhibits disproportionately high abuse rates in quishing threat feeds.`,
      evidence: `TLD: ${matchedTld}`
    });
  }

  // 5. Brand Spoofing Check
  for (const brand of TARGETED_BRANDS) {
    if (hostname.includes(brand.keyword) && !hostname.endsWith(brand.legitimate)) {
      score += 45;
      findings.push({
        indicator: 'Deceptive Brand Impersonation',
        severity: 'Critical',
        impact: +45,
        description: `URL contains the name of trusted brand "${brand.name}", but the authoritative domain does not belong to ${brand.legitimate}.`,
        evidence: `Domain: ${hostname} (Spoofing ${brand.name})`
      });
      break;
    }
  }

  // 6. Excessive Subdomain Stacking
  const domainParts = hostname.split('.');
  if (domainParts.length > 4) {
    score += 20;
    findings.push({
      indicator: 'Excessive Subdomain Stacking',
      severity: 'Medium',
      impact: +20,
      description: `Domain has ${domainParts.length} levels of subdomains, a technique often used to disguise malicious destinations on mobile devices.`,
      evidence: `Hostname: ${hostname}`
    });
  }

  // 7. Excessive Hyphens in Hostname
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    score += 15;
    findings.push({
      indicator: 'Suspicious Domain Hyphenation',
      severity: 'Medium',
      impact: +15,
      description: `Domain contains ${hyphenCount} hyphens. Legitimate consumer platforms rarely use heavily hyphenated domains for main portals.`,
      evidence: `Hyphens: ${hyphenCount}`
    });
  }

  // 8. Suspicious Query Parameters
  if (parsedUrl.search) {
    const searchParams = new URLSearchParams(parsedUrl.search);
    const foundParams = SUSPICIOUS_QUERY_PARAMS.filter(p => searchParams.has(p));
    if (foundParams.length > 0) {
      score += 15;
      findings.push({
        indicator: 'Suspicious Query Parameter Strings',
        severity: 'Medium',
        impact: +15,
        description: `URL includes authentication or redirection parameters (${foundParams.join(', ')}), commonly observed in phishing tracking lures.`,
        evidence: `Parameters: ${foundParams.join(', ')}`
      });
    }
  }

  // 9. Dangerous Executable in Path
  const matchedExt = DANGEROUS_EXTENSIONS.find(ext => pathname.endsWith(ext));
  if (matchedExt) {
    score += 50;
    findings.push({
      indicator: 'Dangerous Executable Extension in URL Path',
      severity: 'Critical',
      impact: +50,
      description: `URL points directly to an executable binary file (${matchedExt}). Visiting this destination may trigger a drive-by download attack.`,
      evidence: `File: ${pathname}`
    });
  }

  // 10. Clamp Score to 0–100 Scale
  const finalScore = Math.min(100, Math.max(0, score));

  let riskLevel = 'Low';
  let riskDescription = 'Legitimate indicators observed. No suspicious quishing or phishing patterns detected.';

  if (finalScore >= 80) {
    riskLevel = 'Critical';
    riskDescription = 'Dangerous quishing indicators detected! High probability of credential harvesting or malicious payloads.';
  } else if (finalScore >= 60) {
    riskLevel = 'High';
    riskDescription = 'Multiple deceptive indicators observed. High risk of fraudulent destination or hidden redirection.';
  } else if (finalScore >= 30) {
    riskLevel = 'Medium';
    riskDescription = 'Suspicious structural characteristics detected. Exercise caution and verify destination independently.';
  }

  const precautions = [];
  if (riskLevel === 'Critical' || riskLevel === 'High') {
    recommendations(precautions, [
      'Do NOT enter usernames, passwords, credit card numbers, or PINs on this destination.',
      'Never download executable files (.exe, .apk, .bat, .zip) initiated from this link.',
      'If this QR code was located on a public poster or sticker, notify the property owner of possible tampering.'
    ]);
  }
  if (findings.some(f => f.indicator.includes('HTTP Transport'))) {
    precautions.push('Avoid submitting personal data over unencrypted HTTP connections.');
  }
  if (findings.some(f => f.indicator.includes('URL Shortener'))) {
    precautions.push('Use an unshortening sandbox to verify the real destination domain before clicking.');
  }
  if (findings.some(f => f.indicator.includes('Direct IP'))) {
    precautions.push('Legitimate consumer platforms almost never link directly to numerical IP addresses.');
  }
  if (precautions.length === 0) {
    precautions.push('Always confirm the domain in your browser address bar matches the intended organization.');
    precautions.push('Keep your mobile operating system and browser updated to the latest security patch.');
  }

  return {
    isValid: true,
    rawContent: trimmed,
    isUrl: true,
    protocol: protocol.toUpperCase(),
    domain: hostname,
    path: pathname,
    score: finalScore,
    riskLevel,
    riskDescription,
    findings,
    precautions,
    analyzedAt: new Date().toISOString()
  };
};

const recommendations = (arr, items) => {
  items.forEach(i => arr.push(i));
};
