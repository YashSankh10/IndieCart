import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Flame,
  Clock,
  ThumbsUp,
  Bell,
  Layers,
  MapPin,
} from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import BrandCard from '../../components/brand/BrandCard';
import { useApp } from '../../context/AppContext';
import { AESTHETICS, formatINR, daysUntil, FALLBACK_IMG } from '../../utils/format';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/catalog/home')
      .then((res) => setData(res.data))
      .catch((err) => toast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handlePreLaunch = async (id, action) => {
    try {
      const res = await api.post(`/catalog/products/${id}/prelaunch`, { action });
      setData((prev) => ({
        ...prev,
        preLaunch: prev.preLaunch.map((p) =>
          p._id === id
            ? { ...p, preLaunchInterestCount: res.data.preLaunchInterestCount, preLaunchVotes: res.data.preLaunchVotes }
            : p
        ),
      }));
      toast(action === 'vote' ? 'Vote counted for this concept' : 'Registered interest (not a purchase)', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 24px' }}>
        <div className="skeleton" style={{ height: 420, borderRadius: 32 }} />
        <div className="product-grid mt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: 340, borderRadius: 24 }} />
          ))}
        </div>
      </div>
    );
  }

  const heroFeatured = data?.featuredStores?.[0];
  const heroMainImg = data?.trending?.[0]?.images?.[0] || FALLBACK_IMG;
  const heroOffsetImg = data?.madeByHand?.[0]?.images?.[0] || FALLBACK_IMG;
  const heroHighlight = data?.trending?.[1] || data?.trending?.[0];

  return (
    <div>
      {/* ASYMMETRIC EDITORIAL HERO — NO CENTERING, SOLID COLOR BLOCKS, LIQUID GLASS */}
      <section className="hero-wrap">
        <div className="hero-block-pink" />
        <div className="hero-block-cyan" />
        <div className="hero-block-yellow" />

        <div className="container">
          <div className="hero-grid">
            <div style={{ textAlign: 'left' }}>
              <span className="chip chip-white" style={{ padding: '7px 14px' }}>
                <Sparkles size={13} /> Discover Independent. Support Local.
              </span>

              <h1 className="hero-title">
                {data?.content?.heroHeadline || (
                  <>
                    GOOD THINGS AREN&apos;T ALWAYS{' '}
                    <span className="serif-accent" style={{ fontWeight: 400 }}>
                      mainstream.
                    </span>
                  </>
                )}
              </h1>

              <p className="hero-copy">
                {data?.content?.heroSubcopy ||
                  'Discover independent brands, one-of-a-kind finds and products made with a little more personality.'}
              </p>

              <div className="hero-cta-row">
                <Link to="/brands" className="btn btn-primary">
                  Explore Brands <ArrowRight size={16} />
                </Link>
                <Link to="/drops" className="btn btn-glass">
                  Explore New Drops
                </Link>
                <Link to="/demand-connect" className="btn btn-yellow">
                  DemandConnect
                </Link>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {['Handmade Jewellery', 'Resin & Crochet', 'Thrift & Vintage', 'Home Bakery'].map((cat) => (
                  <button
                    key={cat}
                    className="filter-pill"
                    onClick={() => navigate(`/explore?category=${encodeURIComponent(cat)}`)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="hero-visual">
              <img src={heroMainImg} alt="Featured independent brand craft" className="hero-main-img" />
              <img src={heroOffsetImg} alt="Handmade detail" className="hero-offset-img" />

              {heroFeatured && (
                <Link to={`/brands/${heroFeatured.slug}`} className="hero-float-card glass-panel">
                  <span className="eyebrow" style={{ fontSize: '0.68rem' }}>Featured Maker</span>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.08rem', marginTop: 4 }}>
                    {heroFeatured.name}
                  </div>
                  <div className="muted flex items-center gap-1" style={{ fontSize: '0.8rem', marginTop: 2 }}>
                    <MapPin size={12} /> {heroFeatured.locationCity} / {heroFeatured.followerCount} followers
                  </div>
                </Link>
              )}

              {heroHighlight && (
                <Link to={`/product/${heroHighlight.slug}`} className="hero-float-tag glass-panel">
                  <div className="chip chip-yellow" style={{ marginBottom: 6 }}>Trending Pick</div>
                  <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '0.96rem' }}>
                    {heroHighlight.name}
                  </div>
                  <div style={{ fontWeight: 700, marginTop: 4 }}>{formatINR(heroHighlight.price)}</div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TRENDING THIS WEEK — Horizontal Scroll */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow"><Flame size={14} color="var(--orange)" /> Trending This Week</span>
              <h2 className="section-title mt-1">
                What everyone is <span className="serif-accent">saving right now.</span>
              </h2>
            </div>
            <Link to="/explore?sort=trending" className="btn btn-outline btn-sm">
              View All <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="h-scroll-row">
            {(data?.trending || []).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* YOUR KIND OF AESTHETIC — Colourful Solid Bento Grid */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Curated Moods</span>
              <h2 className="section-title mt-1">Your kind of aesthetic.</h2>
              <p className="section-subtitle">
                Skip the boring department aisles. Browse independent studios by vibe, palette and silhouette.
              </p>
            </div>
          </div>
          <div className="bento-grid">
            {AESTHETICS.slice(0, 8).map((a, idx) => {
              const spanClass =
                idx === 0 ? 'bento-span-4' : idx === 1 ? 'bento-span-5' : idx === 2 ? 'bento-span-3' : idx === 3 ? 'bento-span-3' : idx === 4 ? 'bento-span-4' : idx === 5 ? 'bento-span-5' : idx === 6 ? 'bento-span-4' : 'bento-span-4';
              return (
                <button
                  key={a.name}
                  className={`bento-tile ${spanClass}`}
                  style={{ background: a.color, color: a.ink }}
                  onClick={() => navigate(`/explore?aesthetic=${encodeURIComponent(a.name)}`)}
                >
                  <div className="flex justify-between items-center w-full">
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.8 }}>
                      Aesthetic
                    </span>
                    <ArrowUpRight size={18} />
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700 }}>{a.name}</div>
                    <div style={{ fontSize: '0.88rem', opacity: 0.82 }}>{a.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* HIDDEN GEMS — Solid Acid Yellow Band */}
      <section className="section-block section-block-yellow">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Independent Spotlight</span>
              <h2 className="section-title mt-1">Hidden Gems.</h2>
              <p className="section-subtitle" style={{ color: 'var(--charcoal-soft)' }}>
                Smaller studios crafting extraordinary pieces that deserve a louder shelf.
              </p>
            </div>
            <Link to="/brands" className="btn btn-primary btn-sm">
              Discover All Brands <ArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid-3">
            {(data?.hiddenGems || []).map((s) => (
              <BrandCard key={s._id} store={s} />
            ))}
          </div>
        </div>
      </section>

      {/* JUST DROPPED & FRESH FINDS */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow"><Clock size={14} /> Just Dropped</span>
              <h2 className="section-title mt-1">Small-batch arrivals.</h2>
            </div>
            <Link to="/drops" className="btn btn-pink btn-sm">
              See Drop Calendar <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {(data?.justDropped || []).slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* MADE BY HAND — Staggered Editorial Grid */}
      <section className="section-block section-block-grey">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Slow Craft</span>
              <h2 className="section-title mt-1">
                Made by <span className="serif-accent">hand.</span>
              </h2>
              <p className="section-subtitle">
                Poured, stitched, baked and illustrated in tiny home studios across India.
              </p>
            </div>
            <Link to="/explore?handmade=true" className="btn btn-outline btn-sm">
              Browse Handmade
            </Link>
          </div>
          <div className="staggered-grid">
            {(data?.madeByHand || []).slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* UNDER ₹500 — Deep Charcoal High-Contrast Band */}
      <section className="section-block section-block-dark">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow" style={{ color: 'var(--yellow)' }}>Pocket-Friendly Indie</span>
              <h2 className="section-title mt-1">Under ₹500.</h2>
              <p className="section-subtitle">
                Small treats, stickers, lip balms and everyday pieces from independent creators.
              </p>
            </div>
            <Link to="/explore?maxPrice=500" className="btn btn-yellow btn-sm">
              Shop Under ₹500 <ArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {(data?.under500 || []).slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ONE-OF-ONE & COLLABORATIVE COLLECTIONS */}
      <section className="section-block">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow"><Layers size={14} color="var(--purple)" /> Collaborative Edits</span>
              <h2 className="section-title mt-1">Two worlds, one drop.</h2>
            </div>
          </div>
          <div className="dash-grid-even">
            {(data?.collections || []).map((c) => (
              <div
                key={c._id}
                style={{
                  borderRadius: 28,
                  overflow: 'hidden',
                  background: c.accentColor || 'var(--pink)',
                  border: '1px solid rgba(32,32,39,0.08)',
                  display: 'grid',
                  gridTemplateColumns: '1fr 0.9fr',
                  minHeight: 260,
                }}
              >
                <div style={{ padding: 28, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span className="chip chip-white">Collaborative Collection</span>
                    <h3 style={{ fontSize: '1.85rem', marginTop: 12 }}>{c.title}</h3>
                    <p style={{ margin: '8px 0 0', fontSize: '0.94rem', color: 'var(--charcoal)' }}>{c.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {c.stores?.map((s) => (
                      <Link key={s._id} to={`/brands/${s.slug}`} className="chip chip-dark">
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </div>
                <img
                  src={c.coverImage || FALLBACK_IMG}
                  alt={c.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRE-LAUNCH DEMAND VALIDATION */}
      {data?.preLaunch?.length > 0 && (
        <section className="section-block section-block-grey">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Pre-Launch Validation</span>
                <h2 className="section-title mt-1">Vote before makers produce.</h2>
                <p className="section-subtitle">
                  Register interest in upcoming prototypes. Interest counts help makers plan runs and are not guaranteed purchases.
                </p>
              </div>
              <Link to="/drops" className="btn btn-outline btn-sm">All Drops</Link>
            </div>
            <div className="dash-grid-even">
              {data.preLaunch.map((p) => (
                <div key={p._id} className="panel-card flex flex-wrap gap-4 items-center">
                  <img
                    src={p.images?.[0] || FALLBACK_IMG}
                    alt={p.name}
                    style={{ width: 140, height: 160, objectFit: 'cover', borderRadius: 18 }}
                  />
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <span className="chip chip-cyan">Prototype Concept</span>
                    <h3 style={{ fontSize: '1.35rem', marginTop: 8 }}>{p.name}</h3>
                    <p className="muted" style={{ fontSize: '0.9rem', margin: '6px 0 12px' }}>{p.description}</p>
                    <div className="flex flex-wrap gap-2">
                      <button className="btn btn-primary btn-sm" onClick={() => handlePreLaunch(p._id, 'interest')}>
                        <Bell size={14} /> Interest ({p.preLaunchInterestCount})
                      </button>
                      <button className="btn btn-yellow btn-sm" onClick={() => handlePreLaunch(p._id, 'vote')}>
                        <ThumbsUp size={14} /> Vote ({p.preLaunchVotes})
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* UPCOMING DROPS + DEMANDCONNECT CTA */}
      <section className="section-block">
        <div className="container">
          <div className="dash-grid-even">
            <div className="panel-card" style={{ background: 'var(--purple)', color: 'var(--white)', border: 'none', padding: 36 }}>
              <span className="chip chip-yellow">Reverse Marketplace</span>
              <h2 style={{ fontSize: '2.2rem', marginTop: 14 }}>Can&apos;t find it? Tell our makers.</h2>
              <p style={{ color: 'rgba(255,255,255,0.88)', marginTop: 10 }}>
                Post what you are looking for — like a customised crochet bouquet under ₹1,000 — and let independent brands quote directly.
              </p>
              <Link to="/demand-connect" className="btn btn-yellow mt-3">
                Open DemandConnect <ArrowRight size={16} />
              </Link>
            </div>

            <div className="panel-card" style={{ background: 'var(--cyan)', color: 'var(--charcoal)', border: 'none', padding: 36 }}>
              <span className="chip chip-dark">Drop Calendar</span>
              <h2 style={{ fontSize: '2.2rem', marginTop: 14 }}>Next live capsules.</h2>
              <div className="flex-col gap-2 mt-3">
                {(data?.upcomingDrops || []).slice(0, 2).map((d) => (
                  <Link
                    key={d._id}
                    to="/drops"
                    className="glass-panel"
                    style={{ padding: 14, borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>{d.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--charcoal-soft)' }}>
                        {d.store?.name} / {d.limitedQuantity} pieces
                      </div>
                    </div>
                    <span className="chip chip-white">
                      {d.status === 'LIVE' ? 'Live' : `${daysUntil(d.launchDate)}d`}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
