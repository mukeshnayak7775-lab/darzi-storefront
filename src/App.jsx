import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import StoreLayout from './components/StoreLayout';
import AdminGate from './components/AdminGate';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import Product from './pages/Product';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import ProductEditorPage from './pages/ProductEditorPage';
import AdminSettings from './pages/AdminSettings';
import NotFound from './pages/NotFound';
import { supabaseConfigured } from './lib/supabase';

function SetupNotice() {
  if (supabaseConfigured) return null;
  return <div className="setup-notice">Supabase is not configured yet. Copy <code>.env.example</code> to <code>.env.local</code> and add your project URL and publishable key.</div>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><SetupNotice /><Routes><Route element={<StoreLayout />}><Route path="/" element={<Home />} /><Route path="/shop" element={<Shop />} /><Route path="/product/:id" element={<Product />} /><Route path="/login" element={<Login />} /></Route><Route element={<AdminGate />}><Route path="/admin" element={<AdminLayout />}><Route index element={<AdminDashboard />} /><Route path="products" element={<AdminProducts />} /><Route path="products/new" element={<ProductEditorPage />} /><Route path="products/:id/edit" element={<ProductEditorPage />} /><Route path="settings" element={<AdminSettings />} /></Route></Route><Route path="*" element={<NotFound />} /></Routes><Toaster position="top-right" richColors /></BrowserRouter></AuthProvider>;
}
