import express from 'express';
import multer from 'multer';
import { decodeQRFromBuffer, classifyPayload } from '../services/qrService.js';
import { analyzeContent } from '../services/securityEngine.js';

const router = express.Router();

// Configure safe in-memory storage (prevents writing untrusted image files to disk)
const storage = multer.memoryStorage();

// File filter: Only accept PNG, JPG, JPEG
const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/png', 'image/jpeg', 'image/jpg'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only PNG, JPG, and JPEG images are supported.'), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit per image
    files: 10                   // Maximum 10 images per batch
  },
  fileFilter
});

/**
 * POST /api/scan/decode
 * Decodes single or multiple QR images safely in memory
 */
router.post('/decode', (req, res, next) => {
  upload.any()(req, res, async (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        error: err.message
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No image file uploaded. Please upload a PNG, JPG, or JPEG QR code.'
      });
    }

    try {
      const results = await Promise.all(
        req.files.map(async file => {
          const decoded = await decodeQRFromBuffer(file.buffer, file.originalname);
          if (decoded.success && decoded.rawContent) {
            // Automatically run heuristic security evaluation on decoded content
            const securityAnalysis = analyzeContent(decoded.rawContent);
            return { ...decoded, securityAnalysis };
          }
          return decoded;
        })
      );

      const successfulCount = results.filter(r => r.success).length;

      return res.status(200).json({
        success: true,
        batchSize: req.files.length,
        successfulCount,
        failedCount: req.files.length - successfulCount,
        results
      });
    } catch (processErr) {
      return res.status(500).json({
        success: false,
        error: `Batch decoding error: ${processErr.message}`
      });
    }
  });
});

/**
 * POST /api/scan/analyze
 * Evaluate heuristic security indicators and risk score for a URL or text
 */
router.post('/analyze', (req, res) => {
  const { url, content } = req.body;
  const target = url || content;

  if (!target) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a "url" or "content" string to analyze'
    });
  }

  const analysis = analyzeContent(target);
  return res.status(200).json({
    success: true,
    analysis
  });
});

/**
 * GET /api/scan/analyze
 * Quick query-param based analysis
 */
router.get('/analyze', (req, res) => {
  const { url } = req.query;
  if (!url) {
    return res.status(400).json({
      success: false,
      error: 'Query parameter "url" is required'
    });
  }

  const analysis = analyzeContent(url);
  return res.status(200).json({
    success: true,
    analysis
  });
});

/**
 * POST /api/scan/classify
 * Classify a raw string without image upload
 */
router.post('/classify', (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ error: 'Content string is required' });
  }

  const payload = classifyPayload(content);
  res.json({
    success: true,
    rawContent: content,
    payload
  });
});

export default router;
