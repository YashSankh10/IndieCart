import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Users, Instagram, MessageSquarePlus, Share2, X } from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import ProductCard from '../../components/product/ProductCard';
import { formatDate, FALLBACK_IMG } from '../../utils/format';

export default function BrandStorefrontPage() {
  const { slug } = useParams();
  const { user, toast } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [customOpen, setCustomOpen] = useState(false);
  const [customForm, setCustomForm] = useState({ title: '', description: '', budget: '', desiredDeliveryDate: '', requirements: '' });

  useEffect(() => {
    setLoading(true);
    api
      .get(`/catalog/stores/${slug}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 24px' }}>
        <div className="skeleton" style={{ height: 360, borderRadius: 32 }} />
      </div>
    );
  }

  if (!data?.store) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <div className="state-box">
          <h2>Storefront not found</h2>
          <Link to="/brands" className="btn btn-primary">Explore Brands</Link>
        </div>
      </div>
    );
  }

  const { store, products, reviews, drops, isFollowing } = data;

  const toggleFollow = async () => {
    if (!user) return toast('Sign in to follow independent brands', 'error');
    try {
      const res = await api.post(`/customer/following/${store._id}/toggle`);
      setData((prev) => ({
        ...prev,
        isFollowing: res.data.following,
        store: { ...prev.store, followerCount: res.data.followerCount },
      }));
      toast(res.data.following ? `Following ${store.name}` : `Unfollowed ${store.name}`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const shareUrl = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    toast('Storefront link copied to clipboard', 'success');
  };

  const submitCustomRequest = async (e) => {
    e.preventDefault();
    if (!user) return toast('Sign in to send a custom order request', 'error');
    try {
      await api.post('/customer/custom-requests', { ...customForm, storeId: store._id });
      toast('Custom request sent directly to the maker!', 'success');
      setCustomOpen(false);
      setCustomForm({ title: '', description: '', budget: '', desiredDeliveryDate: '', requirements: '' });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div style={{ paddingBottom: 64 }}>
      {/* Storefront Hero Banner */}
      <div style={{ position: 'relative', background: store.accentColor || 'var(--pink)', padding: '32px 0 48px' }}>
        <div className="container">
          <div style={{ borderRadius: 32, overflow: 'hidden', position: 'relative', height: 320, border: '1px solid rgba(255,255,255,0.65)' }}>
            <img src={store.coverImage || FALLBACK_IMG} alt={store.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>

          <div
            className="glass-panel flex justify-between items-center flex-wrap gap-4"
            style={{ borderRadius: 28, padding: 24, marginTop: -56, position: 'relative', zIndex: 3 }}
          >
            <div className="flex items-center gap-3 flex-wrap">
              <img
                src={store.logo || FALLBACK_IMG}
                alt={store.name}
                style={{ width: 84, height: 84, borderRadius: 22, objectFit: 'cover', border: '3px solid var(--white)' }}
              />
              <div>
                <span className="chip chip-dark">{store.category}</span>
                <h1 style={{ fontSize: 'clamp(1.8rem, 3.4vw, 2.6rem)', marginTop: 6 }}>{store.name}</h1>
                <div className="flex flex-wrap items-center gap-3 muted" style={{ fontSize: '0.88rem', marginTop: 4 }}>
                  <span className="flex items-center gap-1"><MapPin size={14} /> {store.locationCity}</span>
                  <span className="flex items-center gap-1"><Users size={14} /> {store.followerCount} followers</span>
                  {store.instagramUrl && (
                    <a href={store.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1" style={{ fontWeight: 700, color: 'var(--charcoal)' }}>
                      <Instagram size={14} /> Instagram
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button className={`btn ${isFollowing ? 'btn-outline' : 'btn-primary'}`} onClick={toggleFollow}>
                {isFollowing ? 'Following' : 'Follow Brand'}
              </button>
              <button className="btn btn-yellow" onClick={() => setCustomOpen(true)}>
                <MessageSquarePlus size={16} /> Custom Order
              </button>
              <button className="btn btn-icon btn-glass" onClick={shareUrl} aria-label="Share storefront">
                <Share2 size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mt-4">
        {/* Story & Collections */}
        <div className="dash-grid-2 mb-4">
          <div className="panel-card">
            <span className="eyebrow">The Maker Story</span>
            <h2 style={{ fontSize: '1.6rem', marginTop: 8 }}>{store.tagline}</h2>
            <p className="muted mt-2" style={{ marginBottom: 0 }}>{store.makerStory || store.description}</p>
          </div>
          <div className="panel-card">
            <span className="eyebrow">Collections</span>
            <div className="flex-col gap-2 mt-2">
              {(store.collections || []).length === 0 ? (
                <p className="muted">All releases listed in catalogue below.</p>
              ) : (
                store.collections.map((c) => (
                  <div key={c.name} style={{ padding: 12, borderRadius: 14, background: 'var(--cream)' }}>
                    <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>{c.name}</div>
                    <div className="muted" style={{ fontSize: '0.84rem' }}>{c.description}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {drops.length > 0 && (
          <div className="mb-4">
            <h2 style={{ fontSize: '1.7rem', marginBottom: 14 }}>Upcoming & Live Drops</h2>
            <div className="dash-grid-even">
              {drops.map((d) => (
                <div key={d._id} className="panel-card flex items-center gap-3">
                  <img src={d.previewImage || FALLBACK_IMG} alt={d.title} style={{ width: 90, height: 90, borderRadius: 16, objectFit: 'cover' }} />
                  <div>
                    <span className="chip chip-pink">{d.status}</span>
                    <h3 style={{ fontSize: '1.15rem', marginTop: 4 }}>{d.title}</h3>
                    <div className="muted" style={{ fontSize: '0.84rem' }}>
                      {d.limitedQuantity} pieces — Launch {formatDate(d.launchDate)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <h2 style={{ fontSize: '1.9rem', marginBottom: 18 }}>Catalogue ({products.length})</h2>
        <div className="product-grid mb-4">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>

        {reviews.length > 0 && (
          <section className="mt-4">
            <h2 style={{ fontSize: '1.7rem', marginBottom: 14 }}>Customer Love</h2>
            <div className="product-grid-3">
              {reviews.map((r) => (
                <div key={r._id} className="panel-card">
                  <div className="flex justify-between">
                    <strong>{r.user?.name || 'Buyer'}</strong>
                    <span className="chip chip-yellow">{r.rating} / 5</span>
                  </div>
                  <p className="muted mt-2" style={{ fontSize: '0.9rem', marginBottom: 6 }}>{r.comment}</p>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>{r.product?.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Custom Request Modal */}
      {customOpen && (
        <div className="overlay-backdrop" onClick={() => setCustomOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="nav-icon-btn" style={{ position: 'absolute', top: 18, right: 18 }} onClick={() => setCustomOpen(false)}>
              <X size={18} />
            </button>
            <span className="eyebrow">Skip the Instagram DMs</span>
            <h2 style={{ fontSize: '1.8rem', marginTop: 6 }}>Request a Custom Order from {store.name}</h2>
            <form onSubmit={submitCustomRequest} className="flex-col gap-3 mt-3">
              <div className="field">
                <label>What would you like made?</label>
                <input className="input" required value={customForm.title} onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })} placeholder="e.g. Custom pastel resin bookmark set" />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea className="textarea" required value={customForm.description} onChange={(e) => setCustomForm({ ...customForm, description: e.target.value })} placeholder="Colours, size, flowers, text or inspiration..." />
              </div>
              <div className="form-grid">
                <div className="field">
                  <label>Budget (INR)</label>
                  <input className="input" type="number" required value={customForm.budget} onChange={(e) => setCustomForm({ ...customForm, budget: e.target.value })} placeholder="1000" />
                </div>
                <div className="field">
                  <label>Desired delivery date</label>
                  <input className="input" type="date" value={customForm.desiredDeliveryDate} onChange={(e) => setCustomForm({ ...customForm, desiredDeliveryDate: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Special requirements (optional)</label>
                <input className="input" value={customForm.requirements} onChange={(e) => setCustomForm({ ...customForm, requirements: e.target.value })} placeholder="Gift wrap, handwritten note, allergen notes..." />
              </div>
              <button type="submit" className="btn btn-primary">Send Request to Maker</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
