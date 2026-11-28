import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { Loading } from './components/Feedback';
import { useAuth } from './context/AuthContext';
import BulkEnquiry from './pages/BulkEnquiry';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import Login from './pages/Login';
import MyOrders from './pages/MyOrders';
import ProductDetail from './pages/ProductDetail';
import { isStaff } from './utils';

function AdminPlaceholder() {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Checking your account…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isStaff(user)) return <Navigate to="/" replace />;

  return (
    <section className="content-wrap admin-placeholder">
      <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> Staff access</span>
      <h1>Welcome, {user.name.split(' ')[0]}.</h1>
      <p>The admin and CRM workspace will be available here in a future update.</p>
      <span className="staff-role">{user.role === 'sales_executive' ? 'Sales Executive' : 'Administrator'}</span>
    </section>
  );
}

function NotFound() {
  return (
    <section className="content-wrap not-found">
      <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> A little detour</span>
      <h1>This page isn’t<br /><em>on our shelves.</em></h1>
      <Link className="button button-primary" to="/">Back to the shop <span aria-hidden="true">↗</span></Link>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="my-orders" element={<MyOrders />} />
        <Route path="bulk-enquiry" element={<BulkEnquiry />} />
        <Route path="admin" element={<AdminPlaceholder />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
