import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Play, Clock } from 'lucide-react';

const STATUS_STYLES = {
  Completed: 'bg-green-900/40 text-green-400 border-green-800',
  Ongoing:   'bg-blue-900/40  text-blue-400  border-blue-800',
  default:   'bg-surface-700 text-text-muted border-surface-500',
};

const AnimeCard = ({ anime, showStatus = true }) => {
  const { id, title, cover_image, avg_rating, genres = [], episodes, status, year } = anime;
  const statusStyle = STATUS_STYLES[status] || STATUS_STYLES.default;
  const rating = typeof avg_rating === 'number' ? avg_rating.toFixed(1) : '—';
  const topGenres = genres.slice(0, 2);

  return (
    <Link to={`/anime/${id}`} className="group block">
      <div className="relative overflow-hidden rounded-xl bg-surface-800 border border-surface-600
                      hover:border-accent/50 hover:shadow-card transition-all duration-300
                      hover:-translate-y-1">
        {/* Cover image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-surface-700">
          {cover_image ? (
            <img
              src={cover_image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={e => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Play size={32} className="text-surface-500" />
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-card-gradient" />

          {/* Rating badge */}
          <div className="absolute top-2 right-2 flex items-center gap-1
                          bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
            <Star size={11} className="text-yellow-400 fill-yellow-400" />
            <span className="text-white text-xs font-semibold font-mono">{rating}</span>
          </div>

          {/* Status badge */}
          {showStatus && (
            <div className={`absolute top-2 left-2 text-xs font-medium px-2 py-1 rounded-lg border ${statusStyle}`}>
              {status}
            </div>
          )}

          {/* Hover overlay — quick info */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100
                          transition-opacity duration-300 flex items-center justify-center">
            <div className="bg-accent rounded-full p-3 shadow-accent transform scale-75
                            group-hover:scale-100 transition-transform duration-300">
              <Play size={18} className="text-white fill-white" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-body font-semibold text-text-primary text-sm leading-tight
                         line-clamp-2 group-hover:text-accent transition-colors duration-200 mb-2">
            {title}
          </h3>

          <div className="flex flex-wrap gap-1 mb-2">
            {topGenres.map(g => (
              <span key={g} className="text-xs font-body px-2 py-0.5 rounded-full
                                       bg-surface-700 text-text-muted border border-surface-500">
                {g}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between text-text-muted text-xs font-body">
            <span>{year}</span>
            {episodes && (
              <span className="flex items-center gap-1">
                <Clock size={11} /> {episodes} ep{episodes !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AnimeCard;
