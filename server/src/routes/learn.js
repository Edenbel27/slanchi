const express = require('express');
const { learnTopics, lessons, blogPosts, shortVideos, pickLang } = require('../data/store');

const router = express.Router();

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

// GET /learn/topics
router.get('/topics', (req, res) => {
  const lang = getLang(req);
  const localized = learnTopics.map(t => ({
    ...t,
    title: pickLang(t.title, lang),
    description: pickLang(t.description, lang),
  }));
  res.json({ data: { topics: localized }, error: null });
});

// GET /learn/topics/:topicId
router.get('/topics/:topicId', (req, res) => {
  const lang = getLang(req);
  const topic = learnTopics.find(t => t.topicId === req.params.topicId);
  if (!topic) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Topic not found.' } });
  const topicLessons = lessons
    .filter(l => l.topicId === req.params.topicId)
    .map(l => ({
      lessonId: l.lessonId,
      title: pickLang(l.title, lang),
      order: l.order,
      hasScenario: l.scenarios.length > 0,
      excerpt: pickLang(l.content, lang).slice(0, 120) + '…',
    }));
  res.json({
    data: {
      ...topic,
      title: pickLang(topic.title, lang),
      description: pickLang(topic.description, lang),
      lessons: topicLessons,
    },
    error: null,
  });
});

// GET /learn/lessons/:lessonId
router.get('/lessons/:lessonId', (req, res) => {
  const lang = getLang(req);
  const lesson = lessons.find(l => l.lessonId === req.params.lessonId);
  if (!lesson) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Lesson not found.' } });
  res.json({
    data: {
      lessonId: lesson.lessonId,
      topicId: lesson.topicId,
      order: lesson.order,
      title: pickLang(lesson.title, lang),
      content: pickLang(lesson.content, lang),
      scenarios: lesson.scenarios.map(s => ({
        scenarioId: s.scenarioId,
        prompt: pickLang(s.prompt, lang),
        options: s.options.map(o => ({ optionId: o.optionId, text: pickLang(o.text, lang) })),
      })),
      relatedLessons: lesson.relatedLessons,
      relatedLessonDetails: lesson.relatedLessons
        .map(relId => lessons.find(l => l.lessonId === relId))
        .filter(Boolean)
        .map(rel => ({ lessonId: rel.lessonId, title: pickLang(rel.title, lang) })),
    },
    error: null,
  });
});

// POST /learn/scenarios/:scenarioId/answer
router.post('/scenarios/:scenarioId/answer', (req, res) => {
  const lang = getLang(req);
  const { selectedOptionId } = req.body;
  if (!selectedOptionId) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'selectedOptionId is required.' } });
  }
  let foundScenario = null;
  for (const lesson of lessons) {
    const sc = lesson.scenarios.find(s => s.scenarioId === req.params.scenarioId);
    if (sc) { foundScenario = sc; break; }
  }
  if (!foundScenario) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Scenario not found.' } });
  const isCorrect = foundScenario.correctOptionId === selectedOptionId;
  res.json({
    data: {
      scenarioId: foundScenario.scenarioId,
      selectedOptionId,
      correctOptionId: foundScenario.correctOptionId,
      isCorrect,
      explanation: pickLang(foundScenario.explanation, lang),
      supportiveNote: pickLang(foundScenario.supportiveNote, lang),
    },
    error: null,
  });
});

// GET /learn/blog-posts
router.get('/blog-posts', (req, res) => {
  const lang = getLang(req);
  const posts = blogPosts.map(p => ({
    postId: p.postId,
    title: pickLang(p.title, lang),
    author: pickLang(p.author, lang),
    readTime: pickLang(p.readTime, lang),
    excerpt: pickLang(p.excerpt, lang),
    body: pickLang(p.body, lang),
    reflectionQuiz: p.reflectionQuiz
      ? {
          question: pickLang(p.reflectionQuiz.question, lang),
          options: p.reflectionQuiz.options.map(option => ({
            optionId: option.optionId,
            text: pickLang(option.text, lang),
            reflection: pickLang(option.reflection, lang),
          })),
        }
      : null,
    publishedAt: p.publishedAt,
    isSynthetic: p.isSynthetic,
  }));
  res.json({ data: { posts }, error: null });
});

// GET /learn/short-videos
router.get('/short-videos', (req, res) => {
  const lang = getLang(req);
  const videos = shortVideos.map(v => ({
    videoId: v.videoId,
    title: pickLang(v.title, lang),
    summary: pickLang(v.summary, lang),
    duration: v.duration,
    thumbnail: v.thumbnail,
    isSynthetic: v.isSynthetic,
  }));
  res.json({ data: { videos }, error: null });
});

module.exports = router;
