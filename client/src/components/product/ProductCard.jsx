import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, FALLBACK_IMG } from '../../utils/format';

export default function ProductCard({ product }) {
  const { wishlistIds, toggleWishlist, addToCart, setQuickViewProduct } = useApp();
  const isSaved = wishlistIds.includes(product._id);
  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.images?.[0] || FALLBACK_IMG}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMG;
            }}
          />
        </Link>

        <div className="product-badges">
          {product.isOneOfOne && <span className="chip chip-yellow">One of One</span>}
          {product.isSoldOut && <span className="chip chip-dark">Sold Out</span>}
          {!product.isOneOfOne && product.isLimitedEdition && <span className="chip chip-purple">Limited</span>}
          {!product.isOneOfOne && product.isVintage && <span className="chip chip-orange">Vintage</span>}
          {!product.isOneOfOne && product.isCustomised && <span className="chip chip-pink">Customised</span>}
          {!product.isOneOfOne && !product.isCustomised && product.isHandmade && (
            <span className="chip chip-white">Handmade</span>
          )}
          {discount > 0 && <span className="chip chip-cyan">-{discount}%</span>}
        </div>

        <div className="product-quick-actions">
          <button
            className={`product-overlay-btn ${isSaved ? 'saved' : ''}`}
            onClick={() => toggleWishlist(product._id)}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            title="Wishlist"
          >
            <Heart size={16} fill={isSaved ? '#202027' : 'none'} />
          </button>
          <button
            className="product-overlay-btn"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view"
            title="Quick View"
          >
            <Eye size={16} />
          </button>
        </div>
      </div>

      <div className="product-body">
        <div className="product-brand-row">
          <Link to={product.store?.slug ? `/brands/${product.store.slug}` : '#'}>
            {product.store?.name || 'Indie Maker'}
          </Link>
          <span>{product.fulfilmentType === 'MADE_TO_ORDER' ? 'Made to Order' : 'Ready'}</span>
        </div>

        <Link to={`/product/${product.slug}`} className="product-name">
          {product.name}
        </Link>

        <div className="product-price-row">
          <div>
            <span className="price-now">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="price-was">{formatINR(product.originalPrice)}</span>
            )}
          </div>

          {!product.isPreLaunch && !product.isSoldOut && product.stock > 0 ? (
            <button
              className="btn btn-primary btn-sm"
              style={{ padding: '7px 12px' }}
              onClick={() => addToCart(product._id, { variantLabel: product.variants?.[0]?.label || '' })}
              aria-label={`Add ${product.name} to bag`}
            >
              <ShoppingBag size={14} /> Add
            </button>
          ) : (
            <Link to={`/product/${product.slug}`} className="btn btn-outline btn-sm" style={{ padding: '6px 11px' }}>
              {product.isPreLaunch ? 'Concept' : 'View'}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
