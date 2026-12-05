const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const VOICE_MAP = {
  en: 'en-US-JennyNeural',
  am: 'am-ET-MekdesNeural',
  so: 'so-SO-UbaxNeural',
  om: 'am-ET-MekdesNeural',
};

const FIDEL_BASE = {
  h:  ['ሀ', 'ሁ', 'ሂ', 'ሃ', 'ሄ', 'ህ', 'ሆ'],
  l:  ['ለ', 'ሉ', 'ሊ', 'ላ', 'ሌ', 'ል', 'ሎ'],
  m:  ['መ', 'ሙ', 'ሚ', 'ማ', 'ሜ', 'ም', 'ሞ'],
  r:  ['ረ', 'ሩ', 'ሪ', 'ራ', 'ሬ', 'ር', 'ሮ'],
  s:  ['ሰ', 'ሱ', 'ሲ', 'ሳ', 'ሴ', 'ስ', 'ሶ'],
  sh: ['ሸ', 'ሹ', 'ሺ', 'ሻ', 'ሼ', 'ሽ', 'ሾ'],
  q:  ['ቀ', 'ቁ', 'ቂ', 'ቃ', 'ቄ', 'ቅ', 'ቆ'],
  b:  ['በ', 'ቡ', 'ቢ', 'ባ', 'ቤ', 'ብ', 'ቦ'],
  v:  ['ቨ', 'ቩ', 'ቪ', 'ቫ', 'ቬ', 'ቭ', 'ቮ'],
  t:  ['ተ', 'ቱ', 'ቲ', 'ታ', 'ቴ', 'ት', 'ቶ'],
  ch: ['ቸ', 'ቹ', 'ቺ', 'ቻ', 'ቼ', 'ች', 'ቾ'],
  n:  ['ነ', 'ኑ', 'ኒ', 'ና', 'ኔ', 'ን', 'ኖ'],
  ny: ['ኘ', 'ኙ', 'ኚ', 'ኛ', 'ኜ', 'ኝ', 'ኞ'],
  k:  ['ከ', 'ኩ', 'ኪ', 'ካ', 'ኬ', 'ክ', 'ኮ'],
  w:  ['ወ', 'ዉ', 'ዊ', 'ዋ', 'ዌ', 'ው', 'ዎ'],
  z:  ['ዘ', 'ዙ', 'ዚ', 'ዛ', 'ዜ', 'ዝ', 'ዞ'],
  zh: ['ዠ', 'ዡ', 'ዢ', 'ዣ', 'ዤ', 'ዥ', 'ዦ'],
  y:  ['የ', 'ዩ', 'ዪ', 'ያ', 'ዬ', 'ይ', 'ዮ'],
  d:  ['ደ', 'ዱ', 'ዲ', 'ዳ', 'ዴ', 'ድ', 'ዶ'],
  dh: ['ደ', 'ዱ', 'ዲ', 'ዳ', 'ዴ', 'ድ', 'ዶ'],
  j:  ['ጀ', 'ጁ', 'ጂ', 'ጃ', 'ጄ', 'ጅ', 'ጆ'],
  g:  ['ገ', 'ጉ', 'ጊ', 'ጋ', 'ጌ', 'ግ', 'ጎ'],
  x:  ['ጠ', 'ጡ', 'ጢ', 'ጣ', 'ጤ', 'ጥ', 'ጦ'],
  c:  ['ጨ', 'ጩ', 'ጪ', 'ጫ', 'ጬ', 'ጭ', 'ጮ'],
  ph: ['ጰ', 'ጱ', 'ጲ', 'ጳ', 'ጴ', 'ጵ', 'ጶ'],
  ts: ['ጸ', 'ጹ', 'ጺ', 'ጻ', 'ጼ', 'ጽ', 'ጾ'],
  f:  ['ፈ', 'ፉ', 'ፊ', 'ፋ', 'ፌ', 'ፍ', 'ፎ'],
  p:  ['ፐ', 'ፑ', 'ፒ', 'ፓ', 'ፔ', 'ፕ', 'ፖ'],
};

const VOWEL_CARRIER = ['አ', 'ኡ', 'ኢ', 'ኣ', 'ኤ', 'እ', 'ኦ'];
const audioCache = new Map();
const MAX_CACHE = 150;

function vowelToOrder(v, isLong) {
  if (v === 'a') return isLong ? 3 : 0;
  if (v === 'u') return 1;
  if (v === 'i') return 2;
  if (v === 'e') return 4;
  if (v === 'o') return 6;
  return 0;
}

/** Transliterates Afaan Oromoo (Qubee) text into Ethiopic Fidel for natural Ethiopian pronunciation. */
function qubeeWordToFidel(word) {
  const lower = word.toLowerCase().replace(/[’']/g, "'");
  let out = '';
  let i = 0;
  while (i < lower.length) {
    if (lower[i] === "'") {
      i++;
      continue;
    }
    let cons = null;
    if (i + 1 < lower.length && FIDEL_BASE[lower.slice(i, i + 2)]) {
      cons = lower.slice(i, i + 2);
      i += 2;
      if (lower.slice(i, i + 2) === cons) i += 2;
    } else if (FIDEL_BASE[lower[i]]) {
      cons = lower[i];
      i += 1;
      while (i < lower.length && lower[i] === cons) i++;
    }

    if (cons) {
      let order = 5;
      if (i < lower.length && 'aeiou'.includes(lower[i])) {
        const v = lower[i];
        const isLong = i + 1 < lower.length && lower[i + 1] === v;
        order = vowelToOrder(v, isLong);
        i += isLong ? 2 : 1;
      }
      out += FIDEL_BASE[cons][order];
    } else if ('aeiou'.includes(lower[i])) {
      const v = lower[i];
      const isLong = i + 1 < lower.length && lower[i + 1] === v;
      const order = vowelToOrder(v, isLong);
      i += isLong ? 2 : 1;
      out += VOWEL_CARRIER[order];
    } else {
      out += word[i] || lower[i];
      i++;
    }
  }
  return out;
}

function qubeeToFidel(text) {
  return text
    .replace(/\bSlanchi\b/gi, 'ስላንቺ')
    .replace(/\bGBV\b/g, 'ጂ ቢ ቪ')
    .replace(/\bAI\b/g, 'ኤ አይ')
    .replace(/\bSRS\b/g, 'ኤስ አር ኤስ')
    .replace(/\bDHS\b/g, 'ዲ ኤች ኤስ')
    .replace(/[A-Za-z’']+/g, (tok) => (/^\d+$/.test(tok) ? tok : qubeeWordToFidel(tok)));
}

function cleanTextForSpeech(text, lang) {
  let cleaned = String(text || '')
    // Remove emojis and decorative symbols while keeping Ethiopic, Latin, numbers, and punctuation
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, ' ')
    .replace(/[•·|]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (lang === 'am') {
    cleaned = cleaned
      .replace(/\bSlanchi\b/gi, 'ስላንቺ')
      .replace(/\bGBV\b/g, 'ጂ ቢ ቪ')
      .replace(/\bAI\b/g, 'ኤ አይ');
  } else if (lang === 'om') {
    cleaned = qubeeToFidel(cleaned);
  }
  return cleaned;
}

function splitIntoChunks(text, maxLen = 700) {
  if (text.length <= maxLen) return [text];
  const sentences = text.match(/[^.!?።\n]+[.!?።\n]*/g) || [text];
  const chunks = [];
  let current = '';
  for (const s of sentences) {
    if ((current + ' ' + s).trim().length > maxLen) {
      if (current.trim()) chunks.push(current.trim());
      if (s.length > maxLen) {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen).trim());
        }
        current = '';
      } else {
        current = s;
      }
    } else {
      current = (current + ' ' + s).trim();
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length ? chunks : [text.slice(0, maxLen)];
}

async function synthesizeEdgeChunk(text, voice) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const safeText = text
    .replace(/&/g, ' ')
    .replace(/[<>]/g, ' ');
  const { audioStream } = tts.toStream(safeText);
  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function synthesizeGoogleFallback(text, lang) {
  if (!['en', 'am'].includes(lang)) return null;
  const parts = splitIntoChunks(text, 180);
  const buffers = [];
  for (const part of parts) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(part)}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return null;
    buffers.push(Buffer.from(await res.arrayBuffer()));
  }
  return Buffer.concat(buffers);
}

/** Synthesizes spoken MP3 audio for en, am, so, and om with caching and fallback. */
async function synthesizeSpeech(text, lang = 'en') {
  const safeLang = VOICE_MAP[lang] ? lang : 'en';
  const prepared = cleanTextForSpeech(text, safeLang);
  if (!prepared) return null;

  const cacheKey = `${safeLang}:${prepared}`;
  if (audioCache.has(cacheKey)) {
    return audioCache.get(cacheKey);
  }

  const voice = VOICE_MAP[safeLang];
  const chunks = splitIntoChunks(prepared, 700);
  let audioBuffer = null;

  try {
    const chunkBuffers = [];
    for (const chunk of chunks) {
      chunkBuffers.push(await synthesizeEdgeChunk(chunk, voice));
    }
    audioBuffer = Buffer.concat(chunkBuffers);
  } catch {
    audioBuffer = await synthesizeGoogleFallback(prepared, safeLang);
  }

  if (audioBuffer && audioBuffer.length > 0) {
    if (audioCache.size >= MAX_CACHE) {
      const oldestKey = audioCache.keys().next().value;
      audioCache.delete(oldestKey);
    }
    audioCache.set(cacheKey, audioBuffer);
  }
  return audioBuffer;
}

module.exports = { synthesizeSpeech };
