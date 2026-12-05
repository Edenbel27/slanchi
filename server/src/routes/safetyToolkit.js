const express = require('express');
const { safetyToolkitSections, abuseReports, safetyPlans, pickLang } = require('../data/store');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware.optionalAuth);

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

// GET /safety-toolkit/sections
router.get('/sections', (req, res) => {
  const lang = getLang(req);
  const summary = safetyToolkitSections.map(s => ({
    sectionId: s.sectionId,
    title: pickLang(s.title, lang),
    order: s.order,
    icon: s.icon,
    summary: pickLang(s.summary, lang),
  }));
  res.json({ data: { sections: summary }, error: null });
});

// GET /safety-toolkit/sections/:sectionId
router.get('/sections/:sectionId', (req, res) => {
  const lang = getLang(req);
  const section = safetyToolkitSections.find(s => s.sectionId === req.params.sectionId);
  if (!section) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Section not found.' } });
  res.json({
    data: {
      sectionId: section.sectionId,
      icon: section.icon,
      title: pickLang(section.title, lang),
      summary: pickLang(section.summary, lang),
      body: pickLang(section.body, lang),
      disclaimer: pickLang(section.disclaimer, lang),
    },
    error: null,
  });
});

// GET /safety-toolkit/plan
router.get('/plan', (req, res) => {
  res.json({ data: safetyPlans[req.user.userId] || { safePlace: '', trustedContact: '', codeWord: '', checkedItems: [] }, error: null });
});

// POST /safety-toolkit/plan
router.post('/plan', (req, res) => {
  const { safePlace, trustedContact, codeWord, checkedItems } = req.body;
  safetyPlans[req.user.userId] = {
    safePlace: safePlace || '',
    trustedContact: trustedContact || '',
    codeWord: codeWord || '',
    checkedItems: Array.isArray(checkedItems) ? checkedItems : [],
    updatedAt: new Date().toISOString(),
  };
  res.json({ data: safetyPlans[req.user.userId], error: null });
});

// POST /safety-toolkit/report
router.post('/report', (req, res) => {
  const lang = getLang(req);
  const { category, details, anonymous } = req.body;
  if (!details || !details.trim()) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Please provide brief details.' } });
  }
  const report = {
    reportId: `rep_${Date.now()}`,
    category: category || 'Safety Concern',
    details: details.trim(),
    anonymous: anonymous !== false,
    status: 'prototype_recorded',
    createdAt: new Date().toISOString(),
  };
  abuseReports.unshift(report);
  const notices = {
    en: 'Prototype confirmation: In an emergency, please contact local emergency services or a trusted health facility directly — Slanchi does not provide emergency response.',
    am: 'የፕሮቶታይፕ ማረጋገጫ፡ በአስቸኳይ ጊዜ እባክዎ የአካባቢ አስቸኳይ አገልግሎቶችን ወይም የቅርብ ጤና ጣቢያን በቀጥታ ያነጋግሩ — Slanchi የአስቸኳይ ጊዜ ምላሽ አይሰጥም።',
    so: 'Xaqiijinta tijaabada: Xaalad degdeg ah, fadlan si toos ah ula xiriir adeegyada degdegga ah ama xarunta caafimaadka — Slanchi ma bixiso gurmad degdeg ah.',
    om: 'Mirkaneessa yaalii: Yeroo balaa tasaa, maaloo kallattiin tajaajila ariifataa naannoo ykn buufata fayyaa qunnami — Slanchi deebii balaa tasaa hin kennu.',
  };
  res.status(201).json({
    data: {
      ...report,
      notice: notices[lang] || notices.en,
    },
    error: null,
  });
});

module.exports = router;
