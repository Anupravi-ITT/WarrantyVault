import { AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import AuthBrandPanel from '../components/AuthBrandPanel';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/useAuth';

export default function LoginPage({ onSwitchToRegister }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email, password });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-split-shell">
      <AuthBrandPanel />

      <section className="auth-form-panel">
        <div className="auth-form-box">
          <h1>Welcome Back</h1>
          <p className="page-subheading">Sign in to your WarrantyVault account</p>

          {error && (
            <div className="alert-error" role="alert" style={{ marginBottom: '16px' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack">
            <FormField label="Email address" required>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </FormField>

            <FormField label="Password" required>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  style={{ paddingRight: '38px' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            <PrimaryButton type="submit" disabled={submitting} style={{ width: '100%', height: '42px' }}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </PrimaryButton>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account?{' '}
            <button type="button" className="link-btn" onClick={onSwitchToRegister}>
              Create Account
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
