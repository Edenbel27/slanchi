const express = require('express');
const { helpServices, contactMessages, pickLang } = require('../data/store');
const authMiddleware = require('../middleware/auth');
const { generateSupportPreview } = require('../services/aiService');

const router = express.Router();
router.use(authMiddleware);

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

// GET /get-help/services
router.get('/services', (req, res) => {
  const lang = getLang(req);
  const { type, free, page = 1, limit = 20 } = req.query;
  let filtered = helpServices.map(s => ({
    ...s,
    name: pickLang(s.name, lang),
    description: pickLang(s.description, lang),
    coverage: pickLang(s.coverage, lang),
    cost: pickLang(s.cost, lang),
  }));
  if (type && type !== 'all') filtered = filtered.filter(s => s.type === type);
  if (free === 'true') filtered = filtered.filter(s => s.cost && s.cost.toLowerCase().includes('free'));
  const start = (parseInt(page) - 1) * parseInt(limit);
  const paginated = filtered.slice(start, start + parseInt(limit));
  res.json({ data: { services: paginated, pagination: { page: parseInt(page), limit: parseInt(limit), total: filtered.length } }, error: null });
});

// GET /get-help/services/:serviceId
router.get('/services/:serviceId', (req, res) => {
  const lang = getLang(req);
  const service = helpServices.find(s => s.serviceId === req.params.serviceId);
  if (!service) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Service not found.' } });
  res.json({
    data: {
      ...service,
      name: pickLang(service.name, lang),
      description: pickLang(service.description, lang),
      coverage: pickLang(service.coverage, lang),
      cost: pickLang(service.cost, lang),
    },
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
  const { mode = 'counselor', message, lang = 'en' } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Message is required.' } });
  }
  const result = await generateSupportPreview({ mode, message: message.trim(), lang });
  res.json({
    data: {
      mode,
      reply: result.reply,
      aiPowered: result.aiPowered,
      disclaimer:
        mode === 'legal'
          ? 'Prototype Legal Options Guide — informational only, not formal legal advice.'
          : 'Prototype Support Check-in — not a substitute for professional mental health care or emergency response.',
    },
    error: null,
  });
});

module.exports = router;
