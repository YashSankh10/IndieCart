import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, ArrowUpRight } from 'lucide-react';
import { FALLBACK_IMG } from '../../utils/format';

export default function BrandCard({ store }) {
  return (
    <Link to={`/brands/${store.slug}`} className="brand-card">
      <div className="brand-cover" style={{ background: store.accentColor || 'var(--grey)' }}>
        <img
          src={store.coverImage || FALLBACK_IMG}
          alt={store.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
        <img
          src={store.logo || FALLBACK_IMG}
          alt={`${store.name} logo`}
          className="brand-avatar"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
      </div>

      <div className="brand-body">
        <div className="flex items-center justify-between gap-2">
          <h3 style={{ fontSize: '1.18rem', fontWeight: 700 }}>{store.name}</h3>
          <ArrowUpRight size={17} color="var(--muted)" />
        </div>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--charcoal-soft)', lineHeight: 1.4 }}>
          {store.tagline || store.description}
        </p>

        <div className="flex items-center justify-between flex-wrap gap-2 mt-2" style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          <span className="flex items-center gap-1">
            <MapPin size={13} /> {store.locationCity}
          </span>
          <span className="flex items-center gap-1">
            <Users size={13} /> {store.followerCount || 0} followers
          </span>
        </div>

        <div className="flex flex-wrap gap-1 mt-2">
          <span className="chip" style={{ background: store.accentColor || 'var(--yellow)' }}>
            {store.category}
          </span>
          {store.isHiddenGem && <span className="chip chip-white">Hidden Gem</span>}
        </div>
      </div>
    </Link>
  );
}
