import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Clock, Users, Send, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDate, daysUntil, CATEGORIES, FALLBACK_IMG, statusChipClass } from '../../utils/format';

export function DropsPage() {
  const [drops, setDrops] = useState([]);
  const { user, toast } = useApp();

  useEffect(() => {
    api.get('/community/drops').then((r) => setDrops(r.data.drops || [])).catch(() => {});
  }, []);

  const toggleInterest = async (id) => {
    if (!user) return toast('Sign in to register drop interest', 'error');
    try {
      const { data } = await api.post(`/community/drops/${id}/interest`);
      setDrops((prev) => prev.map((d) => (d._id === id ? { ...d, isInterested: data.interested, interestCount: data.interestCount } : d)));
      toast(data.interested ? 'Interest saved! We will notify you before launch.' : 'Interest removed');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 24px 72px' }}>
      <span className="eyebrow">Limited Releases</span>
      <h1 className="section-title mt-1">New Drops &amp; Launches.</h1>
      <p className="section-subtitle mb-4">
        Small-batch releases from emerging studios. Expressing interest helps makers plan quantities and is not a confirmed purchase.
      </p>

      <div className="product-grid-3">
        {drops.map((d) => (
          <div key={d._id} className="product-card">
            <div className="product-media" style={{ aspectRatio: '16/11' }}>
              <img src={d.previewImage || FALLBACK_IMG} alt={d.title} />
              <div className="product-badges">
                <span className={`chip ${statusChipClass(d.status)}`}>{d.status}</span>
                <span className="chip chip-white">{d.limitedQuantity} pieces</span>
              </div>
            </div>
            <div className="product-body">
              <Link to={`/brands/${d.store?.slug}`} className="eyebrow">{d.store?.name}</Link>
              <h3 style={{ fontSize: '1.25rem', marginTop: 4 }}>{d.title}</h3>
              <p className="muted" style={{ fontSize: '0.88rem', margin: '4px 0 10px' }}>{d.description}</p>
              <div className="flex justify-between items-center muted" style={{ fontSize: '0.82rem' }}>
                <span className="flex items-center gap-1"><Clock size={13} /> {d.status === 'LIVE' ? 'Live now' : `In ${daysUntil(d.launchDate)} days`}</span>
                <strong>{formatINR(d.priceEstimate)}</strong>
              </div>
              <button className={`btn mt-3 ${d.isInterested ? 'btn-cyan' : 'btn-primary'}`} onClick={() => toggleInterest(d._id)}>
                <Bell size={15} /> {d.isInterested ? `Interested (${d.interestCount})` : `Notify Me (${d.interestCount})`}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DemandConnectPage() {
  const { user, toast } = useApp();
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', category: CATEGORIES[2], budget: '', locationCity: 'Mumbai', preferences: '' });
  const [quoteForms, setQuoteForms] = useState({});

  useEffect(() => {
    api.get('/community/demand-connect').then((r) => setRequests(r.data.requests || [])).catch(() => {});
  }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    if (!user) return toast('Sign in to post a DemandConnect request', 'error');
    try {
      const { data } = await api.post('/community/demand-connect', form);
      setRequests((prev) => [data.request, ...prev]);
      setForm({ title: '', description: '', category: CATEGORIES[2], budget: '', locationCity: 'Mumbai', preferences: '' });
      toast('Request published to matching independent makers!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const submitQuote = async (id) => {
    const q = quoteForms[id];
    if (!q?.quotePrice || !q?.message) return toast('Enter quote price and message', 'error');
    try {
      const { data } = await api.post(`/community/demand-connect/${id}/respond`, q);
      setRequests((prev) => prev.map((r) => (r._id === id ? data.request : r)));
      setQuoteForms((prev) => ({ ...prev, [id]: {} }));
      toast('Quotation submitted!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const selectResponse = async (reqId, respId) => {
    try {
      await api.post(`/community/demand-connect/${reqId}/select/${respId}`);
      setRequests((prev) =>
        prev.map((r) =>
          r._id === reqId
            ? { ...r, status: 'MATCHED', responses: r.responses.map((res) => ({ ...res, status: res._id === respId ? 'SELECTED' : 'DECLINED' })) }
            : r
        )
      );
      toast('Maker quote selected!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 24px 72px' }}>
      <div className="panel-card mb-4" style={{ background: 'var(--purple)', color: 'var(--white)', border: 'none', padding: 32 }}>
        <span className="chip chip-yellow">Reverse Marketplace</span>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', marginTop: 10 }}>DemandConnect.</h1>
        <p style={{ color: 'rgba(255,255,255,0.88)', maxWidth: 620, marginTop: 8 }}>
          Tell independent brands exactly what you are searching for. Makers respond with tailored quotes, timelines and custom options.
        </p>
      </div>

      <div className="dash-grid-2" style={{ alignItems: 'start' }}>
        <div className="flex-col gap-3">
          {requests.map((r) => (
            <div key={r._id} className="panel-card">
              <div className="flex justify-between flex-wrap gap-2">
                <div>
                  <span className="chip chip-cyan">{r.category}</span>
                  <h3 style={{ fontSize: '1.3rem', marginTop: 6 }}>{r.title}</h3>
                </div>
                <span className={`chip ${statusChipClass(r.status)}`}>{r.status}</span>
              </div>
              <p className="muted mt-2">{r.description}</p>
              <div className="flex flex-wrap gap-3" style={{ fontSize: '0.86rem' }}>
                <span>Budget: <strong>{formatINR(r.budget)}</strong></span>
                <span>Location: <strong>{r.locationCity}</strong></span>
                <span className="muted">Posted by {r.customer?.name || 'Shopper'}</span>
              </div>

              {r.responses?.length > 0 && (
                <div className="mt-3 flex-col gap-2">
                  <span className="eyebrow">Vendor Quotations ({r.responses.length})</span>
                  {r.responses.map((resp) => (
                    <div key={resp._id} style={{ padding: 14, borderRadius: 16, background: resp.status === 'SELECTED' ? 'var(--success-bg)' : 'var(--cream)' }}>
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <Link to={`/brands/${resp.store?.slug}`} style={{ fontWeight: 700 }}>{resp.store?.name || 'Indie Studio'}</Link>
                        <div className="flex items-center gap-2">
                          <strong>{formatINR(resp.quotePrice)}</strong>
                          <span className="muted" style={{ fontSize: '0.8rem' }}>{resp.estimatedDays} days</span>
                          {resp.status === 'SELECTED' && <span className="chip chip-success"><CheckCircle2 size={12} /> Selected</span>}
                          {user?.id === r.customer?._id && r.status === 'OPEN' && (
                            <button className="btn btn-primary btn-sm" onClick={() => selectResponse(r._id, resp._id)}>Select</button>
                          )}
                        </div>
                      </div>
                      <p className="muted mt-1" style={{ fontSize: '0.88rem', marginBottom: 0 }}>{resp.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {user?.role === 'VENDOR' && r.status === 'OPEN' && (
                <div className="mt-3" style={{ padding: 14, borderRadius: 16, background: 'var(--grey)' }}>
                  <span className="eyebrow">Respond as Maker</span>
                  <div className="form-grid mt-1">
                    <input
                      className="input"
                      type="number"
                      placeholder="Quote INR"
                      value={quoteForms[r._id]?.quotePrice || ''}
                      onChange={(e) => setQuoteForms({ ...quoteForms, [r._id]: { ...quoteForms[r._id], quotePrice: e.target.value } })}
                    />
                    <input
                      className="input"
                      type="number"
                      placeholder="Days to dispatch"
                      value={quoteForms[r._id]?.estimatedDays || ''}
                      onChange={(e) => setQuoteForms({ ...quoteForms, [r._id]: { ...quoteForms[r._id], estimatedDays: e.target.value } })}
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input
                      className="input"
                      placeholder="Share materials, colours or customisation..."
                      value={quoteForms[r._id]?.message || ''}
                      onChange={(e) => setQuoteForms({ ...quoteForms, [r._id]: { ...quoteForms[r._id], message: e.target.value } })}
                    />
                    <button className="btn btn-primary btn-sm" onClick={() => submitQuote(r._id)}>Quote</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="panel-card" style={{ position: 'sticky', top: 100 }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: 12 }}>Post What You Want</h3>
          <form onSubmit={submitRequest} className="flex-col gap-2">
            <div className="field"><label>Headline</label><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Custom ceramic coffee mug under Rs 700" /></div>
            <div className="field"><label>Category</label><select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
            <div className="form-grid">
              <div className="field"><label>Budget (INR)</label><input className="input" type="number" required value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></div>
              <div className="field"><label>City</label><input className="input" value={form.locationCity} onChange={(e) => setForm({ ...form, locationCity: e.target.value })} /></div>
            </div>
            <div className="field"><label>Describe your dream piece</label><textarea className="textarea" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <button type="submit" className="btn btn-primary mt-1"><Send size={15} /> Publish Request</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function GroupBuyingPage() {
  const [groups, setGroups] = useState([]);
  const { user, toast } = useApp();

  useEffect(() => {
    api.get('/community/group-buying').then((r) => setGroups(r.data.groups || [])).catch(() => {});
  }, []);

  const toggleJoin = async (id) => {
    if (!user) return toast('Sign in to join a group offer', 'error');
    try {
      const { data } = await api.post(`/community/group-buying/${id}/join`);
      setGroups((prev) => prev.map((g) => (g._id === id ? { ...g, ...data } : g)));
      toast(data.hasJoined ? 'Joined group buy!' : 'Left group buy', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ padding: '36px 24px 72px' }}>
      <span className="eyebrow">Collective Discounts</span>
      <h1 className="section-title mt-1">Group Buying.</h1>
      <p className="section-subtitle mb-4">
        Join forces with other shoppers to unlock small-batch discounts. Clear rule: no charge until the target group quantity is reached.
      </p>

      <div className="dash-grid-even">
        {groups.map((g) => {
          const pct = Math.min(100, Math.round((g.participantCount / g.targetQuantity) * 100));
          return (
            <div key={g._id} className="panel-card">
              <div className="flex gap-3 flex-wrap">
                <img src={g.product?.images?.[0] || FALLBACK_IMG} alt={g.title} style={{ width: 120, height: 140, borderRadius: 18, objectFit: 'cover' }} />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div className="flex gap-1 flex-wrap">
                    <span className="chip chip-yellow">{g.discountPercent}% OFF</span>
                    <span className={`chip ${statusChipClass(g.status)}`}>{g.status}</span>
                  </div>
                  <h3 style={{ fontSize: '1.3rem', marginTop: 8 }}>{g.title}</h3>
                  <div className="muted" style={{ fontSize: '0.84rem' }}>{g.store?.name} — Ends {formatDate(g.deadline)}</div>
                  <div className="flex items-center gap-2 mt-2" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                    <Users size={15} /> {g.participantCount} / {g.targetQuantity} joined ({g.remaining} more needed)
                  </div>
                  <div style={{ height: 8, borderRadius: 999, background: 'var(--grey)', overflow: 'hidden', marginTop: 8 }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--pink)' }} />
                  </div>
                  <p className="muted mt-2" style={{ fontSize: '0.78rem', marginBottom: 10 }}>{g.rules}</p>
                  <button className={`btn btn-sm ${g.hasJoined ? 'btn-outline' : 'btn-primary'}`} onClick={() => toggleJoin(g._id)}>
                    {g.hasJoined ? 'Leave Group' : 'Join Group Offer'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
