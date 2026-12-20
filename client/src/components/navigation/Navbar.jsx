import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function Navbar({ campaignBanner }) {
  const { user, logout, cart, wishlistIds, setBagOpen, setSearchOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Discover' },
    { to: '/explore', label: 'Categories' },
    { to: '/drops', label: 'New Drops' },
    { to: '/brands', label: 'Find Brands' },
    { to: '/demand-connect', label: 'DemandConnect' },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <>
      {campaignBanner?.campaignBannerActive && (
        <div
          className="campaign-strip"
          style={{ background: campaignBanner.campaignBannerAccent || '#E9F45B' }}
        >
          {campaignBanner.campaignBannerText}
        </div>
      )}

      <div className="nav-shell">
        <header className="nav-bar">
          <Link to="/" className="wordmark" aria-label="IndieCart Home">
            <span className="wordmark-dot" />
            <span>
              Indie<span style={{ color: 'var(--pink)' }}>Cart</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              className="nav-icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search IndieCart"
              title="Search"
            >
              <Search size={18} />
            </button>

            <button
              className="nav-icon-btn"
              onClick={() => navigate(user ? '/account?tab=wishlist' : '/login')}
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart size={18} />
              {wishlistIds.length > 0 && <span className="badge-count">{wishlistIds.length}</span>}
            </button>

            <button
              className="nav-icon-btn"
              onClick={() => setBagOpen(true)}
              aria-label="Shopping Bag"
              title="Shopping Bag"
            >
              <ShoppingBag size={18} />
              {cart.itemCount > 0 && (
                <span key={cart.itemCount} className="badge-count" style={{ background: 'var(--yellow)' }}>
                  {cart.itemCount}
                </span>
              )}
            </button>

            {user?.role === 'VENDOR' && (
              <Link to="/vendor" className="btn btn-pink btn-sm" title="Vendor Dashboard">
                <LayoutDashboard size={15} />
                <span>Studio</span>
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="btn btn-yellow btn-sm" title="Admin Control">
                <ShieldCheck size={15} />
                <span>Admin</span>
              </Link>
            )}

            {user ? (
              <Link to="/account" className="nav-icon-btn" aria-label="Account" title={user.name}>
                <User size={18} />
              </Link>
            ) : (
              <Link to="/login" className="btn btn-primary btn-sm">
                Sign In
              </Link>
            )}

            <button
              className="nav-icon-btn mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open Menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </header>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer" onClick={() => setMobileOpen(false)}>
          <div className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <span className="wordmark">
                <span className="wordmark-dot" />
                IndieCart
              </span>
              <button className="nav-icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close Menu">
                <X size={18} />
              </button>
            </div>

            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="btn btn-glass"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}

            <hr className="divider" />
            <Link to="/group-buying" className="nav-link" onClick={() => setMobileOpen(false)}>
              Group Buying
            </Link>
            <Link to="/explore?oneOfOne=true" className="nav-link" onClick={() => setMobileOpen(false)}>
              One-of-One Archive
            </Link>

            {user ? (
              <>
                <Link to="/account" className="btn btn-primary mt-2" onClick={() => setMobileOpen(false)}>
                  <User size={16} /> My Account
                </Link>
                {user.role === 'VENDOR' && (
                  <Link to="/vendor" className="btn btn-pink" onClick={() => setMobileOpen(false)}>
                    <LayoutDashboard size={16} /> Vendor Dashboard
                  </Link>
                )}
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="btn btn-yellow" onClick={() => setMobileOpen(false)}>
                    <ShieldCheck size={16} /> Admin Dashboard
                  </Link>
                )}
                <button className="btn btn-outline" onClick={handleLogout}>
                  <LogOut size={16} /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary mt-2" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-pink" onClick={() => setMobileOpen(false)}>
                  Join IndieCart
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
