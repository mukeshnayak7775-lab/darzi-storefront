import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImagePlus, X, Save, LoaderCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import { slugify } from '../lib/format';

const empty = { name: '', sku: '', category: 'Kurtis', price: '', compare_at_price: '', stock: '0', sizes: 'S,M,L,XL', color: '', fabric: '', fit: '', description: '', care: '', image_urls: [], status: 'Draft', featured: false, new_arrival: false };
const categories = ['Kurtis', 'Sarees', 'Co-ords', 'Sets'];
const statuses = ['Draft', 'Active', 'Archived'];

export default function ProductForm({ productId }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!productId) return;
    let alive = true;
    supabase.from('products').select('*').eq('id', productId).single().then(({ data, error }) => {
      if (!alive) return;
      if (error) toast.error(error.message);
      else setForm({ ...empty, ...data, price: String(data.price ?? ''), compare_at_price: String(data.compare_at_price ?? ''), stock: String(data.stock ?? 0), sizes: (data.sizes || []).join(',') });
      setLoading(false);
    });
    return () => { alive = false; };
  }, [productId]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const change = (field) => (event) => update(field, event.target.value);

  async function uploadImages(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploading(true);
    const urls = [...form.image_urls];
    for (const file of files) {
      if (!file.type.startsWith('image/')) { toast.error(`${file.name} is not an image.`); continue; }
      if (file.size > 5 * 1024 * 1024) { toast.error(`${file.name} is larger than 5 MB.`); continue; }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from('product-images').upload(path, file, { cacheControl: '31536000', upsert: false });
      if (error) { toast.error(`Upload failed: ${error.message}`); continue; }
      const { data } = supabase.storage.from('product-images').getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    update('image_urls', urls);
    setUploading(false);
    event.target.value = '';
  }

  function removeImage(index) {
    update('image_urls', form.image_urls.filter((_, i) => i !== index));
  }

  async function removeProduct() {
    if (!productId || !window.confirm('Delete this product permanently?')) return;
    setSaving(true);
    const { error } = await supabase.from('products').delete().eq('id', productId);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Product deleted.');
    navigate('/admin/products', { replace: true });
  }

  async function save(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.sku.trim() || Number(form.price) <= 0) {
      toast.error('Add a product name, SKU and a valid selling price.');
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(), sku: form.sku.trim(), slug: slugify(form.name), category: form.category,
      price: Number(form.price), compare_at_price: Number(form.compare_at_price || 0), stock: Math.max(0, Number(form.stock || 0)),
      sizes: form.sizes.split(',').map((value) => value.trim()).filter(Boolean), color: form.color.trim(), fabric: form.fabric.trim(), fit: form.fit.trim(),
      description: form.description.trim(), care: form.care.trim(), image_urls: form.image_urls,
      status: form.status, featured: Boolean(form.featured), new_arrival: Boolean(form.new_arrival),
    };
    const request = productId
      ? supabase.from('products').update(payload).eq('id', productId).select('id').single()
      : supabase.from('products').insert(payload).select('id').single();
    const { data, error } = await request;
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(productId ? 'Product updated.' : 'Product added.');
    navigate(`/admin/products/${data.id}/edit`, { replace: true });
  }

  if (loading) return <div className="route-loading">Loading product…</div>;

  return <form className="product-form" onSubmit={save}>
    <section className="form-panel"><div className="panel-heading"><div><span>01 / PRODUCT IDENTITY</span><h2>What are we adding?</h2></div></div><div className="form-grid"><label className="field full">Product title *<input required value={form.name} onChange={change('name')} placeholder="e.g. Noor Embroidered Kurti" /></label><label className="field">SKU *<input required value={form.sku} onChange={change('sku')} placeholder="DZ-KU-009" /></label><label className="field">Category<select value={form.category} onChange={change('category')}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field">Selling price (₹) *<input required type="number" min="1" step="1" value={form.price} onChange={change('price')} /></label><label className="field">Compare-at price (₹)<input type="number" min="0" step="1" value={form.compare_at_price} onChange={change('compare_at_price')} /></label><label className="field">Available stock<input type="number" min="0" step="1" value={form.stock} onChange={change('stock')} /></label><label className="field">Available sizes<input value={form.sizes} onChange={change('sizes')} placeholder="S,M,L,XL,XXL" /><small>Separate sizes with commas.</small></label><label className="field">Colour<input value={form.color} onChange={change('color')} /></label><label className="field">Fabric<input value={form.fabric} onChange={change('fabric')} /></label><label className="field">Fit<input value={form.fit} onChange={change('fit')} /></label><label className="field full">Description<textarea rows="4" value={form.description} onChange={change('description')} /></label><label className="field full">Care instructions<textarea rows="3" value={form.care} onChange={change('care')} /></label></div></section>
    <section className="form-panel"><div className="panel-heading"><div><span>02 / PRODUCT PHOTOGRAPHY</span><h2>Product photos</h2><p>JPG, PNG or WebP. Maximum 5 MB per image.</p></div></div><label className="upload-zone"><ImagePlus size={25} /><strong>{uploading ? 'Uploading photos…' : 'Click to add product photos'}</strong><span>Upload multiple images for the product gallery</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadImages} disabled={uploading} /></label>{form.image_urls.length > 0 && <div className="uploaded-images">{form.image_urls.map((url, index) => <div key={url}><img src={url} alt={`Product ${index + 1}`} /><button type="button" onClick={() => removeImage(index)} aria-label="Remove image"><X size={15} /></button></div>)}</div>}</section>
    <section className="form-panel"><div className="panel-heading"><div><span>03 / PUBLISHING</span><h2>Visibility and merchandising</h2></div></div><div className="form-grid"><label className="field">Publishing status<select value={form.status} onChange={change('status')}>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label><div className="checkbox-stack"><label><input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} /> Featured product</label><label><input type="checkbox" checked={form.new_arrival} onChange={(event) => update('new_arrival', event.target.checked)} /> New arrival</label></div></div></section>
    <div className="form-actions">{productId && <button type="button" className="button-outline delete-product-button" onClick={removeProduct} disabled={saving || uploading}><Trash2 size={15} /> DELETE PRODUCT</button>}<button className="button-primary" disabled={saving || uploading}>{saving ? <><LoaderCircle className="spin" size={16} /> SAVING…</> : <><Save size={16} /> SAVE PRODUCT</>}</button><button type="button" className="button-outline" onClick={() => navigate('/admin/products')}>CANCEL</button></div>
  </form>;
}
