const express = require('express');
const { reflectionQuestions, reflections, pickLang } = require('../data/store');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware.optionalAuth);

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

const WARNING_TEXTS = {
  safety: {
    category: { en: 'Emotional Safety', am: 'ስሜታዊ ደህንነት', so: 'Ammaanka Dareenka', om: 'Nageenya Miiraa' },
    description: {
      en: 'Feeling uncertain about expressing yourself or feeling afraid of a partner\'s reaction can be associated with unhealthy relationship dynamics. This is information worth reflecting on.',
      am: 'ራስሽን በነፃነት ለመግለጽ መፍራት ወይም የአጋርሽን ቁጣ መስጋት ጤናማ ያልሆነ የግንኙነት ምልክት ሊሆን ይችላል። ይህ ልታስቢበት የሚገባ መረጃ ነው።',
      so: 'Inaad ka baqdo muujinta dareenkaaga ama cadhada lammaanaha waxay la xiriiri kartaa xiriir aan caafimaad qabin.',
      om: 'Yaada kee ibsachuu sodaachuun ykn aarii hiriyaa kee sodaachuun mallattoo hidhata fayyaalessa hin taanee ta’uu danda’a.',
    },
  },
  control: {
    category: { en: 'Personal Autonomy', am: 'የግል ነፃነት', so: 'Madax-bannaanida Shakhsiga', om: 'Bilisummaa Dhuunfaa' },
    description: {
      en: 'When someone else makes decisions about your body, money, or time without your input, that can be a sign of controlling behaviour in a relationship.',
      am: 'ሌላ ሰው ስለ አካልሽ፣ ገንዘብሽ ወይም ጊዜሽ ያለ አንቺ ፈቃድ የሚወስን ከሆነ፣ ይህ የመቆጣጠር ባህሪ ምልክት ሊሆን ይችላል።',
      so: 'Marka qof kale go’aan ka gaaro jidhkaaga, lacagtaada, ama waqtigaaga ogolaansho la’aan, taasi waa calaamad xakamayn ah.',
      om: 'Namni biraa hayyama kee malee waa’ee qaama, maallaqa ykn yeroo keetii yoo murteesse, kun mallattoo to’annaa ti.',
    },
  },
  emotional: {
    category: { en: 'Respect & Dignity', am: 'ክብር እና ሞገስ', so: 'Ixtiraam & Sharaf', om: 'Kabaja fi Ulfina' },
    description: {
      en: 'Put-downs and criticism within a relationship, especially in front of others, can affect confidence and wellbeing over time.',
      am: 'በግንኙነት ውስጥ በተለይም በሰው ፊት ማዋረድ እና መንቀፍ በራስ መተማመንን እና ደህንነትን ሊጎዳ ይችላል።',
      so: 'Bahdilka iyo dhaleeceynta xiriirka dhexdiisa waxay dhaawici karaan kalsoonida iyo fayo-qabka.',
      om: 'Hidhata keessatti namoota duratti salphisuu fi qeequun yeroo booda ofitti amanamummaa miidha.',
    },
  },
};

const SUPPORT_STEPS = {
  en: [
    'Consider speaking with a trusted friend, family member, or community support person about how you are feeling.',
    'Visit the Get Professionals section to explore sample mental health, legal, and helpline options.',
    'Visit the Learn section to read more about boundaries and respectful relationships.',
  ],
  am: [
    'ስለሚሰማሽ ስሜት ከምታምኚው ጓደኛ፣ የቤተሰብ አባል ወይም የማህበረሰብ ደጋፊ ጋር ለመነጋገር አስቢ።',
    'የአዕምሮ ጤና፣ የህግ እና የስልክ ድጋፍ አማራጮችን ለማየት "ባለሙያዎችን ያግኙ" የሚለውን ክፍል ጎብኚ።',
    'ስለ ወሰኖች እና አክብሮት ስላለው ግንኙነት የበለጠ ለማንበብ "ተማር" የሚለውን ክፍል ጎብኚ።',
  ],
  so: [
    'Ka fikir inaad la hadasho saaxiib aad ku kalsoon tahay, xubin qoyska ka mid ah, ama la-taliye.',
    'Booqo qaybta Hel Khubaro si aad u sahamiso adeegyada caafimaadka maskaxda iyo gargaarka sharciga.',
    'Booqo qaybta Baaro si aad wax badan uga akhrido xuduudaha iyo xiriirrada ixtiraamka leh.',
  ],
  om: [
    'Waa’ee miira keetii hiriyaa amantu, miseensa maatii ykn nama deeggarsa kennu haasofsiisuuf yaadi.',
    'Filannoowwan gargaarsa fayyaa sammuu, seeraa fi bilbilaa ilaaluuf kutaa Ogeeyyii Argadhu daawwadhu.',
    'Waa’ee daangaa fi hidhata kabajaa caalaatti dubbisuuf kutaa Baradhu daawwadhu.',
  ],
};

const DISCLAIMERS = {
  en: 'This reflection is a private personal tool — not a diagnosis or definitive safety verdict (SRS NFR-2.1). Only you understand your situation. Your answers are never shared.',
  am: 'ይህ ምርመራ የግል ማሰላሰያ መሳሪያ እንጂ የህክምና ምርመራ ወይም የመጨረሻ ውሳኔ አይደለም። ሁኔታሽን የምታውቂው አንቺ ብቻ ነሽ። መልሶችሽ ለማንም አይጋሩም።',
  so: 'Qiimayntani waa qalab shakhsi ah — ma aha ogaansho caafimaad ama go’aan kama dambays ah. Adiga uun baa fahmaya xaaladdaada. Jawaabahaaga lama wadaago.',
  om: 'Qormaatni kun meeshaa of-ilaaluu dhuunfaa ti malee murtoo dhumaa ykn qorannoo fayyaa miti. Haala kee kan hubatu si qofa. Deebiin kee eenyuttuu hin qoodamu.',
};

// GET /relationship-check/questions
router.get('/questions', (req, res) => {
  const lang = getLang(req);
  const questions = reflectionQuestions.map(q => ({
    questionId: q.questionId,
    text: pickLang(q.text, lang),
    category: q.category,
    order: q.order,
    options: q.options.map(o => ({ optionId: o.optionId, text: pickLang(o.text, lang) })),
  }));
  res.json({ data: { questions }, error: null });
});

// POST /relationship-check/submit
router.post('/submit', (req, res) => {
  const lang = getLang(req);
  const { answers } = req.body;
  if (!answers || !Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Answers array is required.' } });
  }

  const categoryWeights = {};
  for (const answer of answers) {
    const question = reflectionQuestions.find(q => q.questionId === answer.questionId);
    if (!question) continue;
    const option = question.options.find(o => o.optionId === answer.selectedOptionId);
    if (!option) continue;
    categoryWeights[question.category] = (categoryWeights[question.category] || 0) + option.weight;
  }

  const warningSigns = [];
  if (categoryWeights['safety'] >= 2) {
    warningSigns.push({
      category: pickLang(WARNING_TEXTS.safety.category, lang),
      description: pickLang(WARNING_TEXTS.safety.description, lang),
    });
  }
  if (categoryWeights['control'] >= 2) {
    warningSigns.push({
      category: pickLang(WARNING_TEXTS.control.category, lang),
      description: pickLang(WARNING_TEXTS.control.description, lang),
    });
  }
  if (categoryWeights['emotional'] >= 1) {
    warningSigns.push({
      category: pickLang(WARNING_TEXTS.emotional.category, lang),
      description: pickLang(WARNING_TEXTS.emotional.description, lang),
    });
  }

  const reflectionId = `ref_${Date.now()}`;
  const record = {
    reflectionId,
    userId: req.user.userId,
    completedAt: new Date().toISOString(),
    answers,
  };
  if (!req.user.isGuest) reflections.push(record);

  res.json({
    data: {
      reflectionId,
      completedAt: record.completedAt,
      warningSigns,
      supportSteps: SUPPORT_STEPS[lang] || SUPPORT_STEPS.en,
      disclaimer: DISCLAIMERS[lang] || DISCLAIMERS.en,
    },
    error: null,
  });
});

// GET /relationship-check/history
router.get('/history', authMiddleware, (req, res) => {
  const userReflections = reflections
    .filter(r => r.userId === req.user.userId)
    .map(r => ({ reflectionId: r.reflectionId, completedAt: r.completedAt }));
  res.json({ data: { reflections: userReflections }, error: null });
});

module.exports = router;
