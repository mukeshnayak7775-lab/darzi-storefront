import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { money, discountPercent, productImage } from '../lib/format';

export default function ProductCard({ product }) {
  const image = productImage(product);
  const discount = discountPercent(product.price, product.compare_at_price);
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-image-link">
        <div className="product-image-wrap">
          {image ? <img src={image} alt={product.name} loading="lazy" /> : <div className="image-placeholder">DARZi</div>}
          <div className="product-badges">
            {product.new_arrival && <span className="tag tag-light">NEW</span>}
            {product.featured && <span className="tag tag-green">TRENDING</span>}
          </div>
          {discount > 0 && <span className="discount-tag">{discount}% OFF</span>}
          {Number(product.stock) > 0 && Number(product.stock) <= 5 && <span className="stock-tag">ONLY {product.stock} LEFT</span>}
        </div>
        <div className="product-card-info">
          <span className="eyebrow">{product.category}</span>
          <h3>{product.name}</h3>
          <div className="price-line">
            <strong>{money(product.price)}</strong>
            {discount > 0 && <><del>{money(product.compare_at_price)}</del><em>{discount}% off</em></>}
          </div>
          <p className="whatsapp-note"><MessageCircle size={12} /> Order directly on WhatsApp</p>
        </div>
      </Link>
    </article>
  );
}
