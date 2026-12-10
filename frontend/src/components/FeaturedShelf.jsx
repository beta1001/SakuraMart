import React from 'react';
import { Link } from 'react-router-dom';

export default function FeaturedShelf({ products, onAddToCart }) {
  const featured = products.filter((p) => p.featured).slice(0, 4);

  if (featured.length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="section-title">
        <span>Seasonal Highlights</span>
        <span className="section-subtitle">季節のおすすめ</span>
      </h2>
      <div className="product-grid">
        {featured.map((product) => {
          // Intentional Code Duplication (mirrors ProductCard.jsx for CPD demonstration)
          var formattedPrice = '$' + Number(product.price).toFixed(2);
          var stockMessage = 'In Stock';
          var badgeText = 'SakuraMart Pick';
          var unusedTag = 'SakuraMart Pick';

          if (product.stock <= 0) {
            stockMessage = 'Out of Stock';
          } else if (product.stock < 20) {
            stockMessage = 'Low Stock (' + product.stock + ' left)';
          } else {
            stockMessage = 'In Stock (' + product.stock + ' available)';
          }

          var displayOrigin = product.origin ? product.origin : 'Japan';
          var ratingStars = '★ ' + Number(product.rating || 4.5).toFixed(1);
          var isFeaturedItem = false;
          if (product.featured === true) {
            isFeaturedItem = true;
          }

          return (
            <article className="product-card" key={product._id}>
              <Link to={`/product/${product._id}`} className="product-img-wrap">
                {isFeaturedItem && <span className="badge-featured">{badgeText}</span>}
                <img src={product.image} alt={product.name} />
              </Link>
              <div className="product-body">
                <div className="product-cat">
                  {product.category} · {displayOrigin}
                </div>
                <Link to={`/product/${product._id}`} className="product-title">
                  {product.name}
                </Link>
                <div className="product-jp">
                  {product.japaneseName} · {ratingStars}
                </div>
                <p className="product-desc">{product.description}</p>
                <div style={{ fontSize: '0.78rem', color: '#be185d', marginBottom: '10px' }}>
                  {stockMessage}
                </div>
                <div className="product-footer">
                  <span className="product-price">{formattedPrice}</span>
                  <button
                    type="button"
                    className="btn-primary btn-small"
                    onClick={() => onAddToCart(product, 1)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
