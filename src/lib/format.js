export function money(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function discountPercent(price, compareAtPrice) {
  const priceValue = Number(price || 0);
  const compareValue = Number(compareAtPrice || 0);
  if (!compareValue || compareValue <= priceValue) return 0;
  return Math.round((1 - priceValue / compareValue) * 100);
}

export function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '');
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function productImage(product) {
  return product?.image_urls?.find(Boolean) || '';
}
