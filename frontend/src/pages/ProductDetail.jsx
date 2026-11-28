import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { ErrorMessage, Loading } from '../components/Feedback';
import { useCart } from '../context/CartContext';
import { formatPrice, getErrorMessage } from '../utils';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data);
        setQuantity(data.stock > 0 ? 1 : 0);
      })
      .catch((requestError) => setError(getErrorMessage(requestError, 'We could not find that product.')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="content-wrap"><Loading label="Finding your good thing…" /></div>;
  if (error || !product) {
    return (
      <div className="content-wrap product-not-found">
        <ErrorMessage>{error || 'Product not found'}</ErrorMessage>
        <Link className="text-link" to="/">Back to the shop <span aria-hidden="true">→</span></Link>
      </div>
    );
  }

  const outOfStock = product.stock === 0;
  const statusText = outOfStock ? 'Out of Stock' : product.stock === 1 ? 'Only 1 left!' : `${product.stock} in stock`;

  function handleAdd() {
    const added = addToCart(product, quantity);
    setNotice(added ? 'Added to your basket.' : 'Your basket already has the available quantity.');
    window.setTimeout(() => setNotice(''), 2600);
  }

  return (
    <section className="product-detail content-wrap">
      <div className="breadcrumbs"><Link to="/">Shop</Link><span>/</span><span>{product.category}</span></div>
      <div className="detail-layout">
        <div className="detail-visual">
          {product.imageUrl ? (
            <img className="detail-photo" src={product.imageUrl} alt={product.name} onError={(event) => { event.currentTarget.style.display = 'none'; }} />
          ) : (
            <div className="detail-artwork">
              <span className="detail-art-sun" />
              <svg viewBox="0 0 360 300" aria-hidden="true">
                <path d="M177 265c5-67 0-122-28-194M170 181c-50-3-77-38-75-76 40 4 69 25 78 71M181 145c9-51 44-77 82-75-6 42-32 68-82 80M169 219c-42-5-61-32-57-64 32 5 54 22 61 59" fill="#70925c" />
                <path d="M175 265c0-67 3-110 6-142" stroke="#416644" strokeWidth="5" strokeLinecap="round" />
                <path d="M118 269h120" stroke="#c3a878" strokeWidth="4" strokeLinecap="round" />
              </svg>
              <span className="detail-art-label">A little closer to nature</span>
            </div>
          )}
        </div>
        <div className="detail-copy">
          <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> {product.category}</span>
          <h1>{product.name}</h1>
          <div className="detail-price">{formatPrice(product.price)} <span>INR</span></div>
          <p className="detail-description">{product.description}</p>
          <div className={`detail-stock${outOfStock ? ' detail-stock-out' : ''}`}>
            <span className="stock-dot" />{statusText}
          </div>
          {!outOfStock && (
            <div className="detail-purchase">
              <label className="quantity-control">
                <span>Quantity</span>
                <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} aria-label="Quantity">
                  {Array.from({ length: product.stock }, (_, index) => index + 1).map((count) => (
                    <option key={count} value={count}>{count}</option>
                  ))}
                </select>
              </label>
              <button className="button button-primary detail-add-button" type="button" onClick={handleAdd}>
                Add to basket <span aria-hidden="true">↗</span>
              </button>
            </div>
          )}
          {notice && <p className="success-note" role="status">{notice}</p>}
          <div className="detail-promise"><span>✳</span> Carefully selected. Simply good.</div>
        </div>
      </div>
    </section>
  );
}
