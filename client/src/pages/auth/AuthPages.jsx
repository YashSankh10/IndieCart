import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../utils/format';

export function LoginPage() {
  const { login, toast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(email, password);
      if (user.role === 'ADMIN') navigate('/admin');
      else if (user.role === 'VENDOR') navigate('/vendor');
      else navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const quickFill = (e, p) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div style={{ minHeight: '80vh', display: 'grid', placeItems: 'center', padding: '48px 16px' }}>
      <div className="panel-card" style={{ width: 'min(480px, 100%)', padding: 36 }}>
        <span className="eyebrow">Welcome Back</span>
        <h1 style={{ fontSize: '2.2rem', marginTop: 6 }}>Sign in to IndieCart.</h1>
        <p className="muted mt-1">Discover independent brands or run your studio workspace.</p>

        <form onSubmit={handleSubmit} className="flex-col gap-3 mt-3">
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@domain.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign In'} <ArrowRight size={16} />
          </button>
        </form>

        <hr className="divider" />
        <div>
          <span className="eyebrow">Demo Accounts (Seeded Dev Data)</span>
          <div className="flex flex-wrap gap-2 mt-2">
            <button className="filter-pill" onClick={() => quickFill('maya@indiecart.demo', 'Demo@123')}>Customer (Maya)</button>
            <button className="filter-pill" onClick={() => quickFill('ananya@studiokala.demo', 'Demo@123')}>Vendor (Studio Kala)</button>
            <button className="filter-pill" onClick={() => quickFill('admin@indiecart.demo', 'Admin@123')}>Admin</button>
          </div>
        </div>

        <p className="muted mt-3" style={{ fontSize: '0.9rem', marginBottom: 0 }}>
          New to IndieCart? <Link to="/register" style={{ fontWeight: 700, color: 'var(--charcoal)' }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, toast } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'VENDOR' ? 'VENDOR' : 'CUSTOMER');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', city: 'Mumbai', businessName: '', category: CATEGORIES[1] });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await register({ ...form, role });
      if (user.role === 'VENDOR') navigate('/vendor');
      else navigate('/');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'grid', placeItems: 'center', padding: '48px 16px' }}>
      <div className="panel-card" style={{ width: 'min(540px, 100%)', padding: 36 }}>
        <span className="eyebrow">Join the Community</span>
        <h1 style={{ fontSize: '2.2rem', marginTop: 6 }}>Create your IndieCart account.</h1>

        <div className="flex gap-2 mt-3 mb-3">
          <button type="button" className={`btn btn-sm ${role === 'CUSTOMER' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setRole('CUSTOMER')}>
            I&apos;m a Shopper
          </button>
          <button type="button" className={`btn btn-sm ${role === 'VENDOR' ? 'btn-pink' : 'btn-outline'}`} onClick={() => setRole('VENDOR')}>
            I&apos;m an Independent Brand
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-col gap-3">
          <div className="form-grid">
            <div className="field"><label>Full Name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="field"><label>City</label><input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          </div>
          <div className="field"><label>Email</label><input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="form-grid">
            <div className="field"><label>Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="field"><label>Password (min 6)</label><input className="input" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          </div>

          {role === 'VENDOR' && (
            <div className="form-grid">
              <div className="field"><label>Brand / Business Name</label><input className="input" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
              <div className="field">
                <label>Category</label>
                <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full mt-1" disabled={busy}>
            {busy ? 'Creating...' : role === 'VENDOR' ? 'Create Studio & Start Onboarding' : 'Create Account'}
          </button>
        </form>

        <p className="muted mt-3" style={{ fontSize: '0.9rem', marginBottom: 0 }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 700, color: 'var(--charcoal)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
