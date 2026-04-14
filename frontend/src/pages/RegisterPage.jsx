import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Tv, ArrowRight, Check } from 'lucide-react';

const RegisterPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ username: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const passwordStrength = () => {
    const p = form.password;
    if (!p) return { label: '', color: '' };
    if (p.length < 6)  return { label: 'Too short', color: 'bg-red-500' };
    if (p.length < 10) return { label: 'Fair',      color: 'bg-yellow-500' };
    return                    { label: 'Strong',     color: 'bg-green-500' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      login(res.data.token, res.data.user);
      toast.success(`Welcome to AnimeVerse, ${res.data.user.username}!`);
      navigate('/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength();
  const perks = ['Personalized recommendations', 'Track your watchlist', 'Rate & review anime', 'Exclusive merch deals'];

  return (
    <div className="min-h-screen bg-surface-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-hero-gradient items-center justify-center">
        <div className="absolute top-20 right-20 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-64 h-64 bg-accent/8 rounded-full blur-3xl" />

        <div className="relative z-10 px-12 max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-accent">
              <Tv size={24} className="text-white" />
            </div>
            <span className="font-display text-4xl tracking-widest">
              ANIME<span className="text-accent">VERSE</span>
            </span>
          </div>
          <h2 className="font-display text-4xl tracking-wide uppercase mb-6 text-text-primary">
            Join the Community
          </h2>
          <div className="space-y-4">
            {perks.map((perk) => (
              <div key={perk} className="flex items-center gap-3">
                <div className="w-6 h-6 bg-accent/20 border border-accent/40 rounded-full flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-accent" />
                </div>
                <span className="text-text-secondary font-body">{perk}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-slide-up">
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Tv size={16} className="text-white" />
            </div>
            <span className="font-display text-2xl tracking-widest">
              ANIME<span className="text-accent">VERSE</span>
            </span>
          </div>

          <h1 className="font-display text-4xl text-text-primary tracking-wide uppercase mb-2">
            Create Account
          </h1>
          <p className="text-text-secondary font-body mb-8">
            Start your anime journey today — it's free.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Username</label>
              <input
                name="username"
                type="text"
                required
                value={form.username}
                onChange={handleChange}
                placeholder="your_username"
                className="input-field"
                minLength={3}
              />
            </div>

            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Email</label>
              <input
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-text-secondary text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 6 characters"
                  className="input-field pr-12"
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-surface-600 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${
                      strength.label === 'Too short' ? 'w-1/3' :
                      strength.label === 'Fair'      ? 'w-2/3' : 'w-full'
                    }`} />
                  </div>
                  <span className="text-text-muted text-xs font-body">{strength.label}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="text-center text-text-secondary text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-accent hover:text-accent-hover font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;