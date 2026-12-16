/**
 * Demonstration & Telemetry Seed Data
 * QRShield AI
 * (Clearly labeled as initial demonstration data until replaced by live database scans)
 */

export const isDemoData = true;

export const dashboardMetrics = {
  totalScans: 1428,
  safeScans: 1120,
  suspiciousScans: 214,
  dangerousScans: 72,
  threatsBlocked: 22,
  accuracyRate: '99.4%',
  avgScanTimeMs: 142
};

export const recentScansData = [
  {
    id: 'SCN-8941',
    timestamp: '2 mins ago',
    source: 'Parking_Payment_Notice.png',
    decodedContent: 'https://secure-pay-cityparking-auth.xyz/bill?id=99281',
    domain: 'secure-pay-cityparking-auth.xyz',
    riskScore: 85,
    riskLevel: 'Critical',
    category: 'Quishing / Financial Scam',
    flags: ['High-Abuse TLD (.xyz)', 'Brand Impersonation', 'Hyphenated Domain']
  },
  {
    id: 'SCN-8940',
    timestamp: '14 mins ago',
    source: 'Cafe_Menu_Table4.jpg',
    decodedContent: 'https://menus.artisanroasters.com/summer-2025',
    domain: 'menus.artisanroasters.com',
    riskScore: 12,
    riskLevel: 'Low',
    category: 'Legitimate Web Resource',
    flags: ['Valid SSL', 'Established Domain', 'HTTPS Enforced']
  },
  {
    id: 'SCN-8939',
    timestamp: '38 mins ago',
    source: 'Courier_Delivery_Update.png',
    decodedContent: 'http://185.193.125.4/fedx/track.php?pkg=US7721',
    domain: '185.193.125.4 (Raw IP)',
    riskScore: 94,
    riskLevel: 'Critical',
    category: 'Credential Harvester',
    flags: ['Raw IP Address URL', 'No HTTPS (Plain HTTP)', 'Targeted FedEx Typo']
  },
  {
    id: 'SCN-8938',
    timestamp: '1 hour ago',
    source: 'Promo_Discount_Coupon.jpg',
    decodedContent: 'https://tinyurl.com/free-summer-giftcard-claim',
    domain: 'tinyurl.com',
    riskScore: 65,
    riskLevel: 'High',
    category: 'Obfuscated Short URL',
    flags: ['Known URL Shortener', 'Hidden Final Destination', 'Scam Keywords']
  },
  {
    id: 'SCN-8937',
    timestamp: '2 hours ago',
    source: 'Conference_WiFi_Login.png',
    decodedContent: 'WIFI:S:TechSummit_Guest;T:WPA;P:Summit2025!;;',
    domain: 'Internal WiFi Config',
    riskScore: 18,
    riskLevel: 'Low',
    category: 'Plain Text WiFi Config',
    flags: ['No Remote Web Destination', 'Safe Standard WiFi Payload']
  },
  {
    id: 'SCN-8936',
    timestamp: '3 hours ago',
    source: 'Bank_Verification_Letter.jpg',
    decodedContent: 'https://chase-security-restore-access.info/login.html',
    domain: 'chase-security-restore-access.info',
    riskScore: 92,
    riskLevel: 'Critical',
    category: 'Banking Quishing Attack',
    flags: ['Brand Impersonation', 'Suspicious TLD (.info)', 'Urgent Login Action']
  }
];

export const threatDistribution = {
  labels: ['Safe (0-29)', 'Suspicious (30-59)', 'High Risk (60-79)', 'Critical Threats (80-100)'],
  data: [1120, 214, 72, 22],
  colors: ['#00f5d4', '#f4a261', '#e76f51', '#e63946']
};

export const scanTrends = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  scans: [145, 192, 230, 280, 215, 178, 188],
  threats: [18, 24, 39, 45, 32, 21, 29]
};

export const recentAlerts = [
  {
    id: 'ALT-101',
    severity: 'Critical',
    title: 'Surge in Parking Meter Quishing Attacks',
    description: 'Multiple QR codes directing to raw IP endpoints detected across physical parking meters.',
    timestamp: '10 mins ago'
  },
  {
    id: 'ALT-102',
    severity: 'High',
    title: 'Deceptive Top-Level Domain Campaign (.xyz)',
    description: 'Attackers actively using .xyz domains imitating banking two-factor portals.',
    timestamp: '45 mins ago'
  },
  {
    id: 'ALT-103',
    severity: 'Medium',
    title: 'Shortened URL Redirection Chains Rising',
    description: 'High volume of QR codes masking destination behind nested bit.ly and tinyurl shorteners.',
    timestamp: '2 hours ago'
  }
];
