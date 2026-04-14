import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, Package, ArrowRight, Check, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

// ── Order confirmation screen ────────────────────────────────
const OrderConfirmed = ({ order, onContinue }) => (
  <div className="min-h-screen bg-surface-950 flex items-center justify-center px-4">
    <div className="max-w-md w-full text-center animate-slide-up">
      {/* Success icon */}
      <div className="w-20 h-20 bg-green-900/40 border-2 border-green-600 rounded-full
                      flex items-center justify-center mx-auto mb-6">
        <Check size={36} className="text-green-400" />
      </div>

      <h1 className="font-display text-4xl text-text-primary tracking-widest uppercase mb-3">
        Order Confirmed!
      </h1>
      <p className="text-text-secondary font-body mb-2">
        Order #{order.orderId} has been placed successfully.
      </p>
      <p className="text-text-muted font-body text-sm mb-8">
        {order.itemCount} item{order.itemCount !== 1 ? 's' : ''} · Total{' '}
        <span className="text-text-primary font-mono font-bold">${order.total.toFixed(2)}</span>
      </p>

      {/* Shipping info */}
      <div className="bg-surface-800 border border-surface-600 rounded-xl p-5 mb-8 text-left">
        <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-3">Shipping to</p>
        <p className="text-text-primary font-body font-semibold">{order.shipping.name}</p>
        <p className="text-text-secondary font-body text-sm mt-1">{order.shipping.address}</p>
      </div>

      <div className="flex flex-col gap-3">
        <button onClick={onContinue} className="btn-primary flex items-center justify-center gap-2 py-3">
          Continue Shopping <ArrowRight size={18} />
        </button>
        <Link to="/anime" className="btn-ghost text-sm">Browse More Anime</Link>
      </div>
    </div>
  </div>
);

// ── Main Cart Page ───────────────────────────────────────────
const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems, cartTotal, loading, updateQty, removeItem, clearCart, fetchCart } = useCart();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', city: '', zip: '' });
  const [placing, setPlacing]   = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const handleQtyChange = async (cartId, newQty) => {
    try { await updateQty(cartId, newQty); }
    catch { toast.error('Failed to update quantity.'); }
  };

  const handleRemove = async (cartId, name) => {
    try {
      await removeItem(cartId);
      toast.success(`"${name}" removed.`);
    } catch { toast.error('Failed to remove item.'); }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!form.name || !form.address || !form.city || !form.zip) {
      toast.error('Please fill in all shipping fields.');
      return;
    }
    setPlacing(true);
    try {
      const res = await api.post('/merch/checkout', {
        shipping_name:    form.name,
        shipping_address: `${form.address}, ${form.city} ${form.zip}`,
      });
      setConfirmed(res.data);
      await fetchCart(); // refresh (now empty)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Checkout failed.');
    } finally {
      setPlacing(false);
    }
  };

  // Shipping cost logic
  const shipping  = cartTotal > 50 ? 0 : 4.99;
  const orderTotal = cartTotal + shipping;

  if (confirmed) {
    return <OrderConfirmed order={confirmed} onContinue={() => navigate('/merch')} />;
  }

  if (loading) return (
    <div className="min-h-screen bg-surface-950 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-surface-600 border-t-accent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-950 px-4 py-8">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <h1 className="font-display text-5xl text-text-primary tracking-widest uppercase mb-2">
            My <span className="text-accent">Cart</span>
          </h1>
          <p className="text-text-secondary font-body">
            {cartItems.length === 0 ? 'Your cart is empty.' : `${cartItems.length} item type${cartItems.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Empty state */}
        {cartItems.length === 0 ? (
          <div className="text-center py-24 bg-surface-800 border border-surface-600 rounded-2xl">
            <ShoppingCart size={48} className="text-surface-500 mx-auto mb-4" />
            <h3 className="font-display text-2xl text-text-primary uppercase tracking-wide mb-3">Cart is Empty</h3>
            <p className="text-text-secondary font-body mb-6">Browse our store to find something you love.</p>
            <Link to="/merch" className="btn-primary">Shop Now</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3">
              {cartItems.map(item => (
                <div key={item.cart_id} className="card p-4 flex gap-4 items-center">
                  {/* Image */}
                  <Link to={`/merch/${item.merch_id}`}
                    className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-surface-700 border border-surface-600">
                    {item.image ? (
                      <img src={item.image} alt={item.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package size={20} className="text-surface-500" />
                      </div>
                    )}
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/merch/${item.merch_id}`}
                      className="font-body font-semibold text-text-primary hover:text-accent transition-colors text-sm leading-snug line-clamp-2 block">
                      {item.name}
                    </Link>
                    {item.anime_title && (
                      <p className="text-text-muted text-xs font-body mt-0.5">{item.anime_title}</p>
                    )}
                    <p className="text-accent font-mono font-bold mt-1">${item.price.toFixed(2)}</p>
                  </div>

                  {/* Quantity stepper */}
                  <div className="flex items-center border border-surface-600 rounded-lg overflow-hidden bg-surface-800 flex-shrink-0">
                    <button onClick={() => handleQtyChange(item.cart_id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="px-2.5 py-2 text-text-secondary hover:text-text-primary hover:bg-surface-700
                                 transition-all disabled:opacity-40">
                      <Minus size={13} />
                    </button>
                    <span className="px-3 py-2 font-mono text-sm text-text-primary border-x border-surface-600 min-w-[2rem] text-center">
                      {item.quantity}
                    </span>
                    <button onClick={() => handleQtyChange(item.cart_id, item.quantity + 1)}
                      disabled={item.quantity >= Math.min(item.stock, 10)}
                      className="px-2.5 py-2 text-text-secondary hover:text-text-primary hover:bg-surface-700
                                 transition-all disabled:opacity-40">
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Line total + remove */}
                  <div className="flex-shrink-0 text-right">
                    <p className="font-mono font-bold text-text-primary text-sm mb-2">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <button onClick={() => handleRemove(item.cart_id, item.name)}
                      className="text-text-muted hover:text-red-400 transition-colors">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Clear cart */}
              <button onClick={() => { clearCart(); toast.success('Cart cleared.'); }}
                className="text-text-muted hover:text-red-400 text-xs font-body transition-colors underline mt-2">
                Clear entire cart
              </button>
            </div>

            {/* Order Summary sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-surface-800 border border-surface-600 rounded-2xl p-6 sticky top-24">
                <h2 className="font-display text-xl text-text-primary tracking-wide uppercase mb-5">
                  Order Summary
                </h2>

                <div className="space-y-3 mb-5">
                  <div className="flex justify-between text-sm font-body">
                    <span className="text-text-secondary">Subtotal</span>
                    <span className="text-text-primary font-mono">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-body">
                    <span className="text-text-secondary">Shipping</span>
                    <span className={shipping === 0 ? 'text-green-400 font-medium' : 'text-text-primary font-mono'}>
                      {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-text-muted text-xs font-body">
                      Free shipping on orders over $50
                    </p>
                  )}
                  <div className="border-t border-surface-600 pt-3 flex justify-between font-body">
                    <span className="text-text-primary font-semibold">Total</span>
                    <span className="text-text-primary font-mono font-bold text-lg">${orderTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Checkout toggle */}
                <button onClick={() => setCheckoutOpen(!checkoutOpen)}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3 mb-4">
                  {checkoutOpen ? 'Hide Form' : 'Proceed to Checkout'}
                  <ChevronRight size={16} className={`transition-transform ${checkoutOpen ? 'rotate-90' : ''}`} />
                </button>

                {/* Checkout form */}
                {checkoutOpen && (
                  <form onSubmit={handleCheckout} className="space-y-3 animate-slide-up border-t border-surface-600 pt-5">
                    <p className="text-text-muted text-xs font-body uppercase tracking-wider mb-3">Shipping Details</p>

                    <div>
                      <label className="text-text-secondary text-xs font-body mb-1 block">Full Name</label>
                      <input type="text" required placeholder="Satoru Gojo"
                        value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                        className="input-field text-sm py-2.5" />
                    </div>
                    <div>
                      <label className="text-text-secondary text-xs font-body mb-1 block">Street Address</label>
                      <input type="text" required placeholder="123 Anime Street"
                        value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                        className="input-field text-sm py-2.5" />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-text-secondary text-xs font-body mb-1 block">City</label>
                        <input type="text" required placeholder="Tokyo"
                          value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                          className="input-field text-sm py-2.5" />
                      </div>
                      <div>
                        <label className="text-text-secondary text-xs font-body mb-1 block">ZIP</label>
                        <input type="text" required placeholder="100-01"
                          value={form.zip} onChange={e => setForm(p => ({ ...p, zip: e.target.value }))}
                          className="input-field text-sm py-2.5" />
                      </div>
                    </div>

                    <div className="bg-surface-900 border border-surface-700 rounded-lg p-3 text-xs font-body text-text-muted">
                      This is a demo store — no real payment is processed.
                    </div>

                    <button type="submit" disabled={placing}
                      className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2 disabled:opacity-50">
                      {placing
                        ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        : <Check size={16} />
                      }
                      Place Order · ${orderTotal.toFixed(2)}
                    </button>
                  </form>
                )}

                <Link to="/merch" className="btn-ghost w-full text-center text-sm mt-3 block">
                  ← Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
