import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, ArrowUpRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { money } from '../lib/format';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  async function load() { setLoading(true); const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false }).limit(500); setProducts(data || []); setLoading(false); if (error) console.error(error); }
  useEffect(() => { load(); }, []);
  const rows = products.filter((item) => (status === 'All' || item.status === status) && (category === 'All' || item.category === category) && (!search.trim() || `${item.name} ${item.sku}`.toLowerCase().includes(search.trim().toLowerCase())));
  return <div className="admin-page"><div className="admin-page-title"><div><span className="eyebrow green">STUDIO / CATALOGUE</span><h1>Products<span>.</span></h1><p>Create, style and control every piece in your storefront.</p></div><Link className="button-primary" to="/admin/products/new"><Plus size={16} /> ADD PRODUCT</Link></div><div className="catalogue-filters"><label><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product title or SKU" /></label><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Active</option><option>Draft</option><option>Archived</option></select><select value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option><option>Kurtis</option><option>Sarees</option><option>Co-ords</option><option>Sets</option></select></div><div className="admin-table"><div className="admin-table-head"><span>PRODUCT</span><span>CATEGORY</span><span>PRICE</span><span>STOCK</span><span>STATUS</span><span /></div>{loading ? <p className="empty-table">Loading products…</p> : rows.map((item) => <Link className="admin-product-row catalogue-row" key={item.id} to={`/admin/products/${item.id}/edit`}><div className="catalogue-product"><img src={item.image_urls?.[0] || ''} alt="" /><div><strong>{item.name}</strong><small>{item.sku}</small></div></div><span>{item.category}</span><b>{money(item.price)}</b><span>{item.stock}</span><span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span><ArrowUpRight size={15} /></Link>)}{!loading && !rows.length && <p className="empty-table">No products match these filters.</p>}</div><p className="table-footnote">{rows.length} product{rows.length === 1 ? '' : 's'} in this view.</p></div>;
}
