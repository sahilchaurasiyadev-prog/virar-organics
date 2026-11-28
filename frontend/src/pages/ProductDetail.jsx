import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { ErrorMessage, Loading } from '../components/Feedback';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, getErrorMessage } from '../utils';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const showToast = useToast();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedError, setRelatedError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setRelatedProducts([]);
    setRelatedError('');
    setImageFailed(false);
    async function loadProduct() {
      try {
        const { data } = await api.get(`/products/${id}`);
        if (!active) return;
        setProduct(data);
        setQuantity(data.stock > 0 ? 1 : 0);
        try {
          const { data: categoryProducts } = await api.get('/products', { params: { category: data.category } });
          if (active) setRelatedProducts(categoryProducts.filter((item) => item._id !== data._id));
        } catch (requestError) {
          if (active) setRelatedError(getErrorMessage(requestError, 'Related products could not be loaded.'));
        }
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError, 'We could not find that product.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => { active = false; };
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
    showToast(
      added ? `Added to cart: ${product.name}` : `Out of stock: no more ${product.name} units are available to add.`,
      added ? 'success' : 'error'
    );
  }

  return (
    <section className="product-detail content-wrap">
      <div className="breadcrumbs"><Link to="/">Shop</Link><span>/</span><span>{product.category}</span></div>
      <div className="detail-layout">
        <div className="detail-visual">
          {product.imageUrl && !imageFailed ? (
            <img className="detail-photo" src={product.imageUrl} alt={product.name} onError={() => setImageFailed(true)} />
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
          <div className="detail-promise"><span>✳</span> Carefully selected. Simply good.</div>
        </div>
      </div>
      {(relatedProducts.length > 0 || relatedError) && (
        <section className="related-products" aria-labelledby="related-products-title">
          <div className="related-products-heading">
            <div><span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> A little more goodness</span><h2 id="related-products-title">From the same <em>pantry.</em></h2></div>
            <Link to="/">Explore everything <span aria-hidden="true">↗</span></Link>
          </div>
          {relatedError && <ErrorMessage>{relatedError}</ErrorMessage>}
          {relatedProducts.length > 0 && <div className="product-grid">{relatedProducts.slice(0, 4).map((related) => <ProductCard key={related._id} product={related} />)}</div>}
        </section>
      )}
    </section>
  );
}
