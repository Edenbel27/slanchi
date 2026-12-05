import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, CheckCircle, Circle, ExternalLink, Play, X, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import publicAsset from '../utils/publicAsset';
import './SafetyToolkit.css';

const SAFETY_TIP_KEYS = ['pstTip1', 'pstTip2', 'pstTip3', 'pstTip4'];

const CHECKLIST_ITEMS = [
  { id: 'chk_1', key: 'pstCheck1' },
  { id: 'chk_2', key: 'pstCheck2' },
  { id: 'chk_3', key: 'pstCheck3' },
  { id: 'chk_4', key: 'pstCheck4' },
];

const SAFETY_INSIGHTS = [
  {
    titleKey: 'pstProPlanTitle',
    bodyKey: 'pstProPlanBody',
    source: 'National Domestic Violence Hotline',
    href: 'https://www.thehotline.org/plan-for-safety/',
  },
  {
    titleKey: 'pstProClassTitle',
    bodyKey: 'pstProClassBody',
    source: 'ESD Global',
    href: 'https://powerxyz.wixsite.com/esd-global/esd-resources',
  },
];

const DAILY_KIT_GROUPS = [
  {
    titleKey: 'pstKitTravelTitle',
    items: [
      { id: 'phone', key: 'pstKitPhone' },
      { id: 'public-place', key: 'pstKitPlace' },
      { id: 'check-in', key: 'pstKitCheckIn' },
    ],
  },
  {
    titleKey: 'pstKitHomeTitle',
    items: [
      { id: 'essentials', key: 'pstKitEssentials' },
      { id: 'support-person', key: 'pstKitTrusted' },
    ],
  },
  {
    titleKey: 'pstKitDigitalTitle',
    items: [
      { id: 'safe-device', key: 'pstKitDevice' },
      { id: 'location', key: 'pstKitLocation' },
    ],
  },
];

const SELF_DEFENSE_VIDEOS = [
  {
    id: 'three-as',
    youtubeId: 'nnLc84kH9YM',
    titleKey: 'pstVideoAwarenessTitle',
    bodyKey: 'pstVideoAwarenessBody',
    duration: '57 min',
    image: publicAsset('/images/pst-hero-stop.jpg'),
  },
  {
    id: 'physical-techniques',
    youtubeId: 'skSXRjSQqSU',
    titleKey: 'pstVideoPhysicalTitle',
    bodyKey: 'pstVideoPhysicalBody',
    duration: '61 min',
    image: publicAsset('/images/pst-self-defense.jpg'),
  },
];

export default function SafetyToolkit() {
  const { t, lang } = useLang();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSection, setSelectedSection] = useState(null);

  const [checkedItems, setCheckedItems] = useState([]);
  const [planForm, setPlanForm] = useState({ safePlace: '', trustedContact: '', codeWord: '' });
  const [planSaved, setPlanSaved] = useState(false);
  const [dailyKitChecked, setDailyKitChecked] = useState([]);

  const [activeVideo, setActiveVideo] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({ category: 'Harassment or Abuse', details: '', anonymous: true });
  const [reportDone, setReportDone] = useState(null);

  const SIDEBAR_LINKS = [
    { key: 'professional', label: t('pstProfessionalPosts'), icon: '📚' },
    { key: 'daily-kit', label: t('pstDailyKit'), icon: '🎒' },
    { key: 'tips', label: t('safetyTips'), icon: '💡' },
    { key: 'emergency', label: t('emergencyContacts'), icon: '📞' },
    { key: 'selfdefense', label: t('selfDefenseBasics'), icon: '🎥' },
    { key: 'checklist', label: t('safetyChecklist'), icon: '📋' },
    { key: 'report', label: t('reportAbuse'), icon: '🚩' },
  ];

  const QUICK_LINKS = [
    { key: 'professional', icon: '📚', label: t('pstProfessionalPosts'), desc: t('pstQuickTipsDesc') },
    { key: 'daily-kit', icon: '🎒', label: t('pstDailyKit'), desc: t('pstQuickOnlineDesc') },
    { key: 'selfdefense', icon: '🎥', label: t('selfDefenseBasics'), desc: t('pstQuickDefenseDesc') },
    { key: 'emergency', icon: '📞', label: t('emergencyContacts'), desc: t('pstQuickEmergDesc') },
  ];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/safety-toolkit/sections'),
      api.get('/safety-toolkit/plan'),
    ])
      .then(([secRes, planRes]) => {
        setSections(secRes.data.data.sections || []);
        const p = planRes.data.data;
        if (p) {
          setPlanForm({ safePlace: p.safePlace || '', trustedContact: p.trustedContact || '', codeWord: p.codeWord || '' });
          setCheckedItems(p.checkedItems || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [lang]);

  async function openSection(sectionId) {
    try {
      const res = await api.get(`/safety-toolkit/sections/${sectionId}`);
      setSelectedSection(res.data.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {}
  }

  function toggleCheck(item) {
    setPlanSaved(false);
    setCheckedItems(prev => (prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]));
  }

  function toggleDailyKitItem(item) {
    setDailyKitChecked(prev => (prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]));
  }

  async function handleSavePlan(e) {
    e?.preventDefault();
    try {
      await api.post('/safety-toolkit/plan', { ...planForm, checkedItems });
      setPlanSaved(true);
    } catch {}
  }

  async function handleReportSubmit(e) {
    e.preventDefault();
    try {
      const res = await api.post('/safety-toolkit/report', reportForm);
      setReportDone(res.data.data);
      setReportForm({ category: 'Harassment or Abuse', details: '', anonymous: true });
    } catch {}
  }

  function scrollToKey(key) {
    setSelectedSection(null);
    setTimeout(() => {
      document.getElementById(`pst-sec-${key}`)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  if (selectedSection) {
    return (
      <PageLayout
        className="pst-page-layout"
        sidebar={
          <Sidebar
            title={t('pstTitle')}
            subtitle={t('pstSidebarSub')}
            links={SIDEBAR_LINKS}
            onSelect={scrollToKey}
            bottomNote={t('pstSidebarNote')}
          />
        }
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <button type="button" className="back-link" style={{ marginBottom: 0 }} onClick={() => setSelectedSection(null)}>
            ← {t('back')}
          </button>
          <ReadAloudButton text={`${selectedSection.title}. ${selectedSection.body}. ${selectedSection.disclaimer}`} />
        </div>
        <div className="card pst-detail-card">
          <div className="pst-detail-icon">{selectedSection.icon || '🛡️'}</div>
          <h1 className="pst-detail-title">{selectedSection.title}</h1>
          <p className="pst-detail-body">{selectedSection.body}</p>
          <div className="disclaimer-box">{selectedSection.disclaimer}</div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      className="pst-page-layout"
      sidebar={
        <Sidebar
          title={t('pstTitle')}
          subtitle={t('pstSidebarSub')}
          links={SIDEBAR_LINKS}
          onSelect={scrollToKey}
          bottomNote={t('pstSidebarNote')}
        />
      }
    >
      {/* Hero matching photo_15 */}
      <div className="hero-banner pst-hero">
        <div className="hero-content">
          <h1 className="hero-title">{t('pstTitle')}</h1>
          <p className="hero-subtitle">{t('pstTagline')}</p>
          <p className="hero-desc">{t('pstDesc')}</p>
          <div className="hero-actions">
            <button type="button" className="btn-primary" onClick={() => scrollToKey('tips')}>
              {t('exploreSafetyTips')} <ArrowRight size={16} />
            </button>
            <ReadAloudButton text={`${t('pstTitle')}. ${t('pstDesc')}`} />
          </div>
        </div>
        <span className="hero-handwritten-tag">{t('pstTagline')}</span>
        <img
          src={publicAsset('/images/pst-hero-stop.jpg')}
          alt="Woman holding hand up in protective boundary"
          className="hero-banner-photo pst-hero-sketch"
        />
      </div>

      {/* Required Non-Victim-Blaming Disclaimer (SRS NFR-5.1) */}
      <div className="disclaimer-box" style={{ marginTop: 0, marginBottom: 18 }}>
        💜 {t('pstImportantDisclaimer')}
      </div>

      {/* 4 Quick Links Row */}
      <div className="pst-quick-row card">
        {QUICK_LINKS.map(ql => (
          <button key={ql.label} type="button" className="pst-quick-item" onClick={() => scrollToKey(ql.key)}>
            <span className="pst-quick-icon">{ql.icon}</span>
            <div>
              <div className="pst-quick-label">{ql.label}</div>
              <div className="pst-quick-desc">{ql.desc}</div>
            </div>
            <ChevronRight size={15} color="var(--purple-600)" className="pst-quick-arrow" />
          </button>
        ))}
      </div>

      <section id="pst-sec-professional" className="pst-professionals" aria-labelledby="pst-professional-title">
        <div className="pst-resource-heading">
          <span className="pst-eyebrow">{t('pstProfessionalEyebrow')}</span>
          <h2 id="pst-professional-title">{t('pstProfessionalPosts')}</h2>
          <p>{t('pstProfessionalIntro')}</p>
        </div>
        <div className="pst-professional-grid">
          {SAFETY_INSIGHTS.map(insight => (
            <article key={insight.titleKey} className="card pst-professional-card">
              <span className="pst-source-label">{insight.source}</span>
              <h3>{t(insight.titleKey)}</h3>
              <p>{t(insight.bodyKey)}</p>
              <a href={insight.href} target="_blank" rel="noopener noreferrer">
                {t('pstReadSource')} <ExternalLink size={14} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section id="pst-sec-daily-kit" className="card pst-daily-kit pst-section" aria-labelledby="pst-daily-kit-title">
        <div className="pst-resource-heading pst-daily-kit-heading">
          <div>
            <span className="pst-eyebrow">{t('pstKitEyebrow')}</span>
            <h2 id="pst-daily-kit-title">{t('pstDailyKit')}</h2>
            <p>{t('pstDailyKitDesc')}</p>
          </div>
          <span className="pst-kit-progress" aria-live="polite">
            {t('pstKitProgress', { checked: dailyKitChecked.length, total: DAILY_KIT_GROUPS.reduce((count, group) => count + group.items.length, 0) })}
          </span>
        </div>
        <div className="pst-kit-grid">
          {DAILY_KIT_GROUPS.map(group => (
            <div key={group.titleKey} className="pst-kit-group">
              <h3>{t(group.titleKey)}</h3>
              {group.items.map(item => {
                const checked = dailyKitChecked.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="pst-kit-item"
                    aria-pressed={checked}
                    onClick={() => toggleDailyKitItem(item.id)}
                  >
                    {checked
                      ? <CheckCircle size={17} aria-hidden="true" />
                      : <Circle size={17} aria-hidden="true" />}
                    <span>{t(item.key)}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section id="pst-sec-selfdefense" className="pst-videos-section" aria-labelledby="pst-videos-title">
        <div className="pst-resource-heading">
          <span className="pst-eyebrow">{t('pstVideoEyebrow')}</span>
          <h2 id="pst-videos-title">{t('pstVideoLessons')}</h2>
          <p>{t('pstVideosIntro')}</p>
        </div>
        <div className="pst-video-grid">
          {SELF_DEFENSE_VIDEOS.map(video => (
            <article key={video.id} className="card pst-video-resource">
              <button
                type="button"
                className="pst-video-tile"
                onClick={() => setActiveVideo(video)}
                aria-label={`${t('pstPlayVideo')}: ${t(video.titleKey)}`}
              >
                <span className="pst-video-image">
                  <img src={video.image} alt="" />
                  <span className="pst-video-play"><Play size={20} fill="currentColor" aria-hidden="true" /></span>
                </span>
                <span className="pst-video-meta">ESD Global · {video.duration}</span>
                <strong>{t(video.titleKey)}</strong>
                <span className="pst-video-description">{t(video.bodyKey)}</span>
                <span className="pst-video-action">{t('pstPlayVideo')} <ArrowRight size={14} aria-hidden="true" /></span>
              </button>
            </article>
          ))}
        </div>
        <p className="pst-video-safety-note">{t('pstVideoSafetyNote')}</p>
      </section>

      {/* Safety Tips + Emergency Contacts */}
      <div className="pst-two-col">
        <div id="pst-sec-tips" className="card pst-section">
          <div className="section-header">
            <div className="section-title">📋 {t('safetyTips')}</div>
            <ReadAloudButton compact text={SAFETY_TIP_KEYS.map(k => t(k)).join(' ')} />
          </div>
          <div className="pst-tips-content">
            <img src={publicAsset('/images/pst-girl-backpack.jpg')} alt="Girl with backpack" className="pst-tips-img" />
            <ul className="pst-tips-list">
              {SAFETY_TIP_KEYS.map(key => (
                <li key={key} className="pst-tip-item">
                  <CheckCircle size={16} color="var(--purple-600)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div id="pst-sec-emergency" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card pst-section pst-emergency">
            <div className="section-header" style={{ marginBottom: 10 }}>
              <div className="section-title">📞 {t('emergencyContacts')}</div>
              <span className="badge badge-sample">{t('sampleLabel')}</span>
            </div>
            <div className="pst-emergency-item pst-emergency-alert">
              <span className="pst-emerg-icon">🚨</span>
              <div className="pst-emerg-info">
                <strong>{t('emergServicesTitle')}</strong>
                <span>{t('emergServicesSub')}</span>
              </div>
              <span className="pst-emerg-number">991 / 911</span>
            </div>
            <div className="pst-emergency-item pst-emergency-helpline">
              <span className="pst-emerg-icon">💜</span>
              <div className="pst-emerg-info">
                <strong>{t('womensHelplineTitle')}</strong>
                <span>{t('womensHelplineSub')}</span>
              </div>
              <span className="pst-emerg-number">831</span>
            </div>
            <div className="pst-emergency-item pst-emergency-support">
              <span className="pst-emerg-icon">🛡️</span>
              <div className="pst-emerg-info">
                <strong>{t('slanchiSupportTitle')}</strong>
                <span>{t('slanchiSupportSub')}</span>
              </div>
              <Link to="/get-help" className="pst-emerg-cta">{t('getHelpArrow')}</Link>
            </div>
          </div>

          <div className="pst-quote-card card">
            <div className="pst-quote-heart">💜</div>
            <p className="pst-quote-text font-script-note">{t('pstQuote')}</p>
          </div>
        </div>
      </div>

      {/* Safety Checklist & Plan + Report Abuse */}
      <div className="pst-tool-row">
        <div id="pst-sec-checklist" className="card pst-section">
          <div className="section-header">
            <div className="section-title">📋 {t('safetyChecklist')}</div>
          </div>
          <p className="pst-checklist-desc">{t('pstChecklistDesc')}</p>
          <div className="pst-checklist">
            {CHECKLIST_ITEMS.map(item => {
              const checked = checkedItems.includes(item.id);
              return (
                <button key={item.id} type="button" className="pst-check-item" onClick={() => toggleCheck(item.id)}>
                  {checked ? <CheckCircle size={18} color="var(--purple-600)" /> : <Circle size={18} color="var(--gray-300)" />}
                  <span style={{ color: checked ? 'var(--purple-700)' : 'var(--gray-700)', fontWeight: checked ? 700 : 500 }}>{t(item.key)}</span>
                </button>
              );
            })}
          </div>
          <form onSubmit={handleSavePlan} style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              placeholder={t('safePlacePlaceholder')}
              value={planForm.safePlace}
              onChange={e => { setPlanSaved(false); setPlanForm(f => ({ ...f, safePlace: e.target.value })); }}
              style={{ fontSize: 12.5, padding: '8px 10px' }}
            />
            <input
              placeholder={t('trustedContactPlaceholder')}
              value={planForm.trustedContact}
              onChange={e => { setPlanSaved(false); setPlanForm(f => ({ ...f, trustedContact: e.target.value })); }}
              style={{ fontSize: 12.5, padding: '8px 10px' }}
            />
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {planSaved ? t('savedPrivately') : t('checkMySafety')} <ArrowRight size={15} />
            </button>
          </form>
        </div>

        <div id="pst-sec-report" className="card pst-section pst-report">
          <div className="section-header">
            <div className="section-title">🚩 {t('reportAbuse')}</div>
          </div>
          <div className="pst-report-content">
            <div className="pst-report-icon">📢</div>
            <p>{t('seenExperiencedAbuse')}</p>
          </div>
          <button type="button" className="btn-primary pst-report-btn" onClick={() => { setReportDone(null); setShowReportModal(true); }}>
            {t('reportNow')} <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Detailed Guides from API */}
      {!loading && sections.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <div className="section-header">
            <div className="section-title">📖 {t('moreResources')}</div>
          </div>
          <div className="pst-api-sections">
            {sections.map(sec => (
              <button key={sec.sectionId} type="button" className="card pst-api-section-card" onClick={() => openSection(sec.sectionId)}>
                <span className="pst-api-icon">{sec.icon}</span>
                <div style={{ flex: 1 }}>
                  <div className="pst-api-title">{sec.title}</div>
                  <div className="pst-api-summary">{sec.summary}</div>
                </div>
                <ChevronRight size={16} color="var(--purple-600)" />
              </button>
            ))}
          </div>
        </div>
      )}

      {activeVideo && (
        <div className="modal-overlay" onClick={() => setActiveVideo(null)}>
          <div
            className="modal-box pst-video-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pst-video-dialog-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 id="pst-video-dialog-title">{t(activeVideo.titleKey)}</h2>
              <button type="button" className="modal-close" aria-label={t('pstCloseVideo')} onClick={() => setActiveVideo(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="pst-video-frame">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                title={t(activeVideo.titleKey)}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <p className="pst-video-safety-note">{t('pstVideoSafetyNote')}</p>
            <a
              className="pst-video-external"
              href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('pstOpenVideoSource')} <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Report Abuse Prototype Modal */}
      {showReportModal && (
        <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🚩 {t('reportAbuse')}</h2>
              <button className="modal-close" onClick={() => setShowReportModal(false)}><X size={18} /></button>
            </div>
            {reportDone ? (
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <ShieldCheck size={42} color="var(--success)" style={{ margin: '0 auto 10px' }} />
                <h3>{t('prototypeReportRecorded')}</h3>
                <p style={{ fontSize: 14, color: 'var(--gray-700)', marginTop: 8 }}>{reportDone.notice}</p>
                <Link to="/get-help" className="btn-primary" style={{ marginTop: 16 }}>{t('goToGetHelp')}</Link>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit}>
                <div className="synthetic-banner">{t('pstReportPrototypeBanner')}</div>
                <div className="form-group">
                  <label className="form-label">{t('concernType')}</label>
                  <select value={reportForm.category} onChange={e => setReportForm(f => ({ ...f, category: e.target.value }))}>
                    <option value="Harassment or Abuse">{t('concernHarassment')}</option>
                    <option value="Online Safety Concern">{t('concernOnline')}</option>
                    <option value="Child Safety Concern">{t('concernChild')}</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('reportDetailsLabel')}</label>
                  <textarea
                    rows={4}
                    value={reportForm.details}
                    onChange={e => setReportForm(f => ({ ...f, details: e.target.value }))}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%' }}>{t('submitPrototypeReport')}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageLayout>
  );
}
