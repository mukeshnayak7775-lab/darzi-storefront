# DARZi — Supabase + Vercel

A standalone Vite + React storefront migrated from the DARZi Apper project. The app keeps the existing green/white fashion marketplace design, categories, search, product detail pages, WhatsApp ordering, owner dashboard, product CRUD, product photo uploads, and store settings.

## Stack
- Vite + React + React Router
- Supabase Auth, PostgreSQL, Row Level Security and Storage
- Vercel static hosting with SPA rewrites
- WhatsApp click-to-order (no online payment gateway in this build)

## Setup
1. Create a separate Supabase project named DARZi in your KARNIRA organization (Mumbai / ap-south-1). Do not reuse the inactive CHEAP-PC-RESIDENT project.
2. Run `supabase/migrations/20261209000100_initial_store.sql` in Supabase SQL Editor.
3. Create the owner under Supabase Authentication → Users, then replace the placeholder email in `scripts/grant-admin.sql` and run it.
4. Copy `.env.example` to `.env.local` and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never expose a service-role or secret key in the browser.
5. Run `npm install && npm run dev` locally.

## Vercel
Import this repository into Vercel. Use Vite, build command `npm run build`, output directory `dist`. Add the two Vite Supabase environment variables before deploying. Configure the deployed URL in Supabase Auth URL settings.

## Important
- 8 starter/demo products are seeded; replace them with accurate stock and your own product photos before taking real orders.
- Set your business WhatsApp number under Admin → Store settings.
- This build uses WhatsApp order initiation, not an online payment gateway.
- Apper demo login credentials were not migrated. Use a fresh Supabase Auth owner account.
- A full production build still needs verification with `npm install` and `npm run build`.