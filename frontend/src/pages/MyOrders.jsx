import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import api from '../api/axios';
import { EmptyState, ErrorMessage, Loading } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getErrorMessage, isStaff } from '../utils';

function formatDate(value) {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(value));
}

export default function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const refreshOrders = useCallback(async () => {
    setError('');
    setRefreshing(true);
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'We could not load your orders.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user || isStaff(user)) return;
    refreshOrders();
  }, [user, refreshOrders]);

  if (authLoading) return <div className="content-wrap login-loading">Checking your account…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (isStaff(user)) return <Navigate to="/admin" replace />;

  return (
    <section className="content-wrap orders-page">
      <div className="orders-page-heading">
        <div className="page-title-block"><span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Your Virar Organics</span><h1>Every order, <em>right here.</em></h1></div>
        <button className="button button-outline orders-refresh-button" type="button" onClick={refreshOrders} disabled={refreshing}>
          <span className={refreshing ? 'refresh-icon refresh-spinning' : 'refresh-icon'} aria-hidden="true">↻</span>
          {refreshing ? 'Refreshing…' : 'Refresh Order Status'}
        </button>
      </div>
      {location.state?.successMessage && <div className="success-banner" role="status"><span>✳</span>{location.state.successMessage}</div>}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading label="Gathering your orders…" /> : orders.length ? (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-card-header">
                <div>
                  <span className="order-number-label">Order</span>
                  <h2>#{order._id.slice(-8).toUpperCase()}</h2>
                  <span className="order-date">{formatDate(order.createdAt)}</span>
                </div>
                <span className={`order-status status-${order.orderStatus.toLowerCase()}`}>{order.orderStatus}</span>
              </div>
              <div className="order-card-body">
                <div className="order-items-list">
                  {order.items.map((item, index) => (
                    <div className="order-item-line" key={`${item.productId}-${index}`}>
                      <span className="order-item-bullet">✳</span>
                      <span>{item.name} <small>× {item.quantity}</small></span>
                      <strong>{formatPrice(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
                <div className="order-payment-info">
                  <span>{order.paymentMethod === 'Razorpay' ? 'Online payment' : 'Cash on Delivery'}</span>
                  <span className={`payment-status${order.paymentStatus === 'Paid' ? ' payment-paid' : ''}`}>{order.paymentStatus}</span>
                </div>
              </div>
              <div className="order-card-total"><span>Order total</span><strong>{formatPrice(order.totalAmount)}</strong></div>
            </article>
          ))}
        </div>
      ) : !error ? (
        <div className="orders-empty">
          <EmptyState title="Your order story starts here">When you find something you love, your orders will show up right here.</EmptyState>
          <div className="center-action"><Link className="button button-primary" to="/">Find your favourites <span aria-hidden="true">↗</span></Link></div>
        </div>
      ) : null}
    </section>
  );
}
