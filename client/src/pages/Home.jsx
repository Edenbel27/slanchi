import { ArrowDown } from 'lucide-react';
import { useLang } from '../context/LanguageContext';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import publicAsset from '../utils/publicAsset';
import './Home.css';

export default function Home() {
  const { t } = useLang();

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <h1 className="home-hero-title">{t('heroTitle1')}</h1>
          <p className="home-hero-tagline">{t('heroTagline')}</p>
          <p className="home-hero-desc">{t('heroDesc')}</p>
          <div className="home-hero-cta-row">
            <button
              className="home-explore-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              {t('exploreBtn')} <ArrowDown size={16} />
            </button>
            <ReadAloudButton
              text={`${t('heroTitle1')}. ${t('heroTagline')}. ${t('heroDesc')}`}
            />
          </div>
        </div>

        <div className="home-hero-img-wrap">
          <img
            src={publicAsset('/images/home-woman.jpg')}
            alt={t('heroWomanAlt')}
            className="hero-woman-immersed"
          />
        </div>
      </section>

    </div>
  );
}
