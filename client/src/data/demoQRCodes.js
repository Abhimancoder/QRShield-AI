/**
 * Demonstration QR Test Scenarios
 * QRShield AI — Test Vectors for Phase 3 & Phase 9
 */

export const testScenarios = [
  {
    id: 'test-legit',
    title: 'Legitimate HTTPS Portal',
    type: 'URL',
    content: 'https://menus.artisanroasters.com/summer-2025',
    riskLevel: 'Low',
    expectedScore: 12,
    description: 'Valid SSL certificate, established domain age, standard HTTPS.'
  },
  {
    id: 'test-shortener',
    title: 'Obfuscated URL Shortener',
    type: 'URL',
    content: 'https://tinyurl.com/free-summer-giftcard-claim',
    riskLevel: 'Medium',
    expectedScore: 55,
    description: 'Shortened link hiding the final destination host behind redirect cascade.'
  },
  {
    id: 'test-quishing',
    title: 'Zero-Day Parking Meter Quish',
    type: 'URL',
    content: 'https://secure-pay-cityparking-auth.xyz/bill?id=99281',
    riskLevel: 'Critical',
    expectedScore: 88,
    description: 'Suspicious .xyz TLD, brand impersonation in subdomain, deceptive payment lure.'
  },
  {
    id: 'test-raw-ip',
    title: 'Raw IP Credential Harvester',
    type: 'URL',
    content: 'http://185.193.125.4/fedx/track.php?pkg=US7721',
    riskLevel: 'Critical',
    expectedScore: 94,
    description: 'Direct numeric IP address without domain name, unencrypted plain HTTP.'
  },
  {
    id: 'test-wifi',
    title: 'Conference Wi-Fi Configuration',
    type: 'WIFI',
    content: 'WIFI:S:TechSummit_Guest;T:WPA;P:Summit2025!;;',
    riskLevel: 'Low',
    expectedScore: 10,
    description: 'Standard local Wi-Fi provisioning string with no remote destination.'
  },
  {
    id: 'test-plaintext',
    title: 'Plain Text Security Note',
    type: 'TEXT',
    content: 'QRShield AI Hackathon Verification Code: SEC-994182',
    riskLevel: 'Low',
    expectedScore: 5,
    description: 'Passive non-executable plain text payload.'
  }
];
