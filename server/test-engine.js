import { analyzeContent } from './services/securityEngine.js';

const testCases = [
  { url: 'https://menus.artisanroasters.com/summer-2025', name: 'Legitimate HTTPS Menu' },
  { url: 'https://tinyurl.com/free-summer-giftcard-claim', name: 'Obfuscated Shortener' },
  { url: 'https://secure-pay-cityparking-auth.xyz/bill?id=99281', name: 'Parking Meter Quish' },
  { url: 'http://185.193.125.4/fedx/track.php?pkg=US7721', name: 'Raw IP Delivery Harvester' },
  { url: 'http://update-system-patch.xyz/download/security_fix.apk', name: 'Malicious APK Dropper' }
];

console.log('--- HEURISTIC ENGINE VERIFICATION ---');
testCases.forEach((tc, idx) => {
  const result = analyzeContent(tc.url);
  console.log(`[Test ${idx + 1}] ${tc.name}`);
  console.log(`  Target:     ${tc.url}`);
  console.log(`  Risk Score: ${result.score}/100`);
  console.log(`  Risk Level: ${result.riskLevel}`);
  console.log(`  Findings:   ${result.findings.length} indicators detected`);
  console.log('----------------------------------------------------');
});
