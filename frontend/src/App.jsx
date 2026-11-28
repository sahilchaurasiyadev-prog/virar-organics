import { Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import AdminRoute from './components/AdminRoute';
import AdminPanel from './pages/AdminPanel';
import BulkEnquiry from './pages/BulkEnquiry';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import Login from './pages/Login';
import MyOrders from './pages/MyOrders';
import ProductDetail from './pages/ProductDetail';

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
        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminPanel />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
