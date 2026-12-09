import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import ProductCard from '../components/ProductCard';

const categories = [
  { title: 'Sarees', key: 'Sarees', subtitle: 'Drape the moment' },
  { title: 'Kurtis', key: 'Kurtis', subtitle: 'Everyday favourites' },
  { title: 'Ethnic sets', key: 'Sets', subtitle: 'Made to match' },
  { title: 'Co-ord sets', key: 'Co-ords', subtitle: 'One easy look' },
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabaseConfigured) { setLoading(false); return undefined; }
    let alive = true;
    supabase.from('products').select('*').eq('status', 'Active').order('created_at', { ascending: false }).limit(12)
      .then(({ data, error: queryError }) => {
        if (!alive) return;
        setProducts(data || []);
        setError(queryError?.message || '');
        setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  const featured = products.find((item) => item.featured) || products[0];
  const heroImage = featured?.image_urls?.[0];
  const imageFor = (category) => products.find((item) => item.category === category)?.image_urls?.[0] || heroImage;

  return (
    <main>
      <section className="page-width hero-section">
        <div className="hero-copy">
          <p className="eyebrow green">THE DARZi EDIT / NEW SEASON</p>
          <h1>A little more style.<span>A lot more you.</span></h1>
          <p className="hero-description">From everyday kurtis to occasion-ready sarees, find the pieces that make getting dressed feel easy.</p>
          <div className="hero-cta-row"><Link className="button-primary" to="/shop">SHOP THE COLLECTION <ArrowRight size={16} /></Link><span>Styles starting at ₹699</span></div>
        </div>
        <Link to={featured ? `/product/${featured.id}` : '/shop'} className="hero-image">
          {heroImage ? <img src={heroImage} alt="Featured DARZi style" /> : <div className="hero-placeholder">DARZi / THE NEW EDIT</div>}
          <div className="hero-image-shade" />
          <div className="hero-image-caption"><div><span>FEATURED LOOK</span><strong>{featured?.name || 'Discover DARZi'}</strong></div><i><ArrowUpRight size={20} /></i></div>
        </Link>
      </section>

      <section className="page-width category-section">
        <div className="section-heading"><div><p className="eyebrow green">FIND YOUR KIND OF STYLE</p><h2>Shop by category</h2></div><Link to="/shop">VIEW ALL <ArrowRight size={14} /></Link></div>
        <div className="category-strip">
          {categories.map((category) => (
            <Link to={`/shop?category=${encodeURIComponent(category.key)}`} className="category-circle" key={category.key}>
              <span>{imageFor(category.key) ? <img src={imageFor(category.key)} alt="" /> : <b>D</b>}</span>
              <strong>{category.title}</strong><small>{category.subtitle}</small>
            </Link>
          ))}
          <Link to="/shop?category=new" className="category-circle"><span className="new-circle"><Sparkles size={28} /></span><strong>New in</strong><small>Fresh this week</small></Link>
        </div>
      </section>

      <section className="page-width feature-banners">
        <Link to="/shop?category=Sarees" className="feature-banner saree-banner"><img src={imageFor('Sarees') || ''} alt="Shop sarees" /><div><span>OCCASION READY</span><h2>Sarees to remember.</h2><b>EXPLORE SAREES <ArrowRight size={14} /></b></div></Link>
        <Link to="/shop?category=Kurtis" className="feature-banner kurti-banner"><img src={imageFor('Kurtis') || ''} alt="Shop kurtis" /><div><span>EVERYDAY, ELEVATED</span><h2>Kurtis you’ll repeat.</h2><b>SHOP KURTIS <ArrowRight size={14} /></b></div></Link>
      </section>

      <section className="page-width trending-section">
        <div className="section-heading section-heading-border"><div><p className="eyebrow green">FRESH FROM THE STUDIO</p><h2>Trending on DARZi</h2></div><Link to="/shop">SEE ALL STYLES <ArrowRight size={14} /></Link></div>
        {loading ? <div className="product-grid">{Array.from({ length: 5 }, (_, i) => <div className="product-skeleton" key={i} />)}</div> : error ? <p className="inline-error">{error}</p> : products.length ? <div className="product-grid">{products.slice(0, 10).map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="empty-state"><h3>New pieces are on their way.</h3><p>Published products will appear here.</p></div>}
      </section>

      <section className="page-width promise-section"><div><p className="eyebrow green">THE DARZi PROMISE</p><h2>Good style should feel easy.</h2><p>Choose your piece, pick your size and confirm your order directly with us on WhatsApp.</p></div><Link to="/shop" className="button-primary">START SHOPPING <ArrowRight size={16} /></Link></section>
    </main>
  );
}
