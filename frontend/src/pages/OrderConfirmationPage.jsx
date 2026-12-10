import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { fetchOrderById } from '../utils/api';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    async function load() {
      try {
        const data = await fetchOrderById(id);
        setOrder(data);
      } catch (err) {
        setError(err.message || 'Order not found');
      }
    }
    load();
  }, [id, order]);

  if (error) {
    return (
      <div className="container page-shell">
        <div className="alert-error">{error}</div>
        <Link to="/" className="btn-secondary">
          Return Home
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container page-shell">
        <p>Loading order confirmation...</p>
      </div>
    );
  }

  return (
    <div className="container page-shell">
      <div className="panel" style={{ maxWidth: '720px', margin: '0 auto' }}>
        <div className="hero-badge">🌸 ありがとうございます · Thank You</div>
        <h1 style={{ marginBottom: '8px' }}>Demo Order Confirmed!</h1>
        <p style={{ color: '#6b7280', marginBottom: '20px' }}>
          Your demonstration order has been saved to MongoDB. No real transaction occurred.
        </p>

        <div className="demo-notice">
          <div>
            <strong>Order Number:</strong> {order.orderNumber}
          </div>
          <div>
            <strong>Tracking Reference:</strong> {order.trackingToken}
          </div>
          <div>
            <strong>Status:</strong> {order.status}
          </div>
        </div>

        <h3 style={{ marginBottom: '10px' }}>Recipient</h3>
        <p style={{ marginBottom: '18px', color: '#4b5563' }}>
          {order.customerName} ({order.customerEmail})
          <br />
          {order.shippingAddress}, {order.city} {order.postalCode}
        </p>

        <h3 style={{ marginBottom: '10px' }}>Items</h3>
        {order.items.map((item, idx) => (
          <div className="summary-row" key={idx}>
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>${(Number(item.price) * item.quantity).toFixed(2)}</span>
          </div>
        ))}

        <div className="summary-row summary-total">
          <span>Total Paid (Demo)</span>
          <span>${Number(order.total).toFixed(2)}</span>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          <Link to="/" className="btn-primary">
            Continue Shopping
          </Link>
          <Link to="/orders" className="btn-secondary">
            View All Demo Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
