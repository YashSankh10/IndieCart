import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="wordmark" style={{ color: 'var(--cream)', fontSize: '1.6rem' }}>
              <span className="wordmark-dot" style={{ borderColor: 'var(--cream)' }} />
              <span>
                Indie<span style={{ color: 'var(--pink)' }}>Cart</span>
              </span>
            </div>
            <p style={{ color: 'rgba(250,248,243,0.7)', marginTop: 12, maxWidth: 320 }}>
              Discover Independent. Support Local. A discovery-first home for emerging Instagram brands,
              makers, thrift archivists and small-batch creators.
            </p>
            <Link to="/register?role=VENDOR" className="btn btn-yellow btn-sm mt-3">
              Open Your Storefront <ArrowUpRight size={15} />
            </Link>
          </div>

          <div>
            <h4 style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--yellow)', marginBottom: 14 }}>
              Discover
            </h4>
            <Link to="/explore" className="footer-link">All Finds</Link>
            <Link to="/brands" className="footer-link">Independent Brands</Link>
            <Link to="/drops" className="footer-link">New Drops & Pre-Launch</Link>
            <Link to="/explore?oneOfOne=true" className="footer-link">One-of-One Archive</Link>
            <Link to="/explore?maxPrice=500" className="footer-link">Under Rs 500</Link>
          </div>

          <div>
            <h4 style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--cyan)', marginBottom: 14 }}>
              Community
            </h4>
            <Link to="/demand-connect" className="footer-link">DemandConnect</Link>
            <Link to="/group-buying" className="footer-link">Group Buying</Link>
            <Link to="/account?tab=loyalty" className="footer-link">Loyalty Points</Link>
            <Link to="/account?tab=custom" className="footer-link">Custom Requests</Link>
          </div>

          <div>
            <h4 style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--pink)', marginBottom: 14 }}>
              Workspaces
            </h4>
            <Link to="/login" className="footer-link">Customer Sign In</Link>
            <Link to="/vendor" className="footer-link">Vendor Business OS</Link>
            <Link to="/admin" className="footer-link">Admin Control</Link>
            <p style={{ color: 'rgba(250,248,243,0.45)', fontSize: '0.8rem', marginTop: 14 }}>
              Demo environment uses seeded data. Prototype payments are simulated locally; no real charges are made.
            </p>
          </div>
        </div>

        <hr style={{ border: 0, height: 1, background: 'rgba(255,255,255,0.12)', margin: '36px 0 20px' }} />
        <div className="flex justify-between items-center flex-wrap gap-2" style={{ fontSize: '0.84rem', color: 'rgba(250,248,243,0.55)' }}>
          <span>IndieCart — Independent Brand Marketplace</span>
          <span>No fast fashion. No algorithms hiding small makers.</span>
        </div>
      </div>
    </footer>
  );
}
