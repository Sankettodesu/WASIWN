const express = require('express');
const router = express.Router();
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

// GET /api/anime — list with filters
router.get('/', (req, res) => {
  try {
    const { genre, search, sort = 'avg_rating', order = 'DESC', page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = 'SELECT * FROM anime WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (title LIKE ? OR studio LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (genre) {
      query += ' AND genres LIKE ?';
      params.push(`%${genre}%`);
    }

    const allowed = ['avg_rating', 'year', 'title', 'rating_count'];
    const sortCol = allowed.includes(sort) ? sort : 'avg_rating';
    const sortDir = order === 'ASC' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortCol} ${sortDir} LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const anime = db.prepare(query).all(...params);
    const total = db.prepare('SELECT COUNT(*) as count FROM anime').get().count;

    // Parse genres JSON for each anime
    const parsed = anime.map(a => ({ ...a, genres: JSON.parse(a.genres || '[]') }));
    res.json({ anime: parsed, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch anime.' });
  }
});

// GET /api/anime/:id — single anime with user context
router.get('/:id', (req, res) => {
  try {
    const anime = db.prepare('SELECT * FROM anime WHERE id = ?').get(req.params.id);
    if (!anime) return res.status(404).json({ error: 'Anime not found.' });

    const characters = db.prepare('SELECT * FROM characters WHERE anime_id = ?').all(req.params.id);

    // Top reviews with username
    const reviews = db.prepare(`
      SELECT r.*, u.username FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.anime_id = ? ORDER BY r.created_at DESC LIMIT 20
    `).all(req.params.id);

    res.json({
      anime: { ...anime, genres: JSON.parse(anime.genres || '[]') },
      characters,
      reviews,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch anime details.' });
  }
});

// POST /api/anime/:id/reviews — add/update review (auth required)
router.post('/:id/reviews', authMiddleware, (req, res) => {
  try {
    const { rating, review_text } = req.body;
    const animeId = parseInt(req.params.id);

    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ error: 'Rating must be between 1 and 10.' });
    }

    const anime = db.prepare('SELECT id FROM anime WHERE id = ?').get(animeId);
    if (!anime) return res.status(404).json({ error: 'Anime not found.' });

    // Upsert review
    const existing = db.prepare('SELECT id FROM reviews WHERE user_id = ? AND anime_id = ?').get(req.user.id, animeId);
    if (existing) {
      db.prepare('UPDATE reviews SET rating = ?, review_text = ? WHERE id = ?')
        .run(rating, review_text || null, existing.id);
    } else {
      db.prepare('INSERT INTO reviews (user_id, anime_id, rating, review_text) VALUES (?, ?, ?, ?)')
        .run(req.user.id, animeId, rating, review_text || null);
    }

    // Recalculate avg rating
    const stats = db.prepare('SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE anime_id = ?').get(animeId);
    db.prepare('UPDATE anime SET avg_rating = ?, rating_count = ? WHERE id = ?')
      .run(Math.round(stats.avg * 10) / 10, stats.cnt, animeId);

    res.json({ message: 'Review saved.', avg_rating: stats.avg });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save review.' });
  }
});

// GET /api/anime/:id/user-status — watchlist + rating for logged-in user
router.get('/:id/user-status', authMiddleware, (req, res) => {
  try {
    const animeId = parseInt(req.params.id);
    const watchlistEntry = db.prepare('SELECT * FROM watchlist WHERE user_id = ? AND anime_id = ?').get(req.user.id, animeId);
    const review = db.prepare('SELECT rating, review_text FROM reviews WHERE user_id = ? AND anime_id = ?').get(req.user.id, animeId);
    res.json({ watchlistEntry: watchlistEntry || null, review: review || null });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user status.' });
  }
});

module.exports = router;
