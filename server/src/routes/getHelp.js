const express = require('express');
const { helpServices, contactMessages, pickLang } = require('../data/store');
const authMiddleware = require('../middleware/auth');
const { generateSupportPreview } = require('../services/aiService');

const router = express.Router();
router.use(authMiddleware.optionalAuth);

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

function localizeService(s, lang) {
  return {
    ...s,
    name: pickLang(s.name, lang),
    description: pickLang(s.description, lang),
    contactMethod: pickLang(s.contactMethod, lang),
    coverage: pickLang(s.coverage, lang),
    cost: pickLang(s.cost, lang),
    operatingHours: pickLang(s.operatingHours, lang),
    lastChecked: pickLang(s.lastChecked, lang),
  };
}

// GET /get-help/services
router.get('/services', (req, res) => {
  const lang = getLang(req);
  const { type, free, page = 1, limit = 20 } = req.query;
  let filtered = helpServices;
  if (type && type !== 'all') filtered = filtered.filter(s => s.type === type);
  if (free === 'true') {
    filtered = filtered.filter(s => pickLang(s.cost, 'en').toLowerCase().includes('free'));
  }
  const localized = filtered.map(s => localizeService(s, lang));
  const start = (parseInt(page) - 1) * parseInt(limit);
  const paginated = localized.slice(start, start + parseInt(limit));
  res.json({ data: { services: paginated, pagination: { page: parseInt(page), limit: parseInt(limit), total: localized.length } }, error: null });
});

// GET /get-help/services/:serviceId
router.get('/services/:serviceId', (req, res) => {
  const lang = getLang(req);
  const service = helpServices.find(s => s.serviceId === req.params.serviceId);
  if (!service) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Service not found.' } });
  res.json({
    data: localizeService(service, lang),
    error: null,
  });
});

// POST /get-help/contact
router.post('/contact', (req, res) => {
  const { name, message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Message is required.' } });
  }
  const msg = {
    id: `msg_${Date.now()}`,
    userId: req.user.userId,
    name: name?.trim() || 'Anonymous',
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };
  contactMessages.unshift(msg);
  res.status(201).json({ data: { ...msg, status: 'received' }, error: null });
});

// POST /get-help/support-chat (Prototype Counselor / Legal Consultant Guided Preview)
router.post('/support-chat', async (req, res) => {
  const { mode = 'counselor', message } = req.body;
  const lang = req.body.lang || getLang(req);
  if (!message || !message.trim()) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Message is required.' } });
  }
  const result = await generateSupportPreview({ mode, message: message.trim(), lang });
  const disclaimers = {
    legal: {
      en: 'Prototype Legal Options Guide — informational only, not formal legal advice.',
      am: 'የፕሮቶታይፕ የህግ አማራጮች መመሪያ — መረጃ ብቻ እንጂ መደበኛ የህግ ምክር አይደለም።',
      so: 'Hagaha Ikhtiyaarrada Sharciga (Tijaabo) — macluumaad keliya, ma aha talo sharci oo rasmi ah.',
      om: 'Qajeelfama Filannoo Seeraa (Yaalii) — odeeffannoo qofa, gorsa seeraa idilee miti.',
    },
    counselor: {
      en: 'Prototype Support Check-in — not a substitute for professional mental health care or emergency response.',
      am: 'የፕሮቶታይፕ የድጋፍ ውይይት — የባለሙያ አዕምሮ ጤና ሕክምና ወይም የአስቸኳይ ጊዜ ምላሽ ምትክ አይደለም።',
      so: 'Taageerada Tijaabada — ma beddesho daryeelka caafimaadka maskaxda ama gurmadka degdegga ah.',
      om: 'Deeggarsa Yaalii — bakka yaala fayyaa sammuu ogeessaa ykn tajaajila balaa tasaa hin bu’u.',
    },
  };
  const bank = mode === 'legal' ? disclaimers.legal : disclaimers.counselor;
  res.json({
    data: {
      mode,
      reply: result.reply,
      aiPowered: result.aiPowered,
      disclaimer: bank[lang] || bank.en,
    },
    error: null,
  });
});

module.exports = router;
