import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, List, User, LogOut, Menu, X, Tv, Heart } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen]     = useState(false);
  const [dropdownOpen, setDropdown] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname.startsWith(path);

  const navLinks = [
    { to: '/anime',           label: 'Browse'   },
    { to: '/recommendations', label: 'For You'  },
    { to: '/merch',           label: 'Merch'    },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-surface-900/90 backdrop-blur-md border-b border-surface-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shadow-accent group-hover:shadow-glow transition-all duration-300">
              <Tv size={16} className="text-white" />
            </div>
            <span className="font-display text-2xl tracking-widest text-text-primary">
              ANIME<span className="text-accent">VERSE</span>
            </span>
          </Link>

          {/* Desktop Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-4 py-2 rounded-lg font-body font-medium text-sm transition-all duration-200
                  ${isActive(link.to)
                    ? 'text-accent bg-accent/10'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-700'
                  }`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {isAuthenticated ? (
              <>
                {/* Cart with live badge */}
                <Link to="/cart"
                  className="relative p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-700 transition-all duration-200">
                  <ShoppingCart size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-white text-xs font-bold
                                     rounded-full flex items-center justify-center shadow-accent leading-none">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </Link>

                {/* Watchlist */}
                <Link to="/watchlist"
                  className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-700 transition-all duration-200 hidden sm:flex">
                  <List size={20} />
                </Link>

                {/* User dropdown */}
                <div className="relative">
                  <button onClick={() => setDropdown(!dropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-700 transition-all duration-200">
                    <div className="w-7 h-7 bg-accent/20 border border-accent/40 rounded-full flex items-center justify-center">
                      <span className="text-accent text-xs font-semibold">
                        {user?.username?.[0]?.toUpperCase()}
                      </span>
                    </div>
                    <span className="text-text-secondary text-sm font-medium hidden sm:block">{user?.username}</span>
                  </button>

                  {dropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setDropdown(false)} />
                      <div className="absolute right-0 top-full mt-2 w-48 bg-surface-800 border border-surface-600
                                      rounded-xl shadow-card z-20 overflow-hidden animate-fade-in">
                        <div className="p-3 border-b border-surface-600">
                          <p className="text-text-primary text-sm font-semibold">{user?.username}</p>
                          <p className="text-text-muted text-xs mt-0.5">{user?.email}</p>
                          <span className="badge-level mt-1 inline-block">{user?.level || 'Beginner'}</span>
                        </div>
                        <div className="p-1">
                          <Link to="/profile" onClick={() => setDropdown(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-700 text-sm w-full transition-all">
                            <User size={15} /> Profile
                          </Link>
                          <Link to="/watchlist" onClick={() => setDropdown(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-700 text-sm w-full transition-all">
                            <Heart size={15} /> Watchlist
                          </Link>
                          <Link to="/cart" onClick={() => setDropdown(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-700 text-sm w-full transition-all">
                            <ShoppingCart size={15} />
                            Cart
                            {cartCount > 0 && (
                              <span className="ml-auto bg-accent/20 text-accent text-xs px-1.5 py-0.5 rounded-full font-mono">
                                {cartCount}
                              </span>
                            )}
                          </Link>
                          <button onClick={handleLogout}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-900/20 text-sm w-full transition-all">
                            <LogOut size={15} /> Sign Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"    className="btn-ghost text-sm py-2">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm py-2">Join Free</Link>
              </div>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-700">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-surface-700 py-3 animate-slide-up">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-surface-700 rounded-lg text-sm font-medium transition-all">
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
