import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Play, Check, Trash2, ChevronDown } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUS_META = {
  plan_to_watch: { label: 'Plan to Watch', color: 'text-blue-400',   bg: 'bg-blue-900/30   border-blue-800' },
  watching:      { label: 'Watching',      color: 'text-yellow-400', bg: 'bg-yellow-900/30 border-yellow-800' },
  completed:     { label: 'Completed',     color: 'text-green-400',  bg: 'bg-green-900/30  border-green-800' },
  dropped:       { label: 'Dropped',       color: 'text-red-400',    bg: 'bg-red-900/30    border-red-800' },
};

const WatchlistPage = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('all');

  useEffect(() => {
    api.get('/user/watchlist')
      .then(res => setWatchlist(res.data.watchlist))
      .catch(() => toast.error('Failed to load watchlist.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (animeId) => {
    try {
      await api.delete(`/user/watchlist/${animeId}`);
      setWatchlist(prev => prev.filter(w => w.anime_id !== animeId));
      toast.success('Removed from watchlist.');
    } catch { toast.error('Failed to remove.'); }
  };

  const handleStatusChange = async (animeId, newStatus) => {
    try {
      await api.post('/user/watchlist', { anime_id: animeId, status: newStatus });
      setWatchlist(prev => prev.map(w => w.anime_id === animeId ? { ...w, status: newStatus } : w));
      toast.success('Status updated.');
    } catch { toast.error('Failed to update.'); }
  };

  const filtered = filter === 'all' ? watchlist : watchlist.filter(w => w.status === filter);

  const counts = watchlist.reduce((acc, w) => {
    acc[w.status] = (acc[w.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-surface-600 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <h1 className="font-display text-5xl text-text-primary tracking-widest uppercase mb-2">
            My <span className="text-accent">Watchlist</span>
          </h1>
          <p className="text-text-secondary font-body">{watchlist.length} anime tracked</p>
        </div>

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: 'all', label: 'All', count: watchlist.length },
            ...Object.entries(STATUS_META).map(([k, v]) => ({ key: k, label: v.label, count: counts[k] || 0 }))
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-body font-medium border transition-all duration-200
                ${filter === key
                  ? 'bg-accent border-accent text-white'
                  : 'bg-surface-700 border-surface-600 text-text-secondary hover:border-accent/40'
                }`}
            >
              {label}
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${filter === key ? 'bg-white/20' : 'bg-surface-600'}`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-surface-800 rounded-xl border border-surface-600">
            <p className="text-5xl mb-4">📚</p>
            <p className="font-display text-2xl text-text-primary uppercase tracking-wide mb-2">
              {filter === 'all' ? 'Watchlist Empty' : `No ${STATUS_META[filter]?.label} anime`}
            </p>
            <p className="text-text-secondary font-body mb-6">
              {filter === 'all' ? 'Start adding anime to track your progress.' : 'Nothing here yet.'}
            </p>
            <Link to="/anime" className="btn-primary">Browse Anime</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(item => {
              const meta = STATUS_META[item.status];
              return (
                <div key={item.id} className="card p-4 flex items-center gap-4 hover:border-surface-500 transition-all">
                  {/* Cover */}
                  <Link to={`/anime/${item.anime_id}`} className="flex-shrink-0 w-14 h-20 rounded-lg overflow-hidden bg-surface-700">
                    {item.cover_image && (
                      <img src={item.cover_image} alt={item.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    )}
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/anime/${item.anime_id}`}
                      className="font-body font-semibold text-text-primary hover:text-accent transition-colors block truncate mb-1">
                      {item.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted font-body">
                      <span>{item.year}</span>
                      <span>·</span>
                      <span>{item.episodes} eps</span>
                      <span>·</span>
                      <span className="text-yellow-400">★ {item.avg_rating?.toFixed(1)}</span>
                    </div>
                  </div>

                  {/* Status selector */}
                  <div className="relative flex-shrink-0">
                    <div className="relative">
                      <select
                        value={item.status}
                        onChange={e => handleStatusChange(item.anime_id, e.target.value)}
                        className={`appearance-none pl-3 pr-8 py-2 rounded-lg text-xs font-body font-medium border cursor-pointer
                                    bg-surface-800 focus:outline-none focus:ring-1 focus:ring-accent/30 ${meta.bg} ${meta.color}`}
                      >
                        {Object.entries(STATUS_META).map(([v, m]) => (
                          <option key={v} value={v}>{m.label}</option>
                        ))}
                      </select>
                      <ChevronDown size={12} className={`absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none ${meta.color}`} />
                    </div>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => handleRemove(item.anime_id)}
                    className="flex-shrink-0 p-2 rounded-lg text-text-muted hover:text-red-400 hover:bg-red-900/20 transition-all"
                    title="Remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchlistPage;
