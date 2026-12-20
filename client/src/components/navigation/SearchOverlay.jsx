import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowUpRight } from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatINR, FALLBACK_IMG } from '../../utils/format';

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useApp();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ queries: [], products: [], stores: [] });
  const navigate = useNavigate();

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(async () => {
      try {
        const { data } = await api.get('/catalog/suggestions', { params: { q: query } });
        setSuggestions(data);
      } catch (_) {}
    }, 180);
    return () => clearTimeout(t);
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  const submitSearch = (e) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/explore?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="overlay-backdrop" style={{ alignItems: 'flex-start', paddingTop: 72 }} onClick={() => setSearchOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submitSearch} className="flex items-center gap-2">
          <Search size={20} color="var(--muted)" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search handmade earrings, crochet bouquets, thrift jackets, brands..."
            className="input"
            style={{ border: 'none', boxShadow: 'none', fontSize: '1.08rem', padding: '10px 4px', background: 'transparent' }}
          />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
          <button type="button" className="nav-icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
            <X size={18} />
          </button>
        </form>

        <hr className="divider" />

        {suggestions.queries?.length > 0 && (
          <div className="mb-3">
            <span className="eyebrow">Popular searches</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {suggestions.queries.map((q) => (
                <button
                  key={q}
                  className="filter-pill"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/explore?q=${encodeURIComponent(q)}`);
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {suggestions.products?.length > 0 && (
          <div className="mb-3">
            <span className="eyebrow">Products</span>
            <div className="flex-col gap-2 mt-2">
              {suggestions.products.map((p) => (
                <button
                  key={p._id}
                  className="flex items-center justify-between gap-3"
                  style={{
                    padding: 10,
                    borderRadius: 14,
                    border: '1px solid var(--grey)',
                    background: 'var(--white)',
                    textAlign: 'left',
                  }}
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/product/${p.slug}`);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images?.[0] || FALLBACK_IMG}
                      alt={p.name}
                      style={{ width: 46, height: 46, borderRadius: 10, objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontFamily: 'var(--font-display)' }}>{p.name}</div>
                      <div className="muted" style={{ fontSize: '0.82rem' }}>{p.category}</div>
                    </div>
                  </div>
                  <strong>{formatINR(p.price)}</strong>
                </button>
              ))}
            </div>
          </div>
        )}

        {suggestions.stores?.length > 0 && (
          <div>
            <span className="eyebrow">Independent Brands</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {suggestions.stores.map((s) => (
                <button
                  key={s._id}
                  className="btn btn-glass btn-sm"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/brands/${s.slug}`);
                  }}
                >
                  {s.name} ({s.locationCity}) <ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
