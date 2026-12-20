import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Heart, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, FALLBACK_IMG } from '../../utils/format';

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, wishlistIds } = useApp();
  const [variant, setVariant] = useState('');

  if (!quickViewProduct) return null;
  const p = quickViewProduct;
  const isSaved = wishlistIds.includes(p._id);
  const selectedVariant = variant || p.variants?.[0]?.label || '';

  return (
    <div className="overlay-backdrop" onClick={() => setQuickViewProduct(null)}>
      <div className="modal-card modal-card-lg" onClick={(e) => e.stopPropagation()}>
        <button
          className="nav-icon-btn"
          style={{ position: 'absolute', top: 18, right: 18 }}
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="form-grid" style={{ alignItems: 'center', gap: 28 }}>
          <div>
            <img
              src={p.images?.[0] || FALLBACK_IMG}
              alt={p.name}
              style={{ width: '100%', height: 380, objectFit: 'cover', borderRadius: 20 }}
            />
          </div>
          <div className="flex-col gap-2">
            <span className="eyebrow">{p.store?.name || p.category}</span>
            <h2 style={{ fontSize: '1.9rem' }}>{p.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="price-now" style={{ fontSize: '1.45rem' }}>{formatINR(p.price)}</span>
              {p.originalPrice > p.price && <span className="price-was">{formatINR(p.originalPrice)}</span>}
              <span className="chip chip-white">
                {p.fulfilmentType === 'MADE_TO_ORDER' ? 'Made to order' : 'Ready to ship'}
              </span>
            </div>
            <p className="muted" style={{ margin: '6px 0 10px' }}>{p.description}</p>

            {p.variants?.length > 0 && (
              <div className="mb-2">
                <span className="eyebrow" style={{ marginBottom: 6 }}>Select Variant</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {p.variants.map((v) => (
                    <button
                      key={v.label}
                      className={`filter-pill ${selectedVariant === v.label ? 'active' : ''}`}
                      onClick={() => setVariant(v.label)}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 mt-2">
              {!p.isPreLaunch && !p.isSoldOut && p.stock > 0 && (
                <button
                  className="btn btn-primary"
                  onClick={async () => {
                    const ok = await addToCart(p._id, { variantLabel: selectedVariant });
                    if (ok) setQuickViewProduct(null);
                  }}
                >
                  <ShoppingBag size={16} /> Add to Bag
                </button>
              )}
              <button
                className={`btn ${isSaved ? 'btn-pink' : 'btn-outline'}`}
                onClick={() => toggleWishlist(p._id)}
              >
                <Heart size={16} fill={isSaved ? '#202027' : 'none'} /> {isSaved ? 'Saved' : 'Wishlist'}
              </button>
              <Link
                to={`/product/${p.slug}`}
                className="btn btn-glass"
                onClick={() => setQuickViewProduct(null)}
              >
                Full Details <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
