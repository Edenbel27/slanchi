const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { users } = require('../data/store');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res) => {
  const { email, password, displayName } = req.body;
  if (!email || !password) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' } });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ data: null, error: { code: 'INVALID_EMAIL', message: 'Please enter a valid email address.' } });
  }
  if (password.length < 8) {
    return res.status(400).json({ data: null, error: { code: 'WEAK_PASSWORD', message: 'Password must be at least 8 characters.' } });
  }
  if (users.find(u => u.email === email.toLowerCase())) {
    return res.status(422).json({ data: null, error: { code: 'EMAIL_TAKEN', message: 'An account with this email already exists.' } });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const userId = `usr_${Date.now()}`;
  const user = {
    userId,
    email: email.toLowerCase(),
    passwordHash,
    displayName: displayName || null,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  res.status(201).json({
    data: { userId: user.userId, email: user.email, displayName: user.displayName, createdAt: user.createdAt },
    error: null,
  });
});

// POST /auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ data: null, error: { code: 'VALIDATION_ERROR', message: 'Email and password are required.' } });
  }
  const user = users.find(u => u.email === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ data: null, error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' } });
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ data: null, error: { code: 'INVALID_CREDENTIALS', message: 'Incorrect email or password.' } });
  }
  const token = jwt.sign({ userId: user.userId, email: user.email }, process.env.JWT_SECRET, { expiresIn: '24h' });
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  res.json({
    data: { token, expiresAt, userId: user.userId, email: user.email, displayName: user.displayName },
    error: null,
  });
});

// POST /auth/logout
router.post('/logout', authMiddleware, (req, res) => {
  res.json({ data: { message: 'Logged out successfully.' }, error: null });
});

// GET /auth/me
router.get('/me', authMiddleware, (req, res) => {
  const user = users.find(u => u.userId === req.user.userId);
  if (!user) return res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'User not found.' } });
  res.json({
    data: { userId: user.userId, email: user.email, displayName: user.displayName, createdAt: user.createdAt },
    error: null,
  });
});

module.exports = router;
