import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, FALLBACK_IMG } from '../../utils/format';

export default function BagDrawer() {
  const { user, bagOpen, setBagOpen, cart, updateCartItem, removeCartItem, applyCoupon } = useApp();
  const [code, setCode] = useState('');
  const navigate = useNavigate();

  if (!bagOpen) return null;

  return (
    <div className="mobile-drawer" onClick={() => setBagOpen(false)}>
      <aside className="mobile-drawer-panel" style={{ width: 'min(420px, 94vw)' }} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} />
            <h3 style={{ fontSize: '1.25rem' }}>Shopping Bag ({cart.itemCount})</h3>
          </div>
          <button className="nav-icon-btn" onClick={() => setBagOpen(false)} aria-label="Close bag">
            <X size={18} />
          </button>
        </div>

        <hr className="divider" />

        {!user ? (
          <div className="state-box">
            <p className="muted">Sign in to keep your independent finds synced across devices.</p>
            <Link to="/login" className="btn btn-primary" onClick={() => setBagOpen(false)}>
              Sign In
            </Link>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="state-box">
            <ShoppingBag size={28} color="var(--muted)" />
            <p className="muted">Your bag is empty. Discover something made by hand.</p>
            <Link to="/explore" className="btn btn-pink" onClick={() => setBagOpen(false)}>
              Explore Finds
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-col gap-3" style={{ flex: 1, overflowY: 'auto' }}>
              {cart.items.map((item) => (
                <div
                  key={item._id}
                  className="solid-surface"
                  style={{ borderRadius: 16, padding: 12, display: 'flex', gap: 12 }}
                >
                  <img
                    src={item.product?.images?.[0] || FALLBACK_IMG}
                    alt={item.product?.name}
                    style={{ width: 72, height: 84, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div className="flex-col" style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex justify-between gap-2">
                      <Link
                        to={`/product/${item.product?.slug}`}
                        style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '0.94rem' }}
                        onClick={() => setBagOpen(false)}
                      >
                        {item.product?.name}
                      </Link>
                      <button
                        className="btn-ghost"
                        style={{ padding: 4 }}
                        onClick={() => removeCartItem(item._id)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} color="var(--muted)" />
                      </button>
                    </div>
                    <span className="muted" style={{ fontSize: '0.78rem' }}>
                      {item.product?.store?.name}
                      {item.variantLabel ? ` / ${item.variantLabel}` : ''}
                    </span>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1" style={{ background: 'var(--grey)', borderRadius: 999, padding: 3 }}>
                        <button className="nav-icon-btn" style={{ width: 26, height: 26 }} onClick={() => updateCartItem(item._id, item.quantity - 1)}>
                          <Minus size={13} />
                        </button>
                        <span style={{ minWidth: 22, textAlign: 'center', fontWeight: 700, fontSize: '0.86rem' }}>{item.quantity}</span>
                        <button className="nav-icon-btn" style={{ width: 26, height: 26 }} onClick={() => updateCartItem(item._id, item.quantity + 1)}>
                          <Plus size={13} />
                        </button>
                      </div>
                      <strong>{formatINR(item.product?.price * item.quantity)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2">
              <div className="flex gap-2 mb-2">
                <input
                  className="input"
                  placeholder="Coupon (try INDIE10)"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  style={{ padding: '10px 12px' }}
                />
                <button
                  className="btn btn-outline btn-sm"
                  onClick={async () => {
                    if (await applyCoupon(code)) setCode('');
                  }}
                >
                  <Tag size={14} /> Apply
                </button>
              </div>
              {cart.couponApplied && (
                <div className="flex justify-between items-center mb-2" style={{ fontSize: '0.82rem', color: 'var(--success-ink)' }}>
                  <span>Applied: {cart.couponApplied.code} (-{formatINR(cart.couponApplied.discount)})</span>
                  <button className="btn-ghost" onClick={() => applyCoupon('')} style={{ fontSize: '0.78rem' }}>Remove</button>
                </div>
              )}

              <div className="solid-surface" style={{ borderRadius: 16, padding: 14 }}>
                <div className="flex justify-between" style={{ fontSize: '0.9rem' }}>
                  <span className="muted">Subtotal</span>
                  <span>{formatINR(cart.subtotal)}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between mt-1" style={{ fontSize: '0.9rem', color: 'var(--success-ink)' }}>
                    <span>Discount</span>
                    <span>-{formatINR(cart.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between mt-1" style={{ fontSize: '0.9rem' }}>
                  <span className="muted">Shipping</span>
                  <span>{cart.shippingFee === 0 ? 'Free' : formatINR(cart.shippingFee)}</span>
                </div>
                <div className="flex justify-between mt-1" style={{ fontSize: '0.9rem' }}>
                  <span className="muted">Tax (5%)</span>
                  <span>{formatINR(cart.tax)}</span>
                </div>
                <hr className="divider" style={{ margin: '10px 0' }} />
                <div className="flex justify-between" style={{ fontWeight: 700, fontSize: '1.1rem', fontFamily: 'var(--font-display)' }}>
                  <span>Total</span>
                  <span>{formatINR(cart.total)}</span>
                </div>
              </div>

              <button
                className="btn btn-primary w-full mt-2"
                onClick={() => {
                  setBagOpen(false);
                  navigate('/checkout');
                }}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
