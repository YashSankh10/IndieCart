import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  TrendingUp,
  Radar,
  CalendarClock,
  MessageSquare,
  Megaphone,
  Users,
  Store,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  ExternalLink,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import { CATEGORIES, formatINR, formatDate, statusChipClass } from '../../utils/format';

const NAV = [
  ['overview', 'Overview', LayoutDashboard],
  ['products', 'Products', Package],
  ['orders', 'Orders', ShoppingBag],
  ['intelligence', 'Performance & Growth', TrendingUp],
  ['radar', 'Demand Radar', Radar],
  ['drops', 'Drop Manager', CalendarClock],
  ['custom', 'Custom Inbox', MessageSquare],
  ['marketing', 'Marketing', Megaphone],
  ['collabs', 'Collab Studio', Users],
  ['onboarding', 'Store & Onboarding', Store],
];

const EMPTY_PROD = {
  name: '',
  description: '',
  price: '',
  originalPrice: '',
  category: CATEGORIES[1],
  stock: 10,
  images: '',
  isHandmade: true,
  isCustomised: false,
  isVintage: false,
  isLimitedEdition: false,
  isOneOfOne: false,
  fulfilmentType: 'READY_TO_SHIP',
  estimatedDispatchDays: 3,
};

export default function VendorDashboard() {
  const { user, logout, toast } = useApp();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [days, setDays] = useState(30);

  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [orders, setOrders] = useState([]);
  const [intel, setIntel] = useState(null);
  const [radar, setRadar] = useState(null);
  const [drops, setDrops] = useState([]);
  const [customReqs, setCustomReqs] = useState([]);
  const [marketing, setMarketing] = useState({ campaigns: [], coupons: [] });
  const [collabs, setCollabs] = useState({ creators: [], collaborations: [] });
  const [onboard, setOnboard] = useState({ vendor: null, store: null });
  const [onboardStep, setOnboardStep] = useState(1);

  const [prodModal, setProdModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState(EMPTY_PROD);
  const [prodSearch, setProdSearch] = useState('');

  const [dropForm, setDropForm] = useState({ title: '', description: '', priceEstimate: '', limitedQuantity: 15, launchDate: '' });
  const [couponForm, setCouponForm] = useState({ code: '', title: '', discountValue: 10, minOrderValue: 499, followerExclusive: false });
  const [campaignForm, setCampaignForm] = useState({ title: '', type: 'LIMITED_TIME', description: '', couponCode: '', endDate: '' });
  const [collabForm, setCollabForm] = useState({ title: '', description: '', deliverables: '1 Reel + 3 Stories', budget: 3500, creatorId: '' });

  const loadOverview = useCallback(async () => {
    try {
      const { data } = await api.get('/vendor/overview', { params: { days } });
      setOverview(data);
    } catch (err) {
      toast(err.message, 'error');
    }
  }, [days, toast]);

  useEffect(() => {
    if (!user || user.role !== 'VENDOR') return;
    loadOverview();
    api.get('/vendor/products').then((r) => setProducts(r.data.products || [])).catch(() => {});
    api.get('/vendor/orders').then((r) => setOrders(r.data.orders || [])).catch(() => {});
    api.get('/vendor/intelligence').then((r) => setIntel(r.data)).catch(() => {});
    api.get('/vendor/demand-radar').then((r) => setRadar(r.data)).catch(() => {});
    api.get('/vendor/drops').then((r) => setDrops(r.data.drops || [])).catch(() => {});
    api.get('/vendor/custom-requests').then((r) => setCustomReqs(r.data.requests || [])).catch(() => {});
    api.get('/vendor/marketing').then((r) => setMarketing(r.data)).catch(() => {});
    api.get('/vendor/collabs').then((r) => setCollabs(r.data)).catch(() => {});
    api.get('/vendor/onboarding').then((r) => {
      setOnboard(r.data);
      setOnboardStep(r.data.vendor?.onboardingStep || 1);
    }).catch(() => {});
  }, [user, loadOverview]);

  if (!user || user.role !== 'VENDOR') {
    return (
      <div className="container" style={{ padding: '72px 24px' }}>
        <div className="state-box">
          <h2>Vendor Studio Access Required</h2>
          <p className="muted">Sign in with a vendor account (e.g. ananya@studiokala.demo / Demo@123) or register your independent brand.</p>
          <div className="flex gap-2">
            <Link to="/login" className="btn btn-primary">Sign In</Link>
            <Link to="/register?role=VENDOR" className="btn btn-pink">Register Brand</Link>
          </div>
        </div>
      </div>
    );
  }

  const saveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...prodForm,
      price: Number(prodForm.price),
      originalPrice: Number(prodForm.originalPrice || 0),
      stock: Number(prodForm.stock),
      images: prodForm.images ? prodForm.images.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
    };
    try {
      if (editingId) {
        const { data } = await api.patch(`/vendor/products/${editingId}`, payload);
        setProducts((prev) => prev.map((p) => (p._id === editingId ? data.product : p)));
        toast('Product updated', 'success');
      } else {
        const { data } = await api.post('/vendor/products', payload);
        setProducts((prev) => [data.product, ...prev]);
        toast('Product published to your storefront!', 'success');
      }
      setProdModal(false);
      setEditingId(null);
      setProdForm(EMPTY_PROD);
      loadOverview();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const deleteProd = async (id) => {
    try {
      await api.delete(`/vendor/products/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast('Product removed');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const bulkStatus = async (status) => {
    if (!selectedIds.length) return;
    try {
      await api.patch('/vendor/products/bulk-status', { ids: selectedIds, status });
      setProducts((prev) => prev.map((p) => (selectedIds.includes(p._id) ? { ...p, status } : p)));
      setSelectedIds([]);
      toast(`Updated ${selectedIds.length} products to ${status}`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const updateOrderStatus = async (orderId, status, trackingNumber = '') => {
    try {
      await api.patch(`/vendor/orders/${orderId}/status`, { status, trackingNumber });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, orderStatus: status } : o)));
      toast(`Order marked ${status}`, 'success');
      loadOverview();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(prodSearch.toLowerCase()));

  const saveOnboarding = async (nextStep, complete = false) => {
    try {
      const v = onboard.vendor || {};
      const s = onboard.store || {};
      const { data } = await api.put('/vendor/onboarding', {
        businessName: v.businessName,
        ownerName: v.ownerName,
        phone: v.phone,
        category: v.category,
        description: v.description,
        instagramUrl: v.instagramUrl,
        city: v.location?.city,
        state: v.location?.state,
        pincode: v.location?.pincode,
        dispatchDays: v.shippingInfo?.dispatchDays,
        shippingFee: v.shippingInfo?.shippingFee,
        freeShippingAbove: v.shippingInfo?.freeShippingAbove,
        accountHolder: v.payoutDetails?.accountHolder,
        upiId: v.payoutDetails?.upiId,
        bankLast4: v.payoutDetails?.bankLast4,
        ifsc: v.payoutDetails?.ifsc,
        tagline: s.tagline,
        makerStory: s.makerStory,
        accentColor: s.accentColor,
        onboardingStep: nextStep,
        complete,
      });
      setOnboard(data);
      setOnboardStep(nextStep);
      toast(complete ? 'Onboarding completed & storefront updated!' : 'Progress saved', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="dash-shell">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-sidebar-brand">
          <Link to="/" className="wordmark" style={{ color: 'var(--cream)' }}>
            <span className="wordmark-dot" style={{ borderColor: 'var(--cream)' }} />
            <span>Indie<span style={{ color: 'var(--pink)' }}>Cart</span></span>
          </Link>
          <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.55)', marginTop: 4 }}>
            Vendor Business OS
          </div>
        </div>

        {NAV.map(([id, label, Icon]) => (
          <button
            key={id}
            className={`dash-nav-item ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon size={17} /> {label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {overview?.store?.slug && (
            <Link to={`/brands/${overview.store.slug}`} className="dash-nav-item">
              <ExternalLink size={16} /> View Storefront
            </Link>
          )}
          <button className="dash-nav-item" onClick={async () => { await logout(); navigate('/'); }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="dash-main">
        {/* Mobile nav strip */}
        <div className="dash-mobile-nav">
          {NAV.map(([id, label, Icon]) => (
            <button key={id} className={`dash-nav-item ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </div>

        <header className="dash-topbar">
          <div>
            <span className="eyebrow">{overview?.store?.name || user.name}</span>
            <h1 style={{ fontSize: '1.65rem' }}>{NAV.find((n) => n[0] === tab)?.[1]}</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {tab === 'overview' && (
              <div className="flex gap-1">
                {[7, 30, 90].map((d) => (
                  <button key={d} className={`filter-pill ${days === d ? 'active' : ''}`} onClick={() => setDays(d)}>
                    {d}d
                  </button>
                ))}
              </div>
            )}
            <Link to="/" className="btn btn-glass btn-sm">Marketplace</Link>
            <button
              className="btn btn-pink btn-sm"
              onClick={() => {
                setEditingId(null);
                setProdForm(EMPTY_PROD);
                setProdModal(true);
              }}
            >
              <Plus size={15} /> Add Product
            </button>
          </div>
        </header>

        <div className="dash-content">
          {overview?.hasDemoData && (
            <div className="notice-banner">
              <AlertCircle size={17} />
              <span>Analytics currently include clearly labelled seeded demo data so you can preview full dashboard intelligence immediately.</span>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && overview && (
            <>
              <div className="kpi-grid">
                {[
                  ['Total Revenue', formatINR(overview.metrics.totalRevenue), 'var(--pink)'],
                  ['Total Orders', overview.metrics.totalOrders, 'var(--cyan)'],
                  ['Store Visits', overview.metrics.storeVisits, 'var(--purple)'],
                  ['Conversion Rate', `${overview.metrics.conversionRate}%`, 'var(--orange)'],
                  ['Products Listed', overview.metrics.productsListed, 'var(--yellow)'],
                  ['Avg Order Value', formatINR(overview.metrics.avgOrderValue), 'var(--pink)'],
                  ['Repeat Customers', `${overview.metrics.repeatCustomers} (${overview.metrics.repeatRate}%)`, 'var(--cyan)'],
                  ['Low Stock Alerts', overview.metrics.lowStockCount, 'var(--orange)'],
                ].map(([label, val, color]) => (
                  <div key={label} className="kpi-card">
                    <div className="kpi-accent-bar" style={{ background: color }} />
                    <span className="kpi-label">{label}</span>
                    <span className="kpi-value">{val}</span>
                  </div>
                ))}
              </div>

              <div className="dash-grid-2">
                <div className="panel-card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Revenue &amp; Orders ({days} days)</h3>
                  <div style={{ width: '100%', height: 280 }}>
                    {overview.chartData.length === 0 ? (
                      <div className="state-box" style={{ height: '100%', justifyContent: 'center' }}>
                        <p className="muted">No orders recorded in this window yet.</p>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={overview.chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#EAE8E4" />
                          <XAxis dataKey="date" fontSize={12} />
                          <YAxis fontSize={12} />
                          <Tooltip />
                          <Bar dataKey="revenue" fill="#FF4FA3" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="panel-card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Top Products</h3>
                  <div className="flex-col gap-2">
                    {overview.topProducts.length === 0 ? (
                      <p className="muted">No completed sales yet.</p>
                    ) : (
                      overview.topProducts.map((tp) => (
                        <div key={tp.name} className="flex items-center justify-between gap-2" style={{ padding: 10, borderRadius: 12, background: 'var(--cream)' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{tp.name}</div>
                            <div className="muted" style={{ fontSize: '0.78rem' }}>{tp.units} units sold</div>
                          </div>
                          <strong>{formatINR(tp.revenue)}</strong>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="panel-card">
                <h3 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Recent Orders</h3>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Order</th><th>Customer</th><th>Value</th><th>Status</th><th>Date</th></tr></thead>
                    <tbody>
                      {overview.recentOrders.map((o) => (
                        <tr key={o._id}>
                          <td><strong>{o.orderNumber}</strong> {o.isDemo && <span className="chip">Demo</span>}</td>
                          <td>{o.customerName}</td>
                          <td>{formatINR(o.total)}</td>
                          <td><span className={`chip ${statusChipClass(o.status)}`}>{o.status}</span></td>
                          <td>{formatDate(o.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="panel-card">
              <div className="flex justify-between items-center flex-wrap gap-2 mb-3">
                <input className="input" style={{ maxWidth: 320 }} placeholder="Search your products..." value={prodSearch} onChange={(e) => setProdSearch(e.target.value)} />
                <div className="flex gap-2 flex-wrap">
                  {selectedIds.length > 0 && (
                    <>
                      <button className="btn btn-outline btn-sm" onClick={() => bulkStatus('ACTIVE')}>Activate ({selectedIds.length})</button>
                      <button className="btn btn-outline btn-sm" onClick={() => bulkStatus('DRAFT')}>Move to Draft</button>
                    </>
                  )}
                </div>
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th />
                      <th>Product</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Views / Sales</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(p._id)}
                            onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...prev, p._id] : prev.filter((x) => x !== p._id))}
                          />
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <img src={p.images?.[0]} alt="" style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }} />
                            <div>
                              <div style={{ fontWeight: 700 }}>{p.name}</div>
                              <div className="muted" style={{ fontSize: '0.78rem' }}>{p.category}</div>
                            </div>
                          </div>
                        </td>
                        <td>{formatINR(p.price)}</td>
                        <td><span className={`chip ${p.stock <= 5 ? 'chip-warning' : 'chip-success'}`}>{p.isOneOfOne ? `1/1 (${p.stock})` : p.stock}</span></td>
                        <td>{p.viewsCount} / {p.purchaseCount}</td>
                        <td><span className={`chip ${statusChipClass(p.status)}`}>{p.status}</span></td>
                        <td>
                          <div className="flex gap-1">
                            <button
                              className="nav-icon-btn"
                              onClick={() => {
                                setEditingId(p._id);
                                setProdForm({
                                  name: p.name, description: p.description, price: p.price, originalPrice: p.originalPrice || '',
                                  category: p.category, stock: p.stock, images: (p.images || []).join(', '),
                                  isHandmade: p.isHandmade, isCustomised: p.isCustomised, isVintage: p.isVintage,
                                  isLimitedEdition: p.isLimitedEdition, isOneOfOne: p.isOneOfOne,
                                  fulfilmentType: p.fulfilmentType, estimatedDispatchDays: p.estimatedDispatchDays || 3,
                                });
                                setProdModal(true);
                              }}
                              title="Edit"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button className="nav-icon-btn" onClick={() => deleteProd(p._id)} title="Delete">
                              <Trash2 size={15} color="var(--danger-ink)" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <div className="panel-card">
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o._id}>
                        <td><strong>{o.orderNumber}</strong><div className="muted" style={{ fontSize: '0.78rem' }}>{formatDate(o.createdAt)}</div></td>
                        <td>{o.customer?.name || 'Customer'}<div className="muted" style={{ fontSize: '0.78rem' }}>{o.shippingAddress?.city}</div></td>
                        <td>{o.vendorItems.map((i) => `${i.name} x${i.quantity}`).join(', ')}</td>
                        <td><span className={`chip ${statusChipClass(o.paymentStatus)}`}>{o.paymentStatus}</span></td>
                        <td><span className={`chip ${statusChipClass(o.orderStatus)}`}>{o.orderStatus}</span></td>
                        <td>
                          <select
                            className="select"
                            style={{ padding: '6px 10px', width: 'auto' }}
                            value={o.orderStatus}
                            onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                          >
                            {['NEW', 'CONFIRMED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PERFORMANCE & GROWTH INTELLIGENCE */}
          {tab === 'intelligence' && intel && (
            <>
              <div className="notice-banner notice-banner-info">
                <Sparkles size={16} />
                <span>{intel.modeLabel}</span>
              </div>
              <div className="dash-grid-even">
                {intel.insights.map((ins, idx) => (
                  <div key={idx} className="panel-card" style={{ borderLeft: `5px solid ${ins.severity === 'alert' ? 'var(--orange)' : ins.severity === 'warning' ? 'var(--pink)' : 'var(--cyan)'}` }}>
                    <span className="chip">{ins.type.replace('_', ' ')}</span>
                    <h3 style={{ fontSize: '1.15rem', marginTop: 8 }}>{ins.title}</h3>
                    <p className="muted mt-1" style={{ marginBottom: 0 }}>{ins.detail}</p>
                  </div>
                ))}
              </div>
              <div className="panel-card">
                <h3 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Product Funnel Intelligence</h3>
                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={intel.performance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EAE8E4" />
                      <XAxis dataKey="name" fontSize={11} hide />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Line type="monotone" dataKey="viewsCount" stroke="#9B72FF" strokeWidth={2.5} name="Views" />
                      <Line type="monotone" dataKey="wishlistCount" stroke="#FF4FA3" strokeWidth={2.5} name="Wishlist" />
                      <Line type="monotone" dataKey="purchaseCount" stroke="#55DDE0" strokeWidth={2.5} name="Purchases" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {/* DEMAND RADAR */}
          {tab === 'radar' && radar && (
            <>
              <div className="panel-card" style={{ background: 'var(--charcoal)', color: 'var(--white)' }}>
                <span className="chip chip-yellow">Demand Radar</span>
                <h2 style={{ fontSize: '1.9rem', marginTop: 10 }}>What shoppers search for but struggle to find.</h2>
                <p style={{ color: 'rgba(255,255,255,0.72)', marginTop: 6, marginBottom: 0 }}>{radar.privacyNote}</p>
              </div>
              <div className="product-grid-3">
                {radar.opportunities.map((op) => (
                  <div key={op.query + op.category} className="panel-card">
                    <div className="flex justify-between items-center">
                      <span className="chip chip-cyan">{op.category}</span>
                      {op.isUnmetDemand && <span className="chip chip-pink">High Gap</span>}
                    </div>
                    <h3 style={{ fontSize: '1.2rem', marginTop: 10 }}>&quot;{op.query}&quot;</h3>
                    <div className="muted mt-1" style={{ fontSize: '0.86rem' }}>
                      {op.searchCount} searches / avg {op.avgListingMatches} matching listings
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {op.topCities.map((c) => <span key={c} className="chip">{c}</span>)}
                    </div>
                    <button
                      className="btn btn-primary btn-sm mt-3"
                      onClick={() => {
                        setEditingId(null);
                        setProdForm({ ...EMPTY_PROD, name: op.query, category: CATEGORIES.includes(op.category) ? op.category : CATEGORIES[0] });
                        setProdModal(true);
                      }}
                    >
                      Launch Product for Demand
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* DROP MANAGER */}
          {tab === 'drops' && (
            <div className="dash-grid-2">
              <div className="flex-col gap-3">
                {drops.map((d) => (
                  <div key={d._id} className="panel-card flex justify-between items-center flex-wrap gap-2">
                    <div>
                      <span className={`chip ${statusChipClass(d.status)}`}>{d.status}</span>
                      <h3 style={{ fontSize: '1.2rem', marginTop: 6 }}>{d.title}</h3>
                      <div className="muted" style={{ fontSize: '0.86rem' }}>
                        Launch: {formatDate(d.launchDate)} / {d.limitedQuantity} units / {d.interestedUsers?.length || 0} interested (pre-launch interest, not orders)
                      </div>
                    </div>
                    <strong>{formatINR(d.priceEstimate)}</strong>
                  </div>
                ))}
              </div>
              <div className="panel-card">
                <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Schedule a Drop</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const { data } = await api.post('/vendor/drops', dropForm);
                      setDrops((prev) => [data.drop, ...prev]);
                      setDropForm({ title: '', description: '', priceEstimate: '', limitedQuantity: 15, launchDate: '' });
                      toast('Product drop scheduled!', 'success');
                    } catch (err) {
                      toast(err.message, 'error');
                    }
                  }}
                  className="flex-col gap-2"
                >
                  <div className="field"><label>Drop Title</label><input className="input" required value={dropForm.title} onChange={(e) => setDropForm({ ...dropForm, title: e.target.value })} /></div>
                  <div className="field"><label>Description</label><textarea className="textarea" value={dropForm.description} onChange={(e) => setDropForm({ ...dropForm, description: e.target.value })} /></div>
                  <div className="form-grid">
                    <div className="field"><label>Est. Price</label><input className="input" type="number" value={dropForm.priceEstimate} onChange={(e) => setDropForm({ ...dropForm, priceEstimate: e.target.value })} /></div>
                    <div className="field"><label>Limited Qty</label><input className="input" type="number" value={dropForm.limitedQuantity} onChange={(e) => setDropForm({ ...dropForm, limitedQuantity: e.target.value })} /></div>
                  </div>
                  <div className="field"><label>Launch Date</label><input className="input" type="date" required value={dropForm.launchDate} onChange={(e) => setDropForm({ ...dropForm, launchDate: e.target.value })} /></div>
                  <button type="submit" className="btn btn-pink">Schedule Drop</button>
                </form>
              </div>
            </div>
          )}

          {/* CUSTOM ORDER INBOX */}
          {tab === 'custom' && (
            <div className="flex-col gap-3">
              {customReqs.length === 0 ? (
                <div className="state-box"><p className="muted">No custom order requests yet.</p></div>
              ) : (
                customReqs.map((r) => (
                  <div key={r._id} className="panel-card">
                    <div className="flex justify-between flex-wrap gap-2">
                      <div>
                        <span className="eyebrow">{r.customer?.name} ({r.customer?.city})</span>
                        <h3 style={{ fontSize: '1.25rem' }}>{r.title}</h3>
                      </div>
                      <span className={`chip ${statusChipClass(r.status)}`}>{r.status}</span>
                    </div>
                    <p className="muted mt-1">{r.description}</p>
                    <div className="flex flex-wrap gap-2 items-center mt-2">
                      <span>Budget: <strong>{formatINR(r.budget)}</strong></span>
                      {r.quoteAmount > 0 && <span>Quoted: <strong>{formatINR(r.quoteAmount)}</strong></span>}
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={async () => {
                          const { data } = await api.patch(`/vendor/custom-requests/${r._id}`, {
                            status: 'QUOTED',
                            quoteAmount: Math.round(r.budget * 0.95),
                            productionDays: 6,
                            message: `We can craft this within 6 days for Rs ${Math.round(r.budget * 0.95)}.`,
                          });
                          setCustomReqs((prev) => prev.map((x) => (x._id === r._id ? { ...x, ...data.request } : x)));
                          toast('Quotation sent to customer', 'success');
                        }}
                      >
                        Send Quote ({formatINR(Math.round(r.budget * 0.95))})
                      </button>
                      <button
                        className="btn btn-cyan btn-sm"
                        onClick={async () => {
                          const { data } = await api.patch(`/vendor/custom-requests/${r._id}`, { status: 'COMPLETED' });
                          setCustomReqs((prev) => prev.map((x) => (x._id === r._id ? { ...x, ...data.request } : x)));
                          toast('Marked completed', 'success');
                        }}
                      >
                        Mark Completed
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MARKETING */}
          {tab === 'marketing' && (
            <div className="dash-grid-even">
              <div className="panel-card">
                <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Create Coupon</h3>
                <form
                  className="flex-col gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const { data } = await api.post('/vendor/marketing/coupons', couponForm);
                      setMarketing((m) => ({ ...m, coupons: [data.coupon, ...m.coupons] }));
                      setCouponForm({ code: '', title: '', discountValue: 10, minOrderValue: 499, followerExclusive: false });
                      toast('Coupon created!', 'success');
                    } catch (err) {
                      toast(err.message, 'error');
                    }
                  }}
                >
                  <div className="form-grid">
                    <div className="field"><label>Code</label><input className="input" required value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} placeholder="DROP15" /></div>
                    <div className="field"><label>% Off</label><input className="input" type="number" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} /></div>
                  </div>
                  <div className="field"><label>Title</label><input className="input" required value={couponForm.title} onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })} /></div>
                  <button type="submit" className="btn btn-primary btn-sm">Launch Coupon</button>
                </form>
                <div className="flex-col gap-2 mt-3">
                  {marketing.coupons.map((c) => (
                    <div key={c._id} style={{ padding: 12, borderRadius: 12, background: 'var(--cream)' }} className="flex justify-between">
                      <strong>{c.code}</strong>
                      <span className="chip chip-yellow">{c.discountValue}% off / {c.usedCount} used</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel-card">
                <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Launch Campaign</h3>
                <form
                  className="flex-col gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const { data } = await api.post('/vendor/marketing/campaigns', campaignForm);
                      setMarketing((m) => ({ ...m, campaigns: [data.campaign, ...m.campaigns] }));
                      setCampaignForm({ title: '', type: 'LIMITED_TIME', description: '', couponCode: '', endDate: '' });
                      toast('Campaign live!', 'success');
                    } catch (err) {
                      toast(err.message, 'error');
                    }
                  }}
                >
                  <div className="field"><label>Campaign Title</label><input className="input" required value={campaignForm.title} onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })} /></div>
                  <div className="field"><label>Description</label><input className="input" value={campaignForm.description} onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })} /></div>
                  <div className="field"><label>End Date</label><input className="input" type="date" value={campaignForm.endDate} onChange={(e) => setCampaignForm({ ...campaignForm, endDate: e.target.value })} /></div>
                  <button type="submit" className="btn btn-pink btn-sm">Start Campaign</button>
                </form>
                <div className="flex-col gap-2 mt-3">
                  {marketing.campaigns.map((c) => (
                    <div key={c._id} style={{ padding: 12, borderRadius: 12, background: 'var(--cream)' }}>
                      <strong>{c.title}</strong>
                      <div className="muted" style={{ fontSize: '0.82rem' }}>{c.impressions} impressions / {c.redemptions} redemptions</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* COLLAB STUDIO */}
          {tab === 'collabs' && (
            <>
              <div className="product-grid-3">
                {collabs.creators.map((c) => (
                  <div key={c._id} className="panel-card">
                    <div className="flex items-center gap-3">
                      <img src={c.avatar} alt={c.name} style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover' }} />
                      <div>
                        <strong>{c.name}</strong>
                        <div className="muted" style={{ fontSize: '0.82rem' }}>{c.handle} / {c.city}</div>
                      </div>
                    </div>
                    <p className="muted mt-2" style={{ fontSize: '0.86rem' }}>{c.bio}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="chip chip-cyan">{Math.round(c.followers / 1000)}K / {c.engagementRate}% ER</span>
                      <strong>{formatINR(c.startingFee)}</strong>
                    </div>
                  </div>
                ))}
              </div>
              <div className="panel-card">
                <h3 style={{ fontSize: '1.2rem', marginBottom: 12 }}>Post Collaboration Opportunity</h3>
                <form
                  className="form-grid"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const { data } = await api.post('/vendor/collabs', collabForm);
                    setCollabs((c) => ({ ...c, collaborations: [data.collaboration, ...c.collaborations] }));
                    setCollabForm({ title: '', description: '', deliverables: '1 Reel + 3 Stories', budget: 3500, creatorId: '' });
                    toast('Collab brief published', 'success');
                  }}
                >
                  <input className="input" required placeholder="Campaign title" value={collabForm.title} onChange={(e) => setCollabForm({ ...collabForm, title: e.target.value })} />
                  <input className="input" required placeholder="Deliverables" value={collabForm.deliverables} onChange={(e) => setCollabForm({ ...collabForm, deliverables: e.target.value })} />
                  <input className="input" required placeholder="Brief description" value={collabForm.description} onChange={(e) => setCollabForm({ ...collabForm, description: e.target.value })} />
                  <button type="submit" className="btn btn-purple">Publish Brief</button>
                </form>
              </div>
            </>
          )}

          {/* ONBOARDING & STOREFRONT */}
          {tab === 'onboarding' && onboard.vendor && (
            <div className="panel-card">
              <div className="step-bar">
                {['1. Business', '2. Story & Visuals', '3. Shipping', '4. Payouts'].map((label, idx) => (
                  <button
                    key={label}
                    className={`step-pill ${onboardStep === idx + 1 ? 'current' : onboard.vendor.onboardingStep > idx + 1 ? 'done' : ''}`}
                    style={{ border: 'none' }}
                    onClick={() => setOnboardStep(idx + 1)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                <div>
                  <span className="eyebrow">Store URL: /brands/{onboard.store?.slug}</span>
                  <div className="muted" style={{ fontSize: '0.84rem' }}>Verification Status: <span className={`chip ${statusChipClass(onboard.vendor.verificationStatus)}`}>{onboard.vendor.verificationStatus}</span></div>
                </div>
              </div>

              {onboardStep === 1 && (
                <div className="form-grid">
                  <div className="field"><label>Business Name</label><input className="input" value={onboard.vendor.businessName} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, businessName: e.target.value } })} /></div>
                  <div className="field"><label>Owner Name</label><input className="input" value={onboard.vendor.ownerName} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, ownerName: e.target.value } })} /></div>
                  <div className="field"><label>Category</label><select className="select" value={onboard.vendor.category} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, category: e.target.value } })}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
                  <div className="field"><label>Instagram URL</label><input className="input" value={onboard.vendor.instagramUrl || ''} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, instagramUrl: e.target.value } })} /></div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}><label>Description</label><textarea className="textarea" value={onboard.vendor.description || ''} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, description: e.target.value } })} /></div>
                </div>
              )}

              {onboardStep === 2 && (
                <div className="form-grid">
                  <div className="field"><label>Tagline</label><input className="input" value={onboard.store?.tagline || ''} onChange={(e) => setOnboard({ ...onboard, store: { ...onboard.store, tagline: e.target.value } })} /></div>
                  <div className="field">
                    <label>Accent Colour (Solid)</label>
                    <select className="select" value={onboard.store?.accentColor || '#FF4FA3'} onChange={(e) => setOnboard({ ...onboard, store: { ...onboard.store, accentColor: e.target.value } })}>
                      <option value="#FF4FA3">Electric Pink</option>
                      <option value="#FF7043">Poppy Orange</option>
                      <option value="#E9F45B">Acid Yellow</option>
                      <option value="#9B72FF">Vivid Purple</option>
                      <option value="#55DDE0">Bright Cyan</option>
                    </select>
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}><label>Maker Story</label><textarea className="textarea" value={onboard.store?.makerStory || ''} onChange={(e) => setOnboard({ ...onboard, store: { ...onboard.store, makerStory: e.target.value } })} /></div>
                </div>
              )}

              {onboardStep === 3 && (
                <div className="form-grid">
                  <div className="field"><label>City</label><input className="input" value={onboard.vendor.location?.city || ''} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, location: { ...onboard.vendor.location, city: e.target.value } } })} /></div>
                  <div className="field"><label>Dispatch Days</label><input className="input" type="number" value={onboard.vendor.shippingInfo?.dispatchDays || 3} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, shippingInfo: { ...onboard.vendor.shippingInfo, dispatchDays: e.target.value } } })} /></div>
                  <div className="field"><label>Shipping Fee (INR)</label><input className="input" type="number" value={onboard.vendor.shippingInfo?.shippingFee || 79} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, shippingInfo: { ...onboard.vendor.shippingInfo, shippingFee: e.target.value } } })} /></div>
                  <div className="field"><label>Free Shipping Above</label><input className="input" type="number" value={onboard.vendor.shippingInfo?.freeShippingAbove || 999} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, shippingInfo: { ...onboard.vendor.shippingInfo, freeShippingAbove: e.target.value } } })} /></div>
                </div>
              )}

              {onboardStep === 4 && (
                <div className="form-grid">
                  <div className="field"><label>Account Holder</label><input className="input" value={onboard.vendor.payoutDetails?.accountHolder || ''} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, payoutDetails: { ...onboard.vendor.payoutDetails, accountHolder: e.target.value } } })} /></div>
                  <div className="field"><label>UPI ID</label><input className="input" value={onboard.vendor.payoutDetails?.upiId || ''} onChange={(e) => setOnboard({ ...onboard, vendor: { ...onboard.vendor, payoutDetails: { ...onboard.vendor.payoutDetails, upiId: e.target.value } } })} /></div>
                </div>
              )}

              <div className="flex justify-end gap-2 mt-4">
                {onboardStep < 4 ? (
                  <button className="btn btn-primary" onClick={() => saveOnboarding(onboardStep + 1, false)}>Save &amp; Next Step</button>
                ) : (
                  <button className="btn btn-pink" onClick={() => saveOnboarding(4, true)}>Save &amp; Complete Onboarding</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {prodModal && (
        <div className="overlay-backdrop" onClick={() => setProdModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.6rem', marginBottom: 14 }}>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={saveProduct} className="flex-col gap-3">
              <div className="form-grid">
                <div className="field"><label>Name</label><input className="input" required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} /></div>
                <div className="field"><label>Category</label><select className="select" value={prodForm.category} onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
              </div>
              <div className="field"><label>Description</label><textarea className="textarea" required value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} /></div>
              <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                <div className="field"><label>Price (INR)</label><input className="input" type="number" required value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} /></div>
                <div className="field"><label>Original Price</label><input className="input" type="number" value={prodForm.originalPrice} onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })} /></div>
                <div className="field"><label>Stock</label><input className="input" type="number" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} /></div>
              </div>
              <div className="field"><label>Image URLs (comma separated)</label><input className="input" placeholder="https://..." value={prodForm.images} onChange={(e) => setProdForm({ ...prodForm, images: e.target.value })} /></div>
              <div className="flex flex-wrap gap-2">
                {[
                  ['isHandmade', 'Handmade'],
                  ['isCustomised', 'Customised'],
                  ['isVintage', 'Vintage'],
                  ['isLimitedEdition', 'Limited Edition'],
                  ['isOneOfOne', 'One of One'],
                ].map(([k, l]) => (
                  <label key={k} className={`filter-pill flex items-center gap-1 ${prodForm[k] ? 'active' : ''}`} style={{ cursor: 'pointer' }}>
                    <input type="checkbox" style={{ display: 'none' }} checked={prodForm[k]} onChange={(e) => setProdForm({ ...prodForm, [k]: e.target.checked })} />
                    {l}
                  </label>
                ))}
              </div>
              <div className="flex justify-end gap-2 mt-2">
                <button type="button" className="btn btn-outline" onClick={() => setProdModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Publish Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
