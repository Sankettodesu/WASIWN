const express = require('express');
const router = express.Router();
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

// All user routes require auth
router.use(authMiddleware);

// ── WATCHLIST ──────────────────────────────────────────────

// GET /api/user/watchlist
router.get('/watchlist', (req, res) => {
  try {
    const items = db.prepare(`
      SELECT w.*, a.title, a.cover_image, a.genres, a.avg_rating, a.episodes, a.status, a.year
      FROM watchlist w JOIN anime a ON w.anime_id = a.id
      WHERE w.user_id = ?
      ORDER BY w.added_at DESC
    `).all(req.user.id);

    const parsed = items.map(i => ({ ...i, genres: JSON.parse(i.genres || '[]') }));
    res.json({ watchlist: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch watchlist.' });
  }
});

// POST /api/user/watchlist — add or update status
router.post('/watchlist', (req, res) => {
  try {
    const { anime_id, status = 'plan_to_watch' } = req.body;
    const validStatuses = ['plan_to_watch', 'watching', 'completed', 'dropped'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const existing = db.prepare('SELECT id FROM watchlist WHERE user_id = ? AND anime_id = ?').get(req.user.id, anime_id);
    if (existing) {
      db.prepare('UPDATE watchlist SET status = ? WHERE id = ?').run(status, existing.id);
    } else {
      db.prepare('INSERT INTO watchlist (user_id, anime_id, status) VALUES (?, ?, ?)').run(req.user.id, anime_id, status);
    }
    res.json({ message: 'Watchlist updated.', status });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update watchlist.' });
  }
});

// DELETE /api/user/watchlist/:anime_id
router.delete('/watchlist/:anime_id', (req, res) => {
  try {
    db.prepare('DELETE FROM watchlist WHERE user_id = ? AND anime_id = ?').run(req.user.id, req.params.anime_id);
    res.json({ message: 'Removed from watchlist.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from watchlist.' });
  }
});

// ── FAVORITE CHARACTERS ───────────────────────────────────

// GET /api/user/favorites/characters
router.get('/favorites/characters', (req, res) => {
  try {
    const favs = db.prepare(`
      SELECT fc.*, c.name, c.image, c.role, c.description, a.title as anime_title, a.id as anime_id
      FROM favorite_characters fc
      JOIN characters c ON fc.character_id = c.id
      JOIN anime a ON c.anime_id = a.id
      WHERE fc.user_id = ?
    `).all(req.user.id);
    res.json({ favorites: favs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch favorites.' });
  }
});

// POST /api/user/favorites/characters
router.post('/favorites/characters', (req, res) => {
  try {
    const { character_id } = req.body;
    const existing = db.prepare('SELECT id FROM favorite_characters WHERE user_id = ? AND character_id = ?').get(req.user.id, character_id);
    if (existing) {
      db.prepare('DELETE FROM favorite_characters WHERE id = ?').run(existing.id);
      return res.json({ message: 'Removed from favorites.', favorited: false });
    }
    db.prepare('INSERT INTO favorite_characters (user_id, character_id) VALUES (?, ?)').run(req.user.id, character_id);
    res.json({ message: 'Added to favorites.', favorited: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle favorite.' });
  }
});

// GET /api/user/profile — full profile with stats
router.get('/profile', (req, res) => {
  try {
    const user = db.prepare(
      'SELECT id, username, email, avatar, bio, level, onboarded, created_at FROM users WHERE id = ?'
    ).get(req.user.id);

    const survey = db.prepare('SELECT * FROM survey_results WHERE user_id = ?').get(req.user.id);
    const watchlistCount = db.prepare('SELECT COUNT(*) as count FROM watchlist WHERE user_id = ?').get(req.user.id).count;
    const completedCount = db.prepare("SELECT COUNT(*) as count FROM watchlist WHERE user_id = ? AND status = 'completed'").get(req.user.id).count;
    const reviewCount    = db.prepare('SELECT COUNT(*) as count FROM reviews WHERE user_id = ?').get(req.user.id).count;
    const avgGiven       = db.prepare('SELECT AVG(rating) as avg FROM reviews WHERE user_id = ?').get(req.user.id).avg;
    const favCharCount   = db.prepare('SELECT COUNT(*) as count FROM favorite_characters WHERE user_id = ?').get(req.user.id).count;

    const recentWatchlist = db.prepare(`
      SELECT w.status, a.title, a.cover_image, a.id as anime_id
      FROM watchlist w JOIN anime a ON w.anime_id = a.id
      WHERE w.user_id = ? ORDER BY w.added_at DESC LIMIT 6
    `).all(req.user.id);

    res.json({
      user,
      survey: survey ? { ...survey, genres: JSON.parse(survey.genres || '[]') } : null,
      stats: {
        watchlistCount,
        completedCount,
        reviewCount,
        avgRating: avgGiven ? Math.round(avgGiven * 10) / 10 : null,
        favCharCount,
      },
      recentWatchlist,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
});

module.exports = router;
