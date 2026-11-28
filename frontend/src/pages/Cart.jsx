import { Link } from 'react-router-dom';
import { EmptyState } from '../components/Feedback';
import { ProductArtwork } from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils';

export default function Cart() {
  const { items, subtotal, updateQuantity, removeFromCart } = useCart();
  const hasUnavailableItems = items.some((item) => item.stock === 0 || item.quantity > item.stock);

  if (!items.length) {
    return (
      <section className="content-wrap cart-page">
        <div className="page-title-block"><span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Your basket</span><h1>A little room for <em>good things.</em></h1></div>
        <EmptyState title="Your basket is taking a breather">Find something lovely for your pantry and it’ll be waiting right here.</EmptyState>
        <div className="center-action"><Link className="button button-primary" to="/">Explore the shop <span aria-hidden="true">↗</span></Link></div>
      </section>
    );
  }

  return (
    <section className="content-wrap cart-page">
      <div className="page-title-block"><span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Your basket</span><h1>A little room for <em>good things.</em></h1></div>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <article key={item._id} className="cart-item">
              <div className="cart-item-art">
                <ProductArtwork product={item} imageClassName="cart-item-photo" artworkClassName="cart-item-placeholder" />
              </div>
              <div className="cart-item-info">
                <span className="product-category">{item.category}</span>
                <Link to={`/product/${item._id}`} className="cart-item-name">{item.name}</Link>
                <span className="cart-item-price">{formatPrice(item.price)} each</span>
                {item.stock === 0 && <span className="cart-unavailable">Currently out of stock</span>}
              </div>
              <div className="cart-item-actions">
                <label className="cart-quantity">
                  <span className="sr-only">Quantity of {item.name}</span>
                  <select value={item.quantity} onChange={(event) => updateQuantity(item._id, event.target.value)} aria-label={`Quantity of ${item.name}`}>
                    {Array.from({ length: Math.max(item.stock, item.quantity, 1) }, (_, index) => index + 1).map((quantity) => (
                      <option key={quantity} value={quantity}>{quantity}</option>
                    ))}
                  </select>
                </label>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
                <button type="button" className="remove-link" onClick={() => removeFromCart(item._id)}>Remove</button>
              </div>
            </article>
          ))}
          <Link className="continue-shopping" to="/">← Keep browsing</Link>
        </div>
        <aside className="order-summary">
          <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> The little details</span>
          <h2>Your order</h2>
          <div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="summary-line"><span>Delivery</span><strong>Calculated at checkout</strong></div>
          <div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          {hasUnavailableItems && <p className="summary-alert">Please remove unavailable items or reduce quantities to continue.</p>}
          <Link className={`button button-primary summary-checkout${hasUnavailableItems ? ' button-disabled' : ''}`} aria-disabled={hasUnavailableItems} onClick={(event) => { if (hasUnavailableItems) event.preventDefault(); }} to="/checkout">
            Continue to checkout <span aria-hidden="true">↗</span>
          </Link>
          <p className="summary-reassurance"><span>✳</span> Thoughtfully packed, sent with care</p>
        </aside>
      </div>
    </section>
  );
}
