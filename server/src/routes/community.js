const crypto = require('crypto');
const express = require('express');
const { moderateChatMessage } = require('../services/aiService');

const router = express.Router();
const sessionsByToken = new Map();
const sessionsById = new Map();
const messages = [];
const MESSAGE_LIMIT = 600;
const MAX_MESSAGE_LENGTH = 1000;
const ANONYMOUS_LABELS = { en: 'Anonymous', am: 'ያለ ስም', so: 'Qarsoodi', om: 'Dhokataa' };

function getLang(req) {
  return req.query.lang || req.headers['accept-language']?.split(',')[0]?.slice(0, 2) || 'en';
}

function publicSession(session, lang) {
  return {
    participantId: session.participantId,
    identityMode: session.identityMode,
    displayLabel: session.identityMode === 'name'
      ? session.displayName
      : (ANONYMOUS_LABELS[lang] || ANONYMOUS_LABELS.en),
  };
}

function privateSession(session, lang, token) {
  return {
    ...publicSession(session, lang),
    displayName: session.displayName,
    token,
  };
}

function getSession(req, res, next) {
  const token = req.get('X-Community-Session');
  const session = token && sessionsByToken.get(token);
  if (!session) {
    return res.status(401).json({
      data: null,
      error: { code: 'COMMUNITY_SESSION_REQUIRED', message: 'Open a community session before using chat.' },
    });
  }
  session.lastSeen = Date.now();
  req.communitySession = session;
  next();
}

router.post('/session', (req, res) => {
  const existing = sessionsByToken.get(req.get('X-Community-Session'));
  if (existing) {
    existing.lastSeen = Date.now();
    return res.json({ data: privateSession(existing, getLang(req), req.get('X-Community-Session')), error: null });
  }

  const session = {
    participantId: crypto.randomBytes(16).toString('hex'),
    identityMode: 'anonymous',
    displayName: '',
    lastSeen: Date.now(),
    messageTimes: [],
  };
  const token = crypto.randomBytes(32).toString('hex');
  sessionsByToken.set(token, session);
  sessionsById.set(session.participantId, session);
  res.status(201).json({
    data: privateSession(session, getLang(req), token),
    error: null,
  });
});

router.use(getSession);

router.patch('/session/profile', (req, res) => {
  const { identityMode, displayName } = req.body;
  if (!['anonymous', 'name'].includes(identityMode)) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Choose anonymous or name display.' } });
  }
  const cleanName = typeof displayName === 'string' ? displayName.trim() : '';
  if (identityMode === 'name' && (cleanName.length < 2 || cleanName.length > 80)) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Enter a display name between 2 and 80 characters.' } });
  }

  req.communitySession.identityMode = identityMode;
  req.communitySession.displayName = identityMode === 'name' ? cleanName : '';
  res.json({ data: publicSession(req.communitySession, getLang(req)), error: null });
});

router.get('/participants', (req, res) => {
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [participantId, session] of sessionsById) {
    if (session.lastSeen < cutoff) {
      sessionsById.delete(participantId);
      for (const [token, tokenSession] of sessionsByToken) {
        if (tokenSession === session) sessionsByToken.delete(token);
      }
    }
  }
  const participants = Array.from(sessionsById.values())
    .filter(session => session !== req.communitySession)
    .map(session => publicSession(session, getLang(req)));
  res.json({ data: { participants }, error: null });
});

router.get('/messages', (req, res) => {
  const { type = 'group', participantId } = req.query;
  if (type !== 'group' && type !== 'direct') {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Conversation type must be group or direct.' } });
  }

  let visibleMessages;
  if (type === 'group') {
    visibleMessages = messages.filter(message => message.type === 'group');
  } else {
    if (!participantId || !sessionsById.has(participantId) || participantId === req.communitySession.participantId) {
      return res.status(400).json({ data: null, error: { code: 'INVALID_RECIPIENT', message: 'Choose an available participant for a direct conversation.' } });
    }
    const members = [req.communitySession.participantId, participantId];
    visibleMessages = messages.filter(message =>
      message.type === 'direct' &&
      members.includes(message.senderId) &&
      members.includes(message.recipientId)
    );
  }

  const lang = getLang(req);
  res.json({
    data: {
      messages: visibleMessages.slice(-100).map(message => ({
        messageId: message.messageId,
        type: message.type,
        text: message.text,
        senderId: message.senderId,
        senderLabel: message.identityMode === 'name'
          ? message.displayName
          : (ANONYMOUS_LABELS[lang] || ANONYMOUS_LABELS.en),
        createdAt: message.createdAt,
      })),
    },
    error: null,
  });
});

router.post('/messages', async (req, res) => {
  const { type = 'group', participantId, text } = req.body;
  const cleanText = typeof text === 'string' ? text.trim() : '';
  if (!cleanText || cleanText.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: `Message must be between 1 and ${MAX_MESSAGE_LENGTH} characters.` } });
  }
  if (type !== 'group' && type !== 'direct') {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Conversation type must be group or direct.' } });
  }
  if (type === 'direct' && (!participantId || !sessionsById.has(participantId) || participantId === req.communitySession.participantId)) {
    return res.status(400).json({ data: null, error: { code: 'INVALID_RECIPIENT', message: 'Choose an available participant for a direct conversation.' } });
  }

  const now = Date.now();
  req.communitySession.messageTimes = req.communitySession.messageTimes.filter(time => now - time < 60_000);
  if (req.communitySession.messageTimes.length >= 12) {
    return res.status(429).json({ data: null, error: { code: 'RATE_LIMITED', message: 'Please wait a minute before sending more messages.' } });
  }
  req.communitySession.messageTimes.push(now);

  const moderation = await moderateChatMessage(cleanText, getLang(req));
  if (moderation.status !== 'approved') {
    return res.status(200).json({
      data: {
        status: moderation.status,
        moderationNote: moderation.reason,
        moderationEngine: 'Local demo classifier; not a human review service.',
      },
      error: null,
    });
  }

  const session = req.communitySession;
  const message = {
    messageId: crypto.randomBytes(12).toString('hex'),
    type,
    senderId: session.participantId,
    recipientId: type === 'direct' ? participantId : null,
    identityMode: session.identityMode,
    displayName: session.displayName,
    text: cleanText,
    createdAt: new Date().toISOString(),
  };
  messages.push(message);
  if (messages.length > MESSAGE_LIMIT) messages.splice(0, messages.length - MESSAGE_LIMIT);

  res.status(201).json({
    data: {
      status: 'approved',
      message: {
        messageId: message.messageId,
        type: message.type,
        text: message.text,
        senderId: message.senderId,
        senderLabel: message.identityMode === 'name'
          ? message.displayName
          : (ANONYMOUS_LABELS[getLang(req)] || ANONYMOUS_LABELS.en),
        createdAt: message.createdAt,
      },
      moderationEngine: 'Local demo classifier; not a human review service.',
    },
    error: null,
  });
});

module.exports = router;
