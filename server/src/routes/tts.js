const express = require('express');
const { synthesizeSpeech } = require('../services/ttsService');

const router = express.Router();

async function handleTts(req, res) {
  const text = (req.body?.text ?? req.query?.text ?? '').toString().trim();
  const lang = (req.body?.lang ?? req.query?.lang ?? req.headers['accept-language']?.split(',')[0]?.slice(0, 2) ?? 'en').toString().toLowerCase();

  if (!text) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'text is required.' } });
  }

  try {
    const audio = await synthesizeSpeech(text.slice(0, 4000), lang);
    if (!audio || audio.length === 0) {
      return res.status(503).json({ data: null, error: { code: 'TTS_UNAVAILABLE', message: 'Speech synthesis unavailable.' } });
    }
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(audio);
  } catch (err) {
    console.error('TTS error:', err.message);
    res.status(503).json({ data: null, error: { code: 'TTS_ERROR', message: 'Could not synthesize speech.' } });
  }
}

router.post('/', handleTts);
router.get('/', handleTts);

module.exports = router;
