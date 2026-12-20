import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import { CATEGORIES, AESTHETICS, CITIES } from '../../utils/format';

export default function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(true);

  const q = params.get('q') || '';
  const category = params.get('category') || 'All';
  const aesthetic = params.get('aesthetic') || 'All';
  const city = params.get('city') || 'All';
  const maxPrice = params.get('maxPrice') || '';
  const sort = params.get('sort') || 'relevance';
  const handmade = params.get('handmade') === 'true';
  const customised = params.get('customised') === 'true';
  const vintage = params.get('vintage') === 'true';
  const limited = params.get('limited') === 'true';
  const oneOfOne = params.get('oneOfOne') === 'true';
  const fulfilment = params.get('fulfilment') || '';

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'All' || value === false) next.delete(key);
    else next.set(key, String(value));
    setParams(next);
  };

  useEffect(() => {
    setLoading(true);
    api
      .get('/catalog/products', {
        params: {
          q,
          category,
          aesthetic,
          city,
          maxPrice,
          sort,
          handmade,
          customised,
          vintage,
          limited,
          oneOfOne,
          fulfilment,
        },
      })
      .then((res) => {
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q, category, aesthetic, city, maxPrice, sort, handmade, customised, vintage, limited, oneOfOne, fulfilment]);

  const clearAll = () => setParams(new URLSearchParams());

  return (
    <div className="container" style={{ padding: '36px 24px 64px' }}>
      <div className="section-header">
        <div>
          <span className="eyebrow">Catalogue Discovery</span>
          <h1 className="section-title mt-1">
            {oneOfOne ? 'One-of-One Archive.' : category !== 'All' ? category : aesthetic !== 'All' ? `${aesthetic} Edit.` : 'Explore Indie Finds.'}
          </h1>
          <p className="section-subtitle">{total} small-batch finds from independent Indian studios.</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <button className="btn btn-glass btn-sm" onClick={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal size={15} /> {showFilters ? 'Hide' : 'Show'} Filters
          </button>
          <select
            className="select"
            style={{ width: 'auto', padding: '9px 14px' }}
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="trending">Trending</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popularity">Popularity</option>
          </select>
        </div>
      </div>

      {/* Search bar */}
      <form
        className="glass-panel flex items-center gap-2 mb-3"
        style={{ padding: '8px 10px 8px 18px', borderRadius: 999 }}
        onSubmit={(e) => {
          e.preventDefault();
          updateParam('q', searchInput.trim());
        }}
      >
        <Search size={18} color="var(--muted)" />
        <input
          className="input"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search products, brands, tags or aesthetics..."
          style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: '8px 4px' }}
        />
        {searchInput && (
          <button type="button" className="btn-ghost" onClick={() => { setSearchInput(''); updateParam('q', ''); }}>
            <X size={16} />
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-sm">Search</button>
      </form>

      {/* Filter Panel */}
      {showFilters && (
        <div className="panel-card mb-3">
          <div className="flex flex-wrap gap-2 mb-3">
            <button className={`filter-pill ${category === 'All' ? 'active' : ''}`} onClick={() => updateParam('category', 'All')}>
              All Categories
            </button>
            {CATEGORIES.map((c) => (
              <button key={c} className={`filter-pill ${category === c ? 'active' : ''}`} onClick={() => updateParam('category', c)}>
                {c}
              </button>
            ))}
          </div>

          <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
            <div className="field">
              <label>Aesthetic</label>
              <select className="select" value={aesthetic} onChange={(e) => updateParam('aesthetic', e.target.value)}>
                <option value="All">All Aesthetics</option>
                {AESTHETICS.map((a) => (
                  <option key={a.name} value={a.name}>{a.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Brand City</label>
              <select className="select" value={city} onChange={(e) => updateParam('city', e.target.value)}>
                <option value="All">All Cities</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Max Price (INR)</label>
              <input
                className="input"
                type="number"
                placeholder="e.g. 500 or 1500"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
              />
            </div>
            <div className="field">
              <label>Fulfilment</label>
              <select className="select" value={fulfilment} onChange={(e) => updateParam('fulfilment', e.target.value)}>
                <option value="">Any</option>
                <option value="READY_TO_SHIP">Ready to Ship</option>
                <option value="MADE_TO_ORDER">Made to Order</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-3 items-center">
            {[
              ['handmade', handmade, 'Handmade'],
              ['customised', customised, 'Customised'],
              ['vintage', vintage, 'Vintage'],
              ['limited', limited, 'Limited Edition'],
              ['oneOfOne', oneOfOne, 'One of One'],
            ].map(([key, active, label]) => (
              <button key={key} className={`filter-pill ${active ? 'active' : ''}`} onClick={() => updateParam(key, !active)}>
                {label}
              </button>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>Clear all</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="product-grid">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="skeleton" style={{ height: 340, borderRadius: 24 }} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="state-box">
          <h3>No matching finds yet</h3>
          <p className="muted">Try broadening your filters or post a request on DemandConnect so independent makers can quote you.</p>
          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={clearAll}>Reset Filters</button>
          </div>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
