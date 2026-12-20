import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Truck,
  Clock,
  Star,
  Flag,
  ThumbsUp,
  Bell,
  ArrowUpRight,
  Minus,
  Plus,
} from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import ProductCard from '../../components/product/ProductCard';
import { formatINR, formatDate, FALLBACK_IMG } from '../../utils/format';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, addToCart, toggleWishlist, wishlistIds, toast } = useApp();
  const [payload, setPayload] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setActiveImg(0);
    setQty(1);
    api
      .get(`/catalog/products/${slug}`)
      .then((res) => {
        setPayload(res.data);
        setVariant(res.data.product?.variants?.[0]?.label || '');
      })
      .catch(() => setPayload(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 24px' }}>
        <div className="skeleton" style={{ height: 500, borderRadius: 28 }} />
      </div>
    );
  }

  if (!payload?.product) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <div className="state-box">
          <h2>Product not found</h2>
          <Link to="/explore" className="btn btn-primary">Back to Explore</Link>
        </div>
      </div>
    );
  }

  const { product: p, reviews = [], similar = [], moreFromBrand = [], recentlyViewed = [] } = payload;
  const isSaved = wishlistIds.includes(p._id);
  const discount = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return toast('Sign in to post a review', 'error');
    try {
      const { data } = await api.post(`/catalog/products/${p._id}/reviews`, reviewForm);
      setPayload((prev) => ({ ...prev, reviews: [data.review, ...prev.reviews] }));
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast(`Review posted! +${data.pointsEarned} loyalty points earned.`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleReport = async () => {
    try {
      await api.post(`/catalog/products/${p._id}/report`, { reason: 'Flagged by shopper for review' });
      toast('Listing reported to IndieCart moderation.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handlePreLaunch = async (action) => {
    try {
      const { data } = await api.post(`/catalog/products/${p._id}/prelaunch`, { action });
      setPayload((prev) => ({
        ...prev,
        product: { ...prev.product, ...data },
      }));
      toast(action === 'vote' ? 'Design vote added!' : 'Interest registered (not a confirmed order).', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '32px 24px 64px' }}>
      <div className="flex items-center gap-2 muted mb-3" style={{ fontSize: '0.86rem' }}>
        <Link to="/">Discover</Link> / <Link to={`/explore?category=${encodeURIComponent(p.category)}`}>{p.category}</Link> /{' '}
        <span style={{ color: 'var(--charcoal)' }}>{p.name}</span>
      </div>

      <div className="dash-grid-even" style={{ gap: 40, alignItems: 'start' }}>
        {/* Image Gallery */}
        <div>
          <div style={{ borderRadius: 28, overflow: 'hidden', background: 'var(--grey)', border: '1px solid var(--grey)' }}>
            <img
              src={p.images?.[activeImg] || FALLBACK_IMG}
              alt={p.name}
              style={{ width: '100%', height: 520, objectFit: 'cover' }}
              onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
            />
          </div>
          {p.images?.length > 1 && (
            <div className="flex gap-2 mt-2">
              {p.images.map((img, i) => (
                <button
                  key={img + i}
                  onClick={() => setActiveImg(i)}
                  style={{
                    border: activeImg === i ? '2px solid var(--charcoal)' : '2px solid transparent',
                    borderRadius: 14,
                    padding: 0,
                    overflow: 'hidden',
                    width: 82,
                    height: 82,
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-col gap-3">
          <div className="flex flex-wrap gap-1">
            <span className={`chip ${p.fulfilmentType === 'MADE_TO_ORDER' ? 'chip-purple' : 'chip-cyan'}`}>
              {p.fulfilmentType === 'MADE_TO_ORDER' ? 'Made to Order' : 'Ready to Ship'}
            </span>
            {p.isOneOfOne && <span className="chip chip-yellow">One of One</span>}
            {p.isHandmade && <span className="chip chip-white">Handmade</span>}
            {p.isCustomised && <span className="chip chip-pink">Customisable</span>}
            {p.isVintage && <span className="chip chip-orange">Vintage</span>}
            {p.isLimitedEdition && <span className="chip chip-dark">Limited Edition</span>}
          </div>

          <Link to={`/brands/${p.store?.slug}`} className="eyebrow" style={{ fontSize: '0.84rem' }}>
            {p.store?.name} — {p.store?.locationCity} <ArrowUpRight size={14} />
          </Link>

          <h1 style={{ fontSize: 'clamp(2rem, 3.6vw, 2.9rem)' }}>{p.name}</h1>

          <div className="flex items-center gap-3 flex-wrap">
            <span className="price-now" style={{ fontSize: '1.85rem' }}>{formatINR(p.price)}</span>
            {p.originalPrice > p.price && (
              <>
                <span className="price-was" style={{ fontSize: '1.15rem' }}>{formatINR(p.originalPrice)}</span>
                <span className="chip chip-cyan">Save {discount}%</span>
              </>
            )}
            <span className="flex items-center gap-1" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              <Star size={15} fill="#202027" /> {p.ratingAvg || '4.8'} ({reviews.length || p.ratingCount} reviews)
            </span>
          </div>

          <p style={{ color: 'var(--charcoal-soft)', fontSize: '1.02rem', margin: 0 }}>{p.description}</p>

          {p.variants?.length > 0 && (
            <div>
              <span className="eyebrow">Variant</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {p.variants.map((v) => (
                  <button
                    key={v.label}
                    className={`filter-pill ${variant === v.label ? 'active' : ''}`}
                    onClick={() => setVariant(v.label)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {p.isCustomised && (
            <div className="field">
              <label>{p.customisationPrompt || 'Customisation Instructions'}</label>
              <input
                className="input"
                placeholder="Add colour, initials, message or notes for the maker..."
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
              />
            </div>
          )}

          {!p.isPreLaunch ? (
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <div className="flex items-center gap-2" style={{ background: 'var(--grey)', borderRadius: 999, padding: 5 }}>
                <button className="nav-icon-btn" style={{ width: 32, height: 32 }} onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Minus size={14} />
                </button>
                <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
                <button
                  className="nav-icon-btn"
                  style={{ width: 32, height: 32 }}
                  onClick={() => setQty((q) => Math.min(Math.max(1, p.stock), q + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                className="btn btn-primary"
                disabled={p.isSoldOut || p.stock < 1}
                onClick={() => addToCart(p._id, { quantity: qty, variantLabel: variant, customisationNote: customNote })}
              >
                <ShoppingBag size={17} /> {p.isSoldOut || p.stock < 1 ? 'Sold Out' : 'Add to Bag'}
              </button>

              <button
                className="btn btn-pink"
                disabled={p.isSoldOut || p.stock < 1}
                onClick={async () => {
                  const ok = await addToCart(p._id, { quantity: qty, variantLabel: variant, customisationNote: customNote, openDrawer: false });
                  if (ok) navigate('/checkout');
                }}
              >
                Buy Now
              </button>

              <button className={`btn btn-icon ${isSaved ? 'btn-pink' : 'btn-outline'}`} onClick={() => toggleWishlist(p._id)} aria-label="Wishlist">
                <Heart size={18} fill={isSaved ? '#202027' : 'none'} />
              </button>
            </div>
          ) : (
            <div className="panel-card" style={{ background: 'var(--yellow)' }}>
              <strong>Pre-Launch Prototype Concept</strong>
              <p style={{ margin: '6px 0 12px', fontSize: '0.9rem' }}>
                Register interest before manufacturing starts. This is not a confirmed order or payment.
              </p>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-primary btn-sm" onClick={() => handlePreLaunch('interest')}>
                  <Bell size={14} /> Register Interest ({p.preLaunchInterestCount})
                </button>
                <button className="btn btn-glass btn-sm" onClick={() => handlePreLaunch('vote')}>
                  <ThumbsUp size={14} /> Vote for Design ({p.preLaunchVotes})
                </button>
              </div>
            </div>
          )}

          {/* Stock & Shipping */}
          <div className="solid-surface" style={{ borderRadius: 20, padding: 16 }}>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="flex items-center gap-2" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                <Truck size={16} /> Estimated dispatch: {p.estimatedDispatchDays || 3} days
              </span>
              <span className={`chip ${p.stock <= 5 ? 'chip-warning' : 'chip-success'}`}>
                {p.isPreLaunch ? 'Prototype' : p.stock === 0 ? 'Sold out' : p.isOneOfOne ? 'Only 1 exists' : `${p.stock} in stock`}
              </span>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2 mt-2 muted" style={{ fontSize: '0.84rem' }}>
              <span className="flex items-center gap-1"><Clock size={14} /> {p.shippingNote}</span>
              <button className="btn-ghost flex items-center gap-1" style={{ fontSize: '0.78rem', padding: 4 }} onClick={handleReport}>
                <Flag size={13} /> Report listing
              </button>
            </div>
          </div>

          {/* About the Maker */}
          {p.store && (
            <div className="glass-panel" style={{ borderRadius: 22, padding: 20 }}>
              <div className="flex items-center gap-3">
                <img
                  src={p.store.logo || FALLBACK_IMG}
                  alt={p.store.name}
                  style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <span className="eyebrow">About the Maker</span>
                  <h3 style={{ fontSize: '1.15rem' }}>{p.store.name}</h3>
                </div>
                <Link to={`/brands/${p.store.slug}`} className="btn btn-outline btn-sm">
                  Visit Storefront
                </Link>
              </div>
              <p className="muted mt-2" style={{ fontSize: '0.9rem', marginBottom: 0 }}>{p.store.makerStory || p.store.tagline}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-4" style={{ paddingTop: 40 }}>
        <div className="dash-grid-2">
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: 16 }}>Customer Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <div className="state-box">
                <p className="muted">No reviews yet. Be the first to share your thoughts and earn 35 loyalty points.</p>
              </div>
            ) : (
              <div className="flex-col gap-3">
                {reviews.map((r) => (
                  <div key={r._id} className="panel-card">
                    <div className="flex justify-between items-center">
                      <strong>{r.user?.name || 'Verified Buyer'}</strong>
                      <span className="chip chip-yellow">{r.rating} / 5</span>
                    </div>
                    {r.title && <div style={{ fontWeight: 700, marginTop: 6 }}>{r.title}</div>}
                    <p className="muted" style={{ margin: '6px 0 4px' }}>{r.comment}</p>
                    <span className="muted" style={{ fontSize: '0.78rem' }}>{formatDate(r.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: 12 }}>Write a review</h3>
            <form onSubmit={submitReview} className="flex-col gap-2">
              <div className="field">
                <label>Rating</label>
                <select className="select" value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} Stars</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Headline</label>
                <input className="input" value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} placeholder="What stood out?" />
              </div>
              <div className="field">
                <label>Your review</label>
                <textarea className="textarea" required value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Share quality, fit, packaging or delivery notes..." />
              </div>
              <button type="submit" className="btn btn-primary">Post Review (+35 pts)</button>
            </form>
          </div>
        </div>
      </section>

      {moreFromBrand.length > 0 && (
        <section className="mt-4" style={{ paddingTop: 28 }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 18 }}>More from {p.store?.name}</h2>
          <div className="product-grid">{moreFromBrand.map((x) => <ProductCard key={x._id} product={x} />)}</div>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-4" style={{ paddingTop: 28 }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 18 }}>Similar independent finds</h2>
          <div className="product-grid">{similar.map((x) => <ProductCard key={x._id} product={x} />)}</div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="mt-4" style={{ paddingTop: 28 }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: 18 }}>Recently viewed</h2>
          <div className="product-grid">{recentlyViewed.map((x) => <ProductCard key={x._id} product={x} />)}</div>
        </section>
      )}
    </div>
  );
}
