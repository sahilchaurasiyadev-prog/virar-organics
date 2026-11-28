import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils';

export function ProductArtwork({ product, imageClassName = 'product-photo', artworkClassName = 'product-artwork' }) {
  const [imageFailed, setImageFailed] = useState(false);
  if (product.imageUrl && !imageFailed) {
    return <img className={imageClassName} src={product.imageUrl} alt={product.name} onError={() => setImageFailed(true)} />;
  }
  return (
    <div className={artworkClassName} aria-label={product.name}>
      <span className="artwork-sun" />
      <svg viewBox="0 0 160 125" role="img" aria-hidden="true">
        <path d="M79 105c1-26-2-45-13-63" fill="none" stroke="#527b4c" strokeWidth="4" strokeLinecap="round" />
        <path d="M69 68C43 69 37 50 38 37c20 0 33 9 34 29M76 53c1-22 16-32 35-33 0 19-9 33-34 38" fill="#6c955e" />
        <path d="M70 105c1-19 15-30 30-31-1 16-10 27-29 31" fill="#91aa71" />
        <path d="M53 109c16-5 37-6 55 0" fill="none" stroke="#c3a878" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="artwork-label">{product.category}</span>
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const showToast = useToast();
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock === 0;
  const stockLabel = outOfStock ? 'Out of Stock' : product.stock === 1 ? 'Only 1 left!' : 'In Stock';

  function handleAdd() {
    if (!addToCart(product, 1)) {
      showToast(`Out of stock: ${product.name} has no more units available to add.`, 'error');
      return;
    }
    setAdded(true);
    showToast(`Added to cart: ${product.name}`);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="product-card">
      <Link to={`/product/${product._id}`} className="product-image-link" aria-label={`View ${product.name}`}>
        <ProductArtwork product={product} />
        <span className={`stock-badge${outOfStock ? ' stock-badge-out' : product.stock === 1 ? ' stock-badge-low' : ''}`}>
          <span className="stock-dot" />{stockLabel}
        </span>
      </Link>
      <div className="product-card-body">
        <div className="product-category">{product.category}</div>
        <Link to={`/product/${product._id}`} className="product-name">{product.name}</Link>
        <div className="product-card-bottom">
          <span className="product-price">{formatPrice(product.price)}</span>
          <button className={`add-icon-button${added ? ' added' : ''}`} type="button" onClick={handleAdd} disabled={outOfStock} aria-label={`Add ${product.name} to cart`}>
            {added ? '✓' : '+'}
          </button>
        </div>
      </div>
    </article>
  );
}
