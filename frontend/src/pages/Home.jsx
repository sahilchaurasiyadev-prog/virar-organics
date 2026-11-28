import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback';
import { getErrorMessage } from '../utils';

export default function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  useEffect(() => {
    api.get('/products')
      .then(({ data }) => setCategories([...new Set(data.map((product) => product.category))].sort()))
      .catch((requestError) => setCategoryError(getErrorMessage(requestError, 'Category filters could not be loaded.')));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError('');
      api.get('/products', { params: { search: search.trim(), category } })
        .then(({ data }) => setProducts(data))
        .catch((requestError) => setError(getErrorMessage(requestError, 'We could not load the shop right now.')))
        .finally(() => setLoading(false));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [search, category]);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> A little closer to nature</span>
          <h1>Good food.<br /><em>Grown with care.</em></h1>
          <p>Everyday essentials, thoughtfully sourced from the people and places that make them special.</p>
          <a className="button button-light" href="#shop">Explore the shop <span aria-hidden="true">↘</span></a>
          <div className="hero-note"><span className="hero-note-mark">✳</span>Real ingredients, nothing unnecessary</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          {!heroImageFailed
            ? <img
                className="hero-photo"
                src="https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Fresh_Green_Peperomia_Pellucida_Sirih_Cina_Leaves_Macro_Nature_Background.jpg/1280px-Fresh_Green_Peperomia_Pellucida_Sirih_Cina_Leaves_Macro_Nature_Background.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
                alt=""
                onError={() => setHeroImageFailed(true)}
              />
            : <div className="hero-photo-fallback">
                <svg viewBox="0 0 420 450" fill="none">
                  <path d="M218 423c-9-112-2-209-36-331M220 356c54-78 94-128 158-174M205 290c-60-52-102-80-161-96M209 220c25-71 49-122 104-170" stroke="#e7d9a8" strokeWidth="6" strokeLinecap="round" />
                  <path d="M180 169C100 167 68 111 68 53c64 2 113 31 119 105M210 258c-80-8-111-62-107-115 62 8 103 41 110 107M262 290c17-81 76-113 130-103-14 62-52 100-126 108M271 205c12-72 60-109 109-108-8 56-41 94-111 114M225 124c5-67 42-108 89-120 2 52-24 90-91 127" fill="#adc38a" />
                  <path d="M128 423h174" stroke="#e7d9a8" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </div>}
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-orb-label"><span>01</span> Nourish<br />naturally</div>
          <div className="hero-stamp"><span>GOOD</span><strong>for</strong><span>THE SOUL</span><i>✳</i></div>
        </div>
        <div className="hero-bottom"><span>Virar, Maharashtra</span><span className="hero-bottom-rule" /><span>Rooted in goodness</span></div>
      </section>

      <section className="values-strip" aria-label="Our values">
        <div><span className="value-symbol">✳</span><span>Thoughtfully sourced</span></div>
        <div><span className="value-symbol">⌁</span><span>Made the honest way</span></div>
        <div><span className="value-symbol">♡</span><span>Goodness in every jar</span></div>
      </section>

      <section className="shop-section section-wrap" id="shop">
        <div className="section-heading">
          <div>
            <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Our little pantry</span>
            <h2>Everyday <em>goodness</em></h2>
          </div>
          <p>Simple, nourishing staples for the way you really live.</p>
        </div>

        <div className="shop-controls">
          <label className="search-field">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7" /><path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find something lovely…" aria-label="Search products" />
          </label>
          <div className="category-filters" aria-label="Filter by category">
            <button type="button" className={`category-pill${category === '' ? ' selected' : ''}`} onClick={() => setCategory('')}>All products</button>
            {categories.map((name) => (
              <button key={name} type="button" className={`category-pill${category === name ? ' selected' : ''}`} onClick={() => setCategory(category === name ? '' : name)}>{name}</button>
            ))}
          </div>
          <label className="category-select-label">
            <span className="sr-only">Filter by category</span>
            <select className="category-select" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All categories</option>
              {categories.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
        </div>

        {(error || categoryError) && <ErrorMessage>{error || categoryError}</ErrorMessage>}
        {loading ? <Loading label="Gathering the good things…" /> : products.length ? (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        ) : !error ? (
          <EmptyState title="Nothing on this shelf just yet">Try a different search or category and see what turns up.</EmptyState>
        ) : null}
      </section>

      <section className="bulk-banner section-wrap">
        <div className="bulk-banner-symbol" aria-hidden="true">✳</div>
        <div>
          <span className="eyebrow">Good things are better shared</span>
          <h2>Stocking a pantry,<br /><em>or a whole café?</em></h2>
        </div>
        <div className="bulk-banner-action">
          <p>Tell us what you need in larger quantities. We’d love to help.</p>
          <Link className="button button-outline-light" to="/bulk-enquiry">Let’s talk bulk <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </>
  );
}
