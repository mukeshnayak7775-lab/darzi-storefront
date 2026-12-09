import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ChevronRight, SearchX } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import ProductCard from '../components/ProductCard';

const categories = ['All pieces', 'Kurtis', 'Sarees', 'Co-ords', 'Sets', 'New in', 'Offers'];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState(params.get('category') || 'All pieces');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setSearch(params.get('search') || '');
    setCategory(params.get('category') || 'All pieces');
  }, [params]);

  useEffect(() => {
    if (!supabaseConfigured) { setLoading(false); return undefined; }
    let alive = true;
    setLoading(true);
    let query = supabase.from('products').select('*').eq('status', 'Active');
    if (category === 'new') query = query.eq('new_arrival', true);
    else if (category === 'featured') query = query.eq('featured', true);
    else if (category !== 'All pieces') query = query.eq('category', category);
    if (search.trim()) query = query.ilike('name', `%${search.trim()}%`);
    query = sort === 'price-low' ? query.order('price', { ascending: true }) : sort === 'price-high' ? query.order('price', { ascending: false }) : query.order('created_at', { ascending: false });
    query.limit(100).then(({ data, error: queryError }) => {
      if (!alive) return;
      setProducts(data || []);
      setError(queryError?.message || '');
      setLoading(false);
    });
    return () => { alive = false; };
  }, [category, search, sort]);

  function selectCategory(value) {
    setCategory(value);
    const next = new URLSearchParams(params);
    if (value === 'All pieces') next.delete('category'); else next.set('category', value);
    setParams(next);
  }

  const heading = category === 'All pieces' ? 'Women’s fashion' : category === 'new' ? 'New arrivals' : category === 'featured' ? 'Trending styles' : category;
  const countLabel = useMemo(() => `${products.length} style${products.length === 1 ? '' : 's'}`, [products.length]);

  return (
    <main className="page-width shop-page">
      <div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={12} /><span>Women</span></div>
      <div className="shop-title-row"><div><h1>{heading}</h1><p>Explore the latest DARZi styles and everyday favourites.</p></div><span>{countLabel}</span></div>
      <div className="shop-toolbar">
        <div className="filter-tabs">{categories.map((item) => <button key={item} className={category === (item === 'New in' ? 'new' : item === 'Offers' ? 'featured' : item) ? 'selected' : ''} onClick={() => selectCategory(item === 'New in' ? 'new' : item === 'Offers' ? 'featured' : item)}>{item}</button>)}</div>
        <div className="shop-tools"><label className="shop-search"><Search size={15} /><input value={search} onChange={(event) => { setSearch(event.target.value); const next = new URLSearchParams(params); if (event.target.value) next.set('search', event.target.value); else next.delete('search'); setParams(next, { replace: true }); }} placeholder="Search styles" /></label><label className="sort-select"><span>SORT BY</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      </div>
      {loading ? <div className="product-grid">{Array.from({ length: 10 }, (_, i) => <div className="product-skeleton" key={i} />)}</div> : error ? <p className="inline-error">{error}</p> : products.length ? <div className="product-grid shop-grid">{products.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="empty-state"><SearchX size={28} /><h3>No styles found</h3><p>Try another search or switch to a different category.</p><button className="button-outline" onClick={() => { setSearch(''); selectCategory('All pieces'); }}>CLEAR FILTERS</button></div>}
      <p className="shop-footnote">Need help with a size, colour or fabric? Open a product and send the details directly to the DARZi team on WhatsApp.</p>
    </main>
  );
}
