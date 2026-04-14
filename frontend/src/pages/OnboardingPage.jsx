import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ArrowRight, Check } from 'lucide-react';

const GENRES = ['Action','Adventure','Romance','Comedy','Drama','Horror','Sci-Fi','Fantasy','Slice of Life','Supernatural','Mystery','Sports'];
const MOODS  = [
  { value: 'hype',    label: '🔥 Hype & Exciting' },
  { value: 'chill',   label: '😌 Chill & Relaxing' },
  { value: 'sad',     label: '😢 Emotional & Moving' },
  { value: 'funny',   label: '😂 Fun & Comedy' },
  { value: 'dark',    label: '🌑 Dark & Intense' },
  { value: 'romance', label: '💕 Romantic' },
];
const EXPERIENCE = [
  { value: 'beginner',     label: 'Beginner',     desc: 'New to anime — just getting started' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Watched 20–100 shows' },
  { value: 'pro',          label: 'Pro',           desc: 'Veteran — seen hundreds of anime' },
];

const OnboardingPage = () => {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep]             = useState(1);
  const [selectedGenres, setGenres] = useState([]);
  const [selectedMood, setMood]     = useState('');
  const [selectedExp, setExp]       = useState('');
  const [loading, setLoading]       = useState(false);

  const toggleGenre = (g) => {
    setGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  const handleSubmit = async () => {
    if (!selectedGenres.length || !selectedMood || !selectedExp) {
      toast.error('Please complete all steps.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/survey', {
        genres: selectedGenres,
        mood: selectedMood,
        experience: selectedExp,
      });
      updateUser({ onboarded: 1, level: res.data.level });
      toast.success('Your profile is set! Let\'s find your anime.');
      navigate('/');
    } catch (err) {
      toast.error('Failed to save. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: 1, label: 'Genres'     },
    { num: 2, label: 'Mood'       },
    { num: 3, label: 'Experience' },
  ];

  return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl animate-slide-up">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-5xl text-text-primary tracking-wide uppercase mb-3">
            Let's Build <span className="text-accent">Your Profile</span>
          </h1>
          <p className="text-text-secondary font-body text-lg">
            Answer 3 quick questions to get personalized anime recommendations.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {steps.map((s, i) => (
            <React.Fragment key={s.num}>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                ${step === s.num
                  ? 'bg-accent text-white'
                  : step > s.num
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'bg-surface-700 text-text-muted'
                }`}>
                {step > s.num ? <Check size={13} /> : <span>{s.num}</span>}
                <span className="hidden sm:inline">{s.label}</span>
              </div>
              {i < steps.length - 1 && (
                <div className={`h-px w-8 transition-all duration-300 ${step > s.num ? 'bg-accent' : 'bg-surface-600'}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-surface-800 border border-surface-600 rounded-2xl p-8">

          {/* Step 1: Genres */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="font-display text-2xl text-text-primary tracking-wide uppercase mb-2">
                What genres do you love?
              </h2>
              <p className="text-text-secondary text-sm font-body mb-6">Pick as many as you like.</p>
              <div className="flex flex-wrap gap-3">
                {GENRES.map(g => (
                  <button
                    key={g}
                    onClick={() => toggleGenre(g)}
                    className={`px-4 py-2 rounded-full text-sm font-body font-medium border transition-all duration-200
                      ${selectedGenres.includes(g)
                        ? 'bg-accent border-accent text-white shadow-accent'
                        : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/50 hover:text-text-primary'
                      }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <button
                onClick={() => step === 1 && selectedGenres.length > 0 && setStep(2)}
                disabled={selectedGenres.length === 0}
                className="btn-primary mt-8 flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Step 2: Mood */}
          {step === 2 && (
            <div className="animate-fade-in">
              <h2 className="font-display text-2xl text-text-primary tracking-wide uppercase mb-2">
                What's your current mood?
              </h2>
              <p className="text-text-secondary text-sm font-body mb-6">Choose one that fits right now.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {MOODS.map(m => (
                  <button
                    key={m.value}
                    onClick={() => setMood(m.value)}
                    className={`px-4 py-3 rounded-xl text-sm font-body font-medium border transition-all duration-200 text-center
                      ${selectedMood === m.value
                        ? 'bg-accent/20 border-accent text-text-primary'
                        : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/40 hover:text-text-primary'
                      }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(1)} className="btn-secondary flex items-center gap-2">
                  Back
                </button>
                <button
                  onClick={() => selectedMood && setStep(3)}
                  disabled={!selectedMood}
                  className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next <ArrowRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Experience */}
          {step === 3 && (
            <div className="animate-fade-in">
              <h2 className="font-display text-2xl text-text-primary tracking-wide uppercase mb-2">
                Your Anime Experience?
              </h2>
              <p className="text-text-secondary text-sm font-body mb-6">This helps us calibrate recommendations.</p>
              <div className="space-y-3">
                {EXPERIENCE.map(e => (
                  <button
                    key={e.value}
                    onClick={() => setExp(e.value)}
                    className={`w-full flex items-center justify-between px-5 py-4 rounded-xl border transition-all duration-200
                      ${selectedExp === e.value
                        ? 'bg-accent/10 border-accent'
                        : 'bg-surface-700 border-surface-500 hover:border-accent/40'
                      }`}
                  >
                    <div className="text-left">
                      <p className={`font-semibold font-body ${selectedExp === e.value ? 'text-accent' : 'text-text-primary'}`}>
                        {e.label}
                      </p>
                      <p className="text-text-muted text-sm mt-0.5">{e.desc}</p>
                    </div>
                    {selectedExp === e.value && (
                      <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center flex-shrink-0">
                        <Check size={13} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(2)} className="btn-secondary">Back</button>
                <button
                  onClick={handleSubmit}
                  disabled={!selectedExp || loading}
                  className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading
                    ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><Check size={18} /> Complete Setup</>
                  }
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;