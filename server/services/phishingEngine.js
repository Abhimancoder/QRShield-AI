/**
 * QRShield AI — Phishing & Brand Spoofing Detection Engine
 * 
 * Features:
 * 1. Levenshtein Distance Typo-Squatting Detection (e.g. paypa1 vs paypal)
 * 2. Punycode / IDN Homograph Character Analysis (xn-- domains)
 * 3. Deceptive Subdomain Stacking Detection (brand.com.attacker.xyz)
 * 4. High-Value Brand Watchlist
 */

export const PROTECTED_BRANDS = [
  { name: 'PayPal', canonical: 'paypal.com', keyword: 'paypal', aliases: ['paypa1', 'pay-pal', 'paypal-security'] },
  { name: 'Microsoft', canonical: 'microsoft.com', keyword: 'microsoft', aliases: ['micros0ft', 'ms-verify', 'office365'] },
  { name: 'Google', canonical: 'google.com', keyword: 'google', aliases: ['goog1e', 'g00gle', 'gmail-security'] },
  { name: 'Apple / iCloud', canonical: 'apple.com', keyword: 'apple', aliases: ['app1e', 'icloud-find', 'apple-auth'] },
  { name: 'Amazon', canonical: 'amazon.com', keyword: 'amazon', aliases: ['arnazon', 'amazon-prime-gift', 'amaz0n'] },
  { name: 'Netflix', canonical: 'netflix.com', keyword: 'netflix', aliases: ['netf1ix', 'netflix-billing'] },
  { name: 'Chase Bank', canonical: 'chase.com', keyword: 'chase', aliases: ['chase-online', 'chase-security-update'] },
  { name: 'Wells Fargo', canonical: 'wellsfargo.com', keyword: 'wellsfargo', aliases: ['wells-fargo-verify'] },
  { name: 'FedEx Express', canonical: 'fedex.com', keyword: 'fedex', aliases: ['fedx', 'fedex-track', 'fedex-delivery'] },
  { name: 'DHL Express', canonical: 'dhl.com', keyword: 'dhl', aliases: ['dhl-express-track', 'dhl-delivery'] },
  { name: 'Coinbase', canonical: 'coinbase.com', keyword: 'coinbase', aliases: ['c0inbase', 'coinbase-wallet-auth'] },
  { name: 'Meta / Instagram', canonical: 'instagram.com', keyword: 'instagram', aliases: ['1nstagram', 'instagram-badge'] }
];

/**
 * Standard Levenshtein Distance string metric algorithm
 */
export const levenshteinDistance = (a, b) => {
  const matrix = [];
  const lenA = a.length;
  const lenB = b.length;

  for (let i = 0; i <= lenA; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= lenB; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,       // deletion
        matrix[i][j - 1] + 1,       // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return matrix[lenA][lenB];
};

/**
 * Check a domain or URL for phishing and spoofing indicators
 */
export const checkPhishing = (input) => {
  if (!input || typeof input !== 'string') {
    return { isSuspicious: false, error: 'Empty input string' };
  }

  let domain = input.trim().toLowerCase();

  // Strip protocol and path if full URL was provided
  try {
    if (domain.startsWith('http://') || domain.startsWith('https://')) {
      const parsed = new URL(domain);
      domain = parsed.hostname.toLowerCase();
    } else {
      // Remove any trailing path
      domain = domain.split('/')[0].split('?')[0];
    }
  } catch {
    // Keep raw string
  }

  const flags = [];
  let riskScore = 0;
  let matchedBrand = null;
  let typoDetails = null;

  // 1. Punycode / IDN Homograph check
  const isPunycode = domain.startsWith('xn--') || domain.includes('.xn--');
  if (isPunycode) {
    flags.push({
      type: 'Punycode Homograph',
      severity: 'Critical',
      description: 'Domain uses internationalized Punycode encoding (xn--). Often used to disguise Cyrillic lookalikes as Latin brand names.'
    });
    riskScore += 40;
  }

  // Extract base domain without TLD (e.g. "paypa1" from "paypa1.com" or "sub.chase-login" from "sub.chase-login.xyz")
  const parts = domain.split('.');
  const secondLevelDomain = parts.length >= 2 ? parts[parts.length - 2] : domain;

  // 2. Exact Brand Keyword Impersonation
  for (const brand of PROTECTED_BRANDS) {
    // Legitimate domain check
    if (domain === brand.canonical || domain.endsWith(`.${brand.canonical}`)) {
      return {
        domain,
        isSuspicious: false,
        riskScore: 0,
        riskLevel: 'Low',
        verdict: `Verified Legitimate Domain for ${brand.name}`,
        matchedBrand: brand.name,
        flags: [],
        recommendations: ['Domain matches authorized official brand infrastructure.']
      };
    }

    // Check if brand keyword appears in subdomain or second-level domain
    if (domain.includes(brand.keyword)) {
      matchedBrand = brand;
      flags.push({
        type: 'Brand Keyword Impersonation',
        severity: 'Critical',
        description: `Domain contains keyword for "${brand.name}", but does NOT resolve to official ${brand.canonical}.`
      });
      riskScore += 50;
      break;
    }

    // Check known deceptive aliases
    for (const alias of brand.aliases) {
      if (domain.includes(alias)) {
        matchedBrand = brand;
        flags.push({
          type: 'Known Phishing Alias Match',
          severity: 'Critical',
          description: `Matches known quishing alias pattern "${alias}" impersonating ${brand.name}.`
        });
        riskScore += 55;
        break;
      }
    }

    // 3. Levenshtein Distance Typo-Squatting Check
    // Compare second-level domain against brand keyword (e.g. "paypa1" vs "paypal")
    const distance = levenshteinDistance(secondLevelDomain, brand.keyword);
    if (distance === 1 || (distance === 2 && secondLevelDomain.length > 5)) {
      matchedBrand = brand;
      typoDetails = { brand: brand.name, target: secondLevelDomain, distance };
      flags.push({
        type: 'Typo-Squatting Lookalike',
        severity: 'High',
        description: `Domain "${secondLevelDomain}" has an edit distance of ${distance} from legitimate brand "${brand.name}" (${brand.canonical}). Likely a deliberate typo trap.`
      });
      riskScore += 45;
      break;
    }
  }

  // 4. Deceptive Subdomain Stacking Check
  if (parts.length > 3) {
    flags.push({
      type: 'Subdomain Stacking',
      severity: 'Medium',
      description: `Domain contains ${parts.length} labels. Mobile browsers often truncate long subdomains, hiding the real destination.`
    });
    riskScore += 20;
  }

  const finalScore = Math.min(100, Math.max(0, riskScore));
  const riskLevel = finalScore >= 80 ? 'Critical' :
                    finalScore >= 60 ? 'High' :
                    finalScore >= 30 ? 'Medium' : 'Low';

  const isSuspicious = finalScore >= 30;

  return {
    domain,
    isSuspicious,
    score: finalScore,
    riskLevel,
    matchedBrand: matchedBrand ? matchedBrand.name : null,
    typoDetails,
    isPunycode,
    flags,
    recommendations: isSuspicious ? [
      'Do not submit credentials or payment details on this host.',
      `If you intended to reach ${matchedBrand ? matchedBrand.name : 'the official service'}, navigate manually via official mobile apps or bookmarks.`,
      'Report this URL to anti-phishing telemetry feeds.'
    ] : [
      'No obvious typo-squatting or brand impersonation patterns detected.'
    ]
  };
};
