const express = require('express');
const router = express.Router();
const db = require('../db/database');
const authMiddleware = require('../middleware/auth');

// ── SCORING WEIGHTS ──────────────────────────────────────────
const WEIGHTS = {
  genreMatch:       0.35,  // % of preferred genres the anime covers
  ratingSimilarity: 0.30,  // how close anime rating is to user's avg rating given
  characterAffinity: 0.25, // user has favorited characters from this anime
  noveltyBonus:     0.10,  // anime is NOT already in user's watchlist
};

// GET /api/recommendations
router.get('/', authMiddleware, (req, res) => {
  try {
    const userId = req.user.id;

    // ── 1. Gather user data ──────────────────────────────────

    // Survey / preferred genres
    const survey = db.prepare('SELECT genres FROM survey_results WHERE user_id = ?').get(userId);
    const preferredGenres = survey ? JSON.parse(survey.genres || '[]') : [];

    // User's average rating (what they tend to like)
    const ratingStats = db.prepare(
      'SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE user_id = ?'
    ).get(userId);
    const userAvgRating = ratingStats.avg || 7.5; // default if no reviews yet

    // Anime user has already rated (extract their rated genre preferences)
    const userReviews = db.prepare(`
      SELECT r.rating, a.genres FROM reviews r
      JOIN anime a ON r.anime_id = a.id
      WHERE r.user_id = ? AND r.rating >= 7
    `).all(userId);

    // Build bonus genres from highly-rated shows
    const highRatedGenres = new Set(preferredGenres);
    for (const review of userReviews) {
      const genres = JSON.parse(review.genres || '[]');
      for (const g of genres) highRatedGenres.add(g);
    }
    const allPreferredGenres = [...highRatedGenres];

    // User's watchlist anime IDs (to exclude + novelty penalty)
    const watchlistRows = db.prepare(
      'SELECT anime_id, status FROM watchlist WHERE user_id = ?'
    ).all(userId);
    const watchlistIds     = new Set(watchlistRows.map(w => w.anime_id));
    const completedIds     = new Set(
      watchlistRows.filter(w => w.status === 'completed').map(w => w.anime_id)
    );

    // User's reviewed anime IDs (already seen)
    const reviewedIds = new Set(
      db.prepare('SELECT anime_id FROM reviews WHERE user_id = ?').all(userId).map(r => r.anime_id)
    );

    // User's favorite character anime IDs
    const favCharRows = db.prepare(`
      SELECT DISTINCT c.anime_id FROM favorite_characters fc
      JOIN characters c ON fc.character_id = c.id
      WHERE fc.user_id = ?
    `).all(userId);
    const favCharAnimeIds = new Set(favCharRows.map(r => r.anime_id));

    // Anime IDs excluded from recommendations (completed or reviewed)
    const excludedIds = new Set([...completedIds, ...reviewedIds]);

    // ── 2. Fetch all candidate anime ────────────────────────

    const allAnime = db.prepare('SELECT * FROM anime').all();
    const candidates = allAnime.filter(a => !excludedIds.has(a.id));

    if (candidates.length === 0) {
      return res.json({
        recommendations: [],
        meta: { message: 'You have seen everything! Add more anime to explore.', userAvgRating, preferredGenres }
      });
    }

    // ── 3. Score each candidate ──────────────────────────────

    const MAX_RATING = 10;

    const scored = candidates.map(anime => {
      const animeGenres = JSON.parse(anime.genres || '[]');

      // Signal 1: Genre match score (0–1)
      // How many of the user's preferred genres does this anime cover?
      let genreScore = 0;
      if (allPreferredGenres.length > 0) {
        const matches = animeGenres.filter(g => allPreferredGenres.includes(g)).length;
        // Normalize: more overlap = higher score, cap at 1
        genreScore = Math.min(matches / Math.max(allPreferredGenres.length, 1), 1);
        // Bonus: perfect genre match (all anime genres match)
        if (animeGenres.length > 0 && animeGenres.every(g => allPreferredGenres.includes(g))) {
          genreScore = Math.min(genreScore + 0.2, 1);
        }
      } else {
        // No survey: fall back to raw popularity
        genreScore = anime.avg_rating / MAX_RATING;
      }

      // Signal 2: Rating similarity score (0–1)
      // How close is the anime's avg_rating to what the user tends to enjoy?
      const ratingDiff = Math.abs((anime.avg_rating || 0) - userAvgRating);
      // Perfect score if diff=0, drops linearly, floors at 0 when diff >= 4
      const ratingSimilarityScore = Math.max(0, 1 - (ratingDiff / 4));

      // Boost highly-rated anime for users with no review history
      const popularityBoost = ratingStats.cnt === 0 ? (anime.avg_rating / MAX_RATING) * 0.3 : 0;

      // Signal 3: Character affinity score (0 or 1, binary)
      const characterAffinityScore = favCharAnimeIds.has(anime.id) ? 1 : 0;

      // Signal 4: Novelty bonus (not in watchlist at all = fresher discovery)
      const noveltyScore = watchlistIds.has(anime.id) ? 0 : 1;

      // ── Weighted sum ──────────────────────────────────────
      const totalScore =
        (genreScore             * WEIGHTS.genreMatch)        +
        ((ratingSimilarityScore + popularityBoost) * WEIGHTS.ratingSimilarity) +
        (characterAffinityScore * WEIGHTS.characterAffinity) +
        (noveltyScore           * WEIGHTS.noveltyBonus);

      // Build explanation tags for the UI
      const reasons = [];
      if (genreScore > 0.4)             reasons.push('Genre match');
      if (ratingSimilarityScore > 0.7)  reasons.push('Matches your taste');
      if (characterAffinityScore === 1) reasons.push('Favourite characters');
      if (noveltyScore === 1)           reasons.push('New discovery');
      if (anime.avg_rating >= 9.0)      reasons.push('Critically acclaimed');

      return {
        ...anime,
        genres: animeGenres,
        score: Math.round(totalScore * 100) / 100,
        scoreBreakdown: {
          genre:     Math.round(genreScore * 100),
          rating:    Math.round(ratingSimilarityScore * 100),
          character: characterAffinityScore * 100,
          novelty:   noveltyScore * 100,
        },
        reasons,
        inWatchlist: watchlistIds.has(anime.id),
      };
    });

    // ── 4. Sort by score desc, take top 12 ──────────────────
    const recommendations = scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    // ── 5. Meta for UI ────────────────────────────────────────
    const meta = {
      userAvgRating: Math.round(userAvgRating * 10) / 10,
      preferredGenres: allPreferredGenres.slice(0, 6),
      totalCandidates: candidates.length,
      hasReviews: ratingStats.cnt > 0,
      hasFavChars: favCharAnimeIds.size > 0,
    };

    res.json({ recommendations, meta });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate recommendations.' });
  }
});

module.exports = router;
