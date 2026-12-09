import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Search, UserRound, ShoppingBag, ArrowUpRight, Instagram } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const categoryLinks = [
  ['Women', '/shop'], ['Kurtis', '/shop?category=Kurtis'],
  ['Sarees', '/shop?category=Sarees'], ['Ethnic sets', '/shop?category=Sets'],
  ['Co-ord sets', '/shop?category=Co-ords'], ['New arrivals', '/shop?category=new'],
  ['Offers', '/shop?category=featured'],
];

export default function StoreLayout() {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    if (!supabaseConfigured) return undefined;
    let alive = true;
    supabase.from('store_settings').select('*').eq('id', true).maybeSingle()
      .then(({ data }) => { if (alive) setSettings(data); });
    return () => { alive = false; };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/shop${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`);
  }

  return (
    <div className="store-shell">
      <div className="announcement">
        <span>{settings?.announcement || 'A new point of view on everyday Indian dressing.'}</span>
        <i />
        <span>FREE SHIPPING ON ORDERS ABOVE {moneyFormat(settings?.free_shipping_threshold ?? 899)}</span>
      </div>
      <header className="site-header">
        <div className="header-main page-width">
          <Link to="/" className="brand-lockup" aria-label="DARZi home">
            <span className="brand">DARZi</span><small>FASHION</small>
          </Link>
          <form className="header-search" onSubmit={submitSearch}>
            <Search size={17} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products, styles and more" aria-label="Search products" />
          </form>
          <div className="header-actions">
            <button className="icon-button mobile-search" onClick={() => navigate('/shop')} aria-label="Search"><Search size={20} /></button>
            {user && isAdmin ? (
              <Link className="header-action" to="/admin"><UserRound size={19} /><span>Studio</span></Link>
            ) : user ? (
              <span className="header-action account-label"><UserRound size={19} /><span>Account</span></span>
            ) : (
              <Link className="header-action" to="/login"><UserRound size={19} /><span>Sign in</span></Link>
            )}
            <Link className="header-action" to="/shop"><ShoppingBag size={19} /><span>Shop</span></Link>
          </div>
        </div>
        <nav className="category-nav page-width" aria-label="Main categories">
          {categoryLinks.map(([label, href]) => (
            <NavLink key={label} to={href} className={({ isActive }) => `${label === 'Offers' ? 'offer-link ' : ''}${isActive ? 'active' : ''}`}>{label}</NavLink>
          ))}
        </nav>
      </header>
      <Outlet context={{ settings }} />
      <footer className="site-footer">
        <div className="page-width footer-grid">
          <div>
            <Link to="/" className="footer-brand">DARZi</Link>
            <p className="footer-about">A fresh point of view on Indian fashion. Discover sarees, kurtis and everyday ethnic styles made to feel like you.</p>
            {settings?.instagram_url && <a className="social-link" href={settings.instagram_url} target="_blank" rel="noreferrer"><Instagram size={16} /> Instagram <ArrowUpRight size={14} /></a>}
          </div>
          <div>
            <h3>SHOP BY CATEGORY</h3>
            {categoryLinks.slice(1, 5).map(([label, href]) => <Link key={label} to={href}>{label}</Link>)}
          </div>
          <div>
            <h3>CUSTOMER CARE</h3>
            <Link to="/shop">Explore collection</Link>
            <span>{settings?.return_window ?? 7}-day easy returns</span>
            <span>WhatsApp order assistance</span>
            {settings?.support_email && <a href={`mailto:${settings.support_email}`}>{settings.support_email}</a>}
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} DARZi. ALL RIGHTS RESERVED.</div>
      </footer>
    </div>
  );
}

function moneyFormat(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
}
