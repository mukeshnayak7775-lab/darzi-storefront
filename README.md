# DARZi — Supabase + Vercel

Standalone Vite + React storefront migrated from the DARZi Apper project.

## Stack
- React + Vite + React Router
- Supabase Auth, PostgreSQL, Row Level Security and Storage
- Vercel static hosting with SPA rewrites
- WhatsApp click-to-order (no online payment gateway in this build)

## Supabase project

The dedicated Supabase project has already been created and initialized.

- **Project:** DARZi
- **Project ref:** `cucvsjfceuxciarjmsxb`
- **Region:** Asia Pacific (Mumbai), `ap-south-1`
- **Project dashboard:** https://supabase.com/dashboard/project/cucvsjfceuxciarjmsxb
- Initial database schema and security policies are applied.
- 8 starter/demo products and default store settings are seeded.
- Public product image bucket: `product-images`

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Set:
   - `VITE_SUPABASE_URL=https://cucvsjfceuxciarjmsxb.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY=<your Supabase publishable key>`
3. Run `npm install`, then `npm run dev`.

Never put a Supabase service-role or secret API key in the browser or any `VITE_*` variable.

## Create the store owner

1. In Supabase Dashboard → Authentication → Users, create the owner account.
2. Replace the placeholder email in `scripts/grant-admin.sql` with that account's email.
3. Run the SQL script in Supabase SQL Editor to grant the admin role.
4. Use that email and password at `/login`.

Public sign-up is intentionally not available in the storefront.

## Deploy to Vercel

1. Import this GitHub repository into Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as Vercel environment variables.
6. Deploy, then add the deployed domain to Supabase Auth → URL Configuration (Site URL and Redirect URLs).

## Before accepting live orders

- Replace the starter catalogue with real products, photos and accurate stock.
- Set the business WhatsApp number under Admin → Store settings.
- Confirm return window, shipping fee and free-shipping threshold.
- This version generates WhatsApp order requests; it does not collect payments online.
- Apper demo credentials were not migrated. Create a new Supabase Auth owner account.

## Security

Public access is limited to active products and storefront settings. All exposed tables have RLS enabled. Product writes, store-settings updates and storage writes require the admin role stored in `public.profiles`, not user-editable user metadata.
