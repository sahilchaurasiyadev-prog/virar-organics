import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { ErrorMessage, Loading } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getErrorMessage } from '../utils';

const ORDER_STATUSES = ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'];
const LEAD_STATUSES = ['New', 'Contacted', 'Converted', 'Lost'];

const sectionInfo = {
  dashboard: { title: 'Dashboard', eyebrow: 'A little overview' },
  products: { title: 'Products', eyebrow: 'Your pantry, in stock' },
  orders: { title: 'Orders', eyebrow: 'From basket to doorstep' },
  leads: { title: 'Leads CRM', eyebrow: 'Good conversations start here' },
};

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'V';
}

function dateLabel(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(date);
}

function dateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function productStockClass(stock) {
  if (stock === 0) return 'admin-stock-zero';
  if (stock <= 3) return 'admin-stock-low';
  return 'admin-stock-good';
}

function ProductArtwork({ product }) {
  const [failed, setFailed] = useState(false);
  if (product.imageUrl && !failed) {
    return <img className="admin-product-image" src={product.imageUrl} alt={product.name} onError={() => setFailed(true)} />;
  }
  return <div className="admin-product-placeholder" aria-label="No product image"><span>✳</span></div>;
}

function StatIcon({ type }) {
  const paths = {
    orders: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16M8 14h3" /></>,
    revenue: <><path d="M12 2v20M17 6.5c-.7-1.6-2.2-2.5-4.5-2.5S8 5.2 8 7s1.2 2.7 4.5 3.5S17 12.3 17 15s-2 4-5 4-4.5-1.2-5-3" /></>,
    leads: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}

function Dashboard({ setSection, setOrdersFilter, setLeadToday }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(({ data }) => setStats(data))
      .catch((requestError) => setError(getErrorMessage(requestError, 'Dashboard stats could not be loaded.')))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  if (loading) return <Loading label="Gathering today’s numbers…" />;
  if (error) return <><ErrorMessage>{error}</ErrorMessage><button className="admin-text-button" type="button" onClick={() => { setLoading(true); setError(''); setRefreshKey((key) => key + 1); }}>Try again</button></>;

  return (
    <div className="admin-section-content">
      <div className="admin-kpi-grid">
        <article className="admin-kpi-card">
          <div className="admin-kpi-top"><span>Total Orders Today</span><span className="admin-kpi-icon"><StatIcon type="orders" /></span></div>
          <strong>{stats?.ordersToday ?? 0}</strong>
          <small>Orders placed today</small>
        </article>
        <article className="admin-kpi-card admin-kpi-revenue">
          <div className="admin-kpi-top"><span>Revenue This Month</span><span className="admin-kpi-icon"><StatIcon type="revenue" /></span></div>
          <strong>{formatPrice(stats?.monthlyRevenue ?? 0)}</strong>
          <small>Paid, non-cancelled orders</small>
        </article>
        <article className="admin-kpi-card">
          <div className="admin-kpi-top"><span>New Leads Count</span><span className="admin-kpi-icon"><StatIcon type="leads" /></span></div>
          <strong>{stats?.newLeadsCount ?? 0}</strong>
          <small>Conversations to follow up</small>
        </article>
      </div>
      <div className="admin-dashboard-lower">
        <div className="admin-panel-card">
          <div className="admin-panel-title"><div><span className="admin-panel-eyebrow">A good place to start</span><h2>Quick shortcuts</h2></div><span className="admin-title-spark">✳</span></div>
          <p className="admin-panel-description">Pick up where your team needs you most.</p>
          <div className="admin-shortcuts">
            <button type="button" className="admin-shortcut" onClick={() => { setOrdersFilter('Pending'); setSection('orders'); }}>
              <span className="admin-shortcut-icon shortcut-orders"><StatIcon type="orders" /></span>
              <span><strong>Pending Orders</strong><small>Review orders waiting to move</small></span>
              <span className="admin-shortcut-arrow">↗</span>
            </button>
            <button type="button" className="admin-shortcut" onClick={() => { setLeadToday(true); setSection('leads'); }}>
              <span className="admin-shortcut-icon shortcut-leads"><StatIcon type="leads" /></span>
              <span><strong>Today's Follow-ups</strong><small>Reconnect with leads due today</small></span>
              <span className="admin-shortcut-arrow">↗</span>
            </button>
          </div>
        </div>
        <div className="admin-welcome-card">
          <span className="admin-welcome-flower">✳</span>
          <span className="admin-panel-eyebrow">Rooted in goodness</span>
          <h2>Small things,<br /><em>grown well.</em></h2>
          <p>A quick look at the good things happening across Virar Organics today.</p>
        </div>
      </div>
    </div>
  );
}

const emptyProduct = {
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  imageUrl: '',
};

function ProductForm({ product, onClose, onSaved }) {
  const [form, setForm] = useState(product ? {
    name: product.name,
    category: product.category,
    price: String(product.price),
    stock: String(product.stock),
    description: product.description,
    imageUrl: product.imageUrl || '',
  } : emptyProduct);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    if (event.target.name === 'imageUrl') setPreviewFailed(false);
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
    };
    try {
      if (product) await api.put(`/products/${product._id}`, payload);
      else await api.post('/products', payload);
      onSaved();
      onClose();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Product could not be saved.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-form-title">
        <div className="admin-modal-header">
          <div><span className="admin-panel-eyebrow">{product ? 'Make a thoughtful update' : 'Add something good'}</span><h2 id="product-form-title">{product ? 'Edit product' : 'Add a product'}</h2></div>
          <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close form">×</button>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <form className="admin-product-form" onSubmit={submit}>
          <label className="form-field"><span>Product name</span><input name="name" value={form.name} onChange={change} required maxLength={120} /></label>
          <label className="form-field"><span>Category</span><input name="category" value={form.category} onChange={change} required maxLength={80} placeholder="e.g. Oils" /></label>
          <label className="form-field"><span>Price (₹)</span><input name="price" type="number" min="0" step="0.01" value={form.price} onChange={change} required /></label>
          <label className="form-field"><span>Current stock</span><input name="stock" type="number" min="0" step="1" value={form.stock} onChange={change} required /></label>
          <label className="form-field admin-form-full"><span>Description</span><textarea name="description" rows="3" value={form.description} onChange={change} required /></label>
          <label className="form-field admin-form-full"><span>Image URL <small>optional</small></span><input name="imageUrl" type="url" value={form.imageUrl} onChange={change} placeholder="https://…" /></label>
          <div className="admin-image-preview admin-form-full" aria-label="Product image preview">
            {form.imageUrl.trim() && !previewFailed
              ? <img src={form.imageUrl.trim()} alt={`${form.name || 'Product'} preview`} onError={() => setPreviewFailed(true)} />
              : <div className="admin-product-placeholder" aria-label="No image preview"><span>✳</span></div>}
            <span>{form.imageUrl.trim() && !previewFailed ? 'Live image preview' : 'Image preview'}</span>
          </div>
          {product && <div className="admin-stock-adjust admin-form-full"><span>Quick stock adjustment</span><button type="button" onClick={() => setForm((current) => ({ ...current, stock: String(Math.max(0, Number(current.stock) - 1)) }))}>− 1</button><button type="button" onClick={() => setForm((current) => ({ ...current, stock: String(Number(current.stock) + 1) }))}>+ 1</button><small>Save changes to apply.</small></div>}
          <div className="admin-modal-actions admin-form-full"><button type="button" className="admin-button admin-button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="admin-button admin-button-primary" disabled={saving}>{saving ? 'Saving…' : product ? 'Save changes' : 'Add product'}</button></div>
        </form>
      </section>
    </div>
  );
}

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalProduct, setModalProduct] = useState(undefined);
  const [savingId, setSavingId] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Products could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh, refreshKey]);

  useEffect(() => {
    const listener = (event) => {
      if (Array.isArray(event.detail)) {
        setProducts(event.detail);
        setLoading(false);
      } else {
        setRefreshKey((key) => key + 1);
      }
    };
    window.addEventListener('admin:refresh-products', listener);
    return () => window.removeEventListener('admin:refresh-products', listener);
  }, []);

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setError('');
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((current) => current.filter((item) => item._id !== product._id));
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Product could not be deleted.'));
    }
  }

  async function adjustStock(product, delta) {
    const stock = Math.max(0, product.stock + delta);
    setSavingId(product._id);
    setError('');
    try {
      const { data } = await api.put(`/products/${product._id}`, {
        name: product.name,
        category: product.category,
        price: product.price,
        stock,
        description: product.description,
        imageUrl: product.imageUrl || '',
      });
      setProducts((current) => current.map((item) => item._id === data._id ? data : item));
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Stock could not be updated.'));
    } finally {
      setSavingId('');
    }
  }

  if (loading) return <Loading label="Checking the pantry shelves…" />;
  return (
    <div className="admin-section-content">
      <div className="admin-section-toolbar">
        <div><strong>{products.length}</strong><span> products in the pantry</span></div>
        <button type="button" className="admin-button admin-button-primary" onClick={() => setModalProduct(null)}><span>＋</span> Add Product</button>
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!products.length && !error ? (
        <div className="admin-empty"><span>✳</span><h2>A fresh shelf</h2><p>Add your first product to get started.</p><button className="admin-button admin-button-primary" type="button" onClick={() => setModalProduct(null)}>Add Product</button></div>
      ) : (
        <div className="admin-product-table-wrap">
          <table className="admin-table admin-products-table">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Quick adjust</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td><div className="admin-product-cell"><ProductArtwork product={product} /><span><strong>{product.name}</strong><small>{product.description}</small></span></div></td>
                  <td><span className="admin-category-tag">{product.category}</span></td>
                  <td className="admin-price-cell">{formatPrice(product.price)}</td>
                  <td><span className={`admin-stock-badge ${productStockClass(product.stock)}`}>{product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}</span></td>
                  <td><div className="admin-quick-stock"><button type="button" aria-label={`Decrease ${product.name} stock`} disabled={savingId === product._id || product.stock === 0} onClick={() => adjustStock(product, -1)}>−</button><span>{product.stock}</span><button type="button" aria-label={`Increase ${product.name} stock`} disabled={savingId === product._id} onClick={() => adjustStock(product, 1)}>+</button></div></td>
                  <td><div className="admin-row-actions"><button type="button" onClick={() => setModalProduct(product)}>Edit</button><button type="button" className="admin-delete-button" onClick={() => deleteProduct(product)}>Delete</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {modalProduct !== undefined && <ProductForm product={modalProduct || undefined} onClose={() => setModalProduct(undefined)} onSaved={() => { setLoading(true); setRefreshKey((key) => key + 1); }} />}
    </div>
  );
}

function Orders({ initialFilter = 'All' }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState(initialFilter);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [savingOrder, setSavingOrder] = useState('');

  useEffect(() => { setFilter(initialFilter); }, [initialFilter]);

  const refreshOrders = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/orders');
      setOrders(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Orders could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshOrders(); }, [refreshOrders]);

  const shownOrders = useMemo(() => filter === 'All' ? orders : orders.filter((order) => order.orderStatus === filter), [orders, filter]);

  async function updateStatus(order, status) {
    if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      const confirmed = window.confirm('Cancel this order? The backend will automatically restore stock for every item in the order.');
      if (!confirmed) return;
    }
    setSavingOrder(order._id);
    setError('');
    setNotice('');
    try {
      await api.patch(`/orders/${order._id}/status`, { status });
      setNotice(status === 'Cancelled'
        ? 'Order cancelled. Item stock has been restored automatically; product stock is refreshed.'
        : 'Order status updated.');
      await Promise.all([
        refreshOrders(),
        status === 'Cancelled'
          ? api.get('/products').then(({ data }) => window.dispatchEvent(new CustomEvent('admin:refresh-products', { detail: data })))
          : Promise.resolve(),
      ]);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Order status could not be updated.'));
    } finally {
      setSavingOrder('');
    }
  }

  if (loading) return <Loading label="Gathering customer orders…" />;
  return (
    <div className="admin-section-content">
      <div className="admin-section-toolbar admin-orders-toolbar">
        <div><strong>{shownOrders.length}</strong><span> {filter === 'All' ? 'customer orders' : `${filter.toLowerCase()} orders`}</span></div>
        <label className="admin-filter-label"><span>Show</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option>{ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
      </div>
      {notice && <div className="admin-success-note" role="status"><span>✓</span>{notice}</div>}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {!shownOrders.length && !error ? (
        <div className="admin-empty"><span>✳</span><h2>No orders here</h2><p>Orders matching this filter will appear here.</p></div>
      ) : (
        <div className="admin-orders-list">
          {shownOrders.map((order) => {
            const customer = order.userId && typeof order.userId === 'object' ? order.userId : null;
            return (
              <article className="admin-order-card" key={order._id}>
                <div className="admin-order-heading">
                  <div className="admin-order-id-block"><span className="admin-panel-eyebrow">Order placed {dateLabel(order.createdAt)}</span><h2>#{order._id.slice(-8).toUpperCase()}</h2></div>
                  <span className={`order-status status-${order.orderStatus.toLowerCase()}`}>{order.orderStatus}</span>
                </div>
                <div className="admin-order-grid">
                  <div className="admin-order-customer"><span className="admin-order-label">Customer</span><strong>{order.address?.fullName || customer?.name || 'Customer'}</strong><span>{customer?.email || 'Account details unavailable'}</span><span>{order.address?.phone || '—'}</span></div>
                  <div className="admin-order-address"><span className="admin-order-label">Delivery address</span><span>{order.address?.street}</span><span>{[order.address?.city, order.address?.pincode].filter(Boolean).join(' · ')}</span></div>
                  <div className="admin-order-payment"><span className="admin-order-label">Payment</span><strong>{order.paymentMethod === 'Razorpay' ? 'Razorpay' : 'Cash on Delivery'}</strong><span className={`payment-status${order.paymentStatus === 'Paid' ? ' payment-paid' : ''}`}>{order.paymentStatus}</span></div>
                </div>
                <div className="admin-order-items">
                  <span className="admin-order-label">Items</span>
                  {order.items.map((item, index) => <div className="admin-order-item" key={`${item.productId}-${index}`}><span>{item.name} <small>× {item.quantity}</small></span><strong>{formatPrice(item.price * item.quantity)}</strong></div>)}
                </div>
                <div className="admin-order-footer">
                  <div className="admin-order-total"><span>Total amount</span><strong>{formatPrice(order.totalAmount)}</strong></div>
                  <label className="admin-status-control"><span>Update status</span><select value={order.orderStatus} disabled={savingOrder === order._id || order.orderStatus === 'Cancelled'} onChange={(event) => updateStatus(order, event.target.value)} aria-label={`Status for order ${order._id}`}>{ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
                </div>
                {order.orderStatus === 'Cancelled' && <p className="admin-cancelled-note">Stock was restored when this order was cancelled.</p>}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function LeadCard({ lead, onUpdated }) {
  const [followUpDate, setFollowUpDate] = useState(dateInputValue(lead.followUpDate));
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => setFollowUpDate(dateInputValue(lead.followUpDate)), [lead.followUpDate]);

  async function patch(payload, successMessage) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.patch(`/leads/${lead._id}`, payload);
      setNotice(successMessage);
      await onUpdated();
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Lead could not be updated.'));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function submitNote(event) {
    event.preventDefault();
    const cleanNote = note.trim();
    if (!cleanNote) return;
    if (await patch({ note: cleanNote }, 'Internal note added.')) setNote('');
  }

  const notes = [...(lead.notes || [])].sort((a, b) => new Date(a.addedAt) - new Date(b.addedAt));

  return (
    <article className="admin-lead-card">
      <div className="admin-lead-header">
        <div className="admin-lead-person">
          <span className="admin-lead-avatar">{initials(lead.name)}</span>
          <div><h2>{lead.name}</h2><span>{lead.email || 'No email provided'}</span></div>
        </div>
        <span className={`lead-status-badge lead-status-${lead.status.toLowerCase()}`}>{lead.status}</span>
      </div>
      <div className="admin-lead-contact">
        <a href={`tel:${lead.phone}`}><span>☎</span>{lead.phone}</a>
        {lead.email && <a href={`mailto:${lead.email}`}><span>✉</span>{lead.email}</a>}
      </div>
      <div className="admin-lead-request">
        <span className="admin-order-label">Interested in</span>
        <strong>{lead.product}{lead.quantity ? <small> · Qty {lead.quantity}</small> : null}</strong>
        {lead.message && <p>{lead.message}</p>}
      </div>
      <div className="admin-lead-controls">
        <label className="admin-lead-field"><span>Status</span><select value={lead.status} disabled={saving} onChange={(event) => patch({ status: event.target.value }, 'Lead status updated.')}>{LEAD_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label className="admin-lead-field"><span>Follow-up date</span><input type="date" value={followUpDate} disabled={saving} onChange={(event) => setFollowUpDate(event.target.value)} /></label>
        <button className="admin-button admin-button-small" type="button" disabled={saving || followUpDate === dateInputValue(lead.followUpDate)} onClick={() => patch({ followUpDate: followUpDate || null }, 'Follow-up date saved.')}>Save date</button>
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {notice && <p className="admin-lead-notice" role="status">{notice}</p>}
      <div className="admin-note-section">
        <div className="admin-note-heading"><span className="admin-order-label">Internal notes</span><span>{notes.length}</span></div>
        {notes.length > 0 ? (
          <ol className="admin-note-list">
            {notes.map((item, index) => <li key={`${item.addedAt}-${index}`}><span>{item.text}</span><time dateTime={item.addedAt}>{dateLabel(item.addedAt)} · {new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(item.addedAt))}</time></li>)}
          </ol>
        ) : <p className="admin-no-notes">No internal notes yet.</p>}
        <form className="admin-add-note" onSubmit={submitNote}>
          <label className="sr-only" htmlFor={`lead-note-${lead._id}`}>Add an internal note for {lead.name}</label>
          <input id={`lead-note-${lead._id}`} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add a note for your team…" />
          <button type="submit" disabled={saving || !note.trim()} aria-label={`Add note for ${lead.name}`}>Add note</button>
        </form>
      </div>
    </article>
  );
}

function Leads({ initialToday = false, todayCount = 0, onLeadsChanged }) {
  const [leads, setLeads] = useState([]);
  const [todayOnly, setTodayOnly] = useState(initialToday);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => { setTodayOnly(initialToday); }, [initialToday]);

  const refresh = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/leads', { params: todayOnly ? { todayFollowUps: 'true' } : {} });
      setLeads(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Leads could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [todayOnly]);

  useEffect(() => { refresh(); }, [refresh, refreshKey]);

  const shownLeads = useMemo(() => statusFilter === 'All' ? leads : leads.filter((lead) => lead.status === statusFilter), [leads, statusFilter]);
  const activeCount = leads.filter((lead) => lead.status === 'New' || lead.status === 'Contacted').length;

  async function handleLeadUpdated() {
    setRefreshKey((key) => key + 1);
    await onLeadsChanged?.();
  }

  return (
    <div className="admin-section-content">
      <div className="admin-lead-toolbar">
        <div className="admin-lead-filter-toggle" role="group" aria-label="Filter leads">
          <button type="button" className={!todayOnly ? 'selected' : ''} onClick={() => setTodayOnly(false)}>All Leads</button>
          <button type="button" className={todayOnly ? 'selected' : ''} onClick={() => setTodayOnly(true)}>Today's Follow-ups <span className="today-follow-up-count">{todayCount}</span></button>
        </div>
        <div className="admin-lead-toolbar-right">
          <span className="admin-active-leads"><span />{activeCount} active leads</span>
          <label className="admin-filter-label"><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All</option>{LEAD_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
      </div>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {loading ? <Loading label="Gathering your conversations…" /> : shownLeads.length ? (
        <div className="admin-leads-grid">
          {shownLeads.map((lead) => <LeadCard key={lead._id} lead={lead} onUpdated={handleLeadUpdated} />)}
        </div>
      ) : !error ? (
        <div className="admin-empty"><span>✳</span><h2>{todayOnly ? 'A clear day ahead' : 'No leads to show'}</h2><p>{todayOnly ? 'There are no follow-ups scheduled for today.' : 'New enquiries will find their way here.'}</p>{todayOnly && <button className="admin-text-button" type="button" onClick={() => setTodayOnly(false)}>See all leads</button>}</div>
      ) : null}
    </div>
  );
}

export default function AdminPanel() {
  const { user, loading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAdmin = user?.role === 'admin';
  const isSales = user?.role === 'sales_executive';
  const allowedSections = isAdmin ? ['dashboard', 'products', 'orders', 'leads'] : ['leads'];
  const requestedSection = searchParams.get('tab') || (isAdmin ? 'dashboard' : 'leads');
  const section = allowedSections.includes(requestedSection) ? requestedSection : (isAdmin ? 'dashboard' : 'leads');
  const [ordersFilter, setOrdersFilter] = useState('All');
  const [leadToday, setLeadToday] = useState(false);
  const [todayLeadCount, setTodayLeadCount] = useState(0);
  const [todayCountError, setTodayCountError] = useState('');

  const refreshTodayLeadCount = useCallback(async () => {
    try {
      const { data } = await api.get('/leads', { params: { todayFollowUps: 'true' } });
      setTodayLeadCount(data.length);
      setTodayCountError('');
    } catch (requestError) {
      setTodayCountError(getErrorMessage(requestError, "Today's follow-up count could not be loaded."));
    }
  }, []);

  useEffect(() => {
    if (isAdmin || isSales) refreshTodayLeadCount();
  }, [isAdmin, isSales, refreshTodayLeadCount]);

  useEffect(() => {
    if (requestedSection !== section) setSearchParams({ tab: section }, { replace: true });
  }, [requestedSection, section, setSearchParams]);

  if (loading) return <Loading label="Checking your account…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'customer') return <Navigate to="/" replace />;
  if (!isAdmin && !isSales) return <Navigate to="/" replace />;

  function selectSection(next) {
    if (!allowedSections.includes(next)) return;
    setSearchParams({ tab: next });
  }

  const info = sectionInfo[section];

  return (
    <div className={`admin-shell${isSales ? ' admin-shell-sales' : ''}`}>
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/"><span className="admin-brand-mark">✳</span><span>Virar <strong>Organics</strong><small>{isSales ? 'LEADS WORKSPACE' : 'ADMIN WORKSPACE'}</small></span></Link>
        <div className="admin-sidebar-label">WORKSPACE</div>
        <nav className="admin-side-nav" aria-label="Admin sections">
          {isAdmin && <button type="button" className={section === 'dashboard' ? 'active' : ''} onClick={() => selectSection('dashboard')}><span className="admin-nav-icon"><StatIcon type="orders" /></span>Dashboard</button>}
          {isAdmin && <button type="button" className={section === 'products' ? 'active' : ''} onClick={() => selectSection('products')}><span className="admin-nav-icon">◈</span>Products</button>}
          {isAdmin && <button type="button" className={section === 'orders' ? 'active' : ''} onClick={() => selectSection('orders')}><span className="admin-nav-icon"><StatIcon type="revenue" /></span>Orders</button>}
          <button type="button" className={section === 'leads' ? 'active' : ''} onClick={() => selectSection('leads')}><span className="admin-nav-icon"><StatIcon type="leads" /></span>Leads CRM<span className="admin-nav-new">{todayLeadCount}</span></button>
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user-card"><span className="admin-user-avatar">{initials(user.name)}</span><span><strong>{user.name}</strong><small>{isSales ? 'Sales Executive' : 'Administrator'}</small></span></div>
          <Link className="admin-back-link" to="/">← Back to storefront</Link>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-breadcrumb"><span>Workspace</span><i>/</i><strong>{info.title}</strong></div>
          <div className="admin-topbar-right"><span className="admin-role-pill">Role: {isSales ? 'Sales Executive' : 'Admin'}</span><span className="admin-live-dot" />Virar Organics <span className="admin-topbar-separator">·</span><span>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date())}</span></div>
        </header>
        <div className="admin-content-wrap">
          <div className="admin-page-heading">
            <div><span className="admin-panel-eyebrow"><span className="admin-heading-line" />{info.eyebrow}</span><h1>{info.title}</h1></div>
            <span className="admin-welcome-message">A little goodness goes a long way <span>✳</span></span>
          </div>
          {todayCountError && <ErrorMessage>{todayCountError}</ErrorMessage>}
          {section === 'dashboard' && isAdmin && <Dashboard setSection={selectSection} setOrdersFilter={setOrdersFilter} setLeadToday={setLeadToday} />}
          {section === 'products' && isAdmin && <Products />}
          {section === 'orders' && isAdmin && <Orders initialFilter={ordersFilter} />}
          {section === 'leads' && <Leads initialToday={leadToday} todayCount={todayLeadCount} onLeadsChanged={refreshTodayLeadCount} />}
        </div>
      </main>
    </div>
  );
}
