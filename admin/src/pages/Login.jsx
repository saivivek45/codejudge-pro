import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: 'admin@example.com', password: 'admin123', remember: true });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const submit = async (event) => {
    event.preventDefault();
    const result = await login(form);
    if (result.success) {
      toast.success('Welcome back, admin');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } else {
      toast.error(result.error.message);
    }
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <ShieldCheck size={36} />
          <div>
            <h1>CodeJudge Admin</h1>
            <p>Secure management console</p>
          </div>
        </div>
        <form onSubmit={submit}>
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <label className="checkbox-row"><input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} /> Keep me signed in</label>
          <button className="primary-button full" disabled={loading}>{loading ? 'Signing in...' : 'Login as Admin'}</button>
        </form>
      </section>
    </main>
  );
};

export default Login;
