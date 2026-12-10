import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { computeCartSummary, getShippingMessage } from '../utils/cartHelpers';

export default function CartPage({ cart, onUpdateQuantity, onRemoveItem }) {
  const [promoCode, setPromoCode] = useState('');
  const navigate = useNavigate();
  const summary = computeCartSummary(cart, promoCode);

  if (cart.length === 0) {
    return (
      <div className="container page-shell">
        <div className="panel" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <h2 style={{ marginBottom: '10px' }}>Your SakuraMart Cart is Empty</h2>
          <p style={{ color: '#6b7280', marginBottom: '20px' }}>
            Explore our Uji matcha, ceramics, and Japanese stationery to fill your basket.
          </p>
          <Link to="/" className="btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-shell">
      <h1 style={{ marginBottom: '22px' }}>Shopping Cart (買い物かご)</h1>

      <div className="cart-layout">
        <div className="panel">
          {cart.map((item) => (
            <div className="cart-row" key={item._id}>
              <div className="cart-item-info">
                <img src={item.image} alt={item.name} />
                <div>
                  <Link to={`/product/${item._id}`} style={{ fontWeight: 700 }}>
                    {item.name}
                  </Link>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    ${Number(item.price).toFixed(2)} each
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div className="qty-controls">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQuantity(item._id, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span style={{ minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQuantity(item._id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>

                <div style={{ minWidth: '72px', textAlign: 'right', fontWeight: 700 }}>
                  ${(Number(item.price) * item.quantity).toFixed(2)}
                </div>

                <button
                  type="button"
                  className="btn-secondary btn-small"
                  onClick={() => onRemoveItem(item._id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '14px' }}>Order Summary</h3>
          <div className="form-group">
            <label htmlFor="promo">Demo Promo Code (optional)</label>
            <input
              id="promo"
              type="text"
              placeholder="Try SAKURA10"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
          </div>

          <div className="summary-row">
            <span>Subtotal ({summary.itemCount} items)</span>
            <span>${summary.subtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping ({getShippingMessage(summary.subtotal)})</span>
            <span>{summary.shippingFee === 0 ? 'FREE' : '$' + summary.shippingFee.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Estimated Tax (10%)</span>
            <span>${summary.tax.toFixed(2)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${summary.total.toFixed(2)}</span>
          </div>

          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%', marginTop: '16px' }}
            onClick={() => navigate('/checkout', { state: { promoCode } })}
          >
            Proceed to Demo Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
