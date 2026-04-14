import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Bookmark, Check, Heart, ChevronLeft, Play, Clock, Calendar, Tv, Users } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';

const WATCHLIST_STATUSES = [
  { value: 'plan_to_watch', label: 'Plan to Watch', icon: Bookmark },
  { value: 'watching',      label: 'Watching',      icon: Play     },
  { value: 'completed',     label: 'Completed',     icon: Check    },
  { value: 'dropped',       label: 'Dropped',       icon: ChevronLeft },
];

const AnimeDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [data, setData]             = useState(null);
  const [userStatus, setUserStatus] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [imgError, setImgError]     = useState(false);

  // Review form state
  const [myRating, setMyRating]     = useState(0);
  const [myReview, setMyReview]     = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Favorite characters
  const [favChars, setFavChars]     = useState(new Set());

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [detailRes, statusRes, favRes] = await Promise.allSettled([
          api.get(`/anime/${id}`),
          isAuthenticated ? api.get(`/anime/${id}/user-status`) : Promise.resolve(null),
          isAuthenticated ? api.get('/user/favorites/characters') : Promise.resolve(null),
        ]);

        if (detailRes.status === 'fulfilled') setData(detailRes.value.data);

        if (statusRes.status === 'fulfilled' && statusRes.value) {
          const s = statusRes.value.data;
          setUserStatus(s);
          if (s.review) {
            setMyRating(s.review.rating);
            setMyReview(s.review.review_text || '');
          }
        }

        if (favRes.status === 'fulfilled' && favRes.value) {
          const ids = new Set(favRes.value.data.favorites.map(f => f.character_id));
          setFavChars(ids);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id, isAuthenticated]);

  const handleWatchlistUpdate = async (status) => {
    if (!isAuthenticated) { toast.error('Please sign in first.'); return; }
    try {
      await api.post('/user/watchlist', { anime_id: parseInt(id), status });
      setUserStatus(prev => ({ ...prev, watchlistEntry: { ...prev?.watchlistEntry, status } }));
      toast.success(`Added to ${status.replace(/_/g, ' ')}`);
    } catch {
      toast.error('Failed to update watchlist.');
    }
  };

  const handleRemoveWatchlist = async () => {
    try {
      await api.delete(`/user/watchlist/${id}`);
      setUserStatus(prev => ({ ...prev, watchlistEntry: null }));
      toast.success('Removed from watchlist.');
    } catch {
      toast.error('Failed to remove.');
    }
  };

  const handleSubmitReview = async () => {
    if (!isAuthenticated) { toast.error('Please sign in to review.'); return; }
    if (!myRating) { toast.error('Please select a rating.'); return; }
    setSubmitting(true);
    try {
      await api.post(`/anime/${id}/reviews`, { rating: myRating, review_text: myReview });
      toast.success('Review saved!');
      setShowReviewForm(false);
      // Refresh data to show updated review
      const res = await api.get(`/anime/${id}`);
      setData(res.data);
    } catch {
      toast.error('Failed to save review.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFav = async (charId) => {
    if (!isAuthenticated) { toast.error('Please sign in first.'); return; }
    try {
      const res = await api.post('/user/favorites/characters', { character_id: charId });
      setFavChars(prev => {
        const next = new Set(prev);
        res.data.favorited ? next.add(charId) : next.delete(charId);
        return next;
      });
      toast.success(res.data.favorited ? '❤️ Added to favorites' : 'Removed from favorites');
    } catch {
      toast.error('Failed to update favorite.');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="w-12 h-12 border-2 border-surface-600 border-t-accent rounded-full animate-spin" />
    </div>
  );

  if (!data) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="text-center">
        <p className="font-display text-3xl text-text-primary uppercase tracking-wide mb-2">Anime Not Found</p>
        <Link to="/anime" className="btn-secondary">← Back to Browse</Link>
      </div>
    </div>
  );

  const { anime, characters, reviews } = data;
  const currentWatchStatus = userStatus?.watchlistEntry?.status;
  const hasReviewed = !!userStatus?.review;
  const ratingBg = (r) => r >= 8 ? 'text-green-400' : r >= 6 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="min-h-screen bg-surface-950">
      {/* Banner */}
      <div className="relative h-72 sm:h-96 overflow-hidden">
        {anime.banner_image && !imgError ? (
          <img
            src={anime.banner_image}
            alt={anime.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface-800 to-surface-900" />
        )}
        {/* Multi-layer overlay for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-surface-950 via-surface-950/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-950/80 to-transparent" />

        {/* Back button */}
        <Link to="/anime"
          className="absolute top-6 left-6 flex items-center gap-2 text-text-secondary hover:text-text-primary
                     bg-black/40 backdrop-blur-sm rounded-lg px-3 py-2 transition-all text-sm font-body">
          <ChevronLeft size={16} /> Browse
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-32 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">

          {/* Cover poster */}
          <div className="flex-shrink-0 w-40 sm:w-52">
            <div className="rounded-xl overflow-hidden border-2 border-surface-600 shadow-card aspect-[3/4] bg-surface-800">
              {anime.cover_image && (
                <img src={anime.cover_image} alt={anime.title} className="w-full h-full object-cover" />
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 pt-4 md:pt-12">
            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-3">
              {anime.genres.map(g => (
                <Link key={g} to={`/anime?genre=${g}`}
                  className="badge-accent hover:bg-accent/30 transition-colors">{g}</Link>
              ))}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl text-text-primary tracking-wide uppercase mb-3">
              {anime.title}
            </h1>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-4 text-text-secondary text-sm font-body mb-4">
              <div className="flex items-center gap-1">
                <Star size={14} className="text-yellow-400 fill-yellow-400" />
                <span className={`font-semibold ${ratingBg(anime.avg_rating)}`}>{anime.avg_rating?.toFixed(1)}</span>
                <span className="text-text-muted">({anime.rating_count?.toLocaleString()} ratings)</span>
              </div>
              {anime.year && (
                <div className="flex items-center gap-1"><Calendar size={14} />{anime.year}</div>
              )}
              {anime.episodes && (
                <div className="flex items-center gap-1"><Clock size={14} />{anime.episodes} Episodes</div>
              )}
              {anime.studio && (
                <div className="flex items-center gap-1"><Tv size={14} />{anime.studio}</div>
              )}
              <span className={`px-2 py-0.5 rounded-full text-xs border ${
                anime.status === 'Completed' ? 'bg-green-900/30 text-green-400 border-green-800' : 'bg-blue-900/30 text-blue-400 border-blue-800'
              }`}>{anime.status}</span>
            </div>

            {/* Description */}
            <p className="text-text-secondary font-body leading-relaxed mb-6 max-w-2xl">{anime.description}</p>

            {/* Watchlist actions */}
            <div className="flex flex-wrap gap-3">
              {WATCHLIST_STATUSES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => currentWatchStatus === value ? handleRemoveWatchlist() : handleWatchlistUpdate(value)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-body font-medium border transition-all duration-200
                    ${currentWatchStatus === value
                      ? 'bg-accent border-accent text-white shadow-accent'
                      : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/50 hover:text-text-primary'
                    }`}
                >
                  <Icon size={15} />
                  {currentWatchStatus === value ? `✓ ${label}` : label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Characters section */}
        {characters.length > 0 && (
          <section className="mt-14">
            <h2 className="section-title mb-6 flex items-center gap-3">
              <Users size={24} className="text-accent" /> Characters
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {characters.map(char => (
                <div key={char.id} className="card p-4 text-center group relative">
                  <div className="relative w-16 h-16 mx-auto mb-3">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-surface-700 border-2 border-surface-500 group-hover:border-accent/50 transition-colors">
                      {char.image ? (
                        <img src={char.image} alt={char.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Users size={20} className="text-surface-500" />
                        </div>
                      )}
                    </div>
                    {/* Fav button */}
                    <button
                      onClick={() => handleToggleFav(char.id)}
                      className={`absolute -top-1 -right-1 w-6 h-6 rounded-full border flex items-center justify-center
                                  transition-all duration-200 ${
                        favChars.has(char.id)
                          ? 'bg-accent border-accent'
                          : 'bg-surface-800 border-surface-500 hover:border-accent/50'
                      }`}
                    >
                      <Heart size={11} className={favChars.has(char.id) ? 'text-white fill-white' : 'text-text-muted'} />
                    </button>
                  </div>
                  <p className="font-body font-semibold text-text-primary text-sm leading-tight mb-1">{char.name}</p>
                  <span className={`text-xs font-body px-2 py-0.5 rounded-full ${
                    char.role === 'Main' ? 'bg-accent/10 text-accent border border-accent/20' : 'bg-surface-700 text-text-muted'
                  }`}>{char.role}</span>
                  {char.description && (
                    <p className="text-text-muted text-xs mt-2 leading-relaxed line-clamp-2">{char.description}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Reviews section */}
        <section className="mt-14 mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="section-title flex items-center gap-3">
              <Star size={24} className="text-accent" /> Reviews
            </h2>
            {isAuthenticated && (
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="btn-primary text-sm px-4 py-2"
              >
                {hasReviewed ? 'Edit My Review' : '+ Add Review'}
              </button>
            )}
          </div>

          {/* Review form */}
          {showReviewForm && isAuthenticated && (
            <div className="card p-6 mb-6 animate-slide-up border-accent/30">
              <h3 className="font-body font-semibold text-text-primary mb-4">
                {hasReviewed ? 'Update Your Review' : 'Write a Review'}
              </h3>

              <div className="mb-4">
                <label className="block text-text-secondary text-sm font-body mb-2">Your Rating</label>
                <StarRating value={myRating} onChange={setMyRating} size={22} />
              </div>

              <div className="mb-4">
                <label className="block text-text-secondary text-sm font-body mb-2">Review (optional)</label>
                <textarea
                  value={myReview}
                  onChange={e => setMyReview(e.target.value)}
                  placeholder="Share your thoughts about this anime..."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleSubmitReview}
                  disabled={!myRating || submitting}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting
                    ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <Check size={16} />
                  }
                  {hasReviewed ? 'Update Review' : 'Submit Review'}
                </button>
                <button onClick={() => setShowReviewForm(false)} className="btn-ghost">Cancel</button>
              </div>
            </div>
          )}

          {/* Reviews list */}
          {reviews.length === 0 ? (
            <div className="text-center py-12 bg-surface-800 rounded-xl border border-surface-600">
              <p className="text-4xl mb-3">📝</p>
              <p className="text-text-secondary font-body">No reviews yet. Be the first!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map(r => (
                <div key={r.id} className="card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-accent/20 border border-accent/30 rounded-full flex items-center justify-center">
                        <span className="text-accent text-sm font-semibold">{r.username[0].toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-body font-semibold text-text-primary text-sm">{r.username}</p>
                        <p className="text-text-muted text-xs">{new Date(r.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-surface-700 rounded-lg px-3 py-1.5">
                      <Star size={13} className="text-yellow-400 fill-yellow-400" />
                      <span className={`font-mono font-semibold text-sm ${ratingBg(r.rating)}`}>{r.rating}</span>
                      <span className="text-text-muted text-xs">/10</span>
                    </div>
                  </div>
                  {r.review_text && (
                    <p className="text-text-secondary font-body text-sm leading-relaxed">{r.review_text}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AnimeDetailPage;
