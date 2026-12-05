import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import './Auth.css';

export default function SignIn() {
  const { login } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const redirect = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.error?.message || t('signInFailed'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-logo">
          <span>🌸</span>
          <span className="font-brand">Slanchi</span>
        </div>
        <h1 className="auth-title">{t('welcomeBack')}</h1>
        <p className="auth-subtitle">{t('signInSubtitle')}</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">{t('emailAddress')}</label>
            <input
              type="email"
              autoComplete="email"
              placeholder={t('emailAddress')}
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">{t('password')}</label>
            <input
              type="password"
              autoComplete="current-password"
              placeholder={t('password')}
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>
          {error && <div className="form-error auth-error" role="alert">{error}</div>}
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? '…' : t('signIn')}
          </button>
        </form>
        <div className="auth-divider">{t('orWord')}</div>
        <Link to="/register" state={{ from: redirect }} className="btn-secondary auth-alt-btn">{t('createAccount')}</Link>
        <p className="auth-no-account">
          <Link to="/learn">{t('continueWithoutAccount')}</Link>
        </p>
      </div>
    </div>
  );
}
