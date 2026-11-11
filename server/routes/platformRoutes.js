import express from 'express';
import { checkPhishing, PROTECTED_BRANDS } from '../services/phishingEngine.js';
import { checkReputation } from '../services/reputationService.js';
import { getThreatFeeds, syncThreatFeeds } from '../services/threatIntelService.js';
import { generatePdfReport } from '../services/reportService.js';
import { analyzeContent } from '../services/securityEngine.js';

const router = express.Router();

// --- Phishing Detector Routes ---
router.post('/phishing/check', (req, res) => {
  const { domain, url } = req.body;
  const target = domain || url;
  if (!target) {
    return res.status(400).json({ error: 'Domain or URL string is required' });
  }
  const result = checkPhishing(target);
  res.json({ success: true, result });
});

router.get('/phishing/brands', (req, res) => {
  res.json({ success: true, brands: PROTECTED_BRANDS });
});

// --- URL Reputation Routes ---
router.get('/reputation/check', async (req, res) => {
  const { host } = req.query;
  if (!host) {
    return res.status(400).json({ error: 'Query parameter "host" is required' });
  }
  const result = await checkReputation(host);
  res.json({ success: true, result });
});

router.post('/reputation/check', async (req, res) => {
  const { host, domain, url } = req.body;
  const target = host || domain || url;
  if (!target) {
    return res.status(400).json({ error: 'Host or domain string is required' });
  }
  const result = await checkReputation(target);
  res.json({ success: true, result });
});

// --- Threat Intelligence Routes ---
router.get('/threat-intel/iocs', (req, res) => {
  const { search } = req.query;
  const iocs = getThreatFeeds(search);
  res.json({ success: true, count: iocs.length, iocs });
});

router.post('/threat-intel/sync', async (req, res) => {
  const result = await syncThreatFeeds();
  res.json(result);
});

// --- PDF Report Routes ---
router.get('/reports/download/:scanId', (req, res) => {
  const { scanId } = req.params;
  const { url } = req.query;

  const targetUrl = url || 'https://secure-pay-cityparking-auth.xyz/bill?id=99281';
  const analysis = analyzeContent(targetUrl);

  const scanData = {
    scanId: scanId || 'SCN-8941',
    rawContent: targetUrl,
    domain: analysis.domain || 'secure-pay-cityparking-auth.xyz',
    protocol: analysis.protocol || 'HTTPS',
    score: analysis.score,
    riskLevel: analysis.riskLevel,
    riskDescription: analysis.riskDescription,
    findings: analysis.findings,
    precautions: analysis.precautions
  };

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="QRShield_Report_${scanId}.pdf"`);

  generatePdfReport(scanData, res);
});

router.post('/reports/generate', (req, res) => {
  const { scanData } = req.body;
  if (!scanData) {
    return res.status(400).json({ error: 'scanData is required' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="QRShield_Report_${scanData.scanId || 'Scan'}.pdf"`);

  generatePdfReport(scanData, res);
});

export default router;
