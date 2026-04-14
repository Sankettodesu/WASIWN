import React, { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import AnimeCard from '../components/AnimeCard';
import api from '../api/axios';

const GENRES = ['Action','Adventure','Romance','Comedy','Drama','Horror','Sci-Fi','Fantasy','Slice of Life','Supernatural','Mystery','Sports'];
const SORT_OPTIONS = [
  { value: 'avg_rating', label: 'Top Rated'  },
  { value: 'year',       label: 'Newest'      },
  { value: 'title',      label: 'A–Z'         },
  { value: 'rating_count', label: 'Most Popular' },
];

const AnimePage = () => {
  const [anime, setAnime]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [genre, setGenre]           = useState('');
  const [sort, setSort]             = useState('avg_rating');
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const fetchAnime = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort, order: sort === 'title' ? 'ASC' : 'DESC', page, limit: 16 };
      if (search) params.search = search;
      if (genre)  params.genre  = genre;
      const res = await api.get('/anime', { params });
      setAnime(res.data.anime);
      setTotalPages(res.data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, genre, sort, page]);

  useEffect(() => {
    const timer = setTimeout(fetchAnime, 300);
    return () => clearTimeout(timer);
  }, [fetchAnime]);

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [search, genre, sort]);

  const clearFilters = () => { setSearch(''); setGenre(''); setSort('avg_rating'); setPage(1); };
  const hasFilters = search || genre || sort !== 'avg_rating';

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-5xl text-text-primary tracking-widest uppercase mb-2">
            Browse <span className="text-accent">Anime</span>
          </h1>
          <p className="text-text-secondary font-body">Discover your next favourite show.</p>
        </div>

        {/* Search + Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              placeholder="Search anime or studio..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                <X size={16} />
              </button>
            )}
          </div>

          {/* Sort */}
          <div className="relative min-w-[160px]">
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="input-field pr-9 appearance-none cursor-pointer"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 whitespace-nowrap ${showFilters ? 'border-accent/50 text-accent' : ''}`}
          >
            <SlidersHorizontal size={16} /> Genres
          </button>
        </div>

        {/* Genre pills */}
        {showFilters && (
          <div className="bg-surface-800 border border-surface-600 rounded-xl p-4 mb-6 animate-slide-up">
            <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-3">Filter by Genre</p>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(g => (
                <button
                  key={g}
                  onClick={() => setGenre(genre === g ? '' : g)}
                  className={`px-3 py-1.5 rounded-full text-sm font-body border transition-all duration-200
                    ${genre === g
                      ? 'bg-accent border-accent text-white'
                      : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/40 hover:text-text-primary'
                    }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active filters */}
        {hasFilters && (
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <span className="text-text-muted text-sm font-body">Active:</span>
            {genre && (
              <span className="badge-accent flex items-center gap-1">
                {genre}
                <button onClick={() => setGenre('')}><X size={12} /></button>
              </span>
            )}
            {search && (
              <span className="badge-accent flex items-center gap-1">
                "{search}"
                <button onClick={() => setSearch('')}><X size={12} /></button>
              </span>
            )}
            <button onClick={clearFilters} className="text-text-muted text-xs hover:text-accent transition-colors underline">
              Clear all
            </button>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-surface-800 border border-surface-600 animate-pulse">
                <div className="aspect-[3/4] bg-surface-700 rounded-t-xl" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-surface-700 rounded w-3/4" />
                  <div className="h-3 bg-surface-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : anime.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display text-2xl text-text-primary tracking-wide uppercase mb-2">No Results</h3>
            <p className="text-text-secondary font-body">Try different search terms or filters.</p>
            <button onClick={clearFilters} className="btn-secondary mt-4">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {anime.map(a => <AnimeCard key={a.id} anime={a} />)}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
            >
              ← Prev
            </button>
            <div className="flex gap-1">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200
                      ${page === p
                        ? 'bg-accent text-white shadow-accent'
                        : 'bg-surface-700 text-text-secondary hover:bg-surface-600'
                      }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimePage;
