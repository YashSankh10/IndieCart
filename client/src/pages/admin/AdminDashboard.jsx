import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Store,
  Package,
  Users,
  CreditCard,
  LayoutTemplate,
  LogOut,
  Check,
  X,
  Ban,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDate, statusChipClass } from '../../utils/format';

const NAV = [
  ['overview', 'Overview', ShieldCheck],
  ['vendors', 'Vendor Verification', Store],
  ['products', 'Product Moderation', Package],
  ['users', 'Users', Users],
  ['orders', 'Orders & Payments', CreditCard],
  ['content', 'Platform Content', LayoutTemplate],
];

export default function AdminDashboard() {
  const { user, logout, toast } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');

  const [overview, setOverview] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [ops, setOps] = useState({ orders: [], payments: [] });
  const [contentData, setContentData] = useState({ content: null, categories: [], stores: [] });
  const [newCat, setNewCat] = useState({ name: '', accentColor: '#FF4FA3' });

  const loadAll = async () => {
    try {
      const [ov, v, p, u, op, c] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/vendors'),
        api.get('/admin/products'),
        api.get('/admin/users'),
        api.get('/admin/orders-payments'),
        api.get('/admin/content'),
      ]);
      setOverview(ov.data);
      setVendors(v.data.vendors || []);
      setProducts(p.data.products || []);
      setUsers(u.data.users || []);
      setOps(op.data);
      setContentData(c.data);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') loadAll();
  }, [user]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="container" style={{ padding: '72px 24px' }}>
        <div className="state-box">
          <h2>Admin Control Access Required</h2>
          <p className="muted">Sign in with admin credentials (admin@indiecart.demo / Admin@123) to manage the marketplace.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  const actVendor = async (id, status) => {
    try {
      await api.patch(`/admin/vendors/${id}/verification`, { status, note: `Reviewed by ${user.name}` });
      toast(`Vendor status set to ${status}`, 'success');
      loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const actProduct = async (id, status) => {
    try {
      await api.patch(`/admin/products/${id}/moderate`, { status, clearReports: status === 'ACTIVE' });
      toast(`Product marked ${status}`, 'success');
      loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const actUser = async (id, status) => {
    try {
      await api.patch(`/admin/users/${id}/status`, { status });
      toast(`User account ${status.toLowerCase()}`, 'success');
      loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const saveContent = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/content', contentData.content);
      toast('Homepage content updated live!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-sidebar-brand">
          <Link to="/" className="wordmark" style={{ color: 'var(--cream)' }}>
            <span className="wordmark-dot" style={{ background: 'var(--yellow)', borderColor: 'var(--cream)' }} />
            <span>Indie<span style={{ color: 'var(--yellow)' }}>Cart</span></span>
          </Link>
          <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>Admin Control Centre</div>
        </div>
        {NAV.map(([id, label, Icon]) => (
          <button key={id} className={`dash-nav-item ${tab === id ? 'active-admin' : ''}`} onClick={() => setTab(id)}>
            <Icon size={17} /> {label}
          </button>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: 18 }}>
          <button className="dash-nav-item" onClick={async () => { await logout(); navigate('/'); }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="dash-main">
        <div className="dash-mobile-nav">
          {NAV.map(([id, label, Icon]) => (
            <button key={id} className={`dash-nav-item ${tab === id ? 'active-admin' : ''}`} onClick={() => setTab(id)}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <header className="dash-topbar">
          <div>
            <span className="eyebrow">Platform Governance</span>
            <h1 style={{ fontSize: '1.65rem' }}>{NAV.find((n) => n[0] === tab)?.[1]}</h1>
          </div>
          <Link to="/" className="btn btn-glass btn-sm">View Marketplace</Link>
        </header>

        <div className="dash-content">
          {tab === 'overview' && overview && (
            <>
              <div className="kpi-grid">
                {[
                  ['Total GMV', formatINR(overview.metrics.gmv), 'var(--yellow)'],
                  ['Platform Commission', formatINR(overview.metrics.commission), 'var(--cyan)'],
                  ['Verified Vendors', `${overview.metrics.verifiedVendors} / ${overview.metrics.totalVendors}`, 'var(--pink)'],
                  ['Pending Approvals', overview.metrics.pendingVendors, 'var(--orange)'],
                  ['Active Customers', overview.metrics.activeCustomers, 'var(--purple)'],
                  ['Total Products', overview.metrics.totalProducts, 'var(--cyan)'],
                  ['Total Orders', overview.metrics.totalOrders, 'var(--yellow)'],
                  ['Reported Listings', overview.metrics.reportedProducts, 'var(--orange)'],
                ].map(([label, val, color]) => (
                  <div key={label} className="kpi-card">
                    <div className="kpi-accent-bar" style={{ background: color }} />
                    <span className="kpi-label">{label}</span>
                    <span className="kpi-value">{val}</span>
                  </div>
                ))}
              </div>

              <div className="dash-grid-even">
                <div className="panel-card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Listings by Category</h3>
                  <div style={{ width: '100%', height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={overview.categoryCounts}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EAE8E4" />
                        <XAxis dataKey="name" fontSize={11} hide />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#9B72FF" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="panel-card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Orders by Status</h3>
                  <div style={{ width: '100%', height: 260 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={overview.statusBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#EAE8E4" />
                        <XAxis dataKey="name" fontSize={11} />
                        <YAxis fontSize={12} />
                        <Tooltip />
                        <Bar dataKey="value" fill="#55DDE0" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'vendors' && (
            <div className="flex-col gap-3">
              {vendors.map((v) => (
                <div key={v._id} className="panel-card">
                  <div className="flex justify-between items-start flex-wrap gap-3">
                    <div>
                      <span className={`chip ${statusChipClass(v.verificationStatus)}`}>{v.verificationStatus}</span>
                      <h3 style={{ fontSize: '1.3rem', marginTop: 6 }}>{v.businessName}</h3>
                      <div className="muted" style={{ fontSize: '0.86rem' }}>
                        {v.ownerName} / {v.email} / {v.category} / {v.location?.city}
                      </div>
                      <p className="muted mt-1" style={{ fontSize: '0.9rem' }}>{v.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="btn btn-cyan btn-sm" onClick={() => actVendor(v._id, 'APPROVED')}><Check size={14} /> Approve</button>
                      <button className="btn btn-outline btn-sm" onClick={() => actVendor(v._id, 'INFO_REQUESTED')}>Request Info</button>
                      <button className="btn btn-danger btn-sm" onClick={() => actVendor(v._id, 'REJECTED')}><X size={14} /> Reject</button>
                      <button className="btn btn-danger btn-sm" onClick={() => actVendor(v._id, 'SUSPENDED')}><Ban size={14} /> Suspend</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'products' && (
            <div className="panel-card">
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Product</th><th>Brand</th><th>Price</th><th>Reports</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p._id}>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.store?.name}</td>
                        <td>{formatINR(p.price)}</td>
                        <td>{p.reportedCount > 0 ? <span className="chip chip-danger">{p.reportedCount}</span> : '0'}</td>
                        <td><span className={`chip ${statusChipClass(p.status)}`}>{p.status}</span></td>
                        <td>
                          <div className="flex gap-1">
                            <button className="btn btn-cyan btn-sm" onClick={() => actProduct(p._id, 'ACTIVE')}>Approve</button>
                            <button className="btn btn-danger btn-sm" onClick={() => actProduct(p._id, 'SUSPENDED')}>Suspend</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="panel-card">
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>City</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.email}</td>
                        <td><span className="chip">{u.role}</span></td>
                        <td>{u.city}</td>
                        <td><span className={`chip ${statusChipClass(u.status)}`}>{u.status}</span></td>
                        <td>
                          {u.role !== 'ADMIN' && (
                            <button
                              className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-cyan'}`}
                              onClick={() => actUser(u._id, u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}
                            >
                              {u.status === 'ACTIVE' ? 'Suspend' : 'Restore'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="panel-card">
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Commission</th><th>Payment</th><th>Status</th><th>Date</th></tr></thead>
                  <tbody>
                    {ops.orders.map((o) => (
                      <tr key={o._id}>
                        <td><strong>{o.orderNumber}</strong></td>
                        <td>{o.user?.name}</td>
                        <td>{formatINR(o.total)}</td>
                        <td>{formatINR(o.platformCommission)}</td>
                        <td><span className={`chip ${statusChipClass(o.paymentStatus)}`}>{o.paymentStatus}</span></td>
                        <td><span className={`chip ${statusChipClass(o.orderStatus)}`}>{o.orderStatus}</span></td>
                        <td>{formatDate(o.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'content' && contentData.content && (
            <div className="dash-grid-even">
              <form className="panel-card flex-col gap-3" onSubmit={saveContent}>
                <h3 style={{ fontSize: '1.2rem' }}>Editorial Homepage Controls</h3>
                <div className="field"><label>Hero Headline</label><input className="input" value={contentData.content.heroHeadline} onChange={(e) => setContentData({ ...contentData, content: { ...contentData.content, heroHeadline: e.target.value } })} /></div>
                <div className="field"><label>Hero Supporting Copy</label><textarea className="textarea" value={contentData.content.heroSubcopy} onChange={(e) => setContentData({ ...contentData, content: { ...contentData.content, heroSubcopy: e.target.value } })} /></div>
                <div className="field"><label>Campaign Banner Text</label><input className="input" value={contentData.content.campaignBannerText} onChange={(e) => setContentData({ ...contentData, content: { ...contentData.content, campaignBannerText: e.target.value } })} /></div>
                <div className="field">
                  <label>Banner Solid Colour</label>
                  <select className="select" value={contentData.content.campaignBannerAccent} onChange={(e) => setContentData({ ...contentData, content: { ...contentData.content, campaignBannerAccent: e.target.value } })}>
                    <option value="#E9F45B">Acid Yellow</option>
                    <option value="#FF4FA3">Electric Pink</option>
                    <option value="#55DDE0">Bright Cyan</option>
                    <option value="#FF7043">Poppy Orange</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">Publish Changes</button>
              </form>

              <div className="flex-col gap-3">
                <div className="panel-card">
                  <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Featured Brands</h3>
                  <div className="flex-col gap-2">
                    {contentData.stores.map((s) => (
                      <div key={s._id} className="flex justify-between items-center" style={{ padding: 10, borderRadius: 12, background: 'var(--cream)' }}>
                        <strong>{s.name}</strong>
                        <button
                          className={`btn btn-sm ${s.isFeatured ? 'btn-yellow' : 'btn-outline'}`}
                          onClick={async () => {
                            await api.patch(`/admin/stores/${s._id}/featured`);
                            loadAll();
                          }}
                        >
                          {s.isFeatured ? 'Featured' : 'Feature'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel-card">
                  <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Add Category</h3>
                  <div className="flex gap-2">
                    <input className="input" placeholder="Category name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} />
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={async () => {
                        if (!newCat.name.trim()) return;
                        try {
                          await api.post('/admin/categories', newCat);
                          setNewCat({ name: '', accentColor: '#FF4FA3' });
                          toast('Category added', 'success');
                          loadAll();
                        } catch (err) {
                          toast(err.message, 'error');
                        }
                      }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
