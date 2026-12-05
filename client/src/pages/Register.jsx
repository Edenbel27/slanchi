import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const redirect = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '', displayName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form.email.trim(), form.password, form.displayName.trim() || undefined);
      navigate(redirect);
    } catch (err) {
      setError(err.response?.data?.error?.message || t('registerFailed'));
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
        <h1 className="auth-title">{t('createYourAccount')}</h1>
        <p className="auth-subtitle">{t('registerSubtitle')}</p>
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
              autoComplete="new-password"
              placeholder={t('min8Chars')}
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              minLength={8}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">{t('displayNameOptional')}</label>
            <input
              type="text"
              placeholder={t('displayNameHint')}
              value={form.displayName}
              onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
            />
          </div>
          {error && <div className="form-error auth-error" role="alert">{error}</div>}
          <button type="submit" className="btn-primary auth-submit" disabled={loading}>
            {loading ? '…' : t('createAccount')}
          </button>
        </form>
        <div className="auth-divider">{t('alreadyHaveAccount')}</div>
        <Link to="/signin" className="btn-secondary auth-alt-btn">{t('signIn')}</Link>
        <p className="auth-no-account">
          <Link to="/learn">{t('continueWithoutAccount')}</Link>
        </p>
      </div>
    </div>
  );
}
