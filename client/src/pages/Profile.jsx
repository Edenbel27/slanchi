import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Lock, CheckSquare, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import api from '../services/api';
import PageLayout from '../components/layout/PageLayout';

export default function Profile() {
  const { user, logout } = useAuth();
  const { t, lang, languages, changeLang } = useLang();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/relationship-check/history')
      .then(res => setHistory(res.data.data.reflections || []))
      .catch(() => {});
  }, []);

  return (
    <PageLayout>
      <div className="hero-banner">
        <div className="hero-content">
          <h1 className="hero-title">{t('profile')}</h1>
          <p className="hero-subtitle">Slanchi — {t('brandName')}</p>
          <p className="hero-desc">{user?.displayName || user?.email}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <div className="card" style={{ padding: 22 }}>
          <h2 className="section-title" style={{ marginBottom: 12 }}>
            <Lock size={18} color="var(--purple-600)" /> Account & Privacy
          </h2>
          <p style={{ fontSize: 13.5, color: 'var(--gray-700)', marginBottom: 8 }}>
            <strong>Email:</strong> {user?.email}
          </p>
          <p style={{ fontSize: 13.5, color: 'var(--gray-700)', marginBottom: 12 }}>
            <strong>HerVoice Display Name:</strong> {user?.displayName || 'Anonymous (default)'}
          </p>
          <div className="disclaimer-box">
            Choosing "Anonymous" in HerVoice hides your name from other community members, while your account remains associated with your submission in our system (SRS FR-0.5).
          </div>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h2 className="section-title" style={{ marginBottom: 12 }}>
            <Globe size={18} color="var(--purple-600)" /> Language Preference
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
            {languages.map(l => (
              <button
                key={l.code}
                type="button"
                className={lang === l.code ? 'btn-primary' : 'btn-secondary'}
                onClick={() => changeLang(l.code)}
                style={{ padding: '8px 14px', fontSize: 13 }}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>

          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckSquare size={16} color="var(--purple-600)" /> Private Reflection History ({history.length})
          </h3>
          {history.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 12 }}>No reflections completed in this session yet.</p>
          ) : (
            <ul style={{ listStyle: 'none', fontSize: 13, color: 'var(--gray-700)', marginBottom: 12 }}>
              {history.map(h => (
                <li key={h.reflectionId} style={{ padding: '4px 0' }}>
                  • Completed {new Date(h.completedAt).toLocaleString()}
                </li>
              ))}
            </ul>
          )}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <Link to="/safety-toolkit" className="btn-secondary" style={{ fontSize: 13 }}>
              <Shield size={15} /> {t('safetyToolkit')}
            </Link>
            <button className="btn-ghost" style={{ color: 'var(--error)' }} onClick={logout}>
              {t('signOut')}
            </button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
