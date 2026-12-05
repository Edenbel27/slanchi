const express = require('express');
const { stories, comments, moderationLog, contentReports, pickLang } = require('../data/store');
const store = require('../data/store');
const authMiddleware = require('../middleware/auth');
const { moderateStoryForPrototype, moderateCommentWithAI } = require('../services/aiService');

const router = express.Router();
router.use(authMiddleware.optionalAuth);

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

const ANON_LABELS = { en: 'Anonymous', am: 'ያለ ስም', so: 'Qarsoodi', om: 'Dhokataa' };
const SUPPORTER_LABELS = { en: 'Community Supporter', am: 'የማህበረሰብ ደጋፊ', so: 'Taageere Bulsho', om: 'Deeggaraa Hawaasaa' };

function getModerationSummary(storyId) {
  const approvedCount = comments.filter(c => c.storyId === storyId && c.status === 'approved').length;
  const blockedCount = comments.filter(c => c.storyId === storyId && c.status === 'blocked').length;
  const reviewCount = comments.filter(c => c.storyId === storyId && c.status === 'pending_review').length;
  return { approvedCount, blockedCount, reviewCount };
}

function localizeStory(s, lang, userId) {
  return {
    storyId: s.storyId,
    title: pickLang(s.title, lang),
    category: s.category || 'Others',
    excerpt: pickLang(s.excerpt, lang),
    body: pickLang(s.body, lang),
    authorDisplay: pickLang(s.authorDisplay, lang),
    isOwnStory: Boolean(s.authorUserId && s.authorUserId === userId),
    commentsEnabled: s.commentsEnabled,
    likes: s.likes || 0,
    likedByMe: Array.isArray(s.likedBy) ? s.likedBy.includes(userId) : false,
    commentCount: comments.filter(c => c.storyId === s.storyId && c.status === 'approved').length,
    publishedAt: s.publishedAt,
    updatedAt: s.updatedAt || null,
    isSynthetic: s.isSynthetic,
  };
}

function localizeComment(c, lang) {
  return {
    ...c,
    body: pickLang(c.body, lang),
    authorDisplay: pickLang(c.authorDisplay, lang),
    moderationReason: pickLang(c.moderationReason, lang),
  };
}

// GET /hervoice/stories
router.get('/stories', (req, res) => {
  const lang = getLang(req);
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const category = req.query.category;

  let filtered = stories;
  if (category && category !== 'All Posts') {
    filtered = stories.filter(s => s.category === category);
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit).map(s => localizeStory(s, lang, req.user.userId));

  res.json({
    data: {
      stories: paginated,
      pagination: { page, limit, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / limit)) },
    },
    error: null,
  });
});

// GET /hervoice/stories/:storyId
router.get('/stories/:storyId', (req, res) => {
  const lang = getLang(req);
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  const storyComments = comments
    .filter(c => c.storyId === story.storyId && c.status === 'approved')
    .map(c => localizeComment(c, lang));

  res.json({
    data: {
      ...localizeStory(story, lang, req.user.userId),
      comments: storyComments,
      moderationSummary: getModerationSummary(story.storyId),
    },
    error: null,
  });
});

// POST /hervoice/stories
router.post('/stories', (req, res) => {
  const lang = getLang(req);
  const { title, body, displayOption, displayName, commentsEnabled, category, syntheticAcknowledged } = req.body;
  if (typeof title !== 'string' || !title.trim() || typeof body !== 'string' || !body.trim() || !displayOption) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'title, body, and displayOption are required.' } });
  }
  if (!['anonymous', 'pseudonymous'].includes(displayOption)) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'displayOption must be "anonymous" or "pseudonymous".' } });
  }
  if (syntheticAcknowledged !== true) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Only fictional examples can be shared here.' } });
  }
  const chosenName = typeof displayName === 'string' ? displayName.trim().slice(0, 50) : '';
  if (displayOption === 'pseudonymous' && !chosenName) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'A display name is required when choosing a display name.' } });
  }

  const moderation = moderateStoryForPrototype(`${title}\n${body}`, lang);
  moderationLog.unshift({
    id: `log_${Date.now()}`,
    status: moderation.status,
    category: moderation.category,
    reason: moderation.reason,
    engine: moderation.engine,
    timestamp: new Date().toISOString(),
  });
  if (moderation.status !== 'approved') {
    return res.json({
      data: {
        status: moderation.status,
        category: moderation.category,
        moderationNote: moderation.reason,
      },
      error: null,
    });
  }

  let authorDisplay = ANON_LABELS[lang] || ANON_LABELS.en;
  if (displayOption === 'pseudonymous') {
    authorDisplay = chosenName;
  }
  const storyId = `story_${Date.now()}`;
  const story = {
    storyId,
    title: title.trim().slice(0, 120),
    category: category || 'Mental Health',
    body: body.trim().slice(0, 5000),
    excerpt: body.trim().slice(0, 140) + (body.trim().length > 140 ? '…' : ''),
    authorDisplay: displayOption === 'anonymous' ? ANON_LABELS : authorDisplay,
    authorUserId: req.user.userId,
    commentsEnabled: commentsEnabled !== false,
    likes: 1,
    likedBy: [req.user.userId],
    isSynthetic: true, // Prototype demonstration content
    publishedAt: new Date().toISOString(),
  };
  stories.unshift(story);
  const anonNotice = {
    en: 'Your name is hidden from other users. Your session or account remains associated with this demo story so you can edit or delete it.',
    am: 'ስምሽ ከሌሎች ተጠቃሚዎች ተደብቋል። ታሪኩን ማስተካከል ወይም መሰረዝ እንድትችዪ የክፍለ-ጊዜ መለያሽ ከዚህ ታሪክ ጋር ተያይዞ ይቆያል።',
    so: 'Magacaagu wuu ka qarsoon yahay dadka kale. Kalfadhigaaga wuxuu ku xirnaan doonaa sheekadan si aad u tafatirto ama u tirtirto.',
    om: 'Maqaan kee warra kaan irraa dhokateera. Seenaa kana gulaaluu ykn haquu akka dandeessuuf eenyummaan turtii kee isaan walqabatee hafa.',
  };
  const pseudoNotice = {
    en: `Your chosen display name ("${authorDisplay}") is shown. Your email address is never shown publicly.`,
    am: `የመረጥሽው የማሳያ ስም ("${authorDisplay}") ይታያል። ኢሜይልሽ በፍጹም በይፋ አይታይም።`,
    so: `Magaca aad dooratay ("${authorDisplay}") ayaa muuqda. Emailkaagu weligii si guud uma muuqdo.`,
    om: `Maqaan mul’atu kan filatte ("${authorDisplay}") ni mul’ata. Imeeliin kee gonkumaa ifatti hin mul’atu.`,
  };
  res.status(201).json({
    data: {
      storyId,
      story: localizeStory(story, lang, req.user.userId),
      status: 'published_demo',
      displayOption,
      submittedAt: story.publishedAt,
      displayNotice:
        displayOption === 'anonymous'
          ? (anonNotice[lang] || anonNotice.en)
          : (pseudoNotice[lang] || pseudoNotice.en),
    },
    error: null,
  });
});

// POST /hervoice/stories/:storyId/like
router.post('/stories/:storyId/like', (req, res) => {
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  if (!Array.isArray(story.likedBy)) story.likedBy = [];
  const idx = story.likedBy.indexOf(req.user.userId);
  if (idx === -1) {
    story.likedBy.push(req.user.userId);
    story.likes = (story.likes || 0) + 1;
  } else {
    story.likedBy.splice(idx, 1);
    story.likes = Math.max(0, (story.likes || 1) - 1);
  }
  res.json({ data: { storyId: story.storyId, likes: story.likes, likedByMe: idx === -1 }, error: null });
});

// PATCH /hervoice/stories/:storyId
router.patch('/stories/:storyId', (req, res) => {
  const lang = getLang(req);
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  if (story.authorUserId !== req.user.userId) {
    return res.status(403).json({ data: null, error: { code: 'FORBIDDEN', message: 'You can only edit your own stories.' } });
  }
  const { title, body, commentsEnabled } = req.body;
  if (typeof title === 'string' && title.trim()) {
    story.title = title.trim().slice(0, 120);
  }
  if (typeof body === 'string' && body.trim()) {
    const trimmedBody = body.trim().slice(0, 5000);
    story.body = trimmedBody;
    story.excerpt = trimmedBody.slice(0, 140) + (trimmedBody.length > 140 ? '…' : '');
  }
  if (typeof commentsEnabled === 'boolean') story.commentsEnabled = commentsEnabled;
  story.updatedAt = new Date().toISOString();
  res.json({
    data: {
      storyId: story.storyId,
      commentsEnabled: story.commentsEnabled,
      updatedAt: story.updatedAt,
      story: localizeStory(story, lang, req.user.userId),
    },
    error: null,
  });
});

// DELETE /hervoice/stories/:storyId
router.delete('/stories/:storyId', (req, res) => {
  const idx = stories.findIndex(s => s.storyId === req.params.storyId);
  if (idx === -1) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  if (stories[idx].authorUserId !== req.user.userId) {
    return res.status(403).json({ data: null, error: { code: 'FORBIDDEN', message: 'You can only delete your own stories.' } });
  }
  stories.splice(idx, 1);
  res.json({ data: { message: 'Story deleted.' }, error: null });
});

// GET /hervoice/stories/:storyId/comments
router.get('/stories/:storyId/comments', (req, res) => {
  const lang = getLang(req);
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 50);
  const approved = comments
    .filter(c => c.storyId === req.params.storyId && c.status === 'approved')
    .map(c => localizeComment(c, lang));
  const start = (page - 1) * limit;
  res.json({
    data: {
      comments: approved.slice(start, start + limit),
      pagination: { page, limit, total: approved.length },
    },
    error: null,
  });
});

// POST /hervoice/stories/:storyId/comments
router.post('/stories/:storyId/comments', async (req, res) => {
  const lang = getLang(req);
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  if (!story.commentsEnabled) {
    return res.status(403).json({ data: null, error: { code: 'FORBIDDEN', message: 'Comments are disabled on this story.' } });
  }
  const { body, syntheticAcknowledged } = req.body;
  if (typeof body !== 'string' || body.trim().length === 0) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Comment body is required.' } });
  }
  const trimmedBody = body.trim();
  if (trimmedBody.length > 500) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Comment body must be 500 characters or fewer.' } });
  }
  if (syntheticAcknowledged !== true) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Only fictional replies can be posted here.' } });
  }

  const modResult = await moderateCommentWithAI(trimmedBody, lang, { useExternalAI: false });
  const commentId = `cmt_${store.nextCommentId}`;
  store.incrementCommentId();
  const comment = {
    commentId,
    storyId: req.params.storyId,
    body: trimmedBody,
    authorDisplay: SUPPORTER_LABELS,
    status: modResult.status,
    moderationReason: modResult.reason,
    createdAt: new Date().toISOString(),
  };
  comments.push(comment);

  moderationLog.unshift({
    id: `log_${Date.now()}`,
    storyId: req.params.storyId,
    status: modResult.status,
    category: modResult.category,
    reason: modResult.reason,
    engine: modResult.engine,
    timestamp: comment.createdAt,
  });

  const approvedNotes = {
    en: 'Your supportive comment is now visible.',
    am: 'ደጋፊ አስተያየትሽ አሁን ይታያል።',
    so: 'Faalladaada taageerada leh hadda way muuqataa.',
    om: 'Yaadni deeggarsaa kee amma ni mul’ata.',
  };
  const blockedPrefix = {
    en: 'Blocked by AI Safety Shield:',
    am: 'በAI Safety Shield ታግዷል፡',
    so: 'Waxaa joojiyay AI Safety Shield:',
    om: 'AI Safety Shield’n dhorkame:',
  };
  const reviewPrefix = {
    en: 'Held for moderator review:',
    am: 'ለአስተባባሪ ግምገማ ተይዟል፡',
    so: 'Dib-u-eegis loo hayaa:',
    om: 'Ilaalchaaf qabame:',
  };

  res.status(201).json({
    data: {
      commentId,
      comment: modResult.status === 'approved' ? localizeComment(comment, lang) : null,
      status: modResult.status,
      category: modResult.category,
      engine: modResult.engine,
      moderationSummary: getModerationSummary(story.storyId),
      moderationNote:
        modResult.status === 'approved'
          ? (approvedNotes[lang] || approvedNotes.en)
          : modResult.status === 'blocked'
          ? `${blockedPrefix[lang] || blockedPrefix.en} ${modResult.reason}`
          : `${reviewPrefix[lang] || reviewPrefix.en} ${modResult.reason}`,
    },
    error: null,
  });
});

// GET /hervoice/moderation-log
router.get('/moderation-log', (req, res) => {
  const lang = getLang(req);
  const localizedLogs = moderationLog.slice(0, 12).map(l => ({
    id: l.id,
    status: l.status,
    category: pickLang(l.category, lang),
    timestamp: l.timestamp,
  }));
  const engineLabel = {
    en: 'Slanchi AI Safety Shield (Demo Classifier)',
    am: 'Slanchi AI Safety Shield (የናሙና መለያ)',
    so: 'Slanchi AI Safety Shield (Kala-soocaha Tijaabada)',
    om: 'Slanchi AI Safety Shield (Adda Baastuu Yaalii)',
  };
  res.json({
    data: {
      logs: localizedLogs,
      aiEngine: pickLang(engineLabel, lang),
    },
    error: null,
  });
});

// POST /hervoice/stories/:storyId/report
router.post('/stories/:storyId/report', (req, res) => {
  const lang = getLang(req);
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  contentReports.unshift({
    reportId: `cr_${Date.now()}`,
    targetType: 'story',
    targetId: story.storyId,
    reason: req.body?.reason || 'User flagged story for safety review',
    reportedBy: req.user.userId,
    createdAt: new Date().toISOString(),
  });
  const msgs = {
    en: 'Story reported for safety review. Thank you.',
    am: 'ታሪኩ ለደህንነት ግምገማ ተዘግቧል። እናመሰግናለን።',
    so: 'Sheekada waxaa loo gudbiyay dib-u-eegis ammaan. Mahadsanid.',
    om: 'Seenaan ilaalcha nageenyaatiif gabaafameera. Galatoomi.',
  };
  res.json({ data: { message: msgs[lang] || msgs.en }, error: null });
});

// POST /hervoice/comments/:commentId/report
router.post('/comments/:commentId/report', (req, res) => {
  const lang = getLang(req);
  const comment = comments.find(c => c.commentId === req.params.commentId);
  if (!comment) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Comment not found.' } });
  contentReports.unshift({
    reportId: `cr_${Date.now()}`,
    targetType: 'comment',
    targetId: comment.commentId,
    reason: req.body?.reason || 'User flagged comment for safety review',
    reportedBy: req.user.userId,
    createdAt: new Date().toISOString(),
  });
  const msgs = {
    en: 'Comment reported for safety review. Thank you.',
    am: 'አስተያየቱ ለደህንነት ግምገማ ተዘግቧል። እናመሰግናለን።',
    so: 'Faallada waxaa loo gudbiyay dib-u-eegis ammaan. Mahadsanid.',
    om: 'Yaadni ilaalcha nageenyaatiif gabaafameera. Galatoomi.',
  };
  res.json({ data: { message: msgs[lang] || msgs.en }, error: null });
});

module.exports = router;
