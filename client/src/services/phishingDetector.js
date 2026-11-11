/**
 * QRShield AI — Client-Side Phishing & Spoofing Detector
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
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[lenA][lenB];
};
