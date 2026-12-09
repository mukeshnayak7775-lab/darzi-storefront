import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProductForm from '../components/ProductForm';

export default function ProductEditorPage() {
  const { id } = useParams();
  return <div className="admin-page editor-page"><Link to="/admin/products" className="back-link"><ArrowLeft size={14} /> BACK TO PRODUCTS</Link><div className="editor-title"><span className="eyebrow green">STUDIO / {id ? 'EDIT PIECE' : 'NEW PIECE'}</span><h1>{id ? 'Refine this product.' : 'Create a product.'}</h1><p>Add the details, photos and availability before publishing.</p></div><ProductForm productId={id} /></div>;
}
