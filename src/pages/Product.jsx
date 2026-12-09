import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { money, digitsOnly } from '../lib/format';

export default function Product() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!supabaseConfigured) { setLoading(false); return undefined; }
    let alive = true;
    Promise.all([
      supabase.from('products').select('*').eq('id', id).maybeSingle(),
      supabase.from('store_settings').select('*').eq('id', true).maybeSingle(),
    ]).then(([productResult, settingsResult]) => {
      if (!alive) return;
      setProduct(productResult.data);
      setSettings(settingsResult.data);
      setError(productResult.error?.message || '');
      setLoading(false);
    });
    return () => { alive = false; };
  }, [id]);

  const sizes = Array.isArray(product?.sizes) ? product.sizes : [];
  const images = useMemo(() => (product?.image_urls || []).filter(Boolean), [product]);
  useEffect(() => { if (sizes.length) setSize(sizes[0]); }, [product?.id]);
  const stock = Number(product?.stock || 0);
  const safeQuantity = Math.max(1, Math.min(stock || 1, quantity));
  const subtotal = Number(product?.price || 0) * safeQuantity;
  const shippingThreshold = Number(settings?.free_shipping_threshold ?? 899);
  const shippingFee = subtotal >= shippingThreshold ? 0 : Number(settings?.shipping_fee ?? 79);
  const total = subtotal + shippingFee;
  const whatsappNumber = digitsOnly(settings?.whatsapp_number);

  const whatsappUrl = useMemo(() => {
    if (!whatsappNumber || !product) return '';
    const message = [
      'Hello DARZi, I would like to place an order.', '',
      `Product: ${product.name}`, `SKU: ${product.sku}`,
      `Size: ${size || 'Please advise'}`, `Quantity: ${safeQuantity}`,
      `Unit price: ${money(product.price)}`, `Subtotal: ${money(subtotal)}`,
      `Shipping: ${shippingFee === 0 ? 'Free' : money(shippingFee)}`,
      `Estimated total: ${money(total)}`, '',
      'Please confirm availability and share the next steps.',
      'Name:', 'Full delivery address:', 'Contact number:',
    ].join('\n');
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  }, [whatsappNumber, product, size, safeQuantity, subtotal, shippingFee, total]);

  if (loading) return <main className="page-width product-loading"><div /><div /></main>;
  if (error || !product || product.status !== 'Active') return <main className="page-width empty-state product-empty"><AlertCircle size={28} /><h2>This piece is not currently available.</h2><p>{error}</p><Link to="/shop" className="button-primary">RETURN TO COLLECTION</Link></main>;

  return (
    <main className="page-width product-page">
      <Link to="/shop" className="back-link"><ArrowLeft size={14} /> BACK TO COLLECTION</Link>
      <div className="product-detail-grid">
        <div className="product-gallery">
          <div className="thumbnail-list">{images.map((image, index) => <button key={image} className={activeImage === index ? 'active' : ''} onClick={() => setActiveImage(index)} aria-label={`View image ${index + 1}`}><img src={image} alt="" /></button>)}</div>
          <div className="main-product-image">{images[activeImage] ? <img src={images[activeImage]} alt={product.name} /> : <div className="image-placeholder">DARZi</div>}</div>
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow green">{product.category} / {product.color || 'DARZi EDIT'}</p>
          <h1>{product.name}</h1>
          <p className="sku-line">STYLE CODE: {product.sku}</p>
          <div className="detail-price"><strong>{money(product.price)}</strong>{Number(product.compare_at_price) > Number(product.price) && <del>{money(product.compare_at_price)}</del>}</div>
          <p className="product-description">{product.description}</p>
          <div className="product-specs"><div><small>FABRIC</small><strong>{product.fabric || '—'}</strong></div><div><small>FIT</small><strong>{product.fit || '—'}</strong></div><div><small>COLOUR</small><strong>{product.color || '—'}</strong></div><div><small>AVAILABILITY</small><strong>{stock > 0 ? `${stock} in stock` : 'Out of stock'}</strong></div></div>
          <div className="selection-row"><div><label>CHOOSE SIZE</label>{sizes.length ? <div className="size-options">{sizes.map((item) => <button key={item} className={size === item ? 'selected' : ''} onClick={() => setSize(item)}>{item}</button>)}</div> : <p className="muted-text">One size</p>}</div><div className="quantity-field"><label htmlFor="quantity">QUANTITY</label><input id="quantity" type="number" min="1" max={Math.max(1, stock)} value={safeQuantity} onChange={(event) => setQuantity(Math.max(1, Math.min(stock || 1, Number(event.target.value || 1))))} /></div></div>
          <div className="price-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Shipping</span><strong>{shippingFee === 0 ? 'Complimentary' : money(shippingFee)}</strong></div><div className="summary-total"><span>ESTIMATED TOTAL</span><strong>{money(total)}</strong></div><p>Shipping is complimentary above {money(shippingThreshold)}. Final availability and delivery details are confirmed on WhatsApp.</p></div>
          {stock > 0 && whatsappUrl ? <a className="button-primary whatsapp-button" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={18} /> ORDER ON WHATSAPP</a> : stock <= 0 ? <div className="out-of-stock">CURRENTLY OUT OF STOCK</div> : <div className="config-warning"><AlertCircle size={17} /><span>WhatsApp checkout is not configured yet. Add your store number in Admin → Store settings.</span></div>}
          <div className="product-assurance"><span><RefreshCw size={15} /> {settings?.return_window ?? 7}-day easy returns</span><span><MessageCircle size={15} /> Personal order assistance</span></div>
          {product.care && <details className="care-details"><summary>CARE INSTRUCTIONS</summary><p>{product.care}</p></details>}
        </div>
      </div>
    </main>
  );
}
