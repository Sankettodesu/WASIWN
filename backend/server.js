require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db/database');

const authRoutes           = require('./routes/auth');
const animeRoutes          = require('./routes/anime');
const userRoutes           = require('./routes/user');
const recommendationRoutes = require('./routes/recommendations');
const merchRoutes          = require('./routes/merch');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',            authRoutes);
app.use('/api/anime',           animeRoutes);
app.use('/api/user',            userRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/merch',           merchRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'AnimeVerse API running', timestamp: new Date().toISOString() });
});

app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => console.log(`🚀 AnimeVerse backend running on http://localhost:${PORT}`));
