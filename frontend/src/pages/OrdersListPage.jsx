import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders } from '../utils/api';

export default function OrdersListPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await fetchOrders();
        setOrders(data);
      } catch (err) {
        setError(err.message || 'Unable to load orders');
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  return (
    <div className="container page-shell">
      <h1 style={{ marginBottom: '18px' }}>Recent Demonstration Orders</h1>
      {error && <div className="alert-error">{error}</div>}
      {loading ? (
        <p>Loading demonstration orders...</p>
      ) : orders.length === 0 ? (
        <div className="panel">
          <p style={{ marginBottom: '12px' }}>No demonstration orders have been placed yet.</p>
          <Link to="/" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="panel">
          {orders.map((order) => (
            <div className="cart-row" key={order._id}>
              <div>
                <Link to={`/orders/${order.orderNumber}`} style={{ fontWeight: 700, color: '#be185d' }}>
                  {order.orderNumber}
                </Link>
                <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                  {order.customerName} · {order.items.length} item(s) · {order.city}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700 }}>${Number(order.total).toFixed(2)}</div>
                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{order.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
