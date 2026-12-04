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
  'ውሸት', 'ጥፋትሽ', 'ይገባሻል', 'ዝም በይ', 'ደደብ',
  // Somali harmful/blaming keywords
  'been', 'qaladkaa', 'aamus', 'nacasyahay', 'waxaad mudan tahay',
  // Afaan Oromoo harmful/blaming keywords
  'soba', 'balleessaa kee', 'callisi', 'gowwaa', 'siif mala',
];

const SUPPORTIVE_PATTERNS = [
  'believe you', 'not your fault', 'not alone', 'support', 'strength', 'brave',
  'courage', 'love', 'safe', 'proud', 'hear you', 'here for you', 'hope',
  'አምንሻለሁ', 'ብቻሽን አይደለሽም', 'ዋን አመና', 'waan si amana', 'waa ku aaminsanahay',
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

async function moderateCommentWithAI(text) {
  const trimmed = (text || '').trim();
  const lower = trimmed.toLowerCase();

  // Try Gemini API if key is configured
  if (process.env.GEMINI_API_KEY) {
    const prompt = `You are a trauma-informed community safety moderator for Slanchi, a GBV survivor support platform.
Classify the following comment into exactly one status:
- "blocked": harassment, victim-blaming ("your fault", "you deserved it"), insults, disbelief/silencing ("lying", "fake", "shut up"), threats, or abusive language in any language (English, Amharic, Somali, Afaan Oromoo).
- "pending_review": ambiguous, unclear, very short, or potentially insensitive without clear hostility.
- "approved": supportive, empathetic, respectful, or encouraging.

Reply ONLY in valid JSON: {"status":"approved|blocked|pending_review","reason":"short 1-sentence explanation","category":"Supportive|Harassment & Victim-Blaming|Needs Review"}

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

  // Deterministic multilingual safety classifier (mock / fallback mode)
  for (const kw of HARMFUL_PATTERNS) {
    if (lower.includes(kw)) {
      return {
        status: 'blocked',
        reason: `Flagged by Slanchi AI Safety Shield: detected potential harassment or victim-blaming ("${kw}").`,
        category: 'Harassment / Victim-Blaming',
        aiPowered: true,
        engine: 'Slanchi AI Safety Shield (Demo Classifier)',
      };
    }
  }

  if (trimmed.length < 6) {
    return {
      status: 'pending_review',
      reason: 'Comment is very brief or ambiguous and has been held for moderator review.',
      category: 'Uncertain — Held for Review',
      aiPowered: true,
      engine: 'Slanchi AI Safety Shield (Demo Classifier)',
    };
  }

  const isExplicitlySupportive = SUPPORTIVE_PATTERNS.some((p) => lower.includes(p));
  return {
    status: 'approved',
    reason: isExplicitlySupportive
      ? 'Verified supportive and empathetic message.'
      : 'Passed safety check — respectful community comment.',
    category: 'Supportive',
    aiPowered: true,
    engine: 'Slanchi AI Safety Shield (Demo Classifier)',
  };
}

async function generateSupportPreview({ mode, message, lang = 'en' }) {
  const langNames = { en: 'English', am: 'Amharic', so: 'Somali', om: 'Afaan Oromoo' };
  const targetLang = langNames[lang] || 'English';

  if (process.env.GEMINI_API_KEY) {
    const roleDesc =
      mode === 'legal'
        ? 'a compassionate legal rights educator explaining general legal options (protection orders, documentation, free legal aid clinics) in Ethiopia without giving formal legal advice'
        : 'a warm, trauma-informed mental health listener offering calm grounding, validation, and reminding the user they are not at fault without claiming to provide medical therapy or crisis intervention';
    const prompt = `You are ${roleDesc} on Slanchi (prototype demo). Respond briefly (2-4 sentences) in ${targetLang}. Never blame the user. Remind them gently if they are in immediate danger to reach out to trusted people or emergency services.\n\nUser message: "${message}"`;
    const reply = await callGemini(prompt);
    if (reply) {
      return { reply: reply.trim(), aiPowered: true };
    }
  }

  // Rich multilingual mock responses
  const mocks = {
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

  const bank = mode === 'legal' ? mocks.legal : mocks.counselor;
  return { reply: bank[lang] || bank.en, aiPowered: false };
}

module.exports = {
  moderateCommentWithAI,
  generateSupportPreview,
};
