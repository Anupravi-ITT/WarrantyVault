import { AlertCircle, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import AuthBrandPanel from '../components/AuthBrandPanel';
import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/useAuth';

export default function RegisterPage({ onSwitchToLogin }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setConfirmError('');

    if (password !== confirmPassword) {
      setConfirmError('Passwords do not match.');
      return;
    }

    setSubmitting(true);

    try {
      await register({ name, email, password });
    } catch (err) {
      setError(err.message || 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-split-shell">
      <AuthBrandPanel />

      <section className="auth-form-panel">
        <div className="auth-form-box">
          <h1>Create Account</h1>
          <p className="page-subheading">Keep all your purchase invoices and warranties in one place</p>

          {error && (
            <div className="alert-error" role="alert" style={{ marginBottom: '16px' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack">
            <FormField label="Full Name" required>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
            </FormField>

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

            <FormField label="Password" hint="Minimum 6 characters" required>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  style={{ paddingRight: '38px' }}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                  autoComplete="new-password"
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

            <FormField label="Confirm Password" error={confirmError} required>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Lock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control ${confirmError ? 'input-error' : ''}`}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (confirmError) setConfirmError('');
                  }}
                  minLength={6}
                  required
                  autoComplete="new-password"
                />
              </div>
            </FormField>

            <PrimaryButton type="submit" disabled={submitting} style={{ width: '100%', height: '42px' }}>
              {submitting ? 'Creating account...' : 'Create Account'}
            </PrimaryButton>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <button type="button" className="link-btn" onClick={onSwitchToLogin}>
              Sign In
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
