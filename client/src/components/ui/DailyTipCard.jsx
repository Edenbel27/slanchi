import { Sparkles } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import './DailyTipCard.css';

const TIP_KEYS = ['dailyTip1', 'dailyTip2', 'dailyTip3'];

export default function DailyTipCard({
  illustration,
  className = '',
  titleKey = 'dailyTipTitle',
  subtitleKey = 'dailyTipSubtitle',
  tipKeys = TIP_KEYS,
}) {
  const { t } = useLang();
  const dayIndex = Math.floor(Date.now() / 86400000) % tipKeys.length;

  return (
    <section className={`daily-tip-card card ${illustration ? 'has-illustration' : ''} ${className}`} aria-labelledby="daily-tip-title">
      <div className="daily-tip-content">
        <div className="daily-tip-icon" aria-hidden="true"><Sparkles size={20} /></div>
        <div>
          <h2 id="daily-tip-title">{t(titleKey)}</h2>
          <p className="daily-tip-subtitle">{t(subtitleKey)}</p>
          <p className="daily-tip-copy">{t(tipKeys[dayIndex])}</p>
        </div>
      </div>
      {illustration && <img className="daily-tip-illustration" src={illustration} alt="" />}
    </section>
  );
}
