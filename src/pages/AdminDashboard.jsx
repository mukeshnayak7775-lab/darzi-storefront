import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Eye, FileEdit, AlertTriangle, Plus, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { money } from '../lib/format';

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let alive = true; supabase.from('products').select('id,name,sku,category,price,stock,status,image_urls,created_at').order('created_at', { ascending: false }).limit(100).then(({ data }) => { if (alive) { setProducts(data || []); setLoading(false); } }); return () => { alive = false; }; }, []);
  const stats = [
    { label: 'Total products', value: products.length, note: 'Across your collection', icon: Package },
    { label: 'Published', value: products.filter((item) => item.status === 'Active').length, note: 'Visible in storefront', icon: Eye },
    { label: 'Drafts', value: products.filter((item) => item.status === 'Draft').length, note: 'Not visible to customers', icon: FileEdit },
    { label: 'Low stock', value: products.filter((item) => item.status === 'Active' && Number(item.stock) <= 5).length, note: '5 units or fewer', icon: AlertTriangle },
  ];
  return <div className="admin-page"><div className="admin-page-title"><div><span className="eyebrow green">YOUR SPACE / OVERVIEW</span><h1>The studio<span>.</span></h1><p>A clear view of what is live, in progress and needs attention.</p></div><Link className="button-primary" to="/admin/products/new"><Plus size={16} /> ADD A PRODUCT</Link></div><div className="stats-grid">{stats.map(({ label, value, note, icon: Icon }) => <div className="stat-card" key={label}><span className="stat-icon"><Icon size={19} /></span><p>{label}</p><strong>{loading ? '—' : value}</strong><small>{note}</small></div>)}</div><section className="admin-section"><div className="admin-section-heading"><div><span className="eyebrow green">RECENT CATALOGUE</span><h2>Recently updated</h2></div><Link to="/admin/products">VIEW ALL <ArrowRight size={14} /></Link></div><div className="admin-table">{products.slice(0, 6).map((item) => <Link className="admin-product-row" key={item.id} to={`/admin/products/${item.id}/edit`}><img src={item.image_urls?.[0] || ''} alt="" /><div><strong>{item.name}</strong><small>{item.sku} / {item.category}</small></div><b>{money(item.price)}</b><span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span><ArrowRight size={15} /></Link>)}{!loading && products.length === 0 && <p className="empty-table">No products yet. Add your first product.</p>}</div></section></div>;
}
