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
        <div className="hero-art" aria-label="Virar Organics farm-to-kitchen pantry showcase">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-editorial-card">
            <svg className="pantry-botanical" viewBox="0 0 150 220" fill="none" aria-hidden="true">
              <path d="M30 205c30-48 54-102 75-185M53 163c-32-3-47-24-45-49 27 3 43 18 47 43M73 122c-1-30 17-48 41-51 1 25-12 42-39 53M93 82c-25-10-33-30-25-52 22 9 32 25 29 48M43 180c25-1 42 13 44 36-22 0-37-12-44-36" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="pantry-card-heading">
              <span className="pantry-kicker"><span /> FROM OUR PANTRY</span>
              <h2>Farm-to-Kitchen<br /><em>Pantry</em></h2>
              <p>Everyday staples, made the honest way.</p>
            </div>
            <div className="pantry-pillars">
              <div className="pantry-pillar">
                <span className="pantry-icon" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none"><path d="M12 4h8m-7 0v5l-4 4v13h14V13l-4-4V4M10 15h12m-9 5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 4h4v4h-4z" fill="currentColor" opacity=".16" /></svg>
                </span>
                <span><strong>Cold-Pressed Oils</strong><small>Wood-pressed, full of goodness</small></span>
                <span className="pantry-row-number">01</span>
              </div>
              <div className="pantry-pillar">
                <span className="pantry-icon" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none"><path d="M11 5h10v4l3 3v15H8V12l3-3V5Zm0 4h10M8 15h16m-11 5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 5h4v3h-4z" fill="currentColor" opacity=".16" /></svg>
                </span>
                <span><strong>A2 Bilona Ghee</strong><small>Slow-churned, golden and pure</small></span>
                <span className="pantry-row-number">02</span>
              </div>
              <div className="pantry-pillar">
                <span className="pantry-icon" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none"><path d="M13 5h6v4l5 5v12H8V14l5-5V5Zm0 4h6m-9 9h18m-12 4h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M14 5h4v3h-4z" fill="currentColor" opacity=".16" /></svg>
                </span>
                <span><strong>Raw Forest Honey</strong><small>Wild, unfiltered and untouched</small></span>
                <span className="pantry-row-number">03</span>
              </div>
            </div>
            <div className="pantry-seal"><span>100%</span><strong>SMALL-BATCH<br />&amp; UNREFINED</strong><i />SOURCED IN MAHARASHTRA</div>
          </div>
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
