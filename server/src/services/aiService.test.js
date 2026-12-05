const assert = require('node:assert/strict');
const test = require('node:test');
const { moderateCommentWithAI, moderateStoryForPrototype } = require('./aiService');

test('blocks explicit profanity in stories, including quoted wording', () => {
  const result = moderateStoryForPrototype('My partner said fuck to me.');

  assert.equal(result.status, 'blocked');
  assert.equal(result.category, 'Profanity');
});

test('does not match profanity as part of another word', () => {
  assert.equal(moderateStoryForPrototype('The firetruck arrived.').status, 'approved');
});

test('blocks explicit profanity in comments before any external AI call', async () => {
  const originalApiKey = process.env.GEMINI_API_KEY;
  const originalFetch = global.fetch;
  process.env.GEMINI_API_KEY = 'test-key';
  global.fetch = async () => {
    throw new Error('External moderation should not be called for blocked profanity.');
  };

  try {
    const result = await moderateCommentWithAI('FUCK!', 'en');

    assert.equal(result.status, 'blocked');
    assert.equal(result.category, 'Profanity');
  } finally {
    if (originalApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalApiKey;
    global.fetch = originalFetch;
  }
});
