import { Navigate, Outlet } from 'react-router-dom';
import { Loading } from './Feedback';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Checking your account…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'customer') return <Navigate to="/" replace />;
  if (!['admin', 'sales_executive'].includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
