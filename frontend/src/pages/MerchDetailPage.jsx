import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, ChevronLeft, Tag, Plus, Minus, Package } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const MerchDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty]       = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    api.get(`/merch/${id}`)
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load product.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please sign in to add to cart.'); return; }
    setAdding(true);
    try {
      await addToCart(data.item.id, qty);
      toast.success(`${qty}× "${data.item.name}" added to cart!`);
    } catch {
      toast.error('Failed to add to cart.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-surface-600 border-t-accent rounded-full animate-spin" />
    </div>
  );

  if (!data) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center text-center">
      <div>
        <p className="font-display text-3xl text-text-primary uppercase mb-3">Product Not Found</p>
        <Link to="/merch" className="btn-secondary">← Back to Store</Link>
      </div>
    </div>
  );

  const { item, related } = data;
  const inStock = item.stock > 0;
  const maxQty  = Math.min(item.stock, 10);

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-5xl mx-auto">

        {/* Back */}
        <Link to="/merch" className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary
                                     text-sm font-body mb-8 transition-colors">
          <ChevronLeft size={16} /> Back to Store
        </Link>

        {/* Main product layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">

          {/* Image */}
          <div className="aspect-square rounded-2xl overflow-hidden bg-surface-800 border border-surface-600">
            {item.image ? (
              <img src={item.image} alt={item.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.style.display = 'none'; }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-surface-500">
                <Package size={48} />
                <span className="font-body text-sm">No image available</span>
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col">
            {/* Breadcrumb badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="badge bg-surface-700 text-text-muted border border-surface-500">
                <Tag size={11} className="inline mr-1" />{item.category}
              </span>
              {item.anime_title && (
                <Link to={`/anime/${item.anime_id}`}
                  className="badge bg-accent/10 text-accent border border-accent/30 hover:bg-accent/20 transition-colors">
                  {item.anime_title}
                </Link>
              )}
              {item.character_name && (
                <span className="badge bg-surface-700 text-text-secondary border border-surface-500">
                  {item.character_name}
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl text-text-primary tracking-wide uppercase leading-tight mb-3">
              {item.name}
            </h1>

            {item.description && (
              <p className="text-text-secondary font-body leading-relaxed mb-6">{item.description}</p>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-mono text-4xl font-bold text-text-primary">${item.price.toFixed(2)}</span>
              <span className={`text-sm font-body font-medium ${inStock ? 'text-green-400' : 'text-red-400'}`}>
                {inStock ? `${item.stock} in stock` : 'Out of stock'}
              </span>
            </div>

            {/* Quantity + Add */}
            {inStock && (
              <div className="flex items-center gap-4 mb-6">
                {/* Qty stepper */}
                <div className="flex items-center border border-surface-500 rounded-xl overflow-hidden bg-surface-800">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    className="px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-surface-700
                               transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    <Minus size={16} />
                  </button>
                  <span className="px-5 py-3 font-mono font-semibold text-text-primary min-w-[3rem] text-center border-x border-surface-500">
                    {qty}
                  </span>
                  <button onClick={() => setQty(q => Math.min(maxQty, q + 1))}
                    disabled={qty >= maxQty}
                    className="px-4 py-3 text-text-secondary hover:text-text-primary hover:bg-surface-700
                               transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    <Plus size={16} />
                  </button>
                </div>

                {/* Add to cart */}
                <button onClick={handleAddToCart} disabled={adding}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 py-3 disabled:opacity-50">
                  {adding
                    ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <ShoppingCart size={18} />
                  }
                  Add to Cart · ${(item.price * qty).toFixed(2)}
                </button>
              </div>
            )}

            {!inStock && (
              <div className="flex items-center gap-3 p-4 bg-red-900/20 border border-red-900/40 rounded-xl mb-6">
                <span className="text-red-400 font-body text-sm">This item is currently out of stock.</span>
              </div>
            )}

            {/* Go to cart */}
            <Link to="/cart" className="btn-secondary flex items-center justify-center gap-2 text-sm">
              <ShoppingCart size={16} /> View Cart
            </Link>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section>
            <h2 className="section-title mb-6">Related Products</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {related.map(r => (
                <Link key={r.id} to={`/merch/${r.id}`}
                  className="card overflow-hidden group hover:border-surface-500 transition-all duration-300">
                  <div className="aspect-square overflow-hidden bg-surface-700">
                    {r.image && (
                      <img src={r.image} alt={r.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-text-primary text-sm font-body font-medium line-clamp-2 mb-1
                                  group-hover:text-accent transition-colors">{r.name}</p>
                    <p className="text-accent font-mono font-bold text-sm">${r.price.toFixed(2)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default MerchDetailPage;
