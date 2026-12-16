/**
 * QRShield AI — AI Threat Explanation & Summarization Service
 * 
 * Strict Guideline Compliance:
 * - Never pretends an external AI API is connected if it is not.
 * - Checks process.env.GEMINI_API_KEY.
 * - When no external API key is present, uses the deterministic
 *   "QRShield NLP Security Knowledge Engine" with full transparency.
 */

// Translation dictionary explaining cryptic technical flags in simple everyday English
const INDICATOR_TRANSLATIONS = {
  'Direct IP Address Host': {
    simpleTitle: 'Scammer-Controlled Computer (Raw Numbers)',
    explanation: 'Legitimate websites use names like "google.com" or "bankofamerica.com". When a link uses raw numbers like "185.193.125.4", it means someone is directing you straight to a server they set up, often running from a temporary location that can be shut down in minutes to evade police.'
  },
  'Unencrypted HTTP Transport': {
    simpleTitle: 'Insecure Connection (No Padlock)',
    explanation: 'The website does not use modern encryption (HTTPS). Anything you type into this page—including your passwords, credit cards, or address—can be intercepted by anyone sharing your Wi-Fi or cellular network.'
  },
  'High-Abuse Top-Level Domain': {
    simpleTitle: 'Disposable Scam Domain Extension',
    explanation: 'Domain extensions like ".xyz", ".top", or ".buzz" are frequently sold for under $1 with zero identity verification. Cybercriminals buy them in bulk for single-use phishing campaigns because real businesses almost always use established extensions like .com, .org, or official government portals.'
  },
  'URL Shortener Obfuscation': {
    simpleTitle: 'Hidden Real Destination (Blind Redirect)',
    explanation: 'Services like bit.ly or tinyurl compress long web links into short codes. Scammers use this to hide suspicious website names so you cannot tell where you are being sent before your browser actually visits it.'
  },
  'Deceptive Brand Impersonation': {
    simpleTitle: 'Fake Impostor Website (Brand Theft)',
    explanation: 'The website name includes a well-known company (like Chase, PayPal, or FedEx), but the actual web address belongs to an unauthorized third party. This is designed to fool hurried mobile users into trusting a fake login screen.'
  },
  'Dangerous Executable Extension in URL Path': {
    simpleTitle: 'Malicious File Download Trigger',
    explanation: 'The link ends with a file format like ".apk" (Android app) or ".exe" (Windows program). Opening this link will attempt to silently download and install software directly onto your device.'
  },
  'Suspicious Domain Hyphenation': {
    simpleTitle: 'Hyphen-Packed Lookalike Name',
    explanation: 'Real organizations rarely pack their primary website names with multiple dashes (like "secure-pay-cityparking-auth"). Scammers use this trick when their target brand name is already registered by the real company.'
  },
  'Suspicious Query Parameter Strings': {
    simpleTitle: 'Tracking & Credential Lure Codes',
    explanation: 'The web address includes special tracking parameters (like "?token=" or "?bill="). Scammers use these to identify which victim scanned the QR code so they can pre-fill your information and make the fake portal look convincing.'
  }
};

// Scam psychology insights explaining the emotional levers used in quishing
const SCAM_PSYCHOLOGY_DATABASE = {
  parking: {
    tactic: 'Urgency & Fear of Fines',
    insight: 'Scammers place fake QR stickers on physical parking meters. Drivers are in a rush and terrified of receiving a $60 parking ticket, making them quick to scan and pay without checking if the web address ends in an official municipal ".gov" portal.'
  },
  delivery: {
    tactic: 'Curiosity & Disruption Fear',
    insight: 'Scammers create QR codes pretending a package delivery failed. People order frequently from Amazon or FedEx, so victims assume they missed an important personal parcel and hurriedly type in their address and credit card.'
  },
  banking: {
    tactic: 'Panic & Security Alarmism',
    insight: 'Scammers create QR codes claiming your account has been locked or compromised. By inducing panic, they short-circuit rational thinking, tricking victims into handing over login credentials and two-factor SMS codes.'
  },
  wifi: {
    tactic: 'Convenience Trap',
    insight: 'In public cafes or airports, users eagerly scan Wi-Fi QR codes to get free internet. Rogue Wi-Fi portals can direct users to phishing captive pages designed to harvest social media or Google passwords.'
  },
  default: {
    tactic: 'Curiosity & Authority Mimicry',
    insight: 'QR codes naturally disguise their true web address until scanned. Attackers take advantage of this physical opacity to bypass normal email spam filters and reach mobile users directly.'
  }
};

/**
 * Generate comprehensive plain-English AI explanations
 */
export const generateAiExplanation = async (scanData) => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

  // Mode A: Live External Gemini API (if key is configured in .env)
  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    try {
      return await callLiveGeminiApi(apiKey, scanData);
    } catch (apiErr) {
      console.warn('[QRShield AI] Gemini API call failed, falling back to NLP Knowledge Engine:', apiErr.message);
    }
  }

  // Mode B: Deterministic NLP Security Knowledge Engine (Active Default)
  return generateDeterministicExplanation(scanData);
};

/**
 * Deterministic NLP Explanation Generator
 * Transparently identifies itself as the local NLP Security Knowledge Engine
 */
const generateDeterministicExplanation = (scanData) => {
  const content = scanData.rawContent || scanData.url || 'N/A';
  const score = scanData.score !== undefined ? scanData.score : (scanData.riskScore || 0);
  const riskLevel = scanData.riskLevel || (score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low');
  const findings = scanData.findings || [];

  // Determine scam context
  const contentLower = content.toLowerCase();
  let scamCategory = 'default';
  if (contentLower.includes('parking') || contentLower.includes('meter') || contentLower.includes('ticket')) {
    scamCategory = 'parking';
  } else if (contentLower.includes('fedex') || contentLower.includes('dhl') || contentLower.includes('track') || contentLower.includes('parcel')) {
    scamCategory = 'delivery';
  } else if (contentLower.includes('bank') || contentLower.includes('chase') || contentLower.includes('verify') || contentLower.includes('login')) {
    scamCategory = 'banking';
  } else if (contentLower.startsWith('wifi:')) {
    scamCategory = 'wifi';
  }

  const psychology = SCAM_PSYCHOLOGY_DATABASE[scamCategory];

  // Plain English Summary
  let plainSummary = '';
  if (riskLevel === 'Critical') {
    plainSummary = `⚠️ HIGH-DANGER WARNING: This QR code is almost certainly a malicious scam (quishing attack). It points to an unverified destination that exhibits multiple deception tricks designed to steal your passwords, credit cards, or personal identity. Do NOT proceed.`;
  } else if (riskLevel === 'High') {
    plainSummary = `⚠️ CAUTION: This QR code contains significant suspicious characteristics. The real destination is either hidden or mimics a well-known brand. We strongly advise against visiting this destination on your personal phone.`;
  } else if (riskLevel === 'Medium') {
    plainSummary = `ℹ️ ADVISORY: This QR code contains unusual structural parameters. While it might be a marketing link or tracking code, it does not conform to standard best practices. Proceed only if you trust the physical source.`;
  } else {
    plainSummary = `✅ REASSURANCE: This QR code appears legitimate. It uses standard HTTPS transport encryption and points to an established, recognized web domain without deceptive typo-squats.`;
  }

  // Translate findings into human language
  const translatedFindings = findings.map(f => {
    const translation = INDICATOR_TRANSLATIONS[f.indicator] || {
      simpleTitle: f.indicator,
      explanation: f.description
    };
    return {
      technicalName: f.indicator,
      simpleTitle: translation.simpleTitle,
      explanation: translation.explanation,
      impact: f.impact,
      severity: f.severity
    };
  });

  // Actionable plain-English next steps
  const steps = [];
  if (riskLevel === 'Critical' || riskLevel === 'High') {
    steps.push('Close the scanning screen immediately—do NOT tap or open the web link.');
    steps.push('If you already opened the page and typed passwords or credit cards, call your bank immediately to freeze the card.');
    steps.push('If this was a physical sticker placed over a sign or meter, tell the property manager so they can scrape it off before others get scammed.');
  } else {
    steps.push('Confirm that the website domain in your address bar matches what you expected.');
    steps.push('Always check for the HTTPS padlock before typing any private credentials.');
  }

  return {
    engine: 'QRShield NLP Security Knowledge Engine',
    isExternalApi: false,
    modelName: 'Rule-Based Generative Heuristic Synthesizer (Active Mode)',
    evaluatedTarget: content,
    riskScore: score,
    riskLevel,
    plainSummary,
    scamPsychology: {
      category: scamCategory.toUpperCase(),
      tacticName: psychology.tactic,
      howItWorks: psychology.insight
    },
    translatedFindings,
    actionableSteps: steps,
    generatedAt: new Date().toISOString()
  };
};

/**
 * Helper to invoke a single Gemini model endpoint with a strict timeout
 * so Netlify Functions never hit the 26-30s execution limit.
 */
const requestGeminiModel = async (apiKey, model, prompt, timeoutMs = 7500) => {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.3
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status} (${model})`);
  }

  return response.json();
};

/**
 * Dynamically discover available Flash models for this API key if aliases return 503/404
 */
const discoverActiveFlashModels = async (apiKey) => {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`, {
    signal: AbortSignal.timeout(4000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.models || [])
    .filter(m =>
      Array.isArray(m.supportedGenerationMethods) &&
      m.supportedGenerationMethods.includes('generateContent') &&
      m.name.toLowerCase().includes('flash')
    )
    .map(m => m.name.replace(/^models\//, ''));
};

/**
 * Live Gemini API caller (used when GEMINI_API_KEY is supplied)
 */
const callLiveGeminiApi = async (apiKey, scanData) => {
  const preferred = process.env.GEMINI_MODEL;
  const candidateModels = [...new Set([
    ...(preferred ? [preferred] : []),
    'gemini-3-flash-preview',
    'gemini-flash-latest'
  ])];

  const target = scanData.rawContent || scanData.url || 'N/A';
  const score = scanData.score !== undefined ? scanData.score : (scanData.riskScore || 0);
  const riskLevel = scanData.riskLevel || 'Medium';
  const findings = scanData.findings || [];

  const prompt = `You are QRShield AI, a friendly cybersecurity programming mentor.
Explain this QR code scan to a complete non-technical beginner in clear, simple English.

Scan Details:
- Target Content: ${target}
- Heuristic Risk Score: ${score}/100 (${riskLevel})
- Triggered Indicators: ${JSON.stringify(findings)}

Return a JSON object matching this exact schema:
{
  "plainSummary": "2-3 sentence friendly executive warning or reassurance in everyday English",
  "scamPsychology": {
    "category": "SHORT UPPERCASE LABEL e.g. PARKING, DELIVERY, BANKING, WIFI, OR GENERAL",
    "tacticName": "2-5 word psychological tactic e.g. Urgency & Fear of Fines",
    "howItWorks": "2-3 sentences explaining why scammers use this lure"
  },
  "translatedFindings": [
    {
      "technicalName": "exact indicator name from input",
      "simpleTitle": "short plain-English title",
      "explanation": "1-2 sentences explaining why this matters in everyday language",
      "impact": 0,
      "severity": "Safe | Medium | High | Critical"
    }
  ],
  "actionableSteps": [
    "Clear action step 1",
    "Clear action step 2",
    "Clear action step 3"
  ]
}`;

  let data = null;
  let usedModel = candidateModels[0];
  let lastError = null;

  for (const model of candidateModels) {
    try {
      data = await requestGeminiModel(apiKey, model, prompt);
      usedModel = model;
      break;
    } catch (err) {
      lastError = err;
    }
  }

  // If primary aliases failed, try at most 1 dynamically discovered Flash model within budget
  if (!data) {
    const discovered = await discoverActiveFlashModels(apiKey);
    const nextModel = discovered.find(m => !candidateModels.includes(m));
    if (nextModel) {
      try {
        data = await requestGeminiModel(apiKey, nextModel, prompt, 7500);
        usedModel = nextModel;
      } catch (err) {
        lastError = err;
      }
    }
  }

  if (!data) {
    throw lastError || new Error('All Gemini Flash endpoints unavailable');
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const modelVersion = data.modelVersion || usedModel;

  // Parse structured JSON response from Gemini, falling back gracefully to plainSummary
  let parsed = null;
  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = null;
  }

  const deterministicFallback = generateDeterministicExplanation(scanData);

  return {
    engine: `Google Gemini Flash (${modelVersion})`,
    isExternalApi: true,
    modelName: modelVersion,
    evaluatedTarget: target,
    riskScore: score,
    riskLevel,
    plainSummary: parsed?.plainSummary || rawText || deterministicFallback.plainSummary,
    scamPsychology: parsed?.scamPsychology || deterministicFallback.scamPsychology,
    translatedFindings: Array.isArray(parsed?.translatedFindings) && parsed.translatedFindings.length > 0
      ? parsed.translatedFindings
      : deterministicFallback.translatedFindings,
    actionableSteps: Array.isArray(parsed?.actionableSteps) && parsed.actionableSteps.length > 0
      ? parsed.actionableSteps
      : deterministicFallback.actionableSteps,
    generatedAt: new Date().toISOString()
  };
};
