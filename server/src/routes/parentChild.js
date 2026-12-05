const express = require('express');
const { parentChildArticles, parentQuestions, pickLang } = require('../data/store');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware.optionalAuth);

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

const topics = [
  {
    topicId: 'pc_topic_child',
    title: { en: 'For Children', am: 'ለልጆች', so: 'Carruurta', om: 'Daa’immaniif' },
    audience: 'child',
    description: {
      en: 'Age-appropriate lessons about body safety, boundaries, and trusted adults.',
      am: 'ስለ አካል ደህንነት፣ ወሰኖች እና ታማኝ አዋቂዎች ከዕድሜ ጋር የሚስማሙ ትምህርቶች።',
      so: 'Casharro ku habboon da’da oo ku saabsan ammaanka jidhka iyo xuduudaha.',
      om: 'Barnoota umrii waliin deemu waa’ee nageenya qaamaa fi daangaa.',
    },
  },
  {
    topicId: 'pc_topic_caregiver',
    title: { en: 'For Parents & Caregivers', am: 'ለወላጆች እና አሳዳጊዎች', so: 'Waalidiinta & Daryeelayaasha', om: 'Maatii fi Kunuunsitootaaf' },
    audience: 'caregiver',
    description: {
      en: 'Guidance for responding calmly to disclosures and talking to children about safety.',
      am: 'ልጆች ስጋት ሲያካፍሉ በእርጋታ ምላሽ ለመስጠት እና ስለ ደህንነት ለማውራት መመሪያ።',
      so: 'Hagitaan ku saabsan sida degan ee looga jawaabo hadalka ilmaha.',
      om: 'Qajeelfama tasgabbiin deebii kennuu fi daa’imman waliin haasa’uu.',
    },
  },
];

// GET /parent-child/topics
router.get('/topics', (req, res) => {
  const lang = getLang(req);
  const result = topics.map(t => ({
    topicId: t.topicId,
    audience: t.audience,
    title: pickLang(t.title, lang),
    description: pickLang(t.description, lang),
    articleCount: parentChildArticles.filter(a => a.topicId === t.topicId).length,
  }));
  res.json({ data: { topics: result }, error: null });
});

// GET /parent-child/topics/:topicId/articles
router.get('/topics/:topicId/articles', (req, res) => {
  const lang = getLang(req);
  const topic = topics.find(t => t.topicId === req.params.topicId);
  if (!topic) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Topic not found.' } });
  const articles = parentChildArticles
    .filter(a => a.topicId === req.params.topicId)
    .map(a => ({
      articleId: a.articleId,
      title: pickLang(a.title, lang),
      audience: a.audience,
      ageGroup: pickLang(a.ageGroup, lang),
      order: a.order,
    }));
  res.json({ data: { topicId: req.params.topicId, articles }, error: null });
});

// GET /parent-child/articles/:articleId
router.get('/articles/:articleId', (req, res) => {
  const lang = getLang(req);
  const article = parentChildArticles.find(a => a.articleId === req.params.articleId);
  if (!article) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Article not found.' } });
  res.json({
    data: {
      articleId: article.articleId,
      topicId: article.topicId,
      audience: article.audience,
      ageGroup: pickLang(article.ageGroup, lang),
      title: pickLang(article.title, lang),
      body: pickLang(article.body, lang),
      keyMessages: pickLang(article.keyMessages, lang),
    },
    error: null,
  });
});

// POST /parent-child/questions
router.post('/questions', (req, res) => {
  const lang = getLang(req);
  const { question } = req.body;
  if (!question || !question.trim()) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Question is required.' } });
  }
  const answers = {
    en: 'Thank you for asking. Start gently in a calm moment, listen without interrupting, remind your child they are never to blame, and use clear words about body boundaries. (Prototype guidance — consult a local family counselor for tailored support.)',
    am: 'ስለጠየቁ እናመሰግናለን። በተረጋጋ ጊዜ በቀስታ ይጀምሩ፣ ሳያቋርጡ ያዳምጡ፣ ልጅዎ በፍጹም ተጠያቂ እንዳልሆነ ያስታውሱ፣ እና ስለ አካል ወሰኖች ግልጽ ቃላትን ይጠቀሙ። (የፕሮቶታይፕ መመሪያ — ለተጨማሪ ድጋፍ የቤተሰብ አማካሪን ያማክሩ።)',
    so: 'Waad ku mahadsan tahay weydiinta. Ku bilow si tartiib ah wakhti degan, dhegayso adigoon carqaladayn, xasuusi ilmahaaga inaanay weligood khaladka lahayn, oo adeegso ereyo cad oo ku saabsan xuduudaha jidhka.',
    om: 'Gaafachuu keetiif galatoomi. Yeroo tasgabbaa’aa keessatti suuta jalqabi, osoo hin addaan kutin dhaggeeffadhu, daa’imni kee gonkumaa akka hin komatamne yaadachiisi, waa’ee daangaa qaamaas jecha ifaa fayyadami.',
  };
  const entry = {
    id: `pq_${Date.now()}`,
    userId: req.user.userId,
    question: question.trim(),
    answer: answers[lang] || answers.en,
    createdAt: new Date().toISOString(),
  };
  parentQuestions.unshift(entry);
  res.status(201).json({ data: entry, error: null });
});

module.exports = router;
