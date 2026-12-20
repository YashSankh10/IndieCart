import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, Heart, Users, Bell, Sparkles, MessageSquare, User as UserIcon } from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import ProductCard from '../../components/product/ProductCard';
import BrandCard from '../../components/brand/BrandCard';
import { formatINR, formatDate, statusChipClass } from '../../utils/format';

export default function AccountPage() {
  const { user, logout, toast, notifications, markNotificationsRead, loadSession } = useApp();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [wishlists, setWishlists] = useState([]);
  const [follows, setFollows] = useState([]);
  const [loyalty, setLoyalty] = useState({ balance: 0, transactions: [] });
  const [customReqs, setCustomReqs] = useState([]);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '' });
  const [newListName, setNewListName] = useState('');

  useEffect(() => {
    if (!user) return;
    setProfile({ name: user.name, phone: user.phone || '', city: user.city || '' });
    Promise.all([
      api.get('/customer/orders').then((r) => setOrders(r.data.orders || [])),
      api.get('/customer/wishlists').then((r) => setWishlists(r.data.wishlists || [])),
      api.get('/customer/following').then((r) => setFollows(r.data.follows || [])),
      api.get('/customer/loyalty').then((r) => setLoyalty(r.data)),
      api.get('/customer/custom-requests').then((r) => setCustomReqs(r.data.requests || [])),
    ]).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <div className="state-box">
          <h2>Sign in to view your account</h2>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  const tabs = [
    ['orders', 'Orders', Package],
    ['wishlist', 'Wishlist', Heart],
    ['following', 'Followed Brands', Users],
    ['custom', 'Custom Requests', MessageSquare],
    ['loyalty', 'Loyalty Points', Sparkles],
    ['notifications', 'Notifications', Bell],
    ['profile', 'Profile', UserIcon],
  ];

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/auth/profile', profile);
      await loadSession();
      toast('Profile updated', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const createCollection = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    try {
      const { data } = await api.post('/customer/wishlists/collections', { name: newListName });
      setWishlists((prev) => [...prev, data.wishlist]);
      setNewListName('');
      toast('Wishlist collection created', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const acceptQuote = async (id) => {
    try {
      const { data } = await api.post(`/customer/custom-requests/${id}/accept`);
      setCustomReqs((prev) => prev.map((r) => (r._id === id ? { ...r, ...data.request } : r)));
      toast('Quotation accepted!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 24px 72px' }}>
      <div className="panel-card flex justify-between items-center flex-wrap gap-3 mb-4" style={{ background: 'var(--yellow)' }}>
        <div>
          <span className="eyebrow">{user.role} ACCOUNT</span>
          <h1 style={{ fontSize: '2.2rem', marginTop: 4 }}>{user.name}</h1>
          <div style={{ fontSize: '0.9rem' }}>{user.email} / {user.loyaltyPoints} loyalty points</div>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tabs.map(([id, label, Icon]) => (
          <button
            key={id}
            className={`filter-pill flex items-center gap-1 ${tab === id ? 'active' : ''}`}
            onClick={() => setParams({ tab: id })}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="flex-col gap-3">
          {orders.length === 0 ? (
            <div className="state-box">
              <p className="muted">No orders yet. Explore independent finds to start supporting local makers.</p>
              <Link to="/explore" className="btn btn-pink">Explore Marketplace</Link>
            </div>
          ) : (
            orders.map((o) => (
              <div key={o._id} className="panel-card">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <div>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>Order {o.orderNumber}</strong>
                    <span className="muted" style={{ marginLeft: 10, fontSize: '0.84rem' }}>{formatDate(o.createdAt)}</span>
                    {o.isDemo && <span className="chip" style={{ marginLeft: 8 }}>Demo</span>}
                  </div>
                  <div className="flex gap-1">
                    <span className={`chip ${statusChipClass(o.orderStatus)}`}>{o.orderStatus}</span>
                    <span className={`chip ${statusChipClass(o.paymentStatus)}`}>Pay: {o.paymentStatus}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 mt-3">
                  {o.items.map((item) => (
                    <div key={item._id} className="flex items-center gap-2" style={{ background: 'var(--cream)', padding: 10, borderRadius: 14 }}>
                      <img src={item.image} alt={item.name} style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover' }} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.name}</div>
                        <div className="muted" style={{ fontSize: '0.78rem' }}>Qty {item.quantity} / {formatINR(item.price)}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-3">
                  <span className="muted" style={{ fontSize: '0.84rem' }}>
                    {o.timeline?.[o.timeline.length - 1]?.note || 'Order placed'}
                  </span>
                  <strong style={{ fontSize: '1.1rem' }}>{formatINR(o.total)}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="flex-col gap-4">
          <form onSubmit={createCollection} className="flex gap-2" style={{ maxWidth: 420 }}>
            <input className="input" placeholder="New wishlist collection..." value={newListName} onChange={(e) => setNewListName(e.target.value)} />
            <button type="submit" className="btn btn-primary btn-sm">Create</button>
          </form>
          {wishlists.map((w) => (
            <div key={w._id}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: 12 }}>{w.collectionName} ({w.products.length})</h3>
              {w.products.length === 0 ? (
                <p className="muted">No items saved in this collection yet.</p>
              ) : (
                <div className="product-grid">{w.products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'following' && (
        follows.length === 0 ? (
          <div className="state-box">
            <p className="muted">Follow independent brands to catch drops and restocks.</p>
            <Link to="/brands" className="btn btn-primary">Find Brands</Link>
          </div>
        ) : (
          <div className="product-grid-3">{follows.map((f) => f.store && <BrandCard key={f._id} store={f.store} />)}</div>
        )
      )}

      {tab === 'custom' && (
        <div className="flex-col gap-3">
          {customReqs.length === 0 ? (
            <div className="state-box"><p className="muted">No custom requests submitted yet. Visit any brand storefront to request a personalised piece.</p></div>
          ) : (
            customReqs.map((r) => (
              <div key={r._id} className="panel-card">
                <div className="flex justify-between flex-wrap gap-2">
                  <div>
                    <span className="eyebrow">{r.store?.name}</span>
                    <h3 style={{ fontSize: '1.25rem' }}>{r.title}</h3>
                  </div>
                  <span className={`chip ${statusChipClass(r.status)}`}>{r.status}</span>
                </div>
                <p className="muted mt-1">{r.description}</p>
                <div className="flex flex-wrap gap-3 items-center mt-2">
                  <span>Budget: <strong>{formatINR(r.budget)}</strong></span>
                  {r.quoteAmount > 0 && <span>Quote: <strong>{formatINR(r.quoteAmount)}</strong> ({r.productionDays} days)</span>}
                  {r.status === 'QUOTED' && (
                    <button className="btn btn-primary btn-sm" onClick={() => acceptQuote(r._id)}>Accept Quote</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'loyalty' && (
        <div className="panel-card">
          <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
            <div>
              <span className="eyebrow">IndieCart Rewards</span>
              <h2 style={{ fontSize: '2.4rem' }}>{loyalty.balance} pts</h2>
            </div>
            <span className="chip chip-cyan">1 point = Rs 1 at checkout</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Reason</th><th>Type</th><th>Points</th></tr></thead>
              <tbody>
                {loyalty.transactions.map((t) => (
                  <tr key={t._id}>
                    <td>{formatDate(t.createdAt)}</td>
                    <td>{t.reason}</td>
                    <td><span className="chip">{t.type}</span></td>
                    <td style={{ fontWeight: 700, color: t.points >= 0 ? 'var(--success-ink)' : 'var(--danger-ink)' }}>
                      {t.points >= 0 ? `+${t.points}` : t.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="panel-card">
          <div className="flex justify-between items-center mb-3">
            <h3 style={{ fontSize: '1.25rem' }}>Notifications</h3>
            <button className="btn btn-outline btn-sm" onClick={markNotificationsRead}>Mark all read</button>
          </div>
          <div className="flex-col gap-2">
            {notifications.length === 0 ? (
              <p className="muted">All caught up.</p>
            ) : (
              notifications.map((n, i) => (
                <div key={n._id || i} style={{ padding: 14, borderRadius: 14, background: n.isRead ? 'var(--cream)' : 'var(--info-bg)' }}>
                  <div style={{ fontWeight: 700 }}>{n.title}</div>
                  <div className="muted" style={{ fontSize: '0.88rem' }}>{n.message}</div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="panel-card" style={{ maxWidth: 560 }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Profile Settings</h3>
          <form onSubmit={saveProfile} className="flex-col gap-3">
            <div className="field"><label>Name</label><input className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
            <div className="field"><label>Phone</label><input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
            <div className="field"><label>City</label><input className="input" value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} /></div>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </form>
        </div>
      )}
    </div>
  );
}
