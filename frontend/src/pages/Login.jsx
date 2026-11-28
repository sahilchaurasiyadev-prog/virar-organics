import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ErrorMessage } from '../components/Feedback';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, isStaff } from '../utils';

const demoAccounts = [
  { label: 'Customer', email: 'customer@virarorganics.com', password: 'Customer@123' },
  { label: 'Admin', email: 'admin@virarorganics.com', password: 'Admin@123' },
  { label: 'Sales Executive', email: 'sales@virarorganics.com', password: 'Sales@123' },
];

export default function Login() {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <div className="content-wrap login-loading">Checking your account…</div>;
  if (user) return <Navigate to={isStaff(user) ? '/admin' : '/'} replace />;

  async function submit(credentials = null) {
    setError('');
    setSubmitting(true);
    try {
      const details = credentials || (isSignup ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password });
      const authenticatedUser = isSignup && !credentials ? await register(details) : await login(details);
      navigate(isStaff(authenticatedUser) ? '/admin' : '/', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'We could not sign you in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page content-wrap">
      <div className="auth-visual">
        <span className="eyebrow"><span className="eyebrow-line" /> A warm welcome</span>
        <h1>Make room<br />for <em>goodness.</em></h1>
        <p>Sign in to keep your pantry favourites, orders and little moments of goodness together.</p>
        <div className="auth-visual-mark" aria-hidden="true">✳</div>
        <span className="auth-visual-caption">GOOD FOOD, GOOD ROOTS</span>
      </div>
      <div className="auth-form-panel">
        <div className="auth-form-heading">
          <span className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> {isSignup ? 'Join our table' : 'Your little pantry'}</span>
          <h2>{isSignup ? 'Create an account' : 'Welcome back'}</h2>
          <p>{isSignup ? 'A few details and you’re all set.' : 'It’s lovely to see you again.'}</p>
        </div>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <form className="form-stack" onSubmit={(event) => { event.preventDefault(); submit(); }}>
          {isSignup && (
            <label className="form-field">
              <span>Your name</span>
              <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required placeholder="e.g. Aanya Shah" />
            </label>
          )}
          <label className="form-field">
            <span>Email address</span>
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={isSignup ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} required placeholder={isSignup ? 'At least 8 characters' : 'Your password'} />
          </label>
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'One moment…' : isSignup ? 'Create account' : 'Sign in'} <span aria-hidden="true">↗</span>
          </button>
        </form>

        {!isSignup && (
          <div className="demo-logins">
            <div className="demo-divider"><span />Quick demo login<span /></div>
            <div className="demo-buttons">
              {demoAccounts.map((account) => (
                <button key={account.label} type="button" className="demo-button" onClick={() => submit({ email: account.email, password: account.password })} disabled={submitting}>
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to Virar Organics?'}{' '}
          <button type="button" onClick={() => { setIsSignup((value) => !value); setError(''); }}>
            {isSignup ? 'Sign in' : 'Create one'}
          </button>
        </p>
        <Link className="auth-back-link" to="/">← Back to the shop</Link>
      </div>
    </section>
  );
}
