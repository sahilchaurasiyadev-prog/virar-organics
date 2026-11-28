import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ErrorMessage } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, getErrorMessage, isStaff } from '../utils';

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-razorpay-checkout]');
    if (existing) {
      if (existing.dataset.loaded === 'true') {
        resolve(Boolean(window.Razorpay));
        return;
      }
      if (existing.dataset.failed === 'true') {
        resolve(false);
        return;
      }
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpayCheckout = 'true';
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve(Boolean(window.Razorpay));
    };
    script.onerror = () => {
      script.dataset.failed = 'true';
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const showToast = useToast();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '',
    street: '',
    city: '',
    pincode: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) return <div className="content-wrap login-loading">Checking your account…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (isStaff(user)) return <Navigate to="/admin" replace />;
  if (!items.length) return <Navigate to="/cart" replace />;

  const unavailable = items.some((item) => item.stock === 0 || item.quantity > item.stock);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (unavailable) {
      setError('One or more items are no longer available in the requested quantity. Please update your basket.');
      return;
    }

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (paymentMethod === 'Razorpay' && !razorpayKey) {
      setError('Online payment is not configured yet. Please choose Cash on Delivery or try again later.');
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === 'Razorpay' && !(await loadRazorpayScript())) {
        throw new Error('Could not load Razorpay Checkout. Check your connection and try again.');
      }

      const { data: order } = await api.post('/orders', {
        items: items.map((item) => ({ productId: item._id, quantity: item.quantity })),
        address: form,
        paymentMethod,
      });

      if (paymentMethod === 'COD') {
        clearCart();
        navigate('/my-orders', {
          replace: true,
          state: { successMessage: 'Your order is confirmed. Thank you for choosing Virar Organics!' },
        });
        return;
      }

      const checkout = new window.Razorpay({
        key: razorpayKey,
        amount: Math.round(order.totalAmount * 100),
        currency: 'INR',
        name: 'Virar Organics',
        description: 'A little goodness for your pantry',
        order_id: order.razorpayOrderId,
        prefill: { name: form.fullName, email: user.email, contact: form.phone },
        theme: { color: '#244c37' },
        handler: () => {
          clearCart();
          navigate('/my-orders', {
            replace: true,
            state: { successMessage: 'Payment received. Your order will update as soon as payment confirmation is processed.' },
          });
        },
        modal: {
          ondismiss: () => {
            setError('Checkout was closed. Your order is still pending; you can review it in My Orders.');
            setSubmitting(false);
          },
        },
      });
      checkout.on('payment.failed', (paymentError) => {
        setError(paymentError.error?.description || 'Payment was not completed. Your order remains pending.');
        setSubmitting(false);
      });
      checkout.open();
      setSubmitting(false);
    } catch (requestError) {
      const message = getErrorMessage(requestError, requestError.message || 'We could not place your order.');
      if (requestError.response?.status === 400 && /out of stock|stock/i.test(message)) {
        showToast(message, 'error');
        setError('');
      } else {
        setError(message);
      }
      setSubmitting(false);
    }
  }

  return (
    <section className="content-wrap checkout-page">
      <div className="page-title-block"><span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Just a few details</span><h1>On its way to <em>your door.</em></h1></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-section-heading"><span className="checkout-step">01</span><div><h2>Delivery details</h2><p>Where should we send your good things?</p></div></div>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          {unavailable && <ErrorMessage>Some basket items have changed availability. Please return to your basket and review them.</ErrorMessage>}
          <div className="form-grid">
            <label className="form-field form-field-full"><span>Full name</span><input name="fullName" autoComplete="name" value={form.fullName} onChange={handleChange} required /></label>
            <label className="form-field"><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} required /></label>
            <label className="form-field"><span>Pincode</span><input name="pincode" inputMode="numeric" autoComplete="postal-code" value={form.pincode} onChange={handleChange} required /></label>
            <label className="form-field form-field-full"><span>Street address</span><input name="street" autoComplete="street-address" value={form.street} onChange={handleChange} required /></label>
            <label className="form-field form-field-full"><span>City</span><input name="city" autoComplete="address-level2" value={form.city} onChange={handleChange} required /></label>
          </div>

          <div className="checkout-section-heading payment-heading"><span className="checkout-step">02</span><div><h2>How would you like to pay?</h2><p>Choose the option that feels right.</p></div></div>
          <div className="payment-options">
            <label className={`payment-option${paymentMethod === 'COD' ? ' payment-option-selected' : ''}`}>
              <input type="radio" name="paymentMethod" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
              <span className="payment-radio" />
              <span className="payment-copy"><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span>
              <span className="payment-option-icon">₹</span>
            </label>
            <label className={`payment-option${paymentMethod === 'Razorpay' ? ' payment-option-selected' : ''}`}>
              <input type="radio" name="paymentMethod" value="Razorpay" checked={paymentMethod === 'Razorpay'} onChange={() => setPaymentMethod('Razorpay')} />
              <span className="payment-radio" />
              <span className="payment-copy"><strong>Razorpay Online Payment</strong><small>Cards, UPI &amp; netbanking</small></span>
              <span className="payment-option-icon payment-online-icon">↗</span>
            </label>
          </div>
          <button className="button button-primary checkout-submit" type="submit" disabled={submitting || unavailable}>
            {submitting ? 'Preparing your order…' : paymentMethod === 'COD' ? 'Place my order' : 'Continue to payment'} <span aria-hidden="true">↗</span>
          </button>
          <Link className="continue-shopping" to="/cart">← Back to your basket</Link>
        </form>

        <aside className="order-summary checkout-summary">
          <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> The good things</span>
          <h2>Your basket</h2>
          <div className="checkout-summary-items">
            {items.map((item) => (
              <div key={item._id} className="checkout-summary-item">
                <span className="checkout-summary-qty">{item.quantity}</span>
                <span>{item.name}</span>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <div className="summary-line"><span>Delivery</span><strong>Calculated at checkout</strong></div>
          <div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          <p className="summary-reassurance"><span>✳</span> Packed thoughtfully, sent with care</p>
        </aside>
      </div>
    </section>
  );
}
