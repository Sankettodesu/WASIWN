import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth }   from './context/AuthContext';
import { CartProvider }            from './context/CartContext';
import Navbar from './components/Navbar';

import HomePage            from './pages/HomePage';
import LoginPage           from './pages/LoginPage';
import RegisterPage        from './pages/RegisterPage';
import OnboardingPage      from './pages/OnboardingPage';
import AnimePage           from './pages/AnimePage';
import AnimeDetailPage     from './pages/AnimeDetailPage';
import WatchlistPage       from './pages/WatchlistPage';
import ProfilePage         from './pages/ProfilePage';
import RecommendationsPage from './pages/RecommendationsPage';
import MerchPage           from './pages/MerchPage';
import MerchDetailPage     from './pages/MerchDetailPage';
import CartPage            from './pages/CartPage';

const LoadingScreen = () => (
  <div className="min-h-screen bg-surface-950 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 border-2 border-surface-600 border-t-accent rounded-full animate-spin" />
      <span className="text-text-muted font-body text-sm">Loading AnimeVerse...</span>
    </div>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

const Layout = ({ children }) => (
  <div className="min-h-screen bg-surface-950">
    <Navbar />
    <main className="pt-16">{children}</main>
  </div>
);

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center text-center px-4">
    <div>
      <h1 className="font-display text-6xl text-accent tracking-widest mb-4">404</h1>
      <p className="text-text-secondary font-body mb-6">This page doesn't exist in any dimension.</p>
      <a href="/" className="btn-primary inline-flex">Go Home</a>
    </div>
  </div>
);

const AppRoutes = () => (
  <Routes>
    <Route path="/"         element={<Layout><HomePage /></Layout>} />
    <Route path="/login"    element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
    <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
    <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
    <Route path="/anime"     element={<Layout><AnimePage /></Layout>} />
    <Route path="/anime/:id" element={<Layout><AnimeDetailPage /></Layout>} />
    <Route path="/watchlist" element={<Layout><ProtectedRoute><WatchlistPage /></ProtectedRoute></Layout>} />
    <Route path="/profile"   element={<Layout><ProtectedRoute><ProfilePage /></ProtectedRoute></Layout>} />
    <Route path="/recommendations" element={<Layout><ProtectedRoute><RecommendationsPage /></ProtectedRoute></Layout>} />
    <Route path="/merch"     element={<Layout><MerchPage /></Layout>} />
    <Route path="/merch/:id" element={<Layout><MerchDetailPage /></Layout>} />
    <Route path="/cart"      element={<Layout><ProtectedRoute><CartPage /></ProtectedRoute></Layout>} />
    <Route path="*"          element={<Layout><NotFound /></Layout>} />
  </Routes>
);

const App = () => (
  <AuthProvider>
    <CartProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1a1a24', color: '#f0f0f5', border: '1px solid #2c2c3a', fontFamily: "'DM Sans', sans-serif", fontSize: '14px' },
            success: { iconTheme: { primary: '#e84040', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#fff' } },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </CartProvider>
  </AuthProvider>
);

export default App;
