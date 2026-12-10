import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar({ cartCount }) {
  const location = useLocation();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span>🌸 SakuraMart</span>
          <span className="brand-kanji">さくらマート</span>
        </Link>

        <nav className="nav-links">
          <Link
            to="/"
            className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}
          >
            Catalog
          </Link>
          <Link
            to="/orders"
            className={location.pathname.startsWith('/orders') ? 'nav-link active' : 'nav-link'}
          >
            Demo Orders
          </Link>
          <Link to="/cart" className="cart-btn">
            <span>Cart</span>
            <span className="cart-count">{cartCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
