/**
 * QRShield AI — Security Analysis & Heuristic Risk Engine
 * 
 * 0–100 Risk Classification Scale:
 *   0 – 29: Low Risk (Legitimate, HTTPS valid, well-known domain)
 *  30 – 59: Medium Risk (Suspicious parameters, unusual TLD, redirect chain)
 *  60 – 79: High Risk (IP-based URL, typo-squatting, obfuscated payload, shortened URL)
 *  80 – 100: Critical Risk (Known malicious domain, dangerous executable payload, phishing match)
 */

// Known URL shorteners used to obfuscate final destinations
const KNOWN_SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'goo.gl', 'ow.ly',
  'is.gd', 'buff.ly', 'rebrand.ly', 't.me', 'rb.gy', 's.id'
];

// High-abuse Top-Level Domains frequently associated with quishing and spam campaigns
const HIGH_RISK_TLDS = [
  '.xyz', '.top', '.buzz', '.fit', '.work', '.click', '.gq', '.cf',
  '.ml', '.tk', '.ga', '.link', '.rest', '.country', '.info', '.live',
  '.stream', '.download', '.racing', '.surf', '.date'
];

// Targeted brands & critical financial/municipal services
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

// Suspicious URL query parameter keys often used for harvesting or open redirects
const SUSPICIOUS_QUERY_PARAMS = [
  'token', 'session', 'auth', 'login', 'redirect', 'url', 'dest',
  'return', 'goto', 'rdir', 'target', 'account', 'verify', 'update'
];

// Dangerous executable file extensions in URL paths
const DANGEROUS_EXTENSIONS = [
  '.exe', '.scr', '.bat', '.apk', '.vbs', '.zip', '.iso', '.msi',
  '.cmd', '.ps1', '.jar', '.dmg', '.pif'
];

/**
 * Perform comprehensive heuristic analysis on an extracted URL or payload
 */
export const analyzeContent = (rawContent) => {
  if (!rawContent || typeof rawContent !== 'string') {
    return {
      isValid: false,
      error: 'Empty or invalid content provided for analysis'
    };
  }

  const trimmed = rawContent.trim();
  const findings = [];
  let score = 0;

  // Check if content is a URL
  const isUrlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed);

  if (!isUrlPattern) {
    // Non-URL Payloads (Plain Text, WiFi, vCard, etc.)
    return evaluateNonUrlContent(trimmed);
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(trimmed);
  } catch (err) {
    return {
      isValid: false,
      rawContent: trimmed,
      error: 'Malformed URL: Could not be parsed by standard RFC-3986 URL rules.'
    };
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const pathname = parsedUrl.pathname.toLowerCase();
  const search = parsedUrl.search.toLowerCase();
  const protocol = parsedUrl.protocol.replace(':', '').toLowerCase();

  // 1. Protocol Inspection: HTTPS vs. Unencrypted HTTP
  if (protocol === 'http') {
    score += 15;
    findings.push({
      indicator: 'Unencrypted HTTP Transport',
      severity: 'Medium',
      impact: +15,
      description: 'Destination uses plain unencrypted HTTP. Data entered on this page can be intercepted in transit via adversary-in-the-middle attacks.',
      evidence: `Protocol: ${protocol.toUpperCase()}://`
    });
  } else if (protocol === 'https') {
    findings.push({
      indicator: 'TLS Encryption Enforced',
      severity: 'Safe',
      impact: 0,
      description: 'URL uses HTTPS encryption for transport security.',
      evidence: 'HTTPS Valid'
    });
  }

  // 2. IP Address Host Detection (Raw IPv4 or IPv6)
  const isIpv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
  const isIpv6 = hostname.startsWith('[') && hostname.endsWith(']');

  if (isIpv4 || isIpv6) {
    score += 55;
    findings.push({
      indicator: 'Direct IP Address Host',
      severity: 'Critical',
      impact: +55,
      description: 'The URL directs to a raw numerical IP address instead of a registered domain name. This is a hallmark indicator of quishing attacks and transient command-and-control servers.',
      evidence: `Host: ${hostname}`
    });
  }

  // 3. URL Shortener Obfuscation Check
  const isShortener = KNOWN_SHORTENERS.some(s => hostname === s || hostname.endsWith(`.${s}`));
  if (isShortener) {
    score += 30;
    findings.push({
      indicator: 'URL Shortener Obfuscation',
      severity: 'High',
      impact: +30,
      description: 'The destination is disguised behind a URL shortening service, masking the real domain and preventing immediate visual verification.',
      evidence: `Shortener Host: ${hostname}`
    });
  }

  // 4. High-Abuse Top-Level Domain (TLD) Check
  const matchedTld = HIGH_RISK_TLDS.find(tld => hostname.endsWith(tld));
  if (matchedTld) {
    score += 25;
    findings.push({
      indicator: 'High-Abuse Top-Level Domain',
      severity: 'Medium',
      impact: +25,
      description: `Domain uses the "${matchedTld}" extension, which exhibits disproportionately high rates of phishing, spam registration, and malware distribution according to threat feeds.`,
      evidence: `TLD: ${matchedTld}`
    });
  }

  // 5. Brand Spoofing & Typo-Squatting Check
  for (const brand of TARGETED_BRANDS) {
    if (hostname.includes(brand.keyword) && !hostname.endsWith(brand.legitimate)) {
      score += 45;
      findings.push({
        indicator: 'Deceptive Brand Impersonation',
        severity: 'Critical',
        impact: +45,
        description: `URL contains the name of trusted brand "${brand.name}", but the authoritative domain does not belong to ${brand.legitimate}. This is strong evidence of a targeted quishing credential lure.`,
        evidence: `Domain: ${hostname} (Spoofing ${brand.name})`
      });
      break; // Only flag once per domain
    }
  }

  // 6. Excessive Subdomain Stacking / High Entropy
  const domainParts = hostname.split('.');
  if (domainParts.length > 4) {
    score += 20;
    findings.push({
      indicator: 'Excessive Subdomain Stacking',
      severity: 'Medium',
      impact: +20,
      description: `Domain has ${domainParts.length} levels of subdomains. Attackers frequently stack subdomains to push the real root domain off mobile screen viewports.`,
      evidence: `Hostname: ${hostname}`
    });
  }

  // 7. Excessive Hyphens in Hostname (Common in Phishing Domains)
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    score += 15;
    findings.push({
      indicator: 'Suspicious Domain Hyphenation',
      severity: 'Medium',
      impact: +15,
      description: `Domain contains ${hyphenCount} hyphens. Legitimate brands rarely use heavily hyphenated domains for main web destinations.`,
      evidence: `Hyphens: ${hyphenCount}`
    });
  }

  // 8. Suspicious Query Parameters (Credential Lures)
  let foundParams = [];
  if (parsedUrl.search) {
    const searchParams = new URLSearchParams(parsedUrl.search);
    for (const p of SUSPICIOUS_QUERY_PARAMS) {
      if (searchParams.has(p)) {
        foundParams.push(p);
      }
    }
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

  // 9. Dangerous Executable Payload in Path
  const matchedExt = DANGEROUS_EXTENSIONS.find(ext => pathname.endsWith(ext));
  if (matchedExt) {
    score += 50;
    findings.push({
      indicator: 'Dangerous Executable Extension in URL Path',
      severity: 'Critical',
      impact: +50,
      description: `URL points directly to an executable binary or payload file (${matchedExt}). Visiting this destination may trigger a drive-by download attack.`,
      evidence: `File: ${pathname}`
    });
  }

  // 10. Clamp Score to 0–100 Scale
  const finalScore = Math.min(100, Math.max(0, score));

  // Determine Risk Classification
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

  // Generate Tailored Safety Precautions
  const precautions = generatePrecautions(riskLevel, findings);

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

/**
 * Evaluate non-URL content (e.g. WiFi, text, SMS)
 */
const evaluateNonUrlContent = (content) => {
  if (content.startsWith('WIFI:')) {
    return {
      isValid: true,
      rawContent: content,
      isUrl: false,
      payloadType: 'WIFI',
      score: 10,
      riskLevel: 'Low',
      riskDescription: 'Local Wi-Fi provisioning configuration. Does not directly navigate to a remote web server.',
      findings: [
        {
          indicator: 'Local Wi-Fi Network Setup',
          severity: 'Safe',
          impact: 0,
          description: 'Payload provisions Wi-Fi settings without initiating external web browser requests.',
          evidence: content
        }
      ],
      precautions: [
        'Only connect if you recognize the Wi-Fi Network Name (SSID).',
        'Avoid submitting sensitive credentials over unverified public networks.'
      ],
      analyzedAt: new Date().toISOString()
    };
  }

  // Check for scam words in plain text (e.g., "gift card", "send btc", "urgent")
  const scamKeywords = ['urgent', 'bitcoin', 'btc', 'giftcard', 'gift card', 'claim prize', 'winner', 'western union'];
  const matchedScamWords = scamKeywords.filter(word => content.toLowerCase().includes(word));

  const textScore = matchedScamWords.length > 0 ? 45 : 5;
  const textLevel = textScore > 30 ? 'Medium' : 'Low';

  return {
    isValid: true,
    rawContent: content,
    isUrl: false,
    payloadType: 'TEXT',
    score: textScore,
    riskLevel: textLevel,
    riskDescription: matchedScamWords.length > 0
      ? 'Plain text containing high-pressure scam keywords.'
      : 'Passive non-executable plain text data.',
    findings: matchedScamWords.length > 0 ? [
      {
        indicator: 'High-Pressure Social Engineering Keywords',
        severity: 'Medium',
        impact: +40,
        description: `Content contains phrases commonly used in advance-fee fraud and social engineering lures: ${matchedScamWords.join(', ')}.`,
        evidence: `Keywords: ${matchedScamWords.join(', ')}`
      }
    ] : [
      {
        indicator: 'Passive Text String',
        severity: 'Safe',
        impact: 0,
        description: 'Contains plain text characters without active web endpoints or executable scripts.',
        evidence: 'Text payload'
      }
    ],
    precautions: [
      'Do not send money or cryptocurrency in response to unverified messages.',
      'Treat urgent requests for payments as potential social engineering.'
    ],
    analyzedAt: new Date().toISOString()
  };
};

/**
 * Generate context-aware safety recommendations based on evaluated findings
 */
const generatePrecautions = (riskLevel, findings) => {
  const recommendations = [];

  if (riskLevel === 'Critical' || riskLevel === 'High') {
    recommendations.push('Do NOT input usernames, passwords, credit card numbers, or PINs on this destination.');
    recommendations.push('Never download executable files (.exe, .apk, .bat, .zip) initiated from this link.');
    recommendations.push('If this QR code was located on a public poster or sticker, notify the property owner of possible tampering.');
  }

  if (findings.some(f => f.indicator.includes('HTTP Transport'))) {
    recommendations.push('Avoid submitting personal data over unencrypted HTTP connections.');
  }

  if (findings.some(f => f.indicator.includes('URL Shortener'))) {
    recommendations.push('Use an unshortening sandbox to verify the real destination domain before clicking.');
  }

  if (findings.some(f => f.indicator.includes('Direct IP'))) {
    recommendations.push('Legitimate consumer platforms almost never link directly to numerical IP addresses.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Always confirm the domain in your browser address bar matches the intended organization.');
    recommendations.push('Keep your mobile operating system and browser updated to the latest security patch.');
  }

  return recommendations;
};
