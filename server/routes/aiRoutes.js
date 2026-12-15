import express from 'express';
import { generateAiExplanation } from '../services/aiService.js';
import { analyzeContent } from '../services/securityEngine.js';

const router = express.Router();

// GET /api/ai/status — Transparently reports AI engine configuration
router.get('/status', (req, res) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here');
  res.json({
    success: true,
    hasExternalApiKey: hasKey,
    activeEngine: hasKey ? `Google Gemini Flash (${process.env.GEMINI_MODEL || 'gemini-flash-latest'})` : 'QRShield NLP Security Knowledge Engine (Rule-Based Generative Fallback)',
    isReady: true,
    cost: hasKey ? 'External API Usage' : '100% Free / Local'
  });
});

// POST /api/ai/explain — Generate plain-English explanation
router.post('/explain', async (req, res) => {
  try {
    const { url, rawContent, findings, score, riskLevel } = req.body;
    const target = url || rawContent;

    if (!target) {
      return res.status(400).json({ error: 'Please provide a "url" or "rawContent" to explain' });
    }

    let scanData = { rawContent: target, findings, score, riskLevel };

    // If findings or score were not provided, analyze on the fly
    if (score === undefined || !findings) {
      const evaluation = analyzeContent(target);
      scanData = {
        rawContent: target,
        findings: evaluation.findings,
        score: evaluation.score,
        riskLevel: evaluation.riskLevel
      };
    }

    const explanation = await generateAiExplanation(scanData);
    res.json({ success: true, explanation });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
