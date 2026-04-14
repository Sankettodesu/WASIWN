import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, X, SlidersHorizontal, Tag } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SORT_OPTIONS = [
  { value: 'id-ASC',    label: 'Featured'     },
  { value: 'price-ASC', label: 'Price: Low → High' },
  { value: 'price-DESC',label: 'Price: High → Low' },
  { value: 'name-ASC',  label: 'Name A–Z'     },
];

const MerchCard = ({ item }) => {
  const { addToCart }    = useCart();
  const { isAuthenticated } = useAuth();
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Sign in to add items to cart.'); return; }
    setAdding(true);
    try {
      await addToCart(item.id, 1);
      toast.success(`"${item.name}" added to cart!`);
    } catch {
      toast.error('Failed to add to cart.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="card overflow-hidden group hover:border-surface-500 hover:shadow-card hover:-translate-y-1 transition-all duration-300">
      <Link to={`/merch/${item.id}`}>
        {/* Product image */}
        <div className="relative aspect-square overflow-hidden bg-surface-700">
          {item.image ? (
            <img src={item.image} alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={e => { e.target.style.display = 'none'; }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Tag size={32} className="text-surface-500" />
            </div>
          )}
          {/* Category badge */}
          <span className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-xs
                           font-body px-2 py-1 rounded-lg">
            {item.category}
          </span>
          {/* Out of stock overlay */}
          {item.stock === 0 && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="text-white text-sm font-body font-semibold bg-red-900/80 px-3 py-1 rounded-lg">
                Out of Stock
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          {item.anime_title && (
            <p className="text-text-muted text-xs font-body mb-1 truncate">{item.anime_title}</p>
          )}
          <h3 className="font-body font-semibold text-text-primary text-sm leading-snug
                         line-clamp-2 group-hover:text-accent transition-colors duration-200 mb-3">
            {item.name}
          </h3>
          <div className="flex items-center justify-between">
            <span className="font-mono font-bold text-text-primary text-lg">${item.price.toFixed(2)}</span>
            <button
              onClick={handleAdd}
              disabled={adding || item.stock === 0}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-body font-medium
                         bg-accent hover:bg-accent-hover text-white transition-all duration-200
                         hover:shadow-accent active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {adding
                ? <div className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin" />
                : <ShoppingCart size={13} />
              }
              Add
            </button>
          </div>
        </div>
      </Link>
    </div>
  );
};

const MerchPage = () => {
  const [merch, setMerch]         = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState('');
  const [sort, setSort]           = useState('id-ASC');
  const [showFilters, setShowFilters] = useState(false);

  const { cartCount } = useCart();

  const fetchMerch = useCallback(async () => {
    setLoading(true);
    try {
      const [sortCol, sortDir] = sort.split('-');
      const params = { sort: sortCol, order: sortDir };
      if (search)   params.search   = search;
      if (category) params.category = category;
      const res = await api.get('/merch', { params });
      setMerch(res.data.merch);
      setCategories(res.data.categories);
    } catch { toast.error('Failed to load store.'); }
    finally { setLoading(false); }
  }, [search, category, sort]);

  useEffect(() => {
    const t = setTimeout(fetchMerch, 250);
    return () => clearTimeout(t);
  }, [fetchMerch]);

  const clearFilters = () => { setSearch(''); setCategory(''); setSort('id-ASC'); };
  const hasFilters = search || category || sort !== 'id-ASC';

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-5xl text-text-primary tracking-widest uppercase mb-2">
              Merch <span className="text-accent">Store</span>
            </h1>
            <p className="text-text-secondary font-body">Official gear from your favourite anime.</p>
          </div>
          <Link to="/cart" className="relative btn-secondary flex items-center gap-2">
            <ShoppingCart size={18} />
            Cart
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-accent text-white text-xs
                               font-bold rounded-full flex items-center justify-center shadow-accent">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="text" placeholder="Search products..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="input-field pl-10" />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                <X size={15} />
              </button>
            )}
          </div>

          <select value={sort} onChange={e => setSort(e.target.value)}
            className="input-field min-w-[180px] cursor-pointer">
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          <button onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${showFilters ? 'border-accent/50 text-accent' : ''}`}>
            <SlidersHorizontal size={16} /> Category
          </button>
        </div>

        {/* Category filter */}
        {showFilters && (
          <div className="bg-surface-800 border border-surface-600 rounded-xl p-4 mb-5 animate-slide-up">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setCategory('')}
                className={`px-3 py-1.5 rounded-full text-sm font-body border transition-all
                  ${!category ? 'bg-accent border-accent text-white' : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/40'}`}>
                All
              </button>
              {categories.map(c => (
                <button key={c} onClick={() => setCategory(category === c ? '' : c)}
                  className={`px-3 py-1.5 rounded-full text-sm font-body border transition-all
                    ${category === c ? 'bg-accent border-accent text-white' : 'bg-surface-700 border-surface-500 text-text-secondary hover:border-accent/40'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active filters */}
        {hasFilters && (
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            {category && <span className="badge-accent flex items-center gap-1">{category} <button onClick={() => setCategory('')}><X size={11}/></button></span>}
            {search   && <span className="badge-accent flex items-center gap-1">"{search}" <button onClick={() => setSearch('')}><X size={11}/></button></span>}
            <button onClick={clearFilters} className="text-text-muted text-xs hover:text-accent underline">Clear all</button>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-surface-800 border border-surface-700 animate-pulse">
                <div className="aspect-square bg-surface-700 rounded-t-xl" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-surface-700 rounded w-3/4" />
                  <div className="h-3 bg-surface-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : merch.length === 0 ? (
          <div className="text-center py-20 bg-surface-800 border border-surface-600 rounded-2xl">
            <p className="text-5xl mb-4">🛍️</p>
            <h3 className="font-display text-2xl text-text-primary uppercase tracking-wide mb-2">No Products Found</h3>
            <p className="text-text-secondary font-body mb-4">Try clearing your filters.</p>
            <button onClick={clearFilters} className="btn-secondary">Clear Filters</button>
          </div>
        ) : (
          <>
            <p className="text-text-muted text-sm font-body mb-4">{merch.length} products</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {merch.map(item => <MerchCard key={item.id} item={item} />)}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MerchPage;
