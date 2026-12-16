import mongoose from 'mongoose';
import ScanRecord from '../models/ScanRecord.js';
import { analyzeContent } from '../services/securityEngine.js';

// Pre-seeded in-memory store for offline/demo operation when MongoDB service is not started
let inMemoryScans = [
  {
    scanId: 'SCN-8941',
    filename: 'Parking_Payment_Notice.png',
    rawContent: 'https://secure-pay-cityparking-auth.xyz/bill?id=99281',
    domain: 'secure-pay-cityparking-auth.xyz',
    protocol: 'HTTPS',
    score: 85,
    riskLevel: 'Critical',
    riskDescription: 'Dangerous quishing indicators detected! High probability of credential harvesting or fraudulent payment lures.',
    threatCategory: 'Quishing / Financial Scam',
    flags: ['High-Abuse TLD (.xyz)', 'Brand Impersonation', 'Hyphenated Domain'],
    findings: [
      { indicator: 'High-Abuse Top-Level Domain', severity: 'Medium', impact: 25, description: 'Domain uses the .xyz extension.', evidence: 'TLD: .xyz' },
      { indicator: 'Deceptive Brand Impersonation', severity: 'Critical', impact: 45, description: 'Impersonates city transit parking.', evidence: 'Domain: secure-pay-cityparking-auth.xyz' },
      { indicator: 'Suspicious Domain Hyphenation', severity: 'Medium', impact: 15, description: 'Contains 3 hyphens.', evidence: 'Hyphens: 3' },
      { indicator: 'Suspicious Query Parameter Strings', severity: 'Medium', impact: 15, description: 'Contains payment query parameter.', evidence: 'Parameters: id' }
    ],
    precautions: [
      'Do NOT input credit card numbers on this destination.',
      'Check physical parking meter for sticker tampering.'
    ],
    isDemo: true,
    createdAt: new Date(Date.now() - 2 * 60 * 1000)
  },
  {
    scanId: 'SCN-8940',
    filename: 'Cafe_Menu_Table4.jpg',
    rawContent: 'https://menus.artisanroasters.com/summer-2025',
    domain: 'menus.artisanroasters.com',
    protocol: 'HTTPS',
    score: 12,
    riskLevel: 'Low',
    riskDescription: 'Legitimate indicators observed. Valid HTTPS encryption and established domain.',
    threatCategory: 'Legitimate Web Resource',
    flags: ['Valid SSL', 'Established Domain', 'HTTPS Enforced'],
    findings: [
      { indicator: 'TLS Encryption Enforced', severity: 'Safe', impact: 0, description: 'URL uses HTTPS encryption.', evidence: 'HTTPS Valid' }
    ],
    precautions: [
      'Always confirm the domain in your browser matches the intended organization.'
    ],
    isDemo: true,
    createdAt: new Date(Date.now() - 14 * 60 * 1000)
  },
  {
    scanId: 'SCN-8939',
    filename: 'Courier_Delivery_Update.png',
    rawContent: 'http://185.193.125.4/fedx/track.php?pkg=US7721',
    domain: '185.193.125.4 (Raw IP)',
    protocol: 'HTTP',
    score: 94,
    riskLevel: 'Critical',
    riskDescription: 'Direct numeric IP address without domain name and unencrypted plain HTTP transport.',
    threatCategory: 'Credential Harvester',
    flags: ['Raw IP Address URL', 'No HTTPS (Plain HTTP)', 'Targeted FedEx Typo'],
    findings: [
      { indicator: 'Direct IP Address Host', severity: 'Critical', impact: 55, description: 'Numerical IP address host.', evidence: 'Host: 185.193.125.4' },
      { indicator: 'Unencrypted HTTP Transport', severity: 'Medium', impact: 15, description: 'Plain HTTP without SSL.', evidence: 'Protocol: HTTP://' }
    ],
    precautions: [
      'Never download executable files or enter credentials on raw IP hosts.'
    ],
    isDemo: true,
    createdAt: new Date(Date.now() - 38 * 60 * 1000)
  },
  {
    scanId: 'SCN-8938',
    filename: 'Promo_Discount_Coupon.jpg',
    rawContent: 'https://tinyurl.com/free-summer-giftcard-claim',
    domain: 'tinyurl.com',
    protocol: 'HTTPS',
    score: 65,
    riskLevel: 'High',
    riskDescription: 'Destination is masked behind a URL shortening cascade.',
    threatCategory: 'Obfuscated Short URL',
    flags: ['Known URL Shortener', 'Hidden Final Destination', 'Scam Keywords'],
    findings: [
      { indicator: 'URL Shortener Obfuscation', severity: 'High', impact: 30, description: 'Masked behind tinyurl.com.', evidence: 'Shortener Host: tinyurl.com' }
    ],
    precautions: [
      'Use a URL expander to verify destination before clicking.'
    ],
    isDemo: true,
    createdAt: new Date(Date.now() - 60 * 60 * 1000)
  },
  {
    scanId: 'SCN-8937',
    filename: 'Conference_WiFi_Login.png',
    rawContent: 'WIFI:S:TechSummit_Guest;T:WPA;P:Summit2025!;;',
    domain: 'Internal WiFi Config',
    protocol: 'N/A',
    score: 18,
    riskLevel: 'Low',
    riskDescription: 'Local Wi-Fi provisioning configuration. Does not link to external web servers.',
    threatCategory: 'Plain Text WiFi Config',
    flags: ['No Remote Web Destination', 'Safe Standard WiFi Payload'],
    findings: [
      { indicator: 'Local Wi-Fi Network Setup', severity: 'Safe', impact: 0, description: 'Local Wi-Fi string.', evidence: 'WIFI payload' }
    ],
    precautions: [
      'Only connect if you recognize the Wi-Fi Network Name.'
    ],
    isDemo: true,
    createdAt: new Date(Date.now() - 120 * 60 * 1000)
  }
];

// Helper to check if MongoDB is active
const isMongoConnected = () => mongoose.connection.readyState === 1;

/**
 * GET /api/scans
 * Returns paginated scan records with search and riskLevel filters
 */
export const getAllScans = async (req, res) => {
  try {
    const { search = '', riskLevel = 'All', page = 1, limit = 20 } = req.query;

    if (isMongoConnected()) {
      const query = {};
      if (riskLevel && riskLevel !== 'All') {
        query.riskLevel = riskLevel;
      }
      if (search) {
        query.$or = [
          { rawContent: { $regex: search, $options: 'i' } },
          { domain: { $regex: search, $options: 'i' } },
          { scanId: { $regex: search, $options: 'i' } },
          { threatCategory: { $regex: search, $options: 'i' } }
        ];
      }

      const total = await ScanRecord.countDocuments(query);
      const scans = await ScanRecord.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit));

      return res.json({
        success: true,
        source: 'MongoDB',
        count: scans.length,
        total,
        page: Number(page),
        scans
      });
    }

    // Fallback: in-memory store
    let filtered = inMemoryScans;
    if (riskLevel && riskLevel !== 'All') {
      filtered = filtered.filter(s => s.riskLevel === riskLevel);
    }
    if (search) {
      const term = search.toLowerCase();
      filtered = filtered.filter(s =>
        s.rawContent.toLowerCase().includes(term) ||
        s.domain.toLowerCase().includes(term) ||
        s.scanId.toLowerCase().includes(term) ||
        s.threatCategory.toLowerCase().includes(term)
      );
    }

    return res.json({
      success: true,
      source: 'In-Memory Store (Standby Mode)',
      count: filtered.length,
      total: filtered.length,
      page: 1,
      scans: filtered
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/scans/:id
 * Retrieve a single scan by scanId or Mongo _id
 */
export const getScanById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const scan = await ScanRecord.findOne({ $or: [{ scanId: id }, { _id: id }] });
      if (!scan) {
        return res.status(404).json({ success: false, error: `Scan record "${id}" not found` });
      }
      return res.json({ success: true, scan });
    }

    const memoryScan = inMemoryScans.find(s => s.scanId === id);
    if (!memoryScan) {
      return res.status(404).json({ success: false, error: `Scan record "${id}" not found` });
    }
    return res.json({ success: true, scan: memoryScan });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/scans
 * Save a newly scanned QR code and run full heuristic analysis
 */
export const createScanRecord = async (req, res) => {
  try {
    const { rawContent, filename = 'Uploaded_QR.png' } = req.body;
    if (!rawContent) {
      return res.status(400).json({ success: false, error: 'rawContent is required' });
    }

    // Run heuristic engine
    const analysis = analyzeContent(rawContent);
    const newScanId = `SCN-${Math.floor(1000 + Math.random() * 9000)}`;

    const scanData = {
      scanId: newScanId,
      filename,
      rawContent,
      payloadType: analysis.payloadType || (analysis.isUrl ? 'URL' : 'TEXT'),
      domain: analysis.domain || 'N/A',
      protocol: analysis.protocol || 'N/A',
      score: analysis.score,
      riskLevel: analysis.riskLevel,
      riskDescription: analysis.riskDescription,
      threatCategory: analysis.riskLevel === 'Critical' ? 'Quishing Attack' :
                      analysis.riskLevel === 'High' ? 'Suspicious Destination' :
                      analysis.riskLevel === 'Medium' ? 'Cautionary Payload' : 'Legitimate Resource',
      findings: analysis.findings,
      precautions: analysis.precautions,
      flags: analysis.findings.filter(f => f.impact > 0).map(f => f.indicator),
      createdAt: new Date()
    };

    if (isMongoConnected()) {
      const saved = await ScanRecord.create(scanData);
      return res.status(201).json({ success: true, scan: saved });
    }

    // Save to in-memory store
    inMemoryScans.unshift(scanData);
    return res.status(201).json({ success: true, scan: scanData });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * DELETE /api/scans/:id
 * Delete a scan record
 */
export const deleteScanRecord = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const deleted = await ScanRecord.findOneAndDelete({ $or: [{ scanId: id }, { _id: id }] });
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Record not found' });
      }
      return res.json({ success: true, message: `Scan "${id}" deleted successfully` });
    }

    inMemoryScans = inMemoryScans.filter(s => s.scanId !== id);
    return res.json({ success: true, message: `Scan "${id}" removed from memory` });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
};
