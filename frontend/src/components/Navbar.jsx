import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { isStaff } from '../utils';

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 42 42" fill="none">
        <path d="M21 36V17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M21 22C9 22 7 12 7 7c9 0 16 4 16 13" fill="currentColor" opacity=".92" />
        <path d="M21 17C21 7 28 4 36 4c0 9-5 15-15 17" fill="currentColor" opacity=".7" />
        <path d="M12 36h18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function signOut() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  const linkClass = ({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
          <BrandMark />
          <span>Virar <strong>Organics</strong></span>
        </Link>
        <button
          className="mobile-menu-button"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
        <nav className={`main-nav${menuOpen ? ' main-nav-open' : ''}`} aria-label="Main navigation">
          <NavLink className={linkClass} to="/" onClick={() => setMenuOpen(false)}>Shop</NavLink>
          <NavLink className={linkClass} to="/bulk-enquiry" onClick={() => setMenuOpen(false)}>Bulk Order Enquiry</NavLink>
          {user?.role === 'customer' && (
            <NavLink className={linkClass} to="/my-orders" onClick={() => setMenuOpen(false)}>My Orders</NavLink>
          )}
          {isStaff(user) && (
            <NavLink className={linkClass} to="/admin" onClick={() => setMenuOpen(false)}>Admin Panel</NavLink>
          )}
          <Link className="nav-cart" to="/cart" onClick={() => setMenuOpen(false)}>
            Cart <span className="cart-count" aria-label={`${itemCount} items in cart`}>{itemCount}</span>
          </Link>
          {user ? (
            <button className="nav-auth-button" type="button" onClick={signOut}>Logout</button>
          ) : (
            <Link className="nav-auth-button" to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
