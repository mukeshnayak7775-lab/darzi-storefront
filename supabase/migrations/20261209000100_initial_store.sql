-- DARZi standalone schema: public storefront + owner-only management.
-- Apply this file in the Supabase SQL Editor for the dedicated DARZi project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('admin', 'customer')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null unique,
  slug text not null,
  category text not null check (category in ('Kurtis', 'Sarees', 'Co-ords', 'Sets')),
  price numeric(10,2) not null check (price > 0),
  compare_at_price numeric(10,2) not null default 0 check (compare_at_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  sizes text[] not null default '{}',
  color text not null default '',
  fabric text not null default '',
  fit text not null default '',
  description text not null default '',
  care text not null default '',
  image_urls text[] not null default '{}',
  status text not null default 'Draft' check (status in ('Active', 'Draft', 'Archived')),
  featured boolean not null default false,
  new_arrival boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_status_created_idx on public.products (status, created_at desc);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_featured_idx on public.products (featured) where featured = true;

create table if not exists public.store_settings (
  id boolean primary key default true check (id = true),
  whatsapp_number text not null default '',
  free_shipping_threshold numeric(10,2) not null default 899 check (free_shipping_threshold >= 0),
  shipping_fee numeric(10,2) not null default 79 check (shipping_fee >= 0),
  return_window integer not null default 7 check (return_window >= 0),
  announcement text not null default 'A new point of view on everyday Indian dressing.',
  instagram_url text not null default '',
  support_email text not null default '',
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = pg_catalog
as $
begin
  new.updated_at = now();
  return new;
end;
$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists store_settings_set_updated_at on public.store_settings;
create trigger store_settings_set_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;

grant select on public.profiles to authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;

-- Profiles are visible only to their owner. This is enough for the frontend to
-- determine the signed-in user's role; role changes are done from the SQL Editor.
drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

-- Public visitors can only query published product rows.
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products for select to anon, authenticated
using (status = 'Active');

-- Admins can read and manage all product rows. The role comes from profiles,
-- never from user-editable user_metadata.
drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products"
on public.products for select to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
on public.products for insert to authenticated
with check (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products" 
on public.products for update to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
))
with check (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
on public.products for delete to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

-- Store settings are public because the header and checkout summary need them.
drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings"
on public.store_settings for select to anon, authenticated
using (true);

drop policy if exists "Admins can update store settings" on public.store_settings;
create policy "Admins can update store settings"
on public.store_settings for update to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
))
with check (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

-- Public bucket: product images load directly from their public URLs. Only an
-- admin can upload, replace, list or delete objects in this bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins can read product image objects" on storage.objects;
create policy "Admins can read product image objects"
on storage.objects for select to authenticated
using (bucket_id = 'product-images' and exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
on storage.objects for insert to authenticated
with check (bucket_id = 'product-images' and exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
on storage.objects for update to authenticated
using (bucket_id = 'product-images' and exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
))
with check (bucket_id = 'product-images' and exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
on storage.objects for delete to authenticated
using (bucket_id = 'product-images' and exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

-- Starter catalog from the existing DARZi demo data. Replace these photos and
-- sample product details with your actual inventory before taking orders.
insert into public.products
  (name, sku, slug, category, price, compare_at_price, stock, sizes, color, fabric, fit, description, care, image_urls, status, featured, new_arrival)
values
  ('Noor Embroidered Kurti', 'DZ-KU-001', 'noor-embroidered-kurti', 'Kurtis', 899, 1299, 18, array['S','M','L','XL','XXL'], 'Ivory', 'Cotton blend', 'Straight fit', 'Refined embroidery meets an easy everyday silhouette. Made for plans that turn into something special.', 'Gentle hand wash separately. Dry in shade.', array['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200&auto=format&fit=crop&q=85'], 'Active', true, true),
  ('Gulabi Dusk Saree', 'DZ-SA-002', 'gulabi-dusk-saree', 'Sarees', 1499, 1899, 9, array['Free Size'], 'Rose pink', 'Art silk', 'Classic drape', 'A softly luminous rose-toned saree for celebrations, dinners and memorable evenings.', 'Dry clean recommended. Store folded.', array['https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1200&auto=format&fit=crop&q=85'], 'Active', true, true),
  ('Aara Co-ord Set', 'DZ-CO-003', 'aara-co-ord-set', 'Co-ords', 1199, 1599, 12, array['S','M','L','XL'], 'Sand beige', 'Rayon', 'Relaxed fit', 'A considered two-piece set with an easy drape and a polished finish.', 'Machine wash cold on gentle cycle.', array['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1200&auto=format&fit=crop&q=85'], 'Active', true, false),
  ('Mehr Cotton Suit', 'DZ-SE-004', 'mehr-cotton-suit', 'Sets', 1099, 1399, 15, array['S','M','L','XL','XXL'], 'Indigo', 'Pure cotton', 'Regular fit', 'A composed everyday set with a breathable feel and understated detailing.', 'Wash dark colours separately.', array['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&auto=format&fit=crop&q=85'], 'Active', false, true),
  ('Zoya Printed Kurti', 'DZ-KU-005', 'zoya-printed-kurti', 'Kurtis', 699, 999, 22, array['S','M','L','XL','XXL'], 'Rust', 'Viscose rayon', 'A-line', 'A bright, easy silhouette with a playful print and a flattering flow.', 'Gentle machine wash. Wash inside out.', array['https://images.unsplash.com/photo-1544441893-675973e31985?w=1200&auto=format&fit=crop&q=85'], 'Active', false, false),
  ('Riya Festive Saree', 'DZ-SA-006', 'riya-festive-saree', 'Sarees', 1799, 2299, 5, array['Free Size'], 'Midnight blue', 'Art silk', 'Classic drape', 'A confident festive piece with a rich colour story and a graceful fall.', 'Dry clean only.', array['https://images.unsplash.com/photo-1597983073512-90bd6f6e3d3c?w=1200&auto=format&fit=crop&q=85'], 'Active', true, false),
  ('Ira Everyday Set', 'DZ-SE-007', 'ira-everyday-set', 'Sets', 999, 1299, 14, array['S','M','L','XL','XXL'], 'Olive', 'Cotton blend', 'Relaxed fit', 'A versatile coordinated set with soft structure for everyday rituals.', 'Wash in cold water. Avoid harsh detergents.', array['https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=1200&auto=format&fit=crop&q=85'], 'Active', false, true),
  ('Aadhya Occasion Kurti', 'DZ-KU-008', 'aadhya-occasion-kurti', 'Kurtis', 1299, 1599, 3, array['S','M','L','XL'], 'Wine', 'Chanderi blend', 'Straight fit', 'A dressed-up kurti with subtle sheen for festive lunches and evening plans.', 'Dry clean recommended.', array['https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200&auto=format&fit=crop&q=85'], 'Active', false, true)
on conflict (sku) do nothing;

insert into public.store_settings (id, whatsapp_number, free_shipping_threshold, shipping_fee, return_window, announcement)
values (true, '', 899, 79, 7, 'A new point of view on everyday Indian dressing.')
on conflict (id) do nothing;
