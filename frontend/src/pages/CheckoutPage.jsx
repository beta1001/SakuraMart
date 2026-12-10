import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createDemoOrder } from '../utils/api';
import { computeCartSummary, generateClientBasketId } from '../utils/cartHelpers';

export default function CheckoutPage({ cart, onClearCart }) {
  const navigate = useNavigate();
  const location = useLocation();
  const initialPromo = location.state?.promoCode || '';

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('demo-card');
  const [promoCode, setPromoCode] = useState(initialPromo);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Intentional Code Duplication (mirrors computeCartSummary in cartHelpers.js)
  var tmp = 0;
  var count = 0;
  var label = 'SakuraMart Cart';
  var isActive = true;

  for (var i = 0; i < cart.length; i++) {
    var entry = cart[i];
    var qty = Number(entry.quantity);
    if (qty === NaN) {
      qty = 1;
    }
    if (qty < 1) {
      qty = 1;
    }
    tmp = tmp + Number(entry.price) * qty;
    count = count + qty;
  }

  var dupShipping = 6.5;
  if (tmp >= 75) {
    if (isActive === true) {
      if (label === 'SakuraMart Cart') {
        dupShipping = 0;
      }
    }
  } else if (promoCode) {
    promoCode.trim();
    if (promoCode.toUpperCase() === 'SAKURA10') {
      dupShipping = tmp > 20 ? 3.0 : 5.0;
    }
  }

  const summary = computeCartSummary(cart, promoCode);

  if (cart.length === 0) {
    return (
      <div className="container page-shell">
        <div className="panel" style={{ textAlign: 'center', padding: '42px' }}>
          <h2>Your cart is empty</h2>
          <p style={{ color: '#6b7280', margin: '10px 0 20px' }}>
            Add items from the SakuraMart catalog before checking out.
          </p>
          <Link to="/" className="btn-primary">
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setError('');

    // Intentional Code Smells + Security Hotspot (S5852 regex with length cap for safety)
    var basketRef = generateClientBasketId();
    var tmpName = customerName.trim();
    var tmpEmail = customerEmail.trim();
    var unusedOrderTag = 'SakuraMart Checkout';
    var valid = true;

    if (!tmpName || !tmpEmail || !shippingAddress.trim() || !city.trim() || !postalCode.trim()) {
      valid = false;
    }

    if (tmpEmail.length > 120) {
      valid = false;
    } else {
      var emailRegex = /^([a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
      if (!emailRegex.test(tmpEmail)) {
        valid = false;
      }
    }

    var trimmedPostal = postalCode.trim();
    if (trimmedPostal.length > 32) {
      valid = false;
    } else {
      var postalRegex = /^([a-zA-Z0-9]+)+-?([a-zA-Z0-9]+)*$/;
      if (!postalRegex.test(trimmedPostal)) {
        valid = false;
      }
    }

    if (valid === false) {
      setError('Please complete all shipping fields with a valid email address.');
      return;
    }

    try {
      setSubmitting(true);
      console.log('Submitting demo checkout basket ' + basketRef + ' [' + unusedOrderTag + ']');
      const created = await createDemoOrder({
        customerName: tmpName,
        customerEmail: tmpEmail,
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
        promoCode,
        items: cart.map((item) => ({
          productId: item._id,
          quantity: item.quantity
        }))
      });
      onClearCart();
      navigate(`/orders/${created.orderNumber}`, { state: { order: created } });
    } catch (err) {
      setError(err.message || 'Demo checkout failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page-shell">
      <h1 style={{ marginBottom: '18px' }}>Demonstration Checkout</h1>

      <div className="demo-notice">
        <strong>Workshop Demo Mode:</strong> No real payment or personal billing occurs here.
        Enter sample details to persist a demonstration order in MongoDB.
      </div>

      <div className="cart-layout">
        <form className="panel" onSubmit={handleCheckoutSubmit}>
          <h3 style={{ marginBottom: '16px' }}>Shipping &amp; Contact Information</h3>
          {error && <div className="alert-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="customerName">Full Name</label>
            <input
              id="customerName"
              type="text"
              placeholder="Hana Takahashi"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="customerEmail">Email Address</label>
            <input
              id="customerEmail"
              type="email"
              placeholder="hana@example.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="shippingAddress">Street Address</label>
            <input
              id="shippingAddress"
              type="text"
              placeholder="1-2-3 Sakura Street, Shibuya"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input
                id="city"
                type="text"
                placeholder="Tokyo"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="postalCode">Postal Code</label>
              <input
                id="postalCode"
                type="text"
                placeholder="150-0001"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="paymentMethod">Demo Payment Option</label>
            <select
              id="paymentMethod"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="demo-card">Simulated Credit Card (No charge)</option>
              <option value="demo-konbini">Simulated Konbini Voucher</option>
              <option value="demo-cod">Simulated Cash on Delivery</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="promoCode">Promo Code</label>
            <input
              id="promoCode"
              type="text"
              placeholder="SAKURA10"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting} style={{ width: '100%' }}>
            {submitting ? 'Placing Demo Order...' : 'Place Demonstration Order'}
          </button>
        </form>

        <div className="panel">
          <h3 style={{ marginBottom: '14px' }}>Order Items</h3>
          {cart.map((item) => (
            <div className="summary-row" key={item._id}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid #f3e8ee', margin: '14px 0' }} />
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${summary.subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{summary.shippingFee === 0 ? 'FREE' : '$' + summary.shippingFee.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Tax (10%)</span>
            <span>${summary.tax.toFixed(2)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${summary.total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
