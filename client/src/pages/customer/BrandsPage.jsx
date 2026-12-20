import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import BrandCard from '../../components/brand/BrandCard';
import { CATEGORIES, CITIES } from '../../utils/format';

export default function BrandsPage() {
  const [stores, setStores] = useState([]);
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('All');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get('/catalog/stores', { params: { category, city, q } })
      .then((res) => setStores(res.data.stores || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, city, q]);

  return (
    <div className="container" style={{ padding: '36px 24px 64px' }}>
      <div className="section-header">
        <div>
          <span className="eyebrow">Independent Directory</span>
          <h1 className="section-title mt-1">
            Find <span className="serif-accent">independent brands.</span>
          </h1>
          <p className="section-subtitle">
            Explore Instagram-born studios, home bakers, thrift curators and makers across India.
          </p>
        </div>
      </div>

      <div className="panel-card mb-4">
        <div className="form-grid" style={{ gridTemplateColumns: '1.4fr 1fr 0.8fr' }}>
          <input className="input" placeholder="Search brand name or craft..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="select" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="All">All Cities</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="product-grid-3">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 320, borderRadius: 24 }} />)}
        </div>
      ) : (
        <div className="product-grid-3">
          {stores.map((s) => <BrandCard key={s._id} store={s} />)}
        </div>
      )}
    </div>
  );
}
