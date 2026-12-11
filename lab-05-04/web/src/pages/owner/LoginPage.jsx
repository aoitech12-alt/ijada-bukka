import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth.js';
import { Button, Card, ErrorMessage, inputClass } from '../../components/ui.jsx';

export default function LoginPage() {
  const { owner, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (owner) return <Navigate to="/owner" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate(location.state?.from ?? '/owner', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Card as="section" aria-labelledby="login-heading" className="grid max-w-md gap-4">
      <h2 id="login-heading" className="text-2xl font-bold">Owner login</h2>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <form onSubmit={handleSubmit} className="grid gap-3">
        <label htmlFor="email" className="font-semibold">Email</label>
        <input id="email" type="email" autoComplete="username" required className={inputClass}
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password" className="font-semibold">Password</label>
        <input id="password" type="password" autoComplete="current-password" required className={inputClass}
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</Button>
      </form>
    </Card>
  );
}
