import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Sparkles, RefreshCw, ChevronRight, Bookmark, BookOpen, Heart, Zap } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

// Icon map for reason tags
const REASON_ICONS = {
  'Genre match':        <Sparkles size={11} />,
  'Matches your taste': <Star size={11} />,
  'Favourite characters': <Heart size={11} />,
  'New discovery':      <Zap size={11} />,
  'Critically acclaimed': <Star size={11} />,
};

// Score bar — shows a single signal's contribution
const ScoreBar = ({ label, value, color }) => (
  <div className="flex items-center gap-2">
    <span className="text-text-muted text-xs font-body w-16 flex-shrink-0">{label}</span>
    <div className="flex-1 h-1 bg-surface-600 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${value}%` }}
      />
    </div>
    <span className="text-text-muted text-xs font-mono w-8 text-right">{value}%</span>
  </div>
);

// Individual recommendation card
const RecommendationCard = ({ anime, rank }) => {
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding]     = useState(false);
  const [added, setAdded]       = useState(anime.inWatchlist);

  const handleAddWatchlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    try {
      await api.post('/user/watchlist', { anime_id: anime.id, status: 'plan_to_watch' });
      setAdded(true);
      toast.success(`Added "${anime.title}" to watchlist!`);
    } catch {
      toast.error('Failed to add to watchlist.');
    } finally {
      setAdding(false);
    }
  };

  const scorePercent = Math.round(anime.score * 100);
  const scoreColor =
    scorePercent >= 80 ? 'text-green-400' :
    scorePercent >= 60 ? 'text-yellow-400' : 'text-text-secondary';

  return (
    <div className="card overflow-hidden hover:border-surface-500 transition-all duration-300 group">
      <div className="flex gap-4 p-4">

        {/* Rank number */}
        <div className="flex-shrink-0 w-8 text-center pt-1">
          <span className={`font-display text-xl tracking-wider ${rank <= 3 ? 'text-accent' : 'text-surface-500'}`}>
            {rank <= 3 ? ['①','②','③'][rank-1] : `${rank}`}
          </span>
        </div>

        {/* Cover image */}
        <Link to={`/anime/${anime.id}`} className="flex-shrink-0 w-16 h-24 rounded-lg overflow-hidden bg-surface-700">
          {anime.cover_image && (
            <img
              src={anime.cover_image}
              alt={anime.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          )}
        </Link>

        {/* Main info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <Link to={`/anime/${anime.id}`}
              className="font-body font-semibold text-text-primary hover:text-accent transition-colors leading-tight line-clamp-2">
              {anime.title}
            </Link>
            {/* Match score badge */}
            <div className="flex-shrink-0 flex flex-col items-center bg-surface-700 rounded-lg px-2 py-1 border border-surface-500">
              <span className={`font-mono font-bold text-sm leading-none ${scoreColor}`}>{scorePercent}%</span>
              <span className="text-text-muted text-xs leading-none mt-0.5">match</span>
            </div>
          </div>

          {/* Genre pills */}
          <div className="flex flex-wrap gap-1 mb-2">
            {anime.genres.slice(0, 3).map(g => (
              <span key={g} className="text-xs px-2 py-0.5 rounded-full bg-surface-700 text-text-muted border border-surface-600">
                {g}
              </span>
            ))}
          </div>

          {/* Reason tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {anime.reasons.map(r => (
              <span key={r}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-accent/10 text-accent border border-accent/25 font-body">
                {REASON_ICONS[r]}
                {r}
              </span>
            ))}
          </div>

          {/* Actions row */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddWatchlist}
              disabled={added || adding}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-body font-medium border transition-all duration-200
                ${added
                  ? 'bg-green-900/30 border-green-700 text-green-400 cursor-default'
                  : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/50 hover:text-text-primary'
                }`}
            >
              {adding
                ? <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                : <Bookmark size={13} />
              }
              {added ? 'In Watchlist' : 'Add to Watchlist'}
            </button>

            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-text-muted hover:text-text-secondary text-xs font-body transition-colors"
            >
              Score breakdown
              <ChevronRight size={13} className={`transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Expandable score breakdown */}
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-surface-700 mt-1 animate-fade-in">
          <div className="bg-surface-900 rounded-xl p-4 space-y-2.5 mt-3">
            <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-3">Signal breakdown</p>
            <ScoreBar label="Genre"     value={anime.scoreBreakdown.genre}     color="bg-purple-500" />
            <ScoreBar label="Rating"    value={anime.scoreBreakdown.rating}    color="bg-teal-500"   />
            <ScoreBar label="Character" value={anime.scoreBreakdown.character} color="bg-yellow-500" />
            <ScoreBar label="Novelty"   value={anime.scoreBreakdown.novelty}   color="bg-orange-500" />
            <div className="pt-2 border-t border-surface-700 flex items-center justify-between">
              <span className="text-text-muted text-xs font-body">Weighted total</span>
              <span className={`font-mono font-bold text-sm ${scoreColor}`}>{scorePercent}% match</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main page component ──────────────────────────────────────────

const RecommendationsPage = () => {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecs = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await api.get('/recommendations');
      setData(res.data);
    } catch {
      toast.error('Failed to load recommendations.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchRecs(); }, []);

  if (loading) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-surface-600 border-t-accent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-text-secondary font-body text-sm">Building your recommendations...</p>
      </div>
    </div>
  );

  const { recommendations = [], meta = {} } = data || {};

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-5xl text-text-primary tracking-widest uppercase mb-2">
              For <span className="text-accent">You</span>
            </h1>
            <p className="text-text-secondary font-body">
              Personalized picks based on your taste — updated as you rate and explore.
            </p>
          </div>
          <button
            onClick={() => fetchRecs(true)}
            disabled={refreshing}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* User taste card */}
        {meta.preferredGenres?.length > 0 && (
          <div className="bg-surface-800 border border-surface-600 rounded-xl p-5 mb-8">
            <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-3">Your taste profile</p>
            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex flex-wrap gap-2">
                {meta.preferredGenres.map(g => (
                  <span key={g} className="badge-accent">{g}</span>
                ))}
              </div>
              {meta.hasReviews && (
                <div className="flex items-center gap-1.5 ml-auto text-text-secondary text-sm font-body">
                  <Star size={13} className="text-yellow-400 fill-yellow-400" />
                  Avg rating you give: <span className="text-text-primary font-semibold">{meta.userAvgRating}/10</span>
                </div>
              )}
            </div>
            {!meta.hasReviews && (
              <p className="text-text-muted text-xs font-body mt-3">
                Rate some anime to sharpen your recommendations. More data = better picks.
              </p>
            )}
          </div>
        )}

        {/* Algorithm callout */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { icon: <BookOpen size={16} className="text-purple-400" />, label: 'Genre match',    desc: '35% weight' },
            { icon: <Star size={16} className="text-teal-400" />,       label: 'Rating fit',     desc: '30% weight' },
            { icon: <Heart size={16} className="text-yellow-400" />,    label: 'Fav characters', desc: '25% weight' },
            { icon: <Zap size={16} className="text-orange-400" />,      label: 'New discovery',  desc: '10% weight' },
          ].map(s => (
            <div key={s.label} className="bg-surface-800 border border-surface-700 rounded-xl p-3 text-center">
              <div className="flex justify-center mb-1">{s.icon}</div>
              <p className="text-text-secondary text-xs font-body font-medium">{s.label}</p>
              <p className="text-text-muted text-xs font-body">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {recommendations.length === 0 ? (
          <div className="text-center py-20 bg-surface-800 border border-surface-600 rounded-2xl">
            <div className="text-5xl mb-4">🎌</div>
            <h3 className="font-display text-2xl text-text-primary uppercase tracking-wide mb-3">
              {meta.message || 'Complete Your Profile'}
            </h3>
            <p className="text-text-secondary font-body mb-6 max-w-md mx-auto">
              Complete the onboarding survey and start rating anime to unlock personalized recommendations.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Link to="/onboarding" className="btn-primary">Set Preferences</Link>
              <Link to="/anime"      className="btn-secondary">Browse Anime</Link>
            </div>
          </div>
        ) : (
          <>
            <p className="text-text-muted text-sm font-body mb-4">
              {recommendations.length} recommendations from {meta.totalCandidates} candidates · Click "Score breakdown" on any card to see why it was picked
            </p>
            <div className="space-y-3">
              {recommendations.map((anime, i) => (
                <RecommendationCard key={anime.id} anime={anime} rank={i + 1} />
              ))}
            </div>

            {/* Prompt to improve recs */}
            <div className="mt-10 bg-surface-800 border border-surface-600 rounded-xl p-6 text-center">
              <p className="font-body font-semibold text-text-primary mb-2">Want better recommendations?</p>
              <p className="text-text-secondary text-sm font-body mb-4">
                Rate more anime, mark shows as completed, and favorite characters to train your profile.
              </p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <Link to="/anime"     className="btn-secondary text-sm">Rate More Anime</Link>
                <Link to="/watchlist" className="btn-ghost text-sm">My Watchlist</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RecommendationsPage;
