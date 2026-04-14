import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Star, BookOpen, Check, Heart, Edit3, Save, X } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LEVEL_META = {
  Beginner:     { color: 'text-green-400',  bg: 'bg-green-900/30  border-green-700',  desc: 'Just getting started' },
  Intermediate: { color: 'text-blue-400',   bg: 'bg-blue-900/30   border-blue-700',   desc: 'Building the watchlist' },
  Pro:          { color: 'text-purple-400', bg: 'bg-purple-900/30 border-purple-700', desc: 'Seasoned anime veteran' },
};

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState(false);
  const [bio, setBio]           = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    api.get('/user/profile')
      .then(res => {
        setProfile(res.data);
        setBio(res.data.user.bio || '');
      })
      .catch(() => toast.error('Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', { bio });
      updateUser({ bio: res.data.user.bio });
      setProfile(prev => ({ ...prev, user: res.data.user }));
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to save.'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-surface-600 border-t-accent rounded-full animate-spin" />
    </div>
  );

  if (!profile) return null;

  const { user: pUser, stats, survey, recentWatchlist } = profile;
  const levelMeta = LEVEL_META[pUser.level] || LEVEL_META.Beginner;

  const statCards = [
    { icon: <BookOpen size={18} className="text-accent" />, value: stats.watchlistCount, label: 'In Watchlist' },
    { icon: <Check size={18} className="text-green-400" />,  value: stats.completedCount, label: 'Completed'   },
    { icon: <Star size={18} className="text-yellow-400" />,  value: stats.reviewCount,    label: 'Reviews'     },
    { icon: <Heart size={18} className="text-pink-400" />,   value: stats.favCharCount,   label: 'Fav Characters' },
  ];

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-4xl mx-auto">

        {/* Profile header card */}
        <div className="card p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 bg-accent/20 border-2 border-accent/40 rounded-2xl flex items-center justify-center flex-shrink-0">
              <span className="font-display text-4xl text-accent tracking-wider">
                {pUser.username[0].toUpperCase()}
              </span>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h1 className="font-display text-3xl text-text-primary tracking-wide uppercase">
                  {pUser.username}
                </h1>
                <span className={`badge border ${levelMeta.bg} ${levelMeta.color}`}>
                  {pUser.level} · {levelMeta.desc}
                </span>
              </div>
              <p className="text-text-muted text-sm font-body mb-3">{pUser.email}</p>

              {/* Bio */}
              {editing ? (
                <div className="flex gap-2">
                  <input
                    value={bio}
                    onChange={e => setBio(e.target.value)}
                    placeholder="Write a short bio..."
                    maxLength={160}
                    className="input-field text-sm py-2 flex-1"
                  />
                  <button onClick={handleSave} disabled={saving} className="btn-primary px-3 py-2">
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={15} />}
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-ghost px-3 py-2">
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="text-text-secondary font-body text-sm">
                    {pUser.bio || <span className="text-text-muted italic">No bio yet.</span>}
                  </p>
                  <button onClick={() => setEditing(true)} className="text-text-muted hover:text-accent transition-colors ml-1">
                    <Edit3 size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Member since */}
            <div className="text-right text-text-muted text-xs font-body flex-shrink-0">
              Member since<br />
              <span className="text-text-secondary">
                {new Date(pUser.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {statCards.map(({ icon, value, label }) => (
            <div key={label} className="card p-4 text-center">
              <div className="flex items-center justify-center mb-2">{icon}</div>
              <p className="font-display text-3xl text-text-primary tracking-wider">{value ?? 0}</p>
              <p className="text-text-muted text-xs font-body mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Genres preference */}
          {survey && (
            <div className="card p-6">
              <h2 className="font-display text-xl text-text-primary tracking-wide uppercase mb-4">
                My Preferences
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-2">Favourite Genres</p>
                  <div className="flex flex-wrap gap-2">
                    {survey.genres.map(g => <span key={g} className="badge-accent">{g}</span>)}
                  </div>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-1">Mood</p>
                  <p className="text-text-secondary font-body capitalize">{survey.mood?.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-1">Experience</p>
                  <p className="text-text-secondary font-body capitalize">{survey.experience}</p>
                </div>
              </div>
              <Link to="/onboarding" className="btn-ghost text-xs mt-4 block text-center border border-surface-600 rounded-lg py-2">
                Update Preferences
              </Link>
            </div>
          )}

          {/* Average rating */}
          {stats.avgRating && (
            <div className="card p-6 flex flex-col items-center justify-center text-center">
              <Star size={32} className="text-yellow-400 fill-yellow-400 mb-3" />
              <p className="font-display text-5xl text-text-primary tracking-wider mb-1">{stats.avgRating}</p>
              <p className="text-text-muted font-body text-sm">Average rating given</p>
              <p className="text-text-muted font-body text-xs mt-1">across {stats.reviewCount} reviews</p>
            </div>
          )}
        </div>

        {/* Recent watchlist */}
        {recentWatchlist.length > 0 && (
          <div className="card p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-text-primary tracking-wide uppercase">Recently Added</h2>
              <Link to="/watchlist" className="text-accent hover:text-accent-hover text-sm font-body transition-colors">
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {recentWatchlist.map(item => (
                <Link key={item.anime_id} to={`/anime/${item.anime_id}`}
                  className="group">
                  <div className="aspect-[3/4] rounded-lg overflow-hidden bg-surface-700 mb-1">
                    {item.cover_image && (
                      <img src={item.cover_image} alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    )}
                  </div>
                  <p className="text-text-muted text-xs font-body line-clamp-1 group-hover:text-text-primary transition-colors">
                    {item.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
