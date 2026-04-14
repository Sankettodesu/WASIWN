const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

// Helper: Generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Check existing user
    const existingUser = db.prepare(
      'SELECT id FROM users WHERE email = ? OR username = ?'
    ).get(email, username);

    if (existingUser) {
      return res.status(409).json({ error: 'Username or email already taken.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 12);

    const result = db.prepare(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
    ).run(username, email, hashedPassword);

    const newUser = db.prepare('SELECT id, username, email, level, onboarded FROM users WHERE id = ?')
      .get(result.lastInsertRowid);

    const token = generateToken(newUser);
    res.status(201).json({ token, user: newUser });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = generateToken(user);
    const { password: _, ...userSafe } = user;
    res.json({ token, user: userSafe });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req, res) => {
  try {
    const user = db.prepare(
      'SELECT id, username, email, avatar, bio, level, onboarded, created_at FROM users WHERE id = ?'
    ).get(req.user.id);

    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// PUT /api/auth/profile — Update profile
router.put('/profile', authMiddleware, (req, res) => {
  try {
    const { bio, avatar } = req.body;
    db.prepare('UPDATE users SET bio = ?, avatar = ? WHERE id = ?')
      .run(bio || null, avatar || null, req.user.id);

    const updated = db.prepare(
      'SELECT id, username, email, avatar, bio, level, onboarded FROM users WHERE id = ?'
    ).get(req.user.id);

    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// POST /api/auth/survey — Save onboarding survey
router.post('/survey', authMiddleware, (req, res) => {
  try {
    const { genres, mood, experience } = req.body;

    if (!genres || !mood || !experience) {
      return res.status(400).json({ error: 'All survey fields required.' });
    }

    // Determine user level from experience
    let level = 'Beginner';
    if (experience === 'intermediate') level = 'Intermediate';
    if (experience === 'pro') level = 'Pro';

    // Upsert survey
    const existing = db.prepare('SELECT id FROM survey_results WHERE user_id = ?').get(req.user.id);
    if (existing) {
      db.prepare('UPDATE survey_results SET genres = ?, mood = ?, experience = ? WHERE user_id = ?')
        .run(JSON.stringify(genres), mood, experience, req.user.id);
    } else {
      db.prepare('INSERT INTO survey_results (user_id, genres, mood, experience) VALUES (?, ?, ?, ?)')
        .run(req.user.id, JSON.stringify(genres), mood, experience);
    }

    // Mark user as onboarded and set level
    db.prepare('UPDATE users SET onboarded = 1, level = ? WHERE id = ?').run(level, req.user.id);

    res.json({ message: 'Survey saved.', level });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;