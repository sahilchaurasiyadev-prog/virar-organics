import { useEffect, useState } from 'react';
import api from '../api/axios';
import { ErrorMessage } from '../components/Feedback';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils';

const initialForm = { name: '', phone: '', email: '', product: '', customProduct: '', quantity: '', message: '' };

export default function BulkEnquiry() {
  const showToast = useToast();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.get('/products')
      .then(({ data }) => setProducts(data))
      .catch((requestError) => setError(getErrorMessage(requestError, 'Product choices could not be loaded. You can still enter a custom item.')))
      .finally(() => setLoadingProducts(false));
  }, []);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const product = form.product === '__custom__' ? form.customProduct.trim() : form.product;
    if (!product) {
      setError('Please choose a product or tell us what you have in mind.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/leads', {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        product,
        ...(form.quantity ? { quantity: Number(form.quantity) } : {}),
        message: form.message.trim(),
      });
      setSubmitted(true);
      setForm(initialForm);
      showToast('Bulk enquiry submitted. Our team will be in touch soon.');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your enquiry could not be sent. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bulk-page">
      <div className="bulk-hero">
        <div className="bulk-hero-inner">
          <span className="eyebrow"><span className="eyebrow-line" /> For the bigger good</span>
          <h1>Good things,<br /><em>in good company.</em></h1>
          <p>For cafés, shops, thoughtful businesses and homes with a well-loved pantry. Tell us a little about what you need.</p>
          <div className="bulk-hero-note"><span>✳</span> Bulk orders, made personal</div>
        </div>
        <div className="bulk-hero-art" aria-hidden="true">
          <div className="bulk-circle"><span>GROWN<br />WITH<br /><em>CARE</em></span><i>✳</i></div>
          <svg viewBox="0 0 330 280" fill="none">
            <path d="M169 269c-5-77-1-137-33-227M162 173c-51-7-78-42-74-79 41 6 70 28 79 74M179 127c11-53 47-77 85-72-9 43-34 68-84 77M163 225c-43-4-64-30-62-64 33 4 56 21 66 59" fill="#bfd0a1" />
            <path d="M169 269c-5-77-1-137-33-227" stroke="#e9ddbd" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div className="bulk-content content-wrap">
        <div className="bulk-intro">
          <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Let’s start a conversation</span>
          <h2>Tell us what<br /><em>you’re looking for.</em></h2>
          <p>Share a few details and our team will be in touch to find the right fit, quantity and pricing for you.</p>
          <div className="bulk-reassurance"><span>✳</span> No pressure. Just a friendly conversation.</div>
        </div>
        <div className="bulk-form-card">
          {submitted ? (
            <div className="enquiry-success" role="status">
              <span className="success-flower">✳</span>
              <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Enquiry received</span>
              <h2>Thank you for<br /><em>reaching out.</em></h2>
              <p>Your note is safely with our team. We’ll be in touch soon to talk through the good things.</p>
              <button className="button button-outline" type="button" onClick={() => setSubmitted(false)}>Send another enquiry</button>
            </div>
          ) : (
            <>
              <div className="bulk-form-heading"><span>01 — YOUR DETAILS</span><h2>We’d love to know you.</h2></div>
              {error && <ErrorMessage>{error}</ErrorMessage>}
              <form className="form-grid" onSubmit={handleSubmit}>
                <label className="form-field"><span>Your name</span><input name="name" autoComplete="name" value={form.name} onChange={handleChange} required /></label>
                <label className="form-field"><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} required /></label>
                <label className="form-field form-field-full"><span>Email address <small>optional</small></span><input name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} /></label>
                <div className="bulk-form-heading form-field-full bulk-second-heading"><span>02 — THE GOOD THINGS</span><h2>What can we help with?</h2></div>
                <label className="form-field"><span>Product</span>
                  <select name="product" value={form.product} onChange={handleChange} required>
                    <option value="">{loadingProducts ? 'Loading pantry…' : 'Choose a product'}</option>
                    {products.map((product) => <option key={product._id} value={product.name}>{product.name}</option>)}
                    <option value="__custom__">Something else…</option>
                  </select>
                </label>
                <label className="form-field"><span>Approx. quantity <small>optional</small></span><input name="quantity" type="number" min="1" step="1" value={form.quantity} onChange={handleChange} placeholder="e.g. 25" /></label>
                {form.product === '__custom__' && (
                  <label className="form-field form-field-full"><span>What product do you have in mind?</span><input name="customProduct" value={form.customProduct} onChange={handleChange} required /></label>
                )}
                <label className="form-field form-field-full"><span>A note for us <small>optional</small></span><textarea name="message" rows="4" value={form.message} onChange={handleChange} placeholder="A little about your business or what you’re looking for…" /></label>
                <button className="button button-primary bulk-submit form-field-full" type="submit" disabled={submitting}>
                  {submitting ? 'Sending your note…' : 'Send my enquiry'} <span aria-hidden="true">↗</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
