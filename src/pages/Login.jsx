import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { LockKeyhole, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { supabaseConfigured } from '../lib/supabase';

export default function Login() {
  const { user, isAdmin, signIn, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  if (!loading && user && isAdmin) return <Navigate to="/admin" replace />;

  async function submit(event) {
    event.preventDefault();
    if (!email.trim() || !password) return;
    setSaving(true);
    const { error } = await signIn(email.trim(), password);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Signed in.');
    navigate('/admin', { replace: true });
  }

  return <main className="login-page"><form className="login-card" onSubmit={submit}><span className="login-icon"><LockKeyhole size={22} /></span><p className="eyebrow green">DARZi / OWNER ACCESS</p><h1>Welcome back.</h1><p className="login-description">Sign in to manage your collection and storefront settings.</p><label>Email address<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /></label><button className="button-primary login-submit" disabled={saving || !supabaseConfigured}>{saving ? 'SIGNING IN…' : 'SIGN IN TO STUDIO'} <ArrowUpRight size={16} /></button>{!supabaseConfigured && <p className="login-footnote">Supabase credentials are missing. Configure `.env.local` before signing in.</p>}<p className="login-footnote">Admin account only. Create or invite the owner account from Supabase Auth; public sign-up is disabled.</p></form></main>;
}
