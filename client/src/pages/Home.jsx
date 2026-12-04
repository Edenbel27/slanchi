import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckSquare, MessageSquare, Users, Shield, LifeBuoy, ArrowDown, HeartHandshake } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import './Home.css';

const FEATURES = [
  {
    icon: <BookOpen size={28} />,
    labelKey: 'learn',
    path: '/learn',
    color: '#FFF4EC',
    iconColor: '#6D28D9',
    public: true,
  },
  {
    icon: <CheckSquare size={28} />,
    labelKey: 'relationshipCheck',
    path: '/relationship-check',
    color: '#F3EEFF',
    iconColor: '#7C3AED',
    public: false,
  },
  {
    icon: <MessageSquare size={28} />,
    labelKey: 'hervoice',
    path: '/hervoice',
    color: '#FCE7F3',
    iconColor: '#9333EA',
    public: false,
  },
  {
    icon: <Users size={28} />,
    labelKey: 'parentChild',
    path: '/parent-child',
    color: '#FDF2F8',
    iconColor: '#8B5CF6',
    public: false,
  },
  {
    icon: <Shield size={28} />,
    labelKey: 'safetyToolkit',
    path: '/safety-toolkit',
    color: '#EDE9FE',
    iconColor: '#6D28D9',
    public: false,
  },
  {
    icon: <LifeBuoy size={28} />,
    labelKey: 'getHelp',
    path: '/get-help',
    color: '#FFF1F2',
    iconColor: '#E11D48',
    public: false,
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();

  function handleFeatureClick(feature) {
    if (!feature.public && !isAuthenticated) {
      navigate('/signin', { state: { from: feature.path } });
    } else {
      navigate(feature.path);
    }
  }

  return (
    <div className="home-page">
      {/* ══ HERO (Immersed UI matching mockup) ══ */}
      <section className="home-hero">
        {/* Dreamy pastel sky & lavender-pink cloud atmosphere */}
        <div className="hero-sky-glow" aria-hidden="true" />
        <div className="hero-blob hero-blob-1" aria-hidden="true" />
        <div className="hero-blob hero-blob-2" aria-hidden="true" />

        {/* Soft pastel lavender hills along the bottom */}
        <svg className="hero-hills-svg" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0,170 C240,80 480,190 740,120 C1020,45 1240,150 1440,115 L1440,220 L0,220 Z"
            fill="rgba(221, 206, 255, 0.55)"
          />
          <path
            d="M0,200 C320,125 600,210 920,145 C1180,90 1340,175 1440,160 L1440,220 L0,220 Z"
            fill="rgba(243, 224, 255, 0.72)"
          />
        </svg>

        {/* Botanical purple leaf accents matching the mockup */}
        <svg className="hero-leaf hero-leaf-left" viewBox="0 0 110 140" fill="none" aria-hidden="true">
          <path d="M18 135 C12 95 28 52 54 18 C58 58 40 100 18 135Z" fill="#C4B5FD" opacity="0.72" />
          <path d="M24 132 C42 98 72 72 95 54 C76 86 52 115 24 132Z" fill="#DDD6FE" opacity="0.75" />
          <path d="M10 138 C2 102 4 68 18 42 C24 72 22 106 10 138Z" fill="#A78BFA" opacity="0.48" />
        </svg>

        <svg className="hero-leaf hero-leaf-mid" viewBox="0 0 120 130" fill="none" aria-hidden="true">
          <path d="M62 126 C52 88 64 46 88 12 C94 52 82 92 62 126Z" fill="#C084FC" opacity="0.62" />
          <path d="M56 126 C38 96 20 68 14 36 C36 58 48 92 56 126Z" fill="#A78BFA" opacity="0.58" />
          <path d="M68 126 C84 96 102 76 116 58 C104 86 88 108 68 126Z" fill="#DDD6FE" opacity="0.7" />
        </svg>

        {/* Left — Text Content */}
        <div className="home-hero-content">
          <h1 className="home-hero-title">{t('heroTitle1')}</h1>
          <p className="home-hero-tagline">{t('heroTagline')}</p>
          <p className="home-hero-desc">{t('heroDesc')}</p>
          <div className="home-hero-cta-row">
            <button
              className="home-explore-btn"
              onClick={() => document.getElementById('home-features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {t('exploreBtn')} <ArrowDown size={16} />
            </button>
            <ReadAloudButton
              text={`${t('heroTitle1')}. ${t('heroTagline')}. ${t('heroDesc')}`}
            />
          </div>
        </div>

        {/* Right — Seamlessly Immersed Woman Cutout + Hand-drawn Heart & Sparks */}
        <div className="home-hero-img-wrap">
          <svg className="deco-heart-svg" viewBox="0 0 56 52" fill="none" aria-hidden="true">
            <path
              d="M28 46 C14 35 5 26 5 16 C5 9.5 10 5 16.5 5 C21 5 25 7.5 28 12 C31 7.5 35 5 39.5 5 C46 5 51 9.5 51 16 C51 26 42 35 28 46 Z"
              stroke="#7C3AED"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="rgba(255,255,255,0.22)"
            />
          </svg>

          <div className="deco-sparks" aria-hidden="true">
            <span className="spark spark-1" />
            <span className="spark spark-2" />
            <span className="spark spark-3" />
          </div>

          <img
            src="/images/home-woman-immersed.png"
            alt="Woman hugging herself calmly"
            className="hero-woman-immersed"
          />
        </div>
      </section>

      {/* ══ 6 FEATURE BUTTON CARDS IN BODY ══ */}
      <section id="home-features" className="home-features">
        <div className="features-row">
          {FEATURES.map(f => (
            <button
              key={f.path}
              className="feature-card"
              onClick={() => handleFeatureClick(f)}
              style={{ '--card-bg': f.color, '--icon-color': f.iconColor }}
            >
              <div className="feature-icon-wrap">
                <span style={{ color: f.iconColor }}>{f.icon}</span>
              </div>
              <span className="feature-label">{t(f.labelKey)}</span>
              {!f.public && !isAuthenticated && (
                <span className="feature-lock-hint">🔒</span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* ══ WHY SLANCHI EXISTS ══ */}
      <section className="home-why-section">
        <div className="home-why-inner">
          <div className="home-why-header">
            <h2 className="font-editorial home-why-title">{t('whyTitle')}</h2>
            <p className="home-why-subtitle">{t('whySubtitle')}</p>
          </div>
          <div className="home-stats-grid">
            {[
              { num: t('stat1Num'), text: t('stat1Text') },
              { num: t('stat2Num'), text: t('stat2Text') },
              { num: t('stat3Num'), text: t('stat3Text') },
            ].map((stat, idx) => (
              <div key={idx} className="home-stat-card card">
                <div className="home-stat-num">{stat.num}</div>
                <p className="home-stat-text">{stat.text}</p>
                <span className="home-stat-source">{t('statSource')}</span>
              </div>
            ))}
          </div>

          <div className="home-join-banner card">
            <div className="home-join-icon">
              <HeartHandshake size={32} color="#7C3AED" />
            </div>
            <div className="home-join-copy">
              <h3 className="font-editorial">{t('joinUsTitle')}</h3>
              <p>{t('joinUsDesc')}</p>
            </div>
            <div className="home-join-actions">
              <button className="btn-primary" onClick={() => navigate('/learn')}>{t('startLearning')}</button>
              <button
                className="btn-secondary"
                onClick={() => handleFeatureClick({ path: '/get-help', public: false })}
              >
                {t('getHelp')}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="home-emergency">
        ⚠️ {t('emergencyNote')}
      </div>
    </div>
  );
}
