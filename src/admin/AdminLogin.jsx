import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SicksaintLogo from '../components/SicksaintLogo';

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#0c0b09', color: '#ede6da', padding: 16, boxSizing: 'border-box', fontFamily: "'DM Sans', Arial, sans-serif" }}>
      <form onSubmit={submit} style={{ width: '100%', maxWidth: 400, boxSizing: 'border-box', border: '1px solid rgba(237,230,218,.15)', borderRadius: 16, padding: 24, background: '#14120f', display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <SicksaintLogo variant="emblem" size="md" />
          <div>
            <h1 style={{ margin: 0, fontFamily: 'Fraunces, serif', fontSize: 22 }}>SICKSAINT Admin</h1>
            <p style={{ margin: 0, fontSize: 12, color: '#a99f8f' }}>Sign in to manage services, websites, and inquiries</p>
          </div>
        </div>

        {error && <div style={{ padding: 10, borderRadius: 8, background: 'rgba(200,49,28,.2)', border: '1px solid #c8311c', fontSize: 13 }}>{error}</div>}

        <input
          type="email"
          required
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid rgba(237,230,218,.2)', background: '#0c0b09', color: '#ede6da', fontSize: 14 }}
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: '12px 14px', borderRadius: 10, border: '1px solid rgba(237,230,218,.2)', background: '#0c0b09', color: '#ede6da', fontSize: 14 }}
        />
        <button type="submit" disabled={loading} style={{ padding: '12px 16px', borderRadius: 999, border: 0, background: '#c8311c', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <Link to="/" style={{ textAlign: 'center', fontSize: 12, color: '#a99f8f', textDecoration: 'none' }}>← Back to Website</Link>
      </form>
    </div>
  );
}
