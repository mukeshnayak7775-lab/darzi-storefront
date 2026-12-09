import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Settings, LogOut, Store, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/settings', label: 'Store settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  async function logout() {
    const { error } = await signOut();
    if (error) { toast.error(error.message); return; }
    navigate('/', { replace: true });
  }
  return <div className="admin-shell"><aside className="admin-sidebar"><Link className="admin-brand" to="/"><span>D</span><div><strong>DARZi</strong><small>OWNER STUDIO</small></div></Link><nav>{links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end}><Icon size={18} />{label}</NavLink>)}</nav><div className="sidebar-bottom"><div className="admin-user"><span>{(user?.email || 'A').slice(0, 1).toUpperCase()}</span><div><strong>Store Admin</strong><small>{user?.email}</small></div></div><button onClick={logout}><LogOut size={16} /> Sign out</button><Link to="/" className="view-store-link"><Store size={16} /> View storefront</Link></div></aside><div className="admin-main"><header className="admin-topbar"><div><span className="eyebrow green">DARZi / MANAGEMENT</span><strong>Owner Studio</strong></div><Link className="button-primary compact" to="/admin/products/new"><Plus size={15} /> ADD PRODUCT</Link></header><main className="admin-content"><Outlet /></main></div></div>;
}
