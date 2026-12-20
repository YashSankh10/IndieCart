import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';

export default function CheckoutPage() {
  const { user, cart, loadSession, toast } = useApp();
  const navigate = useNavigate();
  const savedAddr = user?.addresses?.[0] || {};
  const [address, setAddress] = useState({
    recipientName: savedAddr.recipientName || user?.name || '',
    phone: savedAddr.phone || user?.phone || '',
    line1: savedAddr.line1 || '',
    line2: savedAddr.line2 || '',
    city: savedAddr.city || user?.city || 'Mumbai',
    state: savedAddr.state || 'Maharashtra',
    pincode: savedAddr.pincode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('PROTOTYPE');
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  if (!user) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <div className="state-box">
          <h2>Sign in to checkout</h2>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  if (confirmation) {
    const { order } = confirmation;
    return (
      <div className="container" style={{ padding: '48px 24px 80px', maxWidth: 720 }}>
        <div className="panel-card" style={{ textAlign: 'center', padding: 40 }}>
          <CheckCircle2 size={44} color="var(--success-ink)" style={{ margin: '0 auto' }} />
          <span className="chip chip-yellow mt-2">Order {order.orderNumber}</span>
          <h1 style={{ fontSize: '2.2rem', marginTop: 12 }}>
            {order.paymentMethod === 'COD' ? 'Order Confirmed!' : 'Prototype Order Confirmed!'}
          </h1>
          <p className="muted mt-2">
            {order.paymentMethod === 'COD'
              ? 'Your Cash on Delivery order has been sent to the independent studios.'
              : 'Demo payment completed locally. No real payment was made, and your prototype order has been sent to the independent studios.'}
          </p>
          <div className="solid-surface mt-3" style={{ padding: 16, borderRadius: 16, textAlign: 'left' }}>
            <div className="flex justify-between"><span>Order Status</span><strong>{order.orderStatus}</strong></div>
            <div className="flex justify-between mt-1"><span>Payment Status</span><strong>{order.paymentStatus}</strong></div>
            <div className="flex justify-between mt-1"><span>Total</span><strong>{formatINR(order.total)}</strong></div>
          </div>

          <div className="flex justify-center gap-2 mt-4 flex-wrap">
            <Link to="/account" className="btn btn-primary">Track in My Account</Link>
            <Link to="/explore" className="btn btn-outline">Keep Exploring</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container" style={{ padding: '64px 24px' }}>
        <div className="state-box">
          <h2>Your shopping bag is empty</h2>
          <Link to="/explore" className="btn btn-pink">Discover Finds</Link>
        </div>
      </div>
    );
  }

  const maxPoints = Math.min(user.loyaltyPoints || 0, 250, Math.floor(cart.total * 0.25));

  const placeOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/customer/orders', {
        shippingAddress: address,
        paymentMethod,
        redeemPoints,
      });
      setConfirmation(data);
      await loadSession();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '36px 24px 72px' }}>
      <span className="eyebrow">Checkout</span>
      <h1 className="section-title mt-1 mb-3">Almost yours.</h1>

      <form onSubmit={placeOrder} className="dash-grid-2" style={{ alignItems: 'start' }}>
        <div className="flex-col gap-3">
          <div className="panel-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Shipping Address</h3>
            <div className="form-grid">
              <div className="field">
                <label>Recipient Name</label>
                <input className="input" required value={address.recipientName} onChange={(e) => setAddress({ ...address, recipientName: e.target.value })} />
              </div>
              <div className="field">
                <label>Phone</label>
                <input className="input" required value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label>Street Address</label>
                <input className="input" required value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
              </div>
              <div className="field">
                <label>City</label>
                <input className="input" required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              </div>
              <div className="field">
                <label>State</label>
                <input className="input" required value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              </div>
              <div className="field">
                <label>Pincode</label>
                <input className="input" required value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
              </div>
            </div>
          </div>

          <div className="panel-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Payment Method</h3>
            <div className="flex-col gap-2">
              <label className="solid-surface flex items-center gap-3" style={{ padding: 14, borderRadius: 16, cursor: 'pointer', borderColor: paymentMethod === 'COD' ? 'var(--charcoal)' : 'var(--grey)' }}>
                <input type="radio" name="pay" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                <div>
                  <strong>Cash on Delivery (Confirmed Immediately)</strong>
                  <div className="muted" style={{ fontSize: '0.84rem' }}>Pay when your independent order arrives.</div>
                </div>
              </label>

              <label className="solid-surface flex items-center gap-3" style={{ padding: 14, borderRadius: 16, cursor: 'pointer', borderColor: paymentMethod === 'PROTOTYPE' ? 'var(--charcoal)' : 'var(--grey)' }}>
                <input type="radio" name="pay" checked={paymentMethod === 'PROTOTYPE'} onChange={() => setPaymentMethod('PROTOTYPE')} />
                <div>
                  <strong>Prototype payment (mock)</strong>
                  <div className="muted" style={{ fontSize: '0.84rem' }}>
                    Completes instantly for the demo. No card details, credentials, or real charge.
                  </div>
                </div>
              </label>
            </div>
          </div>

          {maxPoints > 0 && (
            <div className="panel-card">
              <div className="flex justify-between items-center">
                <div>
                  <strong>Redeem Loyalty Points</strong>
                  <div className="muted" style={{ fontSize: '0.84rem' }}>Available balance: {user.loyaltyPoints} pts (up to {maxPoints} on this order)</div>
                </div>
                <input
                  type="number"
                  className="input"
                  style={{ width: 100 }}
                  min={0}
                  max={maxPoints}
                  value={redeemPoints}
                  onChange={(e) => setRedeemPoints(Math.min(maxPoints, Math.max(0, Number(e.target.value))))}
                />
              </div>
            </div>
          )}
        </div>

        <div className="panel-card" style={{ position: 'sticky', top: 100 }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Order Summary</h3>
          <div className="flex-col gap-2">
            {cart.items.map((item) => (
              <div key={item._id} className="flex justify-between" style={{ fontSize: '0.9rem' }}>
                <span>{item.product?.name} x {item.quantity}</span>
                <strong>{formatINR(item.product?.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <hr className="divider" />
          <div className="flex justify-between"><span className="muted">Subtotal</span><span>{formatINR(cart.subtotal)}</span></div>
          {cart.discount > 0 && (
            <div className="flex justify-between mt-1" style={{ color: 'var(--success-ink)' }}><span>Coupon ({cart.couponCode})</span><span>-{formatINR(cart.discount)}</span></div>
          )}
          <div className="flex justify-between mt-1"><span className="muted">Shipping</span><span>{cart.shippingFee === 0 ? 'Free' : formatINR(cart.shippingFee)}</span></div>
          <div className="flex justify-between mt-1"><span className="muted">Tax (5%)</span><span>{formatINR(cart.tax)}</span></div>
          {redeemPoints > 0 && (
            <div className="flex justify-between mt-1" style={{ color: 'var(--success-ink)' }}><span>Loyalty Points</span><span>-{formatINR(redeemPoints)}</span></div>
          )}
          <hr className="divider" />
          <div className="flex justify-between" style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            <span>Total</span>
            <span>{formatINR(Math.max(1, cart.total - redeemPoints))}</span>
          </div>

          <button type="submit" className="btn btn-primary w-full mt-3" disabled={submitting}>
            <ShieldCheck size={17} /> {submitting ? 'Placing order...' : paymentMethod === 'COD' ? 'Place COD Order' : 'Complete Prototype Order'}
          </button>
          <button type="button" className="btn btn-ghost w-full mt-1" onClick={() => navigate('/explore')}>
            Return to Shopping
          </button>
        </div>
      </form>
    </div>
  );
}
