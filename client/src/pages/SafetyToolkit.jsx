import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, CheckCircle, Circle, X, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import Sidebar from '../components/layout/Sidebar';
import PageLayout from '../components/layout/PageLayout';
import ReadAloudButton from '../components/ui/ReadAloudButton';
import { useLang } from '../context/LanguageContext';
import './SafetyToolkit.css';

const SAFETY_TIPS = [
  'Trust your instincts — if something feels wrong, it matters.',
  'Keep your personal information and passwords private.',
  'Stay in well-lit and public places when moving alone.',
  'Tell someone you trust about anything that makes you uncomfortable.',
];

const CHECKLIST_ITEMS = [
  'I know who to contact in an emergency.',
  'I keep my devices and accounts secure.',
  'I trust my gut feeling.',
  'I have a safe place to go if needed.',
];

const SELF_DEFENSE_STEPS = [
  {
    step: '1. Situational Awareness & Stance',
    detail: 'Keep a balanced, shoulder-width stance with hands up near chest height — palms open, creating safe distance.',
  },
  {
    step: '2. Strong Boundary Voice',
    detail: 'Project a firm, clear voice ("Stop! Step back!") to draw attention and establish clear boundaries.',
  },
  {
    step: '3. Break Hold & Move to Safety',
    detail: 'Pull toward the weakest point of a grip (the thumb side) and immediately move toward people, light, or a safe exit.',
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

  const [showSelfDefenseModal, setShowSelfDefenseModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({ category: 'Harassment or Abuse', details: '', anonymous: true });
  const [reportDone, setReportDone] = useState(null);

  const SIDEBAR_LINKS = [
    { key: 'tips', label: t('safetyTips'), icon: '💡' },
    { key: 'emergency', label: t('emergencyContacts'), icon: '📞' },
    { key: 'selfdefense', label: t('selfDefenseBasics'), icon: '🥋' },
    { key: 'checklist', label: t('safetyChecklist'), icon: '📋' },
    { key: 'report', label: t('reportAbuse'), icon: '🚩' },
  ];

  const QUICK_LINKS = [
    { key: 'tips', icon: '🛡️', label: t('safetyTips'), desc: 'Learn how to stay safe in daily life.' },
    { key: 'emergency', icon: '📞', label: t('emergencyContacts'), desc: 'Get help when you need it.' },
    { key: 'selfdefense', icon: '🥋', label: t('selfDefenseBasics'), desc: 'Qualified instructor guidance.' },
    { key: 'checklist', icon: '💻', label: t('onlineSafety'), desc: 'Stay safe & protect your plan.' },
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
        sidebar={
          <Sidebar
            title={t('pstTitle')}
            subtitle="Be aware. Stay safe."
            links={SIDEBAR_LINKS}
            onSelect={scrollToKey}
            bottomNote="You are not alone. Your safety matters. 💜"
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
      sidebar={
        <Sidebar
          title={t('pstTitle')}
          subtitle="Be aware. Stay safe."
          links={SIDEBAR_LINKS}
          onSelect={scrollToKey}
          bottomNote="You are not alone. Your safety matters. 💜"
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
        <span className="hero-handwritten-tag">Stay Safe, Stay Strong ♥</span>
        <img
          src="/images/pst-hero-stop.jpg"
          alt="Woman holding hand up in protective boundary"
          className="hero-banner-photo pst-hero-sketch"
        />
      </div>

      {/* Required Non-Victim-Blaming Disclaimer (SRS NFR-5.1) */}
      <div className="disclaimer-box" style={{ marginTop: 0, marginBottom: 18 }}>
        💜 <strong>Important:</strong> Abuse is never the fault of the person experiencing it, and no strategy guarantees safety. These tools exist to support your choices.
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

      {/* Safety Tips + Emergency Contacts */}
      <div className="pst-two-col">
        <div id="pst-sec-tips" className="card pst-section">
          <div className="section-header">
            <div className="section-title">📋 {t('safetyTips')}</div>
            <ReadAloudButton compact text={SAFETY_TIPS.join(' ')} />
          </div>
          <div className="pst-tips-content">
            <img src="/images/pst-girl-backpack.jpg" alt="Girl with backpack" className="pst-tips-img" />
            <ul className="pst-tips-list">
              {SAFETY_TIPS.map(tip => (
                <li key={tip} className="pst-tip-item">
                  <CheckCircle size={16} color="var(--purple-600)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{tip}</span>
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
            <div className="pst-emergency-item" style={{ background: '#FEE2E2' }}>
              <span className="pst-emerg-icon">🚨</span>
              <div className="pst-emerg-info">
                <strong>Emergency Services</strong>
                <span>Police, Ambulance, Fire</span>
              </div>
              <span className="pst-emerg-number">991 / 911</span>
            </div>
            <div className="pst-emergency-item" style={{ background: '#EDE9FE' }}>
              <span className="pst-emerg-icon">💜</span>
              <div className="pst-emerg-info">
                <strong>Women's Support Helpline</strong>
                <span>Sample 24/7 Helpline</span>
              </div>
              <span className="pst-emerg-number">831</span>
            </div>
            <div className="pst-emergency-item" style={{ background: '#D1FAE5' }}>
              <span className="pst-emerg-icon">🛡️</span>
              <div className="pst-emerg-info">
                <strong>Slanchi Support</strong>
                <span>Online Prototype Help</span>
              </div>
              <Link to="/get-help" className="pst-emerg-cta">Get Help →</Link>
            </div>
          </div>

          <div className="pst-quote-card card">
            <div className="pst-quote-heart">💜</div>
            <p className="pst-quote-text font-script-note">You are stronger than you think ♥</p>
          </div>
        </div>
      </div>

      {/* Self-Defense + Safety Checklist & Plan + Report Abuse */}
      <div className="pst-three-col">
        <div id="pst-sec-selfdefense" className="card pst-section">
          <div className="section-header">
            <div className="section-title">🥋 {t('selfDefenseBasics')}</div>
          </div>
          <div className="pst-video-card" onClick={() => setShowSelfDefenseModal(true)}>
            <img src="/images/pst-self-defense.jpg" alt="Self-defense instructor stance" className="pst-video-thumb" />
            <div className="pst-play-overlay">▶</div>
          </div>
          <strong className="pst-video-title">{t('basicSelfDefense')}</strong>
          <span className="pst-video-duration">⏱ 3 min · Qualified Teacher Guide</span>
          <button type="button" className="btn-secondary" style={{ marginTop: 10, width: '100%' }} onClick={() => setShowSelfDefenseModal(true)}>
            Open Teacher Guide <ArrowRight size={14} />
          </button>
          <div className="disclaimer-box" style={{ marginTop: 10, fontSize: 12 }}>
            Self-defence training does not guarantee safety. Violence is never the fault of the person experiencing it.
          </div>
        </div>

        <div id="pst-sec-checklist" className="card pst-section">
          <div className="section-header">
            <div className="section-title">📋 {t('safetyChecklist')}</div>
          </div>
          <p className="pst-checklist-desc">Check off your steps & build a private safety plan.</p>
          <div className="pst-checklist">
            {CHECKLIST_ITEMS.map(item => {
              const checked = checkedItems.includes(item);
              return (
                <button key={item} type="button" className="pst-check-item" onClick={() => toggleCheck(item)}>
                  {checked ? <CheckCircle size={18} color="var(--purple-600)" /> : <Circle size={18} color="var(--gray-300)" />}
                  <span style={{ color: checked ? 'var(--purple-700)' : 'var(--gray-700)', fontWeight: checked ? 700 : 500 }}>{item}</span>
                </button>
              );
            })}
          </div>
          <form onSubmit={handleSavePlan} style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              placeholder="Safe place I can go (e.g., Sister's home)"
              value={planForm.safePlace}
              onChange={e => { setPlanSaved(false); setPlanForm(f => ({ ...f, safePlace: e.target.value })); }}
              style={{ fontSize: 12.5, padding: '8px 10px' }}
            />
            <input
              placeholder="Trusted contact name / number"
              value={planForm.trustedContact}
              onChange={e => { setPlanSaved(false); setPlanForm(f => ({ ...f, trustedContact: e.target.value })); }}
              style={{ fontSize: 12.5, padding: '8px 10px' }}
            />
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              {planSaved ? '✓ Saved Privately' : t('checkMySafety')} <ArrowRight size={15} />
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

      {/* Self-Defence Teacher Guide Modal */}
      {showSelfDefenseModal && (
        <div className="modal-overlay" onClick={() => setShowSelfDefenseModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🥋 {t('basicSelfDefense')}</h2>
              <button className="modal-close" onClick={() => setShowSelfDefenseModal(false)}><X size={18} /></button>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 14, flexWrap: 'wrap' }}>
              <span className="badge badge-purple">Instructor Coach Sara (Prototype Guide)</span>
              <ReadAloudButton compact text={SELF_DEFENSE_STEPS.map(s => `${s.step}. ${s.detail}`).join(' ')} />
            </div>
            <img
              src="/images/pst-self-defense.jpg"
              alt="Self-defense stance"
              style={{ width: '100%', height: 180, objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: 14 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {SELF_DEFENSE_STEPS.map(s => (
                <div key={s.step} className="card" style={{ padding: 14, background: 'var(--purple-50)' }}>
                  <strong style={{ color: 'var(--purple-900)' }}>{s.step}</strong>
                  <p style={{ fontSize: 13.5, color: 'var(--gray-700)', marginTop: 4 }}>{s.detail}</p>
                </div>
              ))}
            </div>
            <div className="disclaimer-box">
              For hands-on practice, seek a qualified local self-defence teacher. No technique guarantees safety, and violence is never your fault (SRS NFR-5.1).
            </div>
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
                <h3>Prototype Report Recorded</h3>
                <p style={{ fontSize: 14, color: 'var(--gray-700)', marginTop: 8 }}>{reportDone.notice}</p>
                <Link to="/get-help" className="btn-primary" style={{ marginTop: 16 }}>Go to Get Help</Link>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit}>
                <div className="synthetic-banner">⚠️ Prototype only — Slanchi is not an emergency reporting system</div>
                <div className="form-group">
                  <label className="form-label">Concern Type</label>
                  <select value={reportForm.category} onChange={e => setReportForm(f => ({ ...f, category: e.target.value }))}>
                    <option>Harassment or Abuse</option>
                    <option>Online Safety Concern</option>
                    <option>Child Safety Concern</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Details (please use demo/non-identifying text)</label>
                  <textarea
                    rows={4}
                    value={reportForm.details}
                    onChange={e => setReportForm(f => ({ ...f, details: e.target.value }))}
                    required
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%' }}>Submit Prototype Report</button>
              </form>
            )}
          </div>
        </div>
      )}
    </PageLayout>
  );
}
