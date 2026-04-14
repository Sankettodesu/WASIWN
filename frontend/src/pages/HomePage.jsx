import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Star, Tv, ShoppingBag, Bookmark, TrendingUp, ChevronRight, Play } from 'lucide-react';
import api from '../api/axios';
import AnimeCard from '../components/AnimeCard';

// ── Featured hero anime (top-rated) ─────────────────────────
const HeroBanner = ({ anime }) => {
  if (!anime) return null;
  const genres = anime.genres || [];

  return (
    <div className="relative h-[70vh] min-h-[520px] overflow-hidden flex items-end">
      {/* Banner bg */}
      {anime.banner_image && (
        <img
          src={anime.banner_image}
          alt={anime.title}
          className="absolute inset-0 w-full h-full object-cover scale-105"
          onError={e => { e.target.style.display = 'none'; }}
        />
      )}
      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-surface-950 via-surface-950/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-surface-950/90 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-16 w-full">
        <div className="max-w-xl">
          <div className="flex flex-wrap gap-2 mb-4">
            {genres.slice(0, 3).map(g => (
              <span key={g} className="badge-accent text-xs">{g}</span>
            ))}
          </div>
          <h2 className="font-display text-5xl sm:text-6xl text-white tracking-widest uppercase leading-none mb-4 drop-shadow-lg">
            {anime.title}
          </h2>
          <p className="text-white/70 font-body text-base leading-relaxed mb-6 line-clamp-2">
            {anime.description}
          </p>
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center gap-1.5">
              <Star size={16} className="text-yellow-400 fill-yellow-400" />
              <span className="text-white font-mono font-bold">{anime.avg_rating?.toFixed(1)}</span>
            </div>
            <span className="text-white/40">·</span>
            <span className="text-white/60 font-body text-sm">{anime.studio}</span>
            <span className="text-white/40">·</span>
            <span className="text-white/60 font-body text-sm">{anime.year}</span>
          </div>
          <div className="flex gap-3">
            <Link to={`/anime/${anime.id}`}
              className="flex items-center gap-2 bg-white text-surface-950 font-body font-semibold
                         px-6 py-3 rounded-lg hover:bg-white/90 transition-all duration-200 active:scale-95">
              <Play size={18} className="fill-surface-950" /> Watch Now
            </Link>
            <Link to="/anime"
              className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white
                         font-body font-medium px-6 py-3 rounded-lg hover:bg-white/20 transition-all duration-200">
              Browse All
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Section header with "View all" link ──────────────────────
const SectionHeader = ({ title, accent, linkTo, linkLabel = 'View All' }) => (
  <div className="flex items-center justify-between mb-6">
    <h2 className="font-display text-3xl tracking-widest uppercase text-text-primary">
      {title} <span className="text-accent">{accent}</span>
    </h2>
    {linkTo && (
      <Link to={linkTo}
        className="flex items-center gap-1 text-text-secondary hover:text-accent text-sm font-body transition-colors">
        {linkLabel} <ChevronRight size={14} />
      </Link>
    )}
  </div>
);

// ── Horizontal scroll row for anime cards ────────────────────
const AnimeRow = ({ anime, loading }) => {
  if (loading) return (
    <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex-shrink-0 w-40 rounded-xl bg-surface-800 border border-surface-700 animate-pulse">
          <div className="w-40 h-56 bg-surface-700 rounded-t-xl" />
          <div className="p-3 space-y-2">
            <div className="h-3 bg-surface-700 rounded w-3/4" />
            <div className="h-3 bg-surface-700 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex gap-4 overflow-x-auto pb-2"
         style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      {anime.map(a => (
        <div key={a.id} className="flex-shrink-0 w-40">
          <AnimeCard anime={a} showStatus={false} />
        </div>
      ))}
    </div>
  );
};

// ── Feature cards ────────────────────────────────────────────
const FEATURES = [
  {
    icon: <TrendingUp size={22} className="text-accent" />,
    title: 'Smart Picks',
    desc: 'Recommendations built from your ratings, genres, and favourite characters — no AI, pure logic.',
  },
  {
    icon: <Bookmark size={22} className="text-accent" />,
    title: 'Track Everything',
    desc: 'Watchlist statuses, ratings, and reviews all in one clean dashboard.',
  },
  {
    icon: <ShoppingBag size={22} className="text-accent" />,
    title: 'Merch Store',
    desc: 'Figures, posters, clothing — all tied to the anime and characters you love.',
  },
  {
    icon: <Tv size={22} className="text-accent" />,
    title: 'Level Up',
    desc: 'Beginner → Intermediate → Pro. Your profile grows as your watchlist does.',
  },
];

// ── Main HomePage ────────────────────────────────────────────
const HomePage = () => {
  const { isAuthenticated, user } = useAuth();

  const [topAnime, setTopAnime]       = useState([]);
  const [newAnime, setNewAnime]       = useState([]);
  const [featuredAnime, setFeatured]  = useState(null);
  const [loadingTop, setLoadingTop]   = useState(true);
  const [loadingNew, setLoadingNew]   = useState(true);

  useEffect(() => {
    // Top rated
    api.get('/anime', { params: { sort: 'avg_rating', order: 'DESC', limit: 8 } })
      .then(res => {
        const list = res.data.anime;
        setTopAnime(list);
        // Pick a random top-3 for hero
        setFeatured(list[Math.floor(Math.random() * Math.min(3, list.length))]);
      })
      .finally(() => setLoadingTop(false));

    // Newest
    api.get('/anime', { params: { sort: 'year', order: 'DESC', limit: 8 } })
      .then(res => setNewAnime(res.data.anime))
      .finally(() => setLoadingNew(false));
  }, []);

  return (
    <div className="min-h-screen">

      {/* ── Hero ── */}
      {!loadingTop && featuredAnime ? (
        <HeroBanner anime={featuredAnime} />
      ) : (
        /* Fallback hero when loading or no banner */
        <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-hero-gradient" />
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/8 rounded-full blur-3xl animate-pulse-slow"
               style={{ animationDelay: '1s' }} />
          <div className="relative z-10 text-center px-4 max-w-4xl mx-auto animate-slide-up">
            <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/30 rounded-full px-4 py-2 mb-8">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
              <span className="text-accent text-sm font-body font-medium">Your Personal Anime Universe</span>
            </div>
            <h1 className="font-display text-6xl sm:text-8xl text-text-primary tracking-widest uppercase leading-none mb-6">
              DISCOVER<br /><span className="text-accent">ANIME</span><br />YOUR WAY
            </h1>
            <p className="text-text-secondary text-lg font-body leading-relaxed mb-10 max-w-2xl mx-auto">
              Personalized recommendations, seamless tracking, and exclusive merch — built around your unique taste.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={isAuthenticated ? '/anime' : '/register'}
                className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                {isAuthenticated ? 'Browse Anime' : 'Get Started Free'} <ArrowRight size={20} />
              </Link>
              <Link to={isAuthenticated ? '/recommendations' : '/anime'}
                className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
                {isAuthenticated ? 'My Recommendations' : 'Browse Anime'}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── Welcome back strip (auth only) ── */}
      {isAuthenticated && (
        <div className="bg-surface-900 border-y border-surface-700 py-4 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-accent/20 border border-accent/40 rounded-full flex items-center justify-center">
                <span className="text-accent text-sm font-semibold">{user?.username?.[0]?.toUpperCase()}</span>
              </div>
              <div>
                <p className="text-text-primary font-body font-semibold text-sm">
                  Welcome back, {user?.username}
                </p>
                <p className="text-text-muted text-xs font-body">{user?.level || 'Beginner'} · Keep exploring!</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to="/recommendations" className="btn-primary text-sm px-4 py-2">My Picks</Link>
              <Link to="/watchlist"       className="btn-secondary text-sm px-4 py-2">Watchlist</Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Rated section ── */}
      <section className="py-12 px-4 bg-surface-950">
        <div className="max-w-7xl mx-auto">
          <SectionHeader title="Top" accent="Rated" linkTo="/anime?sort=avg_rating" />
          <AnimeRow anime={topAnime} loading={loadingTop} />
        </div>
      </section>

      {/* ── Features strip ── */}
      <section className="py-14 px-4 bg-surface-900 border-y border-surface-700">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl text-text-primary tracking-widest uppercase mb-2">
              Everything <span className="text-accent">In One Place</span>
            </h2>
            <p className="text-text-secondary font-body">Your complete anime experience.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(f => (
              <div key={f.title}
                className="group card p-6 hover:border-accent/30 hover:shadow-card transition-all duration-300">
                <div className="w-11 h-11 bg-accent/10 rounded-xl flex items-center justify-center mb-4
                                group-hover:bg-accent/20 transition-colors duration-300">
                  {f.icon}
                </div>
                <h3 className="font-body font-semibold text-text-primary mb-2">{f.title}</h3>
                <p className="text-text-secondary text-sm font-body leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Newest section ── */}
      <section className="py-12 px-4 bg-surface-950">
        <div className="max-w-7xl mx-auto">
          <SectionHeader title="Newest" accent="Releases" linkTo="/anime?sort=year" />
          <AnimeRow anime={newAnime} loading={loadingNew} />
        </div>
      </section>

      {/* ── Merch CTA strip ── */}
      <section className="py-14 px-4 bg-surface-900 border-t border-surface-700">
        <div className="max-w-5xl mx-auto">
          <div className="bg-surface-800 border border-surface-600 rounded-2xl p-8 sm:p-12
                          flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
            {/* Decorative glow */}
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-accent/5 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <ShoppingBag size={20} className="text-accent" />
                <span className="text-accent font-body font-medium text-sm uppercase tracking-wider">Official Store</span>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl text-text-primary tracking-widest uppercase mb-2">
                Shop Anime <span className="text-accent">Merch</span>
              </h3>
              <p className="text-text-secondary font-body max-w-md">
                Figures, clothing, posters and accessories — all linked to your favourite shows and characters.
              </p>
            </div>
            <Link to="/merch"
              className="relative z-10 btn-primary flex items-center gap-2 px-8 py-4 text-base flex-shrink-0">
              Shop Now <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Final CTA (guests only) ── */}
      {!isAuthenticated && (
        <section className="py-20 px-4 bg-surface-950">
          <div className="max-w-2xl mx-auto text-center animate-slide-up">
            <div className="w-14 h-14 bg-accent/20 border border-accent/40 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Tv size={24} className="text-accent" />
            </div>
            <h2 className="font-display text-4xl text-text-primary tracking-widest uppercase mb-4">
              Ready to Start?
            </h2>
            <p className="text-text-secondary font-body mb-8 text-lg">
              Join thousands of anime fans tracking their journey on AnimeVerse.
            </p>
            <Link to="/register" className="btn-primary inline-flex items-center gap-2 px-8 py-4 text-base">
              Create Free Account <ArrowRight size={20} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
