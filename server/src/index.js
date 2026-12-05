require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const learnRoutes = require('./routes/learn');
const relationshipCheckRoutes = require('./routes/relationshipCheck');
const hervoiceRoutes = require('./routes/hervoice');
const parentChildRoutes = require('./routes/parentChild');
const safetyToolkitRoutes = require('./routes/safetyToolkit');
const getHelpRoutes = require('./routes/getHelp');
const ttsRoutes = require('./routes/tts');

const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'https://slanchi-2.onrender.com'], credentials: true }));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/learn', learnRoutes);
app.use('/api/v1/relationship-check', relationshipCheckRoutes);
app.use('/api/v1/hervoice', hervoiceRoutes);
app.use('/api/v1/parent-child', parentChildRoutes);
app.use('/api/v1/safety-toolkit', safetyToolkitRoutes);
app.use('/api/v1/get-help', getHelpRoutes);
app.use('/api/v1/tts', ttsRoutes);

app.get('/api/v1/health', (req, res) => {
  res.json({
    data: {
      status: 'ok',
      message: 'Slanchi API is running.',
      aiEnabled: Boolean(process.env.GEMINI_API_KEY),
    },
    error: null,
  });
});

app.use((req, res) => {
  res.status(404).json({ data: null, error: { code: 'NOT_FOUND', message: 'Route not found.' } });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ data: null, error: { code: 'SERVER_ERROR', message: 'An unexpected error occurred.' } });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Slanchi API running on http://localhost:${PORT}`));
