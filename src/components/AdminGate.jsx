import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminGate() {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div className="route-loading">Opening DARZi Studio…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <main className="page-width empty-state"><h2>Admin access required.</h2><p>This account does not have store-admin permissions.</p><a href="/" className="button-outline">BACK TO STORE</a></main>;
  return <Outlet />;
}
