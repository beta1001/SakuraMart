import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import FeaturedShelf from '../components/FeaturedShelf';
import { fetchCategories, fetchProducts, searchProducts } from '../utils/api';

export default function HomePage({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadInitial() {
      try {
        setLoading(true);
        const [prods, cats] = await Promise.all([fetchProducts(), fetchCategories()]);
        setProducts(prods);
        setAllProducts(prods);
        setCategories(cats);
      } catch (err) {
        setError(err.message || 'Unable to load catalog');
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, []);

  async function handleCategoryChange(catName) {
    setSelectedCategory(catName);
    setError('');
    try {
      const data = await fetchProducts({
        category: catName,
        search: searchQuery
      });
      setProducts(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSearchSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (selectedCategory === 'All') {
        const data = await searchProducts(searchQuery);
        setProducts(data);
      } else {
        const data = await fetchProducts({
          category: selectedCategory,
          search: searchQuery
        });
        setProducts(data);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function handleClearFilters() {
    setSelectedCategory('All');
    setSearchQuery('');
    setProducts(allProducts);
  }

  return (
    <div>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">🌸 Spring 2026 Collection · 春のセレクション</span>
            <h1>Curated Japanese Craft, Matcha &amp; Everyday Calm</h1>
            <p>
              Welcome to SakuraMart (さくらマート). Explore artisan Uji matcha, Mino ware ceramics,
              Echizen washi stationery, and seasonal wagashi sweets crafted across Japan.
            </p>
            <div className="hero-actions">
              <a href="#catalog" className="btn-primary">
                Browse Catalog
              </a>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => handleCategoryChange('Matcha & Tea')}
              >
                Explore Matcha &amp; Tea
              </button>
            </div>
          </div>

          <div className="hero-card">
            <div className="hero-card-jp">さくらマート</div>
            <h3>SakuraMart Workshop Store</h3>
            <p style={{ margin: '8px 0 0', fontSize: '0.9rem' }}>
              16 hand-seeded Japanese products across 5 categories, backed by Express &amp; MongoDB.
            </p>
          </div>
        </div>
      </section>

      <main className="container" id="catalog">
        {!searchQuery && selectedCategory === 'All' && (
          <FeaturedShelf products={allProducts} onAddToCart={onAddToCart} />
        )}

        <div className="catalog-controls">
          <form className="search-form" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="search-input"
              placeholder="Search matcha, ceramic, mochi, washi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          <div className="category-pills">
            <button
              type="button"
              className={selectedCategory === 'All' ? 'pill active' : 'pill'}
              onClick={() => handleCategoryChange('All')}
            >
              All ({allProducts.length})
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.name}
                className={selectedCategory === cat.name ? 'pill active' : 'pill'}
                onClick={() => handleCategoryChange(cat.name)}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>
        </div>

        <h2 className="section-title">
          <span>
            {selectedCategory === 'All' ? 'All Products' : selectedCategory}
          </span>
          <span className="section-subtitle">
            Showing {products.length} item{products.length === 1 ? '' : 's'}
          </span>
        </h2>

        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <p style={{ padding: '32px 0', color: '#6b7280' }}>Loading SakuraMart catalog...</p>
        ) : products.length === 0 ? (
          <div className="panel" style={{ marginBottom: '40px', textAlign: 'center' }}>
            <p style={{ marginBottom: '12px' }}>No products matched your search or filter.</p>
            <button type="button" className="btn-secondary" onClick={handleClearFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
