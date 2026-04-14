import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Tv, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.username}!`);
      navigate(res.data.user.onboarded ? '/' : '/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-hero-gradient items-center justify-center">
        {/* Decorative circles */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-surface-700 rounded-full opacity-20" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] border border-surface-600 rounded-full opacity-30" />

        <div className="relative z-10 text-center px-12">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center shadow-accent">
              <Tv size={24} className="text-white" />
            </div>
            <span className="font-display text-4xl tracking-widest text-text-primary">
              ANIME<span className="text-accent">VERSE</span>
            </span>
          </div>
          <h2 className="font-display text-5xl text-text-primary tracking-wide uppercase mb-4">
            Your Universe.<br/>Your Anime.
          </h2>
          <p className="text-text-secondary font-body text-lg leading-relaxed">
            Discover, track, and explore anime tailored<br />exactly to your taste.
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-8 mt-12">
            {[['1000+', 'Anime'], ['50K+', 'Reviews'], ['Free', 'Forever']].map(([val, label]) => (
              <div key={label} className="text-center">
                <p className="font-display text-2xl text-accent tracking-wider">{val}</p>
                <p className="text-text-muted text-sm font-body mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Tv size={16} className="text-white" />
            </div>
            <span className="font-display text-2xl tracking-widest text-text-primary">
              ANIME<span className="text-accent">VERSE</span>
            </span>
          </div>

          <h1 className="font-display text-4xl text-text-primary tracking-wide uppercase mb-2">
            Welcome Back
          </h1>
          <p className="text-text-secondary font-body mb-8">
            Sign in to continue your anime journey.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="••••••••"
                  className="input-field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p className="text-center text-text-secondary text-sm mt-6">
            New here?{' '}
            <Link to="/register" className="text-accent hover:text-accent-hover font-medium transition-colors">
              Create an account
            </Link>
          </p>

          {/* Demo hint */}
          <div className="mt-8 p-4 bg-surface-800 border border-surface-600 rounded-xl">
            <p className="text-text-muted text-xs font-body text-center">
              Demo: Register a new account to explore all features.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;