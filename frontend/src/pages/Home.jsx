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
        <div className="hero-art" aria-label="Botanical illustration for Virar Organics">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <svg className="hero-botanical-art" viewBox="0 0 500 520" role="img" aria-label="Herbs and wheat stems arranged in a clay vessel">
            <path d="M92 495V224c0-107 71-193 158-193s158 86 158 193v271" fill="none" stroke="#F7F5EE" strokeOpacity=".78" strokeWidth="2" />
            <path d="M109 494V229c0-96 63-174 141-174s141 78 141 174v265" fill="none" stroke="#A8C3A0" strokeOpacity=".38" strokeWidth="1" />
            <path d="M111 495h278" stroke="#F7F5EE" strokeOpacity=".65" strokeWidth="2" strokeLinecap="round" />

            <g fill="none" stroke="#A8C3A0" strokeLinecap="round" strokeLinejoin="round">
              <path d="M250 370c-8-83-9-180 0-280" strokeWidth="3" />
              <path d="M245 321c-51-35-89-89-106-161M252 292c48-35 77-89 87-153M245 251c-40-28-63-65-72-111M252 222c35-28 55-62 61-101" strokeWidth="2.5" />
              <path d="M246 313c-46-9-73-37-78-75 38 1 65 23 78 62M251 283c44-12 66-40 66-77-37 5-59 27-66 64M244 247c-35-9-55-32-57-61 30 3 49 21 58 51M254 218c32-12 48-34 46-61-27 5-44 21-48 46" fill="#A8C3A0" fillOpacity=".87" strokeWidth="1.5" />
              <path d="M229 358c-39-22-70-53-91-93M271 358c37-25 64-58 82-99" strokeWidth="2" />
              <path d="M194 335c-34 1-54-16-58-45 30 2 49 15 58 39M283 332c34-5 52-24 53-53-29 5-47 20-54 47M159 284c-26-5-41-22-41-46 23 4 38 16 42 39M323 281c27-9 39-27 35-51-23 7-36 23-37 44" fill="#A8C3A0" fillOpacity=".72" strokeWidth="1.4" />
            </g>

            <g fill="none" stroke="#D8C18B" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
              <path d="M189 371c-14-74-23-142-26-216M311 371c14-74 23-142 26-216" />
              <path d="M163 174c-18-8-24-19-24-31 16 4 24 13 25 27M165 195c-17-7-25-18-25-30 17 4 25 13 26 26M168 217c-17-7-25-17-25-29 17 4 25 12 27 25M170 239c-17-6-25-16-26-28 17 3 26 11 28 24M173 261c-16-5-25-15-26-27 17 2 27 10 29 23M176 283c-16-4-25-13-27-25 17 1 27 9 30 21M179 305c-16-3-26-12-29-24 18 0 28 7 32 19" />
              <path d="M337 174c18-8 24-19 24-31-16 4-24 13-25 27M335 195c17-7 25-18 25-30-17 4-25 13-26 26M332 217c17-7 25-17 25-29-17 4-25 12-27 25M330 239c17-6 25-16 26-28-17 3-26 11-28 24M327 261c16-5 25-15 26-27-17 2-27 10-29 23M324 283c16-4 25-13 27-25-17 1-27 9-30 21M321 305c16-3 26-12 29-24-18 0-28 7-32 19" />
            </g>

            <path d="M199 359h102l-9 102c-2 23-20 39-42 39s-40-16-42-39l-9-102Z" fill="#C87A55" />
            <path d="M199 368c0-10 8-18 18-18h66c10 0 18 8 18 18v12H199v-12Z" fill="#D58B64" />
            <path d="M211 402c25 8 53 8 78 0M215 434c21 6 46 6 68 0" fill="none" stroke="#E8B194" strokeOpacity=".62" strokeWidth="2" strokeLinecap="round" />
            <path d="M226 460c13 4 34 4 48 0" fill="none" stroke="#9D563D" strokeOpacity=".48" strokeWidth="2" strokeLinecap="round" />
          </svg>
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
