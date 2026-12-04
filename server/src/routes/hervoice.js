const express = require('express');
const { stories, comments, moderationLog, users } = require('../data/store');
const store = require('../data/store');
const authMiddleware = require('../middleware/auth');
const { moderateCommentWithAI } = require('../services/aiService');

const router = express.Router();
router.use(authMiddleware);

// GET /hervoice/stories
router.get('/stories', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);
  const category = req.query.category;

  let filtered = stories;
  if (category && category !== 'All Posts') {
    filtered = stories.filter(s => s.category === category);
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit).map(s => ({
    storyId: s.storyId,
    title: s.title,
    category: s.category || 'Others',
    excerpt: s.excerpt,
    body: s.body,
    authorDisplay: s.authorDisplay,
    isOwnStory: s.authorUserId === req.user.userId,
    commentsEnabled: s.commentsEnabled,
    likes: s.likes || 0,
    likedByMe: Array.isArray(s.likedBy) ? s.likedBy.includes(req.user.userId) : false,
    commentCount: comments.filter(c => c.storyId === s.storyId && c.status === 'approved').length,
    publishedAt: s.publishedAt,
    isSynthetic: s.isSynthetic,
  }));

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
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  const storyComments = comments.filter(c => c.storyId === story.storyId && c.status === 'approved');
  const blockedCount = comments.filter(c => c.storyId === story.storyId && c.status === 'blocked').length;
  const reviewCount = comments.filter(c => c.storyId === story.storyId && c.status === 'pending_review').length;

  res.json({
    data: {
      ...story,
      isOwnStory: story.authorUserId === req.user.userId,
      likedByMe: Array.isArray(story.likedBy) ? story.likedBy.includes(req.user.userId) : false,
      comments: storyComments,
      moderationSummary: { approvedCount: storyComments.length, blockedCount, reviewCount },
    },
    error: null,
  });
});

// POST /hervoice/stories
router.post('/stories', (req, res) => {
  const { title, body, displayOption, commentsEnabled, category } = req.body;
  if (!title || !body || !displayOption) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'title, body, and displayOption are required.' } });
  }
  if (!['anonymous', 'pseudonymous'].includes(displayOption)) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'displayOption must be "anonymous" or "pseudonymous".' } });
  }
  const user = users.find(u => u.userId === req.user.userId);
  let authorDisplay = 'Anonymous';
  if (displayOption === 'pseudonymous') {
    authorDisplay = (user && user.displayName) ? user.displayName : 'Slanchi Member';
  }
  const storyId = `story_${Date.now()}`;
  const story = {
    storyId,
    title: title.slice(0, 120),
    category: category || 'Mental Health',
    body: body.slice(0, 5000),
    excerpt: body.slice(0, 140) + (body.length > 140 ? '…' : ''),
    authorDisplay,
    authorUserId: req.user.userId,
    commentsEnabled: commentsEnabled !== false,
    likes: 1,
    likedBy: [req.user.userId],
    isSynthetic: true, // Prototype demonstration content
    publishedAt: new Date().toISOString(),
  };
  stories.unshift(story);
  res.status(201).json({
    data: {
      storyId,
      story,
      status: 'published_demo',
      displayOption,
      submittedAt: story.publishedAt,
      displayNotice:
        displayOption === 'anonymous'
          ? 'Your name is hidden from other users. Your account remains associated with this story in our system (SRS FR-0.5).'
          : `Your chosen display name ("${authorDisplay}") is shown. Your email address is never shown publicly.`,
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
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  if (story.authorUserId !== req.user.userId) {
    return res.status(403).json({ data: null, error: { code: 'FORBIDDEN', message: 'You can only edit your own stories.' } });
  }
  const { title, body, commentsEnabled } = req.body;
  if (title) story.title = title.slice(0, 120);
  if (body) {
    story.body = body.slice(0, 5000);
    story.excerpt = body.slice(0, 140) + (body.length > 140 ? '…' : '');
  }
  if (typeof commentsEnabled === 'boolean') story.commentsEnabled = commentsEnabled;
  story.updatedAt = new Date().toISOString();
  res.json({ data: { storyId: story.storyId, commentsEnabled: story.commentsEnabled, updatedAt: story.updatedAt }, error: null });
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
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 20, 50);
  const approved = comments.filter(c => c.storyId === req.params.storyId && c.status === 'approved');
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
  const story = stories.find(s => s.storyId === req.params.storyId);
  if (!story) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  if (!story.commentsEnabled) {
    return res.status(403).json({ data: null, error: { code: 'FORBIDDEN', message: 'Comments are disabled on this story.' } });
  }
  const { body } = req.body;
  if (!body || body.trim().length === 0) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Comment body is required.' } });
  }

  const modResult = await moderateCommentWithAI(body);
  const commentId = `cmt_${store.nextCommentId}`;
  store.incrementCommentId();
  const user = users.find(u => u.userId === req.user.userId);
  const comment = {
    commentId,
    storyId: req.params.storyId,
    body: body.trim(),
    authorDisplay: user && user.displayName ? user.displayName : 'Community Supporter',
    status: modResult.status,
    moderationReason: modResult.reason,
    createdAt: new Date().toISOString(),
  };
  comments.push(comment);

  moderationLog.unshift({
    id: `log_${Date.now()}`,
    storyId: req.params.storyId,
    preview: modResult.status === 'blocked' ? body.trim().slice(0, 90) : body.trim().slice(0, 90),
    status: modResult.status,
    category: modResult.category,
    reason: modResult.reason,
    engine: modResult.engine,
    timestamp: comment.createdAt,
  });

  res.status(201).json({
    data: {
      commentId,
      comment: modResult.status === 'approved' ? comment : null,
      status: modResult.status,
      category: modResult.category,
      engine: modResult.engine,
      moderationNote:
        modResult.status === 'approved'
          ? 'Your supportive comment is now visible.'
          : modResult.status === 'blocked'
          ? `Blocked by AI Safety Shield: ${modResult.reason}`
          : `Held for moderator review: ${modResult.reason}`,
    },
    error: null,
  });
});

// GET /hervoice/moderation-log
router.get('/moderation-log', (req, res) => {
  res.json({
    data: {
      logs: moderationLog.slice(0, 12),
      aiEngine: process.env.GEMINI_API_KEY ? 'Gemini AI Safety Shield' : 'Slanchi AI Safety Shield (Demo Classifier)',
    },
    error: null,
  });
});

// POST /hervoice/stories/:storyId/report
router.post('/stories/:storyId/report', (req, res) => {
  res.json({ data: { message: 'Report submitted for safety review. Thank you.' }, error: null });
});

// POST /hervoice/comments/:commentId/report
router.post('/comments/:commentId/report', (req, res) => {
  res.json({ data: { message: 'Comment reported for safety review. Thank you.' }, error: null });
});

module.exports = router;
