// AI Moderation & Support Prototype Helper
// Uses Gemini API when GEMINI_API_KEY is configured in server/.env,
// and falls back seamlessly to a multilingual rule-based classifier for offline/mock demos.

const HARMFUL_PATTERNS = [
  // English victim-blaming, harassment, insults, silencing
  'blame', 'your fault', 'fault', 'deserved', 'lying', 'liar', 'fake', 'stupid',
  'shut up', 'delete this', 'idiot', 'worthless', 'ugly', 'kill yourself',
  'asked for it', 'provoked', 'attention seeker', 'made it up', 'pathetic',
  'nobody cares', 'shame on you', 'go away',
  // Amharic harmful/blaming keywords
  'ውሸት', 'ትዋሻለሽ', 'ጥፋትሽ', 'ይገባሻል', 'ዝም በይ', 'ደደብ', 'አጥፊው',
  // Somali harmful/blaming keywords
  'been', 'qaladkaa', 'aamus', 'nacasyahay', 'waxaad mudan tahay', 'waad mudan tahay', 'tirtir',
  // Afaan Oromoo harmful/blaming keywords
  'soba', 'sobda', 'balleessaa kee', 'callisi', 'gowwaa', 'siif mala', 'haqi',
];

const STORY_HARMFUL_PATTERNS = [
  /\byou(?:'re| are)\s+(?:lying|a liar|fake|to blame)\b/i,
  /\bwhy are you lying\b/i,
  /\byour fault\b/i,
  /\byou asked for it\b/i,
  /\byou deserved (?:it|that)\b/i,
  /\bkill yourself\b/i,
  /\bshut up\b/i,
  /\bdelete this\b/i,
  /\bnobody cares\b/i,
  /ጥፋትሽ|ይገባሻል|ዝም በይ|ደደብ/,
  /qaladkaa|waad mudan tahay|aamus|nacasyahay/i,
  /balleessaa kee|siif mala|callisi|gowwaa/i,
];

const EXPLICIT_PROFANITY_PATTERN = /\bfuck(?:er|ers|ing|ed|s)?\b/i;
const PROFANITY_MESSAGES = {
  en: 'This wording includes profanity that is not allowed here. Please edit it and try again.',
  am: 'ይህ ጽሑፍ እዚህ የማይፈቀድ ስድብ ይዟል። እባክህ አስተካክለህ እንደገና ሞክር።',
  so: 'Qoraalkani wuxuu ka kooban yahay aflagaaddo aan halkan la oggolayn. Fadlan wax ka beddel oo mar kale isku day.',
  om: "Barreeffamni kun jechoota asitti hin hayyamamne of keessaa qaba. Maaloo sirreessii irra deebi'ii yaali.",
};
const SAFETY_ENGINE_LABELS = {
  en: 'Slanchi AI Safety Shield (Demo Classifier)',
  am: 'Slanchi AI Safety Shield (የናሙና መለያ)',
  so: 'Slanchi AI Safety Shield (Kala-soocaha Tijaabada)',
  om: 'Slanchi AI Safety Shield (Adda Baastuu Yaalii)',
};

const SUPPORTIVE_PATTERNS = [
  'believe you', 'not your fault', 'not alone', 'support', 'strength', 'brave',
  'courage', 'love', 'safe', 'proud', 'hear you', 'here for you', 'hope',
  'አምንሻለሁ', 'ብቻሽን አይደለሽም', 'ጥፋትሽም',
  'ዋን አመና', 'waan si amana', 'waa ku aaminsanahay', 'waan ku rumaysanahay', 'keli ma tihid',
  'si amana', 'kophaa miti', 'balleessaa kee miti', 'balleessaa kee hin turre',
];

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 300 },
        }),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch {
    return null;
  }
}

function moderateStoryForPrototype(text, lang = 'en') {
  const profanityDetected = EXPLICIT_PROFANITY_PATTERN.test(text);
  const flagged = profanityDetected || STORY_HARMFUL_PATTERNS.some(pattern => pattern.test(text));
  const reportedSpeech = /\b(?:he|she|they|someone|my partner|my friend)\s+(?:said|told me)\b|\bi was told\b|\bthey called me\b/i.test(text);
  const messages = {
    en: 'The safety check detected wording that may blame or hurt someone, so the story was not published. Stories can describe abuse; automated checks can make mistakes.',
    am: 'ይህ ማሳያ ሰውን ሊወቅስ ወይም ሊጎዳ የሚችል ቃል ስላገኘ ታሪኩን አላተመም። ታሪኮች ጥቃትን ሊገልጹ ይችላሉ፤ ይህ ቀላል ማጣሪያ ሊሳሳት ይችላል።',
    so: 'Tijaabadani waxay ogaatay erayo eedayn ama dhaawac keeni kara, sidaas darteed sheekada lama daabicin. Sheekooyinku way ka hadli karaan xadgudub; hubintan fudud way qaldami kartaa.',
    om: 'Yaaliin kun jechoota nama komatan ykn miidhan argatee, kanaaf seenaan hin maxxanfamne. Seenaan miidhaa ibsuu danda’a; sakatta’iinsi salphaan kun dogoggoruu danda’a.',
  };
  const reviewMessages = {
    en: 'This wording may be quoted from an experience. The story is held rather than treated as harmful; it is not sent to a human reviewer.',
    am: 'ይህ ቃል ከተካፈለ ተሞክሮ የተጠቀሰ ሊሆን ይችላል። ማሳያው ጥቃትን የሚገልጽ ታሪክን እንደ ጎጂ ከመቁጠር ይልቅ ይይዘዋል፤ ለሰው ገምጋሚ አይላክም።',
    so: 'Erayadani waxay noqon karaan oraah laga soo xigtay waayo-aragnimo. Tijaabadani way hakisaa halkii ay sheeko xadgudub ka hadlaysa waxyeello u aqoonsan lahayd; qof dib-u-eegaya looma diro.',
    om: 'Jechoonni kun muuxannoo keessaa kan caqasaman ta’uu danda’u. Yaaliin kun seenaa miidhaa ibsu miidhaa qabu jedhee ilaaluu irra qabee tura; nama ilaaluuf hin ergamu.',
  };
  return {
    status: !flagged ? 'approved' : profanityDetected || !reportedSpeech ? 'blocked' : 'pending_review',
    reason: !flagged
      ? 'Passed the local safety check.'
      : profanityDetected
      ? (PROFANITY_MESSAGES[lang] || PROFANITY_MESSAGES.en)
      : reportedSpeech
      ? (reviewMessages[lang] || reviewMessages.en)
      : (messages[lang] || messages.en),
    category: profanityDetected ? 'Profanity' : flagged ? 'Potentially harmful wording' : 'Respectful content',
    engine: SAFETY_ENGINE_LABELS[lang] || SAFETY_ENGINE_LABELS.en,
  };
}

async function moderateCommentWithAI(text, lang = 'en', { useExternalAI = true } = {}) {
  const trimmed = (text || '').trim();
  const lower = trimmed.toLowerCase();
  if (EXPLICIT_PROFANITY_PATTERN.test(trimmed)) {
    return {
      status: 'blocked',
      reason: PROFANITY_MESSAGES[lang] || PROFANITY_MESSAGES.en,
      category: 'Profanity',
      aiPowered: false,
      engine: SAFETY_ENGINE_LABELS[lang] || SAFETY_ENGINE_LABELS.en,
    };
  }
  const langNames = { en: 'English', am: 'Amharic', so: 'Somali', om: 'Afaan Oromoo' };
  const targetLang = langNames[lang] || 'English';

  // Try Gemini API if key is configured
  if (useExternalAI && process.env.GEMINI_API_KEY) {
    const prompt = `You are a trauma-informed community safety moderator for Slanchi, a GBV survivor support platform.
Classify the following comment into exactly one status:
- "blocked": harassment, victim-blaming ("your fault", "you deserved it"), insults, disbelief/silencing ("lying", "fake", "shut up"), threats, or abusive language in any language (English, Amharic, Somali, Afaan Oromoo).
- "pending_review": ambiguous, unclear, very short, or potentially insensitive without clear hostility.
- "approved": supportive, empathetic, respectful, or encouraging.

Reply ONLY in valid JSON with "reason" and "category" written in ${targetLang}: {"status":"approved|blocked|pending_review","reason":"short 1-sentence explanation","category":"Supportive|Harassment & Victim-Blaming|Needs Review"}

Comment: """${trimmed}"""`;

    const raw = await callGemini(prompt);
    if (raw) {
      try {
        const cleaned = raw.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (['approved', 'blocked', 'pending_review'].includes(parsed.status)) {
          return {
            status: parsed.status,
            reason: parsed.reason || 'Evaluated by Gemini Safety Shield.',
            category: parsed.category || (parsed.status === 'blocked' ? 'Harassment' : 'Supportive'),
            aiPowered: true,
            engine: 'Gemini AI Safety Shield',
          };
        }
      } catch {
        // Fall through to deterministic classifier
      }
    }
  }

  const engine = SAFETY_ENGINE_LABELS[lang] || SAFETY_ENGINE_LABELS.en;

  // Strip explicit survivor-exonerating phrases before checking victim-blaming keywords
  const blameCheckText = lower
    .replace(/\b(never|not)\s+your\s+fault\b/g, '')
    .replace(/\b(never|not)\s+at\s+fault\b/g, '')
    .replace(/ጥፋትሽም?\s*(አልነበረም|አይደለም)/g, '')
    .replace(/khaladkaaga\s+ma\s+(aha|ahayn)/g, '')
    .replace(/balleessaa\s+kee\s+(hin\s+turre|miti)/g, '');

  // Deterministic multilingual safety classifier (mock / fallback mode)
  for (const kw of HARMFUL_PATTERNS) {
    if (blameCheckText.includes(kw)) {
      const reasons = {
        en: `Flagged by Slanchi AI Safety Shield: detected potential harassment or victim-blaming ("${kw}").`,
        am: `በSlanchi AI Safety Shield ተለይቷል፡ ትንኮሳ ወይም ተጎጂን መውቀስ ተገኝቷል ("${kw}")።`,
        so: `Waxaa calaamadeeyay AI Safety Shield: waxaa la ogaaday dhibaato ama eedayn ("${kw}").`,
        om: `Slanchi AI Safety Shield’n qabame: miidhaan ykn komiin argameera ("${kw}").`,
      };
      const cats = {
        en: 'Harassment / Victim-Blaming',
        am: 'ትንኮሳ / ተጎጂን መውቀስ',
        so: 'Dhibaato / Eedayn',
        om: 'Miidhaa / Komii',
      };
      return {
        status: 'blocked',
        reason: reasons[lang] || reasons.en,
        category: cats[lang] || cats.en,
        aiPowered: true,
        engine,
      };
    }
  }

  if (trimmed.length < 6) {
    const reasons = {
      en: 'Comment is very brief or ambiguous and has been held for moderator review.',
      am: 'አስተያየቱ በጣም አጭር ወይም ግልጽ ያልሆነ ስለሆነ ለግምገማ ተይዟል።',
      so: 'Faalladu aad bay u gaaban tahay waxaana loo hayaa dib-u-eegis.',
      om: 'Yaadni gabaabaa ykn ifa waan hin taaneef ilaalchaaf qabameera.',
    };
    const cats = {
      en: 'Uncertain — Held for Review',
      am: 'ግልጽ ያልሆነ — ለግምገማ ተይዟል',
      so: 'Aan caddeyn — Dib-u-eegis',
      om: 'Hin mirkanoofne — Ilaalchaaf',
    };
    return {
      status: 'pending_review',
      reason: reasons[lang] || reasons.en,
      category: cats[lang] || cats.en,
      aiPowered: true,
      engine,
    };
  }

  const isExplicitlySupportive = SUPPORTIVE_PATTERNS.some((p) => lower.includes(p));
  const supportiveReasons = {
    en: 'Verified supportive and empathetic message.',
    am: 'የተረጋገጠ ደጋፊ እና ርኅሩኅ መልዕክት።',
    so: 'Fariin taageero iyo naxariis leh oo la xaqiijiyay.',
    om: 'Ergaa deeggarsaa fi gara-laafinaa mirkanoofe.',
  };
  const passReasons = {
    en: 'Passed safety check — respectful community comment.',
    am: 'የደህንነት ፍተሻውን አልፏል — አክባሪ የማህበረሰብ አስተያየት።',
    so: 'Gudbay hubinta ammaanka — faallo ixtiraam leh.',
    om: 'Sakatta’iinsa nageenyaa darbe — yaada kabajaa.',
  };
  const cats = { en: 'Supportive', am: 'ደጋፊ', so: 'Taageero', om: 'Deeggarsa' };
  return {
    status: 'approved',
    reason: isExplicitlySupportive
      ? (supportiveReasons[lang] || supportiveReasons.en)
      : (passReasons[lang] || passReasons.en),
    category: cats[lang] || cats.en,
    aiPowered: true,
    engine,
  };
}

async function generateSupportPreview({ mode, message, lang = 'en' }) {
  const langNames = { en: 'English', am: 'Amharic', so: 'Somali', om: 'Afaan Oromoo' };
  const targetLang = langNames[lang] || 'English';

  if (process.env.GEMINI_API_KEY) {
    const roleDesc =
      mode === 'legal'
        ? 'a compassionate legal rights educator explaining general legal options (protection orders, documentation, free legal aid clinics) in Ethiopia without giving formal legal advice'
        : mode === 'community'
        ? 'a warm, empathetic community peer-support companion on a GBV survivor platform. Your role is to listen without judgment, affirm feelings, remind the user they are not alone and not at fault, and gently encourage them to explore the platform\'s Learn, Safety Toolkit, or Get Professionals sections when appropriate. Never give clinical advice, never minimise experiences, and always remind users to contact emergency services if they feel in immediate danger'
        : 'a warm, trauma-informed mental health listener offering calm grounding, validation, and reminding the user they are not at fault without claiming to provide medical therapy or crisis intervention';
    const prompt = `You are ${roleDesc} on Slanchi (prototype demo). Respond briefly (2-4 sentences) in ${targetLang}. Never blame the user. Remind them gently if they are in immediate danger to reach out to trusted people or emergency services.\n\nUser message: "${message}"`;
    const reply = await callGemini(prompt);
    if (reply) {
      return { reply: reply.trim(), aiPowered: true };
    }
  }

  // Rich multilingual mock responses
  const mocks = {
    community: {
      en: "Thank you for reaching out here — this community is a safe space and you are heard. What happened to you is never your fault, and you deserve support at your own pace. When you feel ready, the Learn section has gentle guidance, and Get Professionals can connect you with real support. You are not alone. \u{1F49C}",
      am: 'ይህን ማህበረሰብ ደህንነቱ የተጠበቀ ቦታ ነው፣ ትደመጫለሽ። የደረሰብሽ ነገር በፍጹም ጥፋትሽ አይደለም። ሲዘጋጂ፣ "ተማሪ" ክፍሉ ቀስ ብሎ ያሳየሻል፣ "ባለሙያ ፈልጊ" ደግሞ ወደ ድጋፍ ያቀርብሻል። ብቻሽን አይደለሽም።',
      so: "Waad ku mahadsan tahay inaad halkan usoo gaadhay — bulshadan waa meel ammaan ah oo lagu maqlo. Waxa kugu dhacay weligaa khaladkaaga ma aha. Marka aad diyaar tahay, qaybta Barasho waxay leedahay tilmaamo, Xirfadlayaasha ayaa taageero diyaar kuugu haystaa. Keligaaga ma tihid. \u{1F49C}",
      om: "Asitti dhufuu keetiif galatoomi — hawaasni kun bakka nageenya qabu dha, dhagahamta. Wanti si mudate gonkumaa balleessaa kee miti. Yoo qophaa'e, kutaan Barachuu qajeelfama laafaa qaba, Ogeessota argachuu immoo deeggarsa si quunnamsiisa. Kophaa miti. \u{1F49C}",
    },
    counselor: {
      en: 'Thank you for sharing this here. Take a slow breath — what happened to you is never your fault, and your feelings are valid. In a full Slanchi session, a licensed counselor would listen at your pace and help you explore grounding and support options. If you feel unsafe right now, please reach out to a trusted person or local health facility.',
      am: 'ይህን ስላካፈልሽ አመሰግናለሁ። ቀስ ብለሽ ተንፍሺ — የደረሰብሽ ነገር በፍጹም ጥፋትሽ አይደለም፣ ስሜትሽም ትክክል ነው። በሙሉ የSlanchi ክፍለ-ጊዜ ውስጥ ባለሙያ አማካሪ በፍጥነትሽ ያዳምጥሻል። አሁን ደህንነት ካልተሰማሽ እባክሽ የምታምኚውን ሰው ወይም የቅርብ ጤና ጣቢያ አነጋግሪ።',
      so: 'Waad ku mahadsan tahay inaad tan la wadaagtay. Si tartiib ah u neefso — waxa kugu dhacay marnaba khaladkaaga ma aha, dareenkaaguna waa xaq. Kalfadhi buuxa oo Slanchi ah, la-taliye xirfad leh ayaa ku dhegaysan doona. Haddii aad hadda halis dareemayso, fadlan la xiriir qof aad ku kalsoon tahay ama xarun caafimaad.',
      om: 'Kana qooduu keetiif galatoomi. Suuta jedhii hafuura baafadhu — wanti si mudate gonkumaa balleessaa kee miti, miirri kees sirrii dha. Tajaajila Slanchi guutuu keessatti ogeessi fayyaa sammuu suuta si dhaggeeffata. Yoo amma nageenyi sitti hin dhagahamne, nama amantu ykn buufata fayyaa dhiyoo jiru qunnami.',
    },
    legal: {
      en: 'You do not have to guess your options alone. Generally, options may include confidentially documenting incidents, requesting a local protection/restraining order, or speaking with a free GBV legal aid clinic to understand your rights before deciding any step. (Prototype informational summary — not formal legal advice.)',
      am: 'አማራጮችሽን ብቻሽን መገመት የለብሽም። በአጠቃላይ፣ ክስተቶችን በሚስጥር መመዝገብ፣ የጥበቃ ትእዛዝ መጠየቅ ወይም ማንኛውንም እርምጃ ከመውሰድሽ በፊት መብቶችሽን ለማወቅ ነፃ የህግ እርዳታ ማዕከል ማነጋገር ይቻላል። (የፕሮቶታይፕ መረጃ ብቻ — መደበኛ የህግ ምክር አይደለም።)',
      so: 'Uma baahnid inaad keligaa qiyaasto fursadahaaga. Guud ahaan, ikhtiyaarrada waxaa ka mid ah diiwaangelinta dhacdooyinka si qarsoodi ah, codsashada amar ilaalin, ama la hadalka rugta gargaarka sharciga oo bilaash ah si aad u fahamto xuquuqdaada. (Macluumaad tijaabo ah — ma aha talo sharci oo rasmi ah.)',
      om: 'Filannoo kee kophaa kee tilmaamuu hin qabdu. Akka waliigalaatti, taateewwan iccitiin galmeessuu, ajaja eeggannoo gaafachuu, ykn tarkaanfii kamiyyuu fudhachuun dura mirga kee hubachuuf kilinika gargaarsa seeraa bilisaa haasofsiisuu dandeessa. (Odeeffannoo yaalii qofa — gorsa seeraa idilee miti.)',
    },
  };

  const bank = mode === 'community' ? mocks.community : mode === 'legal' ? mocks.legal : mocks.counselor;
  return { reply: bank[lang] || bank.en, aiPowered: false };
}

module.exports = {
  moderateStoryForPrototype,
  moderateCommentWithAI,
  generateSupportPreview,
};
