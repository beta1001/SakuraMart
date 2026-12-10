import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProductById } from '../utils/api';

export default function ProductDetailPage({ onAddToCart }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        const data = await fetchProductById(id);
        setProduct(data);
      } catch (err) {
        setError(err.message || 'Product could not be loaded');
      }
    }
    loadProduct();
  }, [id]);

  function handleAdd() {
    if (!product) return;
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  }

  if (error) {
    return (
      <div className="container page-shell">
        <div className="alert-error">{error}</div>
        <Link to="/" className="btn-secondary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container page-shell">
        <p>Loading product details...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginTop: '24px' }}>
        <Link to="/" className="nav-link" style={{ fontSize: '0.9rem', color: '#be185d' }}>
          ← Back to SakuraMart Catalog
        </Link>
      </div>

      <div className="detail-layout">
        <div className="detail-image-box">
          <img src={product.image} alt={product.name} />
        </div>

        <div>
          <span className="product-cat">{product.category}</span>
          <h1 style={{ fontSize: '2rem', marginTop: '6px' }}>{product.name}</h1>
          <div style={{ fontSize: '1.1rem', color: '#be185d', marginBottom: '12px' }}>
            {product.japaneseName}
          </div>

          <div className="detail-meta">
            <span className="meta-chip">SKU: {product.sku}</span>
            <span className="meta-chip">Origin: {product.origin}</span>
            <span className="meta-chip">★ {Number(product.rating).toFixed(1)}</span>
            <span className="meta-chip">{product.stock} in stock</span>
          </div>

          <p style={{ fontSize: '1.65rem', fontWeight: 700, margin: '18px 0' }}>
            ${Number(product.price).toFixed(2)}
          </p>

          <p style={{ color: '#4b5563', marginBottom: '24px' }}>{product.description}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div className="qty-controls">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 600 }}>
                {quantity}
              </span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>

            <button type="button" className="btn-primary" onClick={handleAdd}>
              {addedFeedback ? 'Added to Cart ✓' : 'Add to Cart'}
            </button>

            <Link to="/cart" className="btn-secondary">
              View Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
